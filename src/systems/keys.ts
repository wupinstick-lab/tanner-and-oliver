import { hasFlag, missingItems, type GameState } from '../core/GameState';
import type { DungeonId } from '../data/dungeons';
import type { FlagName } from '../data/flags';
import type { ItemId } from '../data/items';

/** What opens a locked door: an item the team owns, or one of the dungeon's small keys. */
export type LockOpener = { kind: 'item'; item: ItemId } | { kind: 'small_key' };

/** The counter in `GameState.counters` holding a dungeon's small keys. */
export function keyCounter(dungeon: DungeonId): string {
  return `keys_${dungeon}`;
}

export function keysHeld(state: GameState, dungeon: DungeonId): number {
  return state.counters[keyCounter(dungeon)] ?? 0;
}

export function addSmallKey(state: GameState, dungeon: DungeonId): void {
  state.counters[keyCounter(dungeon)] = keysHeld(state, dungeon) + 1;
}

/** Uses up one small key. Returns false (and changes nothing) if there is none. */
export function spendSmallKey(state: GameState, dungeon: DungeonId): boolean {
  const held = keysHeld(state, dungeon);
  if (held <= 0) return false;
  state.counters[keyCounter(dungeon)] = held - 1;
  return true;
}

/** True if the team can open a door locked this way here (`dungeon`: the room's). */
export function canOpen(
  state: GameState,
  opener: LockOpener,
  dungeon: DungeonId | undefined,
): boolean {
  if (opener.kind === 'item') return missingItems(state, [opener.item]).length === 0;
  return dungeon !== undefined && keysHeld(state, dungeon) > 0;
}

/**
 * Opens a door locked this way, spending a small key if it takes one. Returns false (and
 * changes nothing) if the team can't open it. The door's own flag is the caller's to set.
 */
export function useOpener(
  state: GameState,
  opener: LockOpener,
  dungeon: DungeonId | undefined,
): boolean {
  if (!canOpen(state, opener, dungeon)) return false;
  if (opener.kind === 'small_key' && dungeon) spendSmallKey(state, dungeon);
  return true;
}

/**
 * A pickup with a flag is there until that flag is set (a small key lying in a room); one
 * without is there while the team is missing any of its items.
 */
export function isPickupThere(
  state: GameState,
  items: readonly ItemId[],
  flag: FlagName | undefined,
): boolean {
  if (flag) return !hasFlag(state, flag);
  return missingItems(state, items).length > 0;
}
