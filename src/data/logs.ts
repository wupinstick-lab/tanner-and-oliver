/**
 * Rolling logs (docs/plans/dungeon-1.md 2.5). Painted in ART.md colours by
 * assets-source/objects/log/paint.py: an atlas with roll-<direction>-<0..3> frames.
 */
export const LOG_TEXTURE = 'log-roll';
export const LOG_FPS = 12;
/**
 * Speed along the lane (px/s). With a log every 500 ms the gap a log leaves is about 0.35 s,
 * shorter than walking across a 2-tile lane (0.46 s for Oliver), so only a dash gets past.
 */
export const LOG_SPEED = 120;
/** A log lies across its lane: 32 px long (the lane is two tiles wide) and 16 px thick. */
export const LOG_LENGTH = 32;
export const LOG_THICKNESS = 16;
/** The part of the frame that hurts: the trunk, a little smaller than the picture. */
export const LOG_HIT = { inset: 3, depth: 10 } as const;
/** Half a heart, like touching a slime. */
export const LOG_DAMAGE = 1;
