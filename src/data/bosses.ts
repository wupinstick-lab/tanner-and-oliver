import type { DialogueId } from './dialogue';
import type { PickupId } from './pickups';

/** How a beaten boss goes (WorldScene `beatBoss`, the `Boss` shape in entities/Enemy.ts). */
export interface BossDefeat {
  /** The pickup it coughs up, if any; it lands on its `pickup` spot in the room. */
  coughs?: PickupId;
  /** What it says once the stone has landed. */
  dialogueId: DialogueId;
  /** Sitting dizzy before the sulk. */
  dizzyMs: number;
  stoneFlightMs: number;
  /** How high the stone flies at the top of its arc (px). */
  stoneArc: number;
  flopMs: number;
  /** How long it takes to sink out of sight once it's in the water. */
  sinkMs: number;
}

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
  coughs: 'glow-stone-1',
  dialogueId: 'croakwart_defeated',
  dizzyMs: 900,
  stoneFlightMs: 550,
  /** How high the stone flies at the top of its arc (px). */
  stoneArc: 24,
  /** Where he flops to, from his feet (px): back into the water behind his pad. */
  flopTo: { x: 0, y: -48 },
  flopMs: 600,
  flopHeight: 24,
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

/**
 * Rocktopus, Dungeon 2's boss (docs/plans/dungeon-2.md §4.4): the rules are in
 * src/systems/rocktopusBrain.ts. Times in ms, distances in px, damage in half-hearts.
 */
export interface RocktopusDef {
  /** 6 Tanner hits or 12 Oliver hits, over three dizzy spells or more. */
  maxHp: number;
  /** He starts throwing rocks and sweeping at this many hit points, and squirts ink at the next. */
  rocksAtHp: number;
  inkAtHp: number;
  /** Rock plates on his head; a bomb's blast knocks one off. */
  plates: number;
  /** A pause between moves. */
  sitMs: number;
  /** Two tentacles come up out of the floor holes nearest the leader and slam down at him. */
  slam: {
    holes: number;
    /** The floor cracks over the hole before anything comes up. */
    warnMs: number;
    riseMs: number;
    /** It stands up straight, swaying: a bomb beside it now knocks off a plate. */
    upMs: number;
    /** It falls flat toward the leader's side... */
    fallMs: number;
    /** ...and lies there a moment. */
    flatMs: number;
    sinkMs: number;
    /** Lying flat across its hole it is this long and this thick. */
    length: number;
    width: number;
    /** Standing up, this much of the floor round the hole is in its way. */
    upWidth: number;
    damage: number;
  };
  /** A rock thrown in an arc at where the leader stood; it breaks into pebbles where it lands. */
  rock: {
    /** He pauses this long after a throw, while it's in the air. */
    throwMs: number;
    flightMs: number;
    arc: number;
    /** Landing this close to the leader's feet hurts. */
    radius: number;
    damage: number;
    /** Every this-many-th rock has a bomb in it (dropped where it breaks). */
    bombEvery: number;
  };
  /** One tentacle sweeps flat along the floor across the room, along the leader's row. */
  sweep: {
    warnMs: number;
    /** px per second. */
    speed: number;
    length: number;
    width: number;
    damage: number;
  };
  /** An ink drop squirted at the leader: on him, the lantern light shrinks (LIGHT_KINDS.inked). */
  ink: {
    /** He pauses this long after a squirt. */
    throwMs: number;
    flightMs: number;
    arc: number;
    radius: number;
    /** How long the light stays small. */
    darkMs: number;
  };
  /** A landing rock or ink drop counts for this long (one hit, however fast the frame). */
  impactMs: number;
  /** All plates off: he flops onto the shore, dizzy, then slides back and they grow back. */
  flopMs: number;
  /** Where he flops to, from his feet in the pool. */
  shore: { x: number; y: number };
  dizzyMs: number;
  flinchMs: number;
  backMs: number;
  /** Grumpy (the ink phase): every move and pause takes this share of the time. */
  grumpySpeed: number;
}

/** His still pictures (assets-source/rocktopus/pack.py and effects/paint.py). */
/**
 * Rocktopus beaten (dungeon-2.md §4.4): dizzy on the shore, he slumps and coughs up Glow
 * Stone 2, then slides back into his pool and sinks.
 */
export const ROCKTOPUS_DEFEAT = {
  coughs: 'glow-stone-2',
  dialogueId: 'rocktopus_defeated',
  dizzyMs: 900,
  stoneFlightMs: 550,
  stoneArc: 24,
  /** Sliding back from the shore into the pool. */
  flopMs: 700,
  sinkMs: 600,
  /** His mouth, from his feet (px): where the stone comes out. */
  mouth: { x: 0, y: -14 },
} as const;

export const ROCKTOPUS_TEXTURES = {
  /** One per plate, drawn over the body (80x64 like his body frames). */
  plates: ['rocktopus-plate-1', 'rocktopus-plate-2', 'rocktopus-plate-3'],
  pebble: 'rocktopus-pebble',
  inkBlob: 'rocktopus-ink-blob',
  inkSplat: 'rocktopus-ink-splat',
  /** The thrown rock is the liftable rock. */
  rock: 'rock',
} as const;

export const ROCKTOPUS: RocktopusDef = {
  maxHp: 12,
  rocksAtHp: 8,
  inkAtHp: 4,
  plates: 3,
  sitMs: 900,
  slam: {
    holes: 2,
    warnMs: 700,
    riseMs: 350,
    upMs: 600,
    fallMs: 200,
    flatMs: 500,
    sinkMs: 350,
    length: 48,
    width: 14,
    upWidth: 14,
    damage: 1,
  },
  rock: { throwMs: 500, flightMs: 800, arc: 32, radius: 10, damage: 1, bombEvery: 3 },
  sweep: { warnMs: 800, speed: 130, length: 44, width: 12, damage: 1 },
  ink: { throwMs: 500, flightMs: 650, arc: 24, radius: 12, darkMs: 4000 },
  impactMs: 120,
  flopMs: 600,
  shore: { x: 0, y: 56 },
  dizzyMs: 4500,
  flinchMs: 250,
  backMs: 700,
  grumpySpeed: 0.75,
};

/**
 * The Gloom Knight, the Cloud Tower's mid-boss (docs/plans/dungeon-3.md §4.2): the rules are in
 * src/systems/gloomKnightBrain.ts. Times in ms, distances in px, speeds in px per second,
 * damage in half-hearts.
 */
export interface GloomKnightDef {
  /** 5 Tanner hits or 10 Oliver hits. */
  maxHp: number;
  walkSpeed: number;
  /** He stands a moment after each swing before he comes on again. */
  restMs: number;
  swing: {
    /** The sword goes up, and the floor shows where it will land. */
    warnMs: number;
    downMs: number;
    /** It's stuck in the floor: blows get through. */
    stuckMs: number;
    /** The strip it comes down on, from his feet. */
    length: number;
    width: number;
    damage: number;
  };
  /** Pulling the sword out again. */
  pullMs: number;
  /** A bomb leaves him staggering this long: blows get through. */
  staggerMs: number;
  flinchMs: number;
  /** The helmet pops off once he has lost this much since the fog last went in. */
  fogAfterDamage: number;
  openMs: number;
  closeMs: number;
  fog: {
    speed: number;
    /** How long it stays out, if it isn't hit `backAfterDamage` worth first. */
    outMs: number;
    backAfterDamage: number;
    /** It slips away from the leader at first: this long, it can't hurt or be hurt. */
    riseMs: number;
    riseSpeed: number;
    returnMs: number;
    /** How much of it shows out of the lantern light (0..1). */
    unlitAlpha: number;
  };
  /** Each time the fog goes back in, his moves take this share of the time they did... */
  pacePerRound: number;
  /** ...but never less than this share of what they took at first. */
  fastestPace: number;
  contactDamage: number;
}

export const GLOOM_KNIGHT: GloomKnightDef = {
  maxHp: 10,
  walkSpeed: 28,
  restMs: 500,
  swing: { warnMs: 800, downMs: 120, stuckMs: 2000, length: 44, width: 24, damage: 1 },
  pullMs: 500,
  staggerMs: 2000,
  flinchMs: 250,
  fogAfterDamage: 2,
  openMs: 900,
  closeMs: 700,
  fog: {
    speed: 34,
    outMs: 7000,
    backAfterDamage: 2,
    riseMs: 900,
    riseSpeed: 60,
    returnMs: 700,
    unlitAlpha: 0.45,
  },
  pacePerRound: 0.85,
  fastestPace: 0.65,
  contactDamage: 1,
};

/** Beaten: the armour falls in a heap and his helmet rolls to the boys and says sorry. */
export const GLOOM_KNIGHT_DEFEAT = {
  dialogueId: 'gloom_knight_defeated',
  /** He wobbles before he falls apart. */
  dizzyMs: 900,
  stoneFlightMs: 0,
  stoneArc: 0,
  /** The last of the fog drifts away. */
  flopMs: 900,
  sinkMs: 300,
  /** The helmet rolls this fast (px per second) and stops this short of the boys' feet. */
  rollSpeed: 70,
  rollStopShort: 22,
  /** ...but at least this far, out of the heap. */
  rollClear: 32,
  /** It turns a quarter every this many px. */
  rollQuarterPx: 10,
  /** How far the last fog rises as it goes. */
  fogRise: 24,
} as const;

/** His still pictures (assets-source/gloom-knight/pack.py); his sheets are in enemies.ts. */
export const GLOOM_KNIGHT_TEXTURES = {
  /** No helmet, nobody in. */
  empty: 'gloom-knight-empty',
  heap: 'gloom-knight-heap',
  helmet: 'gloom-knight-helmet',
  /** Point up; turned in quarters. */
  sword: 'gloom-knight-sword',
  portrait: 'gloom-knight-portrait',
} as const;

/**
 * Morty Muks, the final boss (docs/plans/dungeon-3.md §4.3): the rules are in
 * src/systems/mortyBrain.ts. Times in ms, distances in px, damage in half-hearts, angles in
 * degrees.
 */
export interface MortyDef {
  maxHp: number;
  /** He changes what he does at each of these, and no blow takes him past the next one. */
  phaseFloors: readonly number[];
  /** A moment to look at each other before he starts. */
  introMs: number;
  /** He floats this high, bobbing a little. */
  floatHeight: number;
  /** Where he floats about, from where he was placed. */
  spots: readonly { x: number; y: number }[];
  driftMs: number;
  /** His hands light up before he fires. */
  castMs: number;
  restMs: number;
  /** His volleys, one after another: each bolt's angle off the leader and how late it comes. */
  volleys: readonly (readonly { angle: number; afterMs: number }[])[];
  /** Knocked out of the air: the sword hurts him now. */
  dizzyMs: number;
  /** Having lost this much in one dizzy spell he gets away. */
  upAfterDamage: number;
  /** A stamp of the foot each time he tries something new. */
  tantrumMs: number;
  /** Poof: gone, and back somewhere else. */
  vanishMs: number;
  ring: {
    /** Him and his copies, round where he was placed. */
    places: readonly { x: number; y: number }[];
    /** They take turns; each lights up for `castMs` and fires one bolt. */
    everyMs: number;
    /** Turns round the ring before they poof and mix themselves up again. */
    rounds: number;
    /** A copy popped by the sword leaves a bolt, this much later. */
    revengeMs: number;
    /** After this many rings nobody has seen through, Oliver spots the shadow. */
    hintAfter: number;
  };
  gloom: {
    /** Arms up: then the torches go out. */
    summonMs: number;
    /** How many he blows out again after the first time (all of them then). */
    againCount: number;
    /** All lit again: the sword hurts him for this long. */
    dazzledMs: number;
    /** A small Gloom slime creeps in this often, while there are fewer than `maxSlimes`. */
    slimeEveryMs: number;
    maxSlimes: number;
    /** Where they creep in, from where he was placed: the one furthest from the leader. */
    slimeSpots: readonly { x: number; y: number }[];
  };
}

export const MORTY: MortyDef = {
  maxHp: 15,
  phaseFloors: [10, 5, 0],
  introMs: 900,
  floatHeight: 10,
  spots: [
    { x: 0, y: -16 },
    { x: -80, y: -8 },
    { x: 80, y: -8 },
    { x: -72, y: 32 },
    { x: 72, y: 32 },
    { x: 0, y: 40 },
  ],
  driftMs: 1000,
  castMs: 700,
  restMs: 900,
  volleys: [
    [{ angle: 0, afterMs: 0 }],
    [
      { angle: 0, afterMs: 0 },
      { angle: 0, afterMs: 500 },
    ],
    [
      { angle: -22, afterMs: 0 },
      { angle: 0, afterMs: 0 },
      { angle: 22, afterMs: 0 },
    ],
  ],
  dizzyMs: 3500,
  upAfterDamage: 4,
  tantrumMs: 1000,
  vanishMs: 600,
  ring: {
    places: [
      { x: -72, y: -20 },
      { x: 72, y: -20 },
      { x: 72, y: 36 },
      { x: -72, y: 36 },
    ],
    everyMs: 1300,
    rounds: 2,
    revengeMs: 500,
    hintAfter: 2,
  },
  gloom: {
    summonMs: 1100,
    againCount: 2,
    dazzledMs: 4500,
    slimeEveryMs: 5000,
    maxSlimes: 2,
    slimeSpots: [
      { x: -112, y: 8 },
      { x: 112, y: 8 },
    ],
  },
};

/**
 * Beaten, he sits down in a heap, says why he did it and hands over Glow Stone 3 (his lines'
 * `givesItem`); then he cheers up for `cheerMs`, and poofs away.
 */
export const MORTY_DEFEAT = {
  dialogueId: 'morty_defeated',
  dizzyMs: 1100,
  stoneFlightMs: 0,
  stoneArc: 0,
  cheerMs: 1400,
  flopMs: 1900,
  sinkMs: 400,
} as const;
