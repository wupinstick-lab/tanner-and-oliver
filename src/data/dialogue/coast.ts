import type { Conversation } from './types';

/**
 * Pebble Cove and Morty's lookout (ROADMAP step 19b): the optional coast east of the
 * lighthouse. Nothing here is needed for the story; it hints at the ending (Morty's
 * invitations) and at Game 2 (the rowboat, the ship; docs/TRILOGY.md).
 */

/** Over the bridge from Lighthouse Hill. */
export const PEBBLE_COVE_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'A beach! Race you to the end of the dock!' },
    { speaker: 'tanner', text: "You go. I'm checking the sand for buried sandwiches." },
  ],
};

/** The old rowboat by the dock: Grandpa's and Old Squall's, though he won't say so. */
export const COVE_ROWBOAT: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Look, letters carved in this old rowboat. "B + S."' },
    { speaker: 'tanner', text: 'B for Bramble? I asked Grandpa about a boat once.' },
    { speaker: 'tanner', text: 'He went all quiet. Then he talked about soup for an hour.' },
  ],
};

/** A bottle washed up on the sand: Old Squall's half of the compass story (docs/TRILOGY.md). */
export const COVE_BOTTLE: Conversation = {
  lines: [
    { speaker: 'oliver', text: "A message in a bottle! It's torn, and most of it got wet." },
    { speaker: 'oliver', text: '"...broke the compass, so neither of us... the sea keeps... -S."' },
    {
      byBoy: {
        tanner: 'Who breaks a compass? And who is S? I bet it stands for Sandwich.',
        oliver: 'Somebody was really cross about a compass. Put it back, quick.',
      },
    },
  ],
};

/** The cracked rock on the beach, before the boys have bombs (coast.md 4). */
export const COVE_CRACK: Conversation = {
  lines: [
    { speaker: 'oliver', text: "There's a big crack in this rock. I can hear water inside!" },
    { speaker: 'tanner', text: 'I pushed it. It pushed back. It needs a really big BOOM.' },
  ],
};

/** The same crack once they carry bombs. */
export const COVE_CRACK_BOMBS: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Hey, crack! Guess who has bombs now?' },
    { speaker: 'oliver', text: 'Put one down right here. Then RUN.' },
  ],
};

/** The boys find the camp Morty spied from. */
export const MORTY_LOOKOUT_ARRIVE: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Somebody camps here. Ooh, a campfire. Any marshmallows?' },
    { speaker: 'oliver', text: 'The tent has a name tag. "M.M. HANDS OFF." It\'s Morty\'s!' },
  ],
};

/** Morty's telescope, until they've fetched the piece of heart off the rock (coast.md 3). */
export const LOOKOUT_TELESCOPE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Sea. More sea. Wait! Something SHINY, on that rock right there!' },
    { speaker: 'tanner', text: "You don't need a telescope for that. You need better planks." },
  ],
};

/** After that: the pirate ship of the post-credits scene, far out at sea. */
export const LOOKOUT_TELESCOPE_SHIP: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Sea. More sea. Even more sea. And... is that a SHIP?' },
    { speaker: 'tanner', text: "Let me see! Its sails are full of holes. Oh. Now it's gone." },
  ],
};

/** Morty's book, stuffed with festival invitations he never sent. */
export const LOOKOUT_BOOK: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"Come to the Harvest Festival with me. If you must. -M.M."' },
    {
      speaker: 'tanner',
      text: 'The whole book is stuffed with these. He never sent a single one.',
    },
    {
      byBoy: {
        tanner: "That's a lot of stamps to waste. Kind of sad, too.",
        oliver: "Huh. Why would a villain write invitations? Let's put them back.",
      },
    },
  ],
};
