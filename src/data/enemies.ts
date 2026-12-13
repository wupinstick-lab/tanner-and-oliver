import type { LootId } from './loot';
import { KING_CROAKWART } from './bosses';

/**
 * How an enemy behaves; each brain has its own entity class (src/entities/enemyFactory.ts)
 * and its own extra numbers in its def.
 */
export const ENEMY_BRAINS = ['hopper', 'snapper', 'waddler', 'croakwart'] as const;
export type EnemyBrain = (typeof ENEMY_BRAINS)[number];

/** What every kind of enemy has, whatever its brain. */
export interface EnemyBaseDef {
  id: string;
  brain: EnemyBrain;
  /** What it may leave behind when beaten (src/data/loot.ts). */
  loot: LootId;
  /** Sprite sheet keys (see src/data/sprites.ts). */
  sheets: { idle: string; move: string };
  /** Pixel row inside the 32x32 frame where the enemy touches the ground (used as the origin). */
  feetY: number;
  maxHp: number;
  /** Half-hearts taken from the boys on touch. */
  contactDamage: number;
  /** Solid area at the feet that collides with walls (px). */
  body: { width: number; height: number };
  /** Area that can be hit by the sword and that hurts the boys on touch, above the feet (px). */
  hurtbox: { width: number; height: number };
  /** How long it reels (no moving, no hurting) after being hit. */
  hurtMs: number;
}

/** A hopping enemy (the slime): rests, hops, and chases the leader when he comes close. */
export interface HopperDef extends EnemyBaseDef {
  brain: 'hopper';
  sheets: EnemyBaseDef['sheets'] & { hurt: string };
  /** Hop movement: move for hopMs at hopSpeed, then rest for restMs. */
  hopSpeed: number;
  hopMs: number;
  restMs: number;
  /** Starts chasing the leader inside chaseRadius; gives up beyond giveUpRadius (px). */
  chaseRadius: number;
  giveUpRadius: number;
}

/**
 * A shelled enemy (the thorn snapper): plods after the leader and snaps at him up close. Its
 * shell blocks every blow until the boomerang flips it onto its back.
 */
export interface SnapperDef extends EnemyBaseDef {
  brain: 'snapper';
  sheets: EnemyBaseDef['sheets'] & {
    snap: string;
    hide: string;
    flipped: string;
    flipBack: string;
  };
  walkSpeed: number;
  chaseRadius: number;
  giveUpRadius: number;
  /** Snaps once the leader is this close (px): a lunge at snapSpeed for snapMs. */
  snapRange: number;
  snapSpeed: number;
  snapMs: number;
  /** Rest after a snap before it can snap again. */
  snapCooldownMs: number;
  /** How long it stays in its shell after a blow clinks off. */
  hideMs: number;
  /** How long it lies on its back after the boomerang flips it (blows hurt then). */
  flipMs: number;
  /** How long the flip-back takes before it walks again. */
  flipBackMs: number;
}

/**
 * A slow walker (the puffshroom): waddles about, drifts after the leader when he's near, and
 * puffs a spore cloud when hit.
 */
export interface WaddlerDef extends EnemyBaseDef {
  brain: 'waddler';
  sheets: EnemyBaseDef['sheets'] & { hurt: string; puff: string };
  walkSpeed: number;
  walkMs: number;
  restMs: number;
  chaseRadius: number;
  giveUpRadius: number;
  /** How long the puff squash lasts (the cloud comes out as it starts). */
  puffMs: number;
}

/**
 * King Croakwart, Dungeon 1's boss: his fight's numbers are in src/data/bosses.ts and its rules
 * in src/systems/croakwartBrain.ts. His frames are 64x64.
 */
export interface CroakwartEnemyDef extends EnemyBaseDef {
  brain: 'croakwart';
  sheets: EnemyBaseDef['sheets'] & {
    crouch: string;
    land: string;
    puff: string;
    deflate: string;
    tongue: string;
    dizzy: string;
    hurt: string;
    defeated: string;
  };
  frameSize: number;
}

/** Everything that makes one kind of enemy; adding an enemy should only need a new entry. */
export type EnemyDef = HopperDef | SnapperDef | WaddlerDef | CroakwartEnemyDef;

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
  thorn_snapper: {
    id: 'thorn_snapper',
    brain: 'snapper',
    loot: 'thorn_snapper',
    sheets: {
      idle: 'thorn-snapper-idle',
      move: 'thorn-snapper-walk',
      snap: 'thorn-snapper-snap',
      hide: 'thorn-snapper-hide',
      flipped: 'thorn-snapper-flipped',
      flipBack: 'thorn-snapper-flip-back',
    },
    feetY: 24,
    maxHp: 2,
    contactDamage: 1,
    body: { width: 12, height: 6 },
    hurtbox: { width: 16, height: 12 },
    walkSpeed: 24,
    chaseRadius: 72,
    giveUpRadius: 120,
    snapRange: 26,
    snapSpeed: 110,
    snapMs: 260,
    snapCooldownMs: 900,
    hideMs: 700,
    flipMs: 3000,
    flipBackMs: 400,
    hurtMs: 250,
  },
  puffshroom: {
    id: 'puffshroom',
    brain: 'waddler',
    loot: 'puffshroom',
    sheets: {
      idle: 'puffshroom-idle',
      move: 'puffshroom-walk',
      hurt: 'puffshroom-hurt',
      puff: 'puffshroom-puff',
    },
    feetY: 25,
    maxHp: 2,
    contactDamage: 1,
    body: { width: 10, height: 5 },
    hurtbox: { width: 12, height: 13 },
    walkSpeed: 16,
    walkMs: 1100,
    restMs: 900,
    chaseRadius: 64,
    giveUpRadius: 112,
    hurtMs: 350,
    puffMs: 500,
  },
  king_croakwart: {
    id: 'king_croakwart',
    brain: 'croakwart',
    loot: 'none',
    sheets: {
      idle: 'croakwart-idle',
      move: 'croakwart-crouch',
      crouch: 'croakwart-crouch',
      land: 'croakwart-land',
      puff: 'croakwart-puff',
      deflate: 'croakwart-deflate',
      tongue: 'croakwart-tongue',
      dizzy: 'croakwart-dizzy',
      hurt: 'croakwart-hurt',
      defeated: 'croakwart-defeated',
    },
    frameSize: 64,
    feetY: 62,
    maxHp: KING_CROAKWART.maxHp,
    contactDamage: KING_CROAKWART.contactDamage,
    body: { width: 40, height: 12 },
    hurtbox: { width: 44, height: 40 },
    hurtMs: KING_CROAKWART.flinchMs,
  },
} as const satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
