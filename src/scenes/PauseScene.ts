import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../data/constants';
import { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import {
  cycleEquipped,
  equipItem,
  equippedItem,
  listedItems,
  usableItems,
} from '../core/GameState';
import { HUD } from '../data/hud';
import { ITEMS, type ItemId } from '../data/items';
import { HEART_PIECE_COUNT, PIECES_PER_HEART } from '../data/heartPieces';
import { heartPieceCount, heartPieceTexture, piecesInHeart } from '../systems/heartPieces';
import { SharpText } from '../ui/SharpText';
import { UI_CREAM, UI_NAVY } from '../ui/textStyles';

const OVERLAY_ALPHA = 0.7;
const TITLE_Y = 44;
const HINT_Y = 66;
/** The team's items in rows centred on the screen: picture above, name below. */
const ITEMS_LABEL_Y = 86;
const ITEM_ICON_Y = 106;
/** From an icon's middle down to the top of its name. */
const ITEM_NAME_BELOW = 13;
const ITEM_NAME_HEIGHT = 10;
const ITEM_SPACING = 60;
const ITEMS_PER_ROW = 5;
const ITEM_ROW_HEIGHT = 38;
/** The frame round the Item button's item, the size of the HUD's item box. */
const PICK_FRAME_SIZE = HUD.itemBoxSize;
const PICK_HINT = 'Items: left / right or tap to pick your Item button';

/** An item that can go on the Item button, and where its picture is. */
interface Slot {
  id: ItemId;
  x: number;
  y: number;
}

/**
 * Pause overlay, also showing the team's items; left and right (or a tap) pick the item for
 * the Item button. The game is saved when pausing (see WorldScene.pauseGame).
 */
export class PauseScene extends Phaser.Scene {
  private controls!: Controls;
  private slots: Slot[] = [];
  private pickFrame!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Pause');
  }

  create(): void {
    this.controls = new Controls(this);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, UI_NAVY, OVERLAY_ALPHA).setOrigin(0);
    new SharpText(this, GAME_WIDTH / 2, TITLE_Y, 'Paused', { scale: 2 }).setOrigin(0.5);
    new SharpText(this, GAME_WIDTH / 2, HINT_Y, 'Game saved. Esc or tap to resume').setOrigin(0.5);
    this.showItems();
    this.showHeartPieces();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.onTap(pointer));
  }

  /** The heart being filled, once the team has found a piece. */
  private showHeartPieces(): void {
    const state = getState();
    if (heartPieceCount(state) === 0) return;
    const { x, y, textX } = HEART_PIECE_COUNT;
    const pieces = piecesInHeart(state);
    this.add.image(x, y, heartPieceTexture(pieces));
    const count = `Pieces of Heart: ${pieces}/${PIECES_PER_HEART}`;
    new SharpText(this, x + textX, y, count).setOrigin(0, 0.5);
  }

  private showItems(): void {
    const state = getState();
    const owned = listedItems(state);
    const usable = usableItems(state);
    const label = owned.length === 0 ? 'No items yet' : usable.length > 1 ? PICK_HINT : 'Items';
    new SharpText(this, GAME_WIDTH / 2, ITEMS_LABEL_Y, label).setOrigin(0.5);
    this.slots = [];
    owned.forEach((id, i) => {
      const item = ITEMS[id];
      const row = Math.floor(i / ITEMS_PER_ROW);
      const inRow = Math.min(ITEMS_PER_ROW, owned.length - row * ITEMS_PER_ROW);
      const fromMiddle = (i % ITEMS_PER_ROW) - (inRow - 1) / 2;
      const x = GAME_WIDTH / 2 + fromMiddle * ITEM_SPACING;
      const y = ITEM_ICON_Y + row * ITEM_ROW_HEIGHT;
      if ('icon' in item) this.add.image(x, y, item.icon);
      new SharpText(this, x, y + ITEM_NAME_BELOW, item.name).setOrigin(0.5, 0);
      if (usable.includes(id)) this.slots.push({ id, x, y });
    });
    this.pickFrame = this.add
      .graphics()
      .lineStyle(1, UI_CREAM, 1)
      .strokeRect(0.5, 0.5, PICK_FRAME_SIZE - 1, PICK_FRAME_SIZE - 1);
    this.showPick();
  }

  /** The frame sits round the Item button's item; hidden when there is none. */
  private showPick(): void {
    const picked = equippedItem(getState());
    const slot = this.slots.find((s) => s.id === picked);
    this.pickFrame.setVisible(slot !== undefined);
    if (slot)
      this.pickFrame.setPosition(slot.x - PICK_FRAME_SIZE / 2, slot.y - PICK_FRAME_SIZE / 2);
  }

  private pick(change: () => unknown): void {
    change();
    this.showPick();
    // The game was saved on pausing, before the pick.
    saves.save(getState());
    // The HUD's item box shows the pick.
    events.emit('stats_changed', undefined);
  }

  /** A tap on a usable item picks it; a tap anywhere else resumes. */
  private onTap(pointer: Phaser.Input.Pointer): void {
    const slot = this.slots.find(
      (s) =>
        Math.abs(pointer.x - s.x) <= ITEM_SPACING / 2 &&
        pointer.y >= s.y - PICK_FRAME_SIZE / 2 &&
        pointer.y <= s.y + ITEM_NAME_BELOW + ITEM_NAME_HEIGHT,
    );
    if (slot) this.pick(() => equipItem(getState(), slot.id));
    else this.resume();
  }

  override update(): void {
    if (this.controls.justPressed('pause')) this.resume();
    if (this.controls.justPressed('left')) this.pick(() => cycleEquipped(getState(), -1));
    if (this.controls.justPressed('right')) this.pick(() => cycleEquipped(getState(), 1));
  }

  private resume(): void {
    if (!modes.transition('Playing')) return;
    this.scene.resume('World');
    this.scene.stop();
  }
}
