import { COIN_ICON, type ChestContents } from '../data/chests';
import type { FlagName } from '../data/flags';
import { ITEMS } from '../data/items';
import { addItem, hasFlag, setFlag, type GameState } from '../core/GameState';

/** The parts of a placed chest that decide what opening it does. */
export interface ChestState {
  flag: FlagName;
  contents: ChestContents;
}

/** A chest stays open for good once its flag is set. */
export function isChestOpen(state: GameState, chest: ChestState): boolean {
  return hasFlag(state, chest.flag);
}

/**
 * Opens a chest: sets its flag and gives what's inside. Returns false (and changes
 * nothing) if it was already open, so a chest can never be looted twice.
 */
export function openChest(state: GameState, chest: ChestState): boolean {
  if (isChestOpen(state, chest)) return false;
  setFlag(state, chest.flag);
  const { contents } = chest;
  if (contents.kind === 'item') addItem(state, contents.item);
  else state.coins += contents.amount;
  return true;
}

/** The banner line for getting something by name ("You got the Shrine Key!"). */
export function gotMessage(name: string): string {
  return `You got the ${name}!`;
}

/** The line shown in the banner when the chest opens. */
export function treasureMessage(contents: ChestContents): string {
  if (contents.kind === 'item') return gotMessage(ITEMS[contents.item].name);
  const { amount } = contents;
  return `You found ${amount} ${amount === 1 ? 'coin' : 'coins'}!`;
}

/** Texture key of the picture the boy holds up. */
export function treasureIcon(contents: ChestContents): string | undefined {
  if (contents.kind === 'coins') return COIN_ICON;
  const item = ITEMS[contents.item];
  return 'icon' in item ? item.icon : undefined;
}
