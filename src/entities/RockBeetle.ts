import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE, SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS, KNOCKBACK_MS } from '../data/combat';
import { STUN_BLINK_MS } from '../data/boomerang';
import type { ChargerDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import type { Facing } from '../components/movement';
import { applyDamage, createHealth, isDefeated, type Health } from '../components/health';
import { boxAtFeet, type Rect } from '../systems/combat';
import { blowLands, clearLine, FACING_STEP, lineUp } from '../systems/beetleBrain';
import type { Point } from '../systems/dash';
import type { Enemy, HitOutcome, HitSource } from './Enemy';

/** What it's doing; each but wandering about runs on its own timer (stateMs). */
type BeetleState = 'about' | 'scrape' | 'charge' | 'dizzy' | 'hurt' | 'stunned';

/** Dizzy is only drawn facing the viewer. */
const VIEWER: Facing = 'down';
const WAYS: readonly Facing[] = ['up', 'down', 'left', 'right'];

/**
 * A rock beetle: wanders about, and when the leader stands in line with it scrapes its feet
 * and charges straight at him until something stops it. Bonking a wall leaves it dizzy, and
 * only then do blows get through its shell, unless a bomb has broken the shell for good.
 * Deciding is in src/systems/beetleBrain.ts.
 */
export class RockBeetle implements Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly health: Health;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: BeetleState = 'about';
  private stateMs = 0;
  /** Walking or resting while it wanders, and for how much longer. */
  private walking = false;
  private wanderMs: number;
  private facing: Facing = 'down';
  private shellBroken = false;
  private knockbackMs = 0;
  private flashMs = 0;
  /** The room's walkable test (WorldScene gives it), so it can't see through walls. */
  private walkable: (x: number, y: number) => boolean = () => true;

  constructor(
    scene: Phaser.Scene,
    readonly def: ChargerDef,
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
    // Each beetle starts at a different point of its rest, so they don't all set off together.
    this.wanderMs = Math.random() * def.restMs;
    this.play(this.sheet('idle'));
    this.syncDepthAndShadow();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  get hurtbox(): Rect {
    return boxAtFeet(this.sprite.x, this.sprite.y, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  get canHurt(): boolean {
    return this.state === 'about' || this.state === 'scrape' || this.state === 'charge';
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
    if (this.state === 'about') this.wander(deltaMs, target);
    else if (this.state === 'charge') this.charge(deltaMs);
    else this.tickState(deltaMs);
    this.syncDepthAndShadow();
  }

  setGround(walkable: (x: number, y: number) => boolean): void {
    this.walkable = walkable;
  }

  takeHit({ damage, knockback, blast }: HitSource): HitOutcome {
    const dizzy = this.state === 'dizzy';
    if (!blowLands({ shellBroken: this.shellBroken, dizzy, blast: blast === true })) {
      return 'blocked';
    }
    if (blast) this.shellBroken = true;
    this.endStun();
    applyDamage(this.health, damage);
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    this.knockbackMs = KNOCKBACK_MS;
    this.sprite.setVelocity(knockback.x, knockback.y);
    this.enter('hurt', this.def.hurtMs);
    this.sprite.play(animationKey(this.sheet('hurt'), this.facing));
    return this.defeated ? 'defeated' : 'hurt';
  }

  /** The boomerang freezes it, blinking and harmless; its shell still turns blows aside. */
  stun(ms: number): void {
    this.enter('stunned', ms);
    this.knockbackMs = 0;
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

  private enter(state: BeetleState, ms: number): void {
    this.state = state;
    this.stateMs = ms;
  }

  /** Walks a little in a random way, rests, and watches for the leader to line up. */
  private wander(deltaMs: number, target: Point): void {
    const toTarget = { x: target.x - this.sprite.x, y: target.y - this.sprite.y };
    const way = lineUp(toTarget, this.def.lineTolerance, this.def.chargeRange);
    if (way && clearLine(this.feet, target, this.def.sightStep, this.walkable)) {
      this.facing = way;
      this.enter('scrape', this.def.scrapeMs);
      this.sprite.setVelocity(0, 0);
      this.play(this.sheet('scrape'));
      return;
    }
    this.wanderMs -= deltaMs;
    if (this.wanderMs > 0) return;
    this.walking = !this.walking;
    if (!this.walking) {
      this.wanderMs = this.def.restMs;
      this.sprite.setVelocity(0, 0);
      this.play(this.sheet('idle'));
      return;
    }
    this.wanderMs = this.def.walkMs;
    this.facing = WAYS[Math.floor(Math.random() * WAYS.length)] ?? 'down';
    const step = FACING_STEP[this.facing];
    this.sprite.setVelocity(step.x * this.def.walkSpeed, step.y * this.def.walkSpeed);
    this.play(this.sheet('move'));
  }

  /** Runs straight on; a wall (or anything solid) stops it dead and leaves it dizzy. */
  private charge(deltaMs: number): void {
    this.stateMs += deltaMs;
    const step = FACING_STEP[this.facing];
    this.sprite.setVelocity(step.x * this.def.chargeSpeed, step.y * this.def.chargeSpeed);
    // Physics marks the side it ran into: blocked by the walls, touching a block or gate.
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (body.blocked[this.facing] || body.touching[this.facing]) {
      this.sprite.setVelocity(0, 0);
      this.enter('dizzy', this.def.dizzyMs);
      this.sprite.play(animationKey(this.sheet('dizzy'), VIEWER));
      return;
    }
    if (this.stateMs >= this.def.chargeMaxMs) this.backToWandering();
  }

  private tickState(deltaMs: number): void {
    this.stateMs -= deltaMs;
    if (this.state === 'stunned') {
      this.sprite.setVisible(Math.floor(this.stateMs / STUN_BLINK_MS) % 2 === 0);
    }
    if (this.knockbackMs <= 0) this.sprite.setVelocity(0, 0);
    if (this.stateMs > 0) return;
    if (this.state === 'scrape') {
      this.enter('charge', 0);
      this.play(this.sheet('move'));
      return;
    }
    this.endStun();
    this.backToWandering();
  }

  private backToWandering(): void {
    this.enter('about', 0);
    this.walking = false;
    this.wanderMs = this.def.restMs;
    this.sprite.setVelocity(0, 0);
    this.play(this.sheet('idle'));
  }

  private endStun(): void {
    this.sprite.setVisible(true);
    this.sprite.anims.resume();
  }

  /** The sheet for an animation, from the broken-shell set once a bomb has cracked it. */
  private sheet(animation: 'idle' | 'move' | 'scrape' | 'hurt' | 'dizzy'): string {
    const { sheets } = this.def;
    if (!this.shellBroken) return sheets[animation];
    const broken = {
      idle: sheets.brokenIdle,
      move: sheets.brokenMove,
      scrape: sheets.brokenScrape,
      hurt: sheets.brokenHurt,
      dizzy: sheets.brokenDizzy,
    };
    return broken[animation];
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
