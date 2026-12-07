import type { BoyId } from '../core/GameState';

/** docs/STORY.md: only Oliver is fast enough to dash. */
export const DASH_BOY: BoyId = 'oliver';
/** Speed (px/s) and length of a dash: about 64 px, enough to clear a 2-tile gap. */
export const DASH_SPEED = 320;
export const DASH_MS = 200;
export const DASH_COOLDOWN_MS = 400;
/** 3 frames over one dash. */
export const DASH_FPS = 15;
/** A puff of dust is kicked up this often while dashing (ART.md particles). */
export const DASH_DUST_EVERY_MS = 50;
export const DASH_DUST = {
  count: 4,
  speedMin: 8,
  speedMax: 24,
  lifespanMs: 260,
  /** The light end of the path/dirt ramp in docs/ART.md. */
  tints: [0xf2dcae, 0xe0c08a],
} as const;
/** Placeholder pit colours until there are gap tiles (docs/ART.md palette). */
export const GAP_COLORS = { pit: 0x2a1e2e, wall: 0x4a2c1a, lip: 0x9a6f45 } as const;
/** How much of the pit's side shows under its far edge (px). */
export const GAP_WALL_HEIGHT = 5;
