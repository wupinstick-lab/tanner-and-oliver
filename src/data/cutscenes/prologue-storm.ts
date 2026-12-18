import type { CutsceneDef } from './types';

/**
 * docs/STORY.md Prologue: one stormy night Morty Muks swoops in on a cloud, steals the
 * three Glow Stones from the lighthouse lamp, and the Gloom fog rolls into the valley.
 * It opens on the sleeping village and pans up to the lighthouse on its hill, then back
 * down to the village as Morty flies off east, home to his Cloud Tower, and the fog rolls in.
 */
export const PROLOGUE_STORM: CutsceneDef = {
  map: 'prologue-storm',
  camera: 'village',
  night: true,
  rain: true,
  actors: [
    // In front of Morty once he's holding them.
    { id: 'stones', look: { texture: 'glow-stones' }, at: 'lamp', depthOffset: 2 },
    { id: 'morty', look: { character: 'morty' }, at: 'morty-start', facing: 'left' },
    {
      id: 'cloud',
      look: { texture: 'morty-cloud' },
      at: 'morty-start',
      // Under Morty's cape, drawn in front of his feet so he sits in it.
      follows: { actor: 'morty', x: 0, y: 6 },
      depthOffset: 1,
    },
  ],
  lights: [
    // The lighthouse lamp, then just the stones' own small glow once Morty has them.
    { id: 'lamp', kind: 'torch', glow: 'gold', actor: 'stones', height: 4, on: true },
    { id: 'stones', kind: 'glow-small', glow: 'gold', actor: 'stones', height: 4, on: true },
    // Lamplight in the village windows.
    { id: 'window-1', kind: 'glow-small', glow: 'gold', at: 'window-1', on: true },
    { id: 'window-2', kind: 'glow-small', glow: 'gold', at: 'window-2', on: true },
    { id: 'window-3', kind: 'glow-small', glow: 'gold', at: 'window-3', on: true },
    { id: 'window-4', kind: 'glow-small', glow: 'gold', at: 'window-4', on: true },
  ],
  steps: [
    // The village asleep in the rain, then up the path to the lighthouse on its hill.
    { kind: 'fade-in', ms: 1200 },
    { kind: 'wait', ms: 900 },
    { kind: 'flash', ms: 400 },
    { kind: 'wait', ms: 700 },
    { kind: 'pan', to: 'hill', ms: 3200 },
    { kind: 'wait', ms: 500 },
    { kind: 'flash', ms: 400 },
    { kind: 'move', actor: 'morty', to: 'morty-lamp', ms: 1800 },
    { kind: 'play', actor: 'morty', sheet: 'morty-cast-spell' },
    { kind: 'wait', ms: 500 },
    // The stones fly out of the lamp and Morty holds them up over his head; the lamp goes dark.
    { kind: 'light', light: 'lamp', on: false },
    { kind: 'attach', actor: 'stones', to: 'morty', x: -6, y: -24 },
    { kind: 'wait', ms: 400 },
    { kind: 'say', dialogueId: 'prologue_storm_gloat' },
    { kind: 'flash', ms: 400 },
    { kind: 'play', actor: 'morty', sheet: 'morty-grumpy-stomp' },
    { kind: 'say', dialogueId: 'prologue_storm_interrupted' },
    { kind: 'play', actor: 'morty', sheet: 'morty-float-idle' },
    { kind: 'say', dialogueId: 'prologue_storm_gloom' },
    { kind: 'play', actor: 'morty', sheet: 'morty-summon-gloom' },
    { kind: 'fog', ms: 3500, async: true },
    { kind: 'wait', ms: 1000 },
    // Morty flies off east over the sea, home to his Cloud Tower (Foggy Peak, docs/plans/
    // overworld.md), then the camera goes back down to the village as the fog rolls onto it.
    { kind: 'face', actor: 'morty', facing: 'right' },
    { kind: 'move', actor: 'morty', to: 'morty-exit', ms: 2600 },
    { kind: 'pan', to: 'village', ms: 3000 },
    { kind: 'wait', ms: 1200 },
    { kind: 'fade-out', ms: 1000 },
    { kind: 'caption', text: 'The next morning...', ms: 2200 },
  ],
};
