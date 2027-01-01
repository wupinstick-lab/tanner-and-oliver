import { STORM_PUFF_TEXTURES, STATUE_TEXTURES, STORM_CRYSTAL_OFF, STORM_CRYSTAL_ON } from './bolts';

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

/** A squat stone statue: `e` its eyes, `g` the gem on its chest (Stone ramp). */
const BOLT_STATUE = [
  '....oooooooo....',
  '...ohhhhhhhho...',
  '..ohmmmmmmmmdo..',
  '..ohmmmmmmmmdo..',
  '..omddmmmmddmo..',
  '..omeemmmmeemo..',
  '..omeemmmmeemo..',
  '..ommmmddmmmmo..',
  '..odmmmmmmmmdo..',
  '...odmkkkkmdo...',
  '...ohdmmmmdho...',
  '..ohhmddddmhmo..',
  '.ohmmmmmmmmmmdo.',
  '.ohmmmmggmmmmdo.',
  '.ohmmmggggmmmdo.',
  '.ohmmmmggmmmmdo.',
  '.odmmmmmmmmmmdo.',
  '.oommmmmmmmmdoo.',
  '..ohmmmmmmmmdo..',
  '..ohmmmmmmmmdo..',
  '..ohmmmmmmmmdo..',
  '..odmmmmmmmddo..',
  '.ohhhhhhhhhhhho.',
  '.ommmmmmmmmmmmo.',
  '.oddddddddddddo.',
  '.oooooooooooooo.',
];
const STATUE_STONE = { o: OUTLINE, h: 0xb4b4cc, m: 0x8282a0, d: 0x5a5a72, k: OUTLINE };

/** Three shards of crystal on a stone foot: `w`, `v`, `u` light to dark. */
const STORM_CRYSTAL = [
  '.......oo.......',
  '......owwo......',
  '......owvo......',
  '.....owwvuo.....',
  '.....owvvuo.....',
  '.oo..owvvuo..oo.',
  'owvo.owvvuo.owuo',
  'owvo.owvvuo.owuo',
  'owvuoowvvuoowvuo',
  '.owvuowvvuowvuo.',
  '.owvuowvvuowvuo.',
  '..owvowvvuovuo..',
  '..owvvwvvuvvuo..',
  '...owvvvvvuuo...',
  '...oovvvvuuoo...',
  '..ohhoooooohho..',
  '..ohmmmmmmmmdo..',
  '...odmmmmmmdo...',
  '....ohmmmmdo....',
  '....ohmmmmdo....',
  '...ohmmmmmmdo...',
  '..ohhhhhhhhhho..',
  '..oddddddddddo..',
  '..oooooooooooo..',
];
const CRYSTAL_FOOT = { o: OUTLINE, h: 0xb4b4cc, m: 0x8282a0, d: 0x5a5a72 };

/** Bolt statues and storm crystals (docs/plans/dungeon-3.md 2.2) until build step 4's art. */
const BOLT_THINGS: PlaceholderTexture[] = [
  pixels(STATUE_TEXTURES.awake, BOLT_STATUE, { ...STATUE_STONE, e: OUTLINE, g: 0x8a6ac0 }),
  pixels(STATUE_TEXTURES.warning, BOLT_STATUE, { ...STATUE_STONE, e: 0xeef0ff, g: 0xeef0ff }),
  pixels(STATUE_TEXTURES.asleep, BOLT_STATUE, { ...STATUE_STONE, e: 0x5a5a72, g: 0x5a5a72 }),
  pixels(STORM_CRYSTAL_OFF, STORM_CRYSTAL, {
    ...CRYSTAL_FOOT,
    w: 0x8a6ac0,
    v: 0x5a3e8a,
    u: 0x3c2a5a,
  }),
  pixels(STORM_CRYSTAL_ON, STORM_CRYSTAL, {
    ...CRYSTAL_FOOT,
    w: 0xeef0ff,
    v: 0xf8f08a,
    u: 0xf0c850,
  }),
];

/** A small grumpy cloud: `w`, `l`, `d` light to dark, `k` its frown and eyes. */
const STORM_PUFF = [
  '........oooooo..........',
  '......oowwwwwwoo........',
  '.....owwwwwwwwwwooo.....',
  '....owwwwwwwwwwwwwwoo...',
  '..ooowwwwwwwwwwwwwwwwo..',
  '.owwwwwwwwwwwwwwwwwwwwo.',
  'owwwwookwwwwwwkoowwwwwwo',
  'owwwwwwkkwwwwkkwwwwwwwlo',
  'owwwwwwkkwwwwkkwwwwwwllo',
  'olwwwwwwwwwwwwwwwwwwlllo',
  'ollwwwwwwkkkkwwwwwwllldo',
  '.ollwwwwkwwwwkwwwllllddo',
  '.oollllwwwwwwwwlllllddo.',
  '..ooddlllllllllllldddo..',
  '....oooddddddddddoooo...',
  '.......oooooooooo.......',
];

/** The storm puff (docs/plans/dungeon-3.md 4.1) until build step 4's art. */
const STORM_PUFFS: PlaceholderTexture[] = [
  pixels(STORM_PUFF_TEXTURES.idle, STORM_PUFF, {
    o: OUTLINE,
    k: OUTLINE,
    w: 0x8a6ac0,
    l: 0x5a3e8a,
    d: 0x3c2a5a,
  }),
  pixels(STORM_PUFF_TEXTURES.charge, STORM_PUFF, {
    o: OUTLINE,
    k: OUTLINE,
    w: 0xeef0ff,
    l: 0xa070e0,
    d: 0x8a6ac0,
  }),
  pixels(STORM_PUFF_TEXTURES.hurt, STORM_PUFF, {
    o: OUTLINE,
    k: 0xeef0ff,
    w: 0x5a3e8a,
    l: 0x5a3e8a,
    d: 0x3c2a5a,
  }),
];

/** Cloud to walk on: billows that join from tile to tile; stepped on, it comes apart. */
const CLOUD_COLORS = { w: 0xeef0ff, l: 0xdcdcec, s: 0xb0b0c8 };
const CLOUD_FLOOR: PlaceholderTexture[] = [
  pixels(
    'cloud-floor',
    [
      'wwwwwwllwwwwwwww',
      'wwwwwwwlwwwwwwww',
      'wwwwwwwlwwwwwwww',
      'lwwwwwlllwwwwwwl',
      'llwwwllwwllwwlll',
      'wlllllwwwwlllllw',
      'wwwslwwwwwwlswww',
      'wwwwlwwwwwwlwwww',
      'wwwwlwwwwwwlwwww',
      'wwwwllwwwwllwwww',
      'wwwlllllllllwwww',
      'wwllwwlsslwwllww',
      'lllwwwwllwwwwlll',
      'slwwwwwlwwwwwwls',
      'lwwwwwwlwwwwwwwl',
      'wwwwwwllwwwwwwww',
    ],
    CLOUD_COLORS,
  ),
  pixels(
    'cloud-floor-cracked',
    [
      '..wwww....wwww..',
      '.wwwwww..wwwwww.',
      '.wwwwwl..wwwwwl.',
      '.lwwwll..lwwwll.',
      '..llls....llls..',
      '.....wwwww......',
      'ww..wwwwwww..www',
      'www.wwwwwwl.wwww',
      'wwl.lwwwwll.lwww',
      'lls..lllls...lll',
      '.......ss.......',
      '..www.....wwww..',
      '.wwwww...wwwwww.',
      '.lwwwl...lwwwwl.',
      '..lls.....llls..',
      '................',
    ],
    CLOUD_COLORS,
  ),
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
  // White so the poof can tint each sparkle (see POOF.tints in src/data/combat.ts).
  pattern('sparkle', ['.#.', '###', '.#.'], 0xffffff),
  // White so the leaf burst can tint each leaf (LEAF_BURST.tints in src/data/vines.ts).
  pattern('leaf', ['##.', '.##'], 0xffffff),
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
  // A heart dropped by an enemy: outlined so it shows on grass.
  pixels(
    'drop-heart',
    [
      '.oo.oo..',
      'ohrorro.',
      'ohrrrro.',
      'orrrrdo.',
      '.orrdo..',
      '..odo...',
      '...o....',
      '........',
    ],
    { o: OUTLINE, h: 0xe0705a, r: 0xc0453f, d: 0x8a2f34 },
  ),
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
  // A wall a bomb can break: stone blocks with a crack running through (Stone ramp).
  pixels(
    'cracked-wall',
    [
      'hhhhhhhhhhhhhhhh',
      'mmmmmmmdmmmmmmmm',
      'mmmommmdmmmmmmmm',
      'mmmmommdmmmmmmmm',
      'mmmmmoddmmmmmmmm',
      'ddddddoddddddddd',
      'mmmdmmmommmdmmmm',
      'mmmdmmmmommdmmmm',
      'mmmdmmmmmoodmmmm',
      'mmmdmmmmmmmommmm',
      'ddddddddddddoddd',
      'mmmmmmmdmmmmmomm',
      'mmmmmmmdmmmmmmom',
      'mmmmmmmdmmmmmmmo',
      'mmmmmmmdmmmmmmmm',
      'dddddddddddddddd',
    ],
    { o: OUTLINE, d: 0x3a3a4f, m: 0x5a5a72, h: 0x8282a0 },
  ),
  // White so the rubble can be tinted (RUBBLE.tints in src/data/bombs.ts).
  pattern('rubble', ['##', '##'], 0xffffff),
  ...BOLT_THINGS,
  ...STORM_PUFFS,
  ...CLOUD_FLOOR,
  ...TOUCH_ICONS,
];
