import type { Conversation } from './types';

/**
 * The Gloomstone Mines (Dungeon 2, docs/plans/dungeon-2.md): lines for its rooms so far. The
 * rest of the dungeon's lines join these as its rooms are built.
 */

/** Room 1: just inside the mines, two cold torches by the gate. */
export const GLOOMSTONE_GATE: Conversation = {
  lines: [
    { speaker: 'oliver', text: "It's so dark in here. Good thing we've got Pip's lantern." },
    {
      speaker: 'tanner',
      text: 'Look at all those crystals. Do you think any of them are rock candy?',
    },
    { speaker: 'oliver', text: "Don't lick the walls, Tanner." },
    { speaker: 'tanner', text: 'No promises. Hey, two torches by that gate. Light them up!' },
  ],
};

/** Room 2: the warning scratched into the cracked wall. */
export const GLOOMSTONE_JUNCTION_SIGN: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"DANGER! Loose rock. Do NOT go boom."' },
    { speaker: 'tanner', text: "Go boom? With what? We don't have anything that goes boom." },
    { speaker: 'oliver', text: 'Yet.' },
  ],
};

/** Room 4: the ledge over the chasm, and the cracked bit in the middle. */
export const GLOOMSTONE_CRUMBLE: Conversation = {
  lines: [
    { speaker: 'tanner', text: "That ledge is all cracked. If I step on it, I'm going down." },
    { speaker: 'oliver', text: "Then don't step. Zoom! I'll dash right over it." },
    { speaker: 'tanner', text: 'Show-off.' },
  ],
};

/** Room 7: the beetle den, up through the junction's wall. */
export const GLOOMSTONE_BEETLES: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Those rocks have legs. Rocks should NOT have legs.' },
    { speaker: 'oliver', text: "They're beetles! Big, grumpy, rocky beetles." },
    { speaker: 'tanner', text: "My sword's going to bounce right off those shells." },
    { speaker: 'oliver', text: "Then let's try something that goes boom." },
  ],
};

/** Room 7: the big door to Rocktopus's cave, tried without the Tentacle Key. */
export const GLOOMSTONE_BIG_DOOR_LOCKED: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Another big door with chains all over it.' },
    {
      speaker: 'tanner',
      text: "There's a keyhole shaped like an octopus. Who makes an octopus key?",
    },
  ],
};
