import * as Phaser from 'phaser';
import { GAME_WIDTH } from '../data/constants';
import { createNewGameState } from '../core/GameState';
import { Controls } from '../core/Controls';
import { modes, saves, setState } from '../core/GameContext';
import { TITLE_LAYOUT, TITLE_WORDS } from '../data/title';
import { TitleMenu, type TitleStart } from '../systems/titleMenu';
import { SMALL_TEXT, TITLE_TEXT } from '../ui/textStyles';
import type { CutsceneSceneData } from './CutsceneScene';

const CURSOR = '>';

export class TitleScene extends Phaser.Scene {
  private controls!: Controls;
  private menu!: TitleMenu;
  private prompt!: Phaser.GameObjects.Text;
  private optionTexts: Phaser.GameObjects.Text[] = [];
  private cursor!: Phaser.GameObjects.Text;
  private started = false;

  constructor() {
    super('Title');
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    this.started = false;
    this.optionTexts = [];
    this.controls = new Controls(this);
    this.menu = new TitleMenu(saves.hasSave());
    this.add.text(cx, TITLE_LAYOUT.titleY, 'Tanner & Oliver', TITLE_TEXT).setOrigin(0.5);
    this.prompt = this.add.text(cx, TITLE_LAYOUT.promptY, '', SMALL_TEXT).setOrigin(0.5);
    this.cursor = this.add.text(0, 0, CURSOR, SMALL_TEXT).setOrigin(1, 0.5).setVisible(false);

    if (this.menu.hasSave) {
      this.drawMenu();
    } else {
      // Nothing to choose: the blinking prompt starts a new game.
      this.prompt.setText(TITLE_WORDS.start);
      this.time.addEvent({
        delay: TITLE_LAYOUT.blinkMs,
        loop: true,
        callback: () => this.prompt.setVisible(!this.prompt.visible),
      });
      this.input.once('pointerdown', () => this.pick());
    }
  }

  override update(): void {
    if (this.started) return;
    const c = this.controls;
    if (c.justPressed('up')) this.move(-1);
    else if (c.justPressed('down')) this.move(1);
    else if (c.justPressed('pause') || c.justPressed('attack') || c.justPressed('interact')) {
      this.pick();
    }
  }

  private move(step: 1 | -1): void {
    this.menu.move(step);
    this.drawMenu();
  }

  private pick(index?: number): void {
    const start = this.menu.choose(index);
    if (start) this.startGame(start);
    else this.drawMenu();
  }

  /** Redraws the options and the cursor; the page changes when New game asks to confirm. */
  private drawMenu(): void {
    if (!this.menu.hasSave) return;
    const cx = GAME_WIDTH / 2;
    const { options, selected, confirming } = this.menu;
    this.prompt.setText(confirming ? TITLE_WORDS.confirm : '').setY(TITLE_LAYOUT.confirmY);
    for (const text of this.optionTexts) text.destroy();
    this.optionTexts = options.map((option, i) => {
      const y = TITLE_LAYOUT.optionsY + i * TITLE_LAYOUT.optionSpacing;
      const text = this.add.text(cx, y, option.label, SMALL_TEXT).setOrigin(0.5);
      // A tap picks that option straight away, as Enter does on the selected one.
      text
        .setInteractive(this.tapArea(text), Phaser.Geom.Rectangle.Contains)
        .on('pointerdown', () => this.pick(i));
      return text;
    });
    const chosen = this.optionTexts[selected];
    this.cursor.setVisible(chosen !== undefined);
    if (chosen) {
      this.cursor.setPosition(
        Math.round(chosen.x - chosen.width / 2 - TITLE_LAYOUT.cursorGap),
        chosen.y,
      );
    }
  }

  private tapArea(text: Phaser.GameObjects.Text): Phaser.Geom.Rectangle {
    const pad = TITLE_LAYOUT.tapPadding;
    return new Phaser.Geom.Rectangle(0, -pad, text.width, text.height + pad * 2);
  }

  private startGame(start: TitleStart): void {
    const saved = start === 'continue' ? saves.load() : null;
    if (saved) {
      if (!modes.transition('Playing')) return;
      this.started = true;
      setState(saved);
      this.scene.start('World');
      return;
    }
    // A new game opens with the Prologue's storm (docs/STORY.md).
    if (!modes.transition('Cutscene')) return;
    this.started = true;
    saves.clear();
    setState(createNewGameState());
    this.scene.start('Cutscene', { id: 'prologue_storm' } satisfies CutsceneSceneData);
  }
}
