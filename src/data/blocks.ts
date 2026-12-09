import type { BoyId } from '../core/GameState';

/** docs/STORY.md: only Tanner is strong enough to push heavy blocks. */
export const PUSH_BOY: BoyId = 'tanner';
/** How long he leans on a block before it gives, so brushing past never moves one. */
export const PUSH_DELAY_MS = 250;
/** Time for a block to slide one tile. */
export const PUSH_SLIDE_MS = 300;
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
} as const satisfies Record<string, BlockLookDef>;

/** Floor switches and gates (painted in docs/ART.md colours; assets-source/objects/shrine). */
export const SWITCH_UP = 'switch-up';
export const SWITCH_DOWN = 'switch-down';
export const GATE_TEXTURE = 'gate';

/**
 * What a gate looks like (Tiled `look`): its picture, repeated across the gate's rectangle.
 * `bars` is the hand-painted iron gate; `barred_door` is the pack's barred stone arch, drawn
 * over the matching open arch tiles (a 16x32 gate on them).
 */
export const GATE_LOOKS = {
  bars: GATE_TEXTURE,
  barred_door: 'gate-barred-door',
} as const satisfies Record<string, string>;

export type GateLook = keyof typeof GATE_LOOKS;
export const DEFAULT_GATE_LOOK: GateLook = 'bars';

export type BlockLook = keyof typeof BLOCK_LOOKS;
export const DEFAULT_BLOCK_LOOK: BlockLook = 'stone';
