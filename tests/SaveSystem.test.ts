import { describe, expect, it, vi } from 'vitest';
import { SaveSystem, parseSave, type StorageLike } from '../src/core/SaveSystem';
import { addItem, createNewGameState, hasFlag } from '../src/core/GameState';
import { openChest } from '../src/systems/chests';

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

  it('keeps an opened chest open and its treasure owned after reloading', () => {
    const storage = memoryStorage();
    const state = createNewGameState();
    openChest(
      state,
      {
        flag: 'chest_test_room_key',
        contents: { kind: 'item', item: 'shrine_key' },
      },
      undefined,
    );
    new SaveSystem(storage).save(state);

    // A new SaveSystem on the same storage is what a page reload does.
    const loaded = new SaveSystem(storage).load()!;
    expect(hasFlag(loaded, 'chest_test_room_key')).toBe(true);
    expect(loaded.inventory).toContain('shrine_key');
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

  it('drops items and flags this build does not know', () => {
    const raw = JSON.stringify({
      version: 2,
      state: {
        inventory: ['sword', 'laser', 7],
        flags: { has_sword: true, old_flag: true, has_shield: 'yes' },
      },
    });
    const state = parseSave(raw);
    expect(state?.inventory).toEqual(['sword', 'shrine_key']);
    expect(state?.flags).toMatchObject({ has_sword: true, prologue_done: true });
    expect(state?.flags).not.toHaveProperty('old_flag');
    expect(state?.flags).not.toHaveProperty('has_shield');
  });

  it('starts empty when inventory or flags are the wrong shape', () => {
    const raw = JSON.stringify({ version: 3, state: { inventory: 'sword', flags: [] } });
    expect(parseSave(raw)?.inventory).toEqual([]);
    expect(parseSave(raw)?.flags).toEqual({});
  });

  it('gives a version 1 save that has the sword the shield too', () => {
    const raw = JSON.stringify({
      version: 1,
      state: { inventory: ['sword'], flags: { has_sword: true } },
    });
    const state = parseSave(raw);
    expect(state?.inventory).toEqual(['sword', 'shield', 'shrine_key']);
    expect(state?.flags).toMatchObject({ has_sword: true, has_shield: true, prologue_done: true });
  });

  it('marks the Prologue done for saves made before it existed', () => {
    const raw = JSON.stringify({ version: 2, state: { flags: { has_lantern: true } } });
    expect(parseSave(raw)?.flags).toEqual({ has_lantern: true, prologue_done: true });
    expect(parseSave(JSON.stringify({ version: 2, state: {} }))?.flags).toEqual({
      prologue_done: true,
    });
  });

  it('leaves the Prologue to version 3 saves', () => {
    const raw = JSON.stringify({ version: 3, state: { flags: {} } });
    expect(parseSave(raw)?.flags).toEqual({});
  });

  it('leaves version 1 saves without the sword, or with both, as they were', () => {
    const none = parseSave(JSON.stringify({ version: 1, state: { inventory: [] } }));
    expect(none?.inventory).toEqual([]);
    const both = { inventory: ['sword', 'shield'], flags: { has_sword: true, has_shield: true } };
    expect(parseSave(JSON.stringify({ version: 1, state: both }))?.inventory).toEqual([
      'sword',
      'shield',
      'shrine_key',
    ]);
  });

  it('moves version 3 saves out of the test rooms into the village', () => {
    const raw = JSON.stringify({
      version: 3,
      state: { room: 'test-room-east', position: { x: 40, y: 50 } },
    });
    const state = parseSave(raw);
    expect(state?.room).toBe('pinebrook-village');
    expect(state?.position).toEqual({ x: -1, y: -1 });
    const yard = parseSave(JSON.stringify({ version: 3, state: { room: 'treehouse-yard' } }));
    expect(yard?.room).toBe('treehouse-yard');
  });

  it('marks Quest 1 done for version 3 saves that have the sword', () => {
    const raw = JSON.stringify({
      version: 3,
      state: { inventory: ['sword', 'shield'], flags: { has_sword: true, has_shield: true } },
    });
    const state = parseSave(raw);
    expect(state?.inventory).toEqual(['sword', 'shield', 'shrine_key']);
    expect(state?.flags).toMatchObject({
      has_shrine_key: true,
      quest1_started: true,
      shrine_unlocked: true,
      puzzle_heros_shrine_trial: true,
    });
    const without = parseSave(JSON.stringify({ version: 3, state: { inventory: [], flags: {} } }));
    expect(without?.flags).toEqual({});
  });

  it('wakes version 4 saves at the way in of a map that was laid out afresh', () => {
    const load = (version: number, room: string) =>
      parseSave(JSON.stringify({ version, state: { room, position: { x: 700, y: 250 } } }));
    expect(load(4, 'pinebrook-village')).toMatchObject({
      room: 'pinebrook-village',
      position: { x: -1, y: -1 },
    });
    expect(load(4, 'thornroot-hub')?.position).toEqual({ x: 700, y: 250 });
    expect(load(5, 'pinebrook-village')?.position).toEqual({ x: 700, y: 250 });
  });

  it('fills missing fields from a fresh state', () => {
    const state = parseSave(JSON.stringify({ version: 1, state: { coins: 3 } }));
    expect(state?.coins).toBe(3);
    expect(state?.hp).toBe(createNewGameState().hp);
  });

  it('keeps the boomerang on the Item button for version 5 saves that own it', () => {
    const owned = { version: 5, state: { inventory: ['sword', 'boomerang'] } };
    expect(parseSave(JSON.stringify(owned))?.equipped).toBe('boomerang');
    const none = { version: 5, state: { inventory: ['sword'] } };
    expect(parseSave(JSON.stringify(none))?.equipped).toBeNull();
  });

  it('drops an Item button pick this build does not know', () => {
    const raw = JSON.stringify({ version: 6, state: { inventory: [], equipped: 'laser' } });
    expect(parseSave(raw)?.equipped).toBeNull();
  });
});
