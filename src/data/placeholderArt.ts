/**
 * Placeholder textures drawn in code until real sprites exist.
 * Colors come from the palette in docs/ART.md. Delete entries as real art replaces them.
 */
export interface PlaceholderRect {
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
}

export interface PlaceholderTexture {
  key: string;
  width: number;
  height: number;
  rects: PlaceholderRect[];
}

const OUTLINE = 0x2a1e2e;

function boy(key: string, hair: number, tunic: number, pants: number): PlaceholderTexture {
  return {
    key,
    width: 16,
    height: 24,
    rects: [
      { x: 2, y: 0, w: 12, h: 24, color: OUTLINE },
      { x: 3, y: 1, w: 10, h: 4, color: hair },
      { x: 3, y: 5, w: 10, h: 6, color: 0xe8a878 },
      { x: 3, y: 11, w: 10, h: 7, color: tunic },
      { x: 3, y: 18, w: 10, h: 5, color: pants },
    ],
  };
}

const UI_CREAM = 0xe8d7b0;
const UI_NAVY = 0x1c1c2b;

/** Builds a one-color texture from rows of text, '#' = filled pixel. */
function pattern(key: string, rows: string[], color: number): PlaceholderTexture {
  const rects: PlaceholderRect[] = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '#') rects.push({ x, y, w: 1, h: 1, color });
    });
  });
  return { key, width: Math.max(...rows.map((r) => r.length)), height: rows.length, rects };
}

/** Builds a texture from rows of text, each character mapped to a color ('.' = empty). */
function pixels(key: string, rows: string[], colors: Record<string, number>): PlaceholderTexture {
  const rects: PlaceholderRect[] = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = colors[ch];
      if (color !== undefined) rects.push({ x, y, w: 1, h: 1, color });
    });
  });
  return { key, width: Math.max(...rows.map((r) => r.length)), height: rows.length, rects };
}

/** Icons for the on-screen touch buttons (src/data/touch.ts). */
const TOUCH_ICONS: PlaceholderTexture[] = [
  pattern(
    'touch-icon-attack',
    [
      '....#....',
      '...###...',
      '...###...',
      '...###...',
      '...###...',
      '.#######.',
      '....#....',
      '....#....',
      '...###...',
    ],
    UI_CREAM,
  ),
  pattern(
    'touch-icon-interact',
    ['.#######.', '#.......#', '#.#.#.#.#', '#.......#', '.#######.', '..##.....', '..#......'],
    UI_CREAM,
  ),
  pattern(
    'touch-icon-item',
    [
      '...###...',
      '..#...#..',
      '...###...',
      '.#######.',
      '#.......#',
      '#..###..#',
      '#.......#',
      '#.......#',
      '.#######.',
    ],
    UI_CREAM,
  ),
  pattern(
    'touch-icon-swap',
    ['..#......', '.########', '..#......', '.........', '......#..', '########.', '......#..'],
    UI_CREAM,
  ),
  pattern(
    'touch-icon-dash',
    ['#...#....', '.#...#...', '..#...#..', '...#...#.', '..#...#..', '.#...#...', '#...#....'],
    UI_CREAM,
  ),
  pattern('touch-icon-pause', ['##.##', '##.##', '##.##', '##.##', '##.##'], UI_CREAM),
];

export const PLACEHOLDER_TEXTURES: PlaceholderTexture[] = [
  {
    key: 'tile-grass-a',
    width: 16,
    height: 16,
    rects: [
      { x: 0, y: 0, w: 16, h: 16, color: 0x5aa845 },
      { x: 3, y: 4, w: 1, h: 2, color: 0x86c95a },
      { x: 11, y: 10, w: 1, h: 2, color: 0x86c95a },
    ],
  },
  {
    key: 'tile-grass-b',
    width: 16,
    height: 16,
    rects: [
      { x: 0, y: 0, w: 16, h: 16, color: 0x5aa845 },
      { x: 7, y: 2, w: 1, h: 2, color: 0x3f7d34 },
      { x: 2, y: 12, w: 2, h: 1, color: 0xb8e07a },
    ],
  },
  {
    key: 'tile-wall',
    width: 16,
    height: 16,
    rects: [
      { x: 0, y: 0, w: 16, h: 16, color: 0x5a5a72 },
      { x: 0, y: 0, w: 16, h: 4, color: 0x8282a0 },
      { x: 0, y: 12, w: 16, h: 4, color: 0x3a3a4f },
    ],
  },
  boy('boy-tanner', 0xa8784a, 0x3f7fd1, 0x6e4428),
  boy('boy-oliver', 0x3a2418, 0xc0453f, 0x5a5a72),
  {
    key: 'shadow',
    width: 12,
    height: 4,
    rects: [
      { x: 2, y: 0, w: 8, h: 4, color: 0x1f3d2a },
      { x: 0, y: 1, w: 12, h: 2, color: 0x1f3d2a },
    ],
  },
  {
    key: 'heart-full',
    width: 8,
    height: 8,
    rects: [
      { x: 0, y: 1, w: 8, h: 4, color: 0xc0453f },
      { x: 1, y: 5, w: 6, h: 1, color: 0xc0453f },
      { x: 2, y: 6, w: 4, h: 1, color: 0xc0453f },
      { x: 1, y: 1, w: 2, h: 1, color: 0xe0705a },
    ],
  },
  {
    key: 'heart-half',
    width: 8,
    height: 8,
    rects: [
      { x: 0, y: 1, w: 8, h: 4, color: 0x5c1f24 },
      { x: 1, y: 5, w: 6, h: 1, color: 0x5c1f24 },
      { x: 2, y: 6, w: 4, h: 1, color: 0x5c1f24 },
      { x: 0, y: 1, w: 4, h: 4, color: 0xc0453f },
      { x: 1, y: 5, w: 3, h: 1, color: 0xc0453f },
      { x: 2, y: 6, w: 2, h: 1, color: 0xc0453f },
    ],
  },
  {
    key: 'heart-empty',
    width: 8,
    height: 8,
    rects: [
      { x: 0, y: 1, w: 8, h: 4, color: 0x5c1f24 },
      { x: 1, y: 5, w: 6, h: 1, color: 0x5c1f24 },
      { x: 2, y: 6, w: 4, h: 1, color: 0x5c1f24 },
    ],
  },
  // White so the poof can tint each sparkle (see POOF.tints in src/data/combat.ts).
  pattern('sparkle', ['.#.', '###', '.#.'], 0xffffff),
  // "!" bubble over an NPC a boy can talk to, and the dialogue box's "more" arrow.
  pixels(
    'talk-bubble',
    [
      '.ooooooo.',
      'occc#ccco',
      'occc#ccco',
      'occc#ccco',
      'occccccco',
      'occc#ccco',
      '.ooocooo.',
      '...oco...',
      '....o....',
    ],
    { o: OUTLINE, c: UI_CREAM, '#': UI_NAVY },
  ),
  pattern('dialogue-arrow', ['#####', '.###.', '..#..'], UI_CREAM),
  // Coins from a chest, held up over the boy's head (Gold ramp in docs/ART.md).
  pixels(
    'coin',
    [
      '..oooo..',
      '.ohhyyo.',
      'ohyyyddo',
      'ohyddydo',
      'oyyddyso',
      'oydyydso',
      '.oddsso.',
      '..oooo..',
    ],
    { o: OUTLINE, h: 0xfff0a0, y: 0xf0c850, d: 0xd89a32, s: 0xa8642a },
  ),
  // Push puzzle (Stone, Wood and Gold ramps in docs/ART.md).
  {
    key: 'block',
    width: 16,
    height: 16,
    rects: [
      { x: 0, y: 0, w: 16, h: 16, color: OUTLINE },
      { x: 1, y: 1, w: 14, h: 9, color: 0x8282a0 },
      { x: 1, y: 1, w: 14, h: 1, color: 0xb0b0c8 },
      { x: 1, y: 1, w: 1, h: 9, color: 0xb0b0c8 },
      { x: 1, y: 10, w: 14, h: 5, color: 0x5a5a72 },
      { x: 1, y: 14, w: 14, h: 1, color: 0x3a3a4f },
    ],
  },
  {
    key: 'switch-up',
    width: 16,
    height: 16,
    rects: [
      { x: 1, y: 1, w: 14, h: 14, color: 0x3a3a4f },
      { x: 3, y: 3, w: 10, h: 10, color: 0xd89a32 },
      { x: 3, y: 3, w: 10, h: 2, color: 0xf0c850 },
    ],
  },
  {
    key: 'switch-down',
    width: 16,
    height: 16,
    rects: [
      { x: 1, y: 1, w: 14, h: 14, color: 0x3a3a4f },
      { x: 3, y: 3, w: 10, h: 10, color: 0x6a3c2a },
    ],
  },
  {
    key: 'gate',
    width: 16,
    height: 16,
    rects: [
      { x: 2, y: 0, w: 4, h: 16, color: 0x6e4428 },
      { x: 10, y: 0, w: 4, h: 16, color: 0x6e4428 },
      { x: 2, y: 0, w: 1, h: 16, color: 0xb8804e },
      { x: 10, y: 0, w: 1, h: 16, color: 0xb8804e },
      { x: 0, y: 6, w: 16, h: 3, color: 0x4a2c1a },
    ],
  },
  ...TOUCH_ICONS,
];
