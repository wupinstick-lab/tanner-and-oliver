import type { FlagName } from './flags';
import type { HintId } from './hints';
import { BOMB_COUNTER, BOMB_START_MAX } from './bombs';

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  /** Flag set when the item is first obtained. */
  flag: FlagName;
  /** Texture key of its picture, `public/assets/sprites/<icon>.png`, for items that have one. */
  icon?: string;
  /** A control hint shown once it's been held up (how to use it). */
  hint?: HintId;
  /**
   * For a key that opens one lock: that lock's flag. Once it's set the key has done its job
   * and isn't listed any more. Its own `flag` stays set, since dialogue reads it.
   */
  usedUpBy?: FlagName;
  /** Can be put on the Item button (picked on the Pause screen). */
  usable?: boolean;
  /**
   * An item used up a piece at a time (bombs): the counter in `GameState.counters` holding
   * how many are left, filled to `amount` when the item is first found. The HUD shows it.
   */
  count?: { counter: string; amount: number };
}

/** Master item list from docs/STORY.md. */
export const ITEMS = {
  shrine_key: {
    id: 'shrine_key',
    name: 'Shrine Key',
    description: 'Opens the Hero’s Shrine. Slightly chicken-flavored.',
    flag: 'has_shrine_key',
    icon: 'item-shrine-key',
    usedUpBy: 'shrine_unlocked',
  },
  sword: {
    id: 'sword',
    name: 'Sword',
    description: 'Attack and cut vines.',
    flag: 'has_sword',
    icon: 'item-hero-sword',
  },
  shield: {
    id: 'shield',
    name: 'Shield',
    description: 'Block and reflect magic.',
    flag: 'has_shield',
    icon: 'item-hero-shield',
  },
  boomerang: {
    id: 'boomerang',
    name: 'Boomerang',
    description: 'Hits far switches, stuns enemies, fetches items.',
    flag: 'has_boomerang',
    icon: 'item-boomerang',
    hint: 'item',
    usable: true,
  },
  croak_key: {
    id: 'croak_key',
    name: 'Croak Key',
    description: 'Opens the big door in Thornroot Hollow. Wears a tiny crown.',
    flag: 'has_croak_key',
    icon: 'item-croak-key',
    usedUpBy: 'door_thornroot_snappers_north',
  },
  glow_stone_1: {
    id: 'glow_stone_1',
    name: 'Glow Stone',
    description: 'The first of the three. King Croakwart says it kept him up all night.',
    flag: 'glowstone_1',
    icon: 'item-glow-stone',
    usedUpBy: 'lamp_lit',
  },
  lantern: {
    id: 'lantern',
    name: 'Lantern',
    description: 'Lights up dark places. Powered by fireflies.',
    flag: 'has_lantern',
    icon: 'item-lantern',
  },
  bombs: {
    id: 'bombs',
    name: 'Bombs',
    description: 'Blow open cracked walls and boulders.',
    flag: 'has_bombs',
    icon: 'item-bombs',
    hint: 'bombs',
    usable: true,
    count: { counter: BOMB_COUNTER, amount: BOMB_START_MAX },
  },
  tentacle_key: {
    id: 'tentacle_key',
    name: 'Tentacle Key',
    description: 'Opens the big door in the Gloomstone Mines. It wiggles a bit.',
    flag: 'has_tentacle_key',
    icon: 'item-tentacle-key',
    usedUpBy: 'door_gloomstone_beetles_north',
  },
  hat_key: {
    id: 'hat_key',
    name: 'Hat Key',
    description: "Opens the big door in Morty's Cloud Tower. Even his key has a hat.",
    flag: 'has_hat_key',
    icon: 'item-hat-key',
    usedUpBy: 'door_tower_landing_north',
  },
  glow_stone_2: {
    id: 'glow_stone_2',
    name: 'Glow Stone',
    description: 'The second of the three. Rocktopus was using it as a night light.',
    flag: 'glowstone_2',
    icon: 'item-glow-stone-2',
    usedUpBy: 'lamp_lit',
  },
  glow_stone_3: {
    id: 'glow_stone_3',
    name: 'Glow Stone',
    description: 'The last of the three. Morty handed it over himself. He even dusted it.',
    flag: 'glowstone_3',
    icon: 'item-glow-stone-3',
    usedUpBy: 'lamp_lit',
  },
} as const satisfies Record<string, ItemDef>;

export type ItemId = keyof typeof ITEMS;

export function isItemId(value: string): value is ItemId {
  return Object.hasOwn(ITEMS, value);
}
