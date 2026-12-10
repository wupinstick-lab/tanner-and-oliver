import { describe, expect, it } from 'vitest';
import { SCREEN_HEIGHT_TILES, SCREEN_WIDTH_TILES, TILE_SIZE } from '../src/data/constants';
import { MAPS, type MapKey } from '../src/data/maps';
import { WORLD_AREAS, WORLD_CROSSINGS, type WorldAreaKey } from '../src/data/world';
import { parseRoom, type Door, type TiledMap } from '../src/systems/rooms';

/**
 * The world layout in src/data/world.ts (docs/plans/overworld.md): every area sits on whole
 * screens without overlapping another, every crossing joins two touching edges along at
 * least one screen, and in the maps that exist the crossing doors line up in world space,
 * so walking out of one map puts the boys at the same spot in the next. No edge door may
 * lead anywhere the plan doesn't list.
 */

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

const areaKeys = Object.keys(WORLD_AREAS) as WorldAreaKey[];
const isBuilt = (key: WorldAreaKey): key is WorldAreaKey & MapKey => key in MAPS;
const built = areaKeys.filter(isBuilt);
const rooms = Object.fromEntries(built.map((k) => [k, parseRoom(k, raw[k]!)])) as Record<
  MapKey,
  ReturnType<typeof parseRoom>
>;

const EDGES = ['north-edge', 'south-edge', 'east-edge', 'west-edge'] as const;
type Edge = (typeof EDGES)[number];
const OPPOSITE: Record<Edge, Edge> = {
  'north-edge': 'south-edge',
  'south-edge': 'north-edge',
  'east-edge': 'west-edge',
  'west-edge': 'east-edge',
};
/** The edge a door or spawn name sits on: `north-edge`, or `north-edge-farm` and the like. */
const edgeOf = (name: string): Edge | undefined =>
  EDGES.find((e) => name === e || name.startsWith(`${e}-`));
const runsAlongX = (edge: Edge) => edge === 'north-edge' || edge === 'south-edge';

/** An area's rectangle in world tiles. */
function bounds(key: WorldAreaKey) {
  const a = WORLD_AREAS[key];
  return {
    x0: a.x,
    y0: a.y,
    x1: a.x + a.screensWide * SCREEN_WIDTH_TILES,
    y1: a.y + a.screensTall * SCREEN_HEIGHT_TILES,
  };
}

/** The world tile line an area's edge lies on (y for north/south, x for east/west). */
function edgeLine(key: WorldAreaKey, edge: Edge): number {
  const b = bounds(key);
  return { 'north-edge': b.y0, 'south-edge': b.y1, 'west-edge': b.x0, 'east-edge': b.x1 }[edge];
}

/** A built map's door strip in world px. */
function worldRect(key: MapKey & WorldAreaKey, door: Door) {
  const at = WORLD_AREAS[key];
  return {
    x: at.x * TILE_SIZE + door.x,
    y: at.y * TILE_SIZE + door.y,
    w: door.width,
    h: door.height,
  };
}

const crossingName = (c: (typeof WORLD_CROSSINGS)[number]) =>
  `${c.from} ${c.door} -> ${c.to} ${c.spawn}`;

describe('world layout (src/data/world.ts)', () => {
  it.each(built.map((k) => [k]))('%s is as big as the plan says', (key) => {
    const area = WORLD_AREAS[key];
    expect(rooms[key].widthPx).toBe(area.screensWide * SCREEN_WIDTH_TILES * TILE_SIZE);
    expect(rooms[key].heightPx).toBe(area.screensTall * SCREEN_HEIGHT_TILES * TILE_SIZE);
  });

  it('puts every area on whole screens, with no two overlapping', () => {
    for (const key of areaKeys) {
      const { x, y } = WORLD_AREAS[key];
      expect(x % SCREEN_WIDTH_TILES, key).toBe(0);
      expect(y % SCREEN_HEIGHT_TILES, key).toBe(0);
    }
    for (const [i, a] of areaKeys.entries()) {
      for (const b of areaKeys.slice(i + 1)) {
        const p = bounds(a);
        const q = bounds(b);
        const overlap = p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1;
        expect(overlap, `${a} overlaps ${b}`).toBe(false);
      }
    }
  });

  it.each(WORLD_CROSSINGS.map((c) => [crossingName(c), c] as const))(
    '%s joins touching edges along at least one screen',
    (_, c) => {
      const edge = edgeOf(c.door)!;
      expect(edge, `${c.door} is not an edge name`).toBeDefined();
      expect(edgeOf(c.spawn)).toBe(OPPOSITE[edge]);
      expect(edgeLine(c.from, edge)).toBe(edgeLine(c.to, OPPOSITE[edge]));
      const p = bounds(c.from);
      const q = bounds(c.to);
      const shared = runsAlongX(edge)
        ? Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0)
        : Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0);
      expect(shared).toBeGreaterThanOrEqual(
        runsAlongX(edge) ? SCREEN_WIDTH_TILES : SCREEN_HEIGHT_TILES,
      );
    },
  );

  const bothBuilt = WORLD_CROSSINGS.filter((c) => isBuilt(c.from) && isBuilt(c.to));
  it.each(bothBuilt.map((c) => [crossingName(c), c] as const))(
    '%s: the doors meet at the same spot, both ways',
    (_, c) => {
      const from = c.from as MapKey & WorldAreaKey;
      const to = c.to as MapKey & WorldAreaKey;
      const there = rooms[from].objects.doors.find((d) => d.name === c.door);
      const back = rooms[to].objects.doors.find((d) => d.name === c.spawn);
      expect(there, `${from} has no ${c.door} door`).toBeDefined();
      expect(back, `${to} has no ${c.spawn} door`).toBeDefined();
      expect([there!.targetMap, there!.targetSpawn]).toEqual([to, c.spawn]);
      expect([back!.targetMap, back!.targetSpawn]).toEqual([from, c.door]);

      const a = worldRect(from, there!);
      const b = worldRect(to, back!);
      const along = runsAlongX(edgeOf(c.door)!);
      expect(along ? [a.x, a.w] : [a.y, a.h]).toEqual(along ? [b.x, b.w] : [b.y, b.h]);

      for (const [key, spawnName, rect] of [
        [to, c.spawn, a],
        [from, c.door, b],
      ] as const) {
        const spawn = rooms[key].objects.spawns.find((s) => s.name === spawnName);
        expect(spawn, `${key} has no ${spawnName} spawn`).toBeDefined();
        const spot = along
          ? WORLD_AREAS[key].x * TILE_SIZE + spawn!.x
          : WORLD_AREAS[key].y * TILE_SIZE + spawn!.y;
        expect(spot).toBeGreaterThanOrEqual(along ? rect.x : rect.y);
        expect(spot).toBeLessThanOrEqual(along ? rect.x + rect.w : rect.y + rect.h);
      }
    },
  );

  it('has no edge door the plan does not list', () => {
    const listed = new Set(
      WORLD_CROSSINGS.flatMap((c) => [`${c.from}/${c.door}`, `${c.to}/${c.spawn}`]),
    );
    const doors = built.flatMap((key) =>
      rooms[key].objects.doors.filter((d) => edgeOf(d.name)).map((d) => `${key}/${d.name}`),
    );
    expect(doors.length).toBeGreaterThan(0);
    expect(doors.filter((d) => !listed.has(d))).toEqual([]);
  });
});
