import { describe, expect, it } from 'vitest';
import { createNewGameState } from '../src/core/GameState';
import { ENEMIES } from '../src/data/enemies';
import {
  DROP_BLINK_INTERVAL_MS,
  DROP_BLINK_MS,
  DROP_LIFETIME_MS,
  DROPS,
  LOOT_TABLES,
} from '../src/data/loot';
import { collectDrop, dropExpired, dropVisible, rollLoot } from '../src/systems/loot';

describe('rollLoot', () => {
  const table = { heart: 0.2, coin: 0.3 };

  it('stacks the chances: heart first, then coin, then nothing', () => {
    expect(rollLoot(table, () => 0)).toBe('heart');
    expect(rollLoot(table, () => 0.19)).toBe('heart');
    expect(rollLoot(table, () => 0.2)).toBe('coin');
    expect(rollLoot(table, () => 0.49)).toBe('coin');
    expect(rollLoot(table, () => 0.5)).toBeNull();
    expect(rollLoot(table, () => 0.99)).toBeNull();
  });

  it('never drops something with no chance', () => {
    expect(rollLoot({ heart: 0, coin: 0 }, () => 0)).toBeNull();
  });
});

describe('loot data', () => {
  it('keeps every table at a total chance of 1 or less', () => {
    for (const table of Object.values(LOOT_TABLES)) {
      expect(table.heart + table.coin).toBeLessThanOrEqual(1);
    }
  });

  it('lets the slime drop both hearts and coins (STORY.md)', () => {
    const table = LOOT_TABLES[ENEMIES.slime.loot];
    expect(table.heart).toBeGreaterThan(0);
    expect(table.coin).toBeGreaterThan(0);
  });
});

describe('collectDrop', () => {
  it('gives back a heart but never more than the maximum', () => {
    const state = createNewGameState();
    state.hp = 1;
    collectDrop(state, 'heart');
    expect(state.hp).toBe(1 + DROPS.heart.amount);
    state.hp = state.maxHp - 1;
    collectDrop(state, 'heart');
    expect(state.hp).toBe(state.maxHp);
  });

  it('adds a coin', () => {
    const state = createNewGameState();
    collectDrop(state, 'coin');
    collectDrop(state, 'coin');
    expect(state.coins).toBe(2 * DROPS.coin.amount);
  });
});

describe('drop timing', () => {
  const blinkFrom = DROP_LIFETIME_MS - DROP_BLINK_MS;

  it('stays steady until the last stretch, then blinks', () => {
    expect(dropVisible(0)).toBe(true);
    expect(dropVisible(blinkFrom - 1)).toBe(true);
    expect(dropVisible(blinkFrom)).toBe(true);
    expect(dropVisible(blinkFrom + DROP_BLINK_INTERVAL_MS)).toBe(false);
    expect(dropVisible(blinkFrom + 2 * DROP_BLINK_INTERVAL_MS)).toBe(true);
  });

  it('vanishes once its time is up', () => {
    expect(dropExpired(DROP_LIFETIME_MS - 1)).toBe(false);
    expect(dropExpired(DROP_LIFETIME_MS)).toBe(true);
  });
});
