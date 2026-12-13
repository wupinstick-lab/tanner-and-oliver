import type { PickupId } from './pickups';

/**
 * Boss numbers. King Croakwart, Dungeon 1's boss (docs/plans/dungeon-1.md §4.4): the rules
 * are in src/systems/croakwartBrain.ts. Times in ms, distances in px, damage in half-hearts.
 */
export interface CroakwartDef {
  /** 6 Tanner hits or 12 Oliver hits. */
  maxHp: number;
  /** He moves on to the tongue phase at this many hit points, and gets grumpy at the next. */
  tongueAtHp: number;
  grumpyAtHp: number;
  /** A pause between moves. */
  sitMs: number;
  hop: {
    /** He crouches while his shadow shows where he'll land. */
    warnMs: number;
    airMs: number;
    /** He sits a moment after landing. */
    landMs: number;
    /** Hops at the leader, but never further than this. */
    maxDistance: number;
    /** Top of the hop above the ground. */
    height: number;
  };
  /** The ring that runs out along the ground when he lands. */
  shockwave: { ms: number; radius: number; thickness: number; damage: number };
  /** His throat sac is puffed this long: the boomerang's chance to stun him. */
  puffMs: number;
  /** Dizzy after the boomerang hits his puffed sac: the sword hurts him now. */
  dizzyMs: number;
  /** How long he flinches after a sword hit (still dizzy). */
  flinchMs: number;
  tongue: {
    /** It flashes (the mouth glows) before it shoots. */
    warnMs: number;
    outMs: number;
    holdMs: number;
    backMs: number;
    length: number;
    width: number;
    damage: number;
  };
  /** Croaking out slimes between tongues: never more than `maxSlimes` on the floor. */
  croak: { ms: number; count: number; maxSlimes: number };
  /** Grumpy: every hop, tongue and pause takes this share of the time. */
  grumpySpeed: number;
  grumpyPuffMs: number;
  /** Touching him (when he's on the ground and not dizzy). */
  contactDamage: number;
  /**
   * Where his feet may come down: the room less this much from each edge (the walls, and
   * the water round the pond's rim in room 9: his body stays on the grass).
   */
  arenaInset: { left: number; top: number; right: number; bottom: number };
  /** His mouth, from his feet: where the tongue comes out. */
  mouth: { x: number; y: number };
  /** Space between the tongue's beads. */
  tongueBeadGap: number;
  /** The landing ring's line width and colour (Water ramp). */
  ringLine: number;
  ringColor: number;
  /** His shadow on the ground, as a multiple of the small character shadow. */
  shadowScale: number;
  /** His health bar at the top of the screen: size, colours (Gold trim), distance from the top. */
  healthBar: {
    width: number;
    height: number;
    top: number;
    fill: number;
    back: number;
    outline: number;
  };
}

/** The tongue's bead and tip (assets-source/king-croakwart/pack.py). */
export const CROAKWART_TONGUE = ['croakwart-tongue-segment', 'croakwart-tongue-tip'] as const;

/**
 * His defeat scene (dungeon-1.md §4.4): dizzy, he sits down hard and coughs up the Glow
 * Stone, which arcs onto the grass in front of him; after his lines he flops into the pond
 * behind him and sinks out of sight.
 */
export const CROAKWART_DEFEAT = {
  /** The pickup he coughs up; it lands on its `pickup` spot in the room. */
  coughs: 'glow-stone-1' satisfies PickupId,
  dizzyMs: 900,
  stoneFlightMs: 550,
  /** How high the stone flies at the top of its arc (px). */
  stoneArc: 24,
  /** Where he flops to, from his feet (px): back into the water behind his pad. */
  flopTo: { x: 0, y: -48 },
  flopMs: 600,
  flopHeight: 24,
  /** How long he takes to sink out of sight once he's in the water. */
  sinkMs: 500,
} as const;

/** Where croaked slimes pop out: this far to either side of his feet, and a little in front. */
export const CROAK_SLIME_SPREAD = 28;
export const CROAK_SLIME_DROP = 6;

export const KING_CROAKWART: CroakwartDef = {
  maxHp: 12,
  tongueAtHp: 8,
  grumpyAtHp: 4,
  sitMs: 700,
  hop: { warnMs: 600, airMs: 550, landMs: 350, maxDistance: 96, height: 28 },
  shockwave: { ms: 450, radius: 44, thickness: 6, damage: 1 },
  puffMs: 2000,
  dizzyMs: 3000,
  flinchMs: 250,
  tongue: {
    warnMs: 600,
    outMs: 220,
    holdMs: 180,
    backMs: 260,
    length: 112,
    width: 8,
    damage: 1,
  },
  croak: { ms: 900, count: 2, maxSlimes: 3 },
  grumpySpeed: 0.7,
  grumpyPuffMs: 1500,
  contactDamage: 1,
  arenaInset: { left: 52, top: 88, right: 52, bottom: 18 },
  mouth: { x: 0, y: -22 },
  tongueBeadGap: 5,
  ringLine: 2,
  ringColor: 0x7cc0f0,
  shadowScale: 3,
  healthBar: {
    width: 96,
    height: 4,
    top: 4,
    fill: 0xd89a32,
    back: 0x2a1e2e,
    outline: 0x6a3c2a,
  },
};
