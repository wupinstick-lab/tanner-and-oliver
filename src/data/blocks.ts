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

/** What a heavy block looks like (Tiled `look`): texture key, drawn over its one tile. */
export const BLOCK_LOOKS = {
  stone: 'block',
  /** A big rock in the way outdoors (the Prologue's tutorial boulder). */
  boulder: 'block-boulder',
} as const satisfies Record<string, string>;

export type BlockLook = keyof typeof BLOCK_LOOKS;
export const DEFAULT_BLOCK_LOOK: BlockLook = 'stone';
