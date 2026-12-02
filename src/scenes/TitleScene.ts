import * as Phaser from 'phaser';
import { GAME_WIDTH } from '../data/constants';
import { createNewGameState } from '../core/GameState';
import { modes, saves, setState } from '../core/GameContext';
import { SMALL_TEXT, TITLE_TEXT } from '../ui/textStyles';

const BLINK_MS = 500;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    this.add.text(cx, 60, 'Tanner & Oliver', TITLE_TEXT).setOrigin(0.5);

    const prompt = saves.hasSave()
      ? 'Press Enter or tap to continue'
      : 'Press Enter or tap to start';
    const promptText = this.add.text(cx, 110, prompt, SMALL_TEXT).setOrigin(0.5);
    this.time.addEvent({
      delay: BLINK_MS,
      loop: true,
      callback: () => promptText.setVisible(!promptText.visible),
    });

    this.input.keyboard?.once('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.once('keydown-SPACE', () => this.startGame());
    this.input.once('pointerdown', () => this.startGame());
  }

  private startGame(): void {
    if (!modes.transition('Playing')) return;
    setState(saves.load() ?? createNewGameState());
    this.scene.start('World');
  }
}
