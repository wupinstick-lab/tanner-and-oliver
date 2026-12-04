import * as Phaser from 'phaser';
import { PLACEHOLDER_TEXTURES } from '../data/placeholderArt';
import { SHEET_DIRECTIONS, SPRITE_SHEETS, animationKey } from '../data/sprites';
import { TEST_ROOM_TILESETS } from '../data/testRoom';

/** Loads all game assets, then builds animations and the remaining placeholder textures. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    // Relative paths so the game also works under GitHub Pages' /tanner-and-oliver/ base.
    for (const sheet of SPRITE_SHEETS) {
      this.load.atlas(
        sheet.key,
        `assets/sprites/${sheet.key}.png`,
        `assets/sprites/${sheet.key}.json`,
      );
    }
    for (const { key } of TEST_ROOM_TILESETS) this.load.image(key, `assets/tilesets/${key}.png`);
  }

  create(): void {
    this.createAnimations();
    this.createPlaceholderTextures();
    this.scene.start('Title');
  }

  private createAnimations(): void {
    for (const sheet of SPRITE_SHEETS) {
      for (const facing of SHEET_DIRECTIONS) {
        this.anims.create({
          key: animationKey(sheet.key, facing),
          frames: this.anims.generateFrameNames(sheet.key, {
            prefix: `${sheet.animation}-${facing}-`,
            start: 0,
            end: sheet.frames - 1,
          }),
          frameRate: sheet.fps,
          repeat: -1,
        });
      }
    }
  }

  private createPlaceholderTextures(): void {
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
  }
}
