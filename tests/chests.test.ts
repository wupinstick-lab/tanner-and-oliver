import { describe, expect, it } from 'vitest';
import { createNewGameState, hasFlag } from '../src/core/GameState';
import {
  isChestOpen,
  openChest,
  treasureIcon,
  treasureMessage,
  type ChestState,
} from '../src/systems/chests';

const keyChest: ChestState = {
  flag: 'chest_test_room_key',
  contents: { kind: 'item', item: 'shrine_key' },
};
const coinChest: ChestState = {
  flag: 'chest_test_room_coins',
  contents: { kind: 'coins', amount: 10 },
};

describe('openChest', () => {
  it('sets the chest flag and gives the item with its own flag', () => {
    const state = createNewGameState();
    expect(isChestOpen(state, keyChest)).toBe(false);
    expect(openChest(state, keyChest, undefined)).toBe(true);
    expect(isChestOpen(state, keyChest)).toBe(true);
    expect(state.inventory).toEqual(['shrine_key']);
    expect(hasFlag(state, 'has_shrine_key')).toBe(true);
  });

  it('adds coins', () => {
    const state = createNewGameState();
    state.coins = 3;
    openChest(state, coinChest, undefined);
    expect(state.coins).toBe(13);
  });

  it('gives nothing the second time', () => {
    const state = createNewGameState();
    openChest(state, coinChest, undefined);
    expect(openChest(state, coinChest, undefined)).toBe(false);
    expect(state.coins).toBe(10);
  });
});

describe('treasure message and icon', () => {
  it('names the item or counts the coins', () => {
    expect(treasureMessage(keyChest.contents)).toBe('You got the Shrine Key!');
    expect(treasureMessage(coinChest.contents)).toBe('You found 10 coins!');
    expect(treasureMessage({ kind: 'coins', amount: 1 })).toBe('You found 1 coin!');
  });

  it("shows the item's picture, or a coin", () => {
    expect(treasureIcon(keyChest.contents)).toBe('item-shrine-key');
    expect(treasureIcon(coinChest.contents)).toBe('coin');
    expect(treasureIcon({ kind: 'item', item: 'boomerang' })).toBe('item-boomerang');
    expect(treasureIcon({ kind: 'item', item: 'bombs' })).toBe('item-bombs');
  });
});
