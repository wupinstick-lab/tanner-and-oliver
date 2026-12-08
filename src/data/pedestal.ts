/**
 * The stone pedestal in the Hero's Shrine (docs/STORY.md Quest 1), placed in Tiled as a
 * `pedestal` point at the middle of its base. It shows the Sword and Shield on top until the
 * boys take them. PixelLab art (assets-source/items/sword-and-shield/), 32x32.
 */
export const PEDESTAL = {
  full: 'pedestal-sword-and-shield',
  empty: 'pedestal-empty',
  /** Pixel row in the picture where it stands on the ground. */
  groundY: 32,
  /** Solid area at its base (px). */
  bodyWidth: 24,
  bodyHeight: 12,
  /** The area the leader faces to take the gear (px). */
  takeWidth: 26,
  takeHeight: 20,
  /** Where the "!" floats above the ground point (px). */
  bubbleHeight: 34,
} as const;
