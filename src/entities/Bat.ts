import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE, SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { STUN_BLINK_MS } from '../data/boomerang';
import type { SwooperDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { flyHeight, headingTo, swoopMs, swoopVelocity } from '../systems/batBrain';
import type { Point } from '../systems/dash';
import type { Enemy, HitOutcome, HitSource } from './Enemy';

/** What it's doing; each but sleeping runs on its own timer (stateMs). */
type BatState = 'sleep' | 'wake' | 'swoop' | 'away' | 'grounded' | 'hurt';

/** Bats only face the viewer. */
const FACING = 'down';

/**
 * A bat (the crystal bat in the mines, the dusk bat outdoors): asleep until a boy comes near,
 * then swoops at the leader in a wavy line, flies off and comes back for another go. It flies
 * a little off the ground (over pits and water); the boomerang knocks it down for a while.
 * Swoop maths is in src/systems/batBrain.ts.
 */
export class Bat implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  /** Walls stop it, but it flies over pits and water. */
  readonly flies = true;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: BatState = 'sleep';
  private stateMs = 0;
  /** Time spent in the current swoop (for its sway), and in the air (for its bob). */
  private swoopAgeMs = 0;
  private airMs = 0;
  private heading: Point = { x: 0, y: 1 };
  private lift = 0;
  private flashMs = 0;
  private knockbackMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: SwooperDef,
    x: number,
    y: number,
  ) {
    this.health = createHealth(def.maxHp);
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setCollideWorldBounds(true);
    this.setLift(0);
    this.sprite.play(animationKey(def.sheets.idle, FACING));
    this.syncDepthAndShadow();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  /** Where it is drawn: lifted off the ground while it flies. */
  get hurtbox(): Rect {
    const { width, height } = this.def.hurtbox;
    return boxAtFeet(this.sprite.x, this.sprite.y - this.lift, width, height);
  }

  get canHurt(): boolean {
    return this.state === 'swoop' || this.state === 'away';
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  update(deltaMs: number, target: Point): void {
    this.tickFlash(deltaMs);
    if (this.state === 'sleep') this.watch(target);
    else this.tickState(deltaMs, target);
    if (this.state === 'swoop' || this.state === 'away') {
      this.airMs += deltaMs;
      const { flyHeight: base, bobPx, bobPeriodMs } = this.def;
      this.setLift(flyHeight(base, bobPx, this.airMs, bobPeriodMs));
    }
    this.syncDepthAndShadow();
  }

  takeHit({ damage, knockback }: HitSource): HitOutcome {
    applyDamage(this.health, damage);
    this.sprite.setVisible(true).setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.knockbackMs = KNOCKBACK_MS;
    this.sprite.setVelocity(knockback.x, knockback.y);
    this.enter('hurt', this.def.hurtMs);
    this.sprite.play(animationKey(this.def.sheets.hurt, FACING));
    return this.defeated ? 'defeated' : 'hurt';
  }

  /** The boomerang knocks it out of the air: it lies on the ground, blinking and harmless. */
  stun(ms: number): void {
    this.enter('grounded', ms);
    this.sprite.setVelocity(0, 0);
    this.setLift(0);
    this.sprite.play(animationKey(this.def.sheets.hurt, FACING));
  }

  /** How much of it shows (0..1): a crystal bat in the dark is only seen in the boys' light. */
  setSeen(amount: number): void {
    this.sprite.setAlpha(amount);
    this.shadow.setAlpha(SHADOW_ALPHA * amount);
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  private enter(state: BatState, ms: number): void {
    this.state = state;
    this.stateMs = ms;
  }

  /** Asleep: wakes once the leader comes within its wake radius. */
  private watch(target: Point): void {
    const distance = Math.hypot(target.x - this.sprite.x, target.y - this.sprite.y);
    if (distance > this.def.wakeRadius) return;
    this.enter('wake', this.def.wakeMs);
    this.sprite.play(animationKey(this.def.sheets.wake, FACING));
  }

  private tickState(deltaMs: number, target: Point): void {
    this.stateMs -= deltaMs;
    if (this.state === 'swoop') {
      this.swoopAgeMs += deltaMs;
      const { swoopSpeed, waveAmplitude, wavePeriodMs } = this.def;
      const v = swoopVelocity(
        this.heading,
        swoopSpeed,
        this.swoopAgeMs,
        waveAmplitude,
        wavePeriodMs,
      );
      this.sprite.setVelocity(v.x, v.y);
    }
    if (this.state === 'grounded') {
      this.sprite.setVisible(Math.floor(this.stateMs / STUN_BLINK_MS) % 2 === 0);
    }
    if (this.state === 'hurt') {
      this.knockbackMs -= deltaMs;
      if (this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    }
    if (this.stateMs > 0) return;
    // Every pause ends in another swoop, except a swoop, which ends in flying off.
    if (this.state === 'swoop') this.flyAway(target);
    else this.swoopAt(target);
  }

  private swoopAt(target: Point): void {
    this.sprite.setVisible(true);
    const from = this.feet;
    this.heading = headingTo(from, target);
    this.swoopAgeMs = 0;
    this.enter('swoop', swoopMs(from, target, this.def.swoopSpeed, this.def.overshoot));
    this.sprite.play(animationKey(this.def.sheets.move, FACING), true);
  }

  private flyAway(target: Point): void {
    const away = headingTo(target, this.feet);
    this.enter('away', this.def.awayMs);
    this.sprite.setVelocity(away.x * this.def.awaySpeed, away.y * this.def.awaySpeed);
  }

  /**
   * Draws it `px` above its feet. The body stays at its feet on the ground, so walls stop it
   * where its shadow is.
   */
  private setLift(px: number): void {
    this.lift = px;
    const feetY = this.def.feetY + px;
    this.sprite.setOrigin(0.5, feetY / CHARACTER_FRAME_SIZE);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setOffset((CHARACTER_FRAME_SIZE - this.def.body.width) / 2, feetY - this.def.body.height);
  }

  private tickFlash(deltaMs: number): void {
    if (this.flashMs <= 0) return;
    this.flashMs -= deltaMs;
    if (this.flashMs <= 0) this.sprite.clearTint();
  }

  private syncDepthAndShadow(): void {
    this.sprite.setDepth(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1).setDepth(this.sprite.y - 0.5);
  }
}
