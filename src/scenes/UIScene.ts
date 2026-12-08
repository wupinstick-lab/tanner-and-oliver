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

const HEART_SPACING = 9;
const MARGIN = 4;
const BOY_NAMES = { tanner: 'Tanner', oliver: 'Oliver' } as const;

/**
 * HUD drawn over the World scene: hearts, coins, the active boy's name, the dialogue box,
 * the "You got ...!" banner, control hints and touch controls.
 */
export class UIScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private coinText!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;
  private dialogueBox!: DialogueBox;
  private hintBanner!: HintBanner;

  constructor() {
    super('UI');
  }

  create(): void {
    this.hearts = [];
    this.coinText = this.add.text(MARGIN, MARGIN + 10, '', SMALL_TEXT);
    this.nameText = this.add
      .text(this.scale.width - MARGIN, MARGIN, '', SMALL_TEXT)
      .setOrigin(1, 0);

    const offs = [
      events.on('stats_changed', () => this.refresh()),
      events.on('boy_swapped', () => this.refresh()),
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
