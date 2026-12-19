/** Mine carts, rails, points and levers (Dungeon 2, docs/plans/dungeon-2.md 2.4). */

/** How fast a pushed cart rolls along its rail (px/s). */
export const CART_SPEED = 110;
/** A cart fills one tile; its point in Tiled is the middle of that tile, on the rail. */
export const CART_SIZE = 16;
/** A rolling cart hurts what it runs into: enemies, and the leader (half a heart). */
export const CART_DAMAGE = 2;
export const CART_BOY_DAMAGE = 1;
export const CART_KNOCKBACK_SPEED = 160;

/** A lever's solid base and the box a sword or boomerang must touch to flip it. */
export const LEVER_BODY_WIDTH = 10;
export const LEVER_BODY_HEIGHT = 6;
export const LEVER_HIT_WIDTH = 14;
export const LEVER_HIT_HEIGHT = 16;
/** Pips over a timed lever sit this far above its base point (px). */
export const LEVER_HEIGHT = 16;

/** Placeholder art (src/data/placeholderArt.ts) until the Dungeon 2 art step. */
export const CART_TEXTURE = 'mine-cart';
export const LEVER_TEXTURES = { home: 'lever-home', flipped: 'lever-flipped' } as const;
/** Rails drawn in code where the map has no rail tiles: steel rails on wooden ties. */
export const RAIL_COLORS = { tie: 0x6b4a2e, rail: 0x8282a0, shine: 0xdcdcec } as const;
/** The rails sit this far either side of the path, and ties come every this many px. */
export const RAIL_GAUGE = 4;
export const RAIL_TIE_EVERY = 4;
/** The branch the points are set to is marked by a bright blade this long from the junction. */
export const POINTS_BLADE = 10;
