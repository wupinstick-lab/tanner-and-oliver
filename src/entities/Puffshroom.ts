import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE, SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { STUN_BLINK_MS } from '../data/boomerang';
import type { WaddlerDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { events } from '../core/GameContext';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { hopVelocity, nextSlimeMode, type SlimeMode } from '../systems/slimeBrain';
import type { Point } from '../systems/dash';
import type { Enemy, HitOutcome, HitSource } from './Enemy';

/** Puffshrooms only face the viewer. */
const FACING = 'down';

type WaddlerState = 'rest' | 'walk' | 'hurt' | 'puff';

/**
 * A puffshroom: rests, then waddles a little way (towards the leader once it has noticed
 * him, never fast). A hit makes it flinch, then squash and puff out a spore cloud
 * (`spores_released`; WorldScene draws the cloud and slows boys inside it).
 */
export class Puffshroom implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: WaddlerState = 'rest';
  private stateMs: number;
  private mode: SlimeMode = 'wander';
  private knockbackMs = 0;
  private flashMs = 0;
  /** Time left frozen by the boomerang. */
  private stunMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly def: WaddlerDef,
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
    // Start each one at a different point of its rest so they don't all set off together.
    this.stateMs = Math.random() * def.restMs;
    this.syncDepthAndShadow();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  get hurtbox(): Rect {
    return boxAtFeet(this.sprite.x, this.sprite.y, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  get canHurt(): boolean {
    return this.state !== 'hurt' && this.stunMs <= 0;
  }

  get defeated(): boolean {
    return isDefeated(this.health);
  }

  update(deltaMs: number, target: Point): void {
    this.tickFlash(deltaMs);
    if (this.knockbackMs > 0) {
      this.knockbackMs -= deltaMs;
      if (this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    }
    if (this.stunMs > 0) this.tickStun(deltaMs);
    else this.tickState(deltaMs, target);
    this.syncDepthAndShadow();
  }

  takeHit({ damage, knockback }: HitSource): HitOutcome {
    this.endStun();
    applyDamage(this.health, damage);
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.knockbackMs = KNOCKBACK_MS;
    this.sprite.setVelocity(knockback.x, knockback.y);
    this.enter('hurt', this.def.hurtMs, this.def.sheets.hurt);
    return this.defeated ? 'defeated' : 'hurt';
  }

  stun(ms: number): void {
    this.stunMs = ms;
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

  private enter(state: WaddlerState, ms: number, sheet: string): void {
    this.state = state;
    this.stateMs = ms;
    this.sprite.play(animationKey(sheet, FACING), state === 'walk');
  }

  private tickState(deltaMs: number, target: Point): void {
    const toTarget = { x: target.x - this.sprite.x, y: target.y - this.sprite.y };
    this.mode = nextSlimeMode(this.mode, Math.hypot(toTarget.x, toTarget.y), this.def);
    this.stateMs -= deltaMs;
    if (this.stateMs > 0) return;
    switch (this.state) {
      case 'hurt':
        // The flinch is over: squash down and puff the spores out.
        this.sprite.setVelocity(0, 0);
        this.enter('puff', this.def.puffMs, this.def.sheets.puff);
        events.emit('spores_released', { x: this.sprite.x, y: this.sprite.y });
        return;
      case 'walk':
      case 'puff':
        this.rest();
        return;
      case 'rest': {
        const v = hopVelocity(this.mode, toTarget, this.def.walkSpeed, Math.random);
        this.sprite.setVelocity(v.x, v.y);
        this.enter('walk', this.def.walkMs, this.def.sheets.move);
        return;
      }
    }
  }

  private rest(): void {
    this.sprite.setVelocity(0, 0);
    this.enter('rest', this.def.restMs, this.def.sheets.idle);
  }

  /** Frozen and blinking; once it wears off it rests, then carries on. */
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
