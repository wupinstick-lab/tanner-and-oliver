import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../src/data/constants';
import { MAPS, type MapKey } from '../src/data/maps';
import { parseRoom, type Door, type TiledMap } from '../src/systems/rooms';

/**
 * Where each outdoor map sits in the world, in tiles from the world's top-left corner:
 * the table in docs/plans/overworld.md (only the maps that exist so far). Edge crossings
 * must line up in world space, so walking out of one map puts the boys at the same spot
 * in the next.
 */
const WORLD: Partial<Record<MapKey, { x: number; y: number }>> = {
  'whispering-woods': { x: 52, y: 11 },
  // Rebuilt 1x2 for plan v2 (world x 0). Until the village and woods doors move to the v2
  // positions (overworld-handoff.md, Session 4), it sits right beside the old village spot.
  'treehouse-yard': { x: 20, y: 33 },
  'pinebrook-village': { x: 40, y: 33 },
};

const files = import.meta.glob<string>('../public/assets/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const raw = Object.fromEntries(
  Object.entries(files).map(([path, text]) => [
    path.replace(/^.*\//, '').replace('.tmj', ''),
    JSON.parse(text) as TiledMap,
  ]),
);
const keys = Object.keys(MAPS) as MapKey[];
const rooms = Object.fromEntries(keys.map((k) => [k, parseRoom(k, raw[k]!)])) as Record<
  MapKey,
  ReturnType<typeof parseRoom>
>;

const EDGES = ['north-edge', 'south-edge', 'east-edge', 'west-edge'] as const;
type Edge = (typeof EDGES)[number];
const isEdge = (name: string): name is Edge => (EDGES as readonly string[]).includes(name);

/** A map's door strip in world px. */
function worldRect(key: MapKey, door: Door) {
  const at = WORLD[key]!;
  return {
    x: at.x * TILE_SIZE + door.x,
    y: at.y * TILE_SIZE + door.y,
    width: door.width,
    height: door.height,
  };
}

/** The world px line a map's edge lies on (y for north/south, x for east/west). */
function edgeLine(key: MapKey, edge: Edge): number {
  const at = WORLD[key]!;
  const room = rooms[key];
  switch (edge) {
    case 'north-edge':
      return at.y * TILE_SIZE;
    case 'south-edge':
      return at.y * TILE_SIZE + room.heightPx;
    case 'west-edge':
      return at.x * TILE_SIZE;
    case 'east-edge':
      return at.x * TILE_SIZE + room.widthPx;
  }
}

// The test rooms have edge doors too, but are not part of the world (no door leads there).
const crossings = (Object.keys(WORLD) as MapKey[]).flatMap((key) =>
  rooms[key].objects.doors
    .filter((d) => isEdge(d.name))
    .map((door) => ({ key, door, edge: door.name as Edge })),
);

describe('world layout (docs/plans/overworld.md)', () => {
  it('leads every edge crossing to another map in the world', () => {
    for (const { key, door } of crossings) {
      expect(WORLD[door.targetMap], `${key} -> ${door.targetMap}`).toBeDefined();
    }
    expect(crossings.length).toBeGreaterThan(0);
  });

  it.each(crossings.map((c) => [`${c.key} ${c.edge}`, c] as const))(
    '%s meets the next map on the shared edge, at the same spot',
    (_, { key, door, edge }) => {
      const target = door.targetMap;
      const opposite: Record<Edge, Edge> = {
        'north-edge': 'south-edge',
        'south-edge': 'north-edge',
        'east-edge': 'west-edge',
        'west-edge': 'east-edge',
      };
      expect(door.targetSpawn).toBe(opposite[edge]);
      expect(edgeLine(key, edge)).toBe(edgeLine(target, opposite[edge]));

      const there = rooms[target].objects.doors.find((d) => d.name === opposite[edge]);
      expect(there, `${target} has no ${opposite[edge]} door`).toBeDefined();
      const a = worldRect(key, door);
      const b = worldRect(target, there!);
      const across = edge === 'north-edge' || edge === 'south-edge' ? 'x' : 'y';
      const size = across === 'x' ? 'width' : 'height';
      expect([a[across], a[size]]).toEqual([b[across], b[size]]);

      const spawn = rooms[target].objects.spawns.find((s) => s.name === door.targetSpawn)!;
      const spot = WORLD[target]![across] * TILE_SIZE + spawn[across];
      expect(spot).toBeGreaterThanOrEqual(a[across]);
      expect(spot).toBeLessThanOrEqual(a[across] + a[size]);
    },
  );
});
