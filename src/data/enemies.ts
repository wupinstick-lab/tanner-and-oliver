import type { LootId } from './loot';
import { GLOOM_KNIGHT, KING_CROAKWART, MORTY, ROCKTOPUS } from './bosses';
import type { GlowColor } from './lighting';
import type { HoverNumbers } from '../systems/zapperBrain';

/**
 * How an enemy behaves; each brain has its own entity class (src/entities/enemyFactory.ts)
 * and its own extra numbers in its def.
 */
export const ENEMY_BRAINS = [
  'hopper',
  'snapper',
  'waddler',
  'croakwart',
  'charger',
  'swooper',
  'rocktopus',
  'drifter',
  'zapper',
  'gloom_knight',
  'wizard',
] as const;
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
  /**
   * The Gloom slime: the first blow that hurts it without beating it splits it into `count`
   * of the `into` enemy, `spread` px apart.
   */
  split?: { into: SplitInto; count: number; spread: number };
}

/** What a slime may split into (an enemy that doesn't split again). */
export type SplitInto = 'gloom_slime_small';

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

/**
 * A charging enemy (the rock beetle): wanders, and once the leader stands in line with it
 * scrapes its feet and charges straight until it hits something. A wall bonk leaves it dizzy;
 * only then, or once a bomb has broken its shell, do blows land.
 */
export interface ChargerDef extends EnemyBaseDef {
  brain: 'charger';
  sheets: EnemyBaseDef['sheets'] & {
    scrape: string;
    hurt: string;
    dizzy: string;
    brokenIdle: string;
    brokenMove: string;
    brokenScrape: string;
    brokenHurt: string;
    brokenDizzy: string;
  };
  walkSpeed: number;
  walkMs: number;
  restMs: number;
  /** In line: within this many px of its row or column, and this far along it. */
  lineTolerance: number;
  chargeRange: number;
  scrapeMs: number;
  chargeSpeed: number;
  /** A charge gives up after this long even if nothing stops it. */
  chargeMaxMs: number;
  /** Sight is checked along the line to the leader every this many px. */
  sightStep: number;
  dizzyMs: number;
}

/**
 * A swooping flyer (the bats): asleep until a boy comes near, then swoops at the leader in a
 * wavy line, flies off and comes again. Walls stop it but it flies over pits. The boomerang
 * knocks it to the ground for a while.
 */
export interface SwooperDef extends EnemyBaseDef {
  brain: 'swooper';
  sheets: EnemyBaseDef['sheets'] & { wake: string; hurt: string };
  wakeRadius: number;
  wakeMs: number;
  /** How high it flies (px) and how much it bobs, every bobPeriodMs. */
  flyHeight: number;
  bobPx: number;
  bobPeriodMs: number;
  swoopSpeed: number;
  /** The swoop's side-to-side sway: how wide (px) and how often. */
  waveAmplitude: number;
  wavePeriodMs: number;
  /** How far past the leader a swoop carries it (px). */
  overshoot: number;
  awaySpeed: number;
  awayMs: number;
  /** A small coloured light it gives in dark rooms (the crystal bat). */
  glow?: GlowColor;
}

/**
 * A fading floater (the fog wisp): fades in and out of the fog and drifts after the leader in
 * a gentle wave, over pits. Blows and the boomerang only touch it while it's shown and in the
 * boys' lantern light (docs/plans/foggy.md §3); a bomb's blast lands whenever it's shown.
 */
export interface DrifterDef extends EnemyBaseDef {
  brain: 'drifter';
  driftSpeed: number;
  /** Drifts after the leader inside chaseRadius; hovers where it is beyond giveUpRadius (px). */
  chaseRadius: number;
  giveUpRadius: number;
  /** The drift's side-to-side sway: how wide (px) and how often. */
  waveAmplitude: number;
  wavePeriodMs: number;
  /** How high it floats (px) and how much it bobs, every bobPeriodMs. */
  flyHeight: number;
  bobPx: number;
  bobPeriodMs: number;
  /** The fade cycle: shown, fading out, faded (harmless, untouchable), fading back in. */
  shownMs: number;
  fadeMs: number;
  fadedMs: number;
  /** How much of it shows while it's out of the lantern light (0..1). */
  unlitAlpha: number;
  /** Its faint light in dark rooms, seen even outside the boys' light. */
  glow: GlowColor;
}

/**
 * A hovering shooter (the storm puff): floats about its spot, over pits, keeping its distance,
 * and swells up to zap the leader with a magic bolt, which the shield sends back at it
 * (docs/plans/dungeon-3.md §4.1).
 */
export interface ZapperDef extends EnemyBaseDef, HoverNumbers {
  brain: 'zapper';
  sheets: EnemyBaseDef['sheets'] & { charge: string; hurt: string };
  /** Time from one zap to the next, and how long it swells up as a warning before each. */
  zapEveryMs: number;
  warnMs: number;
  /** How high it floats (px) and how much it bobs, every bobPeriodMs. */
  flyHeight: number;
  bobPx: number;
  bobPeriodMs: number;
}

/**
 * Rocktopus, Dungeon 2's boss: his fight's numbers are in src/data/bosses.ts and its rules in
 * src/systems/rocktopusBrain.ts. His body frames are 80x64, his tentacles' 68x68.
 */
export interface RocktopusEnemyDef extends EnemyBaseDef {
  brain: 'rocktopus';
  sheets: EnemyBaseDef['sheets'] & {
    hurt: string;
    dizzy: string;
    defeated: string;
    tentacleWiggle: string;
    tentacleSlam: string;
    stars: string;
  };
  frameWidth: number;
  frameHeight: number;
  /** Where a tentacle's frame sits on its hole: the hole's spot in the 68x68 frame. */
  tentacleOrigin: { x: number; y: number; size: number };
}

/**
 * The Gloom Knight, the Cloud Tower's mid-boss: his fight's numbers are in src/data/bosses.ts
 * and its rules in src/systems/gloomKnightBrain.ts. `body` and `hurtbox` are his armour's.
 */
export interface GloomKnightEnemyDef extends EnemyBaseDef {
  brain: 'gloom_knight';
  sheets: EnemyBaseDef['sheets'] & {
    /** Lifting his sword, bringing it down, bent over it while it's stuck, and pulling it out. */
    raise: string;
    chop: string;
    stuck: string;
    pull: string;
    /** The fog that comes out of him, facing the viewer only. */
    fog: string;
  };
  /** The row of the fog's 40x40 frame that's on the floor. */
  fogFeetY: number;
  /** The fog that comes out of it. */
  fogHurtbox: { width: number; height: number };
  /** His fog's faint light in dark rooms, seen even outside the boys' light. */
  glow: GlowColor;
}

/** Morty Muks; his fight's numbers are in MORTY (src/data/bosses.ts). */
export interface WizardDef extends EnemyBaseDef {
  brain: 'wizard';
  sheets: EnemyBaseDef['sheets'] & {
    cast: string;
    hurt: string;
    stomp: string;
    summon: string;
    poof: string;
    defeated: string;
    happy: string;
  };
  /** Spinning over his head while he's dizzy. */
  stars: string;
  /** His faint light in the dark he makes. */
  glow: GlowColor;
}

/** Everything that makes one kind of enemy; adding an enemy should only need a new entry. */
export type EnemyDef =
  | HopperDef
  | SnapperDef
  | WaddlerDef
  | CroakwartEnemyDef
  | ChargerDef
  | SwooperDef
  | RocktopusEnemyDef
  | DrifterDef
  | ZapperDef
  | GloomKnightEnemyDef
  | WizardDef;

const GLOOM_SLIME_BASE = {
  brain: 'hopper',
  feetY: 25,
  contactDamage: 1,
  hurtMs: 300,
  chaseRadius: 72,
  giveUpRadius: 120,
} as const;

const BAT_BASE = {
  brain: 'swooper',
  loot: 'bat',
  feetY: 26,
  maxHp: 1,
  contactDamage: 1,
  body: { width: 8, height: 4 },
  hurtbox: { width: 14, height: 10 },
  hurtMs: 200,
  wakeRadius: 56,
  wakeMs: 500,
  flyHeight: 10,
  bobPx: 2,
  bobPeriodMs: 700,
  swoopSpeed: 85,
  waveAmplitude: 6,
  wavePeriodMs: 420,
  overshoot: 32,
  awaySpeed: 55,
  awayMs: 900,
} as const;

/** One bat sheet set per look: `<look>-bat-<animation>` (assets-source/pack-d2-enemies.py). */
function batSheets(look: string) {
  return {
    idle: `${look}-bat-sleep`,
    move: `${look}-bat-fly`,
    wake: `${look}-bat-wake`,
    hurt: `${look}-bat-hurt`,
  };
}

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
  gloom_slime: {
    ...GLOOM_SLIME_BASE,
    id: 'gloom_slime',
    loot: 'gloom_slime',
    sheets: { idle: 'gloom-slime-idle', move: 'gloom-slime-move', hurt: 'gloom-slime-hurt' },
    maxHp: 2,
    body: { width: 10, height: 5 },
    hurtbox: { width: 14, height: 12 },
    hopSpeed: 60,
    hopMs: 380,
    restMs: 500,
    split: { into: 'gloom_slime_small', count: 2, spread: 12 },
  },
  gloom_slime_small: {
    ...GLOOM_SLIME_BASE,
    id: 'gloom_slime_small',
    loot: 'gloom_slime_small',
    sheets: {
      idle: 'gloom-slime-small-idle',
      move: 'gloom-slime-small-move',
      hurt: 'gloom-slime-small-hurt',
    },
    maxHp: 1,
    body: { width: 8, height: 4 },
    hurtbox: { width: 10, height: 8 },
    hopSpeed: 70,
    hopMs: 300,
    restMs: 450,
  },
  rock_beetle: {
    id: 'rock_beetle',
    brain: 'charger',
    loot: 'rock_beetle',
    sheets: {
      idle: 'rock-beetle-idle',
      move: 'rock-beetle-walk',
      scrape: 'rock-beetle-scrape',
      hurt: 'rock-beetle-hurt',
      dizzy: 'rock-beetle-dizzy',
      brokenIdle: 'rock-beetle-broken-idle',
      brokenMove: 'rock-beetle-broken-walk',
      brokenScrape: 'rock-beetle-broken-scrape',
      brokenHurt: 'rock-beetle-broken-hurt',
      brokenDizzy: 'rock-beetle-broken-dizzy',
    },
    feetY: 26,
    maxHp: 3,
    contactDamage: 1,
    body: { width: 14, height: 6 },
    hurtbox: { width: 18, height: 14 },
    hurtMs: 300,
    walkSpeed: 22,
    walkMs: 900,
    restMs: 700,
    lineTolerance: 6,
    chargeRange: 112,
    scrapeMs: 500,
    chargeSpeed: 130,
    chargeMaxMs: 2000,
    sightStep: 8,
    dizzyMs: 2200,
  },
  crystal_bat: { ...BAT_BASE, id: 'crystal_bat', sheets: batSheets('crystal'), glow: 'crystal' },
  dusk_bat: { ...BAT_BASE, id: 'dusk_bat', sheets: batSheets('dusk') },
  rocktopus: {
    id: 'rocktopus',
    brain: 'rocktopus',
    loot: 'none',
    sheets: {
      idle: 'rocktopus-idle',
      move: 'rocktopus-idle',
      hurt: 'rocktopus-hurt',
      dizzy: 'rocktopus-dizzy',
      defeated: 'rocktopus-defeated',
      tentacleWiggle: 'rocktopus-tentacle-wiggle',
      tentacleSlam: 'rocktopus-tentacle-slam',
      stars: 'dizzy-stars',
    },
    frameWidth: 80,
    frameHeight: 64,
    feetY: 57,
    tentacleOrigin: { x: 33, y: 56, size: 68 },
    maxHp: ROCKTOPUS.maxHp,
    contactDamage: 1,
    body: { width: 44, height: 12 },
    hurtbox: { width: 48, height: 44 },
    hurtMs: ROCKTOPUS.flinchMs,
  },
  fog_wisp: {
    id: 'fog_wisp',
    brain: 'drifter',
    loot: 'fog_wisp',
    // One drift loop for everything (assets-source/fog-wisp/pack.py); it only faces the viewer.
    sheets: { idle: 'fog-wisp-drift', move: 'fog-wisp-drift' },
    feetY: 25,
    maxHp: 2,
    contactDamage: 1,
    body: { width: 8, height: 4 },
    hurtbox: { width: 16, height: 18 },
    hurtMs: 300,
    driftSpeed: 22,
    chaseRadius: 88,
    giveUpRadius: 140,
    waveAmplitude: 4,
    wavePeriodMs: 900,
    flyHeight: 8,
    bobPx: 2,
    bobPeriodMs: 1100,
    shownMs: 2600,
    fadeMs: 500,
    fadedMs: 1400,
    unlitAlpha: 0.45,
    glow: 'violet',
  },
  storm_puff: {
    id: 'storm_puff',
    brain: 'zapper',
    loot: 'storm_puff',
    // assets-source/storm-puff/pack.py; it only faces the viewer. Its bolt hangs 4 px below feetY.
    sheets: {
      idle: 'storm-puff-hover',
      move: 'storm-puff-hover',
      charge: 'storm-puff-charge',
      hurt: 'storm-puff-hurt',
    },
    feetY: 29,
    maxHp: 2,
    contactDamage: 1,
    body: { width: 10, height: 5 },
    hurtbox: { width: 22, height: 22 },
    hurtMs: 350,
    hoverSpeed: 20,
    keepAway: 52,
    comeWithin: 96,
    noticeRadius: 152,
    roamRadius: 20,
    zapEveryMs: 2800,
    warnMs: 700,
    flyHeight: 6,
    bobPx: 2,
    bobPeriodMs: 1300,
  },
  gloom_knight: {
    id: 'gloom_knight',
    brain: 'gloom_knight',
    loot: 'none',
    sheets: {
      idle: 'gloom-knight-idle',
      move: 'gloom-knight-walk',
      raise: 'gloom-knight-raise',
      chop: 'gloom-knight-chop',
      stuck: 'gloom-knight-stuck',
      pull: 'gloom-knight-pull',
      fog: 'gloom-knight-fog',
    },
    feetY: 52,
    fogFeetY: 38,
    maxHp: GLOOM_KNIGHT.maxHp,
    contactDamage: GLOOM_KNIGHT.contactDamage,
    body: { width: 20, height: 8 },
    hurtbox: { width: 28, height: 30 },
    fogHurtbox: { width: 26, height: 22 },
    hurtMs: GLOOM_KNIGHT.flinchMs,
    glow: 'violet',
  },
  morty_muks: {
    id: 'morty_muks',
    brain: 'wizard',
    loot: 'none',
    sheets: {
      idle: 'morty-float-idle',
      move: 'morty-float',
      cast: 'morty-cast-spell',
      hurt: 'morty-hurt',
      stomp: 'morty-grumpy-stomp',
      summon: 'morty-summon-gloom',
      poof: 'morty-poof',
      defeated: 'morty-defeated',
      happy: 'morty-happy',
    },
    stars: 'dizzy-stars',
    feetY: 31,
    maxHp: MORTY.maxHp,
    contactDamage: 1,
    body: { width: 12, height: 8 },
    hurtbox: { width: 18, height: 22 },
    hurtMs: 0,
    glow: 'violet',
  },
} as const satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
