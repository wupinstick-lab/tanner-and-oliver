import { SAVE_KEY, SAVE_VERSION } from '../data/constants';
import { createNewGameState, type GameState } from './GameState';
import { isFlagName } from '../data/flags';
import { isItemId } from '../data/items';

/** The subset of the Web Storage API we use, so tests can pass a fake. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

interface SaveFile {
  version: number;
  state: GameState;
}

type Migration = (state: Record<string, unknown>) => Record<string, unknown>;

/**
 * MIGRATIONS[n] upgrades a version-n save to version n+1.
 * When SAVE_VERSION is bumped, add the matching migration here.
 */
const MIGRATIONS: Record<number, Migration> = {
  1: giveShieldWithSword,
  2: skipPrologue,
  3: moveIntoPinebrook,
  4: wakeAtRedrawnEntrance,
  5: equipBoomerang,
};

/**
 * Version 1 → 2. Before the Hero's Gear pickup, the test room had a sword on its own, so
 * old saves can have the sword without the shield. The two now always come together, and
 * a team with only the sword looked fully armed while the gear still lay on the ground.
 */
export function giveShieldWithSword(state: Record<string, unknown>): Record<string, unknown> {
  const { inventory, flags } = state;
  if (!Array.isArray(inventory) || !inventory.includes('sword') || inventory.includes('shield')) {
    return state;
  }
  const oldFlags = typeof flags === 'object' && flags !== null ? flags : {};
  return {
    ...state,
    inventory: [...(inventory as unknown[]), 'shield'],
    flags: { ...oldFlags, has_shield: true },
  };
}

/**
 * Version 2 → 3. The Prologue (storm, treehouse, tutorial) came after these saves were
 * made, so their players are already past it: they keep playing where they were instead
 * of being sent back to the treehouse.
 */
export function skipPrologue(state: Record<string, unknown>): Record<string, unknown> {
  const { flags } = state;
  const oldFlags = typeof flags === 'object' && flags !== null ? flags : {};
  return { ...state, flags: { ...oldFlags, prologue_done: true } };
}

/**
 * Version 3 → 4. Quest 1 brought Pinebrook Village, the Whispering Woods and the Hero's
 * Shrine, and the test rooms can no longer be reached. Saves left in a test room wake up in
 * the village (at its default spawn). Teams that already found the sword and shield in the
 * test room are past Quest 1: they get the Shrine Key and its flags, so the shrine stands
 * open and empty and nobody asks them to chase the chicken.
 */
export function moveIntoPinebrook(state: Record<string, unknown>): Record<string, unknown> {
  const { room, inventory, flags } = state;
  const out = { ...state };
  if (typeof room === 'string' && room.startsWith('test-')) {
    out.room = 'pinebrook-village';
    // Not a walkable spot, so the game uses the village's default spawn.
    out.position = { x: -1, y: -1 };
  }
  if (!Array.isArray(inventory) || !inventory.includes('sword')) return out;
  const oldFlags = typeof flags === 'object' && flags !== null ? flags : {};
  out.inventory = inventory.includes('shrine_key') ? inventory : [...inventory, 'shrine_key'];
  out.flags = { ...oldFlags, ...QUEST_1_DONE_FLAGS };
  return out;
}

/** The maps the coastal redraw laid out afresh (version 5). */
const REDRAWN_ROOMS: readonly unknown[] = [
  'treehouse-yard',
  'pinebrook-village',
  'farm-fields',
  'whispering-woods',
];

/**
 * Version 4 → 5. These maps were repainted as a coast, with their fences, cliffs and trees in
 * new places. An old spot could now be open ground with no way out, so saves left in one of
 * them wake up at its default spawn instead.
 */
export function wakeAtRedrawnEntrance(state: Record<string, unknown>): Record<string, unknown> {
  if (!REDRAWN_ROOMS.includes(state.room)) return state;
  return { ...state, position: { x: -1, y: -1 } };
}

/**
 * Version 5 → 6. The Item button's item became a choice (the boomerang or the bombs), saved
 * as `equipped`. Until then it was always the boomerang, so teams that own it keep it there.
 */
export function equipBoomerang(state: Record<string, unknown>): Record<string, unknown> {
  const { inventory } = state;
  const owned = Array.isArray(inventory) && inventory.includes('boomerang');
  return { ...state, equipped: owned ? 'boomerang' : null };
}

const QUEST_1_DONE_FLAGS = {
  has_shrine_key: true,
  quest1_started: true,
  shrine_unlocked: true,
  puzzle_whispering_woods_shrine_stone: true,
  puzzle_heros_shrine_trial: true,
  gate_heros_shrine_slimes: true,
  trigger_pinebrook_farm: true,
  trigger_whispering_woods_stone: true,
  trigger_heros_shrine_trial: true,
  trigger_heros_shrine_slimes: true,
  trigger_heros_shrine_altar: true,
};

export class SaveSystem {
  constructor(
    private readonly storage: StorageLike | null = defaultStorage(),
    private readonly key = SAVE_KEY,
    private readonly migrations: Record<number, Migration> = MIGRATIONS,
    private readonly version = SAVE_VERSION,
  ) {}

  /** Returns true on success; never throws, so the game runs without storage. */
  save(state: GameState): boolean {
    if (!this.storage) return false;
    const file: SaveFile = { version: this.version, state };
    try {
      this.storage.setItem(this.key, JSON.stringify(file));
      return true;
    } catch (err) {
      console.warn('Save failed', err);
      return false;
    }
  }

  /** Returns the saved state, or null if there is none or it can't be read. */
  load(): GameState | null {
    let raw: string | null;
    try {
      raw = this.storage?.getItem(this.key) ?? null;
    } catch (err) {
      console.warn('Load failed', err);
      return null;
    }
    if (raw === null) return null;
    return parseSave(raw, this.migrations, this.version);
  }

  hasSave(): boolean {
    return this.load() !== null;
  }

  clear(): void {
    try {
      this.storage?.removeItem(this.key);
    } catch (err) {
      console.warn('Clearing save failed', err);
    }
  }
}

export function parseSave(
  raw: string,
  migrations: Record<number, Migration> = MIGRATIONS,
  version = SAVE_VERSION,
): GameState | null {
  let file: unknown;
  try {
    file = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(file) || typeof file.version !== 'number' || !isRecord(file.state)) return null;
  // A save from a newer build can't be understood safely.
  if (file.version > version) return null;

  let state: Record<string, unknown> = file.state;
  for (let v = file.version; v < version; v++) {
    const migrate = migrations[v];
    if (!migrate) return null;
    state = migrate(state);
  }
  // Fill any missing fields from a fresh state so partial saves stay playable.
  return dropUnknown({ ...createNewGameState(), ...(state as Partial<GameState>) });
}

/**
 * Drops items and flags this build doesn't know (renamed or removed since the save was
 * made, or a hand-edited save), so nothing downstream meets an id it can't look up.
 */
function dropUnknown(state: GameState): GameState {
  const inventory: unknown = state.inventory;
  const flags: unknown = state.flags;
  const equipped: unknown = state.equipped;
  state.equipped = typeof equipped === 'string' && isItemId(equipped) ? equipped : null;
  state.inventory = Array.isArray(inventory)
    ? inventory.filter(
        (id): id is GameState['inventory'][number] => typeof id === 'string' && isItemId(id),
      )
    : [];
  state.flags = isRecord(flags)
    ? Object.fromEntries(
        Object.entries(flags).filter(([name, on]) => isFlagName(name) && typeof on === 'boolean'),
      )
    : {};
  return state;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    // Some browsers throw just for touching localStorage when it's disabled.
    return null;
  }
}
