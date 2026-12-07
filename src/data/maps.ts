/**
 * Every Tiled map in public/assets/maps/<key>.tmj, the tilesets it embeds (Tiled tileset
 * name = texture key = public/assets/tilesets/<key>.png) and the spawn used when a saved
 * position there can't be used.
 */
export const MAPS = {
  'test-room': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  'test-room-east': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'west-edge' },
  'test-puzzle': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'south-edge' },
  'test-push': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'east-edge' },
  'test-dark': { tilesets: ['tiles-cave'], defaultSpawn: 'east-edge' },
  'grandpa-house': { tilesets: ['tiles-interior'], defaultSpawn: 'entrance' },
} as const satisfies Record<string, { tilesets: readonly string[]; defaultSpawn: string }>;

export type MapKey = keyof typeof MAPS;

/** Where a new game starts. */
export const START_MAP: MapKey = 'test-room';

export function isMapKey(key: string): key is MapKey {
  return Object.hasOwn(MAPS, key);
}

/** Every tileset image any map uses, once each. */
export const MAP_TILESETS: readonly string[] = [
  ...new Set(Object.values(MAPS).flatMap((m) => m.tilesets)),
];

/** Fade out and back in when walking through a door. */
export const ROOM_FADE_MS = 250;

/** A boy who won't go through a door (e.g. into the dark) backs out this far (px), this fast. */
export const DOOR_BACK_OFF_PX = 12;
export const DOOR_BACK_OFF_MS = 220;
