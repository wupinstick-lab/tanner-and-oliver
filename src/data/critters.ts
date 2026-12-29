/**
 * Harmless little animals that make a place feel alive (docs/plans/coast.md). Nothing hurts
 * them and they hurt nobody. Placed in Tiled as `critter` objects with a `kind`: a crab is a
 * rectangle (the strip of sand it scuttles along), a gull a point (where it perches).
 */
export const CRITTER_KINDS = ['crab', 'gull'] as const;
export type CritterKind = (typeof CRITTER_KINDS)[number];

export const CRAB_SHEETS = { idle: 'crab-idle', scuttle: 'crab-scuttle' } as const;
export const GULL_SHEETS = { idle: 'gull-idle', fly: 'gull-fly' } as const;
export const CRITTER_FPS = { crabIdle: 2, crabScuttle: 10, gullIdle: 1, gullFly: 9 } as const;

/** Where their feet are in their frames: the share of the frame's height above them. */
export const CRAB_FEET = 13 / 16;
export const GULL_FEET = 16 / 20;

/** Crabs only go sideways: a stroll and a rest, or a scurry when the leader comes near. */
export const CRAB = {
  strollSpeed: 14,
  scurrySpeed: 60,
  strollMs: { min: 500, max: 1300 },
  restMs: { min: 600, max: 2000 },
  /** It bolts when the leader is this close (px), and stops once he is this far. */
  fleeRadius: 30,
  calmRadius: 52,
} as const;

export const GULL = {
  /** It takes off when the leader is this close to it (px)... */
  fleeRadius: 36,
  /** ...and only comes back once he is this far from its perch. */
  returnRadius: 72,
  /** How long it stays away at least. */
  awayMs: 5000,
  flySpeed: 90,
  /** Flying off, how much of its way is up the map (out to sea). */
  seaward: 0.5,
  /** How high it flies (px) and how fast it climbs (px per second). */
  height: 36,
  climbSpeed: 60,
  /** Gone once this far outside the room (px). */
  offMap: 24,
} as const;
