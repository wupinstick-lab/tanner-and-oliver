import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE, SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import type { SnapperDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import type { Facing } from '../components/movement';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { nextSlimeMode, type SlimeMode } from '../systems/slimeBrain';
import { canSnap, plodToward, shellBlocks, type ShellState } from '../systems/snapperBrain';
import type { Point } from '../systems/dash';
import type { Enemy, HitOutcome, HitSource } from './Enemy';

/** What it's doing now; each has its own timer (stateMs) except plodding about. */
type SnapperState = 'about' | 'snap' | 'hide' | 'flipped' | 'flipBack';

/** Lying on its back and getting up are only drawn facing the viewer. */
const VIEWER = 'down';

/**
 * A thorn snapper: plods after the leader and snaps at him up close. Blows clink off its
 * shell (it hides) until the boomerang flips it; on its back it can be hurt, and it gets up
 * again after flipMs. Deciding is in src/systems/snapperBrain.ts.
 */
export class ThornSnapper implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: SnapperState = 'about';
  private stateMs = 0;
  private mode: SlimeMode = 'wander';
  private facing: Facing = 'down';
  private cooldownMs = 0;
  private knockbackMs = 0;
  private flashMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: SnapperDef,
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
    this.play(def.sheets.idle);
    this.syncDepthAndShadow();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  get hurtbox(): Rect {
    return boxAtFeet(this.sprite.x, this.sprite.y, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  /** Only bites with its head out; hidden or on its back it's harmless. */
  get canHurt(): boolean {
    return this.state === 'about' || this.state === 'snap';
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  private get shell(): ShellState {
    if (this.state === 'flipped') return 'flipped';
    return this.state === 'hide' ? 'hidden' : 'upright';
  }

  update(deltaMs: number, target: Point): void {
    this.tickFlash(deltaMs);
    this.cooldownMs -= deltaMs;
    if (this.knockbackMs > 0) {
      this.knockbackMs -= deltaMs;
      if (this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    }
    if (this.state === 'about') this.plod(target);
    else this.tickState(deltaMs);
    this.syncDepthAndShadow();
  }

  takeHit({ damage, knockback }: HitSource): HitOutcome {
    if (shellBlocks(this.shell)) {
      this.enter('hide', this.def.hideMs);
      this.sprite.setVelocity(0, 0);
      this.play(this.def.sheets.hide);
      return 'blocked';
    }
    // On its back: the blow lands, and it stays flipped until its time is up.
    applyDamage(this.health, damage);
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.knockbackMs = KNOCKBACK_MS;
    this.sprite.setVelocity(knockback.x, knockback.y);
    return this.defeated ? 'defeated' : 'hurt';
  }

  /** The boomerang flips it onto its back, for its own flipMs whatever `ms` says. */
  stun(): void {
    this.enter('flipped', this.def.flipMs);
    this.knockbackMs = 0;
    this.sprite.setVelocity(0, 0);
    this.sprite.play(animationKey(this.def.sheets.flipped, VIEWER));
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  private enter(state: SnapperState, ms: number): void {
    this.state = state;
    this.stateMs = ms;
  }

  /** Stands still until the leader comes near, then plods after him and snaps up close. */
  private plod(target: Point): void {
    const toTarget = { x: target.x - this.sprite.x, y: target.y - this.sprite.y };
    const distance = Math.hypot(toTarget.x, toTarget.y);
    this.mode = nextSlimeMode(this.mode, distance, this.def);
    if (this.mode === 'wander') {
      this.sprite.setVelocity(0, 0);
      this.play(this.def.sheets.idle);
      return;
    }
    const { velocity, facing } = plodToward(toTarget, this.def.walkSpeed, this.facing);
    this.facing = facing;
    if (canSnap(distance, this.def.snapRange, this.cooldownMs)) {
      const lunge = plodToward(toTarget, this.def.snapSpeed, this.facing).velocity;
      this.enter('snap', this.def.snapMs);
      this.sprite.setVelocity(lunge.x, lunge.y);
      this.sprite.play(animationKey(this.def.sheets.snap, this.facing));
      return;
    }
    this.sprite.setVelocity(velocity.x, velocity.y);
    this.play(this.def.sheets.move);
  }

  private tickState(deltaMs: number): void {
    this.stateMs -= deltaMs;
    // While busy only the snap's lunge or a knockback moves it.
    if (this.state !== 'snap' && this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    if (this.stateMs > 0) return;
    if (this.state === 'flipped') {
      this.enter('flipBack', this.def.flipBackMs);
      this.sprite.play(animationKey(this.def.sheets.flipBack, VIEWER));
      return;
    }
    if (this.state === 'snap') this.cooldownMs = this.def.snapCooldownMs;
    this.enter('about', 0);
    this.play(this.def.sheets.idle);
  }

  /** Plays a sheet's animation for the way it faces, without restarting it if already on. */
  private play(sheet: string): void {
    this.sprite.play(animationKey(sheet, this.facing), true);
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
