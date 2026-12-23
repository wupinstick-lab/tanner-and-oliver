import * as Phaser from 'phaser';
import { MIST_PUFFS } from '../data/fog';
import { puffCount, puffStarts, puffX, type PuffStart } from '../systems/mist';

/**
 * The big soft puffs drifting east across a misty map, over the haze (Foggy Pass). Placing
 * and wrapping them is in src/systems/mist.ts.
 */
export class MistPuffs {
  private readonly puffs: { image: Phaser.GameObjects.Image; start: PuffStart }[] = [];
  private ms = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly widthPx: number,
    heightPx: number,
    depth: number,
  ) {
    const { texture, scale, tint, alpha, areaPerPuff, speed, speedSpread } = MIST_PUFFS;
    const frame = scene.textures.getFrame(texture);
    const puffHeight = frame.height * scale;
    const count = puffCount(widthPx, heightPx, areaPerPuff);
    for (const start of puffStarts(count, widthPx, heightPx, puffHeight, speed, speedSpread)) {
      const image = scene.add
        .image(start.x, start.y, texture)
        .setOrigin(0)
        .setScale(scale)
        .setTint(tint)
        .setTintMode(Phaser.TintModes.FILL)
        .setAlpha(alpha)
        .setDepth(depth);
      this.puffs.push({ image, start });
    }
    this.update(0);
  }

  /** Drifts them on; keeps going while the boys talk or change rooms, like the fog walls. */
  update(deltaMs: number): void {
    this.ms += deltaMs;
    for (const { image, start } of this.puffs) {
      image.setX(puffX(start, this.ms, this.widthPx, image.displayWidth));
    }
  }
}
