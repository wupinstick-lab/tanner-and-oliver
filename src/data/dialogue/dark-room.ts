import type { Conversation } from './types';

/**
 * docs/STORY.md dark-area rule: without the Lantern the leading boy won't walk into a dark
 * room, and says why in his own way.
 */
export const DARK_ROOM_BLOCKED: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: "Nope. Too dark. I can't even see my snacks.",
        oliver: "I'm fast, but I'm not 'run into a wall in the dark' fast.",
      },
    },
  ],
};
