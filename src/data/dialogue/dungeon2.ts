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

/** Room 11: Rocktopus wakes up in his crystal pool (dungeon-2.md §4.4). */
export const GLOOMSTONE_CAVE: Conversation = {
  lines: [
    { speaker: 'rocktopus', text: "Who's there? Go away. I'm SLEEPING." },
    { speaker: 'tanner', text: "That's a giant octopus. Made of ROCKS." },
    { speaker: 'oliver', text: 'Something is glowing inside him. That must be the Glow Stone!' },
    { speaker: 'rocktopus', text: "My night light! It's MINE. Shoo!" },
    { speaker: 'oliver', text: 'His rock plates look loose. A bomb might knock them off.' },
    { speaker: 'tanner', text: "Finally! Something I'm ALLOWED to blow up." },
  ],
};

/** Room 11: Rocktopus is beaten and coughs up Glow Stone 2. */
export const ROCKTOPUS_DEFEATED: Conversation = {
  lines: [
    { speaker: 'rocktopus', text: 'Blub... FINE. Take your glowy rock.' },
    { speaker: 'rocktopus', text: "I only wanted a night light. It's really dark down here." },
    { speaker: 'tanner', text: 'We know. We had to get a lantern full of fireflies.' },
    { speaker: 'oliver', text: 'Two Glow Stones! Only one more to go.' },
  ],
};

/** Grandpa once the mines are cleared: on to Foggy Pass and Morty's tower (docs/STORY.md). */
export const GRANDPA_AFTER_D2: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'Two Glow Stones! And a rock octopus? In my day the mines only had grumpy moles.',
    },
    {
      speaker: 'grandpa-bramble',
      text: "Morty Muks lives in his Cloud Tower, up past Foggy Pass. That's the last stone.",
    },
    {
      speaker: 'grandpa-bramble',
      text: 'The pass is full of fog and boulders. Good thing you have bombs now.',
    },
    { speaker: 'oliver', text: 'One more stone and the lighthouse shines again!' },
  ],
};

/** Pip once the mines are cleared. */
export const PIP_AFTER_D2: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Two Glow Stones! The lamp will shine again once the third is home.' },
    { speaker: 'pip', text: "Morty's tower is past Foggy Pass. Mind the fog, it's thick as soup." },
  ],
};
