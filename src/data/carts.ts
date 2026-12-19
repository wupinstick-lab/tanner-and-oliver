import type { RailPiece } from '../systems/railTiles';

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

/**
 * The cart, the Nature Dungeon pack's (assets-source/objects/mine-rails/cut.py): seen end on
 * while its rail runs north-south, side on while it runs east-west. It's drawn this many px
 * above its tile's middle, so its wheels sit on the rails.
 */
export const CART_TEXTURES = { endOn: 'mine-cart-ns', sideOn: 'mine-cart-ew' } as const;
export const CART_LIFT = 2;
/**
 * The lever, the Nature Dungeon pack's cyan one (assets-source/objects/mine-rails/
 * cut-lever.py): leaning left at home, right once flipped, and upright for a moment between.
 */
export const LEVER_TEXTURES = {
  home: 'lever-home',
  mid: 'lever-mid',
  flipped: 'lever-flipped',
} as const;
export const LEVER_SWING_MS = 80;

/**
 * The bumper past each end of a drawn run (look C, PixelLab, assets-source/objects/mine-props/
 * cut-props.py), by the way the run ends: side-on at east and west ends with its iron face to
 * the cart, end-on at north ends (face to us) and south ends (its back). It stands on the tile
 * past the end (solid), its face where the rail stops: pinned by `origin` at `dx`, `dy` from
 * the run's last tile's middle.
 */
export const RAIL_BUMPERS = {
  e: { texture: 'rail-bumper-e', originX: 0, originY: 1, dx: 4, dy: 9 },
  w: { texture: 'rail-bumper-w', originX: 1, originY: 1, dx: -4, dy: 9 },
  n: { texture: 'rail-bumper-n', originX: 0.5, originY: 1, dx: 0, dy: 0 },
  s: { texture: 'rail-bumper-s', originX: 0.5, originY: 0, dx: 0, dy: 0 },
} as const;

/**
 * Rails, drawn where the map has no rail tiles of its own: one 16x16 picture per tile, picked
 * from the sides its rails leave by (systems/railTiles.ts). The Ranch pack's rails (straights
 * and ends), with corners bent from its straight, by assets-source/objects/mine-rails/cut.py.
 */
export const RAIL_PIECES = {
  h: 'rail-h',
  v: 'rail-v',
  end_w: 'rail-end-w',
  end_e: 'rail-end-e',
  end_n: 'rail-end-n',
  end_s: 'rail-end-s',
  w_s: 'rail-w-s',
  e_s: 'rail-e-s',
  w_n: 'rail-w-n',
  e_n: 'rail-e-n',
  h_w_s: 'rail-h-w-s',
  h_e_s: 'rail-h-e-s',
  h_w_n: 'rail-h-w-n',
  h_e_n: 'rail-h-e-n',
  v_w_s: 'rail-v-w-s',
  v_e_s: 'rail-v-e-s',
  v_w_n: 'rail-v-w-n',
  v_e_n: 'rail-v-e-n',
  y_n: 'rail-y-n',
  y_e: 'rail-y-e',
  y_s: 'rail-y-s',
  y_w: 'rail-y-w',
  cross: 'rail-cross',
} as const satisfies Record<RailPiece, string>;

/** The branch the points are set to is marked by a bright blade this long from the junction. */
export const POINTS_BLADE = 10;
export const POINTS_BLADE_COLOR = 0xdcdcec;
