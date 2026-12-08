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
}

/** How long one shine takes to play: 4 frames. */
export const PICKUP_SHINE_FPS = 12;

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
} as const satisfies Record<string, PickupDef>;

export type PickupId = keyof typeof PICKUPS;
