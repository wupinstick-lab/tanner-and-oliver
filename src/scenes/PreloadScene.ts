import * as Phaser from 'phaser';
import { BOLT_LOOKS, STATUE_TEXTURES, STORM_CRYSTAL_OFF, STORM_CRYSTAL_ON } from '../data/bolts';
import { BUILD_ID, withVersion } from '../core/assetVersion';
import { PLACEHOLDER_TEXTURES } from '../data/placeholderArt';
import { SHEET_DIRECTIONS, SPRITE_SHEETS, animationKey } from '../data/sprites';
import { MAPS, MAP_TILESETS } from '../data/maps';
import { HEART_TEXTURES } from '../data/hud';
import { HEART_PIECE_TEXTURES } from '../data/heartPieces';
import { ITEMS } from '../data/items';
import { PICKUPS } from '../data/pickups';
import { CHEST_SIZES } from '../data/chests';
import { FONT_FAMILY, FONT_FILE } from '../data/font';
import { registerPortraits } from '../ui/portraits';
import { registerLightTextures } from '../entities/Darkness';
import { CROAKWART_TONGUE, GLOOM_KNIGHT_TEXTURES, ROCKTOPUS_TEXTURES } from '../data/bosses';
import { TORCH_UNLIT } from '../data/torches';
import { CRYSTAL_TEXTURES } from '../data/crystals';
import { CRUMBLE_LOOKS, type CrumbleLookDef } from '../data/crumble';
import { TILE_SIZE } from '../data/constants';
import { BOMB_TEXTURE, CRACKED_FILE_TEXTURES, EXPLOSION } from '../data/bombs';
import { CART_TEXTURES, LEVER_TEXTURES, RAIL_BUMPERS, RAIL_PIECES } from '../data/carts';
import {
  BLOCK_LOOKS,
  GATE_TEXTURES,
  ORB_OFF,
  ORB_ON,
  SWITCH_DOWN,
  SWITCH_UP,
  TIMED_SWITCH_DOWN,
  TIMED_SWITCH_UP,
} from '../data/blocks';
import { LOCK_LOOKS, type LockLookDef } from '../data/locks';
import { LIFTABLE_LOOKS } from '../data/liftables';
import { VINE_TEXTURE } from '../data/vines';
import { PEDESTAL } from '../data/pedestal';
import { CREDITS_TEXTURES } from '../data/credits';
import { CUTSCENE_TEXTURES } from '../data/cutscenes/effects';
import { MIST_PUFFS } from '../data/fog';

/** Loads all game assets, then builds animations and the remaining placeholder textures. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    // Every file below is asked for with this build's id, so none comes from an older build.
    this.load.on(
      Phaser.Loader.Events.ADD,
      (_key: string, _type: string, _loader: unknown, file: Phaser.Loader.File) => {
        if (typeof file.url === 'string') file.url = withVersion(file.url, BUILD_ID);
      },
    );
    // Relative paths so the game also works under GitHub Pages' /tanner-and-oliver/ base.
    for (const sheet of SPRITE_SHEETS) {
      this.load.atlas(
        sheet.key,
        `assets/sprites/${sheet.key}.png`,
        `assets/sprites/${sheet.key}.json`,
      );
    }
    // Atlases whose frames the game picks itself (no animations made for them).
    for (const key of [
      BOMB_TEXTURE,
      EXPLOSION.texture,
      MIST_PUFFS.texture,
      ...Object.values(BOLT_LOOKS).map((look) => look.texture),
    ]) {
      this.load.atlas(key, `assets/sprites/${key}.png`, `assets/sprites/${key}.json`);
    }
    for (const key of MAP_TILESETS) this.load.image(key, `assets/tilesets/${key}.png`);
    for (const key of Object.keys(MAPS)) this.load.tilemapTiledJSON(key, `assets/maps/${key}.tmj`);
    // An icon still drawn in code (src/data/placeholderArt.ts) has no file yet.
    const drawn = new Set(PLACEHOLDER_TEXTURES.map((tex) => tex.key));
    for (const item of Object.values(ITEMS)) {
      if ('icon' in item && !drawn.has(item.icon)) {
        this.load.image(item.icon, `assets/sprites/${item.icon}.png`);
      }
    }
    for (const { icon } of Object.values(PICKUPS))
      this.load.image(icon, `assets/sprites/${icon}.png`);
    for (const look of Object.values(CHEST_SIZES)) {
      for (const key of [look.closed, look.open]) this.load.image(key, `assets/sprites/${key}.png`);
    }
    const blocks = Object.values(BLOCK_LOOKS).map((look) => look.texture);
    // Animated looks are sheets, loaded with SPRITE_SHEETS above.
    const locks = Object.values(LOCK_LOOKS).flatMap((look: LockLookDef) => {
      if (look.animated) return [];
      return look.open ? [look.closed, look.open] : [look.closed];
    });
    const liftables = Object.values(LIFTABLE_LOOKS).flatMap((look) =>
      'broken' in look ? [look.texture, look.broken] : [look.texture],
    );
    for (const look of Object.values(CRUMBLE_LOOKS) as CrumbleLookDef[]) {
      if (!look.sheet && !look.edged) continue;
      const above = look.sheet?.above ?? 0;
      const frame = { frameWidth: TILE_SIZE, frameHeight: TILE_SIZE + above };
      for (const key of [look.texture, look.cracked])
        this.load.spritesheet(key, `assets/sprites/${key}.png`, frame);
    }
    const stills = [
      TORCH_UNLIT,
      ...Object.values(BOLT_LOOKS).map((look) => look.glow),
      ...CRYSTAL_TEXTURES,
      CRUMBLE_LOOKS.floor.texture,
      CRUMBLE_LOOKS.floor.cracked,
      ...CRACKED_FILE_TEXTURES,
      ...Object.values(CART_TEXTURES),
      ...Object.values(LEVER_TEXTURES),
      ...Object.values(RAIL_PIECES),
      ...Object.values(RAIL_BUMPERS).map((b) => b.texture),
      VINE_TEXTURE,
      SWITCH_UP,
      SWITCH_DOWN,
      TIMED_SWITCH_UP,
      TIMED_SWITCH_DOWN,
      ORB_ON,
      ORB_OFF,
      ...Object.values(STATUE_TEXTURES),
      STORM_CRYSTAL_ON,
      STORM_CRYSTAL_OFF,
      ...GATE_TEXTURES,
      PEDESTAL.full,
      PEDESTAL.empty,
      ...blocks,
      ...locks,
      ...liftables,
      ...CUTSCENE_TEXTURES,
      ...Object.values(CREDITS_TEXTURES),
      ...CROAKWART_TONGUE,
      ...ROCKTOPUS_TEXTURES.plates,
      ROCKTOPUS_TEXTURES.pebble,
      ROCKTOPUS_TEXTURES.inkBlob,
      ROCKTOPUS_TEXTURES.inkSplat,
      ...Object.values(GLOOM_KNIGHT_TEXTURES),
      ...Object.values(HEART_TEXTURES),
      ...HEART_PIECE_TEXTURES,
    ];
    for (const key of stills) this.load.image(key, `assets/sprites/${key}.png`);
    this.load.font(FONT_FAMILY, FONT_FILE, 'truetype');
  }

  create(): void {
    this.createAnimations();
    this.createPlaceholderTextures();
    registerPortraits(this.textures);
    registerLightTextures(this.textures);
    this.scene.start('Title');
  }

  private createAnimations(): void {
    for (const sheet of SPRITE_SHEETS) {
      for (const facing of sheet.directions ?? SHEET_DIRECTIONS) {
        this.anims.create({
          key: animationKey(sheet.key, facing),
          frames: this.anims.generateFrameNames(sheet.key, {
            prefix: `${sheet.animation}-${facing}-`,
            start: 0,
            end: sheet.frames - 1,
          }),
          frameRate: sheet.fps,
          repeat: sheet.once ? 0 : -1,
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
