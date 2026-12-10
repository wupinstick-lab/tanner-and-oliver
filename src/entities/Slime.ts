import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE, SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { STUN_BLINK_MS } from '../data/boomerang';
import type { HopperDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { hopVelocity, nextSlimeMode, type SlimeMode } from '../systems/slimeBrain';
import type { Enemy, HitSource } from './Enemy';

/** Slimes only face the viewer, so every animation uses the 'down' row. */
const FACING = 'down';

/**
 * A slime: rests, then hops (towards the leader once it has noticed him), and gets
 * knocked back and stunned when hit. All the deciding is in src/systems/slimeBrain.ts.
 */
export class Slime implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  private readonly shadow: Phaser.GameObjects.Image;
  private mode: SlimeMode = 'wander';
  private hopping = false;
  /** Time left in the current rest or hop. */
  private phaseMs: number;
  private hurtMs = 0;
  private knockbackMs = 0;
  private flashMs = 0;
  /** Time left frozen by the boomerang. */
  private stunMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: HopperDef,
    x: number,
    y: number,
  ) {
    this.health = createHealth(def.maxHp);
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    this.sprite.setOrigin(0.5, def.feetY / CHARACTER_FRAME_SIZE);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setOffset((CHARACTER_FRAME_SIZE - def.body.width) / 2, def.feetY - def.body.height);
    body.setCollideWorldBounds(true);
    this.sprite.play(animationKey(def.sheets.idle, FACING));
    // Start each slime at a different point of its rest so they don't all hop together.
    this.phaseMs = Math.random() * def.restMs;
    this.syncDepthAndShadow();
  }

  get feet(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  get hurtbox(): Rect {
    return boxAtFeet(this.sprite.x, this.sprite.y, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  /** A stunned slime can't hurt anyone, so the boy isn't punished for hitting it up close. */
  get canHurt(): boolean {
    return this.hurtMs <= 0 && this.stunMs <= 0;
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  update(deltaMs: number, target: { x: number; y: number }): void {
    this.tickFlash(deltaMs);
    if (this.stunMs > 0) this.tickStun(deltaMs);
    else if (this.hurtMs > 0) this.tickHurt(deltaMs);
    else this.tickHops(deltaMs, target);
    this.syncDepthAndShadow();
  }

  /** Takes a hit. Returns true if this defeated the slime. */
  takeHit({ damage, knockback }: HitSource): boolean {
    this.endStun();
    applyDamage(this.health, damage);
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.hurtMs = this.def.hurtMs;
    this.knockbackMs = KNOCKBACK_MS;
    this.hopping = false;
    this.sprite.setVelocity(knockback.x, knockback.y);
    this.sprite.play(animationKey(this.def.sheets.hurt, FACING));
    return this.defeated;
  }

  stun(ms: number): void {
    this.stunMs = ms;
    this.hopping = false;
    this.sprite.setVelocity(0, 0);
    this.sprite.anims.pause();
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  private tickFlash(deltaMs: number): void {
    if (this.flashMs <= 0) return;
    this.flashMs -= deltaMs;
    if (this.flashMs <= 0) this.sprite.clearTint();
  }

  /** Frozen and blinking; once it wears off the slime rests, then carries on. */
  private tickStun(deltaMs: number): void {
    this.stunMs -= deltaMs;
    this.sprite.setVelocity(0, 0);
    this.sprite.setVisible(Math.floor(this.stunMs / STUN_BLINK_MS) % 2 === 0);
    if (this.stunMs > 0) return;
    this.endStun();
    this.rest();
  }

  private endStun(): void {
    this.stunMs = 0;
    this.sprite.setVisible(true);
    this.sprite.anims.resume();
  }

  private tickHurt(deltaMs: number): void {
    this.knockbackMs -= deltaMs;
    if (this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    this.hurtMs -= deltaMs;
    if (this.hurtMs <= 0) this.rest();
  }

  private tickHops(deltaMs: number, target: { x: number; y: number }): void {
    const toTarget = { x: target.x - this.sprite.x, y: target.y - this.sprite.y };
    this.mode = nextSlimeMode(this.mode, Math.hypot(toTarget.x, toTarget.y), this.def);
    this.phaseMs -= deltaMs;
    if (this.phaseMs > 0) return;
    if (this.hopping) {
      this.rest();
      return;
    }
    const v = hopVelocity(this.mode, toTarget, this.def.hopSpeed, Math.random);
    this.hopping = true;
    this.phaseMs = this.def.hopMs;
    this.sprite.setVelocity(v.x, v.y);
    this.sprite.play(animationKey(this.def.sheets.move, FACING));
  }

  private rest(): void {
    this.hopping = false;
    this.phaseMs = this.def.restMs;
    this.sprite.setVelocity(0, 0);
    this.sprite.play(animationKey(this.def.sheets.idle, FACING), true);
  }

  private syncDepthAndShadow(): void {
    this.sprite.setDepth(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1).setDepth(this.sprite.y - 0.5);
  }
}
