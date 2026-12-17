import { FONT_PIXEL, LETTER_WIDTHS, UNKNOWN_LETTER_WIDTH } from '../data/font';

/** How wide one line of text is in game pixels, rounded up to a whole pixel. */
export function textWidth(line: string): number {
  let fontPixels = 0;
  for (const letter of line) fontPixels += LETTER_WIDTHS.get(letter) ?? UNKNOWN_LETTER_WIDTH;
  return Math.ceil(fontPixels * FONT_PIXEL);
}
