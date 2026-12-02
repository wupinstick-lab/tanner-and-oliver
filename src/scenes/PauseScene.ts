import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';
import { Controls } from '../core/Controls';
import { modes } from '../core/GameContext';
import { SMALL_TEXT, TITLE_TEXT, UI_NAVY } from '../ui/textStyles';

const OVERLAY_ALPHA = 0.7;

/** Pause overlay. The game is saved when pausing (see WorldScene.pauseGame). */
export class PauseScene extends Phaser.Scene {
  private controls!: Controls;

  constructor() {
    super('Pause');
  }

  create(): void {
    this.controls = new Controls(this);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, UI_NAVY, OVERLAY_ALPHA).setOrigin(0);
    this.add.text(GAME_WIDTH / 2, 70, 'Paused', TITLE_TEXT).setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 100, 'Game saved. Esc or tap to resume', SMALL_TEXT)
      .setOrigin(0.5);
    this.input.once('pointerdown', () => this.resume());
  }

  override update(): void {
    if (this.controls.justPressed('pause')) this.resume();
  }

  private resume(): void {
    if (!modes.transition('Playing')) return;
    this.scene.resume('World');
    this.scene.stop();
  }
}
