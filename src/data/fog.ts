/**
 * Gloom fog walls (docs/plans/overworld.md gates A and C): a Tiled `gate` with `look` `fog`.
 * The puff is the prologue cutscene's, packed closer so it reads as a wall.
 */
export const FOG_LOOK = 'fog';

export const FOG_WALL = {
  texture: 'gloom-fog',
  alpha: 0.9,
  /** Space between puffs along and down the wall (px); each puff is 48x26. */
  spacingX: 16,
  spacingY: 8,
  /** How far a puff drifts to each side (px), and how long there and back takes. */
  drift: 4,
  driftMs: 4200,
  /** How far round the drift the next puff is (0-1), so they don't sway as one. */
  stagger: 0.37,
} as const;
