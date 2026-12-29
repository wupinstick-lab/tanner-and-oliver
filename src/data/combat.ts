import type { BoyId } from '../core/GameState';

/** How hard each boy hits (docs/STORY.md: Tanner is strong, Oliver's hits are lighter). */
export interface BoyCombat {
  /** Damage per sword hit. */
  damage: number;
  /** Speed (px/s) an enemy is pushed away at while knocked back. */
  knockbackSpeed: number;
  /** ART.md: tiny screen shake for heavy hits (Tanner) only. */
  shakesScreen: boolean;
}

export const BOY_COMBAT: Record<BoyId, BoyCombat> = {
  tanner: { damage: 2, knockbackSpeed: 220, shakesScreen: true },
  oliver: { damage: 1, knockbackSpeed: 140, shakesScreen: false },
};

/** One sword swing: 5 frames played over this long, then the boy can act again. */
export const SWING_MS = 250;
export const SWING_FPS = 20;
/** The blade only hurts during the middle of the swing, not the wind-up or follow-through. */
export const SWORD_ACTIVE_FROM_MS = 40;
export const SWORD_ACTIVE_TO_MS = 200;
/**
 * The sword hitbox: a box in front of the boy's body. The swing frames show only a short
 * blade, so this is sized for fair, Zelda-like reach rather than traced from the pixels.
 */
export const SWORD_REACH = 14;
export const SWORD_WIDTH = 16;
/** Height of a boy's upper body above his feet; the hitbox is centred on it for left/right. */
export const BOY_BODY_CENTER_Y = 8;

/** The part of a boy that enemies can touch: his whole body above the feet (px). */
export const BOY_HURTBOX = { width: 10, height: 16 } as const;

/** Getting hurt: the boy is pushed away from the enemy for a moment, then flickers. */
export const BOY_KNOCKBACK_SPEED = 160;
export const KNOCKBACK_MS = 150;
export const FLICKER_INTERVAL_MS = 60;
export const BOY_HURT_FPS = 8;

/** ART.md: white flash on hit for 2 frames (at 60 FPS). */
export const HIT_FLASH_MS = 34;
export const SCREEN_SHAKE_MS = 90;
/** Fraction of the screen size; 0.006 of 320 px is about 2 px. */
export const SCREEN_SHAKE_INTENSITY = 0.006;

/** Running out of hearts: fade out, refill, back to the start spot, fade in. */
export const DEFEAT_FADE_MS = 400;

/** ART.md: defeated enemies pop into sparkles, never anything gory. */
export const POOF = {
  count: 14,
  speedMin: 20,
  speedMax: 70,
  lifespanMs: 450,
  /** Firefly glow, cloud white and the lightest grass green from the ART.md palette. */
  tints: [0xf8f08a, 0xeef0ff, 0xb8e07a],
} as const;

/** The splash when a boy or a block comes down in water (a `gap` with `water`). */
export const SPLASH = {
  count: 16,
  speedMin: 25,
  speedMax: 75,
  lifespanMs: 400,
  /** The three lightest of ART.md's Water ramp. */
  tints: [0x4a90d9, 0x7cc0f0, 0xc8ecff],
} as const;

/** A blow that clinks off a shell pushes the boy back this fast (no damage). */
export const CLINK_PUSH_SPEED = 90;
/** The little burst of sparks where a blow clinks off a shell. */
export const CLINK = {
  count: 6,
  speedMin: 30,
  speedMax: 60,
  lifespanMs: 200,
  /** Cloud white and the light Stone colour from the ART.md palette. */
  tints: [0xeef0ff, 0xdcdcec],
} as const;
