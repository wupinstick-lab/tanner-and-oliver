import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE } from '../data/constants';
import { Controls } from '../core/Controls';
import {
  AFTER_CREDITS,
  CREDITS,
  CREDITS_FADE_MS,
  CREDITS_FIREWORKS,
  CREDITS_HURRY,
  CREDITS_SCENERY,
  CREDITS_TEXTURES,
  CREDITS_WALKERS,
} from '../data/credits';
import { SKIP_ARM_MS, SKIP_FADE_MS } from '../data/cutscenes/effects';
import { CHARACTER_SPRITES, animationKey } from '../data/sprites';
import { Fireworks } from '../entities/Fireworks';
import {
  creditsMs,
  creditsRocket,
  layoutCredits,
  rowAlpha,
  rowY,
  type CreditRow,
} from '../systems/credits';
import { SharpText } from '../ui/SharpText';
import { addSkipLabel } from '../ui/skipLabel';
import { UI_NAVY } from '../ui/textStyles';
import { goToNext } from './storyNext';

/** Bottom to top. */
const DEPTH = { sky: 0, fireworks: 1, hills: 2, ground: 3, chicken: 4, boys: 5, curtain: 6 };

/**
 * The credits: words climbing a night sky over Pinebrook, with Morty's fireworks far behind
 * them and the boys walking along the bottom. Holding Interact (or a finger on the screen)
 * hurries them; Pause or the Skip label ends them.
 */
export class CreditsScene extends Phaser.Scene {
  private controls!: Controls;
  private rows: CreditRow[] = [];
  private texts: SharpText[] = [];
  private fireworks!: Fireworks;
  private hills!: Phaser.GameObjects.TileSprite;
  private ground!: Phaser.GameObjects.TileSprite;
  private chicken!: Phaser.GameObjects.Sprite;
  private curtain!: Phaser.GameObjects.Rectangle;
  private skipLabel!: SharpText;
  /** Since it opened (ms), and how much of the credits has gone by (faster when hurried). */
  private elapsedMs = 0;
  private age = 0;
  private rockets = 0;
  private ending = false;

  constructor() {
    super('Credits');
  }

  create(): void {
    this.controls = new Controls(this);
    this.elapsedMs = 0;
    this.age = 0;
    this.rockets = 0;
    this.ending = false;
    this.buildNight();
    this.addWalkers();
    this.rows = layoutCredits(CREDITS);
    this.texts = this.rows.map(({ words, scale }) =>
      new SharpText(this, this.scale.width / 2, 0, words, { scale }).setOrigin(0.5, 0),
    );
    this.skipLabel = addSkipLabel(this, () => this.skip());
    this.curtain = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, UI_NAVY)
      .setOrigin(0)
      .setDepth(DEPTH.curtain);
    this.tweens.add({ targets: this.curtain, alpha: 0, duration: CREDITS_FADE_MS });
    this.update(0, 0);
  }

  override update(_time: number, delta: number): void {
    this.elapsedMs += delta;
    if (this.controls.justPressed('pause')) this.skip();
    this.controls.clearPresses();
    const hurried = this.controls.isDown('interact') || this.input.activePointer.isDown;
    this.age += delta * (hurried ? CREDITS_HURRY : 1);
    if (this.age >= creditsMs(this.rows)) this.leave(CREDITS_FADE_MS);
    this.placeWords();
    this.moveNight(delta);
    this.launchRockets();
    this.fireworks.update(delta);
  }

  private buildNight(): void {
    const { width } = this.scale;
    const { hillsY, hillsHeight, groundY, groundHeight } = CREDITS_SCENERY;
    this.add.image(0, 0, CREDITS_TEXTURES.sky).setOrigin(0).setDepth(DEPTH.sky);
    this.fireworks = new Fireworks(this, DEPTH.fireworks);
    const strip = (y: number, height: number, texture: string, depth: number) =>
      this.add.tileSprite(0, y, width, height, texture).setOrigin(0).setDepth(depth);
    this.hills = strip(hillsY, hillsHeight, CREDITS_TEXTURES.hills, DEPTH.hills);
    this.ground = strip(groundY, groundHeight, CREDITS_TEXTURES.ground, DEPTH.ground);
  }

  private addWalkers(): void {
    const { feetY, tannerX, oliverX, chickenFeetY } = CREDITS_WALKERS;
    const boys = [
      { id: 'tanner', x: tannerX },
      { id: 'oliver', x: oliverX },
    ] as const;
    for (const { id, x } of boys) {
      const art = CHARACTER_SPRITES[id];
      this.add
        .sprite(x, feetY, art.idle)
        .setOrigin(0.5, art.feetY / CHARACTER_FRAME_SIZE)
        .setDepth(DEPTH.boys)
        .play(animationKey(`${id}-walk`, 'right'));
    }
    this.chicken = this.add
      .sprite(0, chickenFeetY, 'chicken-run')
      .setOrigin(0.5, CHARACTER_SPRITES.chicken.feetY / CHARACTER_FRAME_SIZE)
      .setDepth(DEPTH.chicken)
      .play(animationKey('chicken-run', 'right'));
  }

  private placeWords(): void {
    // Words show over everything, the curtain too, so they fade with it.
    const light = 1 - this.curtain.alpha;
    this.texts.forEach((text, i) => {
      const row = this.rows[i];
      if (!row) return;
      const y = rowY(row, this.rows, this.age);
      text.setY(y).setAlpha(rowAlpha(y) * light);
    });
    if (this.ending) this.skipLabel.setVisible(false);
  }

  /** The boys stay where they are on the screen; the road and the hills go by. */
  private moveNight(delta: number): void {
    const seconds = this.elapsedMs / 1000;
    this.hills.tilePositionX = Math.round(seconds * CREDITS_SCENERY.hillsSpeed);
    this.ground.tilePositionX = Math.round(seconds * CREDITS_SCENERY.groundSpeed);
    const { chickenFirstMs, chickenEveryMs, chickenSpeed } = CREDITS_WALKERS;
    const since = this.elapsedMs - chickenFirstMs;
    if (since < 0) this.chicken.setX(-CHARACTER_FRAME_SIZE);
    else if (since % chickenEveryMs < delta) this.chicken.setX(-CHARACTER_FRAME_SIZE);
    else this.chicken.x += (chickenSpeed * delta) / 1000;
  }

  private launchRockets(): void {
    if (this.elapsedMs < this.rockets * CREDITS_FIREWORKS.everyMs) return;
    const { id, x, y } = creditsRocket(this.rockets++, this.scale.width);
    this.fireworks.launch(id, { x, y: CREDITS_FIREWORKS.launchY }, { x, y });
  }

  private skip(): void {
    if (this.elapsedMs >= SKIP_ARM_MS) this.leave(SKIP_FADE_MS);
  }

  private leave(fadeMs: number): void {
    if (this.ending) return;
    this.ending = true;
    this.tweens.killTweensOf(this.curtain);
    this.tweens.add({
      targets: this.curtain,
      alpha: 1,
      duration: fadeMs,
      onComplete: () => goToNext(this, AFTER_CREDITS),
    });
  }
}
