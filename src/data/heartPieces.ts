/** Pieces of heart (docs/plans/collectibles.md): every fourth one makes a new heart. */
export const PIECES_PER_HEART = 4;

/**
 * How one looks in the world: the Ranch pack's heart with a small heart in it. This and the
 * hearts below are cut by assets-source/objects/heart-piece/cut.py.
 */
export const HEART_PIECE_ICON = 'heart-piece';

/** The Pause screen's heart, with 0 to 4 quarters filled. */
export const HEART_PIECE_TEXTURES = [
  'heart-pieces-0',
  'heart-pieces-1',
  'heart-pieces-2',
  'heart-pieces-3',
  'heart-pieces-4',
] as const;

/** From the heart's bottom edge up to its middle (px), where it sparkles when it's whole. */
export const HEART_PIECE_MIDDLE_UP = 8;

/** The count on the Pause screen: the heart's middle, and how far right of it the text starts. */
export const HEART_PIECE_COUNT = { x: 18, y: 18, textX: 12 } as const;
