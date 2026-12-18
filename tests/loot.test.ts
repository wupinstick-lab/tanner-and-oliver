import { describe, expect, it } from 'vitest';
import { createNewGameState } from '../src/core/GameState';
import { ENEMIES } from '../src/data/enemies';
import {
  DROP_BLINK_INTERVAL_MS,
  DROP_BLINK_MS,
  DROP_LIFETIME_MS,
  DROPS,
  LOOT_TABLES,
  type LootTable,
} from '../src/data/loot';
import { BOMB_START_MAX } from '../src/data/bombs';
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

  const pot = { heart: 0.1, coin: 0.2, bomb: 0.3 };

  it('drops no bombs before the team has them', () => {
    expect(rollLoot(pot, () => 0.35)).toBeNull();
    expect(rollLoot(pot, () => 0.35, { hasBombs: true, bombsLeft: 4 })).toBe('bomb');
    expect(rollLoot(pot, () => 0.65, { hasBombs: true, bombsLeft: 4 })).toBeNull();
  });

  it('always drops a bomb from a table that has them when the bag is empty', () => {
    expect(rollLoot(pot, () => 0.99, { hasBombs: true, bombsLeft: 0 })).toBe('bomb');
    expect(rollLoot({ heart: 0.1, coin: 0.1 }, () => 0.99, { hasBombs: true, bombsLeft: 0 })).toBe(
      null,
    );
  });
});

describe('loot data', () => {
  it('keeps every table at a total chance of 1 or less', () => {
    for (const table of Object.values<LootTable>(LOOT_TABLES)) {
      const total = (table.heart ?? 0) + (table.coin ?? 0) + (table.bomb ?? 0);
      expect(total).toBeLessThanOrEqual(1);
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

  it('puts bombs in the bag, never past what it holds', () => {
    const state = createNewGameState();
    collectDrop(state, 'bomb');
    expect(state.counters.bombs).toBe(DROPS.bomb.amount);
    state.counters.bombs = BOMB_START_MAX;
    collectDrop(state, 'bomb');
    expect(state.counters.bombs).toBe(BOMB_START_MAX);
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
