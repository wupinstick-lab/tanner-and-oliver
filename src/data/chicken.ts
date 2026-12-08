import type { DialogueId } from './dialogue';
import type { ItemId } from './items';

/**
 * The farmer's runaway chicken (docs/STORY.md Quest 1). It swallowed the Shrine Key and
 * runs from anyone who comes near: faster than either boy walks, slower than Oliver's dash,
 * so only a dash catches it. Placed in Tiled as a `chicken` rectangle: the area it roams.
 */
export const CHICKEN_SHEETS = {
  idle: 'chicken-idle',
  walk: 'chicken-walk',
  run: 'chicken-run',
  caught: 'chicken-caught',
  coughKey: 'chicken-cough-key',
} as const;

export const CHICKEN_FPS = { idle: 5, walk: 8, run: 14, caught: 6, coughKey: 6 } as const;

/** Pixel row inside the 32x32 frame where its feet touch the ground. */
export const CHICKEN_FEET_Y = 25;

/** Its solid feet and the area a dashing Oliver has to touch to catch it (px). */
export const CHICKEN_BODY = { width: 8, height: 5 } as const;
export const CHICKEN_CATCH_BOX = { width: 14, height: 12 } as const;

/** Pecking about: walks a little this fast, then stands for a while. */
export const CHICKEN_WANDER_SPEED = 18;
export const CHICKEN_WANDER_MS = { min: 500, max: 1100 } as const;
export const CHICKEN_PECK_MS = { min: 700, max: 1800 } as const;

/** It bolts when the leader comes this close (px), and keeps running until this far. */
export const CHICKEN_FLEE_RADIUS = 52;
export const CHICKEN_CALM_RADIUS = 76;
/** Oliver walks at 100 and Tanner at 80 (constants.ts); his dash goes 320. */
export const CHICKEN_RUN_SPEED = 112;
/** How close to the edge of its area (px) counts as cornered, so it dodges sideways. */
export const CHICKEN_EDGE_MARGIN = 6;

/** What it swallowed and coughs up when caught; once the team has it, the chicken is calm. */
export const CHICKEN_SWALLOWED: ItemId = 'shrine_key';
/** What the boys say once the key is out. */
export const CHICKEN_CAUGHT_DIALOGUE: DialogueId = 'chicken_caught';

/** The catch: it flaps in Oliver's arms this long, then coughs up the key. */
export const CHICKEN_CAUGHT_MS = 900;
