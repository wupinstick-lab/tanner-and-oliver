import type { Conversation } from './types';

/**
 * Foggy Pass and Foggy Peak (ROADMAP step 18, docs/plans/foggy.md): the climb from the mines
 * trail to Morty's Cloud Tower.
 */

/** Up the trail's stairs, into the pass. Pip said the fog was thick as soup. */
export const FOGGY_PASS_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Pip was right. This fog is as thick as soup.' },
    { speaker: 'tanner', text: "Don't say soup. Now I'm hungry AND lost." },
    { speaker: 'oliver', text: "We're not lost. The path goes up. Morty's tower is up. Easy." },
  ],
};

/** On the cliff top, the first look at Morty's Cloud Tower. */
export const FOGGY_PEAK_ARRIVE: Conversation = {
  lines: [
    { speaker: 'tanner', text: "Whoa. That's Morty's tower? It's wearing a HAT." },
    { speaker: 'oliver', text: 'And the windows look like eyes. Grumpy eyes.' },
    { speaker: 'tanner', text: "The last Glow Stone is in there. Let's go knock." },
  ],
};

/** The tower door, before there is an inside (step 19). */
export const TOWER_DOOR: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"NO VISITORS. ESPECIALLY KIDS. -M.M."' },
    {
      byBoy: {
        tanner: "It's locked. I pushed. I pulled. I said please. Nothing.",
        oliver: "Locked. Even I can't run through a door. I checked. Twice.",
      },
    },
  ],
};
