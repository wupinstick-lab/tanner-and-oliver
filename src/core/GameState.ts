import { HP_PER_HEART, STARTING_HEARTS } from '../data/constants';
import type { FlagName } from '../data/flags';
import { ITEMS, type ItemDef, type ItemId } from '../data/items';
import { START_MAP } from '../data/maps';

export type BoyId = 'tanner' | 'oliver';

/** The single source of truth for player/world state. Everything here is saved. */
export interface GameState {
  /** Shared by both boys. Stored in half-hearts. */
  hp: number;
  maxHp: number;
  coins: number;
  inventory: ItemId[];
  flags: Partial<Record<FlagName, boolean>>;
  /** Numeric quest progress, e.g. fireflies caught. */
  counters: Record<string, number>;
  activeBoy: BoyId;
  room: string;
  position: { x: number; y: number };
}

export function createNewGameState(): GameState {
  const maxHp = STARTING_HEARTS * HP_PER_HEART;
  return {
    hp: maxHp,
    maxHp,
    coins: 0,
    inventory: [],
    flags: {},
    counters: {},
    activeBoy: 'tanner',
    room: START_MAP,
    // Not a real spot: the World scene puts the boys on the start map's default spawn.
    position: { x: -1, y: -1 },
  };
}

export function hasFlag(state: GameState, flag: FlagName): boolean {
  return state.flags[flag] === true;
}

export function setFlag(state: GameState, flag: FlagName, value = true): void {
  state.flags[flag] = value;
}

/** Adds an item once and sets its flag. Returns false if it was already owned. */
export function addItem(state: GameState, id: ItemId): boolean {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  setFlag(state, ITEMS[id].flag);
  return true;
}

/** The items in `ids` the team doesn't own yet. */
export function missingItems(state: GameState, ids: readonly ItemId[]): ItemId[] {
  return ids.filter((id) => !state.inventory.includes(id));
}

/** The items to list (Pause screen): everything owned except keys whose lock is open. */
export function listedItems(state: GameState): ItemId[] {
  return state.inventory.filter((id) => {
    const item: ItemDef = ITEMS[id];
    return item.usedUpBy === undefined || !hasFlag(state, item.usedUpBy);
  });
}

/** A heart container: one more heart, and every heart filled. */
export function addHeartContainer(state: GameState): void {
  state.maxHp += HP_PER_HEART;
  state.hp = state.maxHp;
}

export function swapBoy(state: GameState): BoyId {
  state.activeBoy = state.activeBoy === 'tanner' ? 'oliver' : 'tanner';
  return state.activeBoy;
}
