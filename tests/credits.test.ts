import { describe, expect, it } from 'vitest';
import licences from '../public/assets/LICENSES.md?raw';
import {
  CREDITS,
  CREDITS_FADE,
  CREDITS_LAYOUT,
  CREDITS_REST_MS,
  CREDITS_REST_Y,
} from '../src/data/credits';
import { LETTER_WIDTHS } from '../src/data/font';
import {
  climbMs,
  creditsMs,
  creditsRocket,
  layoutCredits,
  rowAlpha,
  rowY,
} from '../src/systems/credits';
import { textWidth } from '../src/systems/textWidth';

const SCREEN = 320;
const rows = layoutCredits(CREDITS);
const allWords = rows.map((r) => r.words).join('\n');

describe('who is in the credits', () => {
  /** The packs we ship something from: the table rows before "Original art". */
  const packs = licences
    .slice(0, licences.indexOf('## Original art'))
    .split(/\r?\n/)
    .filter((line) => line.startsWith('|') && !line.startsWith('|--'))
    .slice(1)
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .map(([, pack = '', author = '', , licence = '', files = '']) => ({
      pack,
      author,
      licence,
      files,
    }))
    .filter(({ files }) => !/^None yet|not used any more/.test(files));
  const owed = packs.filter(({ licence }) => /\*\*credit required\*\*/i.test(licence));

  it('reads the licence table', () => {
    expect(packs.length).toBeGreaterThanOrEqual(6);
    expect(owed.length).toBeGreaterThanOrEqual(2);
  });

  it.each(packs)('names $author for $pack', ({ author }) => {
    // "The Group (A Person)" and "Name (@account)": both parts must be there.
    const names = author
      .split(/[,()]/)
      .map((name) => name.trim())
      .filter(Boolean);
    for (const name of names) expect(allWords).toContain(name);
  });

  it('says who made the game, first of all', () => {
    expect(CREDITS[1]).toMatchObject({ heading: 'A game by', lines: ['wupinstick'] });
  });
});

describe('how the credits look', () => {
  it('fits every line on the screen, in letters the font has', () => {
    for (const { words, scale } of rows) {
      expect(textWidth(words) * scale, words).toBeLessThanOrEqual(CREDITS_LAYOUT.maxWidth);
      for (const letter of words) expect(LETTER_WIDTHS.has(letter), letter).toBe(true);
    }
  });

  it('never puts one line on top of another', () => {
    rows.slice(1).forEach((row, i) => {
      expect(row.y - rows[i]!.y).toBeGreaterThanOrEqual(11 * rows[i]!.scale);
    });
  });

  it('takes between half a minute and a minute', () => {
    expect(creditsMs(rows)).toBeGreaterThan(30_000);
    expect(creditsMs(rows)).toBeLessThan(60_000);
  });
});

describe('the climb', () => {
  const last = rows.at(-1)!;

  it('starts out of sight and brings the last words to rest in full view', () => {
    expect(rowAlpha(rowY(rows[0]!, rows, 0))).toBe(0);
    expect(rowY(last, rows, climbMs(rows))).toBeCloseTo(CREDITS_REST_Y);
    expect(rowY(last, rows, climbMs(rows) + CREDITS_REST_MS)).toBeCloseTo(CREDITS_REST_Y);
    expect(rowAlpha(CREDITS_REST_Y)).toBe(1);
  });

  it('leaves only the last words up at the end', () => {
    const showing = rows.filter((row) => rowAlpha(rowY(row, rows, creditsMs(rows))) > 0);
    expect(showing.map((r) => r.words)).toEqual(['Thank you for playing!']);
  });

  it('fades words out at both ends', () => {
    expect(rowAlpha(CREDITS_FADE.bottom[0] + 1)).toBe(0);
    expect(rowAlpha((CREDITS_FADE.bottom[0] + CREDITS_FADE.bottom[1]) / 2)).toBe(0.5);
    expect(rowAlpha(CREDITS_FADE.top[0] - 1)).toBe(0);
  });
});

describe('the fireworks behind the words', () => {
  it('burst left and right by turns, clear of the middle', () => {
    for (let n = 0; n < 40; n++) {
      const { x } = creditsRocket(n, SCREEN);
      expect(n % 2 === 0 ? x : SCREEN - x).toBeLessThan(SCREEN / 4);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(SCREEN);
    }
  });
});
