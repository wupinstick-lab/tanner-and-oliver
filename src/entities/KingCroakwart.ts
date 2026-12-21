import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS } from '../data/combat';
import { CROAKWART_DEFEAT, CROAKWART_TONGUE, KING_CROAKWART } from '../data/bosses';
import type { CroakwartEnemyDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { events } from '../core/GameContext';
import { boxAtFeet, type Rect } from '../systems/combat';
import {
  CroakwartBrain,
  bossArena,
  inRing,
  onTongue,
  shockwaveRadius,
  type CroakwartEvent,
} from '../systems/croakwartBrain';
import type { Point } from '../systems/dash';
import type { Boss, Enemy, EnemyReach, HitOutcome, HitSource } from './Enemy';

/** He only faces the viewer. */
const FACING = 'down';
/** Over everything on the floor, under the Above layer (WorldScene's is 10 000). */
const EFFECT_DEPTH = 9_000;
const HUD_DEPTH = 20_000;
/** His mouth glows while he aims (ART.md: a gentle glow, Gold trim). */
const AIM_TINT = 0xfff0a0;
const AIM_BLINK_MS = 100;

interface Ring {
  at: Point;
  ms: number;
}

/**
 * King Croakwart in the room: draws what his brain (systems/croakwartBrain.ts) is doing.
 * His sprite moves by hand along the brain's hops, so walls never push him about. The
 * tongue and the landing rings hurt the leader through `reach`; his croaks ask WorldScene
 * for slimes (`boss_croaked`).
 */
export class KingCroakwart implements Boss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly defeat = CROAKWART_DEFEAT;
  private readonly brain: CroakwartBrain;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly landing: Phaser.GameObjects.Image;
  private readonly effects: Phaser.GameObjects.Graphics;
  private readonly tongue: Phaser.GameObjects.Group;
  private readonly bar: Phaser.GameObjects.Graphics;
  private rings: Ring[] = [];
  private flashMs = 0;
  private aimMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: CroakwartEnemyDef,
    x: number,
    y: number,
  ) {
    const { width, height } = scene.physics.world.bounds;
    const arena = bossArena(width, height);
    // He starts on the big centre pad, so that's where he goes back to.
    this.brain = new CroakwartBrain({ x, y }, arena, { x, y });

    const scale = KING_CROAKWART.shadowScale;
    this.shadow = scene.add
      .image(x, y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setScale(scale);
    this.landing = scene.add
      .image(x, y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setScale(scale)
      .setVisible(false);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    this.sprite.setOrigin(0.5, def.feetY / def.frameSize);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setOffset((def.frameSize - def.body.width) / 2, def.feetY - def.body.height);
    body.setImmovable(true);
    body.moves = false;
    this.sprite.play(animationKey(def.sheets.idle, FACING));
    this.effects = scene.add.graphics().setDepth(EFFECT_DEPTH);
    this.tongue = scene.add.group();
    this.bar = scene.add.graphics().setScrollFactor(0).setDepth(HUD_DEPTH);
    this.place();
    this.drawBar();
  }

  get feet(): Point {
    return { ...this.brain.feet };
  }

  get hurtbox(): Rect {
    const { x, y } = this.brain.feet;
    return boxAtFeet(x, y - this.brain.height, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  get canHurt(): boolean {
    return this.brain.touchHurts;
  }

  get defeated(): boolean {
    return this.brain.action === 'defeated';
  }

  update(deltaMs: number, target: Point, others: readonly Enemy[] = []): void {
    const slimes = others.filter((e) => e.def.brain === 'hopper' && !e.defeated).length;
    const happened = this.brain.update(deltaMs, { leader: target, slimes });
    for (const event of happened) this.react(event);
    this.tick(deltaMs);
    this.place();
    this.drawEffects();
  }

  takeHit({ damage }: HitSource): HitOutcome {
    const outcome = this.brain.swordHit(damage);
    if (outcome === 'blocked') return outcome;
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
    if (outcome === 'hurt') this.play('hurt');
    this.drawBar();
    return outcome;
  }

  /** The boomerang: it only does anything on his puffed throat sac. */
  stun(): void {
    for (const event of this.drainHit()) this.react(event);
  }

  /** The tongue and the landing rings reach further than his body. */
  reach(body: Rect): EnemyReach | undefined {
    const middle = { x: body.x + body.width / 2, y: body.y + body.height / 2 };
    const { tongue, shockwave } = KING_CROAKWART;
    if (this.brain.aim && this.brain.tongue > 0) {
      const mouth = this.mouth();
      if (onTongue(mouth, this.brain.aim, this.brain.tongue, tongue.width + body.width, middle)) {
        return { damage: tongue.damage, from: mouth };
      }
    }
    for (const ring of this.rings) {
      const radius = shockwaveRadius(ring.ms, shockwave);
      // The ring runs along the ground: test where he stands.
      const feet = { x: middle.x, y: body.y + body.height };
      if (inRing(ring.at, radius, shockwave.thickness + body.height, feet)) {
        return { damage: shockwave.damage, from: ring.at };
      }
    }
    return undefined;
  }

  stop(): void {
    this.sprite.anims.pause();
  }

  /**
   * Beaten (his defeat scene): his rings and bar go, he reels a moment, then sits down hard
   * and coughs. `coughed` is told where his mouth is once the cough is over.
   */
  sulk(coughed: (mouth: Point) => void): void {
    this.rings = [];
    this.drawEffects();
    this.drawBar();
    this.sprite.clearTint();
    this.play('dizzy');
    this.scene.time.delayedCall(CROAKWART_DEFEAT.dizzyMs, () => {
      this.play('defeated');
      this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => coughed(this.mouth()));
    });
  }

  /**
   * He hops back into the pond behind him and sinks out of sight, sulking. `splashed` is told
   * where he went under; he's gone after that (call `destroy`).
   */
  flop(splashed: (at: Point) => void): void {
    const { flopTo, flopMs, flopHeight } = CROAKWART_DEFEAT;
    const from = { ...this.brain.feet };
    const to = { x: from.x + flopTo.x, y: from.y + flopTo.y };
    this.sprite.anims.stop();
    this.sprite.setFrame('crouch-down-0');
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: flopMs,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        const x = Math.round(from.x + (to.x - from.x) * t);
        const y = Math.round(from.y + (to.y - from.y) * t);
        // Up and down in one arc: highest halfway.
        const height = Math.round(4 * flopHeight * t * (1 - t));
        this.sprite.setPosition(x, y - height).setDepth(y);
        this.shadow.setPosition(x, y - 1).setDepth(y - 1);
      },
      onComplete: () => {
        this.shadow.setVisible(false);
        splashed(to);
        this.sink(to.y);
      },
    });
  }

  /** Down through the water line: the rows under it are cut off as he goes. */
  private sink(waterY: number): void {
    const { feetY, frameSize } = this.def;
    this.scene.tweens.addCounter({
      from: 0,
      to: feetY,
      duration: CROAKWART_DEFEAT.sinkMs,
      onUpdate: (tween) => {
        const sunk = Math.round(tween.getValue() ?? 0);
        this.sprite.setY(waterY + sunk).setCrop(0, 0, frameSize, feetY - sunk);
      },
      onComplete: () => this.sprite.setVisible(false),
    });
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
    this.landing.destroy();
    this.effects.destroy();
    this.tongue.destroy(true);
    this.bar.destroy();
  }

  private drainHit(): CroakwartEvent[] {
    if (!this.brain.boomerangHit()) return [];
    // The brain hands its events over on the next update; show the dizzy spell now.
    return this.brain.update(0, { leader: this.brain.feet, slimes: 0 });
  }

  private react(event: CroakwartEvent): void {
    const { feet } = this.brain;
    switch (event.kind) {
      case 'crouch':
        this.play('crouch');
        this.landing.setPosition(event.target.x, event.target.y - 1).setVisible(true);
        return;
      case 'hop':
        this.sprite.setFrame(`crouch-down-0`);
        return;
      case 'land':
        this.landing.setVisible(false);
        this.play('land');
        this.rings.push({ at: { ...event.at }, ms: 0 });
        this.scene.cameras.main.shake(120, 0.004);
        return;
      case 'aim':
        this.aimMs = 0;
        this.play('idle');
        return;
      case 'tongue':
        this.sprite.clearTint();
        this.play('tongue');
        return;
      case 'croak':
        // A big open-mouthed croak (no tongue: it didn't flash first).
        this.play('tongue');
        if (event.count > 0)
          events.emit('boss_croaked', { x: feet.x, y: feet.y, count: event.count });
        return;
      case 'puff':
        this.play('puff');
        return;
      case 'deflate':
        this.play('deflate');
        return;
      case 'dizzy':
        this.play('dizzy');
        return;
      case 'recover':
        this.play('idle');
        return;
      case 'defeated':
        this.play('defeated');
        this.drawBar();
        return;
      case 'phase':
        return;
    }
  }

  private play(sheet: keyof CroakwartEnemyDef['sheets']): void {
    this.sprite.play(animationKey(this.def.sheets[sheet], FACING));
  }

  private tick(deltaMs: number): void {
    if (this.flashMs > 0) {
      this.flashMs -= deltaMs;
      if (this.flashMs <= 0) this.sprite.clearTint();
    }
    if (this.brain.action === 'aim') {
      this.aimMs += deltaMs;
      const on = Math.floor(this.aimMs / AIM_BLINK_MS) % 2 === 0;
      if (on) this.sprite.setTint(AIM_TINT).setTintMode(Phaser.TintModes.MULTIPLY);
      else this.sprite.clearTint();
    }
    // Back to sitting once a move that played once is over.
    if (this.brain.action === 'sit' && !this.sprite.anims.isPlaying) this.play('idle');
    for (const ring of this.rings) ring.ms += deltaMs;
    this.rings = this.rings.filter((r) => r.ms < KING_CROAKWART.shockwave.ms);
  }

  /** Sprite up in the air by the hop's height; shadow and Y-sort on the ground. */
  private place(): void {
    const { x, y } = this.brain.feet;
    this.sprite.setPosition(Math.round(x), Math.round(y - this.brain.height));
    this.sprite.setDepth(y);
    this.shadow.setPosition(Math.round(x), Math.round(y) - 1).setDepth(y - 1);
    this.landing.setDepth(this.landing.y - 1);
  }

  private mouth(): Point {
    const { x, y } = this.brain.feet;
    return { x: x + KING_CROAKWART.mouth.x, y: y + KING_CROAKWART.mouth.y };
  }

  /** The landing rings, and the tongue as a line of beads with its tip. */
  private drawEffects(): void {
    const g = this.effects.clear();
    const { shockwave, ringLine, ringColor, tongueBeadGap } = KING_CROAKWART;
    for (const ring of this.rings) {
      const radius = Math.round(shockwaveRadius(ring.ms, shockwave));
      if (radius <= 0) continue;
      // Flattened, so it reads as lying on the ground.
      g.lineStyle(ringLine, ringColor, 1 - ring.ms / shockwave.ms);
      g.strokeEllipse(Math.round(ring.at.x), Math.round(ring.at.y), radius * 2, radius);
    }
    this.tongue.clear(true, true);
    const length = this.brain.tongue;
    const aim = this.brain.aim;
    if (!aim || length <= 0) return;
    const mouth = this.mouth();
    const depth = this.sprite.depth + 1;
    for (let d = 0; d < length - tongueBeadGap; d += tongueBeadGap) {
      const bead = this.scene.add.image(
        Math.round(mouth.x + aim.x * d),
        Math.round(mouth.y + aim.y * d),
        CROAKWART_TONGUE[0],
      );
      this.tongue.add(bead.setDepth(depth));
    }
    const tip = this.scene.add.image(
      Math.round(mouth.x + aim.x * length),
      Math.round(mouth.y + aim.y * length),
      CROAKWART_TONGUE[1],
    );
    this.tongue.add(tip.setDepth(depth));
  }

  /** A small bar at the top of the screen (dungeon-1.md Q5): the hits count down on it. */
  private drawBar(): void {
    const { width, height, top, fill, back, outline } = KING_CROAKWART.healthBar;
    const left = Math.round((this.scene.scale.gameSize.width - width) / 2);
    const g = this.bar.clear();
    if (this.defeated) return;
    g.fillStyle(outline).fillRect(left - 1, top - 1, width + 2, height + 2);
    g.fillStyle(back).fillRect(left, top, width, height);
    const filled = Math.round((width * this.brain.hp) / this.def.maxHp);
    g.fillStyle(fill).fillRect(left, top, filled, height);
  }
}
