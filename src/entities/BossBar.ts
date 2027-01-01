import type * as Phaser from 'phaser';
import { KING_CROAKWART } from '../data/bosses';

/** Over everything in the room. */
const HUD_DEPTH = 20_000;

/** A boss's small gold health bar at the top of the screen: the hits count down on it. */
export class BossBar {
  private readonly bar: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly maxHp: number,
  ) {
    this.bar = scene.add.graphics().setScrollFactor(0).setDepth(HUD_DEPTH);
    this.show(maxHp);
  }

  /** Gone once he has none left. */
  show(hp: number): void {
    const { width, height, top, fill, back, outline } = KING_CROAKWART.healthBar;
    const left = Math.round((this.scene.scale.gameSize.width - width) / 2);
    const g = this.bar.clear();
    if (hp <= 0) return;
    g.fillStyle(outline).fillRect(left - 1, top - 1, width + 2, height + 2);
    g.fillStyle(back).fillRect(left, top, width, height);
    g.fillStyle(fill).fillRect(left, top, Math.round((width * hp) / this.maxHp), height);
  }

  destroy(): void {
    this.bar.destroy();
  }
}
