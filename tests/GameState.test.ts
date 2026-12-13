import { describe, expect, it } from 'vitest';
import {
  addHeartContainer,
  addItem,
  createNewGameState,
  hasFlag,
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
