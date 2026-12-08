import { describe, expect, it } from 'vitest';
import { HINTS, HINT_MAX_CHARS, type HintId } from '../src/data/hints';
import { HintQueue, keyboardHintText, touchHintText } from '../src/systems/hints';

describe('HintQueue', () => {
  it('shows hints one at a time until each is done', () => {
    const queue = new HintQueue(HINTS);
    queue.show(['move', 'look'], 'tanner');
    expect(queue.current).toBe('move');
    queue.did('interact', 'tanner');
    expect(queue.current).toBe('move');
    queue.did('move', 'tanner');
    expect(queue.current).toBe('look');
    queue.did('interact', 'tanner');
    expect(queue.current).toBeNull();
  });

  it('skips a hint meant for when the other boy leads', () => {
    const queue = new HintQueue(HINTS);
    queue.show(['swap_to_tanner', 'push'], 'tanner');
    expect(queue.current).toBe('push');
    queue.show(['swap_to_tanner', 'push'], 'oliver');
    expect(queue.current).toBe('swap_to_tanner');
    // After swapping, Tanner leads, so the push hint fits.
    queue.did('swap', 'tanner');
    expect(queue.current).toBe('push');
  });

  it('replaces waiting hints and can be cleared', () => {
    const queue = new HintQueue(HINTS);
    queue.show(['move', 'look'], 'tanner');
    queue.show(['swap_to_oliver', 'dash'], 'tanner');
    expect(queue.current).toBe('swap_to_oliver');
    queue.clear();
    expect(queue.current).toBeNull();
  });
});

describe('hint data', () => {
  it.each(Object.keys(HINTS) as HintId[])('%s fits on one line for keys and touch', (id) => {
    const def = HINTS[id];
    expect(keyboardHintText(def).length).toBeLessThanOrEqual(HINT_MAX_CHARS);
    // An icon takes about two characters' room.
    expect(touchHintText(def).length + 2).toBeLessThanOrEqual(HINT_MAX_CHARS);
    expect('touchIcon' in def || 'touchLabel' in def).toBe(true);
  });
});
