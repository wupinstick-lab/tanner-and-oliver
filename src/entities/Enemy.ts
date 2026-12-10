import type * as Phaser from 'phaser';
import type { EnemyDef } from '../data/enemies';
import type { Rect } from '../systems/combat';
import type { Point } from '../systems/dash';

/** One blow landing on an enemy (a sword, a thrown pot or rock). */
export interface HitSource {
  damage: number;
  /** Velocity the enemy is pushed away with. */
  knockback: Point;
}

/** What a blow did: hurt it, beat it, or clinked off (a thorn snapper's shell). */
export type HitOutcome = 'hurt' | 'defeated' | 'blocked';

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
  takeHit(source: HitSource): HitOutcome;
  /**
   * The boomerang hit it: most enemies freeze on the spot for `ms`, blinking and harmless; a
   * thorn snapper is flipped onto its back for its own `flipMs` instead.
   */
  stun(ms: number): void;
  /** Stops moving on the spot (pausing, talking, room changes). */
  stop(): void;
  destroy(): void;
}
