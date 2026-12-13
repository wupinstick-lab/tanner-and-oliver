/**
 * The boomerang (docs/plans/dungeon-1.md 3): thrown with the Item button, it flies out,
 * turns back and returns to whoever threw it. It stuns enemies, switches orbs on and
 * fetches hearts, coins and keys. Art: the user's own frames, snapped by
 * assets-source/items/boomerang/mine/preview.py.
 */
export const BOOMERANG_ITEM = 'boomerang';
export const BOOMERANG_TEXTURE = 'boomerang-spin';
/** The spin: 8 frames, an eighth of a turn each; 24 fps is three turns a second. */
export const BOOMERANG_FRAMES = 8;
export const BOOMERANG_FPS = 24;
/** How far it flies out before turning back (px): 6 tiles. */
export const BOOMERANG_RANGE = 96;
/** Speed going out and coming back (px/s); back is a little faster so it never lags far. */
export const BOOMERANG_SPEED = 200;
export const BOOMERANG_RETURN_SPEED = 220;
/** It's caught once it is this close to the thrower's middle (px). */
export const BOOMERANG_CATCH_RADIUS = 8;
/** The square around its middle that hits things (px). */
export const BOOMERANG_HIT_SIZE = 10;
/** It flies this high above the thrower's feet (px), level with his hands. */
export const BOOMERANG_HEIGHT = 10;
/** How long an enemy it hits stays frozen (and harmless), blinking. */
export const STUN_MS = 1500;
/** Stunned enemies blink this often. */
export const STUN_BLINK_MS = 100;
/** The throw: 3 frames; he stands still while it plays. */
export const THROW_FPS = 15;
export const THROW_MS = (3 / THROW_FPS) * 1000;
/** In the air: over every Y-sorted thing (and the timer pips), under the Above layer. */
export const BOOMERANG_DEPTH = 9_995;
