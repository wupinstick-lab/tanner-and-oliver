import type { DialogueId } from './dialogue';
import type { FlagName } from './flags';

/**
 * Quest 2's fireflies (docs/STORY.md, docs/plans/quest-2.md). Placed in Tiled as `firefly`
 * objects with a `kind` and a `flag`: a `fast` one is a rectangle (the area it roams), a
 * `rock` one a point on a liftable rock, a `high` one the point it hovers over.
 */
export const FIREFLY_KINDS = ['fast', 'rock', 'high'] as const;
export type FireflyKind = (typeof FIREFLY_KINDS)[number];

/** One-row sheet (8x8 frames): a glowing dot that pulses. Painted by `assets-source/objects/firefly/paint.py`. */
export const FIREFLY_SHEET = 'firefly';
export const FIREFLY_FPS = 6;
/** How many Pip asks for. */
export const FIREFLY_GOAL = 5;

/** They can't be caught until Pip has given the boys a jar. */
export const FIREFLY_JAR_FLAG: FlagName = 'quest2_started';
/** Set with the last one, so Pip knows. */
export const FIREFLIES_ALL_FLAG: FlagName = 'fireflies_all_caught';
/** The count shows on the HUD from the jar until the lantern is lit. */
export const FIREFLY_COUNT_UNTIL: FlagName = 'has_lantern';

/** How high each kind flies over its ground spot (px). A high one is out of a boy's reach. */
export const FIREFLY_HEIGHT: Record<FireflyKind, number> = { fast: 8, rock: 8, high: 26 };
/** They bob up and down this much (px) over this long. */
export const FIREFLY_BOB = { px: 2, ms: 1400 } as const;

/** The box (around its ground spot) a boy has to touch, or a dashing Oliver for a fast one. */
export const FIREFLY_CATCH_BOX = { width: 12, height: 10 } as const;
/**
 * The box (around where it's drawn) the boomerang has to touch on a high one. It reaches
 * down to the ground spot, so a throw at either the firefly or the spot under it gets it.
 */
export const FIREFLY_BOOMERANG_BOX = { width: 12, margin: 6 } as const;

/**
 * A fast one: like the runaway chicken, faster than either boy walks (Oliver 100, Tanner 80)
 * and slower than Oliver's dash (320), so only a dash catches it.
 */
export const FIREFLY_FAST = {
  fleeRadius: 48,
  calmRadius: 72,
  runSpeed: 118,
  edgeMargin: 6,
  wanderSpeed: 14,
  wanderMs: { min: 600, max: 1400 },
} as const;

/** A rock one rises out from under its rock this fast once the rock is lifted. */
export const FIREFLY_RISE_MS = 500;
/** A rock and its firefly belong together when they're this close (px). */
export const FIREFLY_UNDER_ROCK_PX = 4;

/** Yellow sparkles when one goes in the jar. */
export const FIREFLY_CATCH_TINTS = [0xf8f08a, 0xfffce8] as const;

/** What the boys say after the first one, and after the last. */
export const FIREFLY_FIRST_DIALOGUE: DialogueId = 'firefly_first';
export const FIREFLY_ALL_DIALOGUE: DialogueId = 'fireflies_all';
