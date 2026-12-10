import {
  SPORE_BURST_MS,
  SPORE_CLOUD_MS,
  SPORE_DRIFT_FRAME_MS,
  SPORE_FADE_MS,
  SPORE_RADIUS,
} from '../data/spores';
import type { Point } from './dash';

/** One spore cloud hanging in the air, puffed out at `x, y`. */
export interface SporeCloud {
  x: number;
  y: number;
  ageMs: number;
}

/** Which frame of the strip shows at this age: burst, a two-frame drift, then the fade. */
export function sporeFrame(ageMs: number): number {
  if (ageMs < SPORE_BURST_MS) return 0;
  const fadeFrom = SPORE_CLOUD_MS - SPORE_FADE_MS;
  if (ageMs >= fadeFrom) return ageMs < fadeFrom + SPORE_FADE_MS / 2 ? 3 : 4;
  return 1 + (Math.floor((ageMs - SPORE_BURST_MS) / SPORE_DRIFT_FRAME_MS) % 2);
}

/** Ages every cloud and returns the ones still hanging about. */
export function ageClouds(clouds: readonly SporeCloud[], deltaMs: number): SporeCloud[] {
  return clouds
    .map((cloud) => ({ ...cloud, ageMs: cloud.ageMs + deltaMs }))
    .filter((cloud) => cloud.ageMs < SPORE_CLOUD_MS);
}

/** True if feet at `at` stand inside any cloud (the fading wisps don't count). */
export function inSpores(clouds: readonly SporeCloud[], at: Point): boolean {
  return clouds.some(
    (c) =>
      c.ageMs < SPORE_CLOUD_MS - SPORE_FADE_MS &&
      Math.hypot(at.x - c.x, at.y - c.y) <= SPORE_RADIUS,
  );
}
