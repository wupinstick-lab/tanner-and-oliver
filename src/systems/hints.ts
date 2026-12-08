import type { BoyId } from '../core/GameState';
import type { HintAction, HintDef } from '../data/hints';

/**
 * A short list of control hints shown one at a time. Each one stays up until the player
 * does what it says; hints for the other boy's ability are skipped when it's their turn.
 */
export class HintQueue<Id extends string> {
  private waiting: Id[] = [];
  private shown: Id | null = null;

  constructor(private readonly defs: Record<Id, HintDef>) {}

  get current(): Id | null {
    return this.shown;
  }

  /** Replaces any hints still waiting and shows the first that fits the leader. */
  show(ids: readonly Id[], leader: BoyId): void {
    this.waiting = [...ids];
    this.shown = null;
    this.next(leader);
  }

  /** The player did something: the hint goes away if that's what it asked for. */
  did(action: HintAction, leader: BoyId): void {
    if (this.shown === null || this.defs[this.shown].doneBy !== action) return;
    this.shown = null;
    this.next(leader);
  }

  clear(): void {
    this.waiting = [];
    this.shown = null;
  }

  private next(leader: BoyId): void {
    while (this.waiting.length > 0) {
      const id = this.waiting.shift() as Id;
      const only = this.defs[id].onlyIfLeader;
      if (only === undefined || only === leader) {
        this.shown = id;
        return;
      }
    }
  }
}

/** The hint as a keyboard player reads it. */
export function keyboardHintText(def: HintDef): string {
  return `${def.keys}: ${def.text}`;
}

/** The hint's words for touch players; a button icon is drawn before them when there is one. */
export function touchHintText(def: HintDef): string {
  return def.touchLabel ? `${def.touchLabel}: ${def.text}` : def.text;
}
