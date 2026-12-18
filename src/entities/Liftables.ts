import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import { SHADOW_ALPHA } from '../data/constants';
import {
  BROKEN_MS,
  CARRY_HEIGHT,
  LIFTABLE_BODY_HEIGHT,
  LIFTABLE_BODY_WIDTH,
  LIFTABLE_LOOKS,
  LIFTABLE_SIZE,
  THROW_ARC,
  THROW_DISTANCE,
  THROW_HIT_SIZE,
  THROW_SPEED,
  type LiftableLook,
  type LiftableLookDef,
} from '../data/liftables';
import { boxAtFeet, rectsOverlap, type Rect, type SwordShape } from '../systems/combat';
import type { Point } from '../systems/dash';
import { frontTarget } from '../systems/interaction';
import { flightMs, flightPoint, landingPoint, thrownHit } from '../systems/lifting';
import type { LiftableSpot } from '../systems/rooms';

/** A rock or pot lying in the room: solid, waiting to be lifted. */
export interface LyingLiftable {
  spot: LiftableSpot;
  image: Phaser.GameObjects.Image;
  blocker: Phaser.GameObjects.Zone;
}

interface Flying {
  look: LiftableLook;
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  from: Point;
  to: Point;
  facing: Facing;
  ageMs: number;
  durationMs: number;
}

/** Something that got broken, so WorldScene can puff dust and roll its loot. */
export interface Broken {
  look: LiftableLook;
  x: number;
  y: number;
}

/** What happened to the things in the air this frame. */
export interface FlightResult<T> {
  /** Targets hit on the way, and the direction the throw was going. */
  hits: { target: T; facing: Facing }[];
  broken: Broken[];
}

/**
 * A room's rocks and pots (docs/plans/dungeon-1.md 2.3): lying about, carried over
 * Tanner's head, flying when thrown and breaking where they come down. Not saved: they're
 * all back when the room is loaded again.
 */
export class Liftables {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private lying: LyingLiftable[] = [];
  private carried?: { look: LiftableLook; image: Phaser.GameObjects.Image };
  private flying: Flying[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly LiftableSpot[],
  ) {
    for (const spot of spots) this.addLying(spot);
  }

  get carrying(): LiftableLook | undefined {
    return this.carried?.look;
  }

  /** The nearest one in front of a boy standing at (x, y), if any. */
  inFront(x: number, y: number, facing: Facing, front: SwordShape): LyingLiftable | undefined {
    const atFeet = this.lying.map((lying) => ({ x: lying.spot.x, y: lying.spot.y, lying }));
    const size = { width: LIFTABLE_SIZE, height: LIFTABLE_SIZE };
    return frontTarget(x, y, facing, atFeet, front, () => size)?.lying;
  }

  /** Where the "!" bubble goes over one. */
  bubbleSpot({ spot }: LyingLiftable): { x: number; y: number; height: number } {
    return { x: spot.x, y: spot.y, height: LIFTABLE_SIZE + 2 };
  }

  /**
   * Takes it off the floor and raises it onto the lifter's head over `ms`; from then on it
   * rides there (`carryAt`).
   */
  lift(lying: LyingLiftable, feet: Point, ms: number): void {
    this.removeLying(lying);
    this.carried = { look: lying.spot.look, image: lying.image };
    lying.image.setDepth(feet.y + 1);
    this.scene.tweens.add({
      targets: lying.image,
      x: feet.x,
      y: feet.y - CARRY_HEIGHT,
      duration: ms,
    });
  }

  /** Keeps the carried one on top of his raised hands, drawn just in front of him. */
  carryAt(feet: Point): void {
    this.carried?.image.setPosition(feet.x, feet.y - CARRY_HEIGHT).setDepth(feet.y + 1);
  }

  /** Throws the carried one ahead; `isOpen` says where it can fly (walls stop it). */
  throwCarried(feet: Point, facing: Facing, isOpen: (p: Point) => boolean): void {
    const carried = this.carried;
    if (!carried) return;
    this.carried = undefined;
    const to = landingPoint(feet, facing, THROW_DISTANCE, isOpen);
    const distance = Math.abs(to.x - feet.x) + Math.abs(to.y - feet.y);
    const shadow = this.scene.add.image(feet.x, feet.y, 'shadow').setAlpha(SHADOW_ALPHA);
    this.flying.push({
      look: carried.look,
      image: carried.image,
      shadow,
      from: { ...feet },
      to,
      facing,
      ageMs: 0,
      durationMs: flightMs(distance, THROW_SPEED),
    });
  }

  /** He lets go (getting hurt): the carried one falls at his feet and breaks. */
  dropCarried(feet: Point): Broken | undefined {
    const carried = this.carried;
    if (!carried) return undefined;
    this.carried = undefined;
    // It may still be rising onto his head.
    this.scene.tweens.killTweensOf(carried.image);
    return this.breakAt(carried.look, carried.image, feet);
  }

  /** Smashes the smashable ones (pots) the blade touches where they lie. */
  smash(blade: Rect): Broken[] {
    const hit = this.lying.filter(
      ({ spot }) => LIFTABLE_LOOKS[spot.look].smashable && rectsOverlap(blade, this.bodyOf(spot)),
    );
    return hit.map((lying) => {
      this.removeLying(lying);
      return this.breakAt(lying.spot.look, lying.image, lying.spot);
    });
  }

  /** A bomb blast breaks every one lying where it `reaches`, rocks too. */
  blast(reaches: (body: Rect) => boolean): Broken[] {
    const hit = this.lying.filter(({ spot }) => reaches(this.bodyOf(spot)));
    return hit.map((lying) => {
      this.removeLying(lying);
      return this.breakAt(lying.spot.look, lying.image, lying.spot);
    });
  }

  /** Moves the throws along. One that touches a target or lands breaks. */
  update<T extends { hurtbox: Rect }>(delta: number, targets: readonly T[]): FlightResult<T> {
    const result: FlightResult<T> = { hits: [], broken: [] };
    for (const throwing of [...this.flying]) {
      throwing.ageMs += delta;
      const t = throwing.ageMs / throwing.durationMs;
      const at = flightPoint(throwing.from, throwing.to, t, CARRY_HEIGHT, THROW_ARC);
      throwing.image.setPosition(at.x, at.y - at.height).setDepth(at.y);
      throwing.shadow.setPosition(at.x, at.y - 1).setDepth(at.y - 0.5);
      const target = thrownHit(at, THROW_HIT_SIZE, targets);
      if (target) result.hits.push({ target, facing: throwing.facing });
      if (!target && t < 1) continue;
      this.flying = this.flying.filter((f) => f !== throwing);
      throwing.shadow.destroy();
      result.broken.push(this.breakAt(throwing.look, throwing.image, at));
    }
    return result;
  }

  /** Lets go of everything in hand or in the air (leaving the room). */
  destroy(): void {
    this.carried?.image.destroy();
    this.carried = undefined;
    for (const f of this.flying) {
      f.image.destroy();
      f.shadow.destroy();
    }
    this.flying = [];
  }

  private addLying(spot: LiftableSpot): void {
    const image = this.scene.add
      .image(spot.x, spot.y, LIFTABLE_LOOKS[spot.look].texture)
      .setOrigin(0.5, 1)
      .setDepth(spot.y);
    const body = this.bodyOf(spot);
    const blocker = this.scene.add.zone(
      body.x + body.width / 2,
      body.y + body.height / 2,
      body.width,
      body.height,
    );
    this.scene.physics.add.existing(blocker, true);
    this.solids.push(blocker);
    this.lying.push({ spot, image, blocker });
  }

  private removeLying(lying: LyingLiftable): void {
    this.lying = this.lying.filter((l) => l !== lying);
    lying.blocker.destroy();
  }

  private bodyOf(spot: LiftableSpot): Rect {
    return boxAtFeet(spot.x, spot.y, LIFTABLE_BODY_WIDTH, LIFTABLE_BODY_HEIGHT);
  }

  /** Shows the broken pot for a moment (a rock just goes); WorldScene adds the dust. */
  private breakAt(look: LiftableLook, image: Phaser.GameObjects.Image, at: Point): Broken {
    const def: LiftableLookDef = LIFTABLE_LOOKS[look];
    if (def.broken) {
      image.setTexture(def.broken).setPosition(at.x, at.y).setDepth(at.y);
      this.scene.time.delayedCall(BROKEN_MS, () => image.destroy());
    } else {
      image.destroy();
    }
    return { look, x: at.x, y: at.y };
  }
}
