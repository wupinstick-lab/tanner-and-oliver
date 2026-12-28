import * as Phaser from 'phaser';
import { FLICKER_STEP_MS } from '../data/lighting';
import { createFlicker, lightTextureKey, tickFlicker, type Flicker } from '../systems/lighting';
import type { LightSource } from './Darkness';

/**
 * The coloured additive glows on top of lights (docs/ART.md "Glow"), each with its own
 * flicker. A dark room's Darkness draws its lights' glows with this; a lit room uses it alone.
 */
export class Glows {
  private readonly flickers = new Map<string, Flicker>();
  private readonly images = new Map<string, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly depth: number,
  ) {}

  /**
   * Shows the given lights' glows, and hides those not given. `onLight` gets every light's
   * picture and whole-pixel spot this frame, glowing or not.
   */
  update(
    delta: number,
    lights: readonly LightSource[],
    onLight?: (light: LightSource, texture: string, x: number, y: number) => void,
  ): void {
    const shown = new Set<string>();
    for (const light of lights) {
      const offset = tickFlicker(this.flickerOf(light.id), delta, FLICKER_STEP_MS, Math.random);
      const key = lightTextureKey(light.kind, offset);
      const x = Math.round(light.x);
      const y = Math.round(light.y);
      onLight?.(light, key, x, y);
      if (light.glow) {
        shown.add(light.id);
        this.imageOf(light.id)
          .setTexture(key)
          .setPosition(x, y)
          .setTint(light.glow.color)
          .setAlpha(light.glow.alpha)
          .setVisible(true);
      }
    }
    for (const [id, image] of this.images) if (!shown.has(id)) image.setVisible(false);
  }

  private flickerOf(id: string): Flicker {
    let flicker = this.flickers.get(id);
    if (!flicker) {
      flicker = createFlicker(Math.random() * FLICKER_STEP_MS);
      this.flickers.set(id, flicker);
    }
    return flicker;
  }

  private imageOf(id: string): Phaser.GameObjects.Image {
    let image = this.images.get(id);
    if (!image) {
      image = this.scene.add
        .image(0, 0, lightTextureKey('glow-small', 0))
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(this.depth);
      this.images.set(id, image);
    }
    return image;
  }
}
