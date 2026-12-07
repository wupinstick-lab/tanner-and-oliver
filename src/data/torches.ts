/**
 * Torches: stone braziers placed in Tiled as `torch` points (the middle of the base). The
 * lantern lights them. Art in public/assets/sprites (painted by
 * assets-source/objects/torch/paint.py).
 */
export const TORCH_UNLIT = 'torch-unlit';
/** One-row sheet with the flame's frames (listed in SPRITE_SHEETS). */
export const TORCH_LIT = 'torch-lit';
export const TORCH_FPS = 8;

/** Pixel row in the 16x32 picture where the base meets the ground. */
export const TORCH_GROUND_Y = 30;
/** The solid part the boys bump into, standing on the ground point (px). */
export const TORCH_BODY_WIDTH = 12;
export const TORCH_BODY_HEIGHT = 10;
/** Area in front of the boy that counts as "facing the torch" (px). */
export const TORCH_REACH_WIDTH = 14;
export const TORCH_REACH_HEIGHT = 14;
/** Where the flame (and its light) is, above the ground point (px). */
export const TORCH_FLAME_HEIGHT = 18;
/** Space between the top of the torch and the "!" bubble over it (px). */
export const TORCH_BUBBLE_HEIGHT = 26;
