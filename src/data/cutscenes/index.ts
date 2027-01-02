import { FIREWORKS, ONE_WEEK_LATER } from './festival';
import { LAMP_LIT } from './lamp-lit';
import { PROLOGUE_STORM } from './prologue-storm';
import type { CutsceneDef } from './types';

/** Every cutscene, by id. */
export const CUTSCENES = {
  prologue_storm: PROLOGUE_STORM,
  lamp_lit: LAMP_LIT,
  one_week_later: ONE_WEEK_LATER,
  fireworks: FIREWORKS,
} as const satisfies Record<CutsceneId, CutsceneDef>;

export type CutsceneId = 'prologue_storm' | 'lamp_lit' | 'one_week_later' | 'fireworks';

export type {
  CutsceneActor,
  CutsceneDef,
  CutsceneLight,
  CutsceneNext,
  CutsceneStep,
} from './types';
