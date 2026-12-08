import type { LootId } from './loot';

/**
 * How an enemy behaves; each brain has its own entity class (src/entities/enemyFactory.ts)
 * and its own extra numbers in its def.
 */
export const ENEMY_BRAINS = ['hopper'] as const;
export type EnemyBrain = (typeof ENEMY_BRAINS)[number];

/** What every kind of enemy has, whatever its brain. */
export interface EnemyBaseDef {
  id: string;
  brain: EnemyBrain;
  /** What it may leave behind when beaten (src/data/loot.ts). */
  loot: LootId;
  /** Sprite sheet keys (see src/data/sprites.ts). */
  sheets: { idle: string; move: string; hurt: string };
  /** Pixel row inside the 32x32 frame where the enemy touches the ground (used as the origin). */
  feetY: number;
  maxHp: number;
  /** Half-hearts taken from the boys on touch. */
  contactDamage: number;
  /** Solid area at the feet that collides with walls (px). */
  body: { width: number; height: number };
  /** Area that can be hit by the sword and that hurts the boys on touch, above the feet (px). */
  hurtbox: { width: number; height: number };
  /** How long it is stunned (no moving, no hurting) after being hit. */
  hurtMs: number;
}

/** A hopping enemy (the slime): rests, hops, and chases the leader when he comes close. */
export interface HopperDef extends EnemyBaseDef {
  brain: 'hopper';
  /** Hop movement: move for hopMs at hopSpeed, then rest for restMs. */
  hopSpeed: number;
  hopMs: number;
  restMs: number;
  /** Starts chasing the leader inside chaseRadius; gives up beyond giveUpRadius (px). */
  chaseRadius: number;
  giveUpRadius: number;
}

/** Everything that makes one kind of enemy; adding an enemy should only need a new entry. */
export type EnemyDef = HopperDef;

export const ENEMIES = {
  slime: {
    id: 'slime',
    brain: 'hopper',
    loot: 'slime',
    sheets: { idle: 'slime-idle', move: 'slime-move', hurt: 'slime-hurt' },
    feetY: 25,
    maxHp: 2,
    contactDamage: 1,
    body: { width: 10, height: 5 },
    hurtbox: { width: 14, height: 12 },
    hopSpeed: 45,
    hopMs: 400,
    restMs: 700,
    chaseRadius: 64,
    giveUpRadius: 112,
    hurtMs: 350,
  },
} as const satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
