import * as Phaser from 'phaser';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import { animationKey } from '../data/sprites';
import { LEAF_BURST, VINE_LOOKS } from '../data/vines';
import type { Rect } from '../systems/combat';
import type { VineSpot } from '../systems/rooms';
import { tilesOf, vinesCut } from '../systems/vines';

interface VineTile extends Rect {
  spot: VineSpot;
  /** The tile's own picture; tiles of a `whole` look share their spot's sprite instead. */
  image?: Phaser.GameObjects.Image;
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
  /** One sprite per vine drawn whole (a thorn bush), gone once it's cut. */
  private readonly wholes = new Map<VineSpot, Phaser.GameObjects.Sprite>();

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly VineSpot[],
    tileSize: number,
    state: GameState,
  ) {
    for (const spot of spots) {
      if (spot.flag && hasFlag(state, spot.flag)) continue;
      const look = VINE_LOOKS[spot.look];
      if (look.kind === 'tiles') {
        for (const tile of tilesOf(spot, tileSize)) this.add(spot, tile, look.texture);
        continue;
      }
      // Drawn whole: one sprite, and one solid block over the whole area (it may sit off
      // the tile grid, so it isn't split into tiles).
      this.wholes.set(spot, this.addWhole(spot, look.sheet));
      const { x, y, width, height } = spot;
      this.add(spot, { x, y, width, height });
    }
  }

  /** True when a vine still stands on any part of the area (thrown things stop at one). */
  covers(area: Rect): boolean {
    return vinesCut(this.tiles, area).length > 0;
  }

  /** Cuts the vines the blade touches; sets a vine's flag once its last tile is cut. */
  cut(blade: Rect, state: GameState): VineCut {
    const touched = vinesCut(this.tiles, blade);
    // A vine drawn whole goes all at once, whichever of its tiles the blade touched.
    const hit = this.tiles.filter(
      (t) =>
        touched.includes(t) || (this.wholes.has(t.spot) && touched.some((h) => h.spot === t.spot)),
    );
    let flagged = false;
    for (const tile of hit) {
      this.tiles = this.tiles.filter((t) => t !== tile);
      tile.image?.destroy();
      tile.blocker.destroy();
      this.wholes.get(tile.spot)?.destroy();
      this.wholes.delete(tile.spot);
      this.leaves(tile);
      const { flag } = tile.spot;
      if (flag && !this.tiles.some((t) => t.spot === tile.spot)) {
        setFlag(state, flag);
        flagged = true;
      }
    }
    return { cut: hit.map(({ x, y, width, height }) => ({ x, y, width, height })), flagged };
  }

  private add(spot: VineSpot, tile: Rect, texture?: string): void {
    const image = texture
      ? this.scene.add
          .image(tile.x, tile.y, texture)
          .setOrigin(0, 0)
          .setDepth(tile.y + tile.height)
      : undefined;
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

  /** A vine drawn as one animated sprite, standing on the bottom middle of its area. */
  private addWhole(spot: VineSpot, sheet: string): Phaser.GameObjects.Sprite {
    const bottom = spot.y + spot.height;
    return this.scene.add
      .sprite(spot.x + spot.width / 2, bottom, sheet)
      .setOrigin(0.5, 1)
      .setDepth(bottom)
      .play(animationKey(sheet, 'down'));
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
