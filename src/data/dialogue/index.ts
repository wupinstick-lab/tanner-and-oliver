import { GRANDPA_INTRO } from './grandpa-bramble';
import type { Conversation } from './types';

/** Every conversation, keyed by the `dialogue_id` that NPCs and triggers refer to. */
export const DIALOGUES = {
  grandpa_intro: GRANDPA_INTRO,
} as const satisfies Record<string, Conversation>;

export type DialogueId = keyof typeof DIALOGUES;

export function isDialogueId(value: string): value is DialogueId {
  return value in DIALOGUES;
}

export type { Conversation, DialogueLine } from './types';
