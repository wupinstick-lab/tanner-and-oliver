import type { BoyId } from './GameState';
import type { GameMode } from './GameStateMachine';
import type { ItemId } from '../data/items';
import type { DialogueId } from '../data/dialogue';
import type { SpeakerId } from '../data/speakers';
import type { ChestContents } from '../data/chests';
import type { FlagName } from '../data/flags';

/** Every event the game's systems use to talk to each other, with its payload. */
export interface GameEvents {
  item_collected: { id: ItemId };
  /** A chest was opened; the HUD shows what was inside. */
  chest_opened: { contents: ChestContents };
  enemy_died: { enemyId: string };
  /** The lantern lit a torch (its world flag is now set). */
  torch_lit: { flag: FlagName };
  room_entered: { room: string };
  dialogue_started: { dialogueId: DialogueId };
  /** Who is talking right now (their line is typing out), or null when nobody is. */
  dialogue_speaking: { speaker: SpeakerId | null };
  dialogue_finished: { dialogueId: DialogueId };
  boy_swapped: { active: BoyId };
  boy_hurt: { boy: BoyId; damage: number };
  stats_changed: undefined;
  mode_changed: { from: GameMode; to: GameMode };
}

type Handler<T> = (payload: T) => void;

/** Small typed event bus, kept free of Phaser so it can be unit-tested. */
export class EventBus<Events extends object> {
  private handlers = new Map<keyof Events, Set<Handler<never>>>();

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    set.add(handler as Handler<never>);
    return () => this.off(event, handler);
  }

  off<K extends keyof Events>(event: K, handler: Handler<Events[K]>): void {
    this.handlers.get(event)?.delete(handler as Handler<never>);
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    // Copy so handlers can unsubscribe while being called.
    for (const handler of [...(this.handlers.get(event) ?? [])]) {
      (handler as Handler<Events[K]>)(payload);
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}
