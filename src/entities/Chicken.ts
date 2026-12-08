import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import {
  CHICKEN_BODY,
  CHICKEN_CALM_RADIUS,
  CHICKEN_CATCH_BOX,
  CHICKEN_CAUGHT_MS,
  CHICKEN_EDGE_MARGIN,
  CHICKEN_FEET_Y,
  CHICKEN_FLEE_RADIUS,
  CHICKEN_PECK_MS,
  CHICKEN_RUN_SPEED,
  CHICKEN_SHEETS,
  CHICKEN_WANDER_MS,
  CHICKEN_WANDER_SPEED,
} from '../data/chicken';
import { CHARACTER_FRAME_SIZE } from '../data/constants';
import { animationKey } from '../data/sprites';
import { facingFromVelocity, type Facing } from '../components/movement';
import { boxAtFeet, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import { clampToArea, fleeVelocity, wanderDirection } from '../systems/chickenBrain';

const TUNING = {
  fleeRadius: CHICKEN_FLEE_RADIUS,
  calmRadius: CHICKEN_CALM_RADIUS,
  runSpeed: CHICKEN_RUN_SPEED,
  edgeMargin: CHICKEN_EDGE_MARGIN,
};

/**
 * The farmer's runaway chicken (docs/STORY.md Quest 1). It pecks about its area and bolts
 * from the leader. Once the key is out of it (`calm`) it just pecks about.
 */
export class Chicken {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private facing: Facing = 'down';
  private running = false;
  private wander: Point = { x: 0, y: 0 };
  private wanderLeftMs = 0;
  private caught = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly area: Rect,
    private calm: boolean,
  ) {
    const x = area.x + area.width / 2;
    const y = area.y + area.height / 2;
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.sprite = scene.physics.add.sprite(x, y, CHICKEN_SHEETS.idle);
    this.sprite.setOrigin(0.5, CHICKEN_FEET_Y / CHARACTER_FRAME_SIZE);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(CHICKEN_BODY.width, CHICKEN_BODY.height);
    body.setOffset(
      (CHARACTER_FRAME_SIZE - CHICKEN_BODY.width) / 2,
      CHICKEN_FEET_Y - CHICKEN_BODY.height,
    );
    this.sync();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  /** Where a dashing Oliver has to touch it to catch it. */
  get catchBox(): Rect {
    return boxAtFeet(
      this.sprite.x,
      this.sprite.y,
      CHICKEN_CATCH_BOX.width,
      CHICKEN_CATCH_BOX.height,
    );
  }

  /** Still running about with the key inside. */
  get catchable(): boolean {
    return !this.calm && !this.caught;
  }

  update(delta: number, leader: Point): void {
    if (this.caught) return;
    const flee = this.calm
      ? undefined
      : fleeVelocity(this.feet, leader, this.area, this.running, TUNING);
    this.running = flee !== undefined;
    const v = flee ?? this.amble(delta);
    // Never out of its area, even when shoved.
    const kept = clampToArea(this.feet, this.area);
    if (kept.x !== this.sprite.x || kept.y !== this.sprite.y)
      this.sprite.setPosition(kept.x, kept.y);
    this.sprite.setVelocity(v.x, v.y);
    const moving = v.x !== 0 || v.y !== 0;
    this.facing = facingFromVelocity(v.x, v.y, this.facing);
    const sheet = this.running
      ? CHICKEN_SHEETS.run
      : moving
        ? CHICKEN_SHEETS.walk
        : CHICKEN_SHEETS.idle;
    this.sprite.play(animationKey(sheet, this.facing), true);
    this.sync();
  }

  /** Stops it where it is (talks, room changes). */
  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  /**
   * Oliver has it: it flaps in his arms, then coughs up the key and calms down for good.
   * `onKey` runs when the key comes out.
   */
  catchBy(onKey: () => void): void {
    this.caught = true;
    this.sprite.setVelocity(0, 0);
    this.sprite.play(animationKey(CHICKEN_SHEETS.caught, 'down'));
    this.scene.time.delayedCall(CHICKEN_CAUGHT_MS, () => {
      this.sprite.play(animationKey(CHICKEN_SHEETS.coughKey, 'down'));
      this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        this.caught = false;
        this.calm = true;
        this.facing = 'down';
        onKey();
      });
    });
  }

  /** Pecking about: short walks in random directions, turning back at its area's edge. */
  private amble(delta: number): Point {
    this.wanderLeftMs -= delta;
    if (this.wanderLeftMs <= 0) {
      this.wander = wanderDirection(Math.random);
      const span = this.wander.x === 0 && this.wander.y === 0 ? CHICKEN_PECK_MS : CHICKEN_WANDER_MS;
      this.wanderLeftMs = span.min + Math.random() * (span.max - span.min);
    }
    const { x, y } = this.feet;
    const { area } = this;
    if ((x <= area.x && this.wander.x < 0) || (x >= area.x + area.width && this.wander.x > 0)) {
      this.wander.x = -this.wander.x;
    }
    if ((y <= area.y && this.wander.y < 0) || (y >= area.y + area.height && this.wander.y > 0)) {
      this.wander.y = -this.wander.y;
    }
    return { x: this.wander.x * CHICKEN_WANDER_SPEED, y: this.wander.y * CHICKEN_WANDER_SPEED };
  }

  private sync(): void {
    this.sprite.setDepth(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1).setDepth(this.sprite.y - 0.5);
  }
}
