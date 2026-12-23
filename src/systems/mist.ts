import type { Point } from './dash';

/**
 * Where the mist's drifting puffs are (docs/plans/foggy.md build step 3). Each starts at its
 * own spot over the map and drifts east at its own speed, coming back in from the west once
 * it has drifted wholly off the east edge.
 */

export interface PuffStart extends Point {
  /** px a second. */
  speed: number;
}

/** How many puffs a map of this size gets: at least one. */
export function puffCount(widthPx: number, heightPx: number, areaPerPuff: number): number {
  return Math.max(1, Math.round((widthPx * heightPx) / areaPerPuff));
}

/**
 * Spots spread over the map: evenly across, and down it by the golden ratio so no two sit in
 * a row. Speeds step round `speed` by up to `spread` either way. A puff's spot is its top-left.
 */
export function puffStarts(
  count: number,
  widthPx: number,
  heightPx: number,
  puffHeight: number,
  speed: number,
  spread: number,
): PuffStart[] {
  const starts: PuffStart[] = [];
  for (let i = 0; i < count; i++) {
    const down = (i * 0.618034) % 1;
    const step = count > 1 ? (i % 3) - 1 : 0;
    starts.push({
      x: Math.round(((i + 0.5) * widthPx) / count),
      y: Math.round(down * (heightPx + puffHeight) - puffHeight / 2),
      speed: speed + step * spread,
    });
  }
  return starts;
}

/** A puff's left edge `ms` after the map loaded: wraps from past the east edge to the west. */
export function puffX(start: PuffStart, ms: number, widthPx: number, puffWidth: number): number {
  const span = widthPx + puffWidth;
  const travelled = start.x + puffWidth + (start.speed * ms) / 1000;
  return Math.round((((travelled % span) + span) % span) - puffWidth);
}
