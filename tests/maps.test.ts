import { describe, expect, it } from 'vitest';
import {
  BOY_BODY_HEIGHT,
  BOY_BODY_WIDTH,
  SCREEN_HEIGHT_TILES,
  SCREEN_WIDTH_TILES,
  TILE_SIZE,
} from '../src/data/constants';
import { MAPS, MAP_TILESETS, START_MAP, dungeonOf, type MapKey } from '../src/data/maps';
import { PICKUPS } from '../src/data/pickups';
import {
  MAP_LAYERS,
  clearSpotAhead,
  isWalkable,
  parseRoom,
  type TiledMap,
} from '../src/systems/rooms';
import { boxAtFeet, rectsOverlap, type Rect } from '../src/systems/combat';
import { canPull, canSlideTo, pulledTo, pushedTo } from '../src/systems/blocks';
import { BLOCK_LOOKS } from '../src/data/blocks';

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

  it('has as many small keys to find in each dungeon as doors they open', () => {
    const count = new Map<string, { keys: number; doors: number }>();
    for (const key of keys) {
      const dungeon = dungeonOf(key);
      const { chests, pickups, locks } = rooms[key].objects;
      if (!dungeon) continue;
      const tally = count.get(dungeon) ?? { keys: 0, doors: 0 };
      tally.keys += chests.filter((c) => c.contents.kind === 'small_key').length;
      tally.keys += pickups.filter((p) => 'smallKey' in PICKUPS[p.pickupId]).length;
      tally.doors += locks.filter((l) => l.opener.kind === 'small_key').length;
      count.set(dungeon, tally);
    }
    for (const [dungeon, { keys: found, doors }] of count) {
      expect(found, `${dungeon} keys`).toBeGreaterThanOrEqual(doors);
    }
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

  it("keeps Grandpa, the 2 slimes and the lantern; the Hero's Gear is in the shrine now", () => {
    expect(room.objects.npcs.map((n) => n.character)).toEqual(['grandpa-bramble']);
    expect(room.objects.enemies.map((e) => e.enemyId)).toEqual(['slime', 'slime']);
    expect(room.objects.pickups.map((p) => p.pickupId)).toEqual(['lantern']);
  });

  it('has only coins in its chests; the Shrine Key comes from the chicken', () => {
    expect(room.objects.chests.map((c) => [c.size, c.contents])).toEqual([
      ['big', { kind: 'coins', amount: 20 }],
      ['small', { kind: 'coins', amount: 10 }],
    ]);
  });

  it('has a doorway into the dark test room', () => {
    const door = room.objects.doors.find((d) => d.targetMap === 'test-dark')!;
    expect(isWalkable(room, door.x + door.width / 2, door.y + door.height / 2)).toBe(true);
  });

  it('can no longer be reached from the real game', () => {
    const real = keys.filter((k) => !k.startsWith('test-'));
    for (const key of real) {
      const doors = rooms[key].objects.doors.map((d) => d.targetMap);
      expect(
        doors.some((target) => target.startsWith('test-')),
        key,
      ).toBe(false);
    }
  });
});

describe('Quest 1 maps', () => {
  const village = rooms['pinebrook-village'];
  const farm = rooms['farm-fields'];
  const woods = rooms['whispering-woods'];
  const trial = rooms['heros-shrine'];
  const altar = rooms['heros-shrine-altar'];

  it('leads from the treehouse yard to the village, its houses, the farm, the woods and the shrine', () => {
    const targets = (key: MapKey) => rooms[key].objects.doors.map((d) => d.targetMap).sort();
    expect(targets('treehouse-yard')).toContain('pinebrook-village');
    expect(targets('pinebrook-village')).toEqual([
      'farm-fields',
      'grandpa-house',
      'treehouse-yard',
      'whispering-woods',
    ]);
    expect(targets('farm-fields')).toEqual(['pinebrook-village', 'whispering-woods']);
    expect(targets('whispering-woods')).toEqual([
      'farm-fields',
      'heros-shrine',
      'pinebrook-village',
      'thornroot-gate',
    ]);
    expect(targets('heros-shrine')).toEqual(['heros-shrine-altar', 'whispering-woods']);
  });

  it('keeps the runaway chicken in an open field in the farm fields, not the village', () => {
    expect(village.objects.chickens).toHaveLength(0);
    const [pen] = farm.objects.chickens;
    expect(farm.objects.chickens).toHaveLength(1);
    const inset = 2;
    for (const x of [pen!.x + inset, pen!.x + pen!.width - inset]) {
      for (const y of [pen!.y + inset, pen!.y + pen!.height - inset]) {
        expect(isWalkable(farm, x, y), `${x},${y}`).toBe(true);
      }
    }
  });

  it('plays the farm-gate hints as the boys step into the meadow, from either way in', () => {
    const [gate] = farm.objects.triggers;
    expect(farm.objects.triggers).toHaveLength(1);
    expect(gate).toMatchObject({
      flag: 'trigger_pinebrook_farm',
      dialogueId: 'pinebrook_farm_gate',
      needsFlag: 'quest1_started',
    });
    const [pen] = farm.objects.chickens;
    expect(gate!.x).toBeLessThanOrEqual(pen!.x);
    expect(gate!.x + gate!.width).toBeGreaterThanOrEqual(pen!.x + pen!.width);
    const arrive = farm.objects.spawns.find((s) => s.name === 'south-edge')!;
    expect(arrive.y).toBeGreaterThan(gate!.y + gate!.height);
  });

  it('locks the shrine with the Shrine Key, and the doorway behind the lock is open ground', () => {
    const [lock] = woods.objects.locks;
    expect(lock).toMatchObject({
      opener: { kind: 'item', item: 'shrine_key' },
      flag: 'shrine_unlocked',
    });
    const door = woods.objects.doors.find((d) => d.targetMap === 'heros-shrine')!;
    expect(isWalkable(woods, door.x + door.width / 2, door.y + door.height / 2)).toBe(true);
    expect(isWalkable(woods, lock!.x, lock!.y)).toBe(true);
  });

  it('lets Tanner slide the huge stone two tiles left onto its hidden switch', () => {
    const [stone] = woods.objects.blocks;
    const [spot] = woods.objects.switches;
    expect(stone?.look).toBe('shrine_stone');
    const size = BLOCK_LOOKS.shrine_stone.tiles * TILE_SIZE;
    expect(spot).toMatchObject({ x: stone!.x - 2 * TILE_SIZE, y: stone!.y, hidden: true });
    const at = (dx: number) => ({ x: stone!.x - dx, y: stone!.y, width: size, height: size });
    expect(canSlideTo(at(TILE_SIZE), woods, [])).toBe(true);
    expect(canSlideTo(at(2 * TILE_SIZE), woods, [])).toBe(true);
  });

  it('only sends slimes into the woods and the shrine once the boys have the sword', () => {
    for (const room of [woods, trial]) {
      expect(room.objects.enemies.length).toBeGreaterThan(0);
      expect(room.objects.enemies.every((e) => e.needsFlag === 'has_sword')).toBe(true);
    }
  });

  it('shuts the trial room behind the slimes, and keeps the gear on the altar', () => {
    expect(trial.objects.clearGates.map((g) => g.flag)).toEqual(['gate_heros_shrine_slimes']);
    expect(altar.objects.pedestals).toEqual([
      expect.objectContaining({ pickupId: 'sword-and-shield', dialogueId: 'shrine_gear' }),
    ]);
  });

  it('revives the boys inside the trial room, not under or behind its shut clear gate', () => {
    const gate = trial.objects.clearGates[0]!;
    const covered = (x: number, y: number) =>
      rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), gate);
    const spawn = trial.defaultSpawn;
    // The gate shuts the bottom doorway itself; the entrance spawn is just inside it.
    const spot = clearSpotAhead(trial, spawn.x, spawn.y, spawn.facing ?? 'down', covered);
    expect(covered(spot.x, spot.y)).toBe(false);
    expect(spot.y).toBeLessThan(gate.y);
    expect(isWalkable(trial, spot.x, spot.y)).toBe(true);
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

describe('Thornroot Hollow, rooms 1 to 5', () => {
  const woods = rooms['whispering-woods'];
  const doorTo = (key: MapKey, target: MapKey) =>
    rooms[key].objects.doors.find((d) => d.targetMap === target)!;

  it('keeps the woods door behind a vine wall that stays cut once cut', () => {
    const door = doorTo('whispering-woods', 'thornroot-gate');
    const vine = woods.objects.vines.find((v) => v.flag === 'vine_whispering_woods_hollow')!;
    // The bush may leave a sliver of the doorway beside it, as long as no boy fits there.
    expect(vine.x - door.x).toBeLessThan(BOY_BODY_WIDTH);
    expect(door.x + door.width - (vine.x + vine.width)).toBeLessThan(BOY_BODY_WIDTH);
    expect(vine.y).toBeGreaterThan(door.y);
    expect(vine.look).toBe('thorn_bush');
  });

  it('walls off the hall beyond the thorns from side to side', () => {
    const hall = rooms['thornroot-gate'];
    const vine = hall.objects.vines[0]!;
    const row = vine.y / TILE_SIZE;
    for (let col = 0; col < hall.collision[row]!.length; col++) {
      const x = col * TILE_SIZE;
      const inVine = x >= vine.x && x < vine.x + vine.width;
      expect(hall.collision[row]![col] !== 0 || inVine, `column ${col}`).toBe(true);
    }
  });

  it("puts the hub's orb on a ledge ringed by pits too wide to dash across", () => {
    const hub = rooms['thornroot-hub'];
    const orb = hub.objects.orbs[0]!;
    expect(hub.objects.gates.map((g) => g.flag)).toEqual([orb.flag]);
    // The orb stands on the left tile of a two-tile ledge.
    const ledge: Rect = {
      x: orb.x - TILE_SIZE / 2,
      y: orb.y - TILE_SIZE,
      width: 2 * TILE_SIZE,
      height: TILE_SIZE,
    };
    const around = {
      x: ledge.x - 1,
      y: ledge.y - 1,
      width: ledge.width + 2,
      height: ledge.height + 2,
    };
    const ring = hub.objects.gaps.filter((g) => rectsOverlap(g, around));
    expect(ring.length).toBeGreaterThanOrEqual(3);
    const narrowest = Math.min(
      ...ring.filter((g) => g.y > ledge.y).map((g) => g.height),
      ...ring.filter((g) => g.x + g.width <= ledge.x).map((g) => g.width),
    );
    expect(narrowest).toBeGreaterThanOrEqual(4 * TILE_SIZE);
  });

  it('lets Tanner push one stump onto its switch, and pull the other out of its corner first', () => {
    const room = rooms['thornroot-stumps'];
    const [free, corner] = room.objects.blocks;
    const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
    const tile = (p: { x: number; y: number }): Rect => ({
      x: p.x,
      y: p.y,
      width: TILE_SIZE,
      height: TILE_SIZE,
    });
    const switches = room.objects.switches.map((s) => ({ x: s.x, y: s.y }));
    const onSwitch = (r: Rect) => switches.some((s) => s.x === r.x && s.y === r.y);
    // Pushed down from open floor: the floor above it is free every step.
    let block = tile(free!);
    for (let i = 0; i < 2; i++) {
      expect(isWalkable(room, block.x + 8, block.y - 8)).toBe(true);
      block = pushedTo(block, 'down', TILE_SIZE);
      expect(canSlideTo(block, room, [])).toBe(true);
    }
    expect(onSwitch(block)).toBe(true);
    // The corner stump can't be pushed anywhere: every side he'd push from is wall.
    let stuck = tile(corner!);
    expect(isWalkable(room, stuck.x + 8, stuck.y - 8)).toBe(false);
    expect(isWalkable(room, stuck.x + TILE_SIZE + 8, stuck.y + 8)).toBe(false);
    // Pulled: down three tiles (he stands below it), then left two (he stands to its left).
    const pull = (facing: 'up' | 'right', times: number) => {
      for (let i = 0; i < times; i++) {
        const feet =
          facing === 'up'
            ? { x: stuck.x + 8, y: stuck.y + TILE_SIZE + BOY_BODY_HEIGHT }
            : { x: stuck.x - BOY_BODY_WIDTH / 2, y: stuck.y + 12 };
        expect(canPull(stuck, feet, body, facing, room, [tile(free!)])).toBe(true);
        stuck = pulledTo(stuck, facing, TILE_SIZE);
      }
    };
    pull('up', 3);
    pull('right', 2);
    expect(onSwitch(stuck)).toBe(true);
  });

  it('gives Small Key 1 in the grotto, for the key door in the stump room', () => {
    const chest = rooms['thornroot-grotto'].objects.chests[0]!;
    expect(chest.contents).toEqual({ kind: 'small_key' });
    const lock = rooms['thornroot-stumps'].objects.locks[0]!;
    expect(lock.opener).toEqual({ kind: 'small_key' });
  });

  it('keeps the boomerang chest behind a timed gate that stays open once it is opened', () => {
    const logs = rooms['thornroot-logs'];
    const chest = logs.objects.chests[0]!;
    expect(chest.contents).toEqual({ kind: 'item', item: 'boomerang' });
    const gate = logs.objects.gates[0]!;
    expect(gate.staysOpenFlag).toBe(chest.flag);
    expect(chest.x).toBeGreaterThan(gate.x + gate.width);
    expect(logs.objects.switches.find((s) => s.flag === gate.flag)?.timerMs).toBeGreaterThan(0);
  });
});
