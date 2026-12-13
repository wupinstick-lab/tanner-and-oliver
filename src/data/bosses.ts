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
}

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
};
