import { describe, expect, it } from 'vitest';
import { GameStateMachine } from '../src/core/GameStateMachine';

describe('GameStateMachine', () => {
  it('starts on Title and moves to Playing', () => {
    const sm = new GameStateMachine();
    expect(sm.current).toBe('Title');
    expect(sm.transition('Playing')).toBe(true);
    expect(sm.current).toBe('Playing');
  });

  it('rejects transitions that are not allowed', () => {
    const sm = new GameStateMachine('Title');
    expect(sm.transition('Dialogue')).toBe(false);
    expect(sm.current).toBe('Title');
  });

  it('only accepts gameplay input while Playing', () => {
    const sm = new GameStateMachine('Playing');
    expect(sm.acceptsGameplayInput).toBe(true);
    for (const mode of ['Dialogue', 'Transition', 'Paused'] as const) {
      const other = new GameStateMachine('Playing');
      other.transition(mode);
      expect(other.acceptsGameplayInput).toBe(false);
    }
  });

  it('notifies listeners with from/to', () => {
    const sm = new GameStateMachine('Playing');
    const seen: string[] = [];
    const off = sm.onChange((from, to) => seen.push(`${from}->${to}`));
    sm.transition('Paused');
    off();
    sm.transition('Playing');
    expect(seen).toEqual(['Playing->Paused']);
  });
});
