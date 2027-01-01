import * as Phaser from 'phaser';
import { STUN_BLINK_MS } from '../data/boomerang';
import { BOLT_HEIGHT } from '../data/bolts';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { SHADOW_ALPHA } from '../data/constants';
import type { ZapperDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { flyHeight } from '../systems/batBrain';
import { aimAt, tickShot, type ShotClock } from '../systems/bolts';
import { boxAtFeet, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import { hoverVelocity, startPuffClock } from '../systems/zapperBrain';
import type { BoltGun, Enemy, HitOutcome, HitSource } from './Enemy';

/** Hovering (and zapping); reeling from a blow; knocked still by the boomerang. */
type PuffState = 'hover' | 'hurt' | 'stunned';

/**
 * A storm puff (Morty's Cloud Tower): a small grumpy cloud that hovers about its spot, over
 * pits, and zaps the leader with magic bolts. It swells up before each one; the shield sends
 * the zap back at it. Rules in src/systems/zapperBrain.ts.
 */
export class StormPuff implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  readonly flies = true;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly home: Point;
  private readonly clock: ShotClock;
  private gun: BoltGun | undefined;
  private state: PuffState = 'hover';
  private stateMs = 0;
  private airMs = 0;
  private flashMs = 0;
  private lift: number;

  constructor(
    scene: Phaser.Scene,
    readonly def: ZapperDef,
    x: number,
    y: number,
  ) {
    this.health = createHealth(def.maxHp);
    this.home = { x, y };
    this.clock = startPuffClock(this.home, def.warnMs, def.zapEveryMs);
    this.lift = def.flyHeight;
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setCollideWorldBounds(true);
    this.setLift(def.flyHeight);
    this.play('idle');
    this.syncDepthAndShadow();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  /** Where it is drawn: floating off the ground. */
  get hurtbox(): Rect {
    const { width, height } = this.def.hurtbox;
    return boxAtFeet(this.sprite.x, this.sprite.y - this.lift, width, height);
  }

  get canHurt(): boolean {
    return this.state === 'hover';
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  setGun(gun: BoltGun): void {
    this.gun = gun;
  }

  update(deltaMs: number, target: Point): void {
    this.tickFlash(deltaMs);
    this.airMs += deltaMs;
    const { flyHeight: base, bobPx, bobPeriodMs } = this.def;
    this.setLift(flyHeight(base, bobPx, this.airMs, bobPeriodMs));
    if (this.state === 'hover') this.hover(deltaMs, target);
    else this.recover(deltaMs);
    this.syncDepthAndShadow();
  }

  takeHit({ damage, knockback }: HitSource): HitOutcome {
    applyDamage(this.health, damage);
    this.sprite.setVisible(true).setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.interrupt('hurt', this.def.hurtMs);
    this.sprite.setVelocity(knockback.x, knockback.y);
    return this.defeated ? 'defeated' : 'hurt';
  }

  /** The boomerang holds it still, blinking and harmless; any zap it was brewing is lost. */
  stun(ms: number): void {
    this.interrupt('stunned', ms);
    this.stop();
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  private hover(deltaMs: number, target: Point): void {
    // The zap comes out of its underside, level with the boys.
    const muzzle = { x: this.sprite.x, y: this.sprite.y - BOLT_HEIGHT };
    const near =
      Math.hypot(target.x - this.sprite.x, target.y - this.sprite.y) <= this.def.noticeRadius;
    const sees = near && (this.gun?.sees(muzzle) ?? false);
    const { warnMs, zapEveryMs } = this.def;
    const { warning, fires } = tickShot(this.clock, deltaMs, zapEveryMs, warnMs, sees);
    this.play(warning ? 'charge' : 'idle');
    if (fires) this.gun?.fire(muzzle, aimAt(muzzle, { x: target.x, y: target.y - BOLT_HEIGHT }));
    // It holds still to swell up, which is also the time to get at it.
    const v = warning ? { x: 0, y: 0 } : hoverVelocity(this.feet, this.home, target, this.def);
    this.sprite.setVelocity(v.x, v.y);
  }

  private recover(deltaMs: number): void {
    this.stateMs -= deltaMs;
    if (this.state === 'hurt' && this.def.hurtMs - this.stateMs >= KNOCKBACK_MS) this.stop();
    const blinkOff = this.state === 'stunned' && Math.floor(this.stateMs / STUN_BLINK_MS) % 2 === 1;
    this.sprite.setVisible(!blinkOff);
    if (this.stateMs > 0) return;
    this.state = 'hover';
    this.sprite.setVisible(true);
  }

  private interrupt(state: PuffState, ms: number): void {
    this.state = state;
    this.stateMs = ms;
    // It has to swell up again from the start before it zaps.
    this.clock.waitMs = Math.max(this.clock.waitMs, this.def.warnMs);
    this.play('hurt');
  }

  /** Carries on if it's already playing; it only ever faces the viewer. */
  private play(sheet: keyof ZapperDef['sheets']): void {
    this.sprite.play(animationKey(this.def.sheets[sheet], 'down'), true);
  }

  /**
   * Draws it `px` above its feet. The body stays at its feet on the ground, so walls stop it
   * where its shadow is.
   */
  private setLift(px: number): void {
    this.lift = px;
    const feetY = this.def.feetY + px;
    this.sprite.setOrigin(0.5, feetY / this.sprite.height);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setOffset((this.sprite.width - this.def.body.width) / 2, feetY - this.def.body.height);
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
