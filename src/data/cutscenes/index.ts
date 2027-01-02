import { LAMP_LIT } from './lamp-lit';
import { PROLOGUE_STORM } from './prologue-storm';
import type { CutsceneDef } from './types';

/** Every cutscene, by id. */
export const CUTSCENES = {
  prologue_storm: PROLOGUE_STORM,
  lamp_lit: LAMP_LIT,
} as const satisfies Record<string, CutsceneDef>;

export type CutsceneId = keyof typeof CUTSCENES;

export type { CutsceneActor, CutsceneDef, CutsceneLight, CutsceneStep } from './types';
