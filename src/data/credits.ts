import type { CutsceneNext } from './cutscenes';
import type { FireworkId } from './fireworks';

/**
 * The credits after "The End" (docs/plans/ending.md §2.5). Everybody whose licence asks to be
 * named must be in here, with their account: public/assets/LICENSES.md, checked by
 * tests/credits.test.ts. Add them here when a new pack is used.
 */
export interface CreditSection {
  heading?: string;
  lines: readonly string[];
  /** The lines are as big as headings. */
  big?: boolean;
  /** Comes after a long gap, so nothing else is left on screen with it. */
  alone?: boolean;
}

export const CREDITS: readonly CreditSection[] = [
  { lines: ['Tanner & Oliver', 'Into the Gloom'], big: true },
  { heading: 'A game by', lines: ['wupinstick'], big: true },
  {
    heading: 'Starring',
    lines: [
      'Tanner',
      'Oliver',
      'Grandpa Bramble',
      'Pip',
      'Morty Muks',
      'and one very fast chicken',
    ],
  },
  {
    heading: 'Super Retro World',
    lines: [
      'Gif (@gif_not_jif)',
      'Noiracide (@Noiracide)',
      'Romi (@DessRomaric)',
      'gif-superretroworld.itch.io',
    ],
  },
  { heading: 'Super Retro Odyssey', lines: ['Gif (@gif_not_jif)', 'Noiracide (@Noiracide)'] },
  { heading: 'Super Retro Ranch', lines: ['Gif (@gif_not_jif)'] },
  {
    heading: 'More art',
    lines: ['Zelda-like tilesets: ArMM1998', 'Ninja Adventure: Pixel-boy and AAA'],
  },
  {
    heading: 'Lettering',
    lines: ['Jersey 15', 'Sarah Cadigan-Fried', 'The Soft Type Project Authors'],
  },
  { heading: 'Made with', lines: ['PixelLab', 'Tiled', 'Phaser'] },
  { lines: ['Thank you for playing!'], big: true, alone: true },
];

/** Where the game goes after the credits, or when they are skipped. */
export const AFTER_CREDITS: CutsceneNext = { room: 'pinebrook-village', spawn: 'grandpa-door' };

/** Spacing of the words (px). */
export const CREDITS_LAYOUT = {
  lineHeight: 13,
  bigLineHeight: 24,
  /** Between a heading and its names, and between sections. */
  headingGap: 3,
  sectionGap: 26,
  aloneGap: 50,
  maxWidth: 300,
} as const;

/** The words fade in over the hills and out at the top (y in px: gone, and fully there). */
export const CREDITS_FADE = { bottom: [134, 120], top: [2, 16] } as const;
/** The last words stop here, and stay for a while. */
export const CREDITS_REST_Y = 62;
export const CREDITS_REST_MS = 4000;
/** How fast the words climb (px/s), and how much faster while Interact (or a finger) is held. */
export const CREDITS_SPEED = 19;
export const CREDITS_HURRY = 5;
export const CREDITS_FADE_MS = 900;

/** The night behind them, painted by assets-source/objects/credits/paint.py. */
export const CREDITS_TEXTURES = {
  sky: 'credits-sky',
  hills: 'credits-hills',
  ground: 'credits-ground',
} as const;
export const CREDITS_SCENERY = {
  hillsY: 106,
  hillsHeight: 48,
  hillsSpeed: 7,
  groundY: 146,
  groundHeight: 36,
  /** As fast as the boys walk on the spot. */
  groundSpeed: 40,
} as const;

/** Tanner and Oliver walk along the road; the chicken runs past them now and then. */
export const CREDITS_WALKERS = {
  feetY: 166,
  tannerX: 172,
  oliverX: 146,
  chickenSpeed: 90,
  chickenFeetY: 163,
  chickenFirstMs: 14_000,
  chickenEveryMs: 20_000,
} as const;

/** Morty's fireworks far away behind the hills, either side of the words. */
export const CREDITS_FIREWORKS = {
  everyMs: 1500,
  ids: ['far_gold', 'far_blue', 'far_red', 'far_violet', 'far_pink', 'far_green'],
  launchY: 140,
  /** How far from the nearest edge, and how high, they burst (px). */
  edge: [22, 74],
  height: [28, 88],
} as const satisfies { ids: readonly FireworkId[] } & Record<string, unknown>;
