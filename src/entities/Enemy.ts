import type * as Phaser from 'phaser';
import type { BossDefeat } from '../data/bosses';
import type { EnemyDef } from '../data/enemies';
import type { Rect } from '../systems/combat';
import type { Point } from '../systems/dash';

/** One blow landing on an enemy (a sword, a thrown pot or rock). */
export interface HitSource {
  damage: number;
  /** Velocity the enemy is pushed away with. */
  knockback: Point;
  /** A bomb's blast (it gets through a rock beetle's shell, and breaks it). */
  blast?: boolean;
  /** A magic bolt off the shield (it knocks Morty out of the air). */
  bolt?: boolean;
}

/** Something an enemy reaches the leader with beyond its body (a boss's tongue, a shockwave). */
export interface EnemyReach {
  /** Half-hearts. */
  damage: number;
  /** Where it came from: he's knocked away from here. */
  from: Point;
}

/** What an enemy that fires magic bolts is given to shoot with. */
export interface BoltGun {
  /** Whether a bolt from this point would get to the leader. */
  sees(from: Point): boolean;
  /**
   * Fires from a point along a unit vector; the shield can send it back at the enemy, or at
   * the `part` of it that fired.
   */
  fire(from: Point, dir: Point, part?: Enemy): void;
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
  /** Flies over pits (bats); walls still stop it. */
  readonly flies?: boolean;
  /**
   * Blows, thrown things, carts and the boomerang go straight through it (a fog wisp that is
   * faded, or out of the boys' lantern light). A bomb's blast still reaches it (`takeHit`).
   */
  readonly passesThrough?: boolean;
  /** More of it that's hit on its own (Morty's copies), in the room as long as it is. */
  readonly copies?: readonly Enemy[];
  /** Told each frame whether all the room's relightable torches burn (Morty). */
  setTorchesLit?(lit: boolean): void;
  /** Told each frame whether the boys' lantern light is on it (the fog wisp). */
  setLit?(lit: boolean): void;
  /** Is given the room's walkable test, for enemies that need to see past walls. */
  setGround?(walkable: (x: number, y: number) => boolean): void;
  /** Is given the means to fire magic bolts, for enemies that do (the storm puff). */
  setGun?(gun: BoltGun): void;
  /** `others` is every enemy in the room (King Croakwart counts the slimes about). */
  update(deltaMs: number, target: Point, others?: readonly Enemy[]): void;
  takeHit(source: HitSource): HitOutcome;
  /**
   * The boomerang hit it: most enemies freeze on the spot for `ms`, blinking and harmless; a
   * thorn snapper is flipped onto its back for its own `flipMs` instead.
   */
  stun(ms: number): void;
  /** Whether anything it has out beyond its hurtbox is touching this body (bosses). */
  reach?(body: Rect): EnemyReach | undefined;
  /**
   * A bomb went off (`reaches` tells what its blast covers). An enemy with this takes blasts
   * its own way (Rocktopus's plates) instead of as a hit.
   */
  blastAt?(reaches: (box: Rect) => boolean): void;
  /** True if a thrown bomb coming down here lands on it (so it doesn't sink into water). */
  catchesThrow?(point: Point): boolean;
  /** Stops moving on the spot (pausing, talking, room changes). */
  stop(): void;
  destroy(): void;
}

/**
 * A boss beaten in a scene of its own (WorldScene `beatBoss`): it sulks and coughs up what it
 * swallowed, says its bit, then flops back into its water and sinks out of sight. The Gloom
 * Knight has neither: he falls apart (`sulk`) and the last of his fog drifts away (`flop`).
 */
export interface Boss extends Enemy {
  readonly defeat: BossDefeat;
  /** Sits down hard; `coughed` is told where its mouth is once it's ready to cough. */
  sulk(coughed: (mouth: Point) => void): void;
  /** Back into its water; `splashed` is told where it went under, then it sinks out of sight. */
  flop(splashed: (at: Point) => void): void;
}

export function isBoss(enemy: Enemy): enemy is Boss {
  return 'sulk' in enemy && 'flop' in enemy;
}
