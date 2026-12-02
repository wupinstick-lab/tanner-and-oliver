import { describe, expect, it, vi } from 'vitest';
import { SaveSystem, parseSave, type StorageLike } from '../src/core/SaveSystem';
import { addItem, createNewGameState } from '../src/core/GameState';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function throwingStorage(): StorageLike {
  const fail = () => {
    throw new Error('storage disabled');
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

describe('SaveSystem', () => {
  it('round-trips the game state', () => {
    const saves = new SaveSystem(memoryStorage());
    const state = createNewGameState();
    state.coins = 42;
    addItem(state, 'sword');

    expect(saves.save(state)).toBe(true);
    expect(saves.load()).toEqual(state);
  });

  it('returns null when there is no save', () => {
    expect(new SaveSystem(memoryStorage()).load()).toBeNull();
  });

  it('clear() removes the save', () => {
    const saves = new SaveSystem(memoryStorage());
    saves.save(createNewGameState());
    saves.clear();
    expect(saves.hasSave()).toBe(false);
  });

  it('never throws when storage fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const saves = new SaveSystem(throwingStorage());
    expect(saves.save(createNewGameState())).toBe(false);
    expect(saves.load()).toBeNull();
    expect(() => saves.clear()).not.toThrow();
    warn.mockRestore();
  });

  it('works with no storage at all', () => {
    const saves = new SaveSystem(null);
    expect(saves.save(createNewGameState())).toBe(false);
    expect(saves.load()).toBeNull();
  });
});

describe('parseSave', () => {
  it('rejects corrupt or malformed data', () => {
    expect(parseSave('not json')).toBeNull();
    expect(parseSave('[]')).toBeNull();
    expect(parseSave('{"state":{}}')).toBeNull();
  });

  it('rejects saves from a newer version', () => {
    expect(parseSave(JSON.stringify({ version: 999, state: {} }))).toBeNull();
  });

  it('runs migrations in order up to the current version', () => {
    const migrations = {
      1: (s: Record<string, unknown>) => ({ ...s, coins: 10 }),
      2: (s: Record<string, unknown>) => ({ ...s, coins: (s.coins as number) + 5 }),
    };
    const raw = JSON.stringify({ version: 1, state: {} });
    expect(parseSave(raw, migrations, 3)?.coins).toBe(15);
  });

  it('rejects a save when a migration step is missing', () => {
    const raw = JSON.stringify({ version: 1, state: {} });
    expect(parseSave(raw, {}, 2)).toBeNull();
  });

  it('fills missing fields from a fresh state', () => {
    const state = parseSave(JSON.stringify({ version: 1, state: { coins: 3 } }));
    expect(state?.coins).toBe(3);
    expect(state?.hp).toBe(createNewGameState().hp);
  });
});
