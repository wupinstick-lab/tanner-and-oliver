import type { GameState } from '../core/GameState';
import { addBombs } from './bombs';
import {
  DROP_BLINK_INTERVAL_MS,
  DROP_BLINK_MS,
  DROP_LIFETIME_MS,
  DROPS,
  type DropKind,
  type LootTable,
} from '../data/loot';

/** Order the chances are stacked in; the same random number always gives the same drop. */
const ROLL_ORDER: readonly DropKind[] = ['heart', 'coin', 'bomb'];

/** What the team has, which changes what may drop. */
export interface LootContext {
  hasBombs: boolean;
  bombsLeft: number;
}

const NO_BOMBS: LootContext = { hasBombs: false, bombsLeft: 0 };

/**
 * Picks a drop from the table with `random` (0..1), or null for nothing. Bombs only drop once
 * the team has them; until then their share is nothing. A table that can drop bombs always
 * does when the bag is empty, so a bomb puzzle can never leave the boys stuck
 * (docs/plans/dungeon-2.md Q3).
 */
export function rollLoot(
  table: LootTable,
  random: () => number,
  team: LootContext = NO_BOMBS,
): DropKind | null {
  const bombChance = table.bomb ?? 0;
  if (bombChance > 0 && team.hasBombs && team.bombsLeft === 0) return 'bomb';
  let roll = random();
  for (const kind of ROLL_ORDER) {
    const chance = table[kind] ?? 0;
    if (roll < chance) return kind === 'bomb' && !team.hasBombs ? null : kind;
    roll -= chance;
  }
  return null;
}

/** Gives the team what a drop holds: hearts and bombs never fill past the maximum. */
export function collectDrop(state: GameState, kind: DropKind): void {
  const { amount } = DROPS[kind];
  if (kind === 'heart') state.hp = Math.min(state.maxHp, state.hp + amount);
  else if (kind === 'bomb') addBombs(state, amount);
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
