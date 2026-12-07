/**
 * Crystals: small glowing clusters placed in Tiled as `crystal` points (the middle of the
 * base). They glow crystal cyan unless the object's `glow` says otherwise. Art: a PixelLab
 * Pixen draft (24x24) snapped to ART.md colours by assets-source/objects/crystal/clean.py.
 */
export const CRYSTAL_TEXTURE = 'crystal';
/** Pixel row in the 24x24 picture where the rock meets the ground. */
export const CRYSTAL_GROUND_Y = 21;
/** The solid part the boys bump into, standing on the ground point (px). */
export const CRYSTAL_BODY_WIDTH = 14;
export const CRYSTAL_BODY_HEIGHT = 6;
/** Where the glow sits, above the ground point: the middle of the crystals (px). */
export const CRYSTAL_GLOW_HEIGHT = 12;
