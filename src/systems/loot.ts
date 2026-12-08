import type { GameState } from '../core/GameState';
import {
  DROP_BLINK_INTERVAL_MS,
  DROP_BLINK_MS,
  DROP_LIFETIME_MS,
  DROPS,
  type DropKind,
  type LootTable,
} from '../data/loot';

/** Order the chances are stacked in; the same random number always gives the same drop. */
const ROLL_ORDER: readonly DropKind[] = ['heart', 'coin'];

/** Picks a drop from the table with `random` (0..1), or null for nothing. */
export function rollLoot(table: LootTable, random: () => number): DropKind | null {
  let roll = random();
  for (const kind of ROLL_ORDER) {
    if (roll < table[kind]) return kind;
    roll -= table[kind];
  }
  return null;
}

/** Gives the team what a drop holds: a heart never fills past the maximum. */
export function collectDrop(state: GameState, kind: DropKind): void {
  const { amount } = DROPS[kind];
  if (kind === 'heart') state.hp = Math.min(state.maxHp, state.hp + amount);
  else state.coins += amount;
}

export function dropExpired(ageMs: number): boolean {
  return ageMs >= DROP_LIFETIME_MS;
}

/** Steady at first, then blinking during the last DROP_BLINK_MS so the boys can hurry. */
export function dropVisible(ageMs: number): boolean {
  const blinkFrom = DROP_LIFETIME_MS - DROP_BLINK_MS;
  if (ageMs < blinkFrom) return true;
  return Math.floor((ageMs - blinkFrom) / DROP_BLINK_INTERVAL_MS) % 2 === 0;
}
