import type { Conversation } from './types';

/**
 * Thornroot Hollow (Dungeon 1, docs/plans/dungeon-1.md): its doors so far. The rest of the
 * dungeon's lines join these as its rooms are built.
 */

/** A small-key door tried with no key: the leading boy says it his way. */
export const KEY_DOOR_LOCKED: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: "Locked. I could push it... nope, it's a door. Doors don't push. We need a key.",
        oliver: "Locked. There's a little keyhole. We need a small key, somewhere in here.",
      },
    },
  ],
};

/** The big door to King Croakwart, tried without the Croak Key. */
export const BIG_DOOR_LOCKED: Conversation = {
  lines: [
    { speaker: 'oliver', text: "There's a crowned toad on the lock. Fancy." },
    { speaker: 'tanner', text: 'A fancy lock needs a fancy key. Bet it smells like pond.' },
  ],
};
