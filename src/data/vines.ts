/** Vine walls (docs/plans/dungeon-1.md 2.1): one tile each, cut by one sword hit. */
export const VINE_TEXTURE = 'vine';

/** The thorn bush's rustling sheet (assets-source/objects/thorn-bush/pack.py). */
export const THORN_BUSH_SHEET = 'thorn-bush';
export const THORN_BUSH_FPS = 4;

/** Crossed thorny roots filling a 32x32 doorway (assets-source/objects/door-vines/pack.py). */
export const DOOR_ROOTS_SHEET = 'door-roots';
export const DOOR_ROOTS_FPS = 4;

/**
 * How a Tiled `vine` looks (its optional `look`, `bramble` by default).
 * - `tiles`: the texture repeats on every tile, and each tile is cut on its own.
 * - `whole`: one animated sprite stands on the bottom middle of the area, and a hit on any
 *   tile cuts the lot (a bush, not a hedge).
 */
export type VineLookDef = { kind: 'tiles'; texture: string } | { kind: 'whole'; sheet: string };

export const VINE_LOOKS = {
  bramble: { kind: 'tiles', texture: VINE_TEXTURE },
  thorn_bush: { kind: 'whole', sheet: THORN_BUSH_SHEET },
  door_roots: { kind: 'whole', sheet: DOOR_ROOTS_SHEET },
} as const satisfies Record<string, VineLookDef>;

export type VineLook = keyof typeof VINE_LOOKS;
export const DEFAULT_VINE_LOOK: VineLook = 'bramble';

/** The leaf burst when one is cut (ART.md: leaves when cutting bushes). */
export const LEAF_BURST = {
  count: 10,
  speedMin: 25,
  speedMax: 70,
  lifespanMs: 500,
  /** Leaves drift down as they fly (px/s²). */
  gravity: 120,
  /** Foliage ramp greens and a thorn brown (Wood ramp). */
  tints: [0x2e5e38, 0x46874a, 0x6cb062, 0x9ed482, 0x946038],
} as const;
