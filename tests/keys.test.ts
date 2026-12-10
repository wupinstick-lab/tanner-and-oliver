import { describe, expect, it } from 'vitest';
import { addItem, createNewGameState, hasFlag } from '../src/core/GameState';
import {
  addSmallKey,
  canOpen,
  isPickupThere,
  keysHeld,
  spendSmallKey,
  useOpener,
} from '../src/systems/keys';
import { openChest, treasureIcon, treasureMessage } from '../src/systems/chests';

const smallKey = { kind: 'small_key' } as const;

describe('small keys', () => {
  it('counts keys per dungeon, in the saved counters', () => {
    const state = createNewGameState();
    expect(keysHeld(state, 'thornroot')).toBe(0);
    addSmallKey(state, 'thornroot');
    addSmallKey(state, 'thornroot');
    expect(keysHeld(state, 'thornroot')).toBe(2);
    expect(state.counters).toEqual({ keys_thornroot: 2 });
  });

  it('spends a key, and can never go below none', () => {
    const state = createNewGameState();
    expect(spendSmallKey(state, 'thornroot')).toBe(false);
    addSmallKey(state, 'thornroot');
    expect(spendSmallKey(state, 'thornroot')).toBe(true);
    expect(keysHeld(state, 'thornroot')).toBe(0);
    expect(spendSmallKey(state, 'thornroot')).toBe(false);
  });

  it('opens a key door with a key, using it up', () => {
    const state = createNewGameState();
    expect(canOpen(state, smallKey, 'thornroot')).toBe(false);
    expect(useOpener(state, smallKey, 'thornroot')).toBe(false);
    addSmallKey(state, 'thornroot');
    expect(useOpener(state, smallKey, 'thornroot')).toBe(true);
    expect(keysHeld(state, 'thornroot')).toBe(0);
  });

  it("won't open a key door outside a dungeon", () => {
    const state = createNewGameState();
    addSmallKey(state, 'thornroot');
    expect(useOpener(state, smallKey, undefined)).toBe(false);
    expect(keysHeld(state, 'thornroot')).toBe(1);
  });

  it('opens an item door (the big door) with its item, keeping the item', () => {
    const state = createNewGameState();
    const croakKey = { kind: 'item', item: 'croak_key' } as const;
    addSmallKey(state, 'thornroot');
    expect(useOpener(state, croakKey, 'thornroot')).toBe(false);
    addItem(state, 'croak_key');
    expect(useOpener(state, croakKey, 'thornroot')).toBe(true);
    expect(state.inventory).toContain('croak_key');
    expect(keysHeld(state, 'thornroot')).toBe(1);
  });

  it("gives a chest's small key to the room's dungeon, once", () => {
    const state = createNewGameState();
    const chest = { flag: 'chest_test_keys_key', contents: smallKey } as const;
    expect(openChest(state, chest, 'thornroot')).toBe(true);
    expect(openChest(state, chest, 'thornroot')).toBe(false);
    expect(keysHeld(state, 'thornroot')).toBe(1);
    expect(hasFlag(state, 'chest_test_keys_key')).toBe(true);
    expect(treasureMessage(smallKey)).toBe('You got a Small Key!');
    expect(treasureIcon(smallKey)).toBe('item-small-key');
  });

  it('refuses a small-key chest outside a dungeon', () => {
    const state = createNewGameState();
    const chest = { flag: 'chest_test_keys_key', contents: smallKey } as const;
    expect(() => openChest(state, chest, undefined)).toThrow(/outside a dungeon/);
    expect(hasFlag(state, 'chest_test_keys_key')).toBe(false);
  });

  it('keeps a flagged pickup until its flag is set, and others until their items are owned', () => {
    const state = createNewGameState();
    expect(isPickupThere(state, [], 'pickup_test_keys_key')).toBe(true);
    state.flags.pickup_test_keys_key = true;
    expect(isPickupThere(state, [], 'pickup_test_keys_key')).toBe(false);
    expect(isPickupThere(state, ['lantern'], undefined)).toBe(true);
    addItem(state, 'lantern');
    expect(isPickupThere(state, ['lantern'], undefined)).toBe(false);
  });
});
