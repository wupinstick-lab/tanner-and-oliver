import type * as Phaser from 'phaser';
import type { EnemyDef } from '../data/enemies';
import type { Rect } from '../systems/combat';
import type { Point } from '../systems/dash';

/** One blow landing on an enemy (the sword now; the boomerang later). */
export interface HitSource {
  damage: number;
  /** Velocity the enemy is pushed away with. */
  knockback: Point;
}

/**
 * What WorldScene needs from any enemy, whatever its brain. Each brain is its own class
 * (see enemyFactory.ts); WorldScene only ever talks to this shape.
 */
export interface Enemy {
  readonly def: EnemyDef;
  /** The solid body that collides with walls and blockers. */
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly feet: Point;
  /** Where it can be hit, and where it hurts the leader on touch. */
  readonly hurtbox: Rect;
  /** False while it can't hurt anyone (e.g. stunned after a hit). */
  readonly canHurt: boolean;
  readonly defeated: boolean;
  update(deltaMs: number, target: Point): void;
  /** Takes a hit. Returns true if this defeated it. */
  takeHit(source: HitSource): boolean;
  /** Freezes it on the spot for `ms`, blinking and harmless (the boomerang). */
  stun(ms: number): void;
  /** Stops moving on the spot (pausing, talking, room changes). */
  stop(): void;
  destroy(): void;
}
