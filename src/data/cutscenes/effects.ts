/** How cutscene weather and effects look (docs/ART.md: stormy, magical, never pure black). */

/** Rain: thin streaks in the Water ramp's light blue, falling slightly sideways. */
export const RAIN = {
  drops: 70,
  color: 0x7cc0f0,
  alpha: 0.55,
  length: 4,
  /** px per second */
  fallSpeed: 260,
  driftSpeed: -50,
} as const;

/** Lightning: the screen flashes cloud white (#eef0ff) and gives a small rumble. */
export const LIGHTNING = { color: 0xeef0ff, alpha: 0.75, shakeIntensity: 0.006 } as const;

/** Gloom fog (docs/ART.md "The Gloom"): drifting puffs and a low purple-gray overlay. */
export const FOG = {
  puffs: 9,
  puffAlpha: 0.55,
  /** px per second, right to left */
  driftSpeed: 14,
  overlayColor: 0x3c2a5a,
  overlayAlpha: 0.25,
} as const;

/** Fog blowing away: each puff starts up to this share of the time late, then speeds off. */
export const FOG_LIFT_STAGGER = 0.4;

/**
 * The lighthouse beam: see-through cones of lamp gold laid over each other, so it is
 * brightest near the lamp and steps down further out (no blur, docs/ART.md "Glow"). Seen from
 * above at a slant, so it is squashed up and down.
 */
export const BEAM = {
  color: 0xf0c850,
  squash: 0.6,
  /** The lamp's middle, this far above the `lamp` mark (px). */
  lampHeight: 4,
  /** The long ones reach the village square from the hill. */
  cones: [
    { length: 1000, halfAngle: 9, alpha: 0.14 },
    { length: 300, halfAngle: 8, alpha: 0.08 },
    { length: 130, halfAngle: 7, alpha: 0.08 },
    { length: 1000, halfAngle: 4, alpha: 0.14 },
  ],
  /** Morty's tower is due east; the beam is dark this close to it (degrees) and fades in after. */
  tower: { heading: 0, dark: 14, fade: 16 },
} as const;

/** Actors jumping for joy: how high (px), and how long one hop takes. */
export const HOP = { height: 5, ms: 260, stagger: 70 } as const;

/** Captions like "The next morning..." stay on screen this long before fading. */
export const CAPTION_FADE_MS = 400;

/** A skip press this soon after the cutscene starts is the key that started it, held. */
export const SKIP_ARM_MS = 600;
export const SKIP_FADE_MS = 300;

/** Pictures cutscenes use (public/assets/sprites/<key>.png), painted by assets-source scripts. */
export const CUTSCENE_TEXTURES = ['glow-stones', 'morty-cloud', 'gloom-fog'] as const;
