import { COIN_ICON, type ChestContents } from '../data/chests';
import { SMALL_KEY_ICON, SMALL_KEY_NAME, type DungeonId } from '../data/dungeons';
import { addSmallKey } from './keys';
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
 * nothing) if it was already open, so a chest can never be looted twice. A small key goes
 * to the room's dungeon (`dungeon`; room parsing makes sure there is one).
 */
export function openChest(
  state: GameState,
  chest: ChestState,
  dungeon: DungeonId | undefined,
): boolean {
  if (isChestOpen(state, chest)) return false;
  const { contents } = chest;
  if (contents.kind === 'small_key' && !dungeon) {
    throw new Error(`chest ${chest.flag} holds a small key outside a dungeon`);
  }
  setFlag(state, chest.flag);
  if (contents.kind === 'item') addItem(state, contents.item);
  else if (contents.kind === 'coins') state.coins += contents.amount;
  else if (dungeon) addSmallKey(state, dungeon);
  return true;
}

/** The banner line for getting something by name ("You got the Shrine Key!"). */
export function gotMessage(name: string): string {
  return `You got the ${name}!`;
}

/** The line shown in the banner when the chest opens. */
export function treasureMessage(contents: ChestContents): string {
  if (contents.kind === 'item') return gotMessage(ITEMS[contents.item].name);
  if (contents.kind === 'small_key') return `You got a ${SMALL_KEY_NAME}!`;
  const { amount } = contents;
  return `You found ${amount} ${amount === 1 ? 'coin' : 'coins'}!`;
}

/** Texture key of the picture the boy holds up. */
export function treasureIcon(contents: ChestContents): string | undefined {
  if (contents.kind === 'coins') return COIN_ICON;
  if (contents.kind === 'small_key') return SMALL_KEY_ICON;
  const item = ITEMS[contents.item];
  return 'icon' in item ? item.icon : undefined;
}
