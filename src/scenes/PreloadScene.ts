import * as Phaser from 'phaser';
import { PLACEHOLDER_TEXTURES } from '../data/placeholderArt';

/** Loads all game assets. For now it only builds placeholder textures in code. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  create(): void {
    const g = this.add.graphics();
    for (const tex of PLACEHOLDER_TEXTURES) {
      g.clear();
      for (const r of tex.rects) {
        g.fillStyle(r.color, 1);
        g.fillRect(r.x, r.y, r.w, r.h);
      }
      g.generateTexture(tex.key, tex.width, tex.height);
    }
    g.destroy();
    this.scene.start('Title');
  }
}
