/**
 * Bombs (docs/plans/dungeon-2.md 2.2): set down with the Item button, they blink for a
 * moment and blow up, breaking cracked walls, boulders, pots and rocks and hurting whatever
 * stands too close. Tanner can lift a lit one and throw it. The pictures are code
 * placeholders (src/data/placeholderArt.ts) until the Dungeon 2 art step.
 */

/** The team's bombs are a counter, so the save needs no new field. */
export const BOMB_COUNTER = 'bombs';
/** A bigger bomb bag (later) raises this counter; until then the bag holds BOMB_START_MAX. */
export const BOMB_MAX_COUNTER = 'bomb_max';
export const BOMB_START_MAX = 10;

export const BOMB_TEXTURE = 'bomb';
/** The picture's base point is its bottom middle; the blast starts this far above it. */
export const BOMB_MIDDLE_HEIGHT = 5;
/** It's set down this far ahead of his feet (about a tile), or at his feet against a wall. */
export const BOMB_SET_DISTANCE = 12;
/** How many may be lit at once. */
export const MAX_LIT_BOMBS = 2;

/** From being set down to the bang. */
export const BOMB_FUSE_MS = 2000;
/** It blinks white, slowly at first and faster as the fuse runs out. */
export const BOMB_BLINK_SLOW_MS = 260;
export const BOMB_BLINK_FAST_MS = 50;

/** Everything whose box reaches into this circle round the bomb's middle is hit (px). */
export const BOMB_RADIUS = 20;
export const BOMB_DAMAGE = 2;
export const BOMB_KNOCKBACK_SPEED = 160;
/** Half a heart for a boy standing too close (docs/plans/dungeon-2.md Q2). */
export const BOMB_BOY_DAMAGE = 1;

export const BOMB_SHAKE_MS = 160;
export const BOMB_SHAKE_INTENSITY = 0.012;

/** The bang: a quick flash of light and a burst of sparks (ART.md: fire colours). */
export const EXPLOSION = {
  flashMs: 180,
  flashColor: 0xfff0a0,
  count: 22,
  speedMin: 40,
  speedMax: 120,
  lifespanMs: 420,
  tints: [0xe06a3a, 0xf0c850, 0xfff0a0, 0xdcdcec],
} as const;

/** One that lands over a pit or water drops in and fizzles out. */
export const BOMB_SINK_MS = 300;

/** Cracked walls and boulders a blast breaks (Tiled `cracked` and `boulder`). */
export const CRACKED_TEXTURE = 'cracked-wall';
export const BOULDER_TEXTURE = 'block-boulder';
export const BOULDER_SIZE = 16;
/** Rubble flying where one breaks (Stone ramp). */
export const RUBBLE = {
  count: 14,
  speedMin: 30,
  speedMax: 90,
  lifespanMs: 450,
  gravity: 160,
  tints: [0x3a3a4f, 0x5a5a72, 0x8282a0, 0xb0b0c8],
} as const;
