/** Crumbling floor (Dungeon 2, docs/plans/dungeon-2.md 2.3): numbers and textures. */

/**
 * How long a tile holds once a boy's feet touch it. A boy's middle stays over a tile for
 * only about 19 px after his body first touches it (0.19 s at Oliver's walking speed), so
 * this must be shorter or he'd outwalk the crumble and never need the dash.
 */
export const CRUMBLE_MS = 150;
/** How far (px) a cracking tile jiggles side to side, and how often it switches side. */
export const CRUMBLE_SHAKE_PX = 1;
export const CRUMBLE_SHAKE_EVERY_MS = 40;
/** How long a fallen tile takes to shrink away into the pit below. */
export const CRUMBLE_DROP_MS = 220;

/**
 * Whole and cracking (under a foot): PixelLab cracks on the mine floor slab
 * (assets-source/objects/mine-props/cut-crumble.py).
 */
export const CRUMBLE_TEXTURE = 'crumble-floor';
export const CRUMBLE_CRACKED_TEXTURE = 'crumble-floor-cracked';
