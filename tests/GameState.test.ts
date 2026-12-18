import { describe, expect, it } from 'vitest';
import {
  addHeartContainer,
  addItem,
  createNewGameState,
  hasFlag,
  listedItems,
  missingItems,
  setFlag,
  swapBoy,
} from '../src/core/GameState';
import { FLAGS, isFlagName } from '../src/data/flags';
import { ITEMS } from '../src/data/items';
import { HP_PER_HEART } from '../src/data/constants';

describe('GameState', () => {
  it('gives one more heart, all filled, for a heart container', () => {
    const state = createNewGameState();
    const before = state.maxHp;
    state.hp = 1;
    addHeartContainer(state);
    expect(state.maxHp).toBe(before + HP_PER_HEART);
    expect(state.hp).toBe(state.maxHp);
  });

  it('sets and reads flags', () => {
    const state = createNewGameState();
    expect(hasFlag(state, 'prologue_done')).toBe(false);
    setFlag(state, 'prologue_done');
    expect(hasFlag(state, 'prologue_done')).toBe(true);
  });

  it('lists only the items the team does not own yet', () => {
    const state = createNewGameState();
    addItem(state, 'sword');
    expect(missingItems(state, ['sword', 'shield'])).toEqual(['shield']);
    addItem(state, 'shield');
    expect(missingItems(state, ['sword', 'shield'])).toEqual([]);
  });

  it('adding an item sets its flag, and only adds it once', () => {
    const state = createNewGameState();
    expect(addItem(state, 'lantern')).toBe(true);
    expect(addItem(state, 'lantern')).toBe(false);
    expect(state.inventory).toEqual(['lantern']);
    expect(hasFlag(state, 'has_lantern')).toBe(true);
  });

  it('swaps between the two boys', () => {
    const state = createNewGameState();
    expect(state.activeBoy).toBe('tanner');
    expect(swapBoy(state)).toBe('oliver');
    expect(swapBoy(state)).toBe('tanner');
  });
});

describe('data', () => {
  it('every item points at a known flag', () => {
    for (const item of Object.values(ITEMS)) expect(FLAGS).toContain(item.flag);
  });

  it('isFlagName recognises flags', () => {
    expect(isFlagName('has_sword')).toBe(true);
    expect(isFlagName('has_jetpack')).toBe(false);
  });
});

describe('listedItems', () => {
  it('lists a key until its lock is open, but keeps owning it', () => {
    const state = createNewGameState();
    addItem(state, 'shrine_key');
    addItem(state, 'sword');
    expect(listedItems(state)).toEqual(['shrine_key', 'sword']);
    setFlag(state, 'shrine_unlocked');
    expect(listedItems(state)).toEqual(['sword']);
    expect(state.inventory).toContain('shrine_key');
    expect(hasFlag(state, 'has_shrine_key')).toBe(true);
  });

  it('hides the Croak Key once the big door is open', () => {
    const state = createNewGameState();
    addItem(state, 'croak_key');
    setFlag(state, 'door_thornroot_snappers_north');
    expect(listedItems(state)).toEqual([]);
  });

  it('hides a used key in an old save with no migration', () => {
    const state = createNewGameState();
    state.inventory = ['sword', 'shield', 'shrine_key', 'boomerang', 'croak_key'];
    state.flags = { shrine_unlocked: true, door_thornroot_snappers_north: true };
    expect(listedItems(state)).toEqual(['sword', 'shield', 'boomerang']);
  });
});
