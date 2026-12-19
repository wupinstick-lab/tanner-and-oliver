import * as Phaser from 'phaser';
import {
  DARKNESS_ALPHA,
  DARKNESS_COLOR,
  FLICKER_STEP_MS,
  LIGHT_DITHER_WIDTH,
  LIGHT_KINDS,
  LIGHT_LEVELS,
  type LightKind,
} from '../data/lighting';
import {
  createFlicker,
  flickerOffsets,
  lightMask,
  lightSize,
  lightTextureKey,
  tickFlicker,
  type Flicker,
} from '../systems/lighting';

/** One overlay texture, kept across room changes and reused by every dark room. */
const OVERLAY_KEY = 'darkness-overlay';

/** Something giving off light this frame, at a world position (px). */
export interface LightSource {
  /** Stays the same from frame to frame, so the light keeps its own flicker. */
  id: string;
  kind: LightKind;
  x: number;
  y: number;
  /** A coloured additive glow on top of the light (docs/ART.md "Glow"). */
  glow?: { color: number; alpha: number };
  /** Only the glow, no hole in the dark (a crystal bat's gem shouldn't show the floor). */
  glowOnly?: boolean;
}

/**
 * Makes the white light pictures once, for every kind of light at every flicker size, so
 * flickering just swaps pictures and nothing is ever scaled (which would blur the pixels).
 */
export function registerLightTextures(textures: Phaser.Textures.TextureManager): void {
  for (const kind of Object.keys(LIGHT_KINDS) as LightKind[]) {
    const look = LIGHT_KINDS[kind];
    for (const offset of flickerOffsets()) {
      const key = lightTextureKey(kind, offset);
      if (textures.exists(key)) continue;
      const radius = look.radius + offset;
      const size = lightSize(radius);
      const mask = lightMask(radius, look.strength, LIGHT_LEVELS, LIGHT_DITHER_WIDTH);
      const canvas = textures.createCanvas(key, size, size);
      if (!canvas) throw new Error(`Could not make light texture ${key}`);
      const pixels = canvas.context.createImageData(size, size);
      mask.forEach((alpha, i) => {
        pixels.data.set([255, 255, 255, Math.round(alpha * 255)], i * 4);
      });
      canvas.context.putImageData(pixels, 0, 0);
      canvas.refresh();
    }
  }
}

/**
 * A dark room's overlay: one screen-sized texture filled with the darkness colour each
 * frame, with the lights erased out of it. Cheap enough for phones: one small texture and
 * a handful of stamps.
 */
export class Darkness {
  private readonly texture: Phaser.Textures.DynamicTexture;
  private readonly flickers = new Map<string, Flicker>();
  private readonly glows = new Map<string, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    depth: number,
    private readonly glowDepth: number,
    /** How dark (0–1): caves are darker than a night outdoors. */
    private readonly alpha = DARKNESS_ALPHA,
    /** Dusk is a lighter blue; night and caves the navy-purple. */
    private readonly color = DARKNESS_COLOR,
  ) {
    const { width, height } = scene.cameras.main;
    const existing = scene.textures.get(OVERLAY_KEY);
    const texture =
      existing instanceof Phaser.Textures.DynamicTexture
        ? existing
        : scene.textures.addDynamicTexture(OVERLAY_KEY, width, height);
    if (!texture) throw new Error('Could not make the darkness overlay');
    this.texture = texture;
    scene.add.image(0, 0, OVERLAY_KEY).setOrigin(0).setScrollFactor(0).setDepth(depth);
  }

  /** Redraws the darkness with the given lights. Call every frame, even while frozen. */
  update(delta: number, lights: readonly LightSource[]): void {
    const camera = this.scene.cameras.main;
    // The camera snaps to whole pixels (roundPixels), so the holes must too.
    const left = Math.round(camera.scrollX);
    const top = Math.round(camera.scrollY);
    const texture = this.texture;
    texture.clear();
    texture.fill(this.color, this.alpha);
    const shown = new Set<string>();
    for (const light of lights) {
      const offset = tickFlicker(this.flickerOf(light.id), delta, FLICKER_STEP_MS, Math.random);
      const key = lightTextureKey(light.kind, offset);
      const x = Math.round(light.x);
      const y = Math.round(light.y);
      if (!light.glowOnly) texture.erase(key, x - left, y - top, 1, 0xffffff);
      if (light.glow) {
        shown.add(light.id);
        this.glowOf(light.id)
          .setTexture(key)
          .setPosition(x, y)
          .setTint(light.glow.color)
          .setAlpha(light.glow.alpha)
          .setVisible(true);
      }
    }
    for (const [id, image] of this.glows) if (!shown.has(id)) image.setVisible(false);
    texture.render();
  }

  private flickerOf(id: string): Flicker {
    let flicker = this.flickers.get(id);
    if (!flicker) {
      flicker = createFlicker(Math.random() * FLICKER_STEP_MS);
      this.flickers.set(id, flicker);
    }
    return flicker;
  }

  private glowOf(id: string): Phaser.GameObjects.Image {
    let image = this.glows.get(id);
    if (!image) {
      image = this.scene.add
        .image(0, 0, lightTextureKey('glow-small', 0))
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(this.glowDepth);
      this.glows.set(id, image);
    }
    return image;
  }
}
