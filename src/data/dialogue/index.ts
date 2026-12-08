import { DARK_ROOM_BLOCKED } from './dark-room';
import { GRANDPA_INTRO } from './grandpa-bramble';
import {
  PROLOGUE_MORNING,
  PROLOGUE_STORM_GLOAT,
  PROLOGUE_STORM_GLOOM,
  PROLOGUE_STORM_INTERRUPTED,
  TREEHOUSE_BOULDER,
  TREEHOUSE_CREEK,
  TREEHOUSE_RULES,
  TREEHOUSE_SNACKS,
  TREEHOUSE_WINDOW,
} from './prologue';
import type { Conversation } from './types';

/** Every conversation, keyed by the `dialogue_id` that NPCs and triggers refer to. */
export const DIALOGUES = {
  grandpa_intro: GRANDPA_INTRO,
  dark_room_blocked: DARK_ROOM_BLOCKED,
  prologue_storm_gloat: PROLOGUE_STORM_GLOAT,
  prologue_storm_interrupted: PROLOGUE_STORM_INTERRUPTED,
  prologue_storm_gloom: PROLOGUE_STORM_GLOOM,
  prologue_morning: PROLOGUE_MORNING,
  treehouse_window: TREEHOUSE_WINDOW,
  treehouse_rules: TREEHOUSE_RULES,
  treehouse_snacks: TREEHOUSE_SNACKS,
  treehouse_boulder: TREEHOUSE_BOULDER,
  treehouse_creek: TREEHOUSE_CREEK,
} as const satisfies Record<string, Conversation>;

export type DialogueId = keyof typeof DIALOGUES;

export function isDialogueId(value: string): value is DialogueId {
  return value in DIALOGUES;
}

export type { Conversation, DialogueLine } from './types';
