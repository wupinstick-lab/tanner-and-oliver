/**
 * The game's one font, Jersey 15 (public/assets/fonts). It is a pixel font whose pixels are
 * drawn half as big as the game's, on their own layer over the game canvas
 * (src/ui/TextLayer.ts). All sizes here are in game pixels unless they say otherwise.
 */
export const FONT_FAMILY = 'Jersey15';
export const FONT_FILE = 'assets/fonts/jersey-15.ttf';

/** Game pixels per font pixel. */
export const FONT_PIXEL = 0.5;
/** At this size one font pixel is exactly one pixel (the font is drawn on a 27-unit grid). */
const FONT_NATIVE_SIZE = 27;
export const FONT_SIZE = FONT_NATIVE_SIZE * FONT_PIXEL;

/** A line of text: from its top to the baseline, and to the bottom of letters like "p". */
export const TEXT_ASCENT = 9;
export const TEXT_HEIGHT = 11;
/** Capital letters, rounded up: what to centre words on a plate by. */
export const TEXT_CAP_HEIGHT = 8;

/** How wide each letter is (with the space after it), in font pixels, read from the font. */
const LETTERS_BY_WIDTH: Record<number, string> = {
  4: '`',
  5: "!',.:;Iil’‘",
  6: ' j',
  7: '()1',
  8: '[]{}',
  9: '"f|“”',
  10: '*/FL\\krt',
  11: '-0457?EJKTz',
  12: '23689<=>ABCDGHOPQRUVXZ_abcdeghnopqsuvxy–é',
  13: '+NSY^',
  14: '$~',
  15: '…',
  17: '#%&MWmw—',
  18: '@',
};

export const LETTER_WIDTHS: ReadonlyMap<string, number> = new Map(
  Object.entries(LETTERS_BY_WIDTH).flatMap(([width, letters]) =>
    Array.from(letters, (letter): [string, number] => [letter, Number(width)]),
  ),
);
/** For a letter missing from the table: as wide as the widest, so boxes are never too small. */
export const UNKNOWN_LETTER_WIDTH = Math.max(...LETTER_WIDTHS.values());
