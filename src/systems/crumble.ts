import { CRUMBLE_MS, type CrumbleLook } from '../data/crumble';
import type { Point } from './dash';
import { rectsOverlap, type Rect } from './combat';
import { tilesOf } from './vines';

/** An area of crumbling floor. */
export interface CrumbleSpot extends Rect {
  look: CrumbleLook;
}

/** One tile of crumbling floor: whole, cracking (with how long it has held), or fallen. */
export interface CrumbleTile extends CrumbleSpot {
  /** Which tile of its area it is, from the top left. */
  column: number;
  row: number;
  state: 'whole' | 'cracking' | 'fallen';
  crackMs: number;
}

/** Splits crumbling areas into their tiles, all whole. */
export function crumbleTiles(areas: readonly CrumbleSpot[], tileSize: number): CrumbleTile[] {
  return areas.flatMap((area) =>
    tilesOf(area, tileSize).map((tile) => ({
      ...tile,
      look: area.look,
      column: (tile.x - area.x) / tileSize,
      row: (tile.y - area.y) / tileSize,
      state: 'whole' as const,
      crackMs: 0,
    })),
  );
}

/** Whole tiles the box touches start to crack. Returns the ones that just started. */
export function stepOn(tiles: readonly CrumbleTile[], box: Rect): CrumbleTile[] {
  const started = tiles.filter((tile) => tile.state === 'whole' && rectsOverlap(tile, box));
  for (const tile of started) tile.state = 'cracking';
  return started;
}

/** Cracking tiles hold for `CRUMBLE_MS`, then fall. Returns the ones that fell this tick. */
export function tickCrumble(tiles: readonly CrumbleTile[], delta: number): CrumbleTile[] {
  const fell: CrumbleTile[] = [];
  for (const tile of tiles) {
    if (tile.state !== 'cracking') continue;
    tile.crackMs += delta;
    if (tile.crackMs < CRUMBLE_MS) continue;
    tile.state = 'fallen';
    fell.push(tile);
  }
  return fell;
}

/** True while the box still stands on some crumbling floor that hasn't fallen. */
export function onCrumble(tiles: readonly CrumbleTile[], box: Rect): boolean {
  return tiles.some((tile) => tile.state !== 'fallen' && rectsOverlap(tile, box));
}

/**
 * True when the middle of a boy's body (feet point, body height) is over a fallen tile:
 * the floor is gone under him and he drops through. Like a dash coming down in a pit,
 * being only partly over the hole doesn't count.
 */
export function fallsThrough(
  tiles: readonly CrumbleTile[],
  feet: Point,
  bodyHeight: number,
): boolean {
  const x = feet.x;
  const y = feet.y - bodyHeight / 2;
  return tiles.some(
    (tile) =>
      tile.state === 'fallen' &&
      x >= tile.x &&
      x < tile.x + tile.width &&
      y >= tile.y &&
      y < tile.y + tile.height,
  );
}
