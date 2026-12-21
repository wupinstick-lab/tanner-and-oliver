import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import { HIT_FLASH_MS } from '../data/combat';
import { KING_CROAKWART, ROCKTOPUS, ROCKTOPUS_DEFEAT, ROCKTOPUS_TEXTURES } from '../data/bosses';
import type { RocktopusEnemyDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { events } from '../core/GameContext';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import {
  RocktopusBrain,
  shotPoint,
  sweepArea,
  tentacleArea,
  type RocktopusEvent,
  type Shot,
  type Tentacle,
} from '../systems/rocktopusBrain';
import type { Point } from '../systems/dash';
import type { Boss, EnemyReach, HitOutcome, HitSource } from './Enemy';

/** He only faces the viewer. */
const FACING = 'down';
/** Over everything on the floor, under the Above layer (WorldScene's is 10 000). */
const EFFECT_DEPTH = 9_000;
const HUD_DEPTH = 20_000;
/** Sitting in his pool he bobs a pixel up and down. */
const BOB_MS = 450;
/** Each floor hole is a small dark dip; it opens wider (`radius`) before a tentacle comes up. */
const HOLE = { color: 0x1c2a3e, alpha: 0.75, rest: 4, radius: 9 };
/** A sweep's row shimmers before it comes (Water ramp). */
const SWEEP_WARN = { color: 0x7cc0f0, alpha: 0.5, blinkMs: 120, line: 2 };
/** Pebbles of a broken rock fly this far and fade over this long. */
const PEBBLES = { count: 4, spread: 14, ms: 450 };
const SPLAT_MS = 1500;
/** The stars spin this far over his head while he's dizzy. */
const STARS_ABOVE = 44;

/**
 * Rocktopus in the room: draws what his brain (systems/rocktopusBrain.ts) is doing. His body
 * sits in the pool with his rock plates over it; tentacles come up out of the floor holes
 * (Tiled `tentacle_hole` points, given to `setHoles`). Slams, sweeps and landing rocks hurt
 * the leader through `reach`; a blast reaches his plates through `blastAt`.
 */
export class Rocktopus implements Boss {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly defeat = ROCKTOPUS_DEFEAT;
  private brain: RocktopusBrain;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly plates: Phaser.GameObjects.Image[];
  private readonly stars: Phaser.GameObjects.Sprite;
  private readonly effects: Phaser.GameObjects.Graphics;
  private readonly bar: Phaser.GameObjects.Graphics;
  private readonly parts = new Map<Tentacle, Phaser.GameObjects.Sprite>();
  private readonly shotPics = new Map<Shot, Phaser.GameObjects.Image>();
  private sweeper: Phaser.GameObjects.Sprite | undefined;
  private leader: Point;
  private holes: readonly Point[] = [];
  private flashMs = 0;
  private bobMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: RocktopusEnemyDef,
    x: number,
    y: number,
  ) {
    this.leader = { x, y };
    this.brain = this.newBrain({ x, y }, []);
    this.shadow = scene.add
      .image(x, y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setScale(KING_CROAKWART.shadowScale)
      .setVisible(false);
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    this.sprite.setOrigin(0.5, def.feetY / def.frameHeight);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.body.width, def.body.height);
    body.setOffset((def.frameWidth - def.body.width) / 2, def.feetY - def.body.height);
    body.setImmovable(true);
    body.moves = false;
    this.play('idle');
    this.plates = ROCKTOPUS_TEXTURES.plates.map((key) =>
      scene.add.image(x, y, key).setOrigin(0.5, def.feetY / def.frameHeight),
    );
    this.stars = scene.add.sprite(x, y, def.sheets.stars).setVisible(false);
    this.stars.play(animationKey(def.sheets.stars, FACING));
    this.effects = scene.add.graphics().setDepth(EFFECT_DEPTH);
    this.bar = scene.add.graphics().setScrollFactor(0).setDepth(HUD_DEPTH);
    this.place();
    this.drawBar();
  }

  /** The floor holes his tentacles come up through (Tiled `tentacle_hole` points). */
  setHoles(holes: readonly Point[]): void {
    this.holes = holes;
    this.brain = this.newBrain(this.brain.feet, holes);
  }

  get feet(): Point {
    return { ...this.brain.feet };
  }

  get hurtbox(): Rect {
    const { x, y } = this.brain.feet;
    return boxAtFeet(x, y, this.def.hurtbox.width, this.def.hurtbox.height);
  }

  /** In his pool nobody can reach him; beached, he's too dizzy to hurt anyone. */
  get canHurt(): boolean {
    return false;
  }

  get defeated(): boolean {
    return this.brain.action === 'defeated';
  }

  /** A thrown bomb that comes down on him lies on him, not in the pool. */
  catchesThrow(point: Point): boolean {
    const { x, y, width, height } = this.hurtbox;
    return point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height;
  }

  update(deltaMs: number, target: Point): void {
    this.leader = target;
    for (const event of this.brain.update(deltaMs, { leader: target })) this.react(event);
    this.tick(deltaMs);
    this.place();
    this.drawParts();
    this.drawEffects();
  }

  takeHit({ damage }: HitSource): HitOutcome {
    const outcome = this.brain.swordHit(damage);
    if (outcome === 'blocked') return outcome;
    this.flash();
    if (outcome === 'hurt') this.play('hurt');
    for (const event of this.brain.update(0, { leader: this.leader })) this.react(event);
    this.drawBar();
    return outcome;
  }

  /** A bomb's blast: it knocks a plate off if it reaches him or a standing tentacle. */
  blastAt(reaches: (box: Rect) => boolean): void {
    const slam = ROCKTOPUS.slam;
    const hit = this.brain.blast(reaches(this.hurtbox), (t) => {
      const area = tentacleArea(t, slam);
      return area !== undefined && reaches(area);
    });
    if (!hit) return;
    this.flash();
    for (const event of this.brain.update(0, { leader: this.leader })) this.react(event);
  }

  /** Beaten on the shore: his tentacles and rocks go, he sits dizzy, then slumps and coughs. */
  sulk(coughed: (mouth: Point) => void): void {
    this.clearParts();
    this.drawBar();
    this.sprite.clearTint();
    this.stars.setVisible(false);
    this.play('dizzy');
    this.scene.time.delayedCall(this.defeat.dizzyMs, () => {
      this.play('defeated');
      this.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        const { x, y } = this.brain.feet;
        coughed({ x: x + this.defeat.mouth.x, y: y + this.defeat.mouth.y });
      });
    });
  }

  /** He slides back from the shore into his pool and sinks out of sight, sulking. */
  flop(splashed: (at: Point) => void): void {
    const from = { ...this.brain.feet };
    const to = this.brain.pool;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: this.defeat.flopMs,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        const x = Math.round(from.x + (to.x - from.x) * t);
        const y = Math.round(from.y + (to.y - from.y) * t);
        this.sprite.setPosition(x, y).setDepth(y);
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
    const { feetY, frameWidth } = this.def;
    this.scene.tweens.addCounter({
      from: 0,
      to: feetY,
      duration: this.defeat.sinkMs,
      onUpdate: (tween) => {
        const sunk = Math.round(tween.getValue() ?? 0);
        this.sprite.setY(waterY + sunk).setCrop(0, 0, frameWidth, feetY - sunk);
      },
      onComplete: () => this.sprite.setVisible(false),
    });
  }

  /** The boomerang just bounces off him. */
  stun(): void {}

  /** His tentacles, a sweep and landing rocks reach further than his body. */
  reach(body: Rect): EnemyReach | undefined {
    const { slam, sweep, rock } = ROCKTOPUS;
    for (const t of this.brain.tentacles) {
      const area = tentacleArea(t, slam);
      if (area && rectsOverlap(area, body)) return { damage: slam.damage, from: t.hole };
    }
    const swept = this.brain.sweep && sweepArea(this.brain.sweep, sweep);
    if (swept && rectsOverlap(swept, body)) {
      return { damage: sweep.damage, from: { x: this.brain.sweep!.x, y: this.brain.sweep!.y } };
    }
    const feet = { x: body.x + body.width / 2, y: body.y + body.height };
    for (const impact of this.brain.impacts) {
      if (impact.kind !== 'rock') continue;
      if (Math.hypot(feet.x - impact.at.x, feet.y - impact.at.y) <= rock.radius) {
        return { damage: rock.damage, from: impact.at };
      }
    }
    return undefined;
  }

  stop(): void {
    this.sprite.anims.pause();
  }

  destroy(): void {
    this.clearParts();
    this.sprite.destroy();
    this.shadow.destroy();
    for (const plate of this.plates) plate.destroy();
    this.stars.destroy();
    this.effects.destroy();
    this.bar.destroy();
  }

  /** Tentacles, flying rocks and ink, and the sweep: all gone. */
  private clearParts(): void {
    for (const part of this.parts.values()) part.destroy();
    this.parts.clear();
    for (const pic of this.shotPics.values()) pic.destroy();
    this.shotPics.clear();
    this.sweeper?.destroy();
    this.sweeper = undefined;
    this.effects.clear();
  }

  private newBrain(feet: Point, holes: readonly Point[]): RocktopusBrain {
    const { width } = this.scene.physics.world.bounds;
    return new RocktopusBrain(feet, holes, { left: 0, right: width });
  }

  private flash(): void {
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashMs = HIT_FLASH_MS;
  }

  private react(event: RocktopusEvent): void {
    switch (event.kind) {
      case 'plate_off':
        this.scene.cameras.main.shake(120, 0.004);
        return;
      case 'slammed':
        this.scene.cameras.main.shake(100, 0.003);
        return;
      case 'landed':
        this.landed(event.shot);
        return;
      case 'dizzy':
        this.play('dizzy');
        return;
      case 'back':
      case 'regrown':
        this.play('idle');
        return;
      case 'defeated':
        this.drawBar();
        return;
      default:
        return;
    }
  }

  /** A rock breaks into pebbles (and may leave a bomb); ink splats, and dims a leader under it. */
  private landed(shot: Shot): void {
    const { x, y } = shot.to;
    if (shot.kind === 'rock') {
      this.pebbles(shot.to);
      events.emit('boss_rock_landed', { x, y, bomb: shot.bomb });
      return;
    }
    const splat = this.scene.add.image(Math.round(x), Math.round(y), ROCKTOPUS_TEXTURES.inkSplat);
    splat.setDepth(y - 2);
    this.scene.tweens.add({
      targets: splat,
      alpha: 0,
      duration: SPLAT_MS,
      onComplete: () => splat.destroy(),
    });
    const { radius, darkMs } = ROCKTOPUS.ink;
    if (Math.hypot(this.leader.x - x, this.leader.y - y) <= radius) {
      events.emit('boss_inked', { ms: darkMs });
    }
  }

  private pebbles(at: Point): void {
    for (let i = 0; i < PEBBLES.count; i++) {
      const angle = (i / PEBBLES.count) * Math.PI * 2 + Math.PI / 4;
      const pebble = this.scene.add
        .image(Math.round(at.x), Math.round(at.y), ROCKTOPUS_TEXTURES.pebble)
        .setDepth(at.y);
      this.scene.tweens.add({
        targets: pebble,
        x: Math.round(at.x + Math.cos(angle) * PEBBLES.spread),
        y: Math.round(at.y + Math.sin(angle) * PEBBLES.spread * 0.5),
        alpha: 0,
        duration: PEBBLES.ms,
        onComplete: () => pebble.destroy(),
      });
    }
  }

  private play(sheet: 'idle' | 'hurt' | 'dizzy' | 'defeated'): void {
    this.sprite.play(animationKey(this.def.sheets[sheet], FACING));
  }

  private tick(deltaMs: number): void {
    if (this.flashMs > 0) {
      this.flashMs -= deltaMs;
      if (this.flashMs <= 0) this.sprite.clearTint();
    }
    this.bobMs += deltaMs;
    // Back to sitting once a hurt flinch is over, still dizzy.
    if (this.brain.action === 'dizzy' && !this.sprite.anims.isPlaying) this.play('dizzy');
  }

  /** Body, plates, shadow and stars on his feet; he bobs while he sits in the pool. */
  private place(): void {
    const { x, y } = this.brain.feet;
    const inPool = !this.brain.beached && !this.defeated;
    const bob = inPool && Math.floor(this.bobMs / BOB_MS) % 2 === 1 ? 1 : 0;
    const px = Math.round(x);
    const py = Math.round(y) + bob;
    this.sprite.setPosition(px, py).setDepth(y);
    this.plates.forEach((plate, i) =>
      plate
        .setPosition(px, py)
        .setDepth(y + 0.1)
        .setVisible(i < this.brain.plates && !this.defeated),
    );
    this.shadow.setVisible(!inPool && !this.defeated);
    this.shadow.setPosition(px, Math.round(y) - 1).setDepth(y - 1);
    this.stars
      .setVisible(this.brain.action === 'dizzy')
      .setPosition(px, Math.round(y) - STARS_ABOVE)
      .setDepth(y + 0.2);
  }

  /** A sprite per tentacle out of its hole, the thrown rocks and ink, and the sweep. */
  private drawParts(): void {
    const { tentacleOrigin, sheets } = this.def;
    const seen = new Set<Tentacle>();
    for (const t of this.brain.tentacles) {
      seen.add(t);
      if (t.stage === 'warn') continue;
      let part = this.parts.get(t);
      if (!part) {
        part = this.scene.add
          .sprite(t.hole.x, t.hole.y, sheets.tentacleWiggle)
          .setOrigin(tentacleOrigin.x / tentacleOrigin.size, tentacleOrigin.y / tentacleOrigin.size)
          .setFlipX(t.side < 0)
          .setDepth(t.hole.y);
        part.play(animationKey(sheets.tentacleWiggle, FACING));
        this.parts.set(t, part);
      }
      this.stage(part, t);
    }
    for (const [t, part] of this.parts) {
      if (seen.has(t)) continue;
      part.destroy();
      this.parts.delete(t);
    }
    this.drawShots();
    this.drawSweep();
  }

  /** Rising, it shows from the floor up; falling, it slams; sinking, it fades into the hole. */
  private stage(part: Phaser.GameObjects.Sprite, t: Tentacle): void {
    const { tentacleOrigin, sheets } = this.def;
    const slam = ROCKTOPUS.slam;
    const size = tentacleOrigin.size;
    if (t.stage === 'rise') {
      const shown = Math.round(tentacleOrigin.y * Math.min(1, t.ms / slam.riseMs));
      part.setCrop(0, tentacleOrigin.y - shown, size, shown);
      return;
    }
    part.setCrop();
    const slamKey = animationKey(sheets.tentacleSlam, FACING);
    if (t.stage === 'fall' && part.anims.currentAnim?.key !== slamKey) part.play(slamKey);
    if (t.stage === 'sink') part.setAlpha(Math.max(0, 1 - t.ms / slam.sinkMs));
  }

  private drawShots(): void {
    const { rock, ink } = ROCKTOPUS;
    const flying = new Set(this.brain.shots);
    for (const shot of this.brain.shots) {
      let pic = this.shotPics.get(shot);
      if (!pic) {
        const key = shot.kind === 'rock' ? ROCKTOPUS_TEXTURES.rock : ROCKTOPUS_TEXTURES.inkBlob;
        pic = this.scene.add.image(0, 0, key).setDepth(EFFECT_DEPTH);
        this.shotPics.set(shot, pic);
      }
      const flight = shot.kind === 'rock' ? rock : ink;
      const at = shotPoint(shot, flight.flightMs, flight.arc);
      pic.setPosition(Math.round(at.x), Math.round(at.y - at.height));
    }
    for (const [shot, pic] of this.shotPics) {
      if (flying.has(shot)) continue;
      pic.destroy();
      this.shotPics.delete(shot);
    }
  }

  /** The flat tentacle sliding along its row (the slam's last frame). */
  private drawSweep(): void {
    const sweep = this.brain.sweep;
    const area = sweep && sweepArea(sweep, ROCKTOPUS.sweep);
    if (!sweep || !area) {
      this.sweeper?.setVisible(false);
      return;
    }
    const { tentacleOrigin, sheets } = this.def;
    if (!this.sweeper) {
      this.sweeper = this.scene.add
        .sprite(0, 0, sheets.tentacleSlam, `slam-down-5`)
        .setOrigin(tentacleOrigin.x / tentacleOrigin.size, tentacleOrigin.y / tentacleOrigin.size);
    }
    // Its curled tip leads the way.
    this.sweeper
      .setVisible(true)
      .setFlipX(sweep.dir < 0)
      .setPosition(Math.round(area.x + area.width / 2), Math.round(sweep.y))
      .setDepth(sweep.y);
  }

  /** The holes (wider while one is about to open), and a sweep's row before it comes. */
  private drawEffects(): void {
    const g = this.effects.clear();
    const { slam, sweep } = ROCKTOPUS;
    g.fillStyle(HOLE.color, HOLE.alpha);
    for (const hole of this.holes) {
      const t = this.brain.tentacles.find((x) => x.hole === hole);
      const opening = t ? (t.stage === 'warn' ? Math.min(1, t.ms / slam.warnMs) : 1) : 0;
      const r = Math.round(HOLE.rest + (HOLE.radius - HOLE.rest) * opening);
      g.fillEllipse(Math.round(hole.x), Math.round(hole.y), r * 2, r);
    }
    const s = this.brain.sweep;
    if (s && s.warnMs > 0 && Math.floor(s.warnMs / SWEEP_WARN.blinkMs) % 2 === 0) {
      const { width } = this.scene.physics.world.bounds;
      g.lineStyle(SWEEP_WARN.line, SWEEP_WARN.color, SWEEP_WARN.alpha);
      g.lineBetween(0, Math.round(s.y + sweep.width / 2), width, Math.round(s.y + sweep.width / 2));
    }
  }

  /** A small bar at the top of the screen, like King Croakwart's. */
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
