import * as Phaser from 'phaser';
import { events } from '../core/GameContext';
import { ITEM_GET_MS, TREASURE_BANNER } from '../data/chests';
import { DIALOGUE_BORDER } from '../data/dialogueBox';
import { treasureMessage } from '../systems/chests';
import { textWidth } from '../systems/textWidth';
import { SharpText } from './SharpText';
import { UI_CREAM, UI_NAVY } from './textStyles';

/**
 * "You got the Shrine Key!" in a small navy-and-cream box near the top of the screen
 * while the boy holds the treasure up. Runs in the UI scene.
 */
export class TreasureBanner {
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly text: SharpText;
  private hideTimer?: Phaser.Time.TimerEvent;

  constructor(private readonly scene: Phaser.Scene) {
    this.box = scene.add.graphics().setVisible(false);
    this.text = new SharpText(scene, 0, 0, '').setOrigin(0.5).setVisible(false);
    const offs = [
      events.on('chest_opened', ({ contents }) => this.show(treasureMessage(contents))),
      events.on('treasure_got', ({ message }) => this.show(message)),
    ];
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
  }

  private show(message: string): void {
    const { y, height, paddingX } = TREASURE_BANNER;
    const width = textWidth(message) + paddingX * 2;
    const x = Math.round((this.scene.scale.width - width) / 2);
    this.box
      .clear()
      .fillStyle(UI_CREAM)
      .fillRect(x, y, width, height)
      .fillStyle(UI_NAVY)
      .fillRect(
        x + DIALOGUE_BORDER,
        y + DIALOGUE_BORDER,
        width - DIALOGUE_BORDER * 2,
        height - DIALOGUE_BORDER * 2,
      )
      .setVisible(true);
    this.text
      .setText(message)
      .setPosition(x + width / 2, y + height / 2)
      .setVisible(true);
    this.hideTimer?.remove();
    this.hideTimer = this.scene.time.delayedCall(ITEM_GET_MS, () => {
      this.box.setVisible(false);
      this.text.setVisible(false);
    });
  }
}
