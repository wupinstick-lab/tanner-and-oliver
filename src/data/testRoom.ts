import type { Facing } from '../components/movement';
import { TEST_ROOM_HEIGHT_TILES, TEST_ROOM_WIDTH_TILES } from './constants';
import type { CharacterId } from './sprites';
import type { EnemyId } from './enemies';
import type { ItemId } from './items';
import type { DialogueId } from './dialogue';

/**
 * The test room: one screen of Pinebrook Village, built in code from real tiles until
 * rooms come from Tiled. Layers follow CLAUDE.md: Ground, Decor, Collision, Objects, Above.
 */
export const EMPTY_TILE = -1;

/**
 * Tilesets used by the room. Tile indices run across all of them in this order:
 * tiles-overworld.png is 40x36 tiles, so tiles-trees.png starts at 40 * 36.
 */
const OVERWORLD_COLUMNS = 40;
const OVERWORLD_TILE_COUNT = 40 * 36;
const TREES_COLUMNS = 2;
export const TEST_ROOM_TILESETS = [
  { key: 'tiles-overworld', firstIndex: 0 },
  { key: 'tiles-trees', firstIndex: OVERWORLD_TILE_COUNT },
] as const;

function overworld(col: number, row: number): number {
  return row * OVERWORLD_COLUMNS + col;
}

function trees(col: number, row: number): number {
  return OVERWORLD_TILE_COUNT + row * TREES_COLUMNS + col;
}

/** Plain grass variants; they share one 3-colour ramp so they tile without seams. */
export const GRASS_TILES = [overworld(0, 0), overworld(7, 9), overworld(8, 9), overworld(7, 10)];
export const DIRT_TILES = [overworld(1, 30), overworld(2, 32)];

/** Grass tiles with a dirt edge, named by where the dirt is. */
export const PATH_EDGE_TILES = {
  below: overworld(1, 29),
  above: overworld(1, 31),
  right: overworld(0, 30),
  left: overworld(2, 30),
  aboveAndLeft: overworld(0, 32),
  aboveAndRight: overworld(1, 32),
  belowAndLeft: overworld(0, 33),
  belowAndRight: overworld(1, 33),
  cornerBelowRight: overworld(0, 29),
  cornerBelowLeft: overworld(2, 29),
  cornerAboveRight: overworld(0, 31),
  cornerAboveLeft: overworld(2, 31),
};

export const FLOWER_TILES = {
  patch: overworld(0, 8),
  single: overworld(1, 8),
  cluster: overworld(3, 11),
  sprinkle: overworld(3, 12),
};

/** The pack's wooden house, 5x5 tiles from tiles-overworld (6,0). */
const HOUSE_SOURCE = { col: 6, row: 0, width: 5, height: 5 };
/** Roof rows are drawn over the boys (Above); the walls and door below them aren't. */
const HOUSE_ROOF_ROWS = 3;
/** Every row but the top one is solid, so the boys can only walk behind the roof's peak. */
const HOUSE_SOLID_FROM_ROW = 1;

/** Round tree, 2x2 tiles: top half over the boys, bottom half solid. */
const TREE_SIZE = 2;

interface TilePoint {
  x: number;
  y: number;
}

interface TileRect extends TilePoint {
  width: number;
  height: number;
}

export interface RoomObject {
  id: CharacterId;
  /** Feet position in px. */
  x: number;
  y: number;
  facing: Facing;
  /** What they say when a boy talks to them (src/data/dialogue). */
  dialogueId?: DialogueId;
}

/** Where things go, in tiles. */
export const TEST_ROOM_LAYOUT = {
  house: { x: 1, y: 0 },
  /** Dirt path: from the house door down, then a wider path off the right edge. */
  path: [
    { x: 3, y: 5, width: 1, height: 2 },
    { x: 2, y: 7, width: 18, height: 2 },
  ] satisfies TileRect[],
  trees: [
    { x: 9, y: 1 },
    { x: 16, y: 0 },
    { x: 10, y: 9 },
    { x: 14, y: 9 },
  ] satisfies TilePoint[],
  flowers: [
    { x: 7, y: 4, tile: FLOWER_TILES.patch },
    { x: 12, y: 1, tile: FLOWER_TILES.single },
    { x: 18, y: 5, tile: FLOWER_TILES.cluster },
    { x: 7, y: 10, tile: FLOWER_TILES.sprinkle },
    { x: 11, y: 5, tile: FLOWER_TILES.patch },
    { x: 1, y: 10, tile: FLOWER_TILES.single },
    { x: 15, y: 5, tile: FLOWER_TILES.single },
  ],
};

/** Objects layer: where the boys start (px, at the feet) and who stands around. */
export const TEST_ROOM_SPAWN = { x: 160, y: 120 };
export const TEST_ROOM_NPCS: readonly RoomObject[] = [
  { id: 'grandpa-bramble', x: 104, y: 100, facing: 'down', dialogueId: 'grandpa_intro' },
];

/** Enemies, placed by their feet (px). */
export const TEST_ROOM_ENEMIES: readonly { enemy: EnemyId; x: number; y: number }[] = [
  { enemy: 'slime', x: 272, y: 72 },
  { enemy: 'slime', x: 296, y: 150 },
];

/**
 * Items lying on the ground, by their centre (px). The sword really comes from the Hero's
 * Shrine (docs/STORY.md); it lies here so combat can be tried before that exists.
 */
export const TEST_ROOM_PICKUPS: readonly { item: ItemId; x: number; y: number }[] = [
  { item: 'sword', x: 208, y: 96 },
];

export interface RoomLayers {
  ground: number[][];
  decor: number[][];
  /** Invisible: any tile that isn't EMPTY_TILE blocks movement. */
  collision: number[][];
  above: number[][];
}

/** Cheap deterministic hash so the same tile always gets the same variant. */
function tileHash(tx: number, ty: number): number {
  return Math.abs(Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663));
}

function pick(tiles: number[], hash: number): number {
  return tiles[hash % tiles.length] ?? EMPTY_TILE;
}

function grid(width: number, height: number, fill: number): number[][] {
  return Array.from({ length: height }, () => Array<number>(width).fill(fill));
}

function set(layer: number[][], x: number, y: number, tile: number): void {
  const row = layer[y];
  if (row && x >= 0 && x < row.length) row[x] = tile;
}

/**
 * Picks the grass tile next to a dirt path so the edge blends in, from which neighbours
 * are dirt. Two-sided corners come first, then straight edges, then diagonal corners.
 */
export function pathEdgeTile(isDirt: (dx: number, dy: number) => boolean): number | undefined {
  const above = isDirt(0, -1);
  const below = isDirt(0, 1);
  const left = isDirt(-1, 0);
  const right = isDirt(1, 0);
  const e = PATH_EDGE_TILES;
  if (above && left) return e.aboveAndLeft;
  if (above && right) return e.aboveAndRight;
  if (below && left) return e.belowAndLeft;
  if (below && right) return e.belowAndRight;
  if (below) return e.below;
  if (above) return e.above;
  if (right) return e.right;
  if (left) return e.left;
  if (isDirt(1, 1)) return e.cornerBelowRight;
  if (isDirt(-1, 1)) return e.cornerBelowLeft;
  if (isDirt(1, -1)) return e.cornerAboveRight;
  if (isDirt(-1, -1)) return e.cornerAboveLeft;
  return undefined;
}

function buildGround(width: number, height: number): number[][] {
  const dirt = grid(width, height, 0);
  for (const r of TEST_ROOM_LAYOUT.path)
    for (let y = r.y; y < r.y + r.height; y++)
      for (let x = r.x; x < r.x + r.width; x++) set(dirt, x, y, 1);
  const isDirt = (x: number, y: number) => dirt[y]?.[x] === 1;

  const ground = grid(width, height, EMPTY_TILE);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const hash = tileHash(x, y);
      const tile = isDirt(x, y)
        ? pick(DIRT_TILES, hash)
        : (pathEdgeTile((dx, dy) => isDirt(x + dx, y + dy)) ?? pick(GRASS_TILES, hash));
      set(ground, x, y, tile);
    }
  }
  return ground;
}

/** Builds all tile layers of the test room. */
export function buildTestRoomLayers(
  width = TEST_ROOM_WIDTH_TILES,
  height = TEST_ROOM_HEIGHT_TILES,
): RoomLayers {
  const layers: RoomLayers = {
    ground: buildGround(width, height),
    decor: grid(width, height, EMPTY_TILE),
    collision: grid(width, height, EMPTY_TILE),
    above: grid(width, height, EMPTY_TILE),
  };

  for (const f of TEST_ROOM_LAYOUT.flowers) set(layers.decor, f.x, f.y, f.tile);

  const house = TEST_ROOM_LAYOUT.house;
  for (let dy = 0; dy < HOUSE_SOURCE.height; dy++) {
    for (let dx = 0; dx < HOUSE_SOURCE.width; dx++) {
      const x = house.x + dx;
      const y = house.y + dy;
      const tile = overworld(HOUSE_SOURCE.col + dx, HOUSE_SOURCE.row + dy);
      set(dy < HOUSE_ROOF_ROWS ? layers.above : layers.decor, x, y, tile);
      if (dy >= HOUSE_SOLID_FROM_ROW) set(layers.collision, x, y, tile);
    }
  }

  for (const t of TEST_ROOM_LAYOUT.trees) {
    for (let dx = 0; dx < TREE_SIZE; dx++) {
      set(layers.above, t.x + dx, t.y, trees(dx, 0));
      const trunk = trees(dx, 1);
      set(layers.decor, t.x + dx, t.y + 1, trunk);
      set(layers.collision, t.x + dx, t.y + 1, trunk);
    }
  }
  return layers;
}

/** True if a feet position (px) is inside the room and not on a solid tile. */
export function isWalkable(collision: number[][], x: number, y: number, tileSize: number): boolean {
  const tx = Math.floor(x / tileSize);
  const ty = Math.floor(y / tileSize);
  const tile = collision[ty]?.[tx];
  return tile === EMPTY_TILE;
}

/**
 * Where the boys start. A saved position from an older, bigger version of this room may
 * be off-screen or inside the house now, so fall back to the spawn point.
 */
export function resolveStartPosition(
  saved: { x: number; y: number },
  collision: number[][],
  tileSize: number,
): { x: number; y: number } {
  return isWalkable(collision, saved.x, saved.y, tileSize) ? saved : { ...TEST_ROOM_SPAWN };
}
