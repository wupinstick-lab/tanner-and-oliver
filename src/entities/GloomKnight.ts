import * as Phaser from 'phaser';
import {
  GLOOM_KNIGHT,
  GLOOM_KNIGHT_DEFEAT,
  GLOOM_KNIGHT_TEXTURES as TEXTURES,
} from '../data/bosses';
import { HIT_FLASH_MS, SCREEN_SHAKE_INTENSITY, SCREEN_SHAKE_MS } from '../data/combat';
import { SHADOW_ALPHA } from '../data/constants';
import type { GloomKnightEnemyDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import { GloomKnightBrain, helmetRest, type GloomKnightAction } from '../systems/gloomKnightBrain';
import { BossBar } from './BossBar';
import type { Boss, EnemyReach, HitOutcome, HitSource } from './Enemy';

/** His sword blinks gold before it comes down (ART.md Gold trim). */
const WARN_TINT = 0xf0c850;
const WARN_BLINK_MS = 100;
/** The floor his sword will land on, shaded while he warns. */
const STRIP_COLOR = 0x2a1e2e;
const STRIP_ALPHA = 0.35;
/** His shadow, as a multiple of the small character shadow. */
const SHADOW_SCALE = 2;
/** The sword's middle from his feet when it's down in front of him. */
const SWORD_DOWN_REACH = 28;
const SWORD_DOWN_HEIGHT = 5;
/** ...and upright in his fist, carried while he walks and lifted to strike. */
const SWORD_CARRIED = {
  down: { x: -16, y: -25 },
  up: { x: 16, y: -25 },
  left: { x: -9, y: -25 },
  right: { x: 9, y: -25 },
} as const;
const SWORD_LIFTED = {
  down: { x: -12, y: -52 },
  up: { x: 12, y: -52 },
  left: { x: -14, y: -28 },
  right: { x: 14, y: -28 },
} as const;
/** Where the popped helmet lands, from his feet, and how high it flies. */
const HELMET_SPOT = { x: -30, y: 2 };
const HELMET_POP_HEIGHT = 22;
/** The helmet's middle above his feet when it's on. */
const HELMET_ON_HEIGHT = 24;
const HELMET_HALF_HEIGHT = 11;
/** He rocks a pixel from side to side while he walks, staggers or falls apart. */
const ROCK_MS = 180;
/** The strip of the leader that has to be under the sword: the floor at his feet. */
const FEET_HEIGHT = 6;
const QUARTER_TURN = 90;
const SWORD_ANGLE = { up: 0, right: 90, down: 180, left: 270 } as const;
const STEP = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const;

/**
 * The Gloom Knight in the room (Morty's Cloud Tower): draws what his brain
 * (systems/gloomKnightBrain.ts) is doing. `sprite` is whatever is moving: the suit of armour,
 * or the fog once it's out, while the empty suit stands on its own (`suit`). Like a fog wisp,
 * the fog can only be hit in the boys' lantern light (WorldScene tells him with `setLit`).
 */
export class GloomKnight implements Boss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly defeat = GLOOM_KNIGHT_DEFEAT;
  private readonly brain: GloomKnightBrain;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly suit: Phaser.GameObjects.Image;
  private readonly helmet: Phaser.GameObjects.Image;
  private readonly sword: Phaser.GameObjects.Image;
  private readonly strip: Phaser.GameObjects.Graphics;
  private readonly bar: BossBar;
  private shown: GloomKnightAction = 'walk';
  private lit = false;
  private flashMs = 0;
  private ageMs = 0;
  /** Where the leader was last, for the helmet to roll to. */
  private leader: Point;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: GloomKnightEnemyDef,
    x: number,
    y: number,
  ) {
    this.brain = new GloomKnightBrain({ x, y });
    this.leader = { x, y };
    this.shadow = scene.add.image(x, y, 'shadow').setAlpha(SHADOW_ALPHA).setScale(SHADOW_SCALE);
    this.strip = scene.add.graphics();
    this.suit = scene.add.image(x, y, TEXTURES.empty).setOrigin(0.5, 1).setVisible(false);
    this.helmet = scene.add.image(x, y, TEXTURES.helmet).setVisible(false);
    this.sword = scene.add.image(x, y, TEXTURES.sword);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    this.bar = new BossBar(scene, def.maxHp);
    this.draw();
  }

  get feet(): Point {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  get hurtbox(): Rect {
    const { width, height } = this.brain.isFog ? this.def.fogHurtbox : this.def.hurtbox;
    return boxAtFeet(this.sprite.x, this.sprite.y, width, height);
  }

  get canHurt(): boolean {
    return this.brain.touchHurts;
  }

  get defeated(): boolean {
    return this.brain.action === 'defeated';
  }

  /** Fog, out of the light, or still pouring out, or on its way home. */
  get passesThrough(): boolean {
    const { isFog, action, rising } = this.brain;
    return isFog && (!this.lit || rising || action === 'return');
  }

  /** How strong his own glow is in the dark (0..1). */
  readonly glowAmount = 1;

  get inArmour(): boolean {
    return !this.brain.isFog;
  }

  setLit(lit: boolean): void {
    this.lit = lit;
  }

  update(deltaMs: number, target: Point): void {
    this.leader = { x: target.x, y: target.y };
    this.ageMs += deltaMs;
    this.sprite.anims.resume();
    this.brain.update(deltaMs, { leader: this.leader, feet: this.feet });
    this.react();
    const { velocity, slideTo } = this.brain;
    this.sprite.setVelocity(velocity.x, velocity.y);
    if (slideTo) this.sprite.setPosition(slideTo.x, slideTo.y);
    if (this.flashMs > 0) this.flashMs -= deltaMs;
    this.draw();
  }

  takeHit({ damage, knockback, blast }: HitSource): HitOutcome {
    const outcome = this.brain.hit({ damage, knockback, lit: this.lit, blast });
    if (outcome !== 'blocked') {
      this.flashMs = HIT_FLASH_MS;
      this.bar.show(this.brain.hp);
    }
    this.draw();
    return outcome;
  }

  /** The boomerang clinks off his armour; it holds the fog still in the light. */
  stun(ms: number): void {
    this.brain.hold(ms, this.lit);
  }

  /** His sword coming down. */
  reach(body: Rect): EnemyReach | undefined {
    const strip = this.brain.action === 'swing' ? this.brain.swingStrip : undefined;
    const feet = { ...body, y: body.y + body.height - FEET_HEIGHT, height: FEET_HEIGHT };
    if (!strip || !rectsOverlap(strip, feet)) return undefined;
    return { damage: GLOOM_KNIGHT.swing.damage, from: this.feet };
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
    this.sprite.anims.pause();
  }

  /**
   * Beaten: the empty suit wobbles, falls in a heap, and the helmet rolls to the boys' feet.
   * `coughed` is told where it stopped.
   */
  sulk(coughed: (mouth: Point) => void): void {
    const { x, y } = this.brain.stand;
    const { dizzyMs, rollSpeed, rollStopShort, rollClear, rollQuarterPx } = GLOOM_KNIGHT_DEFEAT;
    this.strip.clear();
    this.sprite.setVelocity(0, 0).setPosition(x, y).setDepth(y).clearTint();
    this.pose('idle');
    this.shadow.setPosition(x, y - 1);
    this.suit.setVisible(false);
    this.helmet.setVisible(false);
    this.scene.tweens.addCounter({
      from: 0,
      to: dizzyMs,
      duration: dizzyMs,
      onUpdate: (tween) => this.sprite.setX(Math.round(x) + rocking(tween.getValue() ?? 0)),
      onComplete: () => {
        this.sprite.setVisible(false);
        this.suit.setTexture(TEXTURES.heap).setPosition(Math.round(x), Math.round(y)).setDepth(y);
        this.suit.setVisible(true);
        this.sword.setVisible(false);
        this.scene.cameras.main.shake(SCREEN_SHAKE_MS, SCREEN_SHAKE_INTENSITY);
        const from = { x, y: y + HELMET_SPOT.y };
        const to = helmetRest(from, this.leader, rollStopShort, rollClear);
        const roll = Math.hypot(to.x - from.x, to.y - from.y);
        const turn = to.x < from.x ? -QUARTER_TURN : QUARTER_TURN;
        // Whole turns of a quarter only, and it always comes to rest the right way up.
        const quarters = Math.round(roll / rollQuarterPx / 4) * 4;
        this.helmet.setVisible(true);
        this.scene.tweens.addCounter({
          from: 0,
          to: 1,
          duration: (roll / rollSpeed) * 1000,
          onUpdate: (rolling) => {
            const t = rolling.getValue() ?? 0;
            const at = {
              x: from.x + (to.x - from.x) * t,
              y: from.y + (to.y - from.y) * t,
            };
            this.placeHelmet(at, 0).setAngle(Math.round(quarters * t) * turn);
          },
          onComplete: () => coughed({ x: this.helmet.x, y: this.helmet.y }),
        });
      },
    });
  }

  /** The last of the fog rises out of the heap and fades; then the heap pops into sparkles. */
  flop(splashed: (at: Point) => void): void {
    const { x, y } = this.brain.stand;
    const { flopMs, fogRise } = GLOOM_KNIGHT_DEFEAT;
    this.pose('fog');
    this.sprite.anims.resume();
    this.sprite
      .clearTint()
      .setPosition(x, y)
      .setDepth(y + 1)
      .setVisible(true);
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: flopMs,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        this.sprite.setY(Math.round(y - fogRise * t)).setAlpha(1 - t);
      },
      onComplete: () => {
        for (const part of [this.sprite, this.suit, this.helmet, this.shadow]) {
          part.setVisible(false);
        }
        splashed({ x, y: y - HELMET_HALF_HEIGHT });
      },
    });
  }

  destroy(): void {
    for (const part of [this.sprite, this.shadow, this.suit, this.helmet, this.sword]) {
      part.destroy();
    }
    this.strip.destroy();
    this.bar.destroy();
  }

  /** What changes the moment he starts doing something else. */
  private react(): void {
    const { action } = this.brain;
    if (action === this.shown) return;
    this.shown = action;
    // The sword hits the floor.
    if (action === 'stuck') this.scene.cameras.main.shake(SCREEN_SHAKE_MS, SCREEN_SHAKE_INTENSITY);
    if (action === 'close') this.sprite.setPosition(this.brain.stand.x, this.brain.stand.y);
  }

  private draw(): void {
    const { action, isFog, stand } = this.brain;
    const bare = action === 'open' || action === 'close';
    this.pose(this.sheet());
    // Headless he's the still suit; the sprite is there again once he's whole, or as fog.
    this.sprite.setVisible(!bare);
    const faint = isFog && this.passesThrough;
    this.sprite.setAlpha(faint ? GLOOM_KNIGHT.fog.unlitAlpha : 1).setDepth(this.sprite.y);
    if (this.flashMs > 0) this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    else this.sprite.clearTint();

    this.suit.setVisible(isFog || bare).setDepth(stand.y);
    this.suit.setPosition(Math.round(stand.x), Math.round(stand.y));
    if (bare && this.flashMs > 0) this.suit.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    else this.suit.clearTint();
    this.shadow.setPosition(Math.round(stand.x), Math.round(stand.y) - 1).setDepth(stand.y - 1);
    this.drawHelmet(isFog || bare);
    this.drawSword();
    this.drawStrip();
  }

  /** Popping off in an arc, lying by the suit, and hopping back on. */
  private drawHelmet(off: boolean): void {
    this.helmet.setVisible(off);
    if (!off) return;
    const { action, stand, progress } = this.brain;
    const t = action === 'open' ? progress : action === 'close' ? 1 - progress : 1;
    const arc = 4 * HELMET_POP_HEIGHT * t * (1 - t) + HELMET_ON_HEIGHT * (1 - t);
    const at = { x: stand.x + HELMET_SPOT.x * t, y: stand.y + HELMET_SPOT.y * t };
    this.placeHelmet(at, arc).setAngle(0);
  }

  /** The helmet's bottom edge on the floor at `at`, `height` px up. */
  private placeHelmet(at: Point, height: number): Phaser.GameObjects.Image {
    const y = Math.round(at.y - HELMET_HALF_HEIGHT - height);
    return this.helmet.setPosition(Math.round(at.x), y).setDepth(at.y + 1);
  }

  /** Carried at his side, up over his head, or down with its point in the floor. */
  private drawSword(): void {
    const { action, stand, facing } = this.brain;
    const at = { x: Math.round(stand.x), y: Math.round(stand.y) };
    this.sword.clearTint();
    if (action === 'walk') {
      const hand = SWORD_CARRIED[facing];
      this.sword.setPosition(at.x + hand.x, at.y + hand.y);
      this.sword.setAngle(0).setDepth(stand.y + (facing === 'up' ? -0.5 : 0.5));
      return;
    }
    if (action === 'windup') {
      const hand = SWORD_LIFTED[facing];
      this.sword
        .setPosition(at.x + hand.x, at.y + hand.y)
        .setAngle(0)
        .setDepth(stand.y + 0.5);
      if (Math.floor(this.ageMs / WARN_BLINK_MS) % 2 === 0) {
        this.sword.setTint(WARN_TINT).setTintMode(Phaser.TintModes.FILL);
      }
      return;
    }
    const { x, y } = STEP[facing];
    this.sword.setPosition(
      at.x + x * SWORD_DOWN_REACH,
      at.y + y * SWORD_DOWN_REACH - (y === 0 ? SWORD_DOWN_HEIGHT : 0),
    );
    this.sword.setAngle(SWORD_ANGLE[facing]).setDepth(stand.y + (y < 0 ? -0.5 : 0.5));
  }

  /** The floor his sword is about to land on. */
  private drawStrip(): void {
    this.strip.clear();
    const strip = this.brain.action === 'windup' ? this.brain.swingStrip : undefined;
    if (!strip) return;
    this.strip.fillStyle(STRIP_COLOR, STRIP_ALPHA).setDepth(1);
    this.strip.fillRect(Math.round(strip.x), Math.round(strip.y), strip.width, strip.height);
  }

  /** Which of his sheets shows what he's doing. */
  private sheet(): keyof GloomKnightEnemyDef['sheets'] {
    const { action, isFog, velocity } = this.brain;
    if (isFog) return 'fog';
    switch (action) {
      case 'walk':
        return velocity.x === 0 && velocity.y === 0 ? 'idle' : 'move';
      case 'windup':
        return 'raise';
      case 'swing':
        return 'chop';
      // Staggering, he leans on his sword.
      case 'stuck':
      case 'stagger':
        return 'stuck';
      case 'pull':
        return 'pull';
      default:
        return 'idle';
    }
  }

  /** Plays one of his sheets; his body stays the same box at his feet. */
  private pose(sheet: keyof GloomKnightEnemyDef['sheets']): void {
    const isFog = sheet === 'fog';
    const facing = isFog ? 'down' : this.brain.facing;
    this.sprite.play(animationKey(this.def.sheets[sheet], facing), true);
    const feetY = isFog ? this.def.fogFeetY : this.def.feetY;
    this.sprite.setOrigin(0.5, feetY / this.sprite.height);
    const { width, height } = this.def.body;
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(width, height, false);
    body.setOffset((this.sprite.width - width) / 2, feetY - height);
  }
}

/** A pixel one way, then the other. */
function rocking(ms: number): number {
  return Math.floor(ms / ROCK_MS) % 2 === 0 ? -1 : 1;
}
