import { addItem, setFlag, type BoyId, type GameState } from '../core/GameState';
import type { ItemId } from '../data/items';
import type { Conversation, DialogueId, DialogueLine, DialogueVariant } from '../data/dialogue';
import type { FlagName } from '../data/flags';
import type { SpeakerId } from '../data/speakers';
import { textWidth } from './textWidth';

/** A line ready to show: who says it, already wrapped into rows for the box. */
export interface ResolvedLine {
  speaker: SpeakerId;
  rows: string[];
}

export interface DialogueOptions {
  charsPerSecond: number;
  /** How wide a row may get, in whatever `measure` counts. */
  maxWidth: number;
  /** How wide a piece of text is; the game font in game pixels unless told otherwise. */
  measure?: (text: string) => number;
}

/** What pressing Interact did. */
export type AdvanceResult = 'revealed' | 'next' | 'finished';

/** The longest start of `word` that fits in a row (at least one letter). */
function fittingStart(word: string, maxWidth: number, measure: (text: string) => number): string {
  let end = 1;
  while (end < word.length && measure(word.slice(0, end + 1)) <= maxWidth) end += 1;
  return word.slice(0, end);
}

/**
 * Greedy word wrap. Wrapping before typing means a word never starts on one row and jumps
 * to the next halfway through. Words longer than a row are split.
 */
export function wrapText(
  text: string,
  maxWidth: number,
  measure: (text: string) => number = textWidth,
): string[] {
  const rows: string[] = [];
  let row = '';
  for (const word of text.split(/\s+/).filter((w) => w.length > 0)) {
    let rest = word;
    while (rest.length > 1 && measure(rest) > maxWidth) {
      if (row) rows.push(row);
      const start = fittingStart(rest, maxWidth, measure);
      rows.push(start);
      rest = rest.slice(start.length);
      row = '';
    }
    if (!row) row = rest;
    else if (measure(`${row} ${rest}`) <= maxWidth) row += ` ${rest}`;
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
 * The conversation actually said for a `dialogue_id`: the first of its variants whose flags
 * are all set, or the id itself (see DIALOGUE_VARIANTS).
 */
export function resolveDialogue(
  id: DialogueId,
  variants: Partial<Record<DialogueId, readonly DialogueVariant[]>>,
  hasFlag: (flag: FlagName) => boolean,
): DialogueId {
  const applies = ({ when }: DialogueVariant) =>
    typeof when === 'string' ? hasFlag(when) : when.every((flag) => hasFlag(flag));
  return variants[id]?.find(applies)?.use ?? id;
}

/**
 * Sets the conversation's world flag (if any) once it has been read to the end, and hands
 * over its item. Returns the item if the team didn't have it yet.
 */
export function finishConversation(
  state: GameState,
  conversation: Conversation,
): ItemId | undefined {
  if (conversation.setsFlag) setFlag(state, conversation.setsFlag);
  const item = conversation.givesItem;
  return item && addItem(state, item) ? item : undefined;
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
      return { speaker, rows: wrapText(text, options.maxWidth, options.measure) };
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
