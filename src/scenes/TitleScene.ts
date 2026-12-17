import * as Phaser from 'phaser';
import { GAME_WIDTH } from '../data/constants';
import { createNewGameState } from '../core/GameState';
import { Controls } from '../core/Controls';
import { modes, saves, setState } from '../core/GameContext';
import { TITLE_LAYOUT, TITLE_WORDS } from '../data/title';
import { DIALOGUE_FONT_FAMILY, DIALOGUE_FONT_SIZE } from '../data/dialogueBox';
import { TitleMenu, type TitleStart } from '../systems/titleMenu';
import { showTitleArt } from '../ui/titleArt';
import { UI_CREAM, UI_CREAM_CSS, UI_NAVY } from '../ui/textStyles';
import type { CutsceneSceneData } from './CutsceneScene';

const CURSOR = '>';

const MENU_TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: DIALOGUE_FONT_FAMILY,
  fontSize: `${DIALOGUE_FONT_SIZE}px`,
  color: UI_CREAM_CSS,
  align: 'center',
};

export class TitleScene extends Phaser.Scene {
  private controls!: Controls;
  private menu!: TitleMenu;
  /** The menu's plate and words, rebuilt whenever they change. */
  private menuParts: Phaser.GameObjects.GameObject[] = [];
  private started = false;

  constructor() {
    super('Title');
  }

  create(): void {
    this.started = false;
    this.menuParts = [];
    this.controls = new Controls(this);
    this.menu = new TitleMenu(saves.hasSave());
    showTitleArt(true);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => showTitleArt(false));

    if (this.menu.hasSave) {
      this.drawMenu();
    } else {
      // Nothing to choose: the blinking prompt starts a new game.
      this.drawPrompt();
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

  private drawPrompt(): void {
    const { promptY, platePadding, blinkMs } = TITLE_LAYOUT;
    const text = this.add
      .text(GAME_WIDTH / 2, promptY, TITLE_WORDS.start, MENU_TEXT)
      .setOrigin(0.5)
      .setDepth(1);
    const height = DIALOGUE_FONT_SIZE + platePadding;
    const left = GAME_WIDTH / 2 - text.width / 2 - platePadding;
    const plate = this.addPlate(left, promptY - height / 2, text.width + platePadding * 2, height);
    this.time.addEvent({
      delay: blinkMs,
      loop: true,
      callback: () => {
        text.setVisible(!text.visible);
        plate.setVisible(text.visible);
      },
    });
  }

  /** Redraws the options and the cursor; the page changes when New game asks to confirm. */
  private drawMenu(): void {
    if (!this.menu.hasSave) return;
    for (const part of this.menuParts) part.destroy();
    const { options, selected, confirming } = this.menu;
    const { menuX, menuTop, menuWidth, platePadding, optionSpacing } = TITLE_LAYOUT;
    const question = confirming ? TITLE_WORDS.confirm.split('\n') : [];
    const questionHeight = question.length * TITLE_LAYOUT.confirmLineHeight;
    const height = platePadding * 2 + questionHeight + options.length * optionSpacing;
    this.menuParts = [this.addPlate(menuX - menuWidth / 2, menuTop, menuWidth, height)];

    question.forEach((line, i) => {
      const y = menuTop + platePadding + (i + 0.5) * TITLE_LAYOUT.confirmLineHeight;
      this.addMenuText(menuX, y, line);
    });
    options.forEach((option, i) => {
      const y = menuTop + platePadding + questionHeight + (i + 0.5) * optionSpacing;
      const text = this.addMenuText(menuX, y, option.label);
      // A tap picks that option straight away, as Enter does on the selected one.
      text
        .setInteractive(this.tapArea(text), Phaser.Geom.Rectangle.Contains)
        .on('pointerdown', () => this.pick(i));
      if (i === selected) {
        this.addMenuText(menuX - text.width / 2 - TITLE_LAYOUT.cursorGap, y, CURSOR).setOrigin(
          1,
          0.5,
        );
      }
    });
  }

  private addMenuText(x: number, y: number, words: string): Phaser.GameObjects.Text {
    const text = this.add.text(x, Math.round(y), words, MENU_TEXT).setOrigin(0.5);
    this.menuParts.push(text);
    return text;
  }

  /** A navy plate with a cream edge, so the words read over the painting. */
  private addPlate(
    x: number,
    y: number,
    width: number,
    height: number,
  ): Phaser.GameObjects.Graphics {
    return this.add
      .graphics()
      .fillStyle(UI_CREAM, 1)
      .fillRect(x - 1, y - 1, width + 2, 1)
      .fillRect(x - 1, y + height, width + 2, 1)
      .fillRect(x - 1, y, 1, height)
      .fillRect(x + width, y, 1, height)
      .fillStyle(UI_NAVY, TITLE_LAYOUT.plateAlpha)
      .fillRect(x, y, width, height);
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
