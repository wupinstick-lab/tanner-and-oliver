import { describe, expect, it } from 'vitest';
import {
  DialogueRunner,
  finishConversation,
  resolveDialogue,
  resolveLine,
  wrapText,
} from '../src/systems/dialogue';
import { createNewGameState, hasFlag } from '../src/core/GameState';
import { DIALOGUE_VARIANTS, type Conversation } from '../src/data/dialogue';

// 1000 letters a second = 1 letter per millisecond, so the numbers stay exact.
// Every letter counts as 1 wide, so row widths are letter counts.
const letters = (text: string): number => text.length;
const options = { charsPerSecond: 1000, maxWidth: 12, measure: letters };

const convo: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: 'Hello there boys' },
    { byBoy: { tanner: 'Snacks?', oliver: 'Race you!' } },
  ],
  setsFlag: 'prologue_done',
};

describe('wrapText', () => {
  it('wraps on spaces without going over the row width', () => {
    expect(wrapText('the quick brown fox jumps', 10, letters)).toEqual([
      'the quick',
      'brown fox',
      'jumps',
    ]);
  });

  it('keeps a word that exactly fills a row', () => {
    expect(wrapText('abcde fghij', 5, letters)).toEqual(['abcde', 'fghij']);
  });

  it('splits a word longer than a row', () => {
    expect(wrapText('hi abcdefgh', 5, letters)).toEqual(['hi', 'abcde', 'fgh']);
  });

  it('ignores extra spaces', () => {
    expect(wrapText('  a   b  ', 5, letters)).toEqual(['a b']);
  });
});

describe('resolveLine', () => {
  it('keeps a normal speaker', () => {
    expect(resolveLine({ speaker: 'oliver', text: 'Hi' }, 'tanner')).toEqual({
      speaker: 'oliver',
      text: 'Hi',
    });
  });

  it("picks the leading boy's own reply", () => {
    const line = { byBoy: { tanner: 'Snacks?', oliver: 'Race you!' } };
    expect(resolveLine(line, 'tanner')).toEqual({ speaker: 'tanner', text: 'Snacks?' });
    expect(resolveLine(line, 'oliver')).toEqual({ speaker: 'oliver', text: 'Race you!' });
  });
});

describe('DialogueRunner', () => {
  it('types letters over time, frame-rate independent', () => {
    const run = new DialogueRunner(convo, 'tanner', options);
    expect(run.visibleRows).toEqual([]);
    run.update(3);
    expect(run.visibleRows).toEqual(['Hel']);
    for (let i = 0; i < 8; i++) run.update(1);
    expect(run.visibleRows).toEqual(['Hello there']);
    run.update(1);
    expect(run.visibleRows).toEqual(['Hello there', 'b']);
  });

  it('shows the whole line on the first press, then moves on', () => {
    const run = new DialogueRunner(convo, 'tanner', options);
    run.update(1);
    expect(run.advance()).toBe('revealed');
    expect(run.lineComplete).toBe(true);
    expect(run.visibleRows).toEqual(['Hello there', 'boys']);
    expect(run.hasMoreLines).toBe(true);
    expect(run.advance()).toBe('next');
    expect(run.line.speaker).toBe('tanner');
    expect(run.visibleRows).toEqual([]);
  });

  it('finishes after the last line and stops typing', () => {
    const run = new DialogueRunner(convo, 'oliver', options);
    run.advance();
    run.advance();
    expect(run.line).toEqual({ speaker: 'oliver', rows: ['Race you!'] });
    expect(run.hasMoreLines).toBe(false);
    run.update(10_000);
    expect(run.advance()).toBe('finished');
    expect(run.finished).toBe(true);
  });

  it('rejects an empty conversation', () => {
    expect(() => new DialogueRunner({ lines: [] }, 'tanner', options)).toThrow();
  });
});

describe('finishConversation', () => {
  it('sets the conversation flag', () => {
    const state = createNewGameState();
    finishConversation(state, convo);
    expect(hasFlag(state, 'prologue_done')).toBe(true);
  });

  it('changes nothing when there is no flag', () => {
    const state = createNewGameState();
    finishConversation(state, { lines: convo.lines });
    expect(state.flags).toEqual({});
  });

  it('hands over its item once, and says so only the first time', () => {
    const state = createNewGameState();
    const gift = { lines: convo.lines, givesItem: 'lantern' as const };
    expect(finishConversation(state, gift)).toBe('lantern');
    expect(hasFlag(state, 'has_lantern')).toBe(true);
    expect(finishConversation(state, gift)).toBeUndefined();
    expect(state.inventory).toEqual(['lantern']);
  });
});

describe('resolveDialogue', () => {
  const variants = {
    grandpa: [
      { when: 'has_sword' as const, use: 'grandpa_after_gear' as const },
      { when: 'quest1_started' as const, use: 'grandpa_waiting' as const },
    ],
  };

  it('uses the first variant whose flag is set', () => {
    const has =
      (...flags: string[]) =>
      (flag: string) =>
        flags.includes(flag);
    expect(resolveDialogue('grandpa', variants, has())).toBe('grandpa');
    expect(resolveDialogue('grandpa', variants, has('quest1_started'))).toBe('grandpa_waiting');
    expect(resolveDialogue('grandpa', variants, has('quest1_started', 'has_sword'))).toBe(
      'grandpa_after_gear',
    );
  });

  it('has Grandpa send the boys on to Quest 2 once Thornroot Hollow is cleared', () => {
    const has = (flag: string) => ['quest1_started', 'has_sword', 'd1_cleared'].includes(flag);
    expect(resolveDialogue('grandpa', DIALOGUE_VARIANTS, has)).toBe('grandpa_after_d1');
  });

  it('leaves conversations without variants alone', () => {
    expect(resolveDialogue('farmer', variants, () => true)).toBe('farmer');
  });
});
