import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { STUN_BLINK_MS } from '../data/boomerang';
import type { DrifterDef } from '../data/enemies';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { flyHeight } from '../systems/batBrain';
import type { Point } from '../systems/dash';
import { cycleStartMs, driftVelocity, wispPhase } from '../systems/wispBrain';
import type { Enemy, HitOutcome, HitSource } from './Enemy';
import { animationKey } from '../data/sprites';

/** Drifting about; reeling from a blow; knocked still by the boomerang. */
type WispState = 'drift' | 'hurt' | 'stunned';

/**
 * A fog wisp (Foggy Pass and Foggy Peak): fades in and out on a slow cycle and drifts after
 * the leader, a little off the ground, over pits. While faded it can't hurt or be hurt; while
 * it's shown, blows and the boomerang only touch it in the boys' lantern light (WorldScene
 * tells it with `setLit`). Rules in src/systems/wispBrain.ts.
 */
export class FogWisp implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  readonly flies = true;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: WispState = 'drift';
  private stateMs = 0;
  /** Where it is in its fade cycle; held still while it reels or is stunned. */
  private cycleMs: number;
  private airMs = 0;
  private driftMs = 0;
  private chasing = false;
  private lit = false;
  private lift: number;
  private flashMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: DrifterDef,
    x: number,
    y: number,
  ) {
    this.health = createHealth(def.maxHp);
    this.cycleMs = cycleStartMs(x, y, def);
    this.lift = def.flyHeight;
    this.shadow = scene.add.image(x, y - 1, 'shadow');
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setCollideWorldBounds(true);
    this.setLift(def.flyHeight);
    this.sprite.play(animationKey(def.sheets.idle, 'down'));
    this.show();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  /** Where it is drawn: floating off the ground. */
  get hurtbox(): Rect {
    const { width, height } = this.def.hurtbox;
    return boxAtFeet(this.sprite.x, this.sprite.y - this.lift, width, height);
  }

  /** Fully shown (fading in or out, it's only mist). */
  private get solid(): boolean {
    return this.state !== 'drift' || wispPhase(this.cycleMs, this.def).phase === 'shown';
  }

  get canHurt(): boolean {
    return this.state === 'drift' && this.solid;
  }

  get passesThrough(): boolean {
    return !this.solid || !this.lit;
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  setLit(lit: boolean): void {
    this.lit = lit;
  }

  update(deltaMs: number, target: Point): void {
    this.tickFlash(deltaMs);
    this.airMs += deltaMs;
    const { flyHeight: base, bobPx, bobPeriodMs } = this.def;
    this.setLift(flyHeight(base, bobPx, this.airMs, bobPeriodMs));
    if (this.state === 'drift') {
      this.cycleMs += deltaMs;
      this.drift(deltaMs, target);
    } else {
      this.stateMs -= deltaMs;
      if (this.stateMs <= 0) this.state = 'drift';
      if (this.state === 'hurt' && this.def.hurtMs - this.stateMs >= KNOCKBACK_MS) this.stop();
    }
    this.show();
  }

  /**
   * A blow it can be touched by (WorldScene only sends those, see `passesThrough`), or a
   * bomb's blast, which reaches it whenever it's shown. Faded, nothing touches it.
   */
  takeHit({ damage, knockback }: HitSource): HitOutcome {
    if (!this.solid) return 'blocked';
    applyDamage(this.health, damage);
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.sprite.setVelocity(knockback.x, knockback.y);
    this.state = 'hurt';
    this.stateMs = this.def.hurtMs;
    return this.defeated ? 'defeated' : 'hurt';
  }

  /** The boomerang holds it still, shown and harmless, blinking. */
  stun(ms: number): void {
    if (this.passesThrough) return;
    this.state = 'stunned';
    this.stateMs = ms;
    this.stop();
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  /** After the leader inside its chase radius, in a gentle wave; else it hangs where it is. */
  private drift(deltaMs: number, target: Point): void {
    const distance = Math.hypot(target.x - this.sprite.x, target.y - this.sprite.y);
    if (!this.chasing && distance <= this.def.chaseRadius) this.chasing = true;
    if (this.chasing && distance > this.def.giveUpRadius) this.chasing = false;
    if (!this.chasing) {
      this.stop();
      return;
    }
    this.driftMs += deltaMs;
    const { driftSpeed, waveAmplitude, wavePeriodMs } = this.def;
    const v = driftVelocity(
      this.feet,
      target,
      driftSpeed,
      this.driftMs,
      waveAmplitude,
      wavePeriodMs,
    );
    this.sprite.setVelocity(v.x, v.y);
  }

  /** How much of it shows: its fade, dimmer out of the light; a stunned one blinks. */
  private show(): void {
    const faded = this.state === 'drift' ? wispPhase(this.cycleMs, this.def).alpha : 1;
    const alpha = faded * (this.lit ? 1 : this.def.unlitAlpha);
    const blinkOff = this.state === 'stunned' && Math.floor(this.stateMs / STUN_BLINK_MS) % 2 === 1;
    this.sprite.setAlpha(blinkOff ? 0 : alpha);
    this.shadow.setAlpha(SHADOW_ALPHA * faded);
    this.sprite.setDepth(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1).setDepth(this.sprite.y - 0.5);
  }

  /** How faint its own glow is in the dark (0..1): it follows the fade. */
  get glowAmount(): number {
    return this.state === 'drift' ? wispPhase(this.cycleMs, this.def).alpha : 1;
  }

  /**
   * Draws it `px` above its feet. The body stays at its feet on the ground, so walls stop it
   * where its shadow is.
   */
  private setLift(px: number): void {
    this.lift = px;
    const height = this.sprite.height;
    const feetY = this.def.feetY + px;
    this.sprite.setOrigin(0.5, feetY / height);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setOffset((this.sprite.width - this.def.body.width) / 2, feetY - this.def.body.height);
  }

  private tickFlash(deltaMs: number): void {
    if (this.flashMs <= 0) return;
    this.flashMs -= deltaMs;
    if (this.flashMs <= 0) this.sprite.clearTint();
  }
}
