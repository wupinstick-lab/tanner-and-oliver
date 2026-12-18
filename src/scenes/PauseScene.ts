import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';
import { Controls } from '../core/Controls';
import { getState, modes } from '../core/GameContext';
import { listedItems } from '../core/GameState';
import { ITEMS } from '../data/items';
import { SharpText } from '../ui/SharpText';
import { UI_NAVY } from '../ui/textStyles';

const OVERLAY_ALPHA = 0.7;
const TITLE_Y = 44;
const HINT_Y = 66;
/** The team's items in rows centred on the screen: picture above, name below. */
const ITEMS_LABEL_Y = 86;
const ITEM_ICON_Y = 106;
const ITEM_NAME_Y = 119;
const ITEM_SPACING = 60;
const ITEMS_PER_ROW = 5;
const ITEM_ROW_HEIGHT = 38;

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
    new SharpText(this, GAME_WIDTH / 2, TITLE_Y, 'Paused', { scale: 2 }).setOrigin(0.5);
    new SharpText(this, GAME_WIDTH / 2, HINT_Y, 'Game saved. Esc or tap to resume').setOrigin(0.5);
    this.showItems();
    this.input.once('pointerdown', () => this.resume());
  }

  private showItems(): void {
    const owned = listedItems(getState());
    const label = owned.length > 0 ? 'Items' : 'No items yet';
    new SharpText(this, GAME_WIDTH / 2, ITEMS_LABEL_Y, label).setOrigin(0.5);
    owned.forEach((id, i) => {
      const item = ITEMS[id];
      const row = Math.floor(i / ITEMS_PER_ROW);
      const inRow = Math.min(ITEMS_PER_ROW, owned.length - row * ITEMS_PER_ROW);
      const fromMiddle = (i % ITEMS_PER_ROW) - (inRow - 1) / 2;
      const x = GAME_WIDTH / 2 + fromMiddle * ITEM_SPACING;
      const down = row * ITEM_ROW_HEIGHT;
      if ('icon' in item) this.add.image(x, ITEM_ICON_Y + down, item.icon);
      new SharpText(this, x, ITEM_NAME_Y + down, item.name).setOrigin(0.5, 0);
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
