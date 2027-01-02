/**
 * Darkness and light (docs/ART.md "Lantern light" and "Glow"). Dark rooms are covered by a
 * deep navy-purple overlay with circles of light cut out of it. Light edges are stepped and
 * dithered, never blurred, and every light flickers by a pixel now and then.
 */

/** Between the dialogue navy #1c1c2b and gloom purple #3c2a5a, so it isn't pure black. */
export const DARKNESS_COLOR = 0x1e1a36;
/** Below 1 so the room's shapes stay faintly visible in the dark. */
export const DARKNESS_ALPHA = 0.9;
/**
 * Night outdoors (cutscenes): the same colour, lighter, so the scene reads as a dark
 * evening, not a cave. docs/ART.md "Night".
 */
export const NIGHT_ALPHA = 0.7;
/**
 * Dusk outdoors (a map's `dusk` property, Firefly Meadow): a light teal-blue shade, so the
 * fireflies glow. Look B, picked from `assets-source/objects/firefly/dusk-options.png`.
 */
export const DUSK_COLOR = 0x1c345a;
export const DUSK_ALPHA = 0.38;
/**
 * Gloom haze (a map's `mist` property, Foggy Pass): ART.md's purple-grey Gloom overlay, which
 * the lantern clears a circle in. Look B, picked from `assets-source/objects/mist/mist-options.png`.
 */
export const MIST_COLOR = 0x3c2a5a;
export const MIST_ALPHA = 0.5;
/**
 * A festival night (a map's `evening` property, the Harvest Festival): a clear deep blue, darker
 * than dusk, so the strings of lanterns shine. Look C, picked from
 * `assets-source/maps/festival-options.png`.
 */
export const EVENING_COLOR = 0x1e1e46;
export const EVENING_ALPHA = 0.56;

/**
 * How long the Gloom takes to close in on a lit room once its torches are blown out, and to lift
 * once they all burn again (docs/plans/dungeon-3.md §2.4).
 */
export const GLOOM_FALL_MS = 700;
export const GLOOM_LIFT_MS = 900;

/** How many brightness steps a light has, counting "no light". More steps, smoother fade. */
export const LIGHT_LEVELS = 8;
/**
 * How wide the dithered edge between two brightness steps is, as a share of one step.
 * 0 gives hard rings; 1 dithers all the way across, so the light fades smoothly while
 * every pixel stays crisp.
 */
export const LIGHT_DITHER_WIDTH = 1;

/** A circle of light: how far it reaches and how much darkness it takes away (0–1). */
export interface LightLook {
  radius: number;
  strength: number;
}

export const LIGHT_KINDS = {
  /** The lantern's light around the leading boy. */
  leader: { radius: 44, strength: 1 },
  /** Some of the lantern's light reaches the boy behind. */
  follower: { radius: 24, strength: 0.7 },
  /** The lantern while Rocktopus's ink is on the leader. */
  inked: { radius: 22, strength: 0.9 },
  torch: { radius: 36, strength: 0.95 },
  'glow-small': { radius: 10, strength: 0.6 },
  'glow-medium': { radius: 18, strength: 0.75 },
  'glow-large': { radius: 34, strength: 0.75 },
  /** What a firework throws on the ground below it. */
  firework: { radius: 110, strength: 0.75 },
} as const satisfies Record<string, LightLook>;

export type LightKind = keyof typeof LIGHT_KINDS;

/** A light's radius may wobble by this many pixels either way. */
export const FLICKER_PX = 1;
/** How often a light picks a new wobble. Each light is a little out of step with the rest. */
export const FLICKER_STEP_MS = 140;

/** Where the lantern light sits on a boy: about chest height above his feet (px). */
export const LANTERN_HEIGHT = 10;

/** A crystal bat fades out over this many px beyond the edge of the boys' light. */
export const BAT_SEEN_FADE_PX = 16;

/**
 * Glow colours for the Tiled `glow` property (docs/ART.md). Glows are soft additive light,
 * tinted with the colour, on top of the hole they cut in the darkness.
 */
export const GLOW_COLORS = {
  firefly: 0xf8f08a,
  crystal: 0x5ce0e8,
  violet: 0xa070e0,
  gold: 0xf0c850,
  torch: 0xe06a3a,
  pink: 0xf090b8,
  green: 0x86c95a,
} as const satisfies Record<string, number>;

export type GlowColor = keyof typeof GLOW_COLORS;

export const GLOW_SIZES = ['small', 'medium', 'large'] as const;
export type GlowSize = (typeof GLOW_SIZES)[number];

/** How strong the coloured additive glow is; "soft and subtle, never neon". */
export const GLOW_ALPHA = 0.35;
/** The lantern tints the leader's light a little warm (firefly yellow). */
export const LANTERN_GLOW_ALPHA = 0.12;
