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

/** The boys' first look at Firefly Meadow, coming in from the village. */
export const FIREFLY_MEADOW_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: "Whoa, it's evening over here already. Look at all the fireflies!" },
    { speaker: 'tanner', text: "We've got nothing to keep them in. Let's go and find Pip." },
  ],
};

/** Pip, outside the lighthouse: the lantern needs fireflies, and here is a jar. */
export const PIP: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Eek! Oh. Children. I thought you were fog.' },
    { speaker: 'tanner', text: 'People say that a lot less than you would think.' },
    { speaker: 'pip', text: 'My old lantern went out. It only runs on fireflies, you see.' },
    { speaker: 'pip', text: "Could you catch me five? Here's a jar. Mind the lid, it wobbles." },
    { speaker: 'pip', text: 'Some are fast, some hide under rocks, and one flies far too high.' },
    {
      speaker: 'oliver',
      text: "Fast ones are mine. Rocks are Tanner's. The high one is the boomerang's.",
    },
  ],
  setsFlag: 'quest2_started',
};

/** Pip while the jar isn't full yet. */
export const PIP_WAITING: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Five fireflies, please. They like the meadow, down the stairs.' },
    {
      byBoy: {
        tanner: 'Working on it. Fireflies are very bad at standing still.',
        oliver: "Working on it! They're nearly as fast as me. Nearly.",
      },
    },
  ],
};

/** Pip with all five: the lantern shines again and goes to the boys. */
export const PIP_LANTERN: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Five! Oh, look at them glow. In you go, little ones.' },
    { speaker: 'pip', text: 'There! My old lantern shines again. Take it, for the dark places.' },
  ],
  givesItem: 'lantern',
};

/** Pip once the boys have the lantern. */
export const PIP_AFTER: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Carry it somewhere dark and the fireflies will light the way.' },
    { speaker: 'pip', text: 'Ask your grandpa about the mines. He knows every path.' },
  ],
};

/** Grandpa once the boys have the lantern: on to the mines (Dungeon 2). */
export const GRANDPA_AFTER_LANTERN: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: "Pip's old lantern! It glows like a supper fire." },
    {
      speaker: 'grandpa-bramble',
      text: 'The mines are past Glimmer Lake. Once the fog there lifts, off you go.',
    },
    { speaker: 'tanner', text: 'Can we bring snacks into the mines?' },
    { speaker: 'grandpa-bramble', text: 'Always bring snacks.' },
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

/** The fog over the way up from the mines trail to Foggy Pass. */
export const TRAIL_PASS_FOG: Conversation = {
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
