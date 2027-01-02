import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import { events } from '../core/GameContext';
import { MORTY, MORTY_DEFEAT } from '../data/bosses';
import { BOLT_HEIGHT } from '../data/bolts';
import { HIT_FLASH_MS, SCREEN_SHAKE_INTENSITY, SCREEN_SHAKE_MS } from '../data/combat';
import { SHADOW_ALPHA } from '../data/constants';
import type { WizardDef } from '../data/enemies';
import { animationKey } from '../data/sprites';
import { boxAtFeet, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import { facingTo } from '../systems/gloomKnightBrain';
import { MortyBrain, REAL, type MortyEvent } from '../systems/mortyBrain';
import { BossBar } from './BossBar';
import type { BoltGun, Boss, Enemy, HitOutcome, HitSource } from './Enemy';

type Pose = keyof WizardDef['sheets'];

/** Bobbing while he floats, and how fast he drops or rises (px per second). */
const BOB_PX = 2;
const BOB_MS = 1400;
const LIFT_SPEED = 90;
/** At home in the dark he's half fog himself. */
const GLOOM_ALPHA = 0.6;
/** The stars spin this far over his feet while he's dizzy. */
const STARS_HEIGHT = 30;
/** What's left of a poof isn't shown past this share of the vanish. */
const POOF_SHOWN = 0.8;
const SAYS = {
  copies: 'morty_copies',
  shadow: 'morty_shadow',
  gloom: 'morty_gloom',
} as const;

/** One Morty to look at: him, or a copy, which looks just the same but for its shadow. */
class MortyBody {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private shown = '';

  constructor(
    scene: Phaser.Scene,
    private readonly def: WizardDef,
    { x, y }: Point,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, def.sheets.idle);
    this.sprite.setOrigin(0.5, def.feetY / this.sprite.height);
    // He goes where his brain says, over and through everything.
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.checkCollision.none = true;
  }

  hurtbox(at: Point, lift: number): Rect {
    const { width, height } = this.def.hurtbox;
    return boxAtFeet(at.x, at.y - lift, width, height);
  }

  /** Changes only when he does something else, so what plays once stays on its last frame. */
  pose(pose: Pose, facing: Facing): void {
    const key = animationKey(this.def.sheets[pose], facing);
    if (key === this.shown) return;
    this.shown = key;
    this.sprite.play(key);
  }

  place({ x, y }: Point, lift: number): void {
    this.sprite.setPosition(Math.round(x), Math.round(y - lift)).setDepth(y);
  }

  flash(on: boolean): void {
    if (on) this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    else this.sprite.clearTint();
  }
}

/**
 * One of Morty's copies. It's an enemy of its own, so a blade, the boomerang or a bolt finds it
 * like any other, but Morty's brain runs it. While it isn't about it counts as beaten.
 */
class MortyCopy implements Enemy {
  readonly body: MortyBody;
  readonly canHurt = false;

  constructor(
    scene: Phaser.Scene,
    readonly def: WizardDef,
    private readonly brain: MortyBrain,
    private readonly figure: number,
    private readonly lift: () => number,
  ) {
    this.body = new MortyBody(scene, def, this.feet);
    this.body.sprite.setVisible(false);
  }

  get sprite(): Phaser.Physics.Arcade.Sprite {
    return this.body.sprite;
  }

  get feet(): Point {
    return this.brain.figures[this.figure]!.at;
  }

  get hurtbox(): Rect {
    return this.body.hurtbox(this.feet, this.lift());
  }

  get defeated(): boolean {
    return !this.brain.figures[this.figure]!.here;
  }

  get passesThrough(): boolean {
    return this.defeated || this.brain.action === 'vanish';
  }

  update(): void {
    // Morty moves and draws it.
  }

  takeHit(source: HitSource): HitOutcome {
    return this.brain.hit(this.figure, blowOf(source), source.damage);
  }

  stun(): void {
    this.brain.hit(this.figure, 'boomerang');
  }

  stop(): void {
    this.sprite.anims.pause();
  }

  destroy(): void {
    this.sprite.destroy();
  }
}

/**
 * Morty Muks on his roof: draws what his brain (systems/mortyBrain.ts) is doing, and passes on
 * what the room has to do for him: bolts, torches, slimes and lines.
 */
export class MortyMuks implements Boss {
  readonly defeat = MORTY_DEFEAT;
  readonly flies = true;
  /** Touching him does nothing: his bolts are what hurts. */
  readonly canHurt = false;
  readonly copies: readonly MortyCopy[];
  private readonly brain: MortyBrain;
  private readonly body: MortyBody;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly stars: Phaser.GameObjects.Sprite;
  private readonly bar: BossBar;
  private gun: BoltGun | undefined;
  private torchesLit = true;
  private lift: number = MORTY.floatHeight;
  private ageMs = 0;
  private flashMs = 0;
  private leader: Point;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: WizardDef,
    x: number,
    y: number,
  ) {
    this.brain = new MortyBrain({ x, y });
    this.leader = { x, y: y + 1 };
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.body = new MortyBody(scene, def, { x, y });
    this.copies = this.brain.figures
      .map((_, i) => i)
      .filter((i) => i !== REAL)
      .map((i) => new MortyCopy(scene, def, this.brain, i, () => this.lift));
    this.stars = scene.add.sprite(x, y, def.stars).setVisible(false);
    this.stars.play(animationKey(def.stars, 'down'));
    this.bar = new BossBar(scene, def.maxHp);
    this.draw();
  }

  get sprite(): Phaser.Physics.Arcade.Sprite {
    return this.body.sprite;
  }

  get feet(): Point {
    return this.brain.real.at;
  }

  get hurtbox(): Rect {
    return this.body.hurtbox(this.feet, this.lift);
  }

  get defeated(): boolean {
    return this.brain.action === 'defeated';
  }

  get passesThrough(): boolean {
    return this.brain.untouchable;
  }

  /** How strong his own violet glow is (0..1): only in the dark he made. */
  get glowAmount(): number {
    return this.brain.phase === 'gloom' && this.sprite.visible ? 1 : 0;
  }

  setGun(gun: BoltGun): void {
    this.gun = gun;
  }

  setTorchesLit(lit: boolean): void {
    this.torchesLit = lit;
  }

  update(deltaMs: number, target: Point, others: readonly Enemy[] = []): void {
    this.leader = { x: target.x, y: target.y };
    this.ageMs += deltaMs;
    this.flashMs = Math.max(0, this.flashMs - deltaMs);
    for (const { sprite } of [this.body, ...this.copies.map((p) => p.body)]) sprite.anims.resume();
    const slimes = others.filter((e) => e.def.id === 'gloom_slime_small').length;
    this.brain.update(deltaMs, { leader: this.leader, torchesLit: this.torchesLit, slimes });
    for (const event of this.brain.takeEvents()) this.pass(event);
    this.floatOrFall(deltaMs);
    this.draw();
  }

  takeHit(source: HitSource): HitOutcome {
    const outcome = this.brain.hit(REAL, blowOf(source), source.damage);
    if (outcome !== 'blocked') {
      this.flashMs = HIT_FLASH_MS;
      this.bar.show(this.brain.hp);
    }
    this.draw();
    return outcome;
  }

  stun(): void {
    this.brain.hit(REAL, 'boomerang');
  }

  stop(): void {
    for (const { sprite } of [this.body, ...this.copies.map((p) => p.body)]) sprite.anims.pause();
  }

  /** Beaten: he sits down in a heap, hat over his eyes. */
  sulk(coughed: (mouth: Point) => void): void {
    this.lift = 0;
    this.stars.setVisible(false);
    this.body.flash(false);
    this.body.place(this.feet, 0);
    this.sprite.setVisible(true).setAlpha(1);
    this.sprite.anims.resume();
    this.body.pose('defeated', 'down');
    this.scene.cameras.main.shake(SCREEN_SHAKE_MS, SCREEN_SHAKE_INTENSITY);
    this.scene.time.delayedCall(MORTY_DEFEAT.dizzyMs, () => coughed(this.feet));
  }

  /** Cheers up, for the first time in years, and then he's away in a puff. */
  flop(splashed: (at: Point) => void): void {
    this.body.pose('happy', 'down');
    this.scene.time.delayedCall(MORTY_DEFEAT.cheerMs, () => this.body.pose('poof', 'down'));
    this.scene.time.delayedCall(MORTY_DEFEAT.flopMs, () => {
      this.sprite.setVisible(false);
      this.shadow.setVisible(false);
      splashed({ x: this.feet.x, y: this.feet.y - this.def.hurtbox.height / 2 });
    });
  }

  destroy(): void {
    for (const part of [this.sprite, this.shadow, this.stars]) part.destroy();
    this.bar.destroy();
  }

  private pass(event: MortyEvent): void {
    switch (event.kind) {
      case 'fire': {
        const from = { x: event.from.x, y: event.from.y - BOLT_HEIGHT };
        const copy = this.copies.find((p) => this.figureOf(p) === event.figure);
        this.gun?.fire(from, event.dir, copy);
        return;
      }
      case 'blow_out':
        events.emit('boss_blew_out', { count: event.count });
        return;
      case 'slime':
        events.emit('boss_called_slime', event.at);
        return;
      case 'say':
        events.emit('boss_says', { dialogueId: SAYS[event.line] });
    }
  }

  private floatOrFall(deltaMs: number): void {
    const bob = Math.round(Math.sin((this.ageMs / BOB_MS) * 2 * Math.PI) * BOB_PX);
    const goal = this.brain.grounded ? 0 : MORTY.floatHeight + bob;
    const step = (LIFT_SPEED * deltaMs) / 1000;
    this.lift += Math.max(-step, Math.min(step, goal - this.lift));
  }

  private draw(): void {
    const { action, real, figures, progress } = this.brain;
    const gone = action === 'vanish' && progress > POOF_SHOWN;
    this.body.pose(this.poseNow(), facingTo(real.at, this.leader));
    this.body.place(real.at, this.lift);
    this.body.flash(this.flashMs > 0);
    this.sprite.setVisible(!gone).setAlpha(action === 'gloom' ? GLOOM_ALPHA : 1);
    this.shadow
      .setPosition(Math.round(real.at.x), Math.round(real.at.y) - 1)
      .setDepth(real.at.y - 1)
      .setVisible(action !== 'vanish');
    this.stars
      .setVisible(action === 'dizzy')
      .setPosition(Math.round(real.at.x), Math.round(real.at.y - this.lift) - STARS_HEIGHT)
      .setDepth(real.at.y + 1);

    for (const copy of this.copies) {
      const figure = figures[this.figureOf(copy)]!;
      const { sprite } = copy.body;
      if (figure.here) {
        const pose = action === 'vanish' ? 'poof' : figure.casting ? 'cast' : 'idle';
        copy.body.pose(pose, facingTo(figure.at, this.leader));
        copy.body.place(figure.at, this.lift);
        sprite.setVisible(!gone);
      } else if (sprite.visible) {
        // Popped: it goes in a puff of its own.
        copy.body.pose('poof', facingTo(figure.at, this.leader));
        if (!sprite.anims.isPlaying) sprite.setVisible(false);
      }
    }
  }

  private figureOf(copy: MortyCopy): number {
    return this.copies.indexOf(copy) + REAL + 1;
  }

  private poseNow(): Pose {
    const { action, real } = this.brain;
    switch (action) {
      case 'drift':
        return 'move';
      case 'cast':
        return 'cast';
      case 'ring':
        return real.casting ? 'cast' : 'idle';
      case 'dizzy':
      case 'defeated':
        return 'hurt';
      case 'tantrum':
        return 'stomp';
      case 'vanish':
        return 'poof';
      case 'summon':
        return 'summon';
      default:
        return 'idle';
    }
  }
}

function blowOf({ blast, bolt }: HitSource): 'sword' | 'bolt' | 'blast' {
  return bolt ? 'bolt' : blast ? 'blast' : 'sword';
}
