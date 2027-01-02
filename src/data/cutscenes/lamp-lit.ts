import type { CutsceneDef } from './types';

/**
 * docs/STORY.md Ending: the three Glow Stones go back into the lighthouse lamp and the Gloom
 * lifts. It mirrors the Prologue's storm, on the same map: that one starts in the village and
 * ends with the fog coming down; this one starts in the fog by the lighthouse and ends over
 * the village with the fog gone (docs/plans/ending.md §2.2).
 */
export const LAMP_LIT: CutsceneDef = {
  map: 'prologue-storm',
  camera: 'lamp-yard',
  night: true,
  foggy: true,
  beamAt: 'lamp',
  setsFlag: 'lamp_lit',
  then: { cutscene: 'one_week_later' },
  actors: [
    { id: 'pip', look: { character: 'pip' }, at: 'lamp-pip', facing: 'left' },
    { id: 'tanner', look: { character: 'tanner' }, at: 'lamp-tanner', facing: 'right' },
    { id: 'oliver', look: { character: 'oliver' }, at: 'lamp-oliver', facing: 'up' },
    // One at a time out of the boys' hands and up into the lamp; then the three together.
    { id: 'green', look: { texture: 'item-glow-stone' }, at: 'lamp-hands', hidden: true },
    { id: 'cyan', look: { texture: 'item-glow-stone-2' }, at: 'lamp-hands', hidden: true },
    { id: 'violet', look: { texture: 'item-glow-stone-3' }, at: 'lamp-hands', hidden: true },
    { id: 'stones', look: { texture: 'glow-stones' }, at: 'lamp', hidden: true },
  ],
  lights: [
    // Pip's own lantern, so the three of them can be seen before the lamp is lit.
    { id: 'pip', kind: 'torch', glow: 'gold', at: 'lamp-oliver', height: 12, on: true },
    { id: 'green', kind: 'glow-medium', glow: 'firefly', actor: 'green', height: 8, on: false },
    { id: 'cyan', kind: 'glow-medium', glow: 'crystal', actor: 'cyan', height: 8, on: false },
    { id: 'violet', kind: 'glow-medium', glow: 'violet', actor: 'violet', height: 8, on: false },
    { id: 'lamp', kind: 'torch', glow: 'gold', at: 'lamp', height: 4, on: false },
    { id: 'window-1', kind: 'glow-small', glow: 'gold', at: 'window-1', on: true },
    { id: 'window-2', kind: 'glow-small', glow: 'gold', at: 'window-2', on: true },
    { id: 'window-3', kind: 'glow-small', glow: 'gold', at: 'window-3', on: true },
    { id: 'window-4', kind: 'glow-small', glow: 'gold', at: 'window-4', on: true },
  ],
  steps: [
    { kind: 'fade-in', ms: 1200 },
    { kind: 'wait', ms: 600 },
    { kind: 'say', dialogueId: 'lamp_ready' },
    { kind: 'face', actor: 'tanner', facing: 'up' },
    { kind: 'face', actor: 'pip', facing: 'up' },
    { kind: 'light', light: 'green', on: true },
    { kind: 'show', actor: 'green' },
    { kind: 'wait', ms: 300 },
    { kind: 'move', actor: 'green', to: 'lamp', ms: 1300 },
    { kind: 'light', light: 'cyan', on: true },
    { kind: 'show', actor: 'cyan' },
    { kind: 'wait', ms: 300 },
    { kind: 'move', actor: 'cyan', to: 'lamp', ms: 1300 },
    { kind: 'light', light: 'violet', on: true },
    { kind: 'show', actor: 'violet' },
    { kind: 'wait', ms: 300 },
    { kind: 'move', actor: 'violet', to: 'lamp', ms: 1300 },
    { kind: 'hide', actor: 'green' },
    { kind: 'hide', actor: 'cyan' },
    { kind: 'hide', actor: 'violet' },
    { kind: 'show', actor: 'stones' },
    // They fade, and nothing happens, for just long enough to worry.
    { kind: 'wait', ms: 500 },
    { kind: 'light', light: 'green', on: false },
    { kind: 'light', light: 'cyan', on: false },
    { kind: 'light', light: 'violet', on: false },
    { kind: 'wait', ms: 1800 },
    { kind: 'face', actor: 'pip', facing: 'left' },
    { kind: 'face', actor: 'tanner', facing: 'right' },
    { kind: 'say', dialogueId: 'lamp_nothing' },
    { kind: 'face', actor: 'pip', facing: 'up' },
    { kind: 'face', actor: 'tanner', facing: 'up' },
    { kind: 'wait', ms: 400 },
    // The lamp comes on and the beam swings out over the sea, blowing the fog away...
    { kind: 'light', light: 'lamp', on: true },
    { kind: 'pan', to: 'hill', ms: 2000, async: true },
    { kind: 'fog-lift', ms: 4200, async: true },
    { kind: 'night', amount: 0.75, ms: 4200, async: true },
    { kind: 'beam', from: 150, to: 360, ms: 4600 },
    // ...and straight in at a bedroom window far off to the east.
    { kind: 'wait', ms: 500 },
    { kind: 'pan', to: 'lamp-yard', ms: 1200 },
    { kind: 'say', dialogueId: 'lamp_morty' },
    { kind: 'beam', from: 360, to: 1170, ms: 13000, sparesTower: true, async: true },
    { kind: 'night', amount: 0.55, ms: 5000, async: true },
    { kind: 'wait', ms: 1600 },
    { kind: 'pan', to: 'village', ms: 3600 },
    { kind: 'wait', ms: 5000 },
    { kind: 'fade-out', ms: 1200 },
  ],
};
