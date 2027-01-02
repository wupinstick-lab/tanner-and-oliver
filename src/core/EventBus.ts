import type { BoyId } from './GameState';
import type { GameMode } from './GameStateMachine';
import type { ItemId } from '../data/items';
import type { CutsceneId } from '../data/cutscenes';
import type { DialogueId } from '../data/dialogue';
import type { SpeakerId } from '../data/speakers';
import type { ChestContents } from '../data/chests';
import type { FlagName } from '../data/flags';
import type { HintAction, HintId } from '../data/hints';

/** Every event the game's systems use to talk to each other, with its payload. */
export interface GameEvents {
  item_collected: { id: ItemId };
  /** A chest was opened; the HUD shows what was inside. */
  chest_opened: { contents: ChestContents };
  /** The boys got something not from a chest (a pedestal, a chicken); the HUD says what. */
  treasure_got: { message: string };
  enemy_died: { enemyId: string };
  /** King Croakwart croaked: this many slimes should hop out beside him. */
  boss_croaked: { x: number; y: number; count: number };
  /** One of Rocktopus's rocks broke here; `bomb` if it had a bomb in it. */
  boss_rock_landed: { x: number; y: number; bomb: boolean };
  /** Rocktopus's ink splatted on the leader: the lantern light shrinks for `ms`. */
  boss_inked: { ms: number };
  /** Morty blew out this many of the room's torches (all of them if it isn't given). */
  boss_blew_out: { count?: number };
  /** A small Gloom slime creeps into Morty's dark here. */
  boss_called_slime: { x: number; y: number };
  /** A boss stops the fight for a line. */
  boss_says: { dialogueId: DialogueId };
  /** A hit puffshroom puffed a spore cloud out at its feet. */
  spores_released: { x: number; y: number };
  /** The lantern lit a torch (its world flag is now set). */
  torch_lit: { flag: FlagName };
  room_entered: { room: string };
  /**
   * Opens the dialogue box. When it closes the game goes back to `returnTo` (Playing unless
   * a cutscene is talking).
   */
  dialogue_started: {
    dialogueId: DialogueId;
    returnTo?: Extract<GameMode, 'Playing' | 'Cutscene'>;
  };
  /** Who is talking right now (their line is typing out), or null when nobody is. */
  dialogue_speaking: { speaker: SpeakerId | null };
  /**
   * `gave` is an item the conversation just handed over (to be held up); `cutscene` is one that
   * starts now.
   */
  dialogue_finished: { dialogueId: DialogueId; gave?: ItemId; cutscene?: CutsceneId };
  /** Close the dialogue box without finishing the conversation (a skipped cutscene). */
  dialogue_cancelled: undefined;
  boy_swapped: { active: BoyId };
  boy_hurt: { boy: BoyId; damage: number };
  /** Show these control hints, one at a time (replacing any still waiting). */
  hints_requested: { hints: HintId[] };
  /** The player just did something a control hint may be waiting for. */
  ability_used: { ability: HintAction };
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
