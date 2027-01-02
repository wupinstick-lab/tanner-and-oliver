import type { FireworkId } from '../fireworks';
import type { CutsceneDef, CutsceneStep } from './types';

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

const CROWD = ['tanner', 'oliver', 'pip', 'grandpa', 'baker', 'farmer', 'shopkeeper'] as const;

const STAGE = 'show-morty';

/** Darker than the festival while the rockets fly, so they stand out. */
const SHOW_DARK = 1.55;

/** One rocket off the stage; the next step follows `ms` later. */
function rocket(firework: FireworkId, rise: number, drift: number, ms: number): CutsceneStep {
  return { kind: 'firework', firework, from: STAGE, rise, drift, ms };
}

const cast: CutsceneStep = { kind: 'play', actor: 'morty', sheet: 'morty-festival-cast-spell' };

/**
 * Morty comes into the square, takes the stage and turns out to be great at fireworks. Then the
 * boys argue about who did the most saving, and the story is over (docs/STORY.md "Ending").
 */
export const FIREWORKS: CutsceneDef = {
  map: 'pinebrook-festival',
  camera: 'show-camera',
  evening: true,
  setsFlag: 'game_complete',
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
    { kind: 'move', actor: 'morty', to: STAGE, ms: 1000 },
    { kind: 'wait', ms: 400 },
    { kind: 'say', dialogueId: 'festival_show' },
    // The first one goes pfft.
    { kind: 'night', amount: SHOW_DARK, ms: 900, async: true },
    { kind: 'pan', to: 'show-sky', ms: 900 },
    cast,
    { kind: 'wait', ms: 500 },
    rocket('fizzle', 62, 0, 2300),
    { kind: 'face', actor: 'morty', facing: 'down' },
    { kind: 'pan', to: 'show-camera', ms: 700 },
    { kind: 'say', dialogueId: 'festival_fizzle' },
    // The second fills the sky, and then he can't stop.
    { kind: 'pan', to: 'show-sky', ms: 700 },
    ...CROWD.map((actor): CutsceneStep => ({ kind: 'face', actor, facing: 'down' })),
    cast,
    { kind: 'wait', ms: 500 },
    rocket('gold', 91, 0, 1000),
    { kind: 'play', actor: 'tanner', sheet: 'tanner-item-hold' },
    { kind: 'play', actor: 'oliver', sheet: 'oliver-item-hold' },
    { kind: 'hop', actors: CROWD, ms: 2000 },
    { kind: 'play', actor: 'morty', sheet: 'morty-festival-happy' },
    rocket('red', 79, -84, 450),
    rocket('blue', 99, 78, 700),
    rocket('violet', 63, 24, 450),
    rocket('pink', 97, -40, 800),
    rocket('green', 83, 100, 350),
    rocket('gold', 91, -66, 600),
    rocket('blue', 71, 40, 350),
    rocket('red', 99, 84, 450),
    rocket('pink', 75, -110, 400),
    rocket('violet', 95, -8, 2600),
    // The grand finale was meant to be something else.
    { kind: 'face', actor: 'morty', facing: 'down' },
    { kind: 'wait', ms: 300 },
    cast,
    { kind: 'wait', ms: 400 },
    rocket('chicken', 79, 0, 4400),
    { kind: 'hop', actors: CROWD, ms: 1300 },
    { kind: 'night', amount: 1, ms: 900, async: true },
    { kind: 'pan', to: 'show-camera', ms: 900 },
    { kind: 'face', actor: 'tanner', facing: 'right' },
    { kind: 'face', actor: 'oliver', facing: 'left' },
    { kind: 'face', actor: 'morty', facing: 'down' },
    { kind: 'say', dialogueId: 'festival_chicken_sky' },
    { kind: 'play', actor: 'morty', sheet: 'morty-festival-happy' },
    { kind: 'wait', ms: 1200 },
    { kind: 'say', dialogueId: 'festival_argument' },
    { kind: 'wait', ms: 600 },
    { kind: 'fade-out', ms: 1400 },
    { kind: 'caption', text: 'The End', ms: 3200 },
  ],
};
