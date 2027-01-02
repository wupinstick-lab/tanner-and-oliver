import { SMALL_KEY_ICON, SMALL_KEY_NAME } from './dungeons';
import { HEART_PIECE_ICON } from './heartPieces';
import type { ItemId } from './items';

/** The shine an item on the ground plays now and then to catch the eye. */
export interface PickupShine {
  /** One-row sheet in public/assets/sprites (listed in SPRITE_SHEETS). */
  sheet: string;
  /** Time between shines. */
  everyMs: number;
}

/**
 * Something lying in a room that a boy picks up by walking over it. Placed in Tiled as a
 * `pickup` object with a `pickup_id`. One pickup can give several items.
 */
export interface PickupDef {
  /** What it's called in the "You got ...!" banner when taken from a pedestal. */
  name: string;
  /** Items it gives. It stays in the room until the team owns all of them. */
  items: readonly ItemId[];
  /** Its picture, `public/assets/sprites/<icon>.png`, centred on the map point. */
  icon: string;
  /** Square area around the centre that the leader walks into to pick it up (px). */
  size: number;
  /** Distance from the centre down to where it touches the ground, for its shadow (px). */
  groundY: number;
  shine?: PickupShine;
  /**
   * A small key of the room's dungeon instead of items (`items` is empty). Placed with a
   * `flag`, so it's picked up only once.
   */
  smallKey?: true;
  /**
   * One more heart, all hearts filled (`items` is empty). Placed with a `flag`, so it's
   * picked up only once.
   */
  heartContainer?: true;
  /**
   * A piece of heart: every fourth makes one more heart (`items` is empty). Placed with a
   * `heart_piece_...` flag; held up with its own banner (src/systems/heartPieces.ts).
   */
  heartPiece?: true;
  /** A treasure: the leader holds it up with "You got ...!", like a chest's. */
  holdUp?: true;
  /**
   * A handful of bombs (`items` is empty), never past the bag's size; left lying while the
   * bag is full. Only there once the team has bombs. Placed with no flag; with `respawn_ms`
   * it comes back that long after it's taken.
   */
  bombs?: number;
  /**
   * Half-hearts it fills (`items` is empty); left lying while the team is at full health.
   * Placed like bombs, with no flag.
   */
  heals?: number;
}

/** How long one shine takes to play: 4 frames. */
export const PICKUP_SHINE_FPS = 12;

/** The Glow Stone's glow loop (9 frames from the Dungeon pack's crystals), a little slower. */
export const GLOW_STONE_GLOW_FPS = 10;

export const PICKUPS = {
  /** The Hero's Gear (docs/STORY.md Quest 1), on the pedestal in the Hero's Shrine. */
  'sword-and-shield': {
    name: 'Sword and Shield',
    items: ['sword', 'shield'],
    icon: 'item-sword-and-shield',
    size: 16,
    groundY: 8,
    shine: { sheet: 'item-sword-and-shield-shine', everyMs: 2500 },
  },
  /**
   * The Lantern. Pip gives it in Quest 2 (docs/STORY.md); until then it lies in the test
   * room so dark rooms and torches can be tried. Owning it is enough: nobody holds it.
   */
  lantern: { name: 'Lantern', items: ['lantern'], icon: 'item-lantern', size: 16, groundY: 7 },
  /** A small key lying in a room (Thornroot room 6: on the island, fetched by boomerang). */
  'small-key': {
    name: SMALL_KEY_NAME,
    items: [],
    icon: SMALL_KEY_ICON,
    size: 16,
    groundY: 7,
    smallKey: true,
  },
  /**
   * Glow Stone 1: King Croakwart coughs it up when he's beaten (docs/STORY.md Dungeon 1).
   * The Dungeon pack's crystal in Thornroot green (assets-source/objects/glow-stones/
   * crystals.py), glowing and sparkling now and then.
   */
  'glow-stone-1': {
    name: 'Glow Stone',
    items: ['glow_stone_1'],
    icon: 'glow-stone-1',
    size: 16,
    groundY: 15,
    shine: { sheet: 'glow-stone-1-glow', everyMs: 2000 },
    holdUp: true,
  },
  /** Glow Stone 2: Rocktopus coughs it up (docs/STORY.md Dungeon 2), in mine cyan. */
  'glow-stone-2': {
    name: 'Glow Stone',
    items: ['glow_stone_2'],
    icon: 'glow-stone-2',
    size: 16,
    groundY: 15,
    shine: { sheet: 'glow-stone-2-glow', everyMs: 2000 },
    holdUp: true,
  },
  /** A boss's reward: one more heart (the Exterior pack's heart container icon). */
  'heart-container': {
    name: 'Heart Container',
    items: [],
    icon: 'heart-container',
    size: 16,
    groundY: 7,
    heartContainer: true,
    holdUp: true,
  },
  /** A quarter of a heart (docs/plans/collectibles.md). */
  'heart-piece': {
    name: 'Piece of Heart',
    items: [],
    icon: HEART_PIECE_ICON,
    size: 16,
    groundY: 7,
    heartPiece: true,
  },
  /** Five bombs (the bomb icon with a 5 on it, assets-source/items/bomb/pickup5.py). */
  'bombs-5': {
    name: 'Bombs',
    items: [],
    icon: 'pickup-bombs-5',
    size: 16,
    groundY: 8,
    bombs: 5,
  },
  /** A heart lying ready in a boss's room (Morty's roof). */
  heart: { name: 'Heart', items: [], icon: 'heart-full', size: 14, groundY: 6, heals: 2 },
} as const satisfies Record<string, PickupDef>;

export type PickupId = keyof typeof PICKUPS;
