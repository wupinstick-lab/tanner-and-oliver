import type { CutsceneDef } from './types';

/**
 * The Harvest Festival (docs/plans/ending.md §2.3, §2.4): the words before it, and what Morty's
 * talk at the edge of the square leads to.
 */

/** After the lamp, and whenever Pip takes the boys to the festival. */
export const ONE_WEEK_LATER: CutsceneDef = {
  map: 'pinebrook-festival',
  camera: 'arrive',
  then: { room: 'pinebrook-festival', spawn: 'arrive' },
  actors: [],
  lights: [],
  steps: [{ kind: 'caption', text: 'One week later...', ms: 2600 }],
};

/** Morty comes into the square and takes the stage. Build step 3 adds the fireworks. */
export const FIREWORKS: CutsceneDef = {
  map: 'pinebrook-festival',
  camera: 'show-camera',
  evening: true,
  then: { room: 'pinebrook-village', spawn: 'grandpa-door' },
  actors: [
    { id: 'tanner', look: { character: 'tanner' }, at: 'show-tanner' },
    { id: 'oliver', look: { character: 'oliver' }, at: 'show-oliver' },
    { id: 'pip', look: { character: 'pip' }, at: 'show-pip' },
    { id: 'grandpa', look: { character: 'grandpa-bramble' }, at: 'show-grandpa' },
    { id: 'baker', look: { character: 'baker' }, at: 'show-baker' },
    { id: 'farmer', look: { character: 'farmer' }, at: 'show-farmer' },
    { id: 'shopkeeper', look: { character: 'shopkeeper' }, at: 'show-shopkeeper' },
    { id: 'morty', look: { character: 'morty-festival' }, at: 'show-morty-start' },
  ],
  lights: [],
  steps: [
    { kind: 'fade-in', ms: 800 },
    { kind: 'move', actor: 'morty', to: 'show-morty-turn', ms: 2200 },
    { kind: 'move', actor: 'morty', to: 'show-morty', ms: 1000 },
    { kind: 'wait', ms: 400 },
    { kind: 'say', dialogueId: 'festival_show' },
    { kind: 'wait', ms: 400 },
    { kind: 'fade-out', ms: 1000 },
  ],
};
