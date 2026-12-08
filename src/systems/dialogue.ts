import { setFlag, type BoyId, type GameState } from '../core/GameState';
import type { Conversation, DialogueId, DialogueLine, DialogueVariant } from '../data/dialogue';
import type { SpeakerId } from '../data/speakers';

/** A line ready to show: who says it, already wrapped into rows for the box. */
export interface ResolvedLine {
  speaker: SpeakerId;
  rows: string[];
}

export interface DialogueOptions {
  charsPerSecond: number;
  maxChars: number;
}

/** What pressing Interact did. */
export type AdvanceResult = 'revealed' | 'next' | 'finished';

/**
 * Greedy word wrap for a fixed-width font. Wrapping before typing means a word never
 * starts on one row and jumps to the next halfway through. Words longer than a row
 * are split.
 */
export function wrapText(text: string, maxChars: number): string[] {
  const rows: string[] = [];
  let row = '';
  for (const word of text.split(/\s+/).filter((w) => w.length > 0)) {
    let rest = word;
    while (rest.length > maxChars) {
      if (row) rows.push(row);
      rows.push(rest.slice(0, maxChars));
      rest = rest.slice(maxChars);
      row = '';
    }
    if (!row) row = rest;
    else if (row.length + 1 + rest.length <= maxChars) row += ` ${rest}`;
    else {
      rows.push(row);
      row = rest;
    }
  }
  if (row) rows.push(row);
  return rows;
}

/** Picks the leading boy's version of his lines. */
export function resolveLine(
  line: DialogueLine,
  activeBoy: BoyId,
): { speaker: SpeakerId; text: string } {
  if ('byBoy' in line) return { speaker: activeBoy, text: line.byBoy[activeBoy] };
  return line;
}

/**
 * The conversation actually said for a `dialogue_id`: the first of its variants whose flag
 * is set, or the id itself (see DIALOGUE_VARIANTS).
 */
export function resolveDialogue(
  id: DialogueId,
  variants: Partial<Record<DialogueId, readonly DialogueVariant[]>>,
  hasFlag: (flag: DialogueVariant['when']) => boolean,
): DialogueId {
  return variants[id]?.find((v) => hasFlag(v.when))?.use ?? id;
}

/** Sets the conversation's world flag (if any) once it has been read to the end. */
export function finishConversation(state: GameState, conversation: Conversation): void {
  if (conversation.setsFlag) setFlag(state, conversation.setsFlag);
}

/** Steps through one conversation: types each line out, then waits for Interact. */
export class DialogueRunner {
  readonly conversation: Conversation;
  private readonly lines: ResolvedLine[];
  private readonly charsPerMs: number;
  private index = 0;
  /** Characters typed so far on the current line (fractional between frames). */
  private typed = 0;
  private done = false;

  constructor(conversation: Conversation, activeBoy: BoyId, options: DialogueOptions) {
    if (conversation.lines.length === 0) throw new Error('A conversation needs at least one line');
    this.conversation = conversation;
    this.charsPerMs = options.charsPerSecond / 1000;
    this.lines = conversation.lines.map((line) => {
      const { speaker, text } = resolveLine(line, activeBoy);
      return { speaker, rows: wrapText(text, options.maxChars) };
    });
  }

  get line(): ResolvedLine {
    const line = this.lines[this.index];
    if (!line) throw new Error(`No dialogue line ${this.index}`);
    return line;
  }

  get finished(): boolean {
    return this.done;
  }

  get lineComplete(): boolean {
    return this.typed >= this.lineLength;
  }

  get hasMoreLines(): boolean {
    return this.index < this.lines.length - 1;
  }

  /** The rows typed so far; the last one may be partly typed. */
  get visibleRows(): string[] {
    let left = Math.floor(this.typed);
    const visible: string[] = [];
    for (const row of this.line.rows) {
      if (left <= 0) break;
      visible.push(row.slice(0, left));
      left -= row.length;
    }
    return visible;
  }

  /** Types more letters; delta is in milliseconds so speed doesn't depend on frame rate. */
  update(deltaMs: number): void {
    if (this.done) return;
    this.typed = Math.min(this.lineLength, this.typed + deltaMs * this.charsPerMs);
  }

  /** Interact: finish typing the line, else go to the next line, else end. */
  advance(): AdvanceResult {
    if (!this.lineComplete) {
      this.typed = this.lineLength;
      return 'revealed';
    }
    if (this.hasMoreLines) {
      this.index += 1;
      this.typed = 0;
      return 'next';
    }
    this.done = true;
    return 'finished';
  }

  private get lineLength(): number {
    return this.line.rows.reduce((sum, row) => sum + row.length, 0);
  }
}
