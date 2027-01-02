import { describe, expect, it } from 'vitest';
import {
  BOY_BODY_HEIGHT,
  BOY_BODY_WIDTH,
  NPC_BODY_HEIGHT,
  NPC_BODY_WIDTH,
  SCREEN_HEIGHT_TILES,
  SCREEN_WIDTH_TILES,
  TILE_SIZE,
} from '../src/data/constants';
import { MAPS, MAP_TILESETS, START_MAP, dungeonOf, type MapKey } from '../src/data/maps';
import { CUTSCENES, type CutsceneDef } from '../src/data/cutscenes';
import { PICKUPS } from '../src/data/pickups';
import { DIALOGUES, DIALOGUE_VARIANTS } from '../src/data/dialogue';
import { resolveDialogue } from '../src/systems/dialogue';
import { ITEMS, type ItemDef } from '../src/data/items';
import {
  MAP_LAYERS,
  arrivalAlong,
  clearSpotAhead,
  clearStart,
  isWalkable,
  parseRoom,
  placeAlong,
  resolveStart,
  type TiledMap,
} from '../src/systems/rooms';
import { boxAtFeet, rectsOverlap, type Rect } from '../src/systems/combat';
import { canPull, canSlideTo, fallsInto, pulledTo, pushedTo } from '../src/systems/blocks';
import { BLOCK_LOOKS, ORB_HIT_HEIGHT, ORB_HIT_WIDTH } from '../src/data/blocks';
import { inBlast } from '../src/systems/bombs';
import { flightHitbox } from '../src/systems/boomerang';
import { DASH_MS, DASH_SPEED } from '../src/data/dash';
import { CROAKWART_DEFEAT, MORTY, ROCKTOPUS, ROCKTOPUS_DEFEAT } from '../src/data/bosses';
import { ENEMIES } from '../src/data/enemies';
import { bossArena } from '../src/systems/croakwartBrain';
import { landingSpot, type Point } from '../src/systems/dash';
import { BOY_BODY_CENTER_Y, SWORD_REACH } from '../src/data/combat';
import {
  BOOMERANG_HEIGHT,
  BOOMERANG_HIT_SIZE,
  BOOMERANG_RANGE,
  BOOMERANG_RETURN_SPEED,
  BOOMERANG_SPEED,
  THROW_MS,
} from '../src/data/boomerang';
import {
  BOLT_HEIGHT,
  BOLT_HIT_SIZE,
  BOLT_STEP_PX,
  SHIELD_HALF_ANGLE,
  STATUE_BODY,
  STATUE_HIT,
  STATUE_MUZZLE_HEIGHT,
} from '../src/data/bolts';
import { aimAt, boltHitbox, clearShot } from '../src/systems/bolts';
import { blocksBolt, bounceDirection } from '../src/systems/shield';
import { CART_SPEED } from '../src/data/carts';
import { OLIVER_SPEED } from '../src/data/constants';
import { FIREFLY_HEIGHT } from '../src/data/fireflies';
import { FIREFLY_FLAGS, boomerangBox, underRock } from '../src/systems/fireflies';

const SLIME_CHASE = ENEMIES.slime.chaseRadius;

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

/** Everywhere a boy can walk to from `start` without touching `blocked`, in quarter-tile steps. */
function walkFrom(
  room: Parameters<typeof isWalkable>[0],
  start: Point,
  blocked: readonly Rect[],
): Point[] {
  const step = TILE_SIZE / 4;
  const snap = (n: number) => Math.round(n / step) * step;
  const seen = new Map<string, Point>();
  const todo: Point[] = [{ x: snap(start.x), y: snap(start.y) }];
  while (todo.length > 0) {
    const { x, y } = todo.pop()!;
    if (seen.has(`${x},${y}`)) continue;
    const body = boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    const right = body.x + body.width - 0.01;
    const bottom = body.y + body.height - 0.01;
    const open = [body.x, right].every((cx) =>
      [body.y, bottom].every((cy) => isWalkable(room, cx, cy)),
    );
    if (!open || blocked.some((r) => rectsOverlap(body, r))) continue;
    seen.set(`${x},${y}`, { x, y });
    todo.push({ x: x + step, y }, { x: x - step, y }, { x, y: y + step }, { x, y: y - step });
  }
  return [...seen.values()];
}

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
      const { relightTorches } = room.objects;
      // Cutscene stages have nobody walking, and actors fly in from off-screen spawns.
      if ('cutscene' in MAPS[key]) return;
      const things = [
        ...spawns,
        ...npcs,
        // Rocktopus sits in his pool, where nobody walks.
        ...enemies.filter((e) => ENEMIES[e.enemyId].brain !== 'rocktopus'),
        ...pickups,
        ...chests,
        ...torches,
        ...relightTorches,
        ...crystals,
      ];
      for (const thing of things) {
        expect(isWalkable(room, thing.x, thing.y), `${key} ${JSON.stringify(thing)}`).toBe(true);
      }
    },
  );

  it.each(keys)('%s puts nothing in a gap', (key) => {
    const { spawns, npcs, enemies, pickups, chests, gaps } = rooms[key].objects;
    // A storm puff hovers, so it may be placed over a pit, out of the sword's reach.
    const grounded = enemies.filter((e) => ENEMIES[e.enemyId].brain !== 'zapper');
    for (const { x, y } of [...spawns, ...npcs, ...grounded, ...pickups, ...chests]) {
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
    // Each boss's room has a one-way way out of its dungeon (dungeon-1.md §5).
    const oneWay = new Set([
      'thornroot-pond north-door',
      'gloomstone-cave north-door',
      'tower-roof cloud',
    ]);
    for (const key of keys) {
      for (const door of rooms[key].objects.doors) {
        if (oneWay.has(`${key} ${door.name}`)) continue;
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

  it("keeps Grandpa and the 2 slimes; the Hero's Gear and the lantern are elsewhere now", () => {
    expect(room.objects.npcs.map((n) => n.character)).toEqual(['grandpa-bramble']);
    expect(room.objects.enemies.map((e) => e.enemyId)).toEqual(['slime', 'slime']);
    expect(room.objects.pickups).toEqual([]);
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
      'firefly-meadow',
      'grandpa-house',
      'treehouse-yard',
      'whispering-woods',
    ]);
    expect(targets('farm-fields')).toEqual([
      'lighthouse-hill',
      'pinebrook-village',
      'whispering-woods',
    ]);
    expect(targets('whispering-woods')).toEqual([
      'farm-fields',
      'heros-shrine',
      'pinebrook-village',
      'thornroot-gate',
    ]);
    expect(targets('heros-shrine')).toEqual(['heros-shrine-altar', 'whispering-woods']);
  });

  it('cuts the village off from the yard at the broken bridge, the only way over the creek', () => {
    const [gap] = village.objects.gaps;
    expect(village.objects.gaps).toHaveLength(1);
    const start = village.objects.spawns.find((s) => s.name === 'west-edge')!;
    const walk = (blocked: readonly Rect[]) => walkFrom(village, start, blocked);
    const furthest = (spots: readonly Point[]): number => Math.max(...spots.map((s) => s.x));
    expect(furthest(walk([gap!]))).toBeLessThan(gap!.x);
    expect(furthest(walk([]))).toBeGreaterThan(gap!.x + gap!.width);
    expect(gap!.width).toBeLessThan((DASH_SPEED * DASH_MS) / 1000);
    const done = village.objects.triggers.find((t) => t.flag === 'prologue_done')!;
    expect(done.x).toBeGreaterThanOrEqual(gap!.x + gap!.width);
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

  it('brings the boys out at the shrine even if the huge stone has gone back over its door', () => {
    // One push leaves just enough room to squeeze in, and the unsolved stone then resets.
    const [stone] = woods.objects.blocks;
    const size = BLOCK_LOOKS.shrine_stone.tiles * TILE_SIZE;
    const rect = { x: stone!.x, y: stone!.y, width: size, height: size };
    const covered = (x: number, y: number) =>
      rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), rect);
    const exit = woods.objects.spawns.find((s) => s.name === 'shrine-door')!;
    expect(covered(exit.x, exit.y)).toBe(true);
    const spot = clearStart(woods, exit, true, covered);
    expect(covered(spot.x, spot.y)).toBe(false);
    expect(isWalkable(woods, spot.x, spot.y)).toBe(true);
    expect(spot.x).toBe(exit.x);
    expect(spot.y - exit.y).toBeLessThanOrEqual(2 * TILE_SIZE);
    // A save under the stone still wakes at the room's default spawn.
    const { x, y } = woods.defaultSpawn;
    expect(clearStart(woods, exit, false, covered)).toMatchObject({ x, y });
  });

  it('only sends slimes into the woods and the shrine once the boys have the sword', () => {
    for (const room of [woods, trial]) {
      expect(room.objects.enemies.length).toBeGreaterThan(0);
      expect(room.objects.enemies.every((e) => e.needsFlag === 'has_sword')).toBe(true);
    }
  });

  it('shuts the trial room behind the slimes, and keeps the gear on the altar', () => {
    expect(trial.objects.clearGates).toEqual([
      expect.objectContaining({ flag: 'gate_heros_shrine_slimes', look: 'portcullis' }),
    ]);
    expect(altar.objects.pedestals).toEqual([
      expect.objectContaining({ pickupId: 'sword-and-shield', dialogueId: 'shrine_gear' }),
    ]);
  });

  it('lights both shrine rooms with their niches and braziers, without making them dark', () => {
    for (const room of [trial, altar]) {
      expect(room.dark).toBe(false);
      expect(room.objects.glows).toHaveLength(4);
      expect(room.objects.glows.every((g) => g.color === 'crystal' && g.size === 'large')).toBe(
        true,
      );
    }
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

describe('Quest 2 maps', () => {
  const village = rooms['pinebrook-village'];
  const meadow = rooms['firefly-meadow'];
  const hill = rooms['lighthouse-hill'];
  const spawnOf = (room: typeof village, name: string) =>
    room.objects.spawns.find((s) => s.name === name)!;
  const doorOf = (room: typeof village, name: string) =>
    room.objects.doors.find((d) => d.name === name)!;
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));

  it('shuts the village off from the meadow with fog until Dungeon 1 is cleared', () => {
    expect(village.objects.fogWalls.map((f) => f.flag)).toEqual(['d1_cleared']);
    const start = spawnOf(village, 'grandpa-door');
    const door = doorOf(village, 'east-edge');
    expect(reaches(walkFrom(village, start, village.objects.fogWalls), door)).toBe(false);
    expect(reaches(walkFrom(village, start, []), door)).toBe(true);
  });

  it('leads through the meadow and up to Pip at the lighthouse', () => {
    const inMeadow = walkFrom(meadow, spawnOf(meadow, 'west-edge'), meadow.objects.fogWalls);
    expect(reaches(inMeadow, doorOf(meadow, 'north-edge'))).toBe(true);
    const pip = hill.objects.npcs.find((n) => n.character === 'pip')!;
    const onHill = walkFrom(hill, spawnOf(hill, 'south-edge'), hill.objects.fogWalls);
    expect(reaches(onHill, { x: pip.x - 8, y: pip.y, width: 16, height: 16 })).toBe(true);
  });

  it('gives the lantern only through Pip: no chest, pickup or pedestal in any map has it', () => {
    for (const key of keys) {
      const { chests, pickups, pedestals } = rooms[key].objects;
      const inChest = chests.some(
        (c) => c.contents.kind === 'item' && c.contents.item === 'lantern',
      );
      const lying = [...pickups, ...pedestals].some((p) =>
        (PICKUPS[p.pickupId].items as readonly string[]).includes('lantern'),
      );
      expect(inChest || lying, key).toBe(false);
    }
  });

  it('shows the boys the meadow before Pip: its arrival line spans the way in', () => {
    const arrive = meadow.objects.triggers.find((t) => t.flag === 'trigger_firefly_meadow_arrive')!;
    expect(arrive.dialogueId).toBe('firefly_meadow_arrive');
    const pastIt = walkFrom(meadow, spawnOf(meadow, 'west-edge'), [
      ...meadow.objects.fogWalls,
      arrive,
    ]);
    expect(reaches(pastIt, doorOf(meadow, 'north-edge'))).toBe(false);
  });

  describe('fireflies', () => {
    const { fireflies, liftables } = meadow.objects;
    const inMeadow = walkFrom(meadow, spawnOf(meadow, 'west-edge'), meadow.objects.fogWalls);
    const ofKind = (kind: string) => fireflies.filter((f) => f.kind === kind);

    it('is the only map at dusk', () => {
      expect(keys.filter((k) => rooms[k].dusk)).toEqual(['firefly-meadow']);
    });

    it('has all five, two fast, two under rocks and one high, each with its own flag', () => {
      expect(fireflies.map((f) => f.flag).sort()).toEqual([...FIREFLY_FLAGS].sort());
      expect([ofKind('fast'), ofKind('rock'), ofKind('high')].map((k) => k.length)).toEqual([
        2, 2, 1,
      ]);
    });

    it('hides each rock one under a rock Tanner can reach, and one rock hides nothing', () => {
      const rocks = liftables.filter((l) => l.look === 'rock');
      for (const fly of ofKind('rock')) {
        const rock = rocks.find((r) => underRock(fly, r));
        expect(rock, fly.flag).toBeDefined();
        const around = { x: rock!.x - 16, y: rock!.y - 20, width: 32, height: 28 };
        expect(reaches(inMeadow, around), fly.flag).toBe(true);
      }
      expect(rocks.filter((r) => !ofKind('rock').some((f) => underRock(f, r)))).toHaveLength(1);
    });

    it("lets Oliver into each fast one's area", () => {
      for (const fly of ofKind('fast')) expect(reaches(inMeadow, fly.area!), fly.flag).toBe(true);
    });

    it('can throw the boomerang at the high one from somewhere the boys can stand', () => {
      const fly = ofKind('high')[0]!;
      const box = boomerangBox(fly, FIREFLY_HEIGHT.high);
      const clearLine = (from: Point, to: Point) => {
        const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 4);
        for (let i = 0; i <= steps; i++) {
          const x = from.x + ((to.x - from.x) * i) / steps;
          const y = from.y + ((to.y - from.y) * i) / steps;
          if (!isWalkable(meadow, x, y)) return false;
        }
        return true;
      };
      const throwsFrom = inMeadow.filter((spot) =>
        [
          { x: box.x + box.width / 2, y: spot.y },
          { x: spot.x, y: box.y + box.height / 2 },
        ].some(
          (target) =>
            Math.hypot(target.x - spot.x, target.y - spot.y) <= BOOMERANG_RANGE &&
            rectsOverlap(box, {
              x: target.x - 1,
              y: target.y - BOOMERANG_HEIGHT - 1,
              width: 2,
              height: 2,
            }) &&
            clearLine(spot, target),
        ),
      );
      expect(throwsFrom.length).toBeGreaterThan(0);
    });
  });
});

describe('the way to the Gloomstone Mines', () => {
  const meadow = rooms['firefly-meadow'];
  const lake = rooms['glimmer-lake'];
  const trail = rooms['mines-trail'];
  const spawnOf = (room: typeof lake, name: string) =>
    room.objects.spawns.find((s) => s.name === name)!;
  const doorOf = (room: typeof lake, name: string) =>
    room.objects.doors.find((d) => d.name === name)!;
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));
  const boulderBoxes = trail.objects.boulders.map(({ x, y }) => ({
    x: x - TILE_SIZE / 2,
    y: y - TILE_SIZE,
    width: TILE_SIZE,
    height: TILE_SIZE,
  }));

  it('leads from the meadow over the lake to the dark trail', () => {
    expect(meadow.objects.fogWalls).toEqual([]);
    const meadowSpots = walkFrom(meadow, spawnOf(meadow, 'west-edge'), []);
    expect(reaches(meadowSpots, doorOf(meadow, 'east-edge'))).toBe(true);
    const lakeSpots = walkFrom(lake, spawnOf(lake, 'west-edge'), []);
    expect(reaches(lakeSpots, doorOf(lake, 'east-edge'))).toBe(true);
    expect(trail.dark).toBe(true);
  });

  it('has dusk bats at the lake', () => {
    const bats = lake.objects.enemies.filter((e) => e.enemyId === 'dusk_bat');
    expect(bats).toHaveLength(2);
  });

  it('shuts the pass north behind flagged boulders and a fog wall that lifts after D2', () => {
    expect(trail.objects.doors.map((d) => d.name).sort()).toEqual([
      'mines-door',
      'north-edge',
      'west-edge',
    ]);
    expect(trail.objects.boulders.map((b) => b.flag)).toEqual([
      'boulder_mines_trail_1',
      'boulder_mines_trail_2',
      'boulder_mines_trail_3',
    ]);
    const fog = trail.objects.fogWalls;
    expect(fog.map((f) => f.flag)).toEqual(['d2_cleared']);
    const start = spawnOf(trail, 'west-edge');
    const stairs = {
      x: fog[0]!.x,
      y: fog[0]!.y + TILE_SIZE,
      width: fog[0]!.width,
      height: TILE_SIZE,
    };
    const north = doorOf(trail, 'north-edge');
    // The boulders stand on the foot of the stairs until a bomb breaks them...
    expect(reaches(walkFrom(trail, start, [...fog, ...boulderBoxes]), stairs)).toBe(false);
    // ...then the fog still stops the boys until Dungeon 2 is cleared...
    expect(reaches(walkFrom(trail, start, fog), stairs)).toBe(true);
    expect(reaches(walkFrom(trail, start, fog), north)).toBe(false);
    expect(reaches(walkFrom(trail, start, []), north)).toBe(true);
    // ...and its line goes with it.
    const line = trail.objects.inspects.find((i) => rectsOverlap(i, fog[0]!))!;
    expect(line.untilFlag).toBe('d2_cleared');
  });
});

describe('Foggy Pass and Foggy Peak', () => {
  const pass = rooms['foggy-pass'];
  const peak = rooms['foggy-peak'];
  const spawnOf = (room: typeof pass, name: string) =>
    room.objects.spawns.find((s) => s.name === name)!;
  const doorOf = (room: typeof pass, name: string) =>
    room.objects.doors.find((d) => d.name === name)!;
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));

  it('leads up the misty pass to the dark peak', () => {
    expect(pass.dark).toBe(false);
    expect(keys.filter((k) => rooms[k].mist)).toEqual(['foggy-pass']);
    expect(peak.dark).toBe(true);
    const spots = walkFrom(pass, spawnOf(pass, 'south-edge'), []);
    expect(reaches(spots, doorOf(pass, 'north-edge'))).toBe(true);
  });

  it('leads in through the tower door, once its fog is gone', () => {
    expect(peak.objects.inspects).toEqual([]);
    const door = doorOf(peak, 'tower-door');
    expect(door).toMatchObject({ targetMap: 'tower-gate', targetSpawn: 'entrance' });
    expect(doorOf(rooms['tower-gate'], 'entrance').targetSpawn).toBe('tower-door');
    expect(reaches(walkFrom(peak, spawnOf(peak, 'south-edge'), []), door)).toBe(true);
  });

  it('has the plan enemies: Gloom slimes, a rock beetle and fog wisps', () => {
    const count = (room: typeof pass) => {
      const out: Record<string, number> = {};
      for (const { enemyId } of room.objects.enemies) out[enemyId] = (out[enemyId] ?? 0) + 1;
      return out;
    };
    expect(count(pass)).toEqual({ gloom_slime: 2, rock_beetle: 1, fog_wisp: 2 });
    expect(count(peak)).toEqual({ gloom_slime: 2, fog_wisp: 3 });
  });

  it("fogs the tower door until the peak's enemies are beaten, then says so", () => {
    const fog = peak.objects.fogWalls.find((wall) => wall.flag === 'peak_fog_cleared')!;
    expect(fog).toMatchObject({ clear: true, dialogueId: 'peak_fog_lifted' });
    const start = spawnOf(peak, 'south-edge');
    expect(reaches(walkFrom(peak, start, [fog]), doorOf(peak, 'tower-door'))).toBe(false);
    // The plateau, where the enemies are, is still open with the fog up.
    const spots = walkFrom(peak, start, [fog]);
    for (const enemy of peak.objects.enemies.filter((e) => e.enemyId === 'gloom_slime')) {
      expect(spots.some(({ x, y }) => Math.hypot(x - enemy.x, y - enemy.y) < TILE_SIZE)).toBe(true);
    }
  });

  it('plays the first-wisp lines on the only way up the pass', () => {
    const trigger = pass.objects.triggers.find((t) => t.flag === 'trigger_foggy_pass_wisp')!;
    expect(trigger.dialogueId).toBe('first_wisp');
    const spots = walkFrom(pass, spawnOf(pass, 'south-edge'), [trigger]);
    expect(reaches(spots, doorOf(pass, 'north-edge'))).toBe(false);
  });

  it('greets the boys on the way in, not where they arrive', () => {
    for (const [room, flag] of [
      [pass, 'trigger_foggy_pass_arrive'],
      [peak, 'trigger_foggy_peak_arrive'],
    ] as const) {
      const trigger = room.objects.triggers.find((t) => t.flag === flag)!;
      const start = spawnOf(room, 'south-edge');
      const inside = (x: number, y: number) =>
        x >= trigger.x &&
        x < trigger.x + trigger.width &&
        y >= trigger.y &&
        y < trigger.y + trigger.height;
      expect(inside(start.x, start.y)).toBe(false);
      expect(walkFrom(room, start, []).some(({ x, y }) => inside(x, y))).toBe(true);
    }
  });
});

describe("Pebble Cove and Morty's lookout", () => {
  const hill = rooms['lighthouse-hill'];
  const cove = rooms['pebble-cove'];
  const lookout = rooms['morty-lookout'];
  const spawnOf = (room: typeof cove, name: string) =>
    room.objects.spawns.find((s) => s.name === name)!;
  const doorOf = (room: typeof cove, name: string) =>
    room.objects.doors.find((d) => d.name === name)!;
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));
  /** A boy can stand right beside it (within a few px), so the "!" can show. */
  const beside = (spots: readonly Point[], r: Rect) =>
    reaches(spots, { x: r.x - 4, y: r.y - 4, width: r.width + 8, height: r.height + 8 });

  it("leads over the hill's bridge, through the cove and on to the lookout", () => {
    expect(hill.objects.fogWalls).toEqual([]);
    const onHill = walkFrom(hill, spawnOf(hill, 'south-edge'), []);
    expect(reaches(onHill, doorOf(hill, 'east-edge'))).toBe(true);
    const inCove = walkFrom(cove, spawnOf(cove, 'west-edge'), []);
    expect(reaches(inCove, doorOf(cove, 'east-edge'))).toBe(true);
    // The lookout is a dead end.
    expect(lookout.objects.doors.map((d) => d.name)).toEqual(['west-edge']);
  });

  it("keeps the hill's farm corner walled off from the cove, so the village fog still counts", () => {
    const farmCorner = walkFrom(hill, spawnOf(hill, 'west-edge'), []);
    expect(reaches(farmCorner, doorOf(hill, 'east-edge'))).toBe(false);
  });

  it('opens the whole beach between the cove and the meadow', () => {
    const meadow = rooms['firefly-meadow'];
    for (const [from, name, to, spawnName] of [
      [cove, 'south-edge', meadow, 'north-edge-cove'],
      [meadow, 'north-edge-cove', cove, 'south-edge'],
    ] as const) {
      const door = doorOf(from, name);
      expect(door.keepsPlace).toBe(true);
      const spots = walkFrom(from, spawnOf(from, name), []);
      const arriveFrom = walkFrom(to, spawnOf(to, spawnName), []);
      // Every tile of it can be walked into, and comes out near the same place on free ground.
      for (let x = door.x + TILE_SIZE / 2; x < door.x + door.width; x += TILE_SIZE) {
        expect(reaches(spots, { x: x - 1, y: door.y, width: 2, height: door.height })).toBe(true);
        const spawn = spawnOf(to, spawnName);
        const out = arrivalAlong(to, spawnName, spawn, placeAlong(door, x, door.y));
        const same = doorOf(to, spawnName).x + (x - door.x);
        expect(Math.abs(out.x - same)).toBeLessThanOrEqual(TILE_SIZE);
        expect(arriveFrom.some((s) => Math.hypot(s.x - out.x, s.y - out.y) < 4)).toBe(true);
        for (const slime of to.objects.enemies) {
          expect(Math.hypot(slime.x - out.x, slime.y - out.y)).toBeGreaterThan(SLIME_CHASE);
        }
      }
    }
  });

  it('lets the boys look at the rowboat, the bottle, the telescope and the book', () => {
    for (const [room, ids] of [
      [cove, ['cove_rowboat', 'cove_bottle', 'cove_crack']],
      [lookout, ['lookout_telescope', 'lookout_book']],
    ] as const) {
      expect(room.objects.inspects.map((i) => i.dialogueId)).toEqual(ids);
      const spots = walkFrom(room, spawnOf(room, 'west-edge'), []);
      for (const inspect of room.objects.inspects) {
        expect(beside(spots, inspect), inspect.dialogueId).toBe(true);
      }
    }
  });

  it('keeps the crabs on open sand and the gull on the dock, all within reach', () => {
    const { critters } = cove.objects;
    expect(critters.map((c) => c.kind).sort()).toEqual(['crab', 'crab', 'crab', 'gull']);
    const spots = walkFrom(cove, spawnOf(cove, 'west-edge'), []);
    for (const critter of critters) {
      if (critter.kind === 'gull') {
        expect(spots.some((s) => Math.hypot(s.x - critter.x, s.y - critter.y) < 8)).toBe(true);
        continue;
      }
      const { area } = critter;
      const y = area.y + area.height / 2;
      for (let x = area.x; x <= area.x + area.width; x += TILE_SIZE / 2) {
        expect(isWalkable(cove, x, y), `crab at ${x},${y}`).toBe(true);
      }
    }
  });

  it('greets the boys on the way in, not where they arrive', () => {
    for (const [room, flag] of [
      [cove, 'trigger_pebble_cove_arrive'],
      [lookout, 'trigger_morty_lookout_arrive'],
    ] as const) {
      const trigger = room.objects.triggers.find((t) => t.flag === flag)!;
      const start = spawnOf(room, 'west-edge');
      expect(reaches([start], trigger)).toBe(false);
      expect(reaches(walkFrom(room, start, []), trigger)).toBe(true);
    }
  });

  describe('the tide-pool puzzle', () => {
    const T = TILE_SIZE;
    const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
    const { gaps, blocks, orbs, gates, chests, flyovers } = cove.objects;
    const wood: Rect = { x: blocks[0]!.x, y: blocks[0]!.y, width: T, height: T };
    const bridge = gates[0]!;
    const chest = chests[0]!;
    const box: Rect = { x: chest.x - T / 2, y: chest.y - T, width: T, height: T };
    const orb = orbs[0]!;
    /** Feet in the middle of a tile. */
    const on = (r: Pick<Rect, 'x' | 'y'>): Point => ({ x: r.x + T / 2, y: r.y + T / 2 + 4 });
    const beach = walkFrom(cove, spawnOf(cove, 'west-edge'), gaps);
    const bar = on({ x: wood.x, y: wood.y + 2 * T });
    /** Where a dash from any of these spots may land, eight ways. */
    const dashFrom = (spots: readonly Point[]) => {
      const far = (DASH_SPEED * DASH_MS) / 1000;
      const ways = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y })));
      return spots.flatMap((s) =>
        ways.flatMap(({ x, y }) => {
          const n = Math.hypot(x, y) || 1;
          // Walls and the raised bridge stop a dash; water doesn't.
          let at = s;
          for (let d = 2; d <= far; d += 2) {
            const next = { x: s.x + (x / n) * d, y: s.y + (y / n) * d };
            const b = boxAtFeet(next.x, next.y, body.width, body.height);
            const corners = [
              [b.x, b.y],
              [b.x + b.width - 0.01, b.y],
              [b.x, b.y + b.height - 0.01],
              [b.x + b.width - 0.01, b.y + b.height - 0.01],
            ] as const;
            if (!corners.every(([cx, cy]) => isWalkable(cove, cx, cy))) break;
            if (rectsOverlap(b, bridge)) break;
            at = next;
          }
          const landed = landingSpot(at, body, gaps);
          return landed ? [landed] : [];
        }),
      );
    };

    it('is all Dungeon 1 gear: a dash, a push and a throw for 30 coins', () => {
      expect(gaps.map((g) => [g.drawn, g.water])).toEqual([[false, true]]);
      expect(blocks.map((b) => [b.look, b.flag])).toEqual([['driftwood', undefined]]);
      expect(gates.map((g) => [g.look, g.flag])).toEqual([['rope_bridge', orb.flag]]);
      expect(orb.timerMs).toBeUndefined();
      expect(chest.contents).toEqual({ kind: 'coins', amount: 30 });
    });

    it('reaches the first sandbar only by a dash over the water, and back the same way', () => {
      expect(reaches(beach, wood)).toBe(false);
      expect(beach.some((s) => Math.hypot(s.x - bar.x, s.y - bar.y) < T)).toBe(false);
      const onBar = walkFrom(cove, bar, [...gaps, wood, bridge]);
      const near = (spots: readonly Point[], all: readonly Point[]) =>
        spots.some((s) => all.some((p) => Math.hypot(s.x - p.x, s.y - p.y) < 4));
      expect(near(dashFrom(beach), onBar)).toBe(true);
      expect(near(dashFrom(onBar), beach)).toBe(true);
    });

    it('keeps the chest out of reach until the bridge is down', () => {
      const onBar = walkFrom(cove, bar, [...gaps, bridge]);
      const chestSide = walkFrom(cove, on({ x: box.x, y: box.y + T }), [...gaps, box, bridge]);
      expect(beside(onBar, box)).toBe(false);
      expect(beside(chestSide, box)).toBe(true);
      const landings = dashFrom([...beach]).concat(dashFrom(onBar));
      const over = landings.filter((s) => s.x > bridge.x + bridge.width && s.y < 8 * T);
      expect(over).toEqual([]);
      expect(beside(walkFrom(cove, bar, [...gaps, box]), box)).toBe(true);
    });

    it('lights the orb only from the gap the driftwood fills', () => {
      const post: Rect = {
        x: orb.x - ORB_HIT_WIDTH / 2,
        y: orb.y - ORB_HIT_HEIGHT,
        width: ORB_HIT_WIDTH,
        height: ORB_HIT_HEIGHT,
      };
      const s = Math.SQRT1_2;
      const ways = [
        [0, -1], [0, 1], [1, 0], [-1, 0], [s, s], [s, -s], [-s, s], [-s, -s],
      ] as const; // prettier-ignore
      const lights = (from: Point, solid: readonly Rect[]) =>
        ways.some(([dx, dy]) => {
          for (let d = 0; d <= BOOMERANG_RANGE; d += 2) {
            const at = { x: from.x + dx * d, y: from.y - BOOMERANG_HEIGHT + dy * d };
            const hit = flightHitbox(at, BOOMERANG_HIT_SIZE);
            if (rectsOverlap(hit, post)) return true;
            const over = [...flyovers, ...gaps].some((r) => rectsOverlap(r, hit));
            if (!over && !isWalkable(cove, at.x, at.y)) return false;
            if (solid.some((r) => rectsOverlap(r, hit))) return false;
          }
          return false;
        });
      const onBar = walkFrom(cove, bar, [...gaps, bridge, wood]);
      expect([...beach, ...onBar].filter((p) => lights(p, [wood, bridge]))).toEqual([]);
      expect(lights(on({ x: wood.x, y: wood.y + T }), [bridge])).toBe(true);
    });

    it('never shuts the boys in, wherever Tanner shoves the driftwood', () => {
      const facings = ['up', 'down', 'left', 'right'] as const;
      const step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
      const tileKey = (r: Pick<Rect, 'x' | 'y'>) => `${r.x / T},${r.y / T}`;
      type State = { at: Rect; wood?: Rect };
      const key = (s: State) => `${tileKey(s.at)} ${s.wood ? tileKey(s.wood) : 'sunk'}`;
      const open = (r: Rect, block?: Rect) =>
        isWalkable(cove, r.x + 8, r.y + 8) &&
        ![box, ...gaps, ...(block ? [block] : [])].some((o) => rectsOverlap(o, r));
      for (const shut of [[bridge], []] as Rect[][]) {
        const next = ({ at, wood: block }: State): State[] =>
          facings.flatMap((f): State[] => {
            const ahead = pushedTo(at, f, T);
            if (shut.some((g) => rectsOverlap(g, ahead))) return [];
            if (open(ahead, block)) return [{ at: ahead, wood: block }];
            if (!block || tileKey(block) !== tileKey(ahead)) return [];
            const moves: State[] = [];
            const target = pushedTo(block, f, T);
            if (fallsInto(target, gaps, T)) moves.push({ at });
            else if (canSlideTo(target, cove, [...gaps, ...shut, box]))
              moves.push({ at, wood: target });
            const [dx, dy] = step[f];
            const back = { ...at, x: at.x - dx * T, y: at.y - dy * T };
            if (canPull(block, on(at), body, f, cove, [...gaps, ...shut, box]))
              moves.push({ at: back, wood: at });
            return moves;
          });
        const first: State = { at: { ...wood, y: wood.y + 2 * T }, wood };
        const states = new Map([[key(first), first]]);
        const before = new Map<string, string[]>();
        for (const state of states.values()) {
          for (const n of next(state)) {
            before.set(key(n), [...(before.get(key(n)) ?? []), key(state)]);
            if (!states.has(key(n))) states.set(key(n), n);
          }
        }
        // Home is any tile of the bar's south side: Oliver dashes to the dock from there.
        const south = wood.y + 2 * T;
        const home = [...states].filter(
          ([, s]) => s.at.y === south && s.at.x >= gaps[0]!.x && s.at.x < gaps[0]!.x + 4 * T,
        );
        const safe = new Set(home.map(([k]) => k));
        for (const k of safe) for (const b of before.get(k) ?? []) safe.add(b);
        expect([...states.keys()].filter((k) => !safe.has(k))).toEqual([]);
        expect(states.size).toBeGreaterThan(50);
      }
    });

    it('starts the boys on the beach after a reload, not on a sandbar', () => {
      const start = resolveStart(cove.key, bar, () => cove, cove.key);
      expect({ x: start.x, y: start.y }).toEqual({
        x: cove.defaultSpawn.x,
        y: cove.defaultSpawn.y,
      });
    });
  });

  describe("the lookout's puzzle", () => {
    const T = TILE_SIZE;
    const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
    const { crumbles, gates, switches, blocks, pickups } = lookout.objects;
    const planks = crumbles[0]!;
    const pegs = gates[0]!;
    const plate = { ...switches[0]!, width: T, height: T };
    const boulder: Rect = { x: blocks[0]!.x, y: blocks[0]!.y, width: T, height: T };
    const heart = pickups[0]!;
    const { size } = PICKUPS[heart.pickupId];
    const taking = { x: heart.x - size / 2, y: heart.y - size / 2, width: size, height: size };
    const start = spawnOf(lookout, 'west-edge');

    it('holds a piece of heart the boomerang cannot fetch over the planks', () => {
      expect(heart).toMatchObject({
        pickupId: 'heart-piece',
        flag: 'heart_piece_morty_lookout_rock',
        wedged: true,
      });
      expect(planks.look).toBe('planks');
      expect([pegs.flag, plate.flag, blocks[0]!.flag]).toEqual(
        Array(3).fill('puzzle_morty_lookout_plate'),
      );
    });

    it('keeps the heart behind the pegs, then behind planks only a dash crosses', () => {
      expect(reaches(walkFrom(lookout, start, [boulder, pegs]), planks)).toBe(false);
      expect(reaches(walkFrom(lookout, start, [boulder, planks]), pegs)).toBe(true);
      expect(reaches(walkFrom(lookout, start, [boulder, planks]), taking)).toBe(false);
      expect(reaches(walkFrom(lookout, start, [boulder]), taking)).toBe(true);
    });

    it('lets Oliver dash there, and back again over the hole', () => {
      const far = (DASH_SPEED * DASH_MS) / 1000;
      const cliff = walkFrom(lookout, start, [boulder, planks]);
      const rock = walkFrom(lookout, { x: heart.x, y: heart.y + 8 }, [planks]);
      const lands = (from: readonly Point[], way: number, there: readonly Point[]) =>
        from.some(({ x, y }) => {
          const straight = Array.from({ length: far }, (_, d) => y + way * d);
          if (!straight.every((at) => isWalkable(lookout, x, at - 1))) return false;
          const at = landingSpot({ x, y: y + way * far }, body, [planks]);
          return !!at && there.some((p) => Math.hypot(p.x - at.x, p.y - at.y) < 4);
        });
      expect(lands(cliff, -1, rock)).toBe(true);
      expect(lands(rock, 1, cliff)).toBe(true);
    });

    it('takes the boulder one push right and two up, and never shuts the boys in', () => {
      const facings = ['up', 'down', 'left', 'right'] as const;
      type State = { at: Rect; rock: Rect };
      const tileKey = (r: Rect) => `${r.x / T},${r.y / T}`;
      const key = (s: State) => `${tileKey(s.at)} ${tileKey(s.rock)}`;
      const open = (r: Rect) => isWalkable(lookout, r.x + 8, r.y + 8) && !rectsOverlap(r, pegs);
      const next = ({ at, rock }: State): State[] =>
        facings.flatMap((f): State[] => {
          const ahead = pushedTo(at, f, T);
          if (tileKey(ahead) !== tileKey(rock)) return open(ahead) ? [{ at: ahead, rock }] : [];
          const moves: State[] = [];
          const target = pushedTo(rock, f, T);
          if (canSlideTo(target, lookout, [pegs])) moves.push({ at, rock: target });
          const feet = { x: at.x + T / 2, y: at.y + T / 2 + 4 };
          if (canPull(rock, feet, body, f, lookout, [pegs]))
            moves.push({ at: { ...at, x: 2 * at.x - rock.x, y: 2 * at.y - rock.y }, rock: at });
          return moves;
        });
      const tile = { x: Math.floor(start.x / T) * T, y: Math.floor(start.y / T) * T };
      const home: State = { at: { ...tile, width: T, height: T }, rock: boulder };
      const states = new Map([[key(home), home]]);
      const before = new Map<string, string[]>();
      for (const state of states.values()) {
        // On the plate it stays, and the pegs are down.
        if (tileKey(state.rock) === tileKey(plate)) continue;
        for (const n of next(state)) {
          before.set(key(n), [...(before.get(key(n)) ?? []), key(state)]);
          if (!states.has(key(n))) states.set(key(n), n);
        }
      }
      expect([...states.values()].some((s) => tileKey(s.rock) === tileKey(plate))).toBe(true);
      const right = pushedTo(boulder, 'right', T);
      expect(tileKey(pushedTo(pushedTo(right, 'up', T), 'up', T))).toBe(tileKey(plate));
      // From everywhere, he can still get back to the way in (where leaving resets it).
      const solvedOrHome = [...states].filter(
        ([, s]) => tileKey(s.at) === tileKey(home.at) || tileKey(s.rock) === tileKey(plate),
      );
      const safe = new Set(solvedOrHome.map(([k]) => k));
      for (const k of safe) for (const b of before.get(k) ?? []) safe.add(b);
      expect([...states.keys()].filter((k) => !safe.has(k))).toEqual([]);
      // Solved, the boulder leaves the way to the pegs open.
      expect(reaches(walkFrom(lookout, start, [plate, planks]), pegs)).toBe(true);
    });

    it('has the bat asleep too far off to wake while Tanner pushes', () => {
      const bat = lookout.objects.enemies.find((e) => e.enemyId === 'dusk_bat')!;
      expect(isWalkable(lookout, bat.x, bat.y)).toBe(true);
      // He pushes it up from the plate's column.
      expect(bat.x - (plate.x + T / 2)).toBeGreaterThan(ENEMIES.dusk_bat.wakeRadius);
    });

    it('spots the heart through the telescope, and only the ship once it is taken', () => {
      const line = (taken: boolean) =>
        resolveDialogue('lookout_telescope', DIALOGUE_VARIANTS, () => taken);
      expect(line(false)).toBe('lookout_telescope');
      expect(line(true)).toBe('lookout_telescope_ship');
    });
  });

  describe('the sea cave', () => {
    const cave = rooms['sea-cave'];
    const crack = cove.objects.cracked[0]!;
    const inside = spawnOf(cave, 'entrance');
    const heart = cave.objects.pickups[0]!;

    it('is shut by the cracked rock until a bomb opens it for good', () => {
      expect(cove.objects.cracked).toHaveLength(1);
      expect(crack).toMatchObject({ look: 'slate_rock', flag: 'wall_pebble_cove_cave' });
      const door = doorOf(cove, 'sea-cave-door');
      const start = spawnOf(cove, 'west-edge');
      const shut = walkFrom(cove, start, [crack]);
      expect(reaches(shut, door)).toBe(false);
      expect(reaches(walkFrom(cove, start, []), door)).toBe(true);
      // A bomb set down on the sand in front reaches it.
      expect(shut.some((at) => inBlast(at, crack))).toBe(true);
    });

    it('tells the boys they need a big boom, until the crack is gone', () => {
      const look = cove.objects.inspects.find((i) => i.dialogueId === 'cove_crack')!;
      expect(look.untilFlag).toBe(crack.flag);
      const line = (bombs: boolean) =>
        resolveDialogue('cove_crack', DIALOGUE_VARIANTS, () => bombs);
      expect(line(false)).toBe('cove_crack');
      expect(line(true)).toBe('cove_crack_bombs');
    });

    it('is a lit room with no enemies and a piece of heart to walk to', () => {
      expect(cave.dark).toBe(false);
      expect(cave.objects.enemies).toEqual([]);
      expect(heart).toMatchObject({
        pickupId: 'heart-piece',
        flag: 'heart_piece_sea_cave_pool',
      });
      const { size } = PICKUPS['heart-piece'];
      const spots = walkFrom(cave, inside, []);
      expect(reaches(spots, boxAtFeet(heart.x, heart.y + size / 2, size, size))).toBe(true);
      expect(reaches(spots, doorOf(cave, 'entrance'))).toBe(true);
      // The water round the stones can't be walked on.
      expect(isWalkable(cave, 7.5 * TILE_SIZE, 5.5 * TILE_SIZE)).toBe(false);
    });

    it('keeps its crabs on the sand', () => {
      const crabs = cave.objects.critters.flatMap((c) => (c.kind === 'crab' ? [c.area] : []));
      expect(crabs).toHaveLength(2);
      for (const area of crabs) {
        for (let x = area.x; x <= area.x + area.width; x += TILE_SIZE / 2) {
          expect(isWalkable(cave, x, area.y + area.height / 2), `crab at ${x}`).toBe(true);
        }
      }
    });
  });

  it('has slimes, and a dusk bat at the lookout, none so near a way in that they chase at once', () => {
    const ids = (room: typeof cove) => room.objects.enemies.map((e) => e.enemyId).sort();
    expect(ids(cove)).toEqual(['slime', 'slime', 'slime']);
    expect(ids(lookout)).toEqual(['dusk_bat', 'slime', 'slime']);
    for (const [room, names] of [
      [hill, ['east-edge', 'south-edge']],
      [cove, ['west-edge', 'east-edge', 'sea-cave-door']],
      [lookout, ['west-edge']],
    ] as const) {
      for (const name of names) {
        const { x, y } = spawnOf(room, name);
        for (const enemy of room.objects.enemies.filter((e) => e.enemyId === 'slime')) {
          const away = Math.hypot(enemy.x - x, enemy.y - y);
          expect(away, `${name}: slime at ${enemy.x},${enemy.y}`).toBeGreaterThan(SLIME_CHASE);
        }
      }
    }
  });
});

describe('test-dark', () => {
  const room = rooms['test-dark'];

  it('is one of the dark rooms, and the boys can walk to its doorway', () => {
    expect(keys.filter((k) => rooms[k].dark).sort()).toEqual([
      'foggy-peak',
      'gloomstone-beetles',
      'gloomstone-carts',
      'gloomstone-cave',
      'gloomstone-crumble',
      'gloomstone-depot',
      'gloomstone-gallery',
      'gloomstone-gate',
      'gloomstone-junction',
      'gloomstone-shaft',
      'gloomstone-storeroom',
      'gloomstone-switchback',
      'mines-trail',
      'test-boss-2',
      'test-boss-3',
      'test-crystals',
      'test-dark',
      'test-enemies-2-dark',
      'test-wisp',
      'tower-dark',
      'tower-knight',
      'tower-library',
    ]);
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
    expect(room.objects.crystals).toEqual([{ look: 'crystal', x: 280, y: 140 }]);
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

describe('Gloomstone Mines, rooms 1 to 5', () => {
  const dash = (DASH_SPEED * DASH_MS) / 1000;
  const spawnOf = (key: MapKey, name: string) =>
    rooms[key].objects.spawns.find((s) => s.name === name)!;
  const tileAt = (p: { x: number; y: number }): Rect => ({
    x: Math.floor(p.x / TILE_SIZE) * TILE_SIZE,
    y: Math.floor(p.y / TILE_SIZE) * TILE_SIZE,
    width: TILE_SIZE,
    height: TILE_SIZE,
  });
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));
  const chestBox = (c: { x: number; y: number }) => ({
    x: c.x - TILE_SIZE,
    y: c.y - 2 * TILE_SIZE,
    width: 2 * TILE_SIZE,
    height: 2 * TILE_SIZE,
  });

  it('opens the way north from the entrance hall once both torches are lit', () => {
    const hall = rooms['gloomstone-gate'];
    expect(hall.objects.torchGates.map((g) => g.torches)).toEqual([
      ['torch_gloomstone_gate_left', 'torch_gloomstone_gate_right'],
    ]);
  });

  it("rolls the cart yard's cart along its rail onto the plate that opens the key door's gate", () => {
    const yard = rooms['gloomstone-carts'];
    const rail = yard.objects.rails[0]!;
    // One tile in from the rail's end, so Tanner can push it from the rail.
    expect(yard.objects.carts).toEqual([{ x: rail.path[0]!.x - TILE_SIZE, y: rail.path[0]!.y }]);
    const plate = yard.objects.switches[0]!;
    expect(tileAt(rail.path[rail.path.length - 1]!)).toEqual(tileAt(plate));
    expect(yard.objects.gates.map((g) => g.flag)).toEqual([plate.flag]);
    expect(yard.objects.locks[0]!.opener).toEqual({ kind: 'small_key' });
  });

  it('puts Small Key 1 past the crumbling ledge, which only a dash crosses', () => {
    const room = rooms['gloomstone-crumble'];
    const start = spawnOf('gloomstone-crumble', 'west-door');
    const chest = room.objects.chests[0]!;
    expect(chest.contents).toEqual({ kind: 'small_key' });
    const box = tileAt({ x: chest.x, y: chest.y - 1 });
    const near = { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 };
    const { gaps, crumbles } = room.objects;
    expect(reaches(walkFrom(room, start, [...gaps, ...crumbles]), near)).toBe(false);
    expect(reaches(walkFrom(room, start, gaps), near)).toBe(true);
    for (const c of crumbles) expect(c.width).toBeLessThan(dash);
  });

  it("keeps the depot's timed plate out of reach on foot: the cart fills the lane's mouth", () => {
    const depot = rooms['gloomstone-depot'];
    const rail = depot.objects.rails[0]!;
    const cart = tileAt(depot.objects.carts[0]!);
    const plate = depot.objects.switches[0]!;
    expect(plate.timerMs).toBeGreaterThan(0);
    expect(tileAt(rail.path[rail.path.length - 1]!)).toEqual(tileAt(plate));
    const start = spawnOf('gloomstone-depot', 'north-door');
    expect(reaches(walkFrom(depot, start, [cart]), tileAt(plate))).toBe(false);
  });

  it('keeps the bombs behind pegs and crumbling floor a dash crosses, open for good once taken', () => {
    const depot = rooms['gloomstone-depot'];
    const chest = depot.objects.chests[0]!;
    expect(chest.contents).toEqual({ kind: 'item', item: 'bombs' });
    const pegs = depot.objects.gates[0]!;
    expect(pegs.flag).toBe(depot.objects.switches[0]!.flag);
    expect(pegs.staysOpenFlag).toBe(chest.flag);
    const start = spawnOf('gloomstone-depot', 'north-door');
    const cart = tileAt(depot.objects.carts[0]!);
    const { crumbles } = depot.objects;
    expect(reaches(walkFrom(depot, start, [cart, pegs]), chestBox(chest))).toBe(false);
    expect(reaches(walkFrom(depot, start, [cart]), chestBox(chest))).toBe(true);
    const crossing = Math.max(...crumbles.map((c) => c.width)) + pegs.width;
    expect(crossing).toBeLessThan(dash);
  });
});

describe('Gloomstone Mines, rooms 6 to 10', () => {
  const dash = (DASH_SPEED * DASH_MS) / 1000;
  const T = TILE_SIZE;
  const spawnOf = (key: MapKey, name: string) =>
    rooms[key].objects.spawns.find((s) => s.name === name)!;
  const tileAt = (p: { x: number; y: number }): Rect => ({
    x: Math.floor(p.x / T) * T,
    y: Math.floor(p.y / T) * T,
    width: T,
    height: T,
  });
  /** The tile a point object stands on (it sits on the tile's bottom edge). */
  const baseTile = (p: { x: number; y: number }) => tileAt({ x: p.x, y: p.y - 1 });
  const grow = (r: Rect, by: number): Rect => ({
    x: r.x - by,
    y: r.y - by,
    width: r.width + 2 * by,
    height: r.height + 2 * by,
  });
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some(({ x, y }) => rectsOverlap(boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), area));
  const doorTo = (key: MapKey, target: MapKey) =>
    rooms[key].objects.doors.find((d) => d.targetMap === target)!;

  it('opens room 1 to the storeroom and room 2 to the beetle den only through a cracked wall', () => {
    for (const [key, target, spawn] of [
      ['gloomstone-gate', 'gloomstone-storeroom', 'entrance'],
      ['gloomstone-junction', 'gloomstone-beetles', 'south-door'],
    ] as const) {
      const room = rooms[key];
      const door = doorTo(key, target);
      const wall = room.objects.cracked.find((c) => rectsOverlap(c, door))!;
      expect(wall.look).toBe('mine_wall');
      const start = spawnOf(key, spawn);
      // Room 1's gate north stays shut too; neither matters for the cracked wall.
      const shut = [...room.objects.torchGates, ...room.objects.gates];
      expect(reaches(walkFrom(room, start, [...shut, wall]), door)).toBe(false);
      expect(reaches(walkFrom(room, start, shut), door)).toBe(true);
    }
  });

  it("gives every dungeon gate its dungeon's look, with a side view in a side doorway", () => {
    for (const [key, room] of Object.entries(rooms)) {
      const name = key.startsWith('gloomstone-')
        ? 'mine'
        : key.startsWith('thornroot-')
          ? 'thornroot'
          : key.startsWith('tower-')
            ? 'tower'
            : undefined;
      if (!name) continue;
      const { gates, clearGates, torchGates } = room.objects;
      for (const gate of [...gates, ...clearGates, ...torchGates]) {
        const side = gate.x === 0 ? '_w' : gate.x + gate.width === room.widthPx ? '_e' : '';
        const looks = side ? [`portcullis_${name}${side}`] : [`portcullis_${name}`, `pegs_${name}`];
        expect(looks, `${key} at ${gate.x},${gate.y}`).toContain(gate.look);
      }
    }
  });

  it('shuts the beetle den until they are beaten, with boulders in its west door', () => {
    const den = rooms['gloomstone-beetles'];
    expect(den.objects.clearGates).toHaveLength(1);
    expect(den.objects.enemies.map((e) => e.enemyId)).toEqual([
      'rock_beetle',
      'rock_beetle',
      'rock_beetle',
    ]);
    const start = spawnOf('gloomstone-beetles', 'south-door');
    const west = doorTo('gloomstone-beetles', 'gloomstone-gallery');
    const boulders = den.objects.boulders.map(baseTile);
    expect(den.objects.boulders.every((b) => b.flag !== undefined)).toBe(true);
    expect(reaches(walkFrom(den, start, boulders), west)).toBe(false);
    expect(reaches(walkFrom(den, start, []), west)).toBe(true);
    const openers = den.objects.locks.map((l) => l.opener);
    expect(openers).toContainEqual({ kind: 'small_key' });
    expect(openers).toContainEqual({ kind: 'item', item: 'tentacle_key' });
  });

  it("lights the gallery's four torches to open Small Key 2's alcove", () => {
    const gallery = rooms['gloomstone-gallery'];
    const torches = gallery.objects.torches;
    expect(gallery.objects.torchGates.map((g) => g.torches.length)).toEqual([4]);
    expect([...gallery.objects.torchGates[0]!.torches].sort()).toEqual(
      torches.map((t) => t.flag).sort(),
    );
    expect(gallery.objects.chests.map((c) => c.contents)).toEqual([{ kind: 'small_key' }]);
    const start = spawnOf('gloomstone-gallery', 'east-door');
    const { gaps, cracked, torchGates } = gallery.objects;
    const chest = baseTile(gallery.objects.chests[0]!);
    expect(reaches(walkFrom(gallery, start, [...gaps, ...torchGates]), grow(chest, 2))).toBe(false);
    // The torch in the wall: only once the cracked wall is blasted.
    const inWall = baseTile(torches.find((t) => t.name === 'wall')!);
    const below = { ...inWall, y: inWall.y + T };
    expect(reaches(walkFrom(gallery, start, [...gaps, ...cracked]), below)).toBe(false);
    expect(reaches(walkFrom(gallery, start, gaps), below)).toBe(true);
  });

  it("keeps the gallery's ledge torch behind the boulder Tanner pushes, past a dash", () => {
    const gallery = rooms['gloomstone-gallery'];
    const start = spawnOf('gloomstone-gallery', 'east-door');
    const { gaps, cracked } = gallery.objects;
    const block = gallery.objects.blocks[0]!;
    expect(block.flag).toBeUndefined();
    const boulder = { x: block.x, y: block.y, width: T, height: T };
    const ledge = baseTile(gallery.objects.torches.find((t) => t.name === 'ledge')!);
    const beside = { ...ledge, x: ledge.x - T };
    expect(reaches(walkFrom(gallery, start, [...gaps, ...cracked, boulder]), beside)).toBe(false);
    expect(reaches(walkFrom(gallery, start, [...gaps, ...cracked]), beside)).toBe(true);
    // The pit between the floor and the ledge is five tiles across, past a dash.
    // (Down from the corridor, and west along the bottom row.)
    expect(gaps.find((g) => g.width === 9 * T)!.height).toBe(5 * T);
    expect(gaps.find((g) => g.height === T)!.width).toBe(5 * T);
    expect(dash).toBeLessThan(5 * T);
  });

  it("sends the switchback's cart onto its plate only while the boomerang holds the lever over", () => {
    const room = rooms['gloomstone-switchback'];
    const [points] = room.objects.railPoints;
    const lever = room.objects.levers[0]!;
    expect(lever.points).toBe(points!.name);
    expect(lever.timerMs).toBeGreaterThan(0);
    const plate = room.objects.switches[0]!;
    const toPlate = room.objects.rails.find((r) =>
      rectsOverlap(tileAt(r.path[r.path.length - 1]!), tileAt(plate)),
    )!;
    // One flip from where the points start puts them on the plate's rail.
    const order = points!.rails;
    expect(order[order.indexOf(points!.set) + 1]).toBe(toPlate.name);
    expect(room.objects.gates.map((g) => g.flag)).toEqual([plate.flag]);
    // Tanner pushes from the tile behind the cart, and throws straight up at the lever.
    const cart = room.objects.carts[0]!;
    const push = { x: cart.x - T, y: cart.y };
    const leverMid = { x: lever.x, y: lever.y - T / 2 };
    expect(leverMid.x).toBe(push.x);
    expect(push.y - leverMid.y).toBeLessThanOrEqual(BOOMERANG_RANGE);
    // No one reaches the lever on foot, and the cart's side is over a pit only a dash crosses.
    const start = spawnOf('gloomstone-switchback', 'west-door');
    const { gaps } = room.objects;
    const beyond = walkFrom(room, push, [...gaps, tileAt(cart)]);
    expect(reaches(beyond, grow(baseTile(lever), 2))).toBe(false);
    expect(reaches(walkFrom(room, start, gaps), tileAt(push))).toBe(false);
    const crossing = gaps.find((g) => g.height === 7 * T)!;
    expect(crossing.width).toBeLessThan(dash);
  });

  // Touch controls are slower than keys, so every timed window is at least twice the
  // fastest run through it (issue #137); standing about still lets it run out.
  const SLACK = 2;
  const seconds = (px: number, speed: number) => (px / speed) * 1000;

  it("holds the switchback's points over long enough to throw, turn and push", () => {
    const room = rooms['gloomstone-switchback'];
    const lever = room.objects.levers[0]!;
    const cart = room.objects.carts[0]!;
    const points = room.objects.railPoints[0]!;
    const up = cart.y - (lever.y - T / 2);
    const fastest =
      THROW_MS +
      seconds(up, BOOMERANG_SPEED) +
      seconds(up, BOOMERANG_RETURN_SPEED) +
      seconds(points.x - cart.x, CART_SPEED);
    expect(lever.timerMs!).toBeGreaterThanOrEqual(SLACK * fastest);
  });

  it.each(['gloomstone-depot', 'gloomstone-shaft'] as const)(
    "keeps %s's timed pegs down long enough for Oliver to run to them",
    (key) => {
      const room = rooms[key];
      const plate = room.objects.switches.find((s) => s.timerMs !== undefined)!;
      const cart = room.objects.carts[0]!;
      const pegs = room.objects.gates.find((g) => g.flag === plate.flag)!;
      // From where Tanner pushes (a tile behind the cart) to the crumbling floor before the
      // pegs, as the crow flies: the real path is longer.
      const run = Math.hypot(pegs.x - (cart.x - T), pegs.y - cart.y);
      expect(plate.timerMs!).toBeGreaterThanOrEqual(SLACK * seconds(run, OLIVER_SPEED));
    },
  );

  it('keeps the Tentacle Key behind a bombed boulder, the cart, pegs and crumbling floor', () => {
    const shaft = rooms['gloomstone-shaft'];
    const cart = tileAt(shaft.objects.carts[0]!);
    const [boulder] = shaft.objects.boulders;
    expect(baseTile(boulder!)).toEqual({ ...cart, x: cart.x - T });
    const plate = shaft.objects.switches[0]!;
    expect(plate.timerMs).toBeGreaterThan(0);
    const start = spawnOf('gloomstone-shaft', 'west-door');
    expect(reaches(walkFrom(shaft, start, [cart]), tileAt(plate))).toBe(false);
    const chest = shaft.objects.chests[0]!;
    expect(chest.contents).toEqual({ kind: 'item', item: 'tentacle_key' });
    const pegs = shaft.objects.gates[0]!;
    expect(pegs.flag).toBe(plate.flag);
    expect(pegs.staysOpenFlag).toBe(chest.flag);
    const box = { x: chest.x - T, y: chest.y - 2 * T, width: 2 * T, height: 2 * T };
    expect(reaches(walkFrom(shaft, start, [cart, pegs]), box)).toBe(false);
    expect(reaches(walkFrom(shaft, start, [cart]), box)).toBe(true);
    const crossing = Math.max(...shaft.objects.crumbles.map((c) => c.width)) + pegs.width;
    expect(crossing).toBeLessThan(dash);
  });
});

describe('Thornroot Hollow, rooms 1 to 5', () => {
  const woods = rooms['whispering-woods'];
  const doorTo = (key: MapKey, target: MapKey) =>
    rooms[key].objects.doors.find((d) => d.targetMap === target)!;

  it('keeps the woods door behind a vine wall that stays cut once cut', () => {
    const door = doorTo('whispering-woods', 'thornroot-gate');
    const vine = woods.objects.vines.find((v) => v.flag === 'vine_whispering_woods_hollow')!;
    // The roots may leave a sliver of the doorway beside it, as long as no boy fits there.
    expect(vine.x - door.x).toBeLessThan(BOY_BODY_WIDTH);
    expect(door.x + door.width - (vine.x + vine.width)).toBeLessThan(BOY_BODY_WIDTH);
    expect(vine.y).toBeGreaterThan(door.y);
    expect(vine.look).toBe('door_roots');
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

describe('Thornroot Hollow, rooms 6 and 7', () => {
  const island = rooms['thornroot-island'];
  const snappers = rooms['thornroot-snappers'];
  const tile = (p: { x: number; y: number }): Rect => ({
    x: p.x,
    y: p.y,
    width: TILE_SIZE,
    height: TILE_SIZE,
  });

  /**
   * Whether a boomerang thrown from these feet, in this direction, reaches the key: it flies
   * at hand height and turns back at walls and blocks, but passes over flyover water (as
   * WorldScene.boomerangCanPass decides).
   */
  const fetches = (feet: { x: number; y: number }, dx: number, dy: number, blocks: Rect[]) => {
    const key = island.objects.pickups[0]!;
    const size = PICKUPS[key.pickupId].size;
    const keyArea = { x: key.x - size / 2, y: key.y - size / 2, width: size, height: size };
    const step = 2;
    const len = Math.hypot(dx, dy);
    for (let d = step; d <= BOOMERANG_RANGE; d += step) {
      const ground = { x: feet.x + (dx / len) * d, y: feet.y + (dy / len) * d };
      const spot = { x: ground.x - 1, y: ground.y - 1, width: 2, height: 2 };
      const low = island.objects.flyovers.some((area) => rectsOverlap(area, spot));
      const open =
        (low || isWalkable(island, ground.x, ground.y)) &&
        !blocks.some((b) => rectsOverlap(b, spot));
      if (!open) return false;
      const half = BOOMERANG_HIT_SIZE / 2;
      const hit = {
        x: ground.x - half,
        y: ground.y - BOOMERANG_HEIGHT - half,
        width: BOOMERANG_HIT_SIZE,
        height: BOOMERANG_HIT_SIZE,
      };
      if (rectsOverlap(hit, keyArea)) return true;
    }
    return false;
  };

  /** Every floor tile a boy can stand on from which some throw fetches the key. */
  const throwSpots = (blocks: Rect[]) => {
    const spots: string[] = [];
    const dirs = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => [dx, dy] as const));
    island.collision.forEach((row, r) =>
      row.forEach((_, c) => {
        const feet = { x: c * TILE_SIZE + 8, y: r * TILE_SIZE + 12 };
        if (!isWalkable(island, feet.x, feet.y)) return;
        // The island's middle (where the key lies) is open ground, but out in the pond.
        if (
          island.objects.flyovers.some((area) =>
            rectsOverlap(area, boxAtFeet(feet.x, feet.y, 2, 2)),
          )
        )
          return;
        if (blocks.some((b) => rectsOverlap(b, boxAtFeet(feet.x, feet.y, 4, 4)))) return;
        if (dirs.some(([dx, dy]) => (dx || dy) && fetches(feet, dx, dy, blocks))) {
          spots.push(`${c},${r}`);
        }
      }),
    );
    return spots;
  };

  it('keeps Small Key 2 on the island, out of reach of every throw but from the jetty', () => {
    const key = island.objects.pickups[0]!;
    expect(PICKUPS[key.pickupId]).toHaveProperty('smallKey', true);
    expect(key.flag).toBe('pickup_thornroot_island_key');
    const stump = tile(island.objects.blocks[0]!);
    // With the stump on the jetty's tip no throw gets there.
    expect(throwSpots([stump])).toEqual([]);
    // Without it, only from the jetty, straight up.
    const spots = throwSpots([]);
    expect(spots.length).toBeGreaterThan(0);
    const col = stump.x / TILE_SIZE;
    for (const spot of spots) expect(spot.startsWith(`${col},`)).toBe(true);
  });

  it('lets Tanner pull the stump off the jetty, where pushing it would sink it', () => {
    const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
    let stump = tile(island.objects.blocks[0]!);
    // Pushed up from the jetty it would go into the pond.
    expect(canSlideTo(pushedTo(stump, 'up', TILE_SIZE), island, [])).toBe(false);
    for (let i = 0; i < 2; i++) {
      const feet = { x: stump.x + 8, y: stump.y + TILE_SIZE + BOY_BODY_HEIGHT };
      expect(canPull(stump, feet, body, 'up', island, [])).toBe(true);
      stump = pulledTo(stump, 'up', TILE_SIZE);
    }
    // Off the jetty now: it can be pushed aside, out of the way.
    expect(canSlideTo(pushedTo(stump, 'left', TILE_SIZE), island, [])).toBe(true);
  });

  it("joins room 7's west door to room 6, and opens its east door with Small Key 2", () => {
    expect(snappers.objects.doors.find((d) => d.name === 'west-door')?.targetMap).toBe(
      'thornroot-island',
    );
    const east = snappers.objects.locks.find((l) => l.flag === 'door_thornroot_snappers_east')!;
    expect(east.opener).toEqual({ kind: 'small_key' });
    const big = snappers.objects.locks.find((l) => l.flag === 'door_thornroot_snappers_north')!;
    expect(big.opener).toEqual({ kind: 'item', item: 'croak_key' });
  });
});

describe('Thornroot Hollow, room 8', () => {
  const bridge = rooms['thornroot-bridge'];
  const { blocks, gaps, orbs, gates, chests } = bridge.objects;
  const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
  const dash = (DASH_SPEED * DASH_MS) / 1000;
  const tile = (p: { x: number; y: number }): Rect => ({
    x: p.x,
    y: p.y,
    width: TILE_SIZE,
    height: TILE_SIZE,
  });
  const stump = tile(blocks[0]!);
  const tip = { x: stump.x + TILE_SIZE / 2, y: stump.y + 12 };

  it('lets Tanner push the loose stump off the end of the bridge into the pit', () => {
    expect(blocks[0]!.flag).toBeUndefined();
    const off = pushedTo(stump, 'right', TILE_SIZE);
    expect(fallsInto(off, gaps, TILE_SIZE)).toBe(true);
    expect(canSlideTo(off, bridge, [])).toBe(true);
    // Up and down there is pit too: it would fall in either way, so nothing gets stuck.
    for (const dir of ['up', 'down'] as const) {
      expect(fallsInto(pushedTo(stump, dir, TILE_SIZE), gaps, TILE_SIZE), dir).toBe(true);
    }
    // He has room behind it to push from.
    const feet = { x: stump.x - BOY_BODY_WIDTH / 2, y: stump.y + 12 };
    expect(isWalkable(bridge, feet.x, feet.y)).toBe(true);
    expect(gaps.some((g) => rectsOverlap(g, boxAtFeet(feet.x, feet.y, 2, 2)))).toBe(false);
  });

  it('lets Oliver dash across from the tip of the bridge, and nowhere else', () => {
    const gate = gates.find((g) => g.flag === orbs[0]!.flag)!;
    const landed = landingSpot({ x: tip.x + dash, y: tip.y }, body, gaps);
    expect(landed).toBeDefined();
    expect(rectsOverlap(boxAtFeet(landed!.x, landed!.y, 2, 2), gate)).toBe(true);
    // From any other floor tile on the near side, a dash east comes down in the pit.
    const pitLeft = Math.min(...gaps.map((g) => g.x));
    for (let r = 3; r <= 9; r++) {
      const feet = { x: pitLeft - BOY_BODY_WIDTH / 2, y: r * TILE_SIZE + 12 };
      if (!isWalkable(bridge, feet.x, feet.y) || r * TILE_SIZE === stump.y) continue;
      expect(landingSpot({ x: feet.x + dash, y: feet.y }, body, gaps), `row ${r}`).toBeUndefined();
    }
  });

  it('opens the bridge gate for a moment from an orb only the boomerang reaches', () => {
    const orb = orbs[0]!;
    expect(orb.timerMs).toBeGreaterThan(0);
    const gate = gates.find((g) => g.flag === orb.flag)!;
    const chest = chests[0]!;
    expect(chest.contents).toEqual({ kind: 'item', item: 'croak_key' });
    expect(gate.staysOpenFlag).toBe(chest.flag);
    // No floor within a sword's reach of the orb's post.
    const post = tile({ x: orb.x - TILE_SIZE / 2, y: orb.y - TILE_SIZE });
    for (let r = 0; r < bridge.collision.length; r++) {
      for (let c = 0; c < bridge.collision[r]!.length; c++) {
        const cell = tile({ x: c * TILE_SIZE, y: r * TILE_SIZE });
        if (cell.x === post.x && cell.y === post.y) continue;
        if (!isWalkable(bridge, cell.x + 8, cell.y + 8)) continue;
        if (gaps.some((g) => rectsOverlap(g, cell))) continue;
        const near = {
          x: post.x - SWORD_REACH,
          y: post.y - SWORD_REACH,
          width: TILE_SIZE + 2 * SWORD_REACH,
          height: TILE_SIZE + 2 * SWORD_REACH,
        };
        expect(rectsOverlap(cell, near), `${c},${r}`).toBe(false);
      }
    }
    // From the tip it's in the boomerang's range.
    expect(Math.hypot(orb.x - tip.x, orb.y - tip.y)).toBeLessThan(BOOMERANG_RANGE);
  });

  it('wakes the boys at the entrance, not cut off by the stump beside the chest', () => {
    const { x, y } = chests[0]!;
    const start = resolveStart(bridge.key, { x: x - 10, y: y + 8 }, () => bridge, bridge.key);
    expect({ x: start.x, y: start.y }).toEqual({
      x: bridge.defaultSpawn.x,
      y: bridge.defaultSpawn.y,
    });
  });

  it('joins room 7 to room 8 behind the small-key door', () => {
    const snappers = rooms['thornroot-snappers'];
    const door = snappers.objects.doors.find((d) => d.targetMap === 'thornroot-bridge')!;
    const lock = snappers.objects.locks.find((l) => l.flag === 'door_thornroot_snappers_east')!;
    expect(rectsOverlap(door, { x: lock.x - 8, y: lock.y - 32, width: 16, height: 32 })).toBe(true);
  });
});

describe('Thornroot Hollow, room 9', () => {
  const pond = rooms['thornroot-pond'];
  const boss = pond.objects.enemies.find((e) => e.enemyId === 'king_croakwart')!;
  const arena = bossArena(pond.widthPx, pond.heightPx);
  const { width: bodyWidth } = ENEMIES.king_croakwart.body;

  it('has King Croakwart on his big pad, inside where he may land', () => {
    expect(boss).toBeDefined();
    expect(boss.x).toBeGreaterThanOrEqual(arena.x);
    expect(boss.x).toBeLessThanOrEqual(arena.x + arena.width);
    expect(boss.y).toBeGreaterThanOrEqual(arena.y);
    expect(boss.y).toBeLessThanOrEqual(arena.y + arena.height);
  });

  it('never lands him in the water, away from his pad', () => {
    const pad = { x: boss.x - 32, y: boss.y - 48, width: 64, height: 48 };
    for (let y = arena.y; y <= arena.y + arena.height; y += 4) {
      for (let x = arena.x; x <= arena.x + arena.width; x += 4) {
        const feet = { x: x - bodyWidth / 2, y: y - 1, width: bodyWidth, height: 1 };
        if (rectsOverlap(feet, pad)) continue;
        for (const fx of [feet.x, feet.x + bodyWidth - 1]) {
          expect(isWalkable(pond, fx, y - 1), `${fx},${y}`).toBe(true);
        }
      }
    }
  });

  it('lets the boys walk out onto his big pad', () => {
    for (let y = boss.y - 36; y <= boss.y + 8; y += 8) {
      for (let x = boss.x - 28; x <= boss.x + 28; x += 8) {
        expect(isWalkable(pond, x, y), `${x},${y}`).toBe(true);
      }
    }
  });

  it('shuts the exit tunnel and the way back until the dungeon is cleared', () => {
    const gates = pond.objects.clearGates.filter((g) => g.flag === 'd1_cleared');
    const back = pond.objects.doors.find((d) => d.targetMap === 'thornroot-snappers')!;
    expect(gates).toHaveLength(2);
    expect(gates.some((g) => g.x <= back.x && g.x + g.width >= back.x + back.width)).toBe(true);
  });

  it('is gone once beaten, and leaves his rewards', () => {
    expect(boss.untilFlag).toBe('d1_cleared');
    const rewards = pond.objects.pickups.filter((p) => p.needsFlag === 'd1_cleared');
    expect(rewards.map((p) => p.pickupId).sort()).toEqual(['glow-stone-1', 'heart-container']);
    expect(rewards.find((p) => p.pickupId === 'heart-container')?.flag).toBe('heart_container_d1');
    for (const { x, y } of rewards) expect(isWalkable(pond, x, y)).toBe(true);
    expect(rewards.some((p) => p.pickupId === CROAKWART_DEFEAT.coughs)).toBe(true);
  });

  it('lets the boys out through the tunnel to the woods, behind its gate', () => {
    const exit = pond.objects.doors.find((d) => d.targetMap === 'whispering-woods')!;
    expect(exit.targetSpawn).toBe('hollow-door');
    const gate = pond.objects.clearGates.find((g) => g.y < 4 * TILE_SIZE)!;
    expect(gate.x).toBeLessThanOrEqual(exit.x);
    expect(gate.x + gate.width).toBeGreaterThanOrEqual(exit.x + exit.width);
    expect(gate.y).toBeGreaterThan(exit.y);
  });

  it('joins room 7 to the pond behind the big door, and back', () => {
    const snappers = rooms['thornroot-snappers'];
    const door = snappers.objects.doors.find((d) => d.targetMap === 'thornroot-pond')!;
    const lock = snappers.objects.locks.find((l) => l.flag === 'door_thornroot_snappers_north')!;
    expect(lock.opener).toEqual({ kind: 'item', item: 'croak_key' });
    expect(rectsOverlap(door, { x: lock.x - 24, y: lock.y - 32, width: 48, height: 32 })).toBe(
      true,
    );
    const back = pond.objects.doors.find((d) => d.targetMap === 'thornroot-snappers')!;
    expect(back.targetSpawn).toBe(door.name);
  });
});

describe('Gloomstone Mines, room 11', () => {
  const cave = rooms['gloomstone-cave'];
  const boss = cave.objects.enemies.find((e) => e.enemyId === 'rocktopus')!;
  const { slam, shore } = ROCKTOPUS;

  it('has Rocktopus in his pool, where nobody walks, with open shore in front of it', () => {
    expect(boss).toBeDefined();
    expect(isWalkable(cave, boss.x, boss.y - 1)).toBe(false);
    const beached = { x: boss.x + shore.x, y: boss.y + shore.y };
    const { width } = ENEMIES.rocktopus.body;
    for (const x of [beached.x - width / 2, beached.x, beached.x + width / 2 - 1]) {
      expect(isWalkable(cave, x, beached.y - 1), `${x}`).toBe(true);
    }
  });

  it('brings his tentacles up out of open floor, room enough for each slam', () => {
    const holes = cave.objects.tentacleHoles;
    expect(holes.length).toBeGreaterThanOrEqual(slam.holes);
    for (const { x, y } of holes) {
      expect(isWalkable(cave, x, y), `${x},${y}`).toBe(true);
      expect(isWalkable(cave, x - slam.length / 2, y), `${x},${y}`).toBe(true);
      expect(isWalkable(cave, x + slam.length / 2 - 1, y), `${x},${y}`).toBe(true);
    }
  });

  it('has pots by the walls, so the bombs never run out', () => {
    expect(cave.objects.liftables.filter((l) => l.look === 'pot').length).toBeGreaterThanOrEqual(2);
  });

  it('has bomb pickups that come back, on open floor away from the tentacle holes', () => {
    const bombs = cave.objects.pickups.filter((p) => 'bombs' in PICKUPS[p.pickupId]);
    expect(bombs.length).toBeGreaterThanOrEqual(2);
    for (const { x, y, respawnMs, flag } of bombs) {
      expect(respawnMs, `${x},${y}`).toBeGreaterThan(0);
      expect(flag).toBeUndefined();
      expect(isWalkable(cave, x, y), `${x},${y}`).toBe(true);
      for (const hole of cave.objects.tentacleHoles) {
        expect(Math.hypot(hole.x - x, hole.y - y), `${x},${y}`).toBeGreaterThan(slam.length / 2);
      }
    }
  });

  it('shuts the mine tunnel and the way back until the dungeon is cleared', () => {
    const gates = cave.objects.clearGates.filter((g) => g.flag === 'd2_cleared');
    expect(gates).toHaveLength(2);
    for (const target of ['gloomstone-beetles', 'mines-trail'] as const) {
      const door = cave.objects.doors.find((d) => d.targetMap === target)!;
      expect(
        gates.some((g) => g.x <= door.x && g.x + g.width >= door.x + door.width),
        target,
      ).toBe(true);
    }
  });

  it('is gone once beaten, and leaves his rewards', () => {
    expect(boss.untilFlag).toBe('d2_cleared');
    const rewards = cave.objects.pickups.filter((p) => p.needsFlag === 'd2_cleared');
    expect(rewards.map((p) => p.pickupId).sort()).toEqual(['glow-stone-2', 'heart-container']);
    expect(rewards.find((p) => p.pickupId === 'heart-container')?.flag).toBe('heart_container_d2');
    for (const { x, y } of rewards) expect(isWalkable(cave, x, y)).toBe(true);
    expect(rewards.some((p) => p.pickupId === ROCKTOPUS_DEFEAT.coughs)).toBe(true);
  });

  it('lets the boys out through the tunnel to the mines trail', () => {
    const exit = cave.objects.doors.find((d) => d.targetMap === 'mines-trail')!;
    expect(exit.targetSpawn).toBe('mines-door');
    expect(rooms['mines-trail'].objects.spawns.some((s) => s.name === 'mines-door')).toBe(true);
  });

  it('joins room 7 to the cave behind the big door, and back', () => {
    const beetles = rooms['gloomstone-beetles'];
    const door = beetles.objects.doors.find((d) => d.targetMap === 'gloomstone-cave')!;
    const lock = beetles.objects.locks.find((l) => l.flag === 'door_gloomstone_beetles_north')!;
    expect(lock.opener).toEqual({ kind: 'item', item: 'tentacle_key' });
    expect(rectsOverlap(door, { x: lock.x - 24, y: lock.y - 32, width: 48, height: 32 })).toBe(
      true,
    );
    const back = cave.objects.doors.find((d) => d.targetMap === 'gloomstone-beetles')!;
    expect(back.targetSpawn).toBe(door.name);
  });
});

describe("Morty's Cloud Tower, rooms 1 to 14 and the pantry", () => {
  const T = TILE_SIZE;
  const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
  const boxOf = ({ x, y }: Point) => boxAtFeet(x, y, body.width, body.height);
  const tile = (c: number, r: number, w = 1, h = 1): Rect => ({
    x: c * T,
    y: r * T,
    width: w * T,
    height: h * T,
  });
  const spawnOf = (key: MapKey, name: string) =>
    rooms[key].objects.spawns.find((s) => s.name === name)!;
  const doorTo = (key: MapKey, target: MapKey) =>
    rooms[key].objects.doors.find((d) => d.targetMap === target)!;
  const reaches = (spots: readonly Point[], area: Rect) =>
    spots.some((p) => rectsOverlap(boxOf(p), area));
  const grow = (r: Rect, by: number): Rect => ({
    x: r.x - by,
    y: r.y - by,
    width: r.width + 2 * by,
    height: r.height + 2 * by,
  });
  /** The solid foot of a statue, orb or chest (by the middle of its base). */
  const foot = ({ x, y }: Point, width = 12, height = 8): Rect => boxAtFeet(x, y, width, height);
  /** Everything solid in a room that isn't a door, a gate or a block. */
  const fixtures = (key: MapKey): Rect[] => {
    const { boltStatues, orbs, chests } = rooms[key].objects;
    return [
      ...boltStatues.map((s) => foot(s, STATUE_BODY.width, STATUE_BODY.height)),
      ...orbs.map((o) => foot(o)),
      ...chests.map((c) => foot(c, 14, 10)),
    ];
  };
  const pitsOf = (key: MapKey): Rect[] => [
    ...rooms[key].objects.gaps,
    ...rooms[key].objects.crumbles,
  ];

  /**
   * Everywhere Oliver gets to on foot and by dashing (all 8 ways, sliding along what's solid, a
   * little further than he really goes), where `solid` stops him and `pits` only stop feet.
   */
  function dashFrom(
    key: MapKey,
    start: Point,
    solid: readonly Rect[],
    pits: readonly Rect[] = pitsOf(key),
  ): Point[] {
    const room = rooms[key];
    const range = (DASH_SPEED * DASH_MS) / 1000 + 4;
    const free = (p: Point) => {
      const b = boxOf(p);
      return (
        [b.x, b.x + b.width - 0.01].every((x) =>
          [b.y, b.y + b.height - 0.01].every((y) => isWalkable(room, x, y)),
        ) && !solid.some((r) => rectsOverlap(b, r))
      );
    };
    const found = new Map<string, Point>();
    const snap = (n: number) => Math.round(n / (T / 4)) * (T / 4);
    const walk = (from: Point) => {
      if (found.has(`${snap(from.x)},${snap(from.y)}`)) return [];
      const fresh = walkFrom(room, from, [...solid, ...pits]);
      for (const p of fresh) found.set(`${p.x},${p.y}`, p);
      return fresh;
    };
    const todo = walk(start);
    while (todo.length > 0) {
      const from = todo.pop()!;
      // A dash only gets him somewhere new if there's a pit or an edge of one in its reach.
      if (!pits.some((pit) => rectsOverlap(boxOf(from), grow(pit, range)))) continue;
      for (const dx of [-1, 0, 1]) {
        for (const dy of [-1, 0, 1]) {
          const long = Math.hypot(dx, dy);
          if (long === 0) continue;
          let at = { x: from.x, y: from.y };
          for (let gone = 0; gone < range; gone += 2) {
            const sideways = { x: at.x + (dx / long) * 2, y: at.y };
            if (free(sideways)) at = sideways;
            const along = { x: at.x, y: at.y + (dy / long) * 2 };
            if (free(along)) at = along;
          }
          const landed = landingSpot(at, body, pits);
          if (landed && free(landed)) todo.push(...walk(landed));
        }
      }
    }
    return [...found.values()];
  }

  /** The way a statue at `from` shoots at a boy standing at `feet`. */
  const middle = ({ x, y }: Point): Point => ({ x, y: y - BOY_BODY_CENTER_Y });
  const muzzle = ({ x, y }: Point): Point => ({ x, y: y - STATUE_MUZZLE_HEIGHT });
  /** Standing spots from which a bolt off the shield gets to the room's storm crystal. */
  function aimingSpots(key: MapKey, spots: readonly Point[], shut: readonly Rect[]): Point[] {
    const room = rooms[key];
    const crystal = room.objects.orbs.find((o) => o.needsBolt)!;
    const statue = room.objects.boltStatues.find((s) => s.aim === 'leader')!;
    const target = boxAtFeet(crystal.x, crystal.y, ORB_HIT_WIDTH, ORB_HIT_HEIGHT);
    const statues = room.objects.boltStatues.map((s) =>
      boxAtFeet(s.x, s.y, STATUE_HIT.width, STATUE_HIT.height),
    );
    const passes = (p: Point) => {
      const ground = { x: p.x, y: p.y + BOLT_HEIGHT };
      const spot = { x: ground.x - 1, y: ground.y - 2, width: 2, height: 2 };
      return isWalkable(room, ground.x, ground.y - 1) && !shut.some((r) => rectsOverlap(r, spot));
    };
    return spots.filter((feet) => {
      const me = middle(feet);
      if (!clearShot(muzzle(statue), me, BOLT_STEP_PX, passes)) return false;
      return (['up', 'down', 'left', 'right'] as const).some((facing) => {
        if (!blocksBolt(facing, aimAt(muzzle(statue), me), SHIELD_HALF_ANGLE)) return false;
        const dir = bounceDirection(facing, me, undefined, SHIELD_HALF_ANGLE);
        for (let d = 10; d < 20 * T; d += BOLT_STEP_PX) {
          const at = { x: me.x + dir.x * d, y: me.y + dir.y * d };
          if (rectsOverlap(boltHitbox(at, BOLT_HIT_SIZE), target)) return true;
          const box = boltHitbox(at, BOLT_HIT_SIZE);
          if (!passes(at) || statues.some((s) => rectsOverlap(s, box))) return false;
        }
        return false;
      });
    });
  }

  const ALL = keys.filter((k) => k.startsWith('tower-'));

  it('greets the boys past the door and has a way on and back in every room', () => {
    expect(ALL).toHaveLength(15);
    for (const key of ALL) {
      const room = rooms[key];
      const greeting = room.objects.triggers.find((t) => t.flag.endsWith('_arrive'))!;
      const start = spawnOf(key, MAPS[key].defaultSpawn);
      expect(greeting.dialogueId, key).toBeDefined();
      // Morty starts his speech at once, before he starts the fight.
      expect(rectsOverlap(greeting, { x: start.x, y: start.y, width: 1, height: 1 }), key).toBe(
        key === 'tower-roof',
      );
      const spots = walkFrom(room, start, [...pitsOf(key), ...fixtures(key)]);
      expect(reaches(spots, greeting), key).toBe(true);
    }
  });

  it('leads from the peak into the great hall, and up floor by floor', () => {
    const ways = ALL.flatMap((key) =>
      rooms[key].objects.doors.map((d) => `${key.slice(6)} ${d.targetMap.replace('tower-', '')}`),
    );
    expect(ways.sort()).toEqual(
      [
        'gate foggy-peak',
        'gate gallery',
        'gate puffs',
        'gallery gate',
        'puffs gate',
        'puffs terrace',
        'terrace puffs',
        'terrace cloudwalk',
        'terrace crossfire',
        'terrace pantry',
        'cloudwalk terrace',
        'crossfire terrace',
        'crossfire dark',
        'pantry terrace',
        'dark crossfire',
        'dark library',
        'dark knight',
        'library dark',
        'knight dark',
        'knight landing',
        'landing knight',
        'landing gate',
        'gate landing',
        'landing works',
        'works landing',
        'works attic',
        'attic works',
        'landing bedroom',
        'bedroom landing',
        'bedroom roof',
        'roof bedroom',
        'roof foggy-peak',
      ].sort(),
    );
  });

  it('keeps rooms 3 and 6 behind key doors whose keys lie before them', () => {
    for (const [key, target] of [
      ['tower-gate', 'tower-puffs'],
      ['tower-terrace', 'tower-crossfire'],
    ] as const) {
      const [lock] = rooms[key].objects.locks;
      expect(lock).toMatchObject({ look: 'chain_door_violet_e', opener: { kind: 'small_key' } });
      const shut = boxAtFeet(lock!.x, lock!.y, 16, 32);
      const start = spawnOf(key, MAPS[key].defaultSpawn);
      const door = doorTo(key, target);
      expect(reaches(dashFrom(key, start, [...fixtures(key), shut]), door), key).toBe(false);
      expect(reaches(dashFrom(key, start, fixtures(key)), door), key).toBe(true);
    }
    for (const key of ['tower-gallery', 'tower-cloudwalk'] as const) {
      expect(rooms[key].objects.chests.map((c) => c.contents.kind)).toEqual(['small_key']);
    }
  });

  it('fogs the back stairs up to room 10 until the Gloom Knight is beaten', () => {
    expect(rooms['tower-gate'].objects.fogWalls.map((w) => w.flag)).toEqual([
      'tower_knight_beaten',
    ]);
    const [fog] = rooms['tower-gate'].objects.fogWalls;
    const look = rooms['tower-gate'].objects.inspects.find(
      (i) => i.dialogueId === 'tower_fog_stairs',
    )!;
    expect(rectsOverlap(look, fog!)).toBe(true);
    expect(look.untilFlag).toBe('tower_knight_beaten');
    const door = doorTo('tower-gate', 'tower-landing');
    const start = spawnOf('tower-gate', 'entrance');
    const solid = fixtures('tower-gate');
    expect(reaches(dashFrom('tower-gate', start, [...solid, fog!]), door)).toBe(false);
    expect(reaches(dashFrom('tower-gate', start, solid), door)).toBe(true);
  });

  describe('the dark landing', () => {
    const { torches, torchGates, locks } = rooms['tower-dark'].objects;
    const start = spawnOf('tower-dark', 'south-door');
    const lock = boxAtFeet(locks[0]!.x, locks[0]!.y, 32, 32);

    it('opens the library once both torches are lit, and the knight with Small Key 3', () => {
      expect(torchGates).toHaveLength(1);
      expect([...torchGates[0]!.torches].sort()).toEqual(torches.map((t) => t.flag).sort());
      expect(torches).toHaveLength(2);
      expect(locks[0]).toMatchObject({
        look: 'chain_door_violet_n',
        opener: { kind: 'small_key' },
      });
      const first = dashFrom('tower-dark', start, [...torchGates, lock]);
      for (const torch of torches) {
        expect(reaches(first, grow(foot(torch), 4)), torch.name).toBe(true);
      }
      expect(reaches(first, doorTo('tower-dark', 'tower-library'))).toBe(false);
      expect(reaches(first, doorTo('tower-dark', 'tower-knight'))).toBe(false);
      const lit = dashFrom('tower-dark', start, [lock]);
      expect(reaches(lit, doorTo('tower-dark', 'tower-library'))).toBe(true);
      expect(reaches(lit, doorTo('tower-dark', 'tower-knight'))).toBe(false);
      expect(rooms['tower-library'].objects.chests.map((c) => c.contents.kind)).toEqual([
        'small_key',
      ]);
    });
  });

  describe('the library', () => {
    const room = rooms['tower-library'];
    const { torches, torchGates, cracked, blocks, chests } = room.objects;
    const start = spawnOf('tower-library', 'east-door');
    const torch = (name: string) => grow(foot(torches.find((t) => t.name === name)!), 4);
    const size = BLOCK_LOOKS.bookcase.tiles * T;
    const shelf: Rect = { x: blocks[0]!.x, y: blocks[0]!.y, width: size, height: size };
    const shut = [...torchGates, ...cracked];
    // What the game keeps a block out of besides walls.
    const stops = [...shut, ...torches.map((t) => foot(t))];

    it('keeps the key behind all four torches: two in plain sight, one behind a cracked wall', () => {
      expect(torches).toHaveLength(4);
      expect([...torchGates[0]!.torches].sort()).toEqual(torches.map((t) => t.flag).sort());
      const first = dashFrom('tower-library', start, [...shut, shelf]);
      const near = torches.filter((t) => reaches(first, torch(t.name)));
      expect(near.map((t) => t.name).sort()).toEqual(['corner', 'door']);
      const key = grow(foot(chests[0]!, 14, 10), 4);
      expect(reaches(first, key)).toBe(false);
      expect(reaches(dashFrom('tower-library', start, cracked), key)).toBe(true);
      expect(cracked[0]!.look).toBe('tower_wall');
      expect(reaches(dashFrom('tower-library', start, [...torchGates, shelf]), torch('wall'))).toBe(
        true,
      );
      expect(room.objects.liftables.some((l) => l.look === 'pot')).toBe(true);
    });

    it('makes Tanner pull the loose bookcase out, two tiles, to get at the torch behind it', () => {
      expect(blocks.map((b) => b.look)).toEqual(['bookcase']);
      expect(blocks[0]!.flag).toBeUndefined();
      // Stuck in its nook: it goes neither sideways nor further in.
      for (const way of ['left', 'right', 'up'] as const) {
        expect(canSlideTo(pushedTo(shelf, way, T), room, stops), way).toBe(false);
      }
      let at = shelf;
      const behind = () =>
        reaches(walkFrom(room, start, [...shut, ...fixtures('tower-library'), at]), {
          ...torch('bookcase'),
        });
      expect(behind()).toBe(false);
      for (const done of [false, true]) {
        const feet = { x: at.x + size / 2, y: at.y + size + BOY_BODY_HEIGHT };
        expect(canPull(at, feet, body, 'up', room, stops)).toBe(true);
        at = pulledTo(at, 'up', T);
        expect(behind()).toBe(done);
      }
    });
  });

  it("shuts the knight's hall both ways until he's beaten, and lights it again upstairs", () => {
    const { enemies, clearGates } = rooms['tower-knight'].objects;
    expect(enemies).toHaveLength(1);
    expect(enemies[0]).toMatchObject({
      enemyId: 'gloom_knight',
      untilFlag: 'tower_knight_beaten',
    });
    expect(clearGates.map((g) => g.flag)).toEqual(['tower_knight_beaten', 'tower_knight_beaten']);
    for (const target of ['tower-dark', 'tower-landing'] as const) {
      const door = doorTo('tower-knight', target);
      const start = spawnOf('tower-knight', 'south-door');
      expect(reaches(dashFrom('tower-knight', start, clearGates), door), target).toBe(false);
      expect(reaches(dashFrom('tower-knight', start, []), door), target).toBe(true);
    }
    const dark = ALL.filter((key) => rooms[key].dark);
    expect(dark).toEqual(['tower-dark', 'tower-library', 'tower-knight']);
  });

  it('makes the upper landing a safe room, its big door waiting for the Hat Key', () => {
    const { enemies, locks, liftables } = rooms['tower-landing'].objects;
    expect(enemies).toEqual([]);
    expect(liftables.length).toBeGreaterThanOrEqual(4);
    expect(locks).toHaveLength(1);
    expect(locks[0]).toMatchObject({
      look: 'chain_door_violet_big',
      opener: { kind: 'item', item: 'hat_key' },
      flag: ITEMS.hat_key.usedUpBy,
    });
    const start = spawnOf('tower-landing', 'south-door');
    const shut = boxAtFeet(locks[0]!.x, locks[0]!.y, 3 * T, 2 * T);
    const bedroom = doorTo('tower-landing', 'tower-bedroom');
    const spots = dashFrom('tower-landing', start, [shut]);
    expect(reaches(spots, bedroom)).toBe(false);
    expect(reaches(spots, doorTo('tower-landing', 'tower-works'))).toBe(true);
    expect(reaches(dashFrom('tower-landing', start, []), bedroom)).toBe(true);
  });

  describe('the storm works', () => {
    const room = rooms['tower-works'];
    const { blocks, boulders, switches, gates, orbs, crumbles, liftables } = room.objects;
    const start = spawnOf('tower-works', 'east-door');
    const solid = fixtures('tower-works');
    const gate = (what: string) => gates.find((g) => g.flag === `puzzle_tower_works_${what}`)!;
    const [plate, lever, attic] = [gate('plate'), gate('lever'), gate('crystal')];
    const boulder = foot(boulders[0]!, T, T);
    const block: Rect = { ...blocks[0]!, width: T, height: T };
    const middleBay = tile(8, 6, 4, 4);
    const nearBay = tile(1, 3, 3, 7);

    it('takes the block, the lever, the cloud and the crystal one after another', () => {
      const shut = [...solid, block, boulder];
      const first = dashFrom('tower-works', start, [...shut, plate, lever, attic]);
      expect(reaches(first, middleBay)).toBe(false);
      const second = dashFrom('tower-works', start, [...shut, lever, attic]);
      expect(reaches(second, middleBay)).toBe(true);
      expect(reaches(second, crumbles[0]!)).toBe(false);
      const third = dashFrom('tower-works', start, [...shut, attic]);
      expect(reaches(third, nearBay)).toBe(true);
      const door = doorTo('tower-works', 'tower-attic');
      expect(reaches(third, door)).toBe(false);
      expect(reaches(dashFrom('tower-works', start, shut), door)).toBe(true);
      const onFoot = walkFrom(room, start, [...shut, attic, ...pitsOf('tower-works')]);
      expect(reaches(onFoot, nearBay)).toBe(false);
      expect(crumbles.every((c) => c.look === 'cloud')).toBe(true);
      // And home again from the attic, over the cloud.
      const back = dashFrom('tower-works', spawnOf('tower-works', 'west-door'), shut);
      expect(reaches(back, doorTo('tower-works', 'tower-landing'))).toBe(true);
    });

    it('keeps the block off its plate until the boulder is blasted, with a pot for bombs', () => {
      const [spot] = switches;
      expect(blocks[0]!.flag).toBe(spot!.flag);
      const once = pushedTo(block, 'left', T);
      expect(canSlideTo(once, room, [...solid, boulder])).toBe(false);
      expect(canSlideTo(once, room, solid)).toBe(true);
      const twice = pushedTo(once, 'left', T);
      expect(canSlideTo(twice, room, [...solid, ...room.objects.gaps])).toBe(true);
      expect({ x: twice.x, y: twice.y }).toEqual({ x: spot!.x, y: spot!.y });
      const before = walkFrom(room, start, [...solid, plate, block, boulder, ...room.objects.gaps]);
      const pots = liftables.filter((l) => reaches(before, grow(foot(l), 4)));
      expect(pots.length).toBeGreaterThanOrEqual(2);
      // A bomb goes in next to the boulder, and Tanner gets behind the block.
      expect(reaches(before, grow(boulder, 4))).toBe(true);
      expect(reaches(before, tile(17, 9))).toBe(true);
    });

    it('never shuts the boys in, wherever Tanner shoves the block', () => {
      const facings = ['up', 'down', 'left', 'right'] as const;
      const stops = [...solid, ...room.objects.gaps, plate];
      const keyOf = (b: Rect) => `${b.x / T},${b.y / T}`;
      const seen = new Map([[keyOf(block), block]]);
      const solvable = new Map<string, string[]>();
      for (const at of seen.values()) {
        const spots = walkFrom(room, start, [...stops, at]);
        // Whoever moved it can still get back to the door.
        expect(reaches(spots, doorTo('tower-works', 'tower-landing')), keyOf(at)).toBe(true);
        for (const way of facings) {
          const to = pushedTo(at, way, T);
          const from = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[way];
          const standing = { ...at, x: at.x + from[0]! * T, y: at.y + from[1]! * T };
          if (
            !reaches(spots, {
              ...standing,
              x: standing.x + 7,
              y: standing.y + 7,
              width: 2,
              height: 2,
            })
          )
            continue;
          if (!canSlideTo(to, room, stops)) continue;
          solvable.set(keyOf(to), [...(solvable.get(keyOf(to)) ?? []), keyOf(at)]);
          if (!seen.has(keyOf(to))) seen.set(keyOf(to), to);
        }
      }
      expect(seen.has(`${switches[0]!.x / T},${switches[0]!.y / T}`)).toBe(true);
      // Stuck or not, it's back in its lane when the room loads: the start is the way in.
      const woken = resolveStart(room.key, { x: 9 * T, y: 8 * T }, () => room, room.key);
      expect(isWalkable(room, woken.x, woken.y)).toBe(true);
    });

    it('takes the boomerang for the lever, which no sword reaches', () => {
      const orb = orbs.find((o) => o.look === 'lever')!;
      expect(orb.flag).toBe(lever.flag);
      const spots = dashFrom('tower-works', start, [...solid, lever, attic]);
      const target = boxAtFeet(orb.x, orb.y, ORB_HIT_WIDTH, ORB_HIT_HEIGHT);
      for (const { x, y } of spots) {
        expect(rectsOverlap(grow(boxOf({ x, y }), SWORD_REACH), target), `${x},${y}`).toBe(false);
      }
      const thrown = spots.filter(
        ({ x, y }) =>
          y > orb.y &&
          Array.from({ length: BOOMERANG_RANGE / 4 }, (_, i) => i * 4).some((d) =>
            rectsOverlap(
              flightHitbox({ x, y: y - BOOMERANG_HEIGHT - d }, BOOMERANG_HIT_SIZE),
              target,
            ),
          ),
      );
      expect(thrown.length).toBeGreaterThan(5);
    });

    it('lights the crystal only from below it, over on the near side of the cloud', () => {
      const crystal = orbs.find((o) => o.needsBolt)!;
      expect(crystal.flag).toBe(attic.flag);
      const spots = dashFrom('tower-works', start, [...solid, attic]);
      const aims = aimingSpots('tower-works', spots, [attic]);
      expect(aims.length).toBeGreaterThan(20);
      for (const { x } of aims) expect(x).toBeLessThan(4 * T);
    });
  });

  it('guards the Hat Key in the attic with a last fight', () => {
    const { enemies, fogWalls, chests } = rooms['tower-attic'].objects;
    expect(enemies.map((e) => e.enemyId).sort()).toEqual([
      'fog_wisp',
      'gloom_slime',
      'storm_puff',
      'storm_puff',
    ]);
    expect(fogWalls).toHaveLength(1);
    expect(fogWalls[0]).toMatchObject({ clear: true, flag: 'gate_tower_attic_clear' });
    expect(chests[0]!.contents).toMatchObject({ kind: 'item', item: 'hat_key' });
    const start = spawnOf('tower-attic', 'east-door');
    const box = grow(foot(chests[0]!, 28, 10), 4);
    expect(reaches(dashFrom('tower-attic', start, fogWalls), box)).toBe(false);
    expect(reaches(dashFrom('tower-attic', start, fixtures('tower-attic')), box)).toBe(true);
  });

  it("leaves Morty's room quiet, with everything in it and the roof stairs within reach", () => {
    const { enemies, inspects, fogWalls, liftables } = rooms['tower-bedroom'].objects;
    expect(enemies).toEqual([]);
    expect(liftables.length).toBeGreaterThanOrEqual(4);
    expect(fogWalls).toEqual([]);
    const spots = walkFrom(rooms['tower-bedroom'], spawnOf('tower-bedroom', 'south-door'), []);
    expect(reaches(spots, doorTo('tower-bedroom', 'tower-roof'))).toBe(true);
    expect(inspects.map((i) => i.dialogueId).sort()).toEqual([
      'tower_bed',
      'tower_curtains',
      'tower_poster',
      'tower_table',
    ]);
    for (const thing of inspects) {
      expect(reaches(spots, grow(thing, 6)), thing.dialogueId).toBe(true);
    }
    for (const key of ['tower-works', 'tower-attic'] as const) {
      const near = walkFrom(rooms[key], spawnOf(key, 'east-door'), fixtures(key));
      const [thing] = rooms[key].objects.inspects;
      expect(reaches(near, grow(thing!, 6)), key).toBe(true);
    }
  });

  it('shuts the boys in with Morty on the roof, and then sends them down on his cloud', () => {
    const { enemies, fogWalls, doors, spawns } = rooms['tower-roof'].objects;
    expect(enemies).toMatchObject([{ enemyId: 'morty_muks', untilFlag: 'd3_cleared' }]);
    expect(fogWalls).toHaveLength(2);
    for (const wall of fogWalls) expect(wall).toMatchObject({ flag: 'd3_cleared', clear: true });
    const start = spawns.find((s) => s.name === 'south-door')!;
    const shut = dashFrom('tower-roof', start, fogWalls);
    const open = dashFrom('tower-roof', start, []);
    expect(doors).toHaveLength(2);
    for (const door of doors) {
      expect(reaches(shut, door), door.name).toBe(false);
      expect(reaches(open, door), door.name).toBe(true);
    }
  });

  it('has Morty hand over the last stone, and then Grandpa and Pip know', () => {
    expect(DIALOGUES.morty_defeated).toMatchObject({
      setsFlag: 'd3_cleared',
      givesItem: 'glow_stone_3',
    });
    const all = (flag: string) => flag !== 'lamp_lit' && flag !== 'game_complete';
    expect(resolveDialogue('grandpa', DIALOGUE_VARIANTS, all)).toBe('grandpa_after_d3');
    expect(resolveDialogue('pip', DIALOGUE_VARIANTS, all)).toBe('pip_all_stones');
  });

  describe('the bolt gallery', () => {
    const { boltStatues, gates, chests, orbs, triggers } = rooms['tower-gallery'].objects;
    const start = spawnOf('tower-gallery', 'east-door');
    const lane = boltStatues.find((s) => s.aim !== 'leader')!;
    const pegs = gates.find((g) => g.flag === lane.flag)!;
    const alcove = gates.find((g) => g.flag === orbs[0]!.flag)!;
    const solid = fixtures('tower-gallery');
    const west = tile(1, 3, 7, 7);

    it('shows the shield hint with its first statue', () => {
      expect(triggers[0]!.hints).toEqual(['shield']);
      expect(lane.aim).toBe('right');
    });

    it('is shut off by pegs until that statue gets its own bolt back', () => {
      expect(reaches(dashFrom('tower-gallery', start, [...solid, pegs, alcove]), west)).toBe(false);
      const spots = walkFrom(rooms['tower-gallery'], start, [
        ...solid,
        pegs,
        ...pitsOf('tower-gallery'),
      ]);
      // Somewhere in its lane, facing it.
      const laneY = lane.y - STATUE_MUZZLE_HEIGHT;
      expect(spots.some((p) => p.x > lane.x && Math.abs(middle(p).y - laneY) < 4)).toBe(true);
    });

    it('opens the key alcove only from a spot level with the storm crystal', () => {
      const shut = [...solid, alcove];
      const box = grow(foot(chests[0]!, 14, 10), 4);
      const all = dashFrom('tower-gallery', start, shut);
      expect(reaches(all, box)).toBe(false);
      expect(reaches(dashFrom('tower-gallery', start, solid), box)).toBe(true);
      const spots = aimingSpots('tower-gallery', all, [alcove]);
      expect(spots.length).toBeGreaterThan(20);
      for (const { y } of spots) expect(Math.abs(y - orbs[0]!.y)).toBeLessThan(1.5 * T);
    });
  });

  it('keeps the storm puffs over the hole, and the stairs shut until they are beaten', () => {
    const { enemies, gaps, clearGates } = rooms['tower-puffs'].objects;
    expect(enemies.map((e) => e.enemyId).sort()).toEqual([
      'gloom_slime',
      'storm_puff',
      'storm_puff',
    ]);
    for (const puff of enemies.filter((e) => e.enemyId === 'storm_puff')) {
      expect(gaps.some((g) => rectsOverlap(g, { x: puff.x, y: puff.y, width: 1, height: 1 }))).toBe(
        true,
      );
    }
    const start = spawnOf('tower-puffs', 'west-door');
    const door = doorTo('tower-puffs', 'tower-terrace');
    expect(reaches(dashFrom('tower-puffs', start, clearGates), door)).toBe(false);
    expect(reaches(dashFrom('tower-puffs', start, []), door)).toBe(true);
  });

  it('puts the pantry and its piece of heart behind a cracked wall, and coins over the cloud', () => {
    const { cracked, chests, crumbles } = rooms['tower-terrace'].objects;
    const start = spawnOf('tower-terrace', 'south-door');
    const door = doorTo('tower-terrace', 'tower-pantry');
    expect(cracked[0]!.look).toBe('tower_wall');
    const solid = fixtures('tower-terrace');
    expect(reaches(dashFrom('tower-terrace', start, [...solid, ...cracked]), door)).toBe(false);
    expect(reaches(dashFrom('tower-terrace', start, solid), door)).toBe(true);
    const box = grow(foot(chests[0]!, 14, 10), 4);
    expect(crumbles.every((c) => c.look === 'cloud')).toBe(true);
    const onFoot = walkFrom(rooms['tower-terrace'], start, [...solid, ...pitsOf('tower-terrace')]);
    expect(reaches(onFoot, box)).toBe(false);
    expect(reaches(dashFrom('tower-terrace', start, solid), box)).toBe(true);
    const [heart] = rooms['tower-pantry'].objects.pickups;
    expect(heart).toMatchObject({
      pickupId: 'heart-piece',
      flag: 'heart_piece_tower_pantry_shelf',
    });
    const inside = walkFrom(rooms['tower-pantry'], spawnOf('tower-pantry', 'south-door'), []);
    expect(inside.some((p) => Math.hypot(p.x - heart!.x, p.y - heart!.y) < 8)).toBe(true);
  });

  describe('the cloud walk', () => {
    const room = rooms['tower-cloudwalk'];
    const start = spawnOf('tower-cloudwalk', 'east-door');
    const solid = fixtures('tower-cloudwalk');
    const [pegs] = room.objects.gates;
    const [orb] = room.objects.orbs;
    const box = grow(foot(room.objects.chests[0]!, 14, 10), 4);

    it('is crossed only by dashing from stone to stone, and back', () => {
      const onFoot = walkFrom(room, start, [...solid, ...pitsOf('tower-cloudwalk')]);
      expect(Math.min(...onFoot.map((p) => p.x))).toBeGreaterThan(13 * T);
      const landing = tile(1, 6, 4, 4);
      const there = dashFrom('tower-cloudwalk', start, [...solid, pegs!]);
      expect(reaches(there, landing)).toBe(true);
      const back = dashFrom('tower-cloudwalk', { x: 2.5 * T, y: 8 * T }, [...solid, pegs!]);
      expect(reaches(back, doorTo('tower-cloudwalk', 'tower-terrace'))).toBe(true);
    });

    it('keeps Small Key 2 behind the pegs until the orb is lit', () => {
      expect(reaches(dashFrom('tower-cloudwalk', start, [...solid, pegs!]), box)).toBe(false);
      expect(reaches(dashFrom('tower-cloudwalk', start, solid), box)).toBe(true);
      expect(orb).toMatchObject({ flag: pegs!.flag });
      expect(orb!.needsBolt).toBeUndefined();
    });

    it('takes the boomerang for the orb, which no sword reaches', () => {
      const spots = dashFrom('tower-cloudwalk', start, [...solid, pegs!]);
      const target = boxAtFeet(orb!.x, orb!.y, ORB_HIT_WIDTH, ORB_HIT_HEIGHT);
      for (const { x, y } of spots) {
        expect(rectsOverlap(grow(boxOf({ x, y }), SWORD_REACH), target), `${x},${y}`).toBe(false);
      }
      const thrown = spots.filter(({ x, y }) =>
        [-1, 1].some((dx) =>
          Array.from({ length: BOOMERANG_RANGE / 4 }, (_, i) => i * 4).some((d) =>
            rectsOverlap(
              flightHitbox({ x: x + dx * d, y: y - BOOMERANG_HEIGHT }, BOOMERANG_HIT_SIZE),
              target,
            ),
          ),
        ),
      );
      expect(thrown.length).toBeGreaterThan(5);
    });
  });

  describe('crossfire', () => {
    const room = rooms['tower-crossfire'];
    const start = spawnOf('tower-crossfire', 'west-door');
    const solid = fixtures('tower-crossfire');
    const { gates, gaps, orbs, triggers } = room.objects;
    const [pegs] = gates;
    const block: Rect = { ...room.objects.blocks[0]!, width: T, height: T };
    const over = triggers.find((t) => t.flag === 'trigger_tower_crossfire_over')!;
    const ledge = tile(10, 7, 9, 3);

    it('stops Oliver at the block, and Tanner at the gap', () => {
      const oliver = dashFrom('tower-crossfire', start, [...solid, block]);
      expect(reaches(oliver, ledge)).toBe(false);
      expect(reaches(oliver, over)).toBe(false);
      const tanner = walkFrom(room, start, [...solid, ...gaps]);
      expect(reaches(tanner, ledge)).toBe(true);
      expect(reaches(tanner, over)).toBe(false);
    });

    it('lets Oliver over the gap only while the pegs are down', () => {
      const from = { x: 14 * T, y: 8 * T };
      expect(reaches(dashFrom('tower-crossfire', from, [...solid, pegs!]), over)).toBe(false);
      expect(reaches(dashFrom('tower-crossfire', from, solid), over)).toBe(true);
      // And back down again, from the stairs.
      const back = dashFrom('tower-crossfire', { x: 16 * T, y: 4 * T - 4 }, solid);
      expect(reaches(back, ledge)).toBe(true);
    });

    it('lights the crystal from beside the gap, with time to run and dash', () => {
      const [crystal] = orbs;
      expect(crystal).toMatchObject({ flag: pegs!.flag, needsBolt: true });
      expect(pegs!.staysOpenFlag).toBe(over.flag);
      const spots = walkFrom(room, { x: 14 * T, y: 8 * T }, [...solid, ...gaps]);
      const aims = aimingSpots('tower-crossfire', spots, gates).filter((p) => p.x > 12 * T);
      expect(aims.length).toBeGreaterThan(10);
      // Up to the gap's edge at a walk, and the dash; three times over for small hands.
      const far = Math.max(...aims.map((p) => p.y - (7 * T + BOY_BODY_HEIGHT)));
      const fastest = (far / OLIVER_SPEED) * 1000 + DASH_MS;
      expect(crystal!.timerMs!).toBeGreaterThanOrEqual(3 * fastest);
    });

    it('hides Tanner from the far statue while the block is ahead of him in the neck', () => {
      const far = room.objects.boltStatues.find((s) => s.aim === 'leader')!;
      const feet = { x: block.x - 6, y: block.y + T - 4 };
      const passes = (p: Point) =>
        !rectsOverlap(block, { x: p.x - 1, y: p.y + BOLT_HEIGHT - 2, width: 2, height: 2 });
      expect(clearShot(muzzle(far), middle(feet), BOLT_STEP_PX, passes)).toBe(false);
    });

    it('never shuts the boys in, wherever Tanner shoves the block', () => {
      const facings = ['up', 'down', 'left', 'right'] as const;
      const step = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
      const tileKey = (r: Pick<Rect, 'x' | 'y'>) => `${r.x / T},${r.y / T}`;
      type State = { at: Rect; block?: Rect };
      const key = (s: State) => `${tileKey(s.at)} ${s.block ? tileKey(s.block) : 'sunk'}`;
      const stops = [...solid, ...gaps, pegs!];
      const open = (r: Rect, b?: Rect) =>
        isWalkable(room, r.x + 8, r.y + 8) &&
        ![...stops, ...(b ? [b] : [])].some((o) => rectsOverlap(o, r));
      const next = ({ at, block: b }: State): State[] =>
        facings.flatMap((f): State[] => {
          const ahead = pushedTo(at, f, T);
          if (open(ahead, b)) return [{ at: ahead, block: b }];
          if (!b || tileKey(b) !== tileKey(ahead)) return [];
          const moves: State[] = [];
          const target = pushedTo(b, f, T);
          if (fallsInto(target, gaps, T)) moves.push({ at });
          else if (canSlideTo(target, room, stops)) moves.push({ at, block: target });
          const [dx, dy] = step[f];
          const feet = { x: at.x + 8, y: at.y + 11 };
          if (canPull(b, feet, body, f, room, stops))
            moves.push({ at: { ...at, x: at.x - dx * T, y: at.y - dy * T }, block: at });
          return moves;
        });
      const homeTile = tile(1, 6);
      const farTile = tile(14, 8);
      // From the west door, and from the stairs side with the block back in the neck.
      const states = new Map<string, State>();
      for (const at of [homeTile, farTile]) states.set(key({ at, block }), { at, block });
      const before = new Map<string, string[]>();
      for (const state of states.values()) {
        for (const n of next(state)) {
          before.set(key(n), [...(before.get(key(n)) ?? []), key(state)]);
          if (!states.has(key(n))) states.set(key(n), n);
        }
      }
      for (const goal of [homeTile, farTile]) {
        const safe = new Set(
          [...states].filter(([, s]) => tileKey(s.at) === tileKey(goal)).map(([k]) => k),
        );
        for (const k of safe) for (const b of before.get(k) ?? []) safe.add(b);
        expect([...states.keys()].filter((k) => !safe.has(k))).toEqual([]);
      }
      expect(states.size).toBeGreaterThan(200);
    });

    it('starts the boys at the west door after a reload, as the block goes back', () => {
      const at = { x: 14 * T, y: 8 * T };
      const woken = resolveStart(room.key, at, () => room, room.key);
      expect({ x: woken.x, y: woken.y }).toEqual({ x: start.x, y: start.y });
    });
  });
});

describe.each(['test-boss-4', 'tower-roof'] as const)('the hall for Morty, %s', (key) => {
  const room = rooms[key];
  const { enemies, relightTorches, pickups } = room.objects;
  const home = enemies.find((e) => e.enemyId === 'morty_muks')!;
  const at = (s: Point): Point => ({ x: home.x + s.x, y: home.y + s.y });

  it('has open floor under every place Morty, his copies and his slimes may be', () => {
    for (const spot of [...MORTY.spots, ...MORTY.ring.places, ...MORTY.gloom.slimeSpots]) {
      const { x, y } = at(spot);
      expect(isWalkable(room, x, y), `${x},${y}`).toBe(true);
      for (const t of relightTorches) expect(Math.hypot(t.x - x, t.y - y)).toBeGreaterThan(16);
    }
  });

  it('goes dark with its four torches, and keeps a heart by each side wall', () => {
    expect(room.gloom).toBe(true);
    expect(relightTorches).toHaveLength(4);
    const hearts = pickups.filter((p) => p.pickupId === 'heart');
    expect(hearts).toHaveLength(2);
    for (const heart of hearts) expect(heart.respawnMs).toBeGreaterThan(0);
  });
});

describe('used-up keys', () => {
  // Test rooms can't be reached in the game, so a second lock there doesn't count.
  const locks = keys.filter((k) => !k.startsWith('test-')).flatMap((k) => rooms[k].objects.locks);
  // The Glow Stones go into the lighthouse lamp, not a lock.
  const usedUp = Object.values(ITEMS as Record<string, ItemDef>).filter(
    (i) => i.usedUpBy && i.usedUpBy !== 'lamp_lit',
  );

  it.each(usedUp.map((i) => [i.id, i] as const))(
    '%s is used up by the flag of the one lock it opens',
    (id, item) => {
      const opens = locks.filter((l) => l.opener.kind === 'item' && l.opener.item === id);
      expect(opens.map((l) => l.flag)).toEqual([item.usedUpBy]);
    },
  );
});

describe('the Harvest Festival', () => {
  const festival = rooms['pinebrook-festival'];
  const { npcs, inspects, doors, enemies, spawns, glows } = festival.objects;
  const arrive = spawns.find((s) => s.name === 'arrive')!;
  const people = npcs.map((n) => boxAtFeet(n.x, n.y, NPC_BODY_WIDTH, NPC_BODY_HEIGHT));
  const ground = walkFrom(festival, arrive, people);

  it('is the only map lit as a festival night, with no enemies and no way to wander off', () => {
    expect(keys.filter((k) => rooms[k].evening)).toEqual(['pinebrook-festival']);
    expect(enemies).toEqual([]);
    expect(doors).toEqual([]);
    expect(glows.length).toBeGreaterThan(50);
    const edge = TILE_SIZE / 2;
    for (const { x, y } of ground) {
      expect(x).toBeGreaterThan(edge);
      expect(x).toBeLessThan(festival.widthPx - edge);
      expect(y).toBeGreaterThan(edge);
      expect(y).toBeLessThan(festival.heightPx - edge);
    }
  });

  it('has everybody there, each with something to say and within reach', () => {
    expect(npcs.map((n) => n.character).sort()).toEqual([
      'baker',
      'chicken',
      'chicken-brown',
      'farmer',
      'grandpa-bramble',
      'morty-festival',
      'pip',
      'shopkeeper',
    ]);
    for (const npc of npcs) {
      expect(npc.dialogueId).toMatch(/^festival_/);
      const near = ground.some((p) => Math.hypot(p.x - npc.x, p.y - npc.y) < TILE_SIZE * 1.25);
      expect(near, npc.character).toBe(true);
    }
  });

  it('lets the boys up to everything there is to look at', () => {
    for (const { dialogueId, ...box } of inspects) {
      const near = ground.some((p) =>
        rectsOverlap(boxAtFeet(p.x, p.y, TILE_SIZE, TILE_SIZE + BOY_BODY_HEIGHT), {
          x: box.x - TILE_SIZE / 4,
          y: box.y,
          width: box.width + TILE_SIZE / 2,
          height: box.height + TILE_SIZE / 2,
        }),
      );
      expect(near, dialogueId).toBe(true);
    }
  });

  it('puts Morty at the far edge, and has a mark for everyone in his show', () => {
    const morty = npcs.find((n) => n.character === 'morty-festival')!;
    expect(Math.max(...npcs.map((n) => n.x))).toBe(morty.x);
    const def: CutsceneDef = CUTSCENES.fireworks;
    const marks = [def.camera, ...def.actors.map((a) => a.at)];
    for (const mark of marks) expect(spawns.map((s) => s.name)).toContain(mark);
  });
});
