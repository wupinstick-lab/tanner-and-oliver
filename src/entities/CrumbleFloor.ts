import * as Phaser from 'phaser';
import {
  CRUMBLE_CRACKED_TEXTURE,
  CRUMBLE_DROP_MS,
  CRUMBLE_SHAKE_EVERY_MS,
  CRUMBLE_SHAKE_PX,
  CRUMBLE_TEXTURE,
} from '../data/crumble';
import type { Rect } from '../systems/combat';
import {
  crumbleTiles,
  fallsThrough,
  onCrumble,
  stepOn,
  tickCrumble,
  type CrumbleTile,
} from '../systems/crumble';
import type { Point } from '../systems/dash';

/**
 * A room's crumbling floor (docs/plans/dungeon-2.md 2.3): each tile cracks when stepped on,
 * shakes for a moment and drops away, leaving a pit until the room loads again. The scene
 * turns the fallen tiles into pits; this only keeps the tiles and draws them.
 */
export class CrumbleFloor {
  private readonly tiles: CrumbleTile[];
  private readonly images = new Map<CrumbleTile, Phaser.GameObjects.Image>();

  /** `depth`: over the floor and the pits under it, under everything standing on it. */
  constructor(
    private readonly scene: Phaser.Scene,
    areas: readonly Rect[],
    tileSize: number,
    depth: number,
  ) {
    this.tiles = crumbleTiles(areas, tileSize);
    for (const tile of this.tiles) {
      const image = scene.add
        .image(tile.x + tile.width / 2, tile.y + tile.height / 2, CRUMBLE_TEXTURE)
        .setDepth(depth);
      this.images.set(tile, image);
    }
  }

  /** Whatever presses on the box (a boy's feet, a bomb) starts the tiles under it cracking. */
  press(box: Rect): void {
    for (const tile of stepOn(this.tiles, box)) {
      this.images.get(tile)?.setTexture(CRUMBLE_CRACKED_TEXTURE);
    }
  }

  /** True while the box stands on some of the floor that hasn't fallen yet. */
  touches(box: Rect): boolean {
    return onCrumble(this.tiles, box);
  }

  /** True when the floor is gone from under the middle of a boy's body. */
  fallsThrough(feet: Point, bodyHeight: number): boolean {
    return fallsThrough(this.tiles, feet, bodyHeight);
  }

  /** Shakes the cracking tiles and drops the ones whose time is up; returns those. */
  update(delta: number): Rect[] {
    const fell = tickCrumble(this.tiles, delta);
    for (const tile of this.tiles) {
      if (tile.state !== 'cracking') continue;
      const side = Math.floor(tile.crackMs / CRUMBLE_SHAKE_EVERY_MS) % 2 === 0 ? 1 : -1;
      this.images.get(tile)?.setX(tile.x + tile.width / 2 + side * CRUMBLE_SHAKE_PX);
    }
    for (const tile of fell) this.drop(tile);
    return fell.map(({ x, y, width, height }) => ({ x, y, width, height }));
  }

  /** The tile shrinks away into the dark below. */
  private drop(tile: CrumbleTile): void {
    const image = this.images.get(tile);
    if (!image) return;
    this.images.delete(tile);
    image.setX(tile.x + tile.width / 2);
    this.scene.tweens.add({
      targets: image,
      scale: 0,
      duration: CRUMBLE_DROP_MS,
      ease: 'Quad.easeIn',
      onComplete: () => image.destroy(),
    });
  }
}
