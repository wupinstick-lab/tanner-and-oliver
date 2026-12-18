import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import { SHADOW_ALPHA } from '../data/constants';
import { BOMB_FUSE_MS, BOMB_SINK_MS, BOMB_TEXTURE, MAX_LIT_BOMBS } from '../data/bombs';
import { CARRY_HEIGHT, THROW_ARC, THROW_DISTANCE, THROW_SPEED } from '../data/liftables';
import { blinkOn, fuseDone } from '../systems/bombs';
import { rectsOverlap, type Rect, type SwordShape } from '../systems/combat';
import type { Point } from '../systems/dash';
import { frontTarget } from '../systems/interaction';
import { flightMs, flightPoint, landingPoint } from '../systems/lifting';

/** The picture is about this big, standing on its base point (for facing checks). */
const BOMB_PICTURE_SIZE = 12;

interface Flight {
  from: Point;
  to: Point;
  ageMs: number;
  durationMs: number;
  shadow: Phaser.GameObjects.Image;
}

/** A lit bomb: lying where it was set, over Tanner's head, or in the air. */
export interface LitBomb {
  image: Phaser.GameObjects.Image;
  /** Its base point on the ground. */
  x: number;
  y: number;
  ageMs: number;
  carried: boolean;
  flight?: Flight;
}

/**
 * The room's lit bombs (docs/plans/dungeon-2.md 2.2). Their fuses burn wherever they are:
 * on the floor, over Tanner's head or in the air. `update` reports the ones that went off
 * (WorldScene works out what the blast hits) and drops ones that land in a pit or water.
 * Not saved: leaving the room puts them out.
 */
export class Bombs {
  private lit: LitBomb[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  /** True while one more may be lit. */
  get canSet(): boolean {
    return this.lit.length < MAX_LIT_BOMBS;
  }

  get carrying(): boolean {
    return this.lit.some((b) => b.carried);
  }

  /** Lights one and sets it down at `at` (its base point). */
  set(at: Point): void {
    const image = this.scene.add.image(at.x, at.y, BOMB_TEXTURE).setOrigin(0.5, 1).setDepth(at.y);
    this.lit.push({ image, x: at.x, y: at.y, ageMs: 0, carried: false });
  }

  /** The nearest lying bomb in front of a boy standing at (x, y), if any. */
  inFront(x: number, y: number, facing: Facing, front: SwordShape): LitBomb | undefined {
    const lying = this.lit.filter((b) => !b.carried && !b.flight);
    const size = { width: BOMB_PICTURE_SIZE, height: BOMB_PICTURE_SIZE };
    return frontTarget(x, y, facing, lying, front, () => size);
  }

  /** Base points of the ones lying on the floor (not carried or in the air). */
  lying(): Point[] {
    return this.lit.filter((b) => !b.carried && !b.flight).map(({ x, y }) => ({ x, y }));
  }

  /** The floor gave way: the ones lying on the area drop in and go out. */
  sinkIn(area: Rect): void {
    for (const bomb of this.lit) {
      if (bomb.carried || bomb.flight) continue;
      if (rectsOverlap(area, { x: bomb.x - 1, y: bomb.y - 1, width: 2, height: 2 }))
        this.sink(bomb);
    }
  }

  /** Where the "!" bubble goes over one. */
  bubbleSpot(bomb: LitBomb): { x: number; y: number; height: number } {
    return { x: bomb.x, y: bomb.y, height: BOMB_PICTURE_SIZE + 2 };
  }

  /** Raises it onto the lifter's head over `ms`; then it rides there (`carryAt`). */
  lift(bomb: LitBomb, feet: Point, ms: number): void {
    bomb.carried = true;
    this.scene.tweens.add({
      targets: bomb.image,
      x: feet.x,
      y: feet.y - CARRY_HEIGHT,
      duration: ms,
    });
  }

  /** Keeps the carried one over his head, its base point at his feet (where it blows). */
  carryAt(feet: Point): void {
    for (const bomb of this.lit) {
      if (!bomb.carried || this.scene.tweens.isTweening(bomb.image)) continue;
      bomb.x = feet.x;
      bomb.y = feet.y;
      bomb.image.setPosition(feet.x, feet.y - CARRY_HEIGHT).setDepth(feet.y + 1);
    }
  }

  /** Throws the carried one ahead, as a pot is thrown; it keeps burning in the air. */
  throwCarried(feet: Point, facing: Facing, isOpen: (p: Point) => boolean): void {
    const bomb = this.lit.find((b) => b.carried);
    if (!bomb) return;
    this.scene.tweens.killTweensOf(bomb.image);
    bomb.carried = false;
    const to = landingPoint(feet, facing, THROW_DISTANCE, isOpen);
    const distance = Math.abs(to.x - feet.x) + Math.abs(to.y - feet.y);
    const shadow = this.scene.add.image(feet.x, feet.y, 'shadow').setAlpha(SHADOW_ALPHA);
    bomb.flight = {
      from: { ...feet },
      to,
      ageMs: 0,
      durationMs: flightMs(distance, THROW_SPEED),
      shadow,
    };
  }

  /** He lets go (getting hurt): the carried one drops, still lit, at his feet. */
  dropCarried(feet: Point): void {
    for (const bomb of this.lit) {
      if (!bomb.carried) continue;
      this.scene.tweens.killTweensOf(bomb.image);
      bomb.carried = false;
      this.placeAt(bomb, feet);
    }
  }

  /** Bombs a blast reaches go off at once (their fuse runs out now). */
  setOff(reached: (bomb: LitBomb) => boolean): void {
    for (const bomb of this.lit) if (reached(bomb)) bomb.ageMs = Math.max(bomb.ageMs, BOMB_FUSE_MS);
  }

  /**
   * Burns the fuses and moves the throws along. Returns where bombs went off this frame; one
   * that comes down where `sinks` says (a pit, water) drops in and fizzles instead.
   */
  update(delta: number, sinks: (p: Point) => boolean): Point[] {
    const blasts: Point[] = [];
    for (const bomb of [...this.lit]) {
      bomb.ageMs += delta;
      if (bomb.flight && this.fly(bomb, bomb.flight, delta) && sinks(bomb)) {
        this.sink(bomb);
        continue;
      }
      if (fuseDone(bomb.ageMs)) {
        this.remove(bomb);
        blasts.push({ x: bomb.x, y: bomb.y });
        continue;
      }
      // Blinking white: slowly at first, then faster as the fuse burns down.
      if (blinkOn(bomb.ageMs)) bomb.image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else bomb.image.clearTint();
    }
    return blasts;
  }

  /** Puts every bomb out (leaving the room). */
  destroy(): void {
    for (const bomb of this.lit) {
      bomb.image.destroy();
      bomb.flight?.shadow.destroy();
    }
    this.lit = [];
  }

  /** Moves a thrown one along; true on the frame it lands. */
  private fly(bomb: LitBomb, flight: Flight, delta: number): boolean {
    flight.ageMs += delta;
    const t = flight.ageMs / flight.durationMs;
    const at = flightPoint(flight.from, flight.to, t, CARRY_HEIGHT, THROW_ARC);
    bomb.x = at.x;
    bomb.y = at.y;
    bomb.image.setPosition(at.x, at.y - at.height).setDepth(at.y);
    flight.shadow.setPosition(at.x, at.y - 1).setDepth(at.y - 0.5);
    if (t < 1) return false;
    flight.shadow.destroy();
    bomb.flight = undefined;
    this.placeAt(bomb, at);
    return true;
  }

  private placeAt(bomb: LitBomb, at: Point): void {
    bomb.x = Math.round(at.x);
    bomb.y = Math.round(at.y);
    bomb.image.setPosition(bomb.x, bomb.y).setDepth(bomb.y);
  }

  /** It drops out of sight and goes out. */
  private sink(bomb: LitBomb): void {
    this.lit = this.lit.filter((b) => b !== bomb);
    bomb.image.clearTint();
    this.scene.tweens.add({
      targets: bomb.image,
      scale: 0,
      duration: BOMB_SINK_MS,
      onComplete: () => bomb.image.destroy(),
    });
  }

  private remove(bomb: LitBomb): void {
    this.lit = this.lit.filter((b) => b !== bomb);
    bomb.image.destroy();
    bomb.flight?.shadow.destroy();
  }
}
