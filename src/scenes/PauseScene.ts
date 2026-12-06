import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';
import { Controls } from '../core/Controls';
import { getState, modes } from '../core/GameContext';
import { ITEMS } from '../data/items';
import { SMALL_TEXT, TITLE_TEXT, UI_NAVY } from '../ui/textStyles';

const OVERLAY_ALPHA = 0.7;
const TITLE_Y = 44;
const HINT_Y = 66;
/** The team's items in one row: picture above, name below, centred on the screen. */
const ITEMS_LABEL_Y = 92;
const ITEM_ICON_Y = 116;
const ITEM_NAME_Y = 132;
const ITEM_SPACING = 52;

/**
 * Pause overlay, also showing the team's items. The game is saved when pausing (see
 * WorldScene.pauseGame).
 */
export class PauseScene extends Phaser.Scene {
  private controls!: Controls;

  constructor() {
    super('Pause');
  }

  create(): void {
    this.controls = new Controls(this);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, UI_NAVY, OVERLAY_ALPHA).setOrigin(0);
    this.add.text(GAME_WIDTH / 2, TITLE_Y, 'Paused', TITLE_TEXT).setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, HINT_Y, 'Game saved. Esc or tap to resume', SMALL_TEXT)
      .setOrigin(0.5);
    this.showItems();
    this.input.once('pointerdown', () => this.resume());
  }

  private showItems(): void {
    const owned = getState().inventory;
    const label = owned.length > 0 ? 'Items' : 'No items yet';
    this.add.text(GAME_WIDTH / 2, ITEMS_LABEL_Y, label, SMALL_TEXT).setOrigin(0.5);
    const firstX = GAME_WIDTH / 2 - ((owned.length - 1) * ITEM_SPACING) / 2;
    owned.forEach((id, i) => {
      const item = ITEMS[id];
      const x = Math.round(firstX + i * ITEM_SPACING);
      if ('icon' in item) this.add.image(x, ITEM_ICON_Y, item.icon);
      this.add.text(x, ITEM_NAME_Y, item.name, SMALL_TEXT).setOrigin(0.5, 0);
    });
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
