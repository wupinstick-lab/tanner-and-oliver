/**
 * The world layout (docs/plans/overworld.md, plan v2): where every outdoor area sits and
 * which edges join. Positions and sizes are in tiles and screens from the world's top-left
 * corner. Areas not built yet are listed too, so the layout can be checked as a whole
 * (tests/world.test.ts) and a world map screen can use it later.
 */
export interface WorldArea {
  /** World position of the map's top-left tile. */
  x: number;
  y: number;
  /** Size in screens (SCREEN_WIDTH_TILES x SCREEN_HEIGHT_TILES each). */
  screensWide: number;
  screensTall: number;
}

export const WORLD_AREAS = {
  'foggy-peak': { x: 140, y: 11, screensWide: 2, screensTall: 1 },
  'whispering-woods': { x: 0, y: 11, screensWide: 2, screensTall: 2 },
  'farm-fields': { x: 40, y: 11, screensWide: 1, screensTall: 2 },
  'lighthouse-hill': { x: 60, y: 11, screensWide: 2, screensTall: 2 },
  'pebble-cove': { x: 100, y: 11, screensWide: 1, screensTall: 2 },
  'morty-lookout': { x: 120, y: 11, screensWide: 1, screensTall: 2 },
  'foggy-pass': { x: 140, y: 22, screensWide: 2, screensTall: 1 },
  'treehouse-yard': { x: 0, y: 33, screensWide: 1, screensTall: 2 },
  'pinebrook-village': { x: 20, y: 33, screensWide: 3, screensTall: 2 },
  'firefly-meadow': { x: 80, y: 33, screensWide: 2, screensTall: 2 },
  'glimmer-lake': { x: 120, y: 33, screensWide: 2, screensTall: 2 },
  'mines-trail': { x: 160, y: 33, screensWide: 2, screensTall: 2 },
} as const satisfies Record<string, WorldArea>;

export type WorldAreaKey = keyof typeof WORLD_AREAS;

/**
 * One crossing between two areas: `door` on `from`'s edge leads to the spawn `spawn` in
 * `to`, and the way back is the door named `spawn` in `to`, leading to the spawn `door`.
 * Door names say which edge they sit on (`north-edge`, `north-edge-farm`...). Any edge door
 * not listed here is a mistake: touching edges without a crossing are cliffs or coast.
 */
export interface WorldCrossing {
  from: WorldAreaKey;
  door: string;
  to: WorldAreaKey;
  spawn: string;
  /** The flags that open the gate on the way, if any (overworld.md gates A to D). */
  gate?: readonly string[];
}

export const WORLD_CROSSINGS: readonly WorldCrossing[] = [
  { from: 'treehouse-yard', door: 'east-edge', to: 'pinebrook-village', spawn: 'west-edge' },
  { from: 'pinebrook-village', door: 'north-edge', to: 'whispering-woods', spawn: 'south-edge' },
  { from: 'pinebrook-village', door: 'north-edge-farm', to: 'farm-fields', spawn: 'south-edge' },
  { from: 'whispering-woods', door: 'east-edge', to: 'farm-fields', spawn: 'west-edge' },
  // The farm road onto the hill's farm corner, walled off from the lighthouse (no gate skipped).
  { from: 'farm-fields', door: 'east-edge', to: 'lighthouse-hill', spawn: 'west-edge' },
  {
    from: 'pinebrook-village',
    door: 'east-edge',
    to: 'firefly-meadow',
    spawn: 'west-edge',
    gate: ['d1_cleared'],
  },
  { from: 'firefly-meadow', door: 'north-edge', to: 'lighthouse-hill', spawn: 'south-edge' },
  { from: 'firefly-meadow', door: 'east-edge', to: 'glimmer-lake', spawn: 'west-edge' },
  {
    from: 'glimmer-lake',
    door: 'east-edge',
    to: 'mines-trail',
    spawn: 'west-edge',
    gate: ['has_lantern'],
  },
  {
    from: 'mines-trail',
    door: 'north-edge',
    to: 'foggy-pass',
    spawn: 'south-edge',
    gate: ['has_bombs', 'd2_cleared'],
  },
  {
    from: 'foggy-pass',
    door: 'north-edge',
    to: 'foggy-peak',
    spawn: 'south-edge',
    gate: ['has_lantern'],
  },
  { from: 'lighthouse-hill', door: 'east-edge', to: 'pebble-cove', spawn: 'west-edge' },
  // The open beach, as wide as the cove: both maps are behind gate A, so nothing is skipped.
  { from: 'firefly-meadow', door: 'north-edge-cove', to: 'pebble-cove', spawn: 'south-edge' },
  { from: 'pebble-cove', door: 'east-edge', to: 'morty-lookout', spawn: 'west-edge' },
];
