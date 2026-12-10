import type * as Phaser from 'phaser';
import { SPORE_LIFT, SPORE_RADIUS, SPORE_TEXTURE } from '../data/spores';
import { ageClouds, inSpores, sporeFrame, type SporeCloud } from '../systems/spores';
import type { Point } from '../systems/dash';

/** The puffshrooms' spore clouds in this room; they go with the room. */
export class SporeClouds {
  private clouds: SporeCloud[] = [];
  private images: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  puff(at: Point): void {
    this.clouds.push({ x: at.x, y: at.y, ageMs: 0 });
  }

  /** True if feet at `at` are inside a cloud (they walk slowly there). */
  slows(at: Point): boolean {
    return inSpores(this.clouds, at);
  }

  update(deltaMs: number): void {
    this.clouds = ageClouds(this.clouds, deltaMs);
    while (this.images.length > this.clouds.length) this.images.pop()?.destroy();
    while (this.images.length < this.clouds.length) {
      this.images.push(this.scene.add.image(0, 0, SPORE_TEXTURE));
    }
    this.images.forEach((image, i) => {
      const cloud = this.clouds[i];
      if (!cloud) return;
      image
        .setPosition(cloud.x, cloud.y - SPORE_LIFT)
        .setFrame(`cloud-down-${sporeFrame(cloud.ageMs)}`)
        // Over whoever stands in it, so the boys are seen through the dither.
        .setDepth(cloud.y + SPORE_RADIUS);
    });
  }
}
