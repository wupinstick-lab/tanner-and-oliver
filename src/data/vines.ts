/** Vine walls (docs/plans/dungeon-1.md 2.1): one tile each, cut by one sword hit. */
export const VINE_TEXTURE = 'vine';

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
