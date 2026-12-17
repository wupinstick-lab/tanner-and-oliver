import { describe, expect, it } from 'vitest';
import { UNKNOWN_LETTER_WIDTH } from '../src/data/font';
import { textWidth } from '../src/systems/textWidth';

describe('textWidth', () => {
  it('adds up the letters, two font pixels to a game pixel', () => {
    expect(textWidth('')).toBe(0);
    expect(textWidth('H')).toBe(6);
    expect(textWidth('HH')).toBe(12);
  });

  it('rounds half a pixel up', () => {
    expect(textWidth('i')).toBe(3);
    expect(textWidth('ii')).toBe(5);
  });

  it('gives a letter it does not know the widest room', () => {
    expect(textWidth('漢')).toBe(Math.ceil(UNKNOWN_LETTER_WIDTH / 2));
  });
});
