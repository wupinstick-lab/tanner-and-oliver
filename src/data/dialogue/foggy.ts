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

/**
 * Their first fog wisps, up the pass (a one-time trigger): faded, a blow goes right through
 * one; in the boys' lantern light it's solid.
 */
export const FIRST_WISP: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Something just floated out of the fog. It has EYES.' },
    { speaker: 'oliver', text: "It keeps fading away. If I swing now, I'll hit nothing but fog." },
    {
      speaker: 'tanner',
      text: 'Fog critters hate light, right? Wait till it glows in our lantern light. Then BONK.',
    },
  ],
};

/** The last wisp on the peak is beaten and the fog drifts off the tower door. */
export const PEAK_FOG_LIFTED: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Look! The fog is leaving the door.' },
    { speaker: 'tanner', text: 'Those wisps were holding it there. Nice teamwork, fog.' },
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
