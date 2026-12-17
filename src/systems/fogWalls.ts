import type { FlagName } from '../data/flags';
import type { Rect } from './combat';
import type { Point } from './dash';

/**
 * A wall of Gloom fog. With a flag it's gone once the story sets that flag; without one it
 * always stands (the map behind it isn't in the game yet).
 */
export interface FogWallSpot extends Rect {
  flag?: FlagName;
}

export function fogStands(spot: FogWallSpot, hasFlag: (flag: FlagName) => boolean): boolean {
  return spot.flag === undefined || !hasFlag(spot.flag);
}

/** Where the puffs' middles go: rows and columns filling the wall, at least one of each. */
export function puffSpots(wall: Rect, spacingX: number, spacingY: number): Point[] {
  const columns = Math.max(1, Math.round(wall.width / spacingX));
  const rows = Math.max(1, Math.round(wall.height / spacingY));
  const spots: Point[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      spots.push({
        x: Math.round(wall.x + ((column + 0.5) * wall.width) / columns),
        y: Math.round(wall.y + ((row + 0.5) * wall.height) / rows),
      });
    }
  }
  return spots;
}

/** How far to the side a puff is after `ms`, in whole pixels; `phase` is 0-1 round the drift. */
export function fogDrift(ms: number, phase: number, drift: number, driftMs: number): number {
  return Math.round(Math.sin((ms / driftMs + phase) * Math.PI * 2) * drift) + 0;
}
