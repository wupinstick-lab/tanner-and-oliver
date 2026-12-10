import type { ItemId } from './items';

/** What a chest holds: one item, or some coins. */
export type ChestContents =
  | { kind: 'item'; item: ItemId }
  | { kind: 'coins'; amount: number }
  /** One of the room's dungeon's small keys. */
  | { kind: 'small_key' };

/**
 * How a chest of one size looks and how big it is. Pictures are in public/assets/sprites
 * (PixelLab, source in assets-source/items/chests/). A chest is placed in Tiled by the
 * middle of its bottom edge, where it touches the ground.
 */
export interface ChestLook {
  closed: string;
  open: string;
  /** Pixel row in the picture where the chest touches the ground. */
  groundY: number;
  /** How tall the chest stands above the ground (px), for the "!" bubble. */
  height: number;
  /** Solid area at the chest's base (px). */
  bodyWidth: number;
  bodyHeight: number;
  /** The area the leader faces to open it, standing on the ground point (px). */
  openWidth: number;
  openHeight: number;
  /** The shared drop shadow, scaled by a whole number to fit under the chest. */
  shadowScale: number;
}

/** Small chests hold everyday things; big gold ones hold key items (boomerang, bombs). */
export const CHEST_SIZES = {
  small: {
    closed: 'chest-small-closed',
    open: 'chest-small-open',
    groundY: 16,
    height: 13,
    bodyWidth: 14,
    bodyHeight: 8,
    openWidth: 16,
    openHeight: 14,
    shadowScale: 1,
  },
  big: {
    closed: 'chest-big-closed',
    open: 'chest-big-open',
    groundY: 30,
    height: 26,
    bodyWidth: 28,
    bodyHeight: 12,
    openWidth: 30,
    openHeight: 24,
    shadowScale: 2,
  },
} as const satisfies Record<string, ChestLook>;

export type ChestSize = keyof typeof CHEST_SIZES;

export const DEFAULT_CHEST_SIZE: ChestSize = 'small';

export function isChestSize(value: string): value is ChestSize {
  return Object.hasOwn(CHEST_SIZES, value);
}

/** Picture shown over the boy's head when a chest gives coins (drawn in placeholderArt.ts). */
export const COIN_ICON = 'coin';

/** The "got item" moment: the boy holds the treasure up this long, then play goes on. */
export const ITEM_GET_MS = 1600;
/** The treasure floats this far above the boy's feet while he holds it up (px). */
export const ITEM_GET_ICON_OFFSET_Y = 21;

/** The "You got ...!" banner near the top of the screen (game pixels). */
export const TREASURE_BANNER = { y: 26, height: 16, paddingX: 6 } as const;
