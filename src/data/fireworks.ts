/**
 * Morty's fireworks (docs/plans/ending.md §2.4): bursts of crisp pixels in docs/ART.md colours,
 * drawn in code. The sums are in src/systems/fireworks.ts. They light up the ground but never
 * flash the whole screen, which some players can't watch.
 */

/** What a burst looks like as it goes: brand new, bright, cooling and nearly out. */
export type FireworkColors = readonly [number, number, number, number];

interface FireworkBase {
  /** How long the burst lasts (ms). */
  ms: number;
  /** How far its sparks have sunk by the end (px). */
  fall: number;
  /** The colour it throws on the ground. */
  light: number;
  /** Lights up the ground only if it's a proper burst. */
  lit: boolean;
  /** Seen from far away: every spark, and its rocket, is a single pixel. */
  far?: boolean;
}

/** Sparks flying out from the middle: filling a ball, or on a ring. */
export interface FireworkBurst extends FireworkBase {
  shape: 'ball' | 'ring';
  sparks: number;
  radius: number;
  colors: FireworkColors;
  /** Sparks leave this many fading pixels behind them. */
  trail: number;
}

/** Sparks that fly out to make a picture, hang there, and sink. */
export interface FireworkPicture extends FireworkBase {
  shape: 'picture';
  /** One letter a spark, looked up in `palette`; `.` is nothing. */
  rows: readonly string[];
  palette: Readonly<Record<string, FireworkColors>>;
  /** Space between sparks (px). */
  spacing: number;
}

export type FireworkDef = FireworkBurst | FireworkPicture;

const WHITE = 0xfff0a0;
const GOLD: FireworkColors = [WHITE, 0xf0c850, 0xd89a32, 0xa8642a];
const RED: FireworkColors = [WHITE, 0xf0a070, 0xe06a3a, 0xa83a2a];
const BLUE: FireworkColors = [0xeef0ff, 0x7cc0f0, 0x4a90d9, 0x2f64b0];
const PINK: FireworkColors = [0xeef0ff, 0xf8c8dc, 0xf090b8, 0x8e3a5e];
const GREEN: FireworkColors = [WHITE, 0xb8e07a, 0x86c95a, 0x3f7d34];
const VIOLET: FireworkColors = [0xeef0ff, 0xa070e0, 0x8a6ac0, 0x5a3e8a];

/** The same burst a long way off, behind the credits. */
function farBurst(
  shape: FireworkBurst['shape'],
  colors: FireworkColors,
  radius: number,
): FireworkBurst {
  const sparks = shape === 'ring' ? 18 : 40;
  return {
    shape,
    sparks,
    radius,
    colors,
    trail: 1,
    ms: 2200,
    fall: 8,
    light: colors[2],
    lit: false,
    far: true,
  };
}

export const FIREWORKS_SHOW = {
  /** The first one: a puff of grey smoke. */
  fizzle: {
    shape: 'ball',
    sparks: 9,
    radius: 7,
    colors: [0xdcdcec, 0xb0b0c8, 0x8282a0, 0x8282a0],
    trail: 0,
    ms: 1100,
    fall: 16,
    light: 0xb0b0c8,
    lit: false,
  },
  gold: {
    shape: 'ball',
    sparks: 130,
    radius: 80,
    colors: GOLD,
    trail: 3,
    ms: 3000,
    fall: 34,
    light: 0xf0c850,
    lit: true,
  },
  red: {
    shape: 'ball',
    sparks: 84,
    radius: 54,
    colors: RED,
    trail: 2,
    ms: 2200,
    fall: 20,
    light: 0xe06a3a,
    lit: true,
  },
  green: {
    shape: 'ball',
    sparks: 84,
    radius: 54,
    colors: GREEN,
    trail: 2,
    ms: 2200,
    fall: 20,
    light: 0x86c95a,
    lit: true,
  },
  blue: {
    shape: 'ring',
    sparks: 36,
    radius: 52,
    colors: BLUE,
    trail: 4,
    ms: 2100,
    fall: 10,
    light: 0x7cc0f0,
    lit: true,
  },
  pink: {
    shape: 'ring',
    sparks: 30,
    radius: 44,
    colors: PINK,
    trail: 4,
    ms: 2100,
    fall: 10,
    light: 0xf090b8,
    lit: true,
  },
  violet: {
    shape: 'ball',
    sparks: 84,
    radius: 54,
    colors: VIOLET,
    trail: 2,
    ms: 2200,
    fall: 20,
    light: 0xa070e0,
    lit: true,
  },
  /** It was meant to be a dragon. */
  chicken: {
    shape: 'picture',
    rows: [
      '....RRR.........',
      '...RRRR.........',
      '....WWWW........',
      '...WW.WWW.....WW',
      'OOOWWWWWW...WWWW',
      '.OOWWWWWWW.WWWWW',
      '...RWWWWWWWWWWWW',
      '...RWWWWWWWWWWW.',
      '....WWWGGGGWWWW.',
      '....WWWWGGGWWW..',
      '.....WWWWWWWWW..',
      '......WWWWWW....',
      '.......O..O.....',
      '......OO.OO.....',
    ],
    palette: {
      W: [0xffffff, 0xf8f2e4, 0xdcdcec, 0xb0b0c8],
      G: [0xffffff, 0xb0b0c8, 0x8282a0, 0x8282a0],
      R: RED,
      O: GOLD,
    },
    spacing: 6,
    ms: 4200,
    fall: 40,
    light: 0xf8f2e4,
    lit: true,
  },
  far_gold: farBurst('ball', GOLD, 24),
  far_red: farBurst('ball', RED, 18),
  far_green: farBurst('ball', GREEN, 18),
  far_violet: farBurst('ball', VIOLET, 20),
  far_blue: farBurst('ring', BLUE, 18),
  far_pink: farBurst('ring', PINK, 15),
} as const satisfies Record<string, FireworkDef>;

export type FireworkId = keyof typeof FIREWORKS_SHOW;

/** A rocket climbs for this long before it bursts. */
export const ROCKET_MS = 900;
/** It wobbles this far either side as it climbs (px). */
export const ROCKET_WOBBLE = 2;
/** How many sparks trail under it, and how far apart in time (ms). */
export const ROCKET_TAIL = { sparks: 7, everyMs: 26 } as const;
export const ROCKET_COLORS: FireworkColors = GOLD;

/** The share of its life a burst takes to open. */
export const BURST_OPEN = 0.4;
/** When (as shares of its life) the sparks change colour, and start to twinkle out. */
export const BURST_COOLS = [0.1, 0.6, 0.82] as const;
export const BURST_TWINKLE_FROM = 0.68;
export const TWINKLE_MS = 70;
/** Time between the pixels of a spark's trail (ms). */
export const TRAIL_STEP_MS = 45;
/** How big a spark is at each stage of its colours (px). A picture's sparks stay big. */
export const SPARK_SIZES = [3, 3, 2, 1] as const;
export const ROCKET_SIZE = 3;
export const PICTURE_SPARK_SIZE = 5;
/** How much of its colour a fresh burst throws on the ground. */
export const BURST_LIGHT_ALPHA = 0.4;
