import type { BoyId } from '../../core/GameState';
import type { CutsceneId } from '../cutscenes';
import type { FlagName } from '../flags';
import type { ItemId } from '../items';
import type { SpeakerId } from '../speakers';

/** One text box said by one speaker. Keep it to 1–2 short sentences (docs/STORY.md). */
export interface SpokenLine {
  speaker: SpeakerId;
  text: string;
}

/** A line said by whichever boy is leading, with a version for each boy's personality. */
export interface ActiveBoyLine {
  byBoy: Record<BoyId, string>;
}

export type DialogueLine = SpokenLine | ActiveBoyLine;

export interface Conversation {
  lines: readonly DialogueLine[];
  /** World flag set when the conversation ends (for quests). Must be listed in FLAGS. */
  setsFlag?: FlagName;
  /**
   * An item the speaker hands over when the conversation ends (Pip's lantern). The leader
   * holds it up with the "You got" banner, as from a chest.
   */
  givesItem?: ItemId;
  /** A cutscene that starts once the conversation ends (Pip putting the Glow Stones back). */
  startsCutscene?: CutsceneId;
}
