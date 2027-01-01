/**
 * Magic bolts, the statues that fire them and the shield that bounces them back
 * (docs/plans/dungeon-3.md 2.1 and 2.2). The bolt pictures are Morty's; the statue (the
 * Fire Dungeon pack's gargoyle) and the storm crystal (the Market pack's gem on a stand) are made
 * by assets-source/objects/tower/objects.py.
 */

/** A bolt's look: an atlas of frames the game picks itself, and the glow added round it. */
export interface BoltLook {
  texture: string;
  /** Its frames are `<prefix>0`, `<prefix>1`... */
  prefix: string;
  glow: string;
  /** The small light it gives in a dark room (GLOW_COLORS in src/data/lighting.ts). */
  light: 'violet' | 'gold';
}

export const BOLT_LOOKS = {
  magic: {
    texture: 'morty-magic-bolt',
    prefix: 'magic-bolt-',
    glow: 'morty-magic-bolt-glow',
    light: 'violet',
  },
  bounced: {
    texture: 'morty-magic-bolt-reflected',
    prefix: 'magic-bolt-reflected-',
    glow: 'morty-magic-bolt-reflected-glow',
    light: 'gold',
  },
} as const satisfies Record<string, BoltLook>;

export const BOLT_FRAMES = 4;
export const BOLT_FPS = 12;
export const BOLT_GLOW_ALPHA = 0.6;

/** Speed in px/s: slow enough to turn and face a bolt fired from across the room. */
export const BOLT_SPEED = 90;
/** The longest step a bolt takes before it's checked against things (px), so none is skipped. */
export const BOLT_STEP_PX = 4;
/** The square around its middle that hits things. */
export const BOLT_HIT_SIZE = 8;
/** How high over the ground it flies, about the middle of a boy's body (px). */
export const BOLT_HEIGHT = 8;
/** Over the boys and walls: it's in the air. */
export const BOLT_DEPTH = 9_994;

/** What a bolt costs the leader, in half-hearts. */
export const BOLT_BOY_DAMAGE = 1;
/** A bounced bolt's blow to an enemy. */
export const BOLT_DAMAGE = 2;
export const BOLT_KNOCKBACK_SPEED = 180;

/** The shield covers this far to either side of the way he faces (degrees). */
export const SHIELD_HALF_ANGLE = 60;
/** How long he holds the shield up after a block; he can walk and act meanwhile. */
export const BLOCK_MS = 250;
export const BLOCK_FPS = 8;
/** A bounced bolt sets off this far in front of his middle, so it doesn't cover his face (px). */
export const BOUNCE_REACH = 10;
/** The block nudges him back, straight away from the way he faces, so his aim is kept. */
export const BLOCK_NUDGE_MS = 60;
export const BLOCK_NUDGE_SPEED = 50;

export const STATUE_TEXTURES = {
  awake: 'bolt-statue',
  /** Its eyes light up just before it fires. */
  warning: 'bolt-statue-warning',
  asleep: 'bolt-statue-asleep',
} as const;
/** The statue's solid base, and the part of it a bolt hits (from the base up). */
export const STATUE_BODY = { width: 14, height: 10 } as const;
export const STATUE_HIT = { width: 14, height: 26 } as const;
/** Its bolts start this high over its base, so they cross the tile it stands on. */
export const STATUE_MUZZLE_HEIGHT = 12;
/** How far from its middle a bolt starts (px). */
export const STATUE_MUZZLE_REACH = 9;
/** The warning before each bolt. */
export const STATUE_WARN_MS = 450;

export const STORM_CRYSTAL_ON = 'storm-crystal-on';
export const STORM_CRYSTAL_OFF = 'storm-crystal-off';

/** The storm puff (docs/plans/dungeon-3.md §4.1): at rest, swelling up to zap, and hit. */
export const STORM_PUFF_TEXTURES = {
  idle: 'storm-puff',
  charge: 'storm-puff-charge',
  hurt: 'storm-puff-hurt',
} as const;
