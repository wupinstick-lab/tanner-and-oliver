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
    { speaker: 'oliver', text: 'Gold chains, all the way across. Fancy.' },
    { speaker: 'tanner', text: 'A fancy door needs a fancy key. Bet it smells like pond.' },
  ],
};

/** Whispering Woods: the boys come back to the Hollow's door with the sword. */
export const HOLLOW_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'The thorny tree by the sign! It has a door in it.' },
    { speaker: 'tanner', text: 'And now we have a sword. Stand back, thorns!' },
  ],
};

/** Room 1: just inside the Hollow, before the thorny wall. */
export const THORNROOT_GATE: Conversation = {
  lines: [
    { speaker: 'oliver', text: "Whoa. We're right under the roots of the woods." },
    { speaker: 'tanner', text: 'It smells like a wet sock in here. A big, rooty sock.' },
    { speaker: 'oliver', text: 'More thorns up ahead. Swing away!' },
  ],
};

/** Room 2: the orb on its ledge, out of reach behind the pit. */
export const THORNROOT_HUB: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Look, a glowing bulb on that ledge. I bet it opens the gate.' },
    { speaker: 'tanner', text: 'Too far to jump. Even for you, Speedy.' },
    { speaker: 'oliver', text: 'We need something that flies over there and comes back.' },
    { speaker: 'tanner', text: 'Like a really well-trained pigeon.' },
  ],
};

/** Room 7: the thorn snappers, met for the first time. */
export const THORNROOT_SNAPPERS: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Turtles! With thorny shells. And grumpy faces.' },
    {
      speaker: 'tanner',
      text: "A sword won't get through a shell like that. It'll just go clonk.",
    },
    { speaker: 'oliver', text: 'Then we flip them over first. The boomerang can do it!' },
    { speaker: 'tanner', text: "Turtle pancakes. Let's go." },
  ],
};

/** Room 6: Small Key 2 on the island, and a stump stuck on the jetty. */
export const THORNROOT_ISLAND: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'A key! On that tiny island in the middle of the pond.' },
    { speaker: 'tanner', text: "I'm not swimming. Ponds have... things in them." },
    { speaker: 'oliver', text: 'The boomerang could fetch it. From the end of that jetty.' },
    { speaker: 'tanner', text: "There's a stump on it. Leave that to me. I'm a stump expert now." },
  ],
};

/** Room 8: the broken bridge, the stump on it and the glowing bulb in the pit. */
export const THORNROOT_BRIDGE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'A bridge! A broken bridge. Over a big dark hole.' },
    { speaker: 'tanner', text: 'And a gate on the other side. And a stump on our side.' },
    {
      speaker: 'oliver',
      text: "That glowy bulb must open the gate. Bonk it, then I'll zoom across!",
    },
    { speaker: 'tanner', text: 'Stump first. Then bonk. Then zoom.' },
  ],
};

/** Room 9: King Croakwart on his lily pad (his own intro comes with the ending, step 15). */
export const THORNROOT_POND: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Whoa. That is the BIGGEST frog I have ever seen.' },
    { speaker: 'tanner', text: "He's wearing a crown. A tiny crown." },
    {
      speaker: 'oliver',
      text: "Look at his throat. When it puffs up, I bet that's his soft spot!",
    },
    { speaker: 'tanner', text: 'Boomerang the puff, then bonk the frog. Got it.' },
  ],
};

/** Room 9: King Croakwart is beaten and coughs up Glow Stone 1 (dungeon-1.md §4.4). */
export const CROAKWART_DEFEATED: Conversation = {
  lines: [
    { speaker: 'croakwart', text: 'Ribbit... FINE! Take your shiny rock.' },
    { speaker: 'croakwart', text: 'It kept me up all night anyway. Glowing. ALL. NIGHT.' },
    { speaker: 'oliver', text: 'He coughed it up. Just like the chicken!' },
    { speaker: 'tanner', text: 'Why does everything around here keep swallowing stuff?' },
  ],
};

/** Grandpa once Thornroot Hollow is cleared: on to Quest 2 (docs/STORY.md). */
export const GRANDPA_AFTER_D1: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'A Glow Stone! And you beat a frog king? I once lost a staring contest to a frog.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'The Gloom has made the mine path too dark to walk. You will need a light.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Go see Pip up at the lighthouse on the hill. He has an old lantern.',
    },
    { speaker: 'oliver', text: 'A lighthouse keeper with a lantern. Makes sense.' },
  ],
};
