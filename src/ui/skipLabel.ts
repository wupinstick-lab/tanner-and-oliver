import * as Phaser from 'phaser';
import { SharpText } from './SharpText';

const MARGIN = 4;

/** "Skip >>" in the top-right corner, to tap; Pause does the same. */
export function addSkipLabel(scene: Phaser.Scene, skip: () => void): SharpText {
  const label = new SharpText(scene, scene.scale.width - MARGIN, MARGIN, 'Skip >>')
    .setOrigin(1, 0)
    .setScrollFactor(0)
    .setAlpha(0.7)
    .setInteractive({ useHandCursor: true });
  label.on(Phaser.Input.Events.POINTER_DOWN, skip);
  return label;
}
