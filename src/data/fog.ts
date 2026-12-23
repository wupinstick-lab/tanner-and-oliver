/**
 * Gloom fog walls (docs/plans/overworld.md gates A and C): a Tiled `gate` with `look` `fog`.
 * The puff is the prologue cutscene's, packed closer so it reads as a wall.
 */
export const FOG_LOOK = 'fog';

/**
 * Big soft puffs drifting slowly across a misty map (Foggy Pass), over the haze: the fog
 * wall's puff at twice the size, flat Gloom lilac, see-through.
 */
export const MIST_PUFFS = {
  texture: 'gloom-fog',
  /** Whole pixels only (CLAUDE.md): each puff pixel is drawn 2x2. */
  scale: 2,
  tint: 0x8a6ac0,
  alpha: 0.45,
  /** One puff for every this many px of map area, so a bigger map gets more. */
  areaPerPuff: 14_000,
  /** px a second, to the east; each puff a little faster or slower than the last. */
  speed: 5,
  speedSpread: 2,
} as const;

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
