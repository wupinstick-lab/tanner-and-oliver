import * as Phaser from 'phaser';
import { HP_PER_HEART } from '../data/constants';
import { events, getState } from '../core/GameContext';
import { SMALL_TEXT } from '../ui/textStyles';
import { TouchControls } from '../ui/TouchControls';
import { TOUCH_PAUSE_RESERVED_WIDTH } from '../data/touch';
import { Controls } from '../core/Controls';
import { DialogueBox } from '../ui/DialogueBox';
import { TreasureBanner } from '../ui/TreasureBanner';
import { HintBanner } from '../ui/HintBanner';
import { dungeonOf, isMapKey } from '../data/maps';
import { keysHeld } from '../systems/keys';

const HEART_SPACING = 9;
const MARGIN = 4;
/** Coins and keys sit in lines under the hearts, this far apart (px). */
const HUD_LINE = 10;
const BOY_NAMES = { tanner: 'Tanner', oliver: 'Oliver' } as const;

/**
 * HUD drawn over the World scene: hearts, coins, small keys (in a dungeon), the active
 * boy's name, the dialogue box,
 * the "You got ...!" banner, control hints and touch controls.
 */
export class UIScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private coinText!: Phaser.GameObjects.Text;
  /** The small keys of the dungeon the boys are in; only shown inside a dungeon. */
  private keyText!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;
  private dialogueBox!: DialogueBox;
  private hintBanner!: HintBanner;

  constructor() {
    super('UI');
  }

  create(): void {
    this.hearts = [];
    this.coinText = this.add.text(MARGIN, MARGIN + HUD_LINE, '', SMALL_TEXT);
    this.keyText = this.add.text(MARGIN, MARGIN + 2 * HUD_LINE, '', SMALL_TEXT);
    this.nameText = this.add
      .text(this.scale.width - MARGIN, MARGIN, '', SMALL_TEXT)
      .setOrigin(1, 0);

    const offs = [
      events.on('stats_changed', () => this.refresh()),
      events.on('boy_swapped', () => this.refresh()),
      events.on('room_entered', () => this.refresh()),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
    this.refresh();
    this.dialogueBox = new DialogueBox(this, new Controls(this));
    new TreasureBanner(this);
    this.hintBanner = new HintBanner(this);
    new TouchControls(this, (visible) => this.placeName(visible));
  }

  override update(_time: number, delta: number): void {
    // Hearts, coins and the leader's name belong to the world, not to cutscenes.
    this.showHud(this.scene.isActive('World'));
    this.dialogueBox.update(delta);
    this.hintBanner.update();
  }

  private showHud(visible: boolean): void {
    if (this.coinText.visible === visible) return;
    for (const heart of this.hearts) heart.setVisible(visible);
    this.coinText.setVisible(visible);
    this.nameText.setVisible(visible);
    this.keyText.setVisible(visible && this.inDungeon());
  }

  private inDungeon(): boolean {
    const { room } = getState();
    return isMapKey(room) && dungeonOf(room) !== undefined;
  }

  /** The touch pause button sits in the top-right corner, so the name moves left of it. */
  private placeName(touchVisible: boolean): void {
    const reserved = touchVisible ? TOUCH_PAUSE_RESERVED_WIDTH : 0;
    this.nameText.setX(this.scale.width - MARGIN - reserved);
  }

  private refresh(): void {
    const state = getState();
    this.drawHearts(state.hp, state.maxHp);
    this.coinText.setText(`Coins ${state.coins}`);
    const dungeon = isMapKey(state.room) ? dungeonOf(state.room) : undefined;
    this.keyText.setText(dungeon ? `Keys ${keysHeld(state, dungeon)}` : '');
    this.keyText.setVisible(this.coinText.visible && dungeon !== undefined);
    this.nameText.setText(BOY_NAMES[state.activeBoy]);
  }

  private drawHearts(hp: number, maxHp: number): void {
    for (const h of this.hearts) h.destroy();
    this.hearts = [];
    const count = Math.ceil(maxHp / HP_PER_HEART);
    for (let i = 0; i < count; i++) {
      const filled = hp - i * HP_PER_HEART;
      const key = filled >= HP_PER_HEART ? 'heart-full' : filled > 0 ? 'heart-half' : 'heart-empty';
      const heart = this.add.image(MARGIN + i * HEART_SPACING, MARGIN, key).setOrigin(0);
      this.hearts.push(heart.setVisible(this.coinText.visible));
    }
  }
}
