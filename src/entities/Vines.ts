import * as Phaser from 'phaser';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import { LEAF_BURST, VINE_TEXTURE } from '../data/vines';
import type { Rect } from '../systems/combat';
import type { VineSpot } from '../systems/rooms';
import { tilesOf, vinesCut } from '../systems/vines';

interface VineTile extends Rect {
  spot: VineSpot;
  image: Phaser.GameObjects.Image;
  blocker: Phaser.GameObjects.Zone;
}

/** What one swing did: the tiles it cut, and whether a flagged vine is now gone for good. */
export interface VineCut {
  cut: Rect[];
  flagged: boolean;
}

/**
 * A room's vine walls (docs/plans/dungeon-1.md 2.1): solid tiles a sword hit cuts with a
 * leaf burst. Cut ones grow back when the room is loaded again; a vine with a flag stays
 * cut once all its tiles are.
 */
export class Vines {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private tiles: VineTile[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly VineSpot[],
    tileSize: number,
    state: GameState,
  ) {
    for (const spot of spots) {
      if (spot.flag && hasFlag(state, spot.flag)) continue;
      for (const tile of tilesOf(spot, tileSize)) this.add(spot, tile);
    }
  }

  /** True when a vine still stands on any part of the area (thrown things stop at one). */
  covers(area: Rect): boolean {
    return vinesCut(this.tiles, area).length > 0;
  }

  /** Cuts the vines the blade touches; sets a vine's flag once its last tile is cut. */
  cut(blade: Rect, state: GameState): VineCut {
    const hit = vinesCut(this.tiles, blade);
    let flagged = false;
    for (const tile of hit) {
      this.tiles = this.tiles.filter((t) => t !== tile);
      tile.image.destroy();
      tile.blocker.destroy();
      this.leaves(tile);
      const { flag } = tile.spot;
      if (flag && !this.tiles.some((t) => t.spot === tile.spot)) {
        setFlag(state, flag);
        flagged = true;
      }
    }
    return { cut: hit.map(({ x, y, width, height }) => ({ x, y, width, height })), flagged };
  }

  private add(spot: VineSpot, tile: Rect): void {
    const bottom = tile.y + tile.height;
    const image = this.scene.add
      .image(tile.x, tile.y, VINE_TEXTURE)
      .setOrigin(0, 0)
      .setDepth(bottom);
    const blocker = this.scene.add.zone(
      tile.x + tile.width / 2,
      tile.y + tile.height / 2,
      tile.width,
      tile.height,
    );
    this.scene.physics.add.existing(blocker, true);
    this.solids.push(blocker);
    this.tiles.push({ ...tile, spot, image, blocker });
  }

  /** ART.md: leaves when cutting bushes. */
  private leaves(tile: Rect): void {
    const emitter = this.scene.add.particles(
      tile.x + tile.width / 2,
      tile.y + tile.height / 2,
      'leaf',
      {
        speed: { min: LEAF_BURST.speedMin, max: LEAF_BURST.speedMax },
        lifespan: LEAF_BURST.lifespanMs,
        gravityY: LEAF_BURST.gravity,
        rotate: { min: 0, max: 360 },
        alpha: { start: 1, end: 0 },
        tint: [...LEAF_BURST.tints],
        emitting: false,
      },
    );
    emitter.setDepth(tile.y + tile.height + 1);
    emitter.explode(LEAF_BURST.count);
    this.scene.time.delayedCall(LEAF_BURST.lifespanMs, () => emitter.destroy());
  }
}
