import { describe, expect, it } from 'vitest';
import { TEST_ROOM_HEIGHT_TILES, TEST_ROOM_WIDTH_TILES, TILE_SIZE } from '../src/data/constants';
import {
  DIRT_TILES,
  EMPTY_TILE,
  GRASS_TILES,
  PATH_EDGE_TILES,
  TEST_ROOM_LAYOUT,
  TEST_ROOM_ENEMIES,
  TEST_ROOM_NPCS,
  TEST_ROOM_PICKUPS,
  TEST_ROOM_SPAWN,
  buildTestRoomLayers,
  isWalkable,
  pathEdgeTile,
  resolveStartPosition,
} from '../src/data/testRoom';

const room = buildTestRoomLayers();
const W = TEST_ROOM_WIDTH_TILES;
const H = TEST_ROOM_HEIGHT_TILES;
const solid = (x: number, y: number) => room.collision[y]?.[x] !== EMPTY_TILE;

describe('buildTestRoomLayers', () => {
  it('is one screen (20x11) on every layer', () => {
    expect([W, H]).toEqual([20, 11]);
    for (const layer of [room.ground, room.decor, room.collision, room.above]) {
      expect(layer).toHaveLength(H);
      for (const row of layer) expect(row).toHaveLength(W);
    }
  });

  it('fills the ground with grass variants, dirt and path edges only', () => {
    const allowed = [...GRASS_TILES, ...DIRT_TILES, ...Object.values(PATH_EDGE_TILES)];
    const ground = room.ground.flat();
    expect(ground.every((t) => allowed.includes(t))).toBe(true);
    expect(GRASS_TILES.filter((t) => ground.includes(t)).length).toBeGreaterThan(1);
  });

  it('lays dirt on every path tile', () => {
    for (const r of TEST_ROOM_LAYOUT.path)
      for (let y = r.y; y < r.y + r.height; y++)
        for (let x = r.x; x < r.x + r.width; x++) expect(DIRT_TILES).toContain(room.ground[y]?.[x]);
  });

  it('puts the house roof above the boys and makes its walls solid', () => {
    const { x, y } = TEST_ROOM_LAYOUT.house;
    expect(room.above[y]?.[x + 2]).not.toBe(EMPTY_TILE);
    expect(room.decor[y + 4]?.[x + 2]).not.toBe(EMPTY_TILE);
    expect(solid(x + 2, y)).toBe(false);
    for (let dy = 1; dy < 5; dy++)
      for (let dx = 0; dx < 5; dx++) expect(solid(x + dx, y + dy)).toBe(true);
  });

  it('splits each tree: top above the boys, bottom solid', () => {
    for (const t of TEST_ROOM_LAYOUT.trees) {
      for (const dx of [0, 1]) {
        expect(room.above[t.y]?.[t.x + dx]).not.toBe(EMPTY_TILE);
        expect(solid(t.x + dx, t.y)).toBe(false);
        expect(solid(t.x + dx, t.y + 1)).toBe(true);
      }
    }
  });

  it('keeps the path and flowers walkable', () => {
    for (const r of TEST_ROOM_LAYOUT.path)
      for (let y = r.y; y < r.y + r.height; y++)
        for (let x = r.x; x < r.x + r.width; x++) expect(solid(x, y)).toBe(false);
    for (const f of TEST_ROOM_LAYOUT.flowers) expect(solid(f.x, f.y)).toBe(false);
  });

  it('places the spawn point and NPCs on open ground', () => {
    expect(isWalkable(room.collision, TEST_ROOM_SPAWN.x, TEST_ROOM_SPAWN.y, TILE_SIZE)).toBe(true);
    for (const npc of TEST_ROOM_NPCS)
      expect(isWalkable(room.collision, npc.x, npc.y, TILE_SIZE)).toBe(true);
  });

  it('places the slimes and the sword pickup on open ground', () => {
    for (const thing of [...TEST_ROOM_ENEMIES, ...TEST_ROOM_PICKUPS])
      expect(isWalkable(room.collision, thing.x, thing.y, TILE_SIZE)).toBe(true);
  });

  it('builds the same room every time', () => {
    expect(buildTestRoomLayers()).toEqual(room);
  });
});

describe('pathEdgeTile', () => {
  const dirtAt =
    (...cells: [number, number][]) =>
    (dx: number, dy: number) =>
      cells.some(([x, y]) => x === dx && y === dy);

  it('is undefined with no dirt nearby', () => {
    expect(pathEdgeTile(dirtAt())).toBeUndefined();
  });

  it('picks straight edges', () => {
    expect(pathEdgeTile(dirtAt([0, 1]))).toBe(PATH_EDGE_TILES.below);
    expect(pathEdgeTile(dirtAt([-1, 0]))).toBe(PATH_EDGE_TILES.left);
  });

  it('picks a two-sided corner where paths meet', () => {
    expect(pathEdgeTile(dirtAt([0, 1], [1, 0]))).toBe(PATH_EDGE_TILES.belowAndRight);
  });

  it('picks a small corner for diagonal dirt', () => {
    expect(pathEdgeTile(dirtAt([1, 1]))).toBe(PATH_EDGE_TILES.cornerBelowRight);
  });
});

describe('resolveStartPosition', () => {
  it('keeps a saved position on open ground', () => {
    expect(resolveStartPosition({ x: 200, y: 130 }, room.collision, TILE_SIZE)).toEqual({
      x: 200,
      y: 130,
    });
  });

  it('falls back to the spawn point when the save is outside the room', () => {
    expect(resolveStartPosition({ x: 400, y: 300 }, room.collision, TILE_SIZE)).toEqual(
      TEST_ROOM_SPAWN,
    );
  });

  it('falls back to the spawn point when the save is inside the house', () => {
    const { x, y } = TEST_ROOM_LAYOUT.house;
    const inside = { x: (x + 2) * TILE_SIZE + 8, y: (y + 3) * TILE_SIZE + 8 };
    expect(resolveStartPosition(inside, room.collision, TILE_SIZE)).toEqual(TEST_ROOM_SPAWN);
  });
});
