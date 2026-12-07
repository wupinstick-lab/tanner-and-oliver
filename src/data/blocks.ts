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
