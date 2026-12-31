import { DARK_ROOM_BLOCKED } from './dark-room';
import {
  BIG_DOOR_LOCKED,
  HOLLOW_ARRIVE,
  KEY_DOOR_LOCKED,
  THORNROOT_GATE,
  THORNROOT_HUB,
  THORNROOT_BRIDGE,
  THORNROOT_POND,
  CROAKWART_DEFEATED,
  GRANDPA_AFTER_D1,
  THORNROOT_ISLAND,
  THORNROOT_SNAPPERS,
} from './dungeon1';
import {
  GLOOMSTONE_BEETLES,
  GLOOMSTONE_BIG_DOOR_LOCKED,
  GLOOMSTONE_CAVE,
  GLOOMSTONE_CRUMBLE,
  GLOOMSTONE_GATE,
  GLOOMSTONE_JUNCTION_SIGN,
  GRANDPA_AFTER_D2,
  PIP_AFTER_D2,
  ROCKTOPUS_DEFEATED,
} from './dungeon2';
import {
  FIRST_WISP,
  FOGGY_PASS_ARRIVE,
  FOGGY_PEAK_ARRIVE,
  PEAK_FOG_LIFTED,
  TOWER_DOOR,
} from './foggy';
import {
  COVE_BOTTLE,
  COVE_CRACK,
  COVE_CRACK_BOMBS,
  COVE_ROWBOAT,
  LOOKOUT_BOOK,
  LOOKOUT_TELESCOPE,
  LOOKOUT_TELESCOPE_SHIP,
  MORTY_LOOKOUT_ARRIVE,
  PEBBLE_COVE_ARRIVE,
} from './coast';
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
import {
  BAKER,
  BAKERY_DOOR,
  CHICKEN_CAUGHT,
  FARMER,
  FARMER_THANKS,
  FOUNTAIN,
  GRANDPA_AFTER_GEAR,
  GRANDPA_GOT_KEY,
  GRANDPA_QUEST,
  GRANDPA_WAITING,
  HEN,
  PINEBROOK_ARRIVE,
  PINEBROOK_FARM_GATE,
  SHOPKEEPER,
  SHOP_HOUSE_DOOR,
  SHRINE_ALTAR,
  SHRINE_GEAR,
  SHRINE_LOCKED,
  SHRINE_OPENED,
  SHRINE_SLIMES,
  SHRINE_TRIAL,
  SIGN_CROPS,
  SIGN_FARM,
  SIGN_HOLLOW,
  SIGN_LIGHTHOUSE_HILL,
  SIGN_SHRINE,
  SIGN_VILLAGE,
  SIGN_WOODS,
  SIGN_WOODS_INSIDE,
  WOODS_HUGE_STONE,
} from './quest1';
import {
  FIREFLIES_ALL,
  FIREFLY_FIRST,
  FIREFLY_MEADOW_ARRIVE,
  GRANDPA_AFTER_LANTERN,
  PIP_AFTER,
  PIP_LANTERN,
  PIP_WAITING,
  LIGHTHOUSE_DOOR,
  TRAIL_PASS_FOG,
  PIP,
  SIGN_LIGHTHOUSE_HILL_OPEN,
} from './quest2';
import type { Conversation } from './types';
import type { FlagName } from '../flags';

/** Every conversation, keyed by the `dialogue_id` that NPCs and triggers refer to. */
export const DIALOGUES = {
  grandpa_intro: GRANDPA_INTRO,
  dark_room_blocked: DARK_ROOM_BLOCKED,
  key_door_locked: KEY_DOOR_LOCKED,
  big_door_locked: BIG_DOOR_LOCKED,
  prologue_storm_gloat: PROLOGUE_STORM_GLOAT,
  prologue_storm_interrupted: PROLOGUE_STORM_INTERRUPTED,
  prologue_storm_gloom: PROLOGUE_STORM_GLOOM,
  prologue_morning: PROLOGUE_MORNING,
  treehouse_window: TREEHOUSE_WINDOW,
  treehouse_rules: TREEHOUSE_RULES,
  treehouse_snacks: TREEHOUSE_SNACKS,
  treehouse_boulder: TREEHOUSE_BOULDER,
  treehouse_creek: TREEHOUSE_CREEK,
  pinebrook_arrive: PINEBROOK_ARRIVE,
  pinebrook_farm_gate: PINEBROOK_FARM_GATE,
  grandpa: GRANDPA_QUEST,
  grandpa_waiting: GRANDPA_WAITING,
  grandpa_got_key: GRANDPA_GOT_KEY,
  grandpa_after_gear: GRANDPA_AFTER_GEAR,
  farmer: FARMER,
  farmer_thanks: FARMER_THANKS,
  chicken_caught: CHICKEN_CAUGHT,
  baker: BAKER,
  shopkeeper: SHOPKEEPER,
  hen: HEN,
  sign_village: SIGN_VILLAGE,
  sign_woods: SIGN_WOODS,
  sign_farm: SIGN_FARM,
  sign_crops: SIGN_CROPS,
  sign_lighthouse_hill: SIGN_LIGHTHOUSE_HILL,
  fountain: FOUNTAIN,
  bakery_door: BAKERY_DOOR,
  shop_house_door: SHOP_HOUSE_DOOR,
  sign_shrine: SIGN_SHRINE,
  sign_hollow: SIGN_HOLLOW,
  hollow_arrive: HOLLOW_ARRIVE,
  thornroot_gate: THORNROOT_GATE,
  thornroot_hub: THORNROOT_HUB,
  thornroot_snappers: THORNROOT_SNAPPERS,
  thornroot_island: THORNROOT_ISLAND,
  thornroot_bridge: THORNROOT_BRIDGE,
  thornroot_pond: THORNROOT_POND,
  gloomstone_gate: GLOOMSTONE_GATE,
  gloomstone_junction_sign: GLOOMSTONE_JUNCTION_SIGN,
  gloomstone_crumble: GLOOMSTONE_CRUMBLE,
  gloomstone_beetles: GLOOMSTONE_BEETLES,
  gloomstone_big_door_locked: GLOOMSTONE_BIG_DOOR_LOCKED,
  gloomstone_cave: GLOOMSTONE_CAVE,
  rocktopus_defeated: ROCKTOPUS_DEFEATED,
  grandpa_after_d2: GRANDPA_AFTER_D2,
  pip_after_d2: PIP_AFTER_D2,
  croakwart_defeated: CROAKWART_DEFEATED,
  grandpa_after_d1: GRANDPA_AFTER_D1,
  sign_woods_inside: SIGN_WOODS_INSIDE,
  woods_huge_stone: WOODS_HUGE_STONE,
  shrine_locked: SHRINE_LOCKED,
  shrine_opened: SHRINE_OPENED,
  shrine_trial: SHRINE_TRIAL,
  shrine_altar: SHRINE_ALTAR,
  shrine_gear: SHRINE_GEAR,
  shrine_slimes: SHRINE_SLIMES,
  sign_lighthouse_hill_open: SIGN_LIGHTHOUSE_HILL_OPEN,
  pip: PIP,
  pip_waiting: PIP_WAITING,
  pip_lantern: PIP_LANTERN,
  pip_after: PIP_AFTER,
  grandpa_after_lantern: GRANDPA_AFTER_LANTERN,
  firefly_meadow_arrive: FIREFLY_MEADOW_ARRIVE,
  firefly_first: FIREFLY_FIRST,
  fireflies_all: FIREFLIES_ALL,
  lighthouse_door: LIGHTHOUSE_DOOR,
  trail_pass_fog: TRAIL_PASS_FOG,
  pebble_cove_arrive: PEBBLE_COVE_ARRIVE,
  cove_rowboat: COVE_ROWBOAT,
  cove_bottle: COVE_BOTTLE,
  cove_crack: COVE_CRACK,
  cove_crack_bombs: COVE_CRACK_BOMBS,
  morty_lookout_arrive: MORTY_LOOKOUT_ARRIVE,
  lookout_telescope: LOOKOUT_TELESCOPE,
  lookout_telescope_ship: LOOKOUT_TELESCOPE_SHIP,
  lookout_book: LOOKOUT_BOOK,
  foggy_pass_arrive: FOGGY_PASS_ARRIVE,
  foggy_peak_arrive: FOGGY_PEAK_ARRIVE,
  tower_door: TOWER_DOOR,
  first_wisp: FIRST_WISP,
  peak_fog_lifted: PEAK_FOG_LIFTED,
} as const satisfies Record<string, Conversation>;

export type DialogueId = keyof typeof DIALOGUES;

/** Says something else once a flag is set. */
export interface DialogueVariant {
  when: FlagName;
  use: DialogueId;
}

/**
 * What NPCs say as the story moves on: for a `dialogue_id`, the first variant whose flag is
 * set is said instead (so list the latest part of the story first). Maps keep one id per
 * NPC; this is where what they say changes.
 */
export const DIALOGUE_VARIANTS: Partial<Record<DialogueId, readonly DialogueVariant[]>> = {
  grandpa: [
    { when: 'd2_cleared', use: 'grandpa_after_d2' },
    { when: 'has_lantern', use: 'grandpa_after_lantern' },
    { when: 'd1_cleared', use: 'grandpa_after_d1' },
    { when: 'has_sword', use: 'grandpa_after_gear' },
    { when: 'has_shrine_key', use: 'grandpa_got_key' },
    { when: 'quest1_started', use: 'grandpa_waiting' },
  ],
  farmer: [{ when: 'has_shrine_key', use: 'farmer_thanks' }],
  cove_crack: [{ when: 'has_bombs', use: 'cove_crack_bombs' }],
  lookout_telescope: [{ when: 'heart_piece_morty_lookout_rock', use: 'lookout_telescope_ship' }],
  sign_lighthouse_hill: [{ when: 'd1_cleared', use: 'sign_lighthouse_hill_open' }],
  pip: [
    { when: 'd2_cleared', use: 'pip_after_d2' },
    { when: 'has_lantern', use: 'pip_after' },
    { when: 'fireflies_all_caught', use: 'pip_lantern' },
    { when: 'quest2_started', use: 'pip_waiting' },
  ],
};

export function isDialogueId(value: string): value is DialogueId {
  return value in DIALOGUES;
}

export type { Conversation, DialogueLine } from './types';
