import { rectsOverlap, type Rect } from './combat';

/** Splits a tile-aligned area into its tiles, left to right, top to bottom. */
export function tilesOf(area: Rect, tileSize: number): Rect[] {
  const tiles: Rect[] = [];
  for (let y = area.y; y < area.y + area.height; y += tileSize) {
    for (let x = area.x; x < area.x + area.width; x += tileSize) {
      tiles.push({ x, y, width: tileSize, height: tileSize });
    }
  }
  return tiles;
}

/** True when the area starts and ends on tile lines. */
export function isTileAligned(area: Rect, tileSize: number): boolean {
  return [area.x, area.y, area.width, area.height].every((n) => n % tileSize === 0);
}

/** The tile a point object marks: the one whose base it sits on (like a torch or a pot). */
export function tileAtBase(x: number, y: number, tileSize: number): Rect {
  return {
    x: Math.floor(x / tileSize) * tileSize,
    y: Math.floor((y - 1) / tileSize) * tileSize,
    width: tileSize,
    height: tileSize,
  };
}

/** The vine tiles a sword blade touches. */
export function vinesCut<T extends Rect>(vines: readonly T[], blade: Rect): T[] {
  return vines.filter((vine) => rectsOverlap(vine, blade));
}
