import type { DungeonId } from './dungeons';

/** Thornroot Hollow's rooms: the bark hollow, with mushrooms and such from the outdoors. */
const THORNROOT_TILESETS = ['tiles-thornroot', 'tiles-outdoors'];

/**
 * Every Tiled map in public/assets/maps/<key>.tmj, the tilesets it embeds (Tiled tileset
 * name = texture key = public/assets/tilesets/<key>.png) and the spawn used when a saved
 * position there can't be used. A `cutscene` map is only a stage for a cutscene: nobody
 * walks there, and its spawn points may be off-screen (where actors fly in from).
 */
export const MAPS = {
  'test-room': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  'test-room-east': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'west-edge' },
  'test-puzzle': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'south-edge' },
  'test-push': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'east-edge' },
  /** Pulling stumps (Dungeon 1 build step 3); no door leads here. */
  'test-pull': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  /** Lifting and throwing rocks and pots (Dungeon 1 build step 4); no door leads here. */
  'test-lift': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  /** Vine walls the sword cuts (Dungeon 1 build step 5); no door leads here. */
  'test-vine': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  /** Timed switches, orbs and a gate kept open by its chest (Dungeon 1 build step 6). */
  'test-timed': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  /** Rolling logs Oliver dashes through (Dungeon 1 build step 7); no door leads here. */
  'test-logs': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  /**
   * Small keys, key doors and the big door (Dungeon 1 build step 8); no door leads here. It
   * counts as Thornroot Hollow so its keys show on the HUD.
   */
  'test-keys': {
    tilesets: ['tiles-thornroot'],
    defaultSpawn: 'start',
    dungeon: 'thornroot',
  },
  /** The boomerang: stun, orb, fetching (Dungeon 1 build step 9); no door leads here. */
  'test-boomerang': {
    tilesets: ['tiles-thornroot'],
    defaultSpawn: 'start',
    dungeon: 'thornroot',
  },
  /** The thorn snapper and the puffshroom (Dungeon 1 build step 10); no door leads here. */
  'test-enemies': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  /** Bombs, cracked walls and boulders (Dungeon 2 build step 2); no door leads here. */
  'test-bombs': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  'test-crumble': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  'test-carts': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  'test-enemies-2': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  'test-enemies-2-dark': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  /** Fog wisps in the dark (Foggy build step 2): only the lantern's light lets blows land. */
  'test-wisp': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  /** The shield, bolt statues and storm crystals (docs/plans/dungeon-3.md step 1); no door. */
  'test-shield': { tilesets: ['tiles-tower'], defaultSpawn: 'start' },
  /** The storm puff (docs/plans/dungeon-3.md step 2); no door leads here. */
  'test-enemies-3': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  /** Cloud floor and the coming and going Gloom (docs/plans/dungeon-3.md step 3); no door. */
  'test-cloud': { tilesets: ['tiles-tower'], defaultSpawn: 'start' },
  /** Pieces of heart (docs/plans/coast.md step 2); no door leads here. */
  'test-heart': { tilesets: ['tiles-thornroot'], defaultSpawn: 'start' },
  /** Every crystal look in a dark room of tiles-gloomstone (build step 6); no door leads here. */
  'test-crystals': { tilesets: ['tiles-gloomstone'], defaultSpawn: 'start' },
  'test-cracked': { tilesets: ['tiles-gloomstone'], defaultSpawn: 'start' },
  // King Croakwart before his pond is built (assets-source/maps/test-boss.py).
  'test-boss': { tilesets: THORNROOT_TILESETS, defaultSpawn: 'start' },
  // Rocktopus before room 11 is built (assets-source/maps/test-boss-2.py).
  'test-boss-2': { tilesets: ['tiles-gloomstone'], defaultSpawn: 'start' },
  // The Gloom Knight before room 9 is built (assets-source/maps/test-boss-3.py).
  'test-boss-3': { tilesets: ['tiles-tower'], defaultSpawn: 'start' },
  // Morty Muks before the roof, room 14, is built (assets-source/maps/test-boss-4.py).
  'test-boss-4': { tilesets: ['tiles-tower'], defaultSpawn: 'start' },
  // Gloomstone Mines (Dungeon 2), drafted by assets-source/maps/gloomstone-srw.py.
  'gloomstone-gate': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'entrance',
    dungeon: 'gloomstone',
  },
  'gloomstone-junction': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'south-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-carts': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'east-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-crumble': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'west-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-depot': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'north-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-storeroom': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'south-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-beetles': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'south-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-gallery': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'east-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-switchback': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'west-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-shaft': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'west-door',
    dungeon: 'gloomstone',
  },
  'gloomstone-cave': {
    tilesets: ['tiles-gloomstone'],
    defaultSpawn: 'south-door',
    dungeon: 'gloomstone',
  },
  // Morty's Cloud Tower (Dungeon 3), drafted by assets-source/maps/tower-srw.py.
  'tower-gate': { tilesets: ['tiles-tower'], defaultSpawn: 'entrance', dungeon: 'tower' },
  'tower-gallery': { tilesets: ['tiles-tower'], defaultSpawn: 'east-door', dungeon: 'tower' },
  'tower-puffs': { tilesets: ['tiles-tower'], defaultSpawn: 'west-door', dungeon: 'tower' },
  'tower-terrace': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  'tower-cloudwalk': { tilesets: ['tiles-tower'], defaultSpawn: 'east-door', dungeon: 'tower' },
  'tower-crossfire': { tilesets: ['tiles-tower'], defaultSpawn: 'west-door', dungeon: 'tower' },
  'tower-pantry': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  // Its dark floor and the landing over it, by assets-source/maps/tower-dark-srw.py.
  'tower-dark': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  'tower-library': { tilesets: ['tiles-tower'], defaultSpawn: 'east-door', dungeon: 'tower' },
  'tower-knight': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  'tower-landing': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  // The storm works, the hat attic and Morty's room, by assets-source/maps/tower-works-srw.py.
  'tower-works': { tilesets: ['tiles-tower'], defaultSpawn: 'east-door', dungeon: 'tower' },
  'tower-attic': { tilesets: ['tiles-tower'], defaultSpawn: 'east-door', dungeon: 'tower' },
  'tower-bedroom': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  'tower-roof': { tilesets: ['tiles-tower'], defaultSpawn: 'south-door', dungeon: 'tower' },
  // Thornroot Hollow (Dungeon 1), drafted by assets-source/maps/thornroot-srw.py.
  'thornroot-gate': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'entrance',
    dungeon: 'thornroot',
  },
  'thornroot-hub': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'south-door',
    dungeon: 'thornroot',
  },
  'thornroot-stumps': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'east-door',
    dungeon: 'thornroot',
  },
  'thornroot-logs': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'north-door',
    dungeon: 'thornroot',
  },
  'thornroot-grotto': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'west-door',
    dungeon: 'thornroot',
  },
  // Room 6, drafted by assets-source/maps/thornroot-island-srw.py.
  'thornroot-island': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'east-door',
    dungeon: 'thornroot',
  },
  // Room 7, drafted by assets-source/maps/thornroot-snappers-srw.py.
  'thornroot-snappers': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'south-door',
    dungeon: 'thornroot',
  },
  // Room 8, drafted by assets-source/maps/thornroot-bridge-srw.py.
  'thornroot-bridge': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'west-door',
    dungeon: 'thornroot',
  },
  // Room 9, King Croakwart's pond, drafted by assets-source/maps/thornroot-pond-srw.py.
  'thornroot-pond': {
    tilesets: THORNROOT_TILESETS,
    defaultSpawn: 'south-door',
    dungeon: 'thornroot',
  },
  /** Walls of Gloom fog (Quest 2 build step 1); no door leads here. */
  'test-fog': { tilesets: ['tiles-overworld', 'tiles-trees'], defaultSpawn: 'start' },
  'test-dark': { tilesets: ['tiles-cave'], defaultSpawn: 'east-edge' },
  'grandpa-house': { tilesets: ['tiles-home'], defaultSpawn: 'entrance' },
  'pinebrook-village': {
    // tiles-overworld only for the old fountain and hen coop (no match in the new packs).
    tilesets: [
      'tiles-exterior',
      'tiles-market',
      'tiles-ranch',
      'tiles-overworld',
      'tiles-outdoors',
      'tiles-slope-cliff',
      'tiles-pines',
      'tiles-village-coast',
      'tiles-buildings',
    ],
    defaultSpawn: 'west-edge',
  },
  'whispering-woods': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-pines',
      'tiles-slope-cliff',
      'tiles-buildings',
    ],
    defaultSpawn: 'south-edge',
  },
  /** The farmer's land north of the village: the runaway chicken's meadow (Quest 1). */
  'farm-fields': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-farm',
      'tiles-buildings',
    ],
    defaultSpawn: 'south-edge',
  },
  /** East of the village, once the fog there has lifted: where the fireflies are (Quest 2). */
  'firefly-meadow': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-slope-cliff',
      'tiles-meadow',
      'tiles-pines',
    ],
    defaultSpawn: 'west-edge',
  },
  /** East of the meadow: the lake, on the way to the mines (Dungeon 2). */
  'glimmer-lake': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-slope-cliff',
      'tiles-lake',
      'tiles-pines',
    ],
    defaultSpawn: 'west-edge',
  },
  /** The dark trail to the Gloomstone Mines; its stairs north to Foggy Pass fog up until D2. */
  'mines-trail': {
    tilesets: ['tiles-exterior', 'tiles-outdoors', 'tiles-pines', 'tiles-trail'],
    defaultSpawn: 'west-edge',
  },
  /** Up the trail's stairs once Dungeon 2 is cleared: the rocky way to the peak (step 18). */
  'foggy-pass': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-pines',
      'tiles-pass',
    ],
    defaultSpawn: 'south-edge',
  },
  /** The dark cliff top over the pass, where Morty's Cloud Tower stands (Dungeon 3's door). */
  'foggy-peak': {
    tilesets: ['tiles-exterior', 'tiles-outdoors', 'tiles-pines', 'tiles-peak'],
    defaultSpawn: 'south-edge',
  },
  /** Pip's lighthouse on the north coast, up the stairs from the meadow. */
  'lighthouse-hill': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-market',
      // Only six tiles of the old sheet, like the village.
      'tiles-overworld',
      'tiles-slope-cliff',
      'tiles-lighthouse',
      'tiles-hill',
      'tiles-buildings',
    ],
    defaultSpawn: 'south-edge',
  },
  /** Over the hill's bridge, optional: Grandpa's old rowboat (step 19b). */
  'pebble-cove': {
    tilesets: [
      'tiles-exterior',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-rowboat',
      'tiles-cove',
    ],
    defaultSpawn: 'west-edge',
  },
  /** Behind the cracked rock on the cove's beach, optional: a piece of heart (step 19b). */
  'sea-cave': {
    tilesets: ['tiles-outdoors', 'tiles-village-coast', 'tiles-cove', 'tiles-sea-cave'],
    defaultSpawn: 'entrance',
  },
  /** Past the cove, optional: Morty's old spying camp (step 19b). */
  'morty-lookout': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-pines',
      'tiles-lookout',
    ],
    defaultSpawn: 'west-edge',
  },
  'heros-shrine': { tilesets: ['tiles-shrine'], defaultSpawn: 'entrance' },
  'heros-shrine-altar': { tilesets: ['tiles-shrine'], defaultSpawn: 'entrance' },
  treehouse: { tilesets: ['tiles-home'], defaultSpawn: 'start' },
  'treehouse-yard': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-slope-cliff',
      'tiles-pines',
      'tiles-treehouse',
    ],
    defaultSpawn: 'treehouse-ladder',
  },
  /** The Harvest Festival (the ending): no doors; Morty's talk ends the evening. */
  'pinebrook-festival': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-overworld',
      'tiles-outdoors',
      'tiles-slope-cliff',
      'tiles-pines',
      'tiles-village-coast',
      'tiles-buildings',
      'tiles-festival',
    ],
    defaultSpawn: 'arrive',
  },
  'prologue-storm': {
    tilesets: [
      'tiles-exterior',
      'tiles-ranch',
      'tiles-outdoors',
      'tiles-village-coast',
      'tiles-farm',
      'tiles-buildings',
      'tiles-market',
      'tiles-overworld',
      'tiles-slope-cliff',
      'tiles-lighthouse',
      'tiles-hill',
      'tiles-pines',
      'tiles-meadow',
    ],
    defaultSpawn: 'village',
    cutscene: true,
  },
} as const satisfies Record<
  string,
  { tilesets: readonly string[]; defaultSpawn: string; cutscene?: boolean; dungeon?: DungeonId }
>;

export type MapKey = keyof typeof MAPS;

/** The dungeon a map belongs to (its small keys and key doors count there), if any. */
export function dungeonOf(key: MapKey): DungeonId | undefined {
  const entry = MAPS[key];
  return 'dungeon' in entry ? entry.dungeon : undefined;
}

/** Where a new game starts, after the storm cutscene: the boys' treehouse (Prologue). */
export const START_MAP: MapKey = 'treehouse';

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
