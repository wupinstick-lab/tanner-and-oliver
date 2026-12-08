import { describe, expect, it } from 'vitest';
import { SCREEN_HEIGHT_TILES, SCREEN_WIDTH_TILES, TILE_SIZE } from '../src/data/constants';
import { MAPS, MAP_TILESETS, START_MAP, type MapKey } from '../src/data/maps';
import { MAP_LAYERS, isWalkable, parseRoom, type TiledMap } from '../src/systems/rooms';

/** The real map files, exactly as the game loads them. */
const files = import.meta.glob<string>('../public/assets/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const raw = Object.fromEntries(
  Object.entries(files).map(([path, text]) => [
    path.replace(/^.*\//, '').replace('.tmj', ''),
    JSON.parse(text) as TiledMap & { tilesets: { name: string; image: string }[] },
  ]),
);
const keys = Object.keys(MAPS) as MapKey[];
const rooms = Object.fromEntries(keys.map((k) => [k, parseRoom(k, raw[k]!)])) as Record<
  MapKey,
  ReturnType<typeof parseRoom>
>;

describe('map files', () => {
  it('has a .tmj file for every map in src/data/maps.ts, and no others', () => {
    expect(Object.keys(raw).sort()).toEqual([...keys].sort());
    expect(keys).toContain(START_MAP);
  });

  it.each(keys)('%s is made of whole 20x11 screens of 16px tiles', (key) => {
    const map = raw[key]!;
    expect(map.tilewidth).toBe(TILE_SIZE);
    expect(map.tileheight).toBe(TILE_SIZE);
    expect(map.width % SCREEN_WIDTH_TILES).toBe(0);
    expect(map.height % SCREEN_HEIGHT_TILES).toBe(0);
    expect(map.width).toBeGreaterThan(0);
    expect(map.height).toBeGreaterThan(0);
  });

  it.each(keys)('%s has all five layers in order', (key) => {
    expect(raw[key]!.layers.map((l) => l.name)).toEqual([...MAP_LAYERS]);
  });

  it.each(keys)('%s embeds the tilesets listed in maps.ts, with relative images', (key) => {
    const tilesets = raw[key]!.tilesets;
    expect(tilesets.map((t) => t.name)).toEqual([...MAPS[key].tilesets]);
    for (const t of tilesets) {
      expect(t.image).toBe(`../tilesets/${t.name}.png`);
      expect(MAP_TILESETS).toContain(t.name);
    }
  });

  it.each(keys)(
    '%s places spawns, NPCs, enemies, pickups, chests and torches on open ground',
    (key) => {
      const room = rooms[key];
      const { spawns, npcs, enemies, pickups, chests, torches, crystals } = room.objects;
      // Cutscene stages have nobody walking, and actors fly in from off-screen spawns.
      if ('cutscene' in MAPS[key]) return;
      const things = [
        ...spawns,
        ...npcs,
        ...enemies,
        ...pickups,
        ...chests,
        ...torches,
        ...crystals,
      ];
      for (const thing of things) {
        expect(isWalkable(room, thing.x, thing.y), `${key} ${JSON.stringify(thing)}`).toBe(true);
      }
    },
  );

  it.each(keys)('%s puts nothing in a gap', (key) => {
    const { spawns, npcs, enemies, pickups, chests, gaps } = rooms[key].objects;
    for (const { x, y } of [...spawns, ...npcs, ...enemies, ...pickups, ...chests]) {
      const inGap = gaps.some(
        (g) => x >= g.x && x < g.x + g.width && y >= g.y && y < g.y + g.height,
      );
      expect(inGap, `${key} at ${x},${y}`).toBe(false);
    }
  });

  it.each(keys)('%s lines its blocks and switches up with the tiles', (key) => {
    const { blocks, switches } = rooms[key].objects;
    for (const { x, y } of [...blocks, ...switches]) {
      expect([x % TILE_SIZE, y % TILE_SIZE]).toEqual([0, 0]);
    }
  });

  it('gives every torch in the game its own flag', () => {
    const flags = keys.flatMap((key) => rooms[key].objects.torches.map((t) => t.flag));
    expect(new Set(flags).size).toBe(flags.length);
  });

  it('gives every chest in the game its own flag', () => {
    const flags = keys.flatMap((key) => rooms[key].objects.chests.map((c) => c.flag));
    expect(new Set(flags).size).toBe(flags.length);
  });

  it('points every door at a map and spawn that exist', () => {
    for (const key of keys) {
      for (const door of rooms[key].objects.doors) {
        const target = rooms[door.targetMap];
        const names = target.objects.spawns.map((s) => s.name);
        expect(names, `${key} door ${door.name}`).toContain(door.targetSpawn);
      }
    }
  });

  it('gives every door a way back', () => {
    for (const key of keys) {
      for (const door of rooms[key].objects.doors) {
        const back = rooms[door.targetMap].objects.doors.some((d) => d.targetMap === key);
        expect(back, `${key} door ${door.name} -> ${door.targetMap}`).toBe(true);
      }
    }
  });

  it('never drops the boys back into a door they just came through', () => {
    for (const key of keys) {
      for (const door of rooms[key].objects.doors) {
        const target = rooms[door.targetMap];
        const spawn = target.objects.spawns.find((s) => s.name === door.targetSpawn)!;
        const inDoor = target.objects.doors.some(
          (d) =>
            spawn.x >= d.x && spawn.x < d.x + d.width && spawn.y >= d.y && spawn.y < d.y + d.height,
        );
        expect(inDoor, `${door.targetMap} spawn ${spawn.name}`).toBe(false);
      }
    }
  });
});

describe('test-room', () => {
  const room = rooms['test-room'];

  it('keeps Grandpa, the 2 slimes and the sword-and-shield', () => {
    expect(room.objects.npcs.map((n) => n.character)).toEqual(['grandpa-bramble']);
    expect(room.objects.enemies.map((e) => e.enemyId)).toEqual(['slime', 'slime']);
    expect(room.objects.pickups.map((p) => p.pickupId)).toEqual(['sword-and-shield', 'lantern']);
  });

  it('has a big chest with the Shrine Key and a small chest with coins', () => {
    expect(room.objects.chests.map((c) => [c.size, c.contents])).toEqual([
      ['big', { kind: 'item', item: 'shrine_key' }],
      ['small', { kind: 'coins', amount: 10 }],
    ]);
  });

  it('has a doorway into the dark test room', () => {
    const door = room.objects.doors.find((d) => d.targetMap === 'test-dark')!;
    expect(isWalkable(room, door.x + door.width / 2, door.y + door.height / 2)).toBe(true);
  });

  it("lets the boys walk into the house's doorway", () => {
    const door = room.objects.doors.find((d) => d.targetMap === 'grandpa-house')!;
    expect(isWalkable(room, door.x + door.width / 2, door.y + door.height / 2)).toBe(true);
  });
});

describe('test-dark', () => {
  const room = rooms['test-dark'];

  it('is the only dark room, and the boys can walk to its doorway', () => {
    expect(keys.filter((k) => rooms[k].dark)).toEqual(['test-dark']);
    const door = room.objects.doors[0]!;
    expect(isWalkable(room, door.x + door.width / 2, door.y + door.height / 2)).toBe(true);
  });

  it('has 3 torches, a gate that needs all of them, a chest behind it and a glowing crystal', () => {
    const flags = room.objects.torches.map((t) => t.flag);
    expect(flags).toEqual(['torch_test_dark_a', 'torch_test_dark_b', 'torch_test_dark_c']);
    expect(room.objects.torchGates.map((g) => g.torches)).toEqual([flags]);
    const gate = room.objects.torchGates[0]!;
    const chest = room.objects.chests[0]!;
    expect(chest.flag).toBe('chest_test_dark_coins');
    expect(chest.x).toBeLessThan(gate.x);
    expect(room.objects.torches.every((t) => t.x > gate.x + gate.width)).toBe(true);
    expect(room.objects.crystals).toEqual([{ x: 280, y: 140 }]);
    expect(room.objects.glows).toEqual([{ color: 'crystal', size: 'small', x: 280, y: 128 }]);
  });

  it('can only reach the chest through the gate', () => {
    const gate = room.objects.torchGates[0]!;
    const column = gate.x / TILE_SIZE;
    for (let row = 0; row < room.collision.length; row++) {
      const inGate = row * TILE_SIZE >= gate.y && row * TILE_SIZE < gate.y + gate.height;
      expect(room.collision[row]![column] !== 0 || inGate, `row ${row}`).toBe(true);
    }
  });
});
