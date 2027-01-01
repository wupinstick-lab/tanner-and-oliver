import type { DialogueId } from '../data/dialogue';
import { hasFlag, type GameState } from '../core/GameState';

/** Why the boys won't go into a room. More reasons (bombs, keys) can join later. */
export type EntryBlock = 'dark';

/** What the leading boy says when he refuses to go in. */
export const ENTRY_BLOCKED_DIALOGUE: Record<EntryBlock, DialogueId> = {
  dark: 'dark_room_blocked',
};

/**
 * docs/STORY.md dark-area rule: a dark room can't be entered without the Lantern.
 * So can't one that
 * may go dark (`gloom`): only the Lantern relights its torches. Returns why the boys stay out, or
 * undefined if they may go in.
 */
export function entryBlock(
  room: { dark: boolean; gloom?: boolean },
  state: GameState,
): EntryBlock | undefined {
  if ((room.dark || room.gloom) && !hasFlag(state, 'has_lantern')) return 'dark';
  return undefined;
}

/** In a dark room the boys only give off light when the team owns the lantern. */
export function boysGiveLight(state: GameState): boolean {
  return hasFlag(state, 'has_lantern');
}
