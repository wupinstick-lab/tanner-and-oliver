import type { BoyId } from '../core/GameState';
import type { LootId } from './loot';

/** docs/STORY.md: Tanner is the strong one; only he lifts rocks and pots. */
export const LIFT_BOY: BoyId = 'tanner';

/**
 * Things lying in a room that Tanner lifts and throws (Tiled `liftable` point at the middle
 * of its base, `look`). Pictures are cut from tiles-thornroot by
 * assets-source/objects/liftables/cut.py.
 */
export interface LiftableLookDef {
  texture: string;
  /** Shown for a moment where it breaks; without one it bursts into dust. */
  broken?: string;
  /** Either boy's sword smashes it where it lies. */
  smashable: boolean;
  /** What it may leave behind when it breaks. */
  loot?: LootId;
}

export const LIFTABLE_LOOKS = {
  pot: { texture: 'pot', broken: 'pot-broken', smashable: true, loot: 'pot' },
  rock: { texture: 'rock', smashable: false },
} as const satisfies Record<string, LiftableLookDef>;

export type LiftableLook = keyof typeof LIFTABLE_LOOKS;

/** The picture is 16x16, standing on its base point. */
export const LIFTABLE_SIZE = 16;
/**
 * Its solid body: a little narrower than the picture, but the whole tile tall, so a row of
 * them stacked a tile apart (the grotto's rock wall) leaves no gap the boys' feet fit through.
 */
export const LIFTABLE_BODY_WIDTH = 14;
export const LIFTABLE_BODY_HEIGHT = 16;

/** Tanner's lift animation (4 frames) plays once at this speed, then he carries it. */
export const LIFT_FPS = 12;
export const LIFT_MS = (4 / LIFT_FPS) * 1000;
/** Carrying, he walks at this share of his speed. */
export const CARRY_SPEED_FACTOR = 0.6;
/** How far above his feet the carried thing's base sits (on top of his raised hands). */
export const CARRY_HEIGHT = 20;

/** A throw goes this far (3 tiles) unless something is in the way. */
export const THROW_DISTANCE = 48;
/** Speed along the ground (px/s). */
export const THROW_SPEED = 160;
/** Extra rise in the middle of the throw (px). */
export const THROW_ARC = 6;
/** The box (on its ground point) that hits enemies on the way. */
export const THROW_HIT_SIZE = 12;
export const THROW_DAMAGE = 2;
export const THROW_KNOCKBACK_SPEED = 140;
/** The dust puff where one breaks sits this far above its base (its middle). */
export const LIFTABLE_POOF_HEIGHT = 8;
/** How long the broken pot stays before it's gone. */
export const BROKEN_MS = 250;
