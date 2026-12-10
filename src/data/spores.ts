/** The puffshroom's spore cloud (docs/plans/dungeon-1.md §4.3). */

/** Strip of 32x32 frames painted by assets-source/puffshroom/spore-cloud/paint.py. */
export const SPORE_TEXTURE = 'spore-cloud';
export const SPORE_FRAMES = 5;
/** How long a cloud hangs about, burst and fade included. */
export const SPORE_CLOUD_MS = 2500;
/** Frame 0 (the burst) shows this long; frames 1-2 drift while it lingers; 3-4 fade it out. */
export const SPORE_BURST_MS = 120;
export const SPORE_DRIFT_FRAME_MS = 250;
export const SPORE_FADE_MS = 400;
/** A boy whose feet are this close to the cloud's middle walks slowly (about 24 px across). */
export const SPORE_RADIUS = 12;
/** Walking speed inside a cloud, as a share of normal. A dash isn't slowed. */
export const SPORE_SLOW = 0.5;
/** The cloud is drawn this far above the point it was puffed from (the puffshroom's feet). */
export const SPORE_LIFT = 8;
