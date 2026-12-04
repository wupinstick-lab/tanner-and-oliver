/** Internal render resolution; the canvas is scaled up by whole numbers only. */
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;
export const TILE_SIZE = 16;

/** Movement speeds in pixels per second. Tanner is strong but a bit slower. */
export const TANNER_SPEED = 80;
export const OLIVER_SPEED = 100;

/** Invulnerability after taking damage (within the 0.5–1.0 s range in CLAUDE.md). */
export const INVULNERABLE_MS = 750;

/** One heart = 2 half-hearts; HP is stored in half-hearts. */
export const HP_PER_HEART = 2;
export const STARTING_HEARTS = 3;

export const SAVE_KEY = 'tanner-and-oliver-save';
export const SAVE_VERSION = 1;

/** The follower boy walks toward the leader once further away than this (px). */
export const FOLLOW_DISTANCE = 18;
/** Character sprite frames are 32x32 (docs/ART.md). */
export const CHARACTER_FRAME_SIZE = 32;
/** Arcade body at the boy's feet (px). */
export const BOY_BODY_WIDTH = 10;
export const BOY_BODY_HEIGHT = 6;
/** Solid area at a standing NPC's feet (px). */
export const NPC_BODY_WIDTH = 12;
export const NPC_BODY_HEIGHT = 6;
export const SHADOW_ALPHA = 0.35;

/** Test room size in tiles: one screen of Pinebrook Village (CLAUDE.md map sizes). */
export const TEST_ROOM_WIDTH_TILES = 20;
export const TEST_ROOM_HEIGHT_TILES = 11;
