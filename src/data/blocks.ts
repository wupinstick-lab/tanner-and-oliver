import type { BoyId } from '../core/GameState';

/** docs/STORY.md: only Tanner is strong enough to push heavy blocks. */
export const PUSH_BOY: BoyId = 'tanner';
/** How long he leans on a block before it gives, so brushing past never moves one. */
export const PUSH_DELAY_MS = 250;
/** Time for a block to slide one tile. */
export const PUSH_SLIDE_MS = 300;
/** Time for a block pushed into a pit to shrink away once it's over the edge. */
export const BLOCK_FALL_MS = 350;
/** It drops this far (px) while it shrinks. */
export const BLOCK_FALL_DROP = 6;
/** 4 frames of straining, looped. */
export const PUSH_FPS = 8;
/** How close (px) his body must be to the block's side to count as touching. */
export const PUSH_REACH = 1.5;

/**
 * What a heavy block looks like (Tiled `look`): its picture, and how many tiles wide and
 * tall it is (a square). Tiled places it by its top-left tile.
 */
export interface BlockLookDef {
  texture: string;
  tiles: number;
}

export const BLOCK_LOOKS = {
  stone: { texture: 'block', tiles: 1 },
  /** A big rock in the way outdoors (the Prologue's tutorial boulder). */
  boulder: { texture: 'block-boulder', tiles: 1 },
  /** The huge mossy stone in front of the Hero's Shrine door (Quest 1), 2x2 tiles. */
  shrine_stone: { texture: 'shrine-stone', tiles: 2 },
  /** A heavy tree stump in Thornroot Hollow (Dungeon 1); Tanner can push or pull it. */
  stump: { texture: 'stump', tiles: 1 },
  /** A sun-bleached stump washed up on Pebble Cove's sandbar. */
  driftwood: { texture: 'driftwood', tiles: 1 },
  /** The loose bookcase in Morty's library (Dungeon 3), 2x2 tiles: Tanner pulls it out. */
  bookcase: { texture: 'bookcase', tiles: 2 },
} as const satisfies Record<string, BlockLookDef>;

/** Floor switches and gates (painted in docs/ART.md colours; assets-source/objects/shrine). */
export const SWITCH_UP = 'switch-up';
export const SWITCH_DOWN = 'switch-down';
export const GATE_TEXTURE = 'gate';

/**
 * Timed switches and glow-bulb orbs (docs/plans/dungeon-1.md 2.4; Nature Dungeon pack pieces
 * cut out of tiles-thornroot by assets-source/objects/orb/cut.py).
 */
export const TIMED_SWITCH_UP = 'timed-switch-up';
export const TIMED_SWITCH_DOWN = 'timed-switch-down';
export const ORB_ON = 'orb-on';
export const ORB_OFF = 'orb-off';
/** The orb's pedestal is solid at its base, like a torch. */
export const ORB_BODY_WIDTH = 12;
export const ORB_BODY_HEIGHT = 8;
/** A sword hits the orb anywhere on the pedestal and bulb (centred, from the base up). */
export const ORB_HIT_WIDTH = 12;
export const ORB_HIT_HEIGHT = 26;
/** Where the bulb sits above the orb's base (px), for the puff when it lights for good. */
export const ORB_GLOW_HEIGHT = 22;

/** The pips that tick down over a running timed switch or orb (ART.md Gold ramp). */
export const TIMER_PIPS = {
  count: 4,
  size: 3,
  gap: 1,
  /** How far above the switch or orb the row of pips sits (px). */
  above: 4,
  fill: 0xf0c850,
  outline: 0x6a3c2a,
  /** Over everyone in the room, just under the Above layer (10 000) and puffs. */
  depth: 9_990,
} as const;

/** A gate's picture, repeated across its rectangle; pegs also have their sinking frames. */
export interface GateLookDef {
  texture: string;
  /** Pegs sink into the floor to open (through `mid`) and stay drawn there, flat (`down`). */
  pegs?: { mid: string; down: string };
  /** One picture bigger than the gate, this far from its corner (px), instead of repeating. */
  picture?: { x: number; y: number; width: number; height: number };
  /** How long `mid` shows, if not PEG_SINK_MS. */
  sinkMs?: number;
}

/**
 * What a gate looks like (Tiled `look`). `bars` is the hand-painted iron gate; `barred_door` is
 * the pack's barred stone arch, drawn over the matching open arch tiles (a 16x32 gate on them).
 * `portcullis` is the Nature Dungeon pack's, in pale stone, seen from the front: for a north or
 * south doorway (assets-source/objects/portcullis/cut.py). `portcullis_<dungeon>` is the same in
 * a dungeon's colours, with `_e` and `_w` side views for doorways in those walls, two tiles tall
 * (dungeons.py there; the Cloud Tower's gates and pegs: assets-source/objects/tower/objects.py).
 * Pegs (assets-source/objects/peg/paint.py, one shape in each dungeon's colours) wall off part
 * of a room, not a doorway.
 * `rope_bridge` works like pegs too: rolled up on the east bank of two tiles of water, it drops
 * across and the boys walk over it (assets-source/objects/rope-bridge/paint.py).
 */
export const GATE_LOOKS = {
  bars: { texture: GATE_TEXTURE },
  barred_door: { texture: 'gate-barred-door' },
  portcullis: { texture: 'gate-portcullis' },
  portcullis_mine: { texture: 'gate-portcullis-mine' },
  portcullis_mine_e: { texture: 'gate-portcullis-mine-e' },
  portcullis_mine_w: { texture: 'gate-portcullis-mine-w' },
  portcullis_tower: { texture: 'gate-portcullis-tower' },
  portcullis_tower_e: { texture: 'gate-portcullis-tower-e' },
  portcullis_tower_w: { texture: 'gate-portcullis-tower-w' },
  portcullis_thornroot: { texture: 'gate-portcullis-thornroot' },
  portcullis_thornroot_e: { texture: 'gate-portcullis-thornroot-e' },
  portcullis_thornroot_w: { texture: 'gate-portcullis-thornroot-w' },
  pegs_mine: { texture: 'peg-mine-up', pegs: { mid: 'peg-mine-mid', down: 'peg-mine-down' } },
  pegs_thornroot: {
    texture: 'peg-thornroot-up',
    pegs: { mid: 'peg-thornroot-mid', down: 'peg-thornroot-down' },
  },
  pegs_tower: { texture: 'peg-tower-up', pegs: { mid: 'peg-tower-mid', down: 'peg-tower-down' } },
  rope_bridge: {
    texture: 'rope-bridge-up',
    pegs: { mid: 'rope-bridge-mid', down: 'rope-bridge-down' },
    picture: { x: -8, y: -8, width: 48, height: 32 },
    sinkMs: 220,
  },
} as const satisfies Record<string, GateLookDef>;

/** Every gate picture, to load. */
export const GATE_TEXTURES: string[] = Object.values(GATE_LOOKS).flatMap((def: GateLookDef) =>
  def.pegs ? [def.texture, def.pegs.mid, def.pegs.down] : [def.texture],
);

/** How long pegs show half sunk on the way down or up (ms). */
export const PEG_SINK_MS = 80;

export type GateLook = keyof typeof GATE_LOOKS;
export const DEFAULT_GATE_LOOK: GateLook = 'bars';

export type BlockLook = keyof typeof BLOCK_LOOKS;
export const DEFAULT_BLOCK_LOOK: BlockLook = 'stone';
