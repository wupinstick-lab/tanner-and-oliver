import type { Conversation } from './types';

/**
 * Quest 2: The Firefly Lantern (docs/STORY.md, docs/plans/quest-2.md). Short, funny lines;
 * Tanner brings up snacks, Oliver brings up races.
 */

/** The village's sign once the fog behind it has lifted (Dungeon 1 is cleared). */
export const SIGN_LIGHTHOUSE_HILL_OPEN: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Lighthouse Hill, this way." No fog! I hope the lighthouse has a kitchen.',
        oliver: '"Lighthouse Hill, this way." The fog is gone! Race you to the top!',
      },
    },
  ],
};

/** Pip, outside the lighthouse. The firefly hunt itself starts in a later build step. */
export const PIP: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Eek! Oh. Children. I thought you were fog.' },
    { speaker: 'tanner', text: 'People say that a lot less than you would think.' },
    { speaker: 'pip', text: 'My old lantern went out. It only runs on fireflies, you see.' },
    { speaker: 'pip', text: 'But they are all hiding from the Gloom. Give them a little time.' },
    { speaker: 'oliver', text: 'Waiting? That is my worst event.' },
  ],
};

/** The first firefly goes in Pip's jar. */
export const FIREFLY_FIRST: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'Got one! It tickles. Hello, little guy. Four more!',
        oliver: 'Got one! New record: one firefly. Four more to go!',
      },
    },
  ],
};

/** The fifth firefly: the jar is full. */
export const FIREFLIES_ALL: Conversation = {
  lines: [
    { speaker: 'oliver', text: "That's five! The jar is glowing like a tiny sun." },
    { speaker: 'tanner', text: "Let's take them up to Pip before they get bored." },
  ],
};

/** The lighthouse door, before there is an inside. */
export const LIGHTHOUSE_DOOR: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Please wait. Tidying up. Love, Pip." It smells like toast in there.',
        oliver: '"Please wait. Tidying up. Love, Pip." How many stairs? I need to time it.',
      },
    },
  ],
};

/** The fog over the way to Glimmer Lake. */
export const MEADOW_LAKE_FOG: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'This fog is thicker than porridge. And I should know.',
        oliver: "I ran into the fog. The fog won. We'll try again later.",
      },
    },
  ],
};

/** The fog over the bridge to Pebble Cove. */
export const HILL_COVE_FOG: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'There is a bridge in there somewhere. I can see one whole plank.',
        oliver: "A bridge with no other side? Nope. Even I can't outrun that.",
      },
    },
  ],
};
