import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../src/data/dialogue';
import { FLAGS } from '../src/data/flags';
import { LETTER_WIDTHS } from '../src/data/font';
import { PORTRAIT_SIZE, SPEAKERS, isPortraitCrop } from '../src/data/speakers';
import { DIALOGUE_MAX_ROWS, DIALOGUE_TEXT_WIDTH } from '../src/data/dialogueBox';
import { resolveLine, wrapText } from '../src/systems/dialogue';
import { parseRoomObjects, type TiledMap } from '../src/systems/rooms';
import testRoomJson from '../public/assets/maps/test-room.tmj?raw';

const BOYS = ['tanner', 'oliver'] as const;

describe('dialogue data', () => {
  for (const [id, convo] of Object.entries(DIALOGUES)) {
    it(`${id}: every line has a known speaker and fits in the box`, () => {
      expect(convo.lines.length).toBeGreaterThan(0);
      for (const line of convo.lines) {
        for (const boy of BOYS) {
          const { speaker, text } = resolveLine(line, boy);
          expect(SPEAKERS).toHaveProperty(speaker);
          expect(text.trim().length).toBeGreaterThan(0);
          for (const letter of text) expect(LETTER_WIDTHS.has(letter), letter).toBe(true);
          const rows = wrapText(text, DIALOGUE_TEXT_WIDTH);
          expect(rows.length, `"${text}" needs ${rows.length} rows`).toBeLessThanOrEqual(
            DIALOGUE_MAX_ROWS,
          );
        }
      }
    });

    it(`${id}: sets only a real world flag`, () => {
      const flag: string | undefined = 'setsFlag' in convo ? convo.setsFlag : undefined;
      if (flag !== undefined) expect(FLAGS).toContain(flag);
    });
  }

  it('portrait crops fill the portrait at a whole-number scale', () => {
    for (const speaker of Object.values(SPEAKERS)) {
      const p = speaker.portrait;
      if (!isPortraitCrop(p)) continue;
      expect(Number.isInteger(p.scale)).toBe(true);
      expect(p.width * p.scale).toBe(PORTRAIT_SIZE);
      expect(p.height * p.scale).toBe(PORTRAIT_SIZE);
    }
  });

  it('Grandpa has something to say in the test room', () => {
    const map = JSON.parse(testRoomJson) as TiledMap;
    const grandpa = parseRoomObjects(map, 'test-room').npcs.find(
      (n) => n.character === 'grandpa-bramble',
    );
    expect(grandpa?.dialogueId).toBe('grandpa_intro');
  });

  it('Tanner and Oliver reply differently to Grandpa', () => {
    const last = DIALOGUES.grandpa_intro.lines.at(-1);
    expect(last && 'byBoy' in last).toBe(true);
    if (last && 'byBoy' in last) expect(last.byBoy.tanner).not.toBe(last.byBoy.oliver);
  });
});
