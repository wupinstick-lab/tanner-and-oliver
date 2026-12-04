import type { Facing } from '../components/movement';

/** Row order of every 4-direction sheet in public/assets/sprites (docs/ART.md). */
export const SHEET_DIRECTIONS: readonly Facing[] = ['down', 'left', 'right', 'up'];

/**
 * One sprite sheet: `<key>.png` + `<key>.json` in public/assets/sprites. Its atlas frames
 * are named `<animation>-<direction>-<n>`; we make one looping animation per direction,
 * keyed `<key>-<direction>` (e.g. `tanner-walk-down`).
 */
export interface SpriteSheetDef {
  key: string;
  animation: string;
  frames: number;
  fps: number;
}

const WALK_FPS = 10;
const IDLE_FPS = 5;

export const SPRITE_SHEETS: readonly SpriteSheetDef[] = [
  { key: 'tanner-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
  { key: 'tanner-walk', animation: 'walk', frames: 6, fps: WALK_FPS },
  { key: 'oliver-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
  { key: 'oliver-walk', animation: 'walk', frames: 6, fps: WALK_FPS },
  { key: 'grandpa-bramble-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
];

export interface CharacterSprite {
  idle: string;
  walk?: string;
  /** Pixel row inside the 32x32 frame where the feet touch the ground (used as the origin). */
  feetY: number;
}

export const CHARACTER_SPRITES = {
  tanner: { idle: 'tanner-idle', walk: 'tanner-walk', feetY: 27 },
  oliver: { idle: 'oliver-idle', walk: 'oliver-walk', feetY: 27 },
  // Grandpa is taller than the boys (hat and walking stick), so his feet sit lower.
  'grandpa-bramble': { idle: 'grandpa-bramble-idle', feetY: 30 },
} as const satisfies Record<string, CharacterSprite>;

export type CharacterId = keyof typeof CHARACTER_SPRITES;

export function animationKey(sheet: string, facing: Facing): string {
  return `${sheet}-${facing}`;
}
