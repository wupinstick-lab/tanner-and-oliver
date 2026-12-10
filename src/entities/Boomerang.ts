import * as Phaser from 'phaser';
import {
  BOOMERANG_CATCH_RADIUS,
  BOOMERANG_DEPTH,
  BOOMERANG_GLOW,
  BOOMERANG_HIT_SIZE,
  BOOMERANG_RANGE,
  BOOMERANG_RETURN_SPEED,
  BOOMERANG_SPEED,
  BOOMERANG_TEXTURE,
} from '../data/boomerang';
import { animationKey } from '../data/sprites';
import type { BoyId } from '../core/GameState';
import type { Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import { flightHitbox, startFlight, stepFlight, turnBack, type Flight } from '../systems/boomerang';

const NUMBERS = {
  range: BOOMERANG_RANGE,
  speed: BOOMERANG_SPEED,
  returnSpeed: BOOMERANG_RETURN_SPEED,
  catchRadius: BOOMERANG_CATCH_RADIUS,
};

/** Something the boomerang fetches: it rides along and is handed over on the catch. */
export interface Fetched {
  /** Moves its picture to where the boomerang is. */
  follow(at: Point): void;
  /** Hands it to the team once the boomerang is caught. */
  collect(): void;
}

/**
 * The boomerang while it flies (only one at a time): it spins, glows faintly gold, and
 * carries back whatever it fetched. The flight itself is src/systems/boomerang.ts; what
 * it hits is WorldScene's to decide.
 */
export class Boomerang {
  private flight: Flight | undefined;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Graphics;
  readonly fetched: Fetched[] = [];

  constructor(scene: Phaser.Scene) {
    // Always over the boys and walls: it's in the air.
    this.sprite = scene.add.sprite(0, 0, BOOMERANG_TEXTURE).setDepth(BOOMERANG_DEPTH);
    this.sprite.setVisible(false);
    const { color, alpha, radius } = BOOMERANG_GLOW;
    this.glow = scene.add
      .graphics()
      .fillStyle(color, alpha)
      .fillCircle(0, 0, radius)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(BOOMERANG_DEPTH - 1)
      .setVisible(false);
  }

  get flying(): boolean {
    return this.flight !== undefined;
  }

  get thrower(): BoyId | undefined {
    return this.flight?.thrower;
  }

  get goingOut(): boolean {
    return this.flight?.phase === 'out';
  }

  get position(): Point | undefined {
    return this.flight && { x: this.flight.x, y: this.flight.y };
  }

  get hitbox(): Rect | undefined {
    return this.flight && flightHitbox(this.flight, BOOMERANG_HIT_SIZE);
  }

  throw(from: Point, dir: Point, thrower: BoyId): void {
    this.flight = startFlight(from, dir, thrower);
    this.fetched.length = 0;
    this.sprite.setVisible(true).play(animationKey(BOOMERANG_TEXTURE, 'down'));
    this.glow.setVisible(true);
    this.draw();
  }

  turnBack(): void {
    if (this.flight) turnBack(this.flight);
  }

  /** Flies on towards `home` once it's turned. Returns what it fetched once it's caught. */
  update(deltaMs: number, home: Point): Fetched[] | undefined {
    if (!this.flight) return undefined;
    const caught = stepFlight(this.flight, deltaMs, home, NUMBERS);
    this.draw();
    if (!caught) return undefined;
    this.flight = undefined;
    this.sprite.stop().setVisible(false);
    this.glow.setVisible(false);
    return this.fetched.splice(0);
  }

  /** Drops it on the spot without a catch (a room change or defeat): nothing is fetched. */
  cancel(): void {
    this.flight = undefined;
    this.fetched.length = 0;
    this.sprite.stop().setVisible(false);
    this.glow.setVisible(false);
  }

  private draw(): void {
    if (!this.flight) return;
    const x = Math.round(this.flight.x);
    const y = Math.round(this.flight.y);
    this.sprite.setPosition(x, y);
    this.glow.setPosition(x, y);
    for (const thing of this.fetched) thing.follow({ x, y });
  }
}
