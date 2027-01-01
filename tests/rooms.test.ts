import { describe, expect, it } from 'vitest';
import {
  doorAt,
  triggerAt,
  parseRoom,
  parseRoomObjects,
  usesSmallKeys,
  resolveStart,
  spotBehind,
  spotShows,
  clearSpotAhead,
  type Room,
  type TiledMap,
  type TiledObject,
  type TiledProperty,
} from '../src/systems/rooms';
import type { MapKey } from '../src/data/maps';
import { CRYSTAL_LOOKS } from '../src/data/crystals';

const str = (name: string, value: string) => ({ name, type: 'string', value });

/** A 4x3 map of 16px tiles with the top row solid. */
function makeMap(objects: TiledObject[]): TiledMap {
  const empty = Array<number>(12).fill(0);
  const layer = (name: string, data = empty) => ({ name, type: 'tilelayer', data });
  return {
    width: 4,
    height: 3,
    tilewidth: 16,
    tileheight: 16,
    layers: [
      layer('Ground'),
      layer('Decor'),
      layer('Collision', [5, 5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0]),
      { name: 'Objects', type: 'objectgroup', objects },
      layer('Above'),
    ],
  };
}

const int = (name: string, value: number) => ({ name, type: 'int', value });

const chest = (id: number, properties: TiledProperty[]): TiledObject => ({
  id,
  name: 'chest',
  type: 'chest',
  x: 32,
  y: 48,
  point: true,
  properties,
});

const spawn = (id: number, name: string, x: number, y: number, facing?: string): TiledObject => ({
  id,
  name,
  type: 'spawn',
  x,
  y,
  point: true,
  properties: facing ? [str('facing', facing)] : [],
});

describe('parseRoomObjects', () => {
  it('reads every kind of object', () => {
    const map = makeMap([
      spawn(1, 'start', 24, 40, 'up'),
      {
        id: 2,
        name: 'exit',
        type: 'door',
        x: 56,
        y: 16,
        width: 8,
        height: 32,
        properties: [str('target_map', 'test-room-east'), str('target_spawn', 'west-edge')],
      },
      {
        id: 3,
        name: 'grandpa',
        type: 'npc',
        x: 10,
        y: 30,
        point: true,
        properties: [
          str('character', 'grandpa-bramble'),
          str('dialogue_id', 'grandpa_intro'),
          str('facing', 'left'),
        ],
      },
      {
        id: 4,
        name: '',
        class: 'enemy',
        x: 1,
        y: 2,
        point: true,
        properties: [str('enemy_id', 'slime')],
      },
      {
        id: 5,
        name: '',
        type: 'pickup',
        x: 3,
        y: 4,
        point: true,
        properties: [str('pickup_id', 'sword-and-shield')],
      },
    ]);
    expect(parseRoomObjects(map, 'm')).toEqual({
      spawns: [{ name: 'start', x: 24, y: 40, facing: 'up' }],
      doors: [
        {
          name: 'exit',
          x: 56,
          y: 16,
          width: 8,
          height: 32,
          targetMap: 'test-room-east',
          targetSpawn: 'west-edge',
        },
      ],
      npcs: [
        { character: 'grandpa-bramble', dialogueId: 'grandpa_intro', facing: 'left', x: 10, y: 30 },
      ],
      enemies: [{ enemyId: 'slime', x: 1, y: 2 }],
      pickups: [{ pickupId: 'sword-and-shield', x: 3, y: 4 }],
      chests: [],
      gaps: [],
      blocks: [],
      switches: [],
      orbs: [],
      boltStatues: [],
      gates: [],
      torches: [],
      relightTorches: [],
      gusts: [],
      torchGates: [],
      glows: [],
      crystals: [],
      liftables: [],
      vines: [],
      cracked: [],
      crumbles: [],
      carts: [],
      rails: [],
      railPoints: [],
      levers: [],
      boulders: [],
      logs: [],
      flyovers: [],
      tentacleHoles: [],
      triggers: [],
      inspects: [],
      clearGates: [],
      fogWalls: [],
      critters: [],
      chickens: [],
      fireflies: [],
      locks: [],
      pedestals: [],
    });
  });

  it('only takes a piece of heart with a heart_piece flag', () => {
    const piece = (...flag: string[]) => {
      const properties = [str('pickup_id', 'heart-piece'), ...flag.map((f) => str('flag', f))];
      const spot = { id: 1, name: '', type: 'pickup', x: 16, y: 32, point: true, properties };
      return parseRoomObjects(makeMap([spot]), 'm').pickups;
    };
    expect(piece('heart_piece_test_heart_1')).toMatchObject([
      { pickupId: 'heart-piece', flag: 'heart_piece_test_heart_1' },
    ]);
    expect(() => piece()).toThrow('heart_piece_');
    expect(() => piece('heart_container_d1')).toThrow('heart_piece_');
  });

  it('reads critters: a crab has a strip of sand, a gull a perch', () => {
    const critter = (kind: string, shape: Partial<TiledObject>) => {
      const spot = { id: 1, name: '', type: 'critter', x: 16, y: 32, ...shape };
      return parseRoomObjects(makeMap([{ ...spot, properties: [str('kind', kind)] }]), 'm')
        .critters;
    };
    const strip = { width: 48, height: 8 };
    expect(critter('crab', strip)).toEqual([{ kind: 'crab', area: { x: 16, y: 32, ...strip } }]);
    expect(critter('gull', { point: true })).toEqual([{ kind: 'gull', x: 16, y: 32 }]);
    expect(() => critter('crab', { point: true })).toThrow('rectangle');
    expect(() => critter('gull', strip)).toThrow('point');
    expect(() => critter('walrus', strip)).toThrow('unknown kind');
  });

  it('reads fireflies: a fast one roams a rectangle, rock and high ones are points', () => {
    const fly = (id: number, kind: string, flag: string, shape: Partial<TiledObject>) => ({
      id,
      name: 'fly',
      type: 'firefly',
      x: 16,
      y: 32,
      ...shape,
      properties: [str('kind', kind), str('flag', flag)],
    });
    const objects = parseRoomObjects(
      makeMap([
        fly(1, 'fast', 'firefly_meadow_fast_1', { width: 32, height: 16 }),
        fly(2, 'rock', 'firefly_meadow_rock_1', { point: true }),
        fly(3, 'high', 'firefly_meadow_high', { point: true }),
      ]),
      'm',
    );
    expect(objects.fireflies).toEqual([
      {
        kind: 'fast',
        flag: 'firefly_meadow_fast_1',
        x: 32,
        y: 40,
        area: { x: 16, y: 32, width: 32, height: 16 },
      },
      { kind: 'rock', flag: 'firefly_meadow_rock_1', x: 16, y: 32 },
      { kind: 'high', flag: 'firefly_meadow_high', x: 16, y: 32 },
    ]);
    const bad = (kind: string, flag: string, shape: Partial<TiledObject>) =>
      parseRoomObjects(makeMap([fly(1, kind, flag, shape)]), 'm');
    expect(() => bad('fast', 'firefly_meadow_fast_1', { point: true })).toThrow('rectangle');
    expect(() => bad('high', 'firefly_meadow_high', { width: 16, height: 16 })).toThrow('point');
    expect(() => bad('rock', 'd1_cleared', { point: true })).toThrow('unknown flag');
    expect(() => bad('glowing', 'firefly_meadow_high', { point: true })).toThrow('unknown kind');
  });

  it('reads Quest 1 objects: chicken pens, locks, pedestals, clear gates and needs_flag', () => {
    const bool = (name: string, value: boolean) => ({ name, type: 'bool', value });
    const rect = { width: 32, height: 16 };
    const objects = parseRoomObjects(
      makeMap([
        { id: 1, name: 'pen', type: 'chicken', x: 0, y: 16, ...rect },
        {
          id: 2,
          name: 'door',
          type: 'lock',
          x: 24,
          y: 40,
          point: true,
          properties: [
            str('look', 'shrine'),
            str('flag', 'shrine_unlocked'),
            str('item_id', 'shrine_key'),
            str('dialogue_id', 'shrine_locked'),
            str('opened_dialogue_id', 'shrine_opened'),
          ],
        },
        {
          id: 3,
          name: 'gear',
          type: 'pedestal',
          x: 8,
          y: 40,
          point: true,
          properties: [str('pickup_id', 'sword-and-shield')],
        },
        {
          id: 4,
          name: 'out',
          type: 'gate',
          x: 16,
          y: 32,
          ...rect,
          properties: [str('flag', 'gate_heros_shrine_slimes'), bool('clear', true)],
        },
        {
          id: 5,
          name: '',
          type: 'enemy',
          x: 40,
          y: 40,
          point: true,
          properties: [str('enemy_id', 'slime'), str('needs_flag', 'has_sword')],
        },
      ]),
      'm',
    );
    expect(objects.chickens).toEqual([{ x: 0, y: 16, ...rect }]);
    expect(objects.locks).toEqual([
      {
        look: 'shrine',
        flag: 'shrine_unlocked',
        opener: { kind: 'item', item: 'shrine_key' },
        dialogueId: 'shrine_locked',
        openedDialogueId: 'shrine_opened',
        x: 24,
        y: 40,
      },
    ]);
    expect(objects.pedestals).toEqual([{ pickupId: 'sword-and-shield', x: 8, y: 40 }]);
    expect(objects.clearGates).toEqual([
      { x: 16, y: 32, ...rect, flag: 'gate_heros_shrine_slimes', look: 'bars' },
    ]);
    expect(objects.gates).toEqual([]);
    expect(objects.enemies[0]?.needsFlag).toBe('has_sword');
  });

  it('gives a clear gate its look, but never pegs', () => {
    const gate = (look: string) =>
      makeMap([
        {
          id: 1,
          name: 'out',
          type: 'gate',
          x: 0,
          y: 0,
          width: 32,
          height: 16,
          properties: [
            str('flag', 'gate_heros_shrine_slimes'),
            { name: 'clear', type: 'bool', value: true },
            str('look', look),
          ],
        },
      ]);
    expect(parseRoomObjects(gate('portcullis'), 'm').clearGates[0]?.look).toBe('portcullis');
    expect(() => parseRoomObjects(gate('pegs_mine'), 'm')).toThrow('cannot be pegs');
  });

  it('faces down when a spawn has no facing', () => {
    expect(parseRoomObjects(makeMap([spawn(1, 'a', 0, 0)]), 'm').spawns[0]?.facing).toBe('down');
  });

  it('rejects unknown values, naming the map and object', () => {
    const bad = (properties: { name: string; type: string; value: string }[], type = 'npc') =>
      makeMap([{ id: 7, name: 'oops', type, x: 0, y: 0, point: true, properties }]);
    expect(() => parseRoomObjects(bad([str('character', 'nobody')]), 'm')).toThrow(
      'm object 7 "oops": unknown character "nobody"',
    );
    expect(() => parseRoomObjects(bad([str('enemy_id', 'dragon')], 'enemy'), 'm')).toThrow(
      /enemy_id/,
    );
    expect(() => parseRoomObjects(bad([str('pickup_id', 'laser')], 'pickup'), 'm')).toThrow(
      /pickup_id/,
    );
    expect(() => parseRoomObjects(bad([str('facing', 'sideways')], 'spawn'), 'm')).toThrow(
      /facing/,
    );
    expect(() => parseRoomObjects(bad([], 'barrel'), 'm')).toThrow(/unknown object type/);
  });

  it('rejects a door without a known target map, or drawn as a point', () => {
    const door = (props: { name: string; type: string; value: string }[], point = false) =>
      makeMap([
        {
          id: 1,
          name: 'd',
          type: 'door',
          x: 0,
          y: 0,
          width: 8,
          height: 8,
          point,
          properties: props,
        },
      ]);
    expect(() => parseRoomObjects(door([str('target_spawn', 'a')]), 'm')).toThrow(/target_map/);
    expect(() =>
      parseRoomObjects(door([str('target_map', 'moon'), str('target_spawn', 'a')]), 'm'),
    ).toThrow(/unknown target_map/);
    expect(() =>
      parseRoomObjects(door([str('target_map', 'test-room'), str('target_spawn', 'a')], true), 'm'),
    ).toThrow(/rectangle/);
  });

  it('reads gaps as rectangles and rejects one drawn as a point', () => {
    const gap: TiledObject = {
      id: 1,
      name: 'pit',
      type: 'gap',
      x: 16,
      y: 16,
      width: 32,
      height: 8,
    };
    expect(parseRoomObjects(makeMap([gap]), 'm').gaps).toEqual([
      { x: 16, y: 16, width: 32, height: 8, drawn: true },
    ]);
    const creek = { ...gap, properties: [{ name: 'drawn', type: 'bool', value: false }] };
    expect(parseRoomObjects(makeMap([creek]), 'm').gaps[0]?.drawn).toBe(false);
    expect(() => parseRoomObjects(makeMap([{ ...gap, point: true }]), 'm')).toThrow(/rectangle/);
  });

  it('reads a boulder that stays on a hidden switch', () => {
    const flag = str('flag', 'puzzle_treehouse_yard_boulder');
    const at = { name: '', x: 16, y: 16, width: 16, height: 16 };
    const map = makeMap([
      { ...at, id: 1, type: 'block', properties: [flag, str('look', 'boulder')] },
      {
        ...at,
        id: 2,
        type: 'switch',
        x: 32,
        properties: [flag, { name: 'hidden', type: 'bool', value: true }],
      },
    ]);
    const room = parseRoomObjects(map, 'm');
    expect(room.blocks).toEqual([
      { flag: 'puzzle_treehouse_yard_boulder', look: 'boulder', x: 16, y: 16 },
    ]);
    expect(room.switches).toEqual([
      { flag: 'puzzle_treehouse_yard_boulder', hidden: true, x: 32, y: 16 },
    ]);
    const plain = makeMap([{ ...at, id: 1, type: 'block', properties: [] }]);
    expect(parseRoomObjects(plain, 'm').blocks[0]?.look).toBe('stone');
    const odd = makeMap([{ ...at, id: 1, type: 'block', properties: [str('look', 'cheese')] }]);
    expect(() => parseRoomObjects(odd, 'm')).toThrow(/unknown look/);
  });

  it('reads triggers and things to look at', () => {
    const area = { x: 0, y: 16, width: 32, height: 16 };
    const map = makeMap([
      {
        ...area,
        id: 1,
        name: 'boulder',
        type: 'trigger',
        properties: [
          str('flag', 'trigger_treehouse_yard_boulder'),
          str('dialogue_id', 'grandpa_intro'),
          str('hints', 'swap_to_tanner, push'),
        ],
      },
      { ...area, id: 2, name: 'done', type: 'trigger', properties: [str('flag', 'prologue_done')] },
      {
        ...area,
        id: 3,
        name: 'sign',
        type: 'inspect',
        properties: [str('dialogue_id', 'grandpa_intro')],
      },
    ]);
    const room = parseRoomObjects(map, 'm');
    expect(room.triggers).toEqual([
      {
        ...area,
        flag: 'trigger_treehouse_yard_boulder',
        dialogueId: 'grandpa_intro',
        hints: ['swap_to_tanner', 'push'],
      },
      { ...area, flag: 'prologue_done', dialogueId: undefined, hints: [] },
    ]);
    expect(room.inspects).toEqual([{ ...area, dialogueId: 'grandpa_intro' }]);
  });

  it('rejects bad triggers and things to look at', () => {
    const one = (obj: Partial<TiledObject>) =>
      makeMap([{ id: 4, name: 't', type: 'trigger', x: 0, y: 0, width: 16, height: 16, ...obj }]);
    expect(() => parseRoomObjects(one({ properties: [] }), 'm')).toThrow(/needs a flag/);
    expect(() =>
      parseRoomObjects(
        one({ properties: [str('flag', 'prologue_done'), str('hints', 'fly')] }),
        'm',
      ),
    ).toThrow(/unknown hint "fly"/);
    expect(() =>
      parseRoomObjects(one({ point: true, properties: [str('flag', 'prologue_done')] }), 'm'),
    ).toThrow(/rectangle/);
    const twice = makeMap([
      {
        id: 1,
        name: 'a',
        type: 'trigger',
        x: 0,
        y: 0,
        width: 8,
        height: 8,
        properties: [str('flag', 'prologue_done')],
      },
      {
        id: 2,
        name: 'b',
        type: 'trigger',
        x: 8,
        y: 0,
        width: 8,
        height: 8,
        properties: [str('flag', 'prologue_done')],
      },
    ]);
    expect(() => parseRoomObjects(twice, 'm')).toThrow(/two triggers/);
    expect(() => parseRoomObjects(one({ type: 'inspect', properties: [] }), 'm')).toThrow(
      /needs a dialogue_id/,
    );
  });

  it('reads blocks, switches and gates, and rejects a gate nothing opens', () => {
    const flag = str('flag', 'puzzle_test_push_gate');
    const at = { name: '', x: 16, y: 16, width: 16, height: 16, properties: [flag] };
    const gate: TiledObject = { ...at, id: 1, type: 'gate' };
    const map = makeMap([gate, { ...at, id: 2, type: 'switch' }, { ...at, id: 3, type: 'block' }]);
    const room = parseRoomObjects(map, 'm');
    expect([room.gates.length, room.switches.length, room.blocks.length]).toEqual([1, 1, 1]);
    expect(() => parseRoomObjects(makeMap([gate]), 'm')).toThrow(/no switch/);
  });

  it('reads fog gates with a story flag or none, and nothing else', () => {
    const at = { name: '', type: 'gate', x: 16, y: 16, width: 16, height: 32 };
    const area = { x: 16, y: 16, width: 16, height: 32 };
    const fog = str('look', 'fog');
    const flag = str('flag', 'd1_cleared');
    const room = parseRoomObjects(
      makeMap([
        { ...at, id: 1, properties: [fog, flag] },
        { ...at, id: 2, properties: [fog] },
      ]),
      'm',
    );
    expect(room.fogWalls).toEqual([{ ...area, flag: 'd1_cleared' }, area]);
    expect(room.gates).toEqual([]);
    const mixed = { ...at, id: 1, properties: [fog, str('stays_open_flag', 'd1_cleared')] };
    expect(() => parseRoomObjects(makeMap([mixed]), 'm')).toThrow(/fog gate/);
  });

  it('reads chests with an item or coins, small unless told otherwise', () => {
    const map = makeMap([
      chest(1, [
        str('flag', 'chest_test_room_key'),
        str('item_id', 'shrine_key'),
        str('size', 'big'),
      ]),
      chest(2, [str('flag', 'chest_test_room_coins'), int('coins', 10)]),
    ]);
    expect(parseRoomObjects(map, 'm').chests).toEqual([
      {
        flag: 'chest_test_room_key',
        needsTorches: [],
        size: 'big',
        contents: { kind: 'item', item: 'shrine_key' },
        x: 32,
        y: 48,
      },
      {
        flag: 'chest_test_room_coins',
        needsTorches: [],
        size: 'small',
        contents: { kind: 'coins', amount: 10 },
        x: 32,
        y: 48,
      },
    ]);
  });

  it('rejects a chest with a bad flag, size or contents', () => {
    const one = (properties: TiledProperty[]) => makeMap([chest(9, properties)]);
    const flag = str('flag', 'chest_test_room_key');
    expect(() => parseRoomObjects(one([str('item_id', 'sword')]), 'm')).toThrow(/needs a flag/);
    expect(() =>
      parseRoomObjects(one([str('flag', 'treasure'), str('item_id', 'sword')]), 'm'),
    ).toThrow(/unknown flag "treasure"/);
    expect(() => parseRoomObjects(one([flag]), 'm')).toThrow(/item_id, coins or small_key/);
    expect(() =>
      parseRoomObjects(one([flag, str('item_id', 'sword'), int('coins', 5)]), 'm'),
    ).toThrow(/one of item_id, coins or small_key/);
    expect(() => parseRoomObjects(one([flag, str('item_id', 'laser')]), 'm')).toThrow(/item_id/);
    expect(() => parseRoomObjects(one([flag, int('coins', 0)]), 'm')).toThrow(/whole number/);
    expect(() => parseRoomObjects(one([flag, int('coins', 5), str('size', 'huge')]), 'm')).toThrow(
      /unknown size/,
    );
  });

  it('rejects two chests with the same flag', () => {
    const props = [str('flag', 'chest_test_room_key'), str('item_id', 'sword')];
    expect(() => parseRoomObjects(makeMap([chest(1, props), chest(2, props)]), 'm')).toThrow(
      /two chests use the flag "chest_test_room_key"/,
    );
  });

  it('rejects two spawns with the same name', () => {
    expect(() =>
      parseRoomObjects(makeMap([spawn(1, 'a', 0, 0), spawn(2, 'a', 1, 1)]), 'm'),
    ).toThrow(/two spawns/);
  });
});

describe('doorAt', () => {
  const doors = [
    {
      name: 'd',
      x: 56,
      y: 16,
      width: 8,
      height: 32,
      targetMap: 'test-room' as MapKey,
      targetSpawn: 's',
    },
  ];
  it('finds the door the feet are in', () => {
    expect(doorAt(doors, 60, 30)?.name).toBe('d');
    expect(doorAt(doors, 56, 16)?.name).toBe('d');
  });
  it('finds nothing just outside it', () => {
    expect(doorAt(doors, 55, 30)).toBeUndefined();
    expect(doorAt(doors, 60, 48)).toBeUndefined();
  });
});

describe('resolveStart', () => {
  // test-room's default spawn is "start".
  const room: Room = parseRoom(
    'test-room',
    makeMap([spawn(1, 'start', 24, 40, 'up'), spawn(2, 'door', 40, 24, 'left')]),
  );
  const getRoom = () => room;

  it('keeps a walkable saved position', () => {
    expect(resolveStart('test-room', { x: 30, y: 20 }, getRoom, 'test-room')).toEqual({
      room,
      x: 30,
      y: 20,
    });
  });

  it('falls back to the default spawn when the save is in a wall or outside', () => {
    const start = { room, x: 24, y: 40, facing: 'up' };
    expect(resolveStart('test-room', { x: 30, y: 5 }, getRoom, 'test-room')).toEqual(start);
    expect(resolveStart('test-room', { x: 300, y: 20 }, getRoom, 'test-room')).toEqual(start);
  });

  it('starts from the entrance in a room whose loose block is back in the way', () => {
    const withBlock = (properties: TiledProperty[]): Room =>
      parseRoom(
        'test-room',
        makeMap([
          spawn(1, 'start', 24, 40, 'up'),
          { id: 2, name: 'b', type: 'block', x: 32, y: 32, width: 16, height: 16, properties },
        ]),
      );
    const at = { x: 60, y: 40 };
    const loose = withBlock([]);
    expect(resolveStart('test-room', at, () => loose, 'test-room')).toEqual({
      room: loose,
      x: 24,
      y: 40,
      facing: 'up',
    });
    // A solved puzzle's block stays put, so the saved spot is safe.
    const flagged = withBlock([str('flag', 'puzzle_test_push_gate')]);
    expect(resolveStart('test-room', at, () => flagged, 'test-room')).toEqual({
      room: flagged,
      ...at,
    });
  });

  it('uses the arrival spawn when coming through a door', () => {
    expect(resolveStart('test-room', { x: 30, y: 20 }, getRoom, 'test-room', 'door')).toEqual({
      room,
      x: 40,
      y: 24,
      facing: 'left',
    });
  });

  it('starts on the start map when the saved room is unknown', () => {
    const asked: string[] = [];
    const result = resolveStart(
      'old-room',
      { x: 30, y: 20 },
      (key) => (asked.push(key), room),
      'test-room',
    );
    expect(asked).toEqual(['test-room']);
    expect(result).toEqual({ room, x: 24, y: 40, facing: 'up' });
  });
});

describe('spotBehind', () => {
  const room = {
    collision: [
      [5, 5, 5],
      [0, 0, 0],
      [0, 0, 0],
    ],
    tileSize: 16,
  };
  it('puts the follower a step behind the leader', () => {
    expect(spotBehind(room, 24, 40, 'right', 18)).toEqual({ x: 6, y: 40 });
    expect(spotBehind(room, 24, 20, 'up', 18)).toEqual({ x: 24, y: 38 });
  });
  it('uses the leader spot when behind is solid or outside', () => {
    expect(spotBehind(room, 24, 20, 'down', 18)).toEqual({ x: 24, y: 20 });
    expect(spotBehind(room, 8, 40, 'right', 18)).toEqual({ x: 8, y: 40 });
  });
  it('uses the leader spot when something else (a chest) is behind', () => {
    const chestAt = (x: number, y: number) => x === 24 && y === 22;
    expect(spotBehind(room, 24, 40, 'down', 18, chestAt)).toEqual({ x: 24, y: 40 });
    expect(spotBehind(room, 24, 40, 'left', 18, chestAt)).toEqual({ x: 42, y: 40 });
  });
});

describe('clearSpotAhead', () => {
  const room = {
    collision: [
      [5, 5, 5],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    tileSize: 16,
  };
  const gateRow = (_x: number, y: number) => y >= 48;

  it('keeps a spot that is free', () => {
    expect(clearSpotAhead(room, 24, 40, 'up', gateRow)).toEqual({ x: 24, y: 40 });
  });

  it('steps a whole tile at a time ahead until the spot is free', () => {
    expect(clearSpotAhead(room, 24, 56, 'up', gateRow)).toEqual({ x: 24, y: 40 });
  });

  it('stops at walls and gives the spot back unchanged', () => {
    const everywhere = () => true;
    expect(clearSpotAhead(room, 24, 56, 'up', everywhere)).toEqual({ x: 24, y: 56 });
  });
});

describe('dark rooms, torches and glows', () => {
  const bool = (name: string, value: boolean) => ({ name, type: 'bool', value });
  const torch = (id: number, name: string, x = 8): TiledObject => ({
    id,
    name,
    type: 'torch',
    x,
    y: 40,
    point: true,
  });
  const gate = (id: number, properties: TiledProperty[]): TiledObject => ({
    id,
    name: '',
    type: 'gate',
    x: 32,
    y: 16,
    width: 16,
    height: 32,
    properties,
  });

  it('reads the map-level dark property, lit when missing', () => {
    const lit = makeMap([spawn(1, 'start', 24, 40)]);
    const dark = { ...lit, properties: [bool('dark', true)] };
    expect(parseRoom('test-room', lit).dark).toBe(false);
    expect(parseRoom('test-room', dark).dark).toBe(true);
    const wrong = { ...lit, properties: [str('dark', 'yes')] };
    expect(() => parseRoom('test-room', wrong)).toThrow('dark property must be a bool');
  });

  it('reads the map-level dusk property, plain daylight when missing', () => {
    const day = makeMap([spawn(1, 'start', 24, 40)]);
    const dusk = { ...day, properties: [bool('dusk', true)] };
    expect(parseRoom('test-room', day).dusk).toBe(false);
    expect(parseRoom('test-room', dusk)).toMatchObject({ dusk: true, dark: false });
    const wrong = { ...day, properties: [str('dusk', 'yes')] };
    expect(() => parseRoom('test-room', wrong)).toThrow('dusk property must be a bool');
  });

  it('reads the map-level mist property, no mist when missing', () => {
    const clear = makeMap([spawn(1, 'start', 24, 40)]);
    const misty = { ...clear, properties: [bool('mist', true)] };
    expect(parseRoom('test-room', clear).mist).toBe(false);
    expect(parseRoom('test-room', misty)).toMatchObject({ mist: true, dark: false, dusk: false });
    const wrong = { ...clear, properties: [str('mist', 'yes')] };
    expect(() => parseRoom('test-room', wrong)).toThrow('mist property must be a bool');
  });

  it('reads torches by name, with their flag from the map', () => {
    const map = makeMap([torch(1, 'a'), torch(2, 'b', 24)]);
    expect(parseRoomObjects(map, 'test-dark').torches).toEqual([
      { name: 'a', flag: 'torch_test_dark_a', x: 8, y: 40 },
      { name: 'b', flag: 'torch_test_dark_b', x: 24, y: 40 },
    ]);
  });

  it('rejects a torch whose flag is not in FLAGS, a nameless torch and two of one name', () => {
    expect(() => parseRoomObjects(makeMap([torch(1, 'z')]), 'test-dark')).toThrow(
      'add the flag "torch_test_dark_z" to FLAGS',
    );
    expect(() => parseRoomObjects(makeMap([torch(1, '')]), 'test-dark')).toThrow('needs a name');
    expect(() => parseRoomObjects(makeMap([torch(1, 'a'), torch(2, 'a')]), 'test-dark')).toThrow(
      'two torches are called "a"',
    );
  });

  it('reads torches that can go out, and the gusts that blow them out', () => {
    const relight = (id: number, name: string): TiledObject => ({
      ...torch(id, name),
      properties: [{ name: 'relight', type: 'bool', value: true }],
    });
    const gust = (id: number, ...props: NonNullable<TiledObject['properties']>): TiledObject => ({
      id,
      name: '',
      type: 'gust',
      x: 0,
      y: 16,
      width: 16,
      height: 16,
      properties: props,
    });
    const parse = (...objects: TiledObject[]) => parseRoomObjects(makeMap(objects), 'test-dark');
    // No flag, so the name needn't be in FLAGS.
    const objects = parse(gust(1), relight(2, 'x'), relight(3, 'y'), gust(4, str('torches', 'y')));
    expect(objects.torches).toEqual([]);
    expect(objects.relightTorches.map((t) => t.name)).toEqual(['x', 'y']);
    expect(objects.gusts.map((g) => g.torches)).toEqual([['x', 'y'], ['y']]);

    expect(() => parse(gust(1))).toThrow('needs a torch with relight');
    expect(() => parse(relight(1, 'x'), gust(2, str('torches', 'q')))).toThrow('names "q"');
    expect(() => parse(relight(1, 'x'), gate(2, [str('needs_torches', 'x')]))).toThrow(
      'can go out again',
    );
    expect(() => parse(relight(1, 'a'), torch(2, 'a'))).toThrow('two torches are called "a"');
  });

  it('reads gates and chests that need torches, even ones placed before the torches', () => {
    const map = makeMap([
      gate(1, [str('needs_torches', 'a, b')]),
      chest(2, [str('flag', 'chest_test_dark_coins'), int('coins', 5), str('needs_torches', 'b')]),
      torch(3, 'a'),
      torch(4, 'b', 24),
    ]);
    const objects = parseRoomObjects(map, 'test-dark');
    expect(objects.torchGates).toEqual([
      {
        torches: ['torch_test_dark_a', 'torch_test_dark_b'],
        look: 'bars',
        x: 32,
        y: 16,
        width: 16,
        height: 32,
      },
    ]);
    expect(objects.gates).toEqual([]);
    expect(objects.chests[0]?.needsTorches).toEqual(['torch_test_dark_b']);
  });

  it('rejects a torch list naming a missing torch, or a gate with both kinds of opener', () => {
    const missing = makeMap([gate(1, [str('needs_torches', 'a,q')]), torch(2, 'a')]);
    expect(() => parseRoomObjects(missing, 'test-dark')).toThrow(
      'torch "q" that isn\'t in the room',
    );
    const both = makeMap([
      gate(1, [str('needs_torches', 'a'), str('flag', 'puzzle_test_push_gate')]),
      torch(2, 'a'),
    ]);
    expect(() => parseRoomObjects(both, 'test-dark')).toThrow('not both');
    expect(() => parseRoomObjects(makeMap([gate(1, [])]), 'test-dark')).toThrow(
      'needs a flag or a needs_torches',
    );
  });

  it('collects glows from any object, small unless told otherwise', () => {
    const map = makeMap([
      {
        id: 1,
        name: 'crystal',
        type: 'glow',
        x: 40,
        y: 20,
        point: true,
        properties: [str('glow', 'crystal')],
      },
      chest(2, [str('flag', 'chest_test_dark_coins'), int('coins', 5), str('glow', 'gold')]),
      {
        id: 3,
        name: 'pool',
        type: 'glow',
        x: 0,
        y: 0,
        width: 16,
        height: 8,
        properties: [str('glow', 'violet'), str('glow_size', 'medium')],
      },
    ]);
    expect(parseRoomObjects(map, 'm').glows).toEqual([
      { color: 'crystal', size: 'small', x: 40, y: 20 },
      { color: 'gold', size: 'small', x: 32, y: 48 },
      { color: 'violet', size: 'medium', x: 8, y: 4 },
    ]);
  });

  it('reads crystals, which glow crystal cyan from their middle unless told otherwise', () => {
    const crystal = (id: number, properties: TiledProperty[] = []): TiledObject => ({
      id,
      name: '',
      type: 'crystal',
      x: 40,
      y: 44,
      point: true,
      properties,
    });
    const objects = parseRoomObjects(
      makeMap([crystal(1), crystal(2, [str('glow', 'violet')])]),
      'm',
    );
    expect(objects.crystals).toEqual([
      { look: 'crystal', x: 40, y: 44 },
      { look: 'crystal', x: 40, y: 44 },
    ]);
    expect(objects.glows).toEqual([
      { color: 'crystal', size: 'small', x: 40, y: 32 },
      { color: 'violet', size: 'small', x: 40, y: 32 },
    ]);
  });

  it("reads a crystal's look, which brings its own glow, and needs a known one", () => {
    const crystal = (id: number, properties: TiledProperty[]): TiledObject => ({
      id,
      name: '',
      type: 'crystal',
      x: 40,
      y: 44,
      point: true,
      properties,
    });
    const objects = parseRoomObjects(
      makeMap([
        crystal(1, [str('look', 'violet_cluster')]),
        crystal(2, [str('look', 'cyan_tiny'), str('glow', 'violet'), str('glow_size', 'medium')]),
      ]),
      'm',
    );
    expect(objects.crystals.map((c) => c.look)).toEqual(['violet_cluster', 'cyan_tiny']);
    expect(objects.glows).toEqual([
      { color: 'violet', size: 'medium', x: 40, y: 44 - CRYSTAL_LOOKS.violet_cluster.glowHeight },
      { color: 'violet', size: 'medium', x: 40, y: 44 - CRYSTAL_LOOKS.cyan_tiny.glowHeight },
    ]);
    expect(() => parseRoomObjects(makeMap([crystal(1, [str('look', 'ruby')])]), 'm')).toThrow(
      /look/,
    );
  });

  it('reads liftables by their look, and needs a known one', () => {
    const liftable = (properties: TiledProperty[]): TiledObject => ({
      id: 1,
      name: '',
      type: 'liftable',
      x: 24,
      y: 40,
      point: true,
      properties,
    });
    expect(parseRoomObjects(makeMap([liftable([str('look', 'pot')])]), 'm').liftables).toEqual([
      { look: 'pot', x: 24, y: 40 },
    ]);
    expect(() => parseRoomObjects(makeMap([liftable([])]), 'm')).toThrow(/look/);
    expect(() => parseRoomObjects(makeMap([liftable([str('look', 'anvil')])]), 'm')).toThrow(
      /anvil/,
    );
  });

  it('reads timed switches, orbs and a gate that stays open', () => {
    const flag = str('flag', 'puzzle_test_push_gate');
    const timer = { name: 'timer_ms', type: 'int', value: 4000 } as TiledProperty;
    const gate: TiledObject = {
      id: 3,
      name: '',
      type: 'gate',
      x: 32,
      y: 0,
      width: 16,
      height: 16,
      properties: [flag, str('stays_open_flag', 'chest_test_push_coins')],
    };
    const sw = (properties: TiledProperty[]): TiledObject => ({
      id: 1,
      name: '',
      type: 'switch',
      x: 0,
      y: 16,
      properties,
    });
    const orb = (properties: TiledProperty[]): TiledObject => ({
      id: 2,
      name: '',
      type: 'orb',
      x: 24,
      y: 40,
      point: true,
      properties,
    });
    const timed = parseRoomObjects(makeMap([sw([flag, timer]), gate]), 'm');
    expect(timed.switches[0]?.timerMs).toBe(4000);
    expect(timed.gates[0]?.staysOpenFlag).toBe('chest_test_push_coins');
    const orbs = parseRoomObjects(makeMap([orb([flag]), gate]), 'm').orbs;
    expect(orbs).toEqual([{ flag: 'puzzle_test_push_gate', timerMs: undefined, x: 24, y: 40 }]);
    // An orb alone opens a gate; a timed switch and a lasting orb can't share a flag.
    expect(() => parseRoomObjects(makeMap([sw([flag, timer]), orb([flag]), gate]), 'm')).toThrow(
      /work alike/,
    );
    expect(() =>
      parseRoomObjects(makeMap([sw([flag, timer, bool('hidden', true)]), gate]), 'm'),
    ).toThrow(/hidden/);
  });

  it('reads bolt statues and storm crystals', () => {
    const flag = str('flag', 'puzzle_test_shield_statue');
    const every = { name: 'interval_ms', type: 'int', value: 2000 } as TiledProperty;
    const put = (id: number, type: string, properties: TiledProperty[]): TiledObject => ({
      id,
      name: '',
      type,
      x: 24,
      y: 40,
      point: true,
      properties,
    });
    const read = (...objects: TiledObject[]) => parseRoomObjects(makeMap(objects), 'm');
    const lane = put(1, 'bolt_statue', [str('direction', 'left'), every, flag]);
    const gate = { ...put(2, 'gate', [flag]), point: false, x: 32, y: 0, width: 16, height: 16 };
    expect(read(lane, gate).boltStatues).toEqual([
      { aim: 'left', intervalMs: 2000, offsetMs: undefined, flag: flag.value, x: 24, y: 40 },
    ]);
    const aims = put(1, 'bolt_statue', [bool('aims', true), every]);
    expect(read(aims).boltStatues[0]).toMatchObject({ aim: 'leader', flag: undefined });
    const crystal = put(3, 'orb', [flag, bool('needs_bolt', true)]);
    expect(read(crystal, gate).orbs[0]?.needsBolt).toBe(true);
    const lever = put(3, 'orb', [flag, str('look', 'lever')]);
    expect(read(lever, gate).orbs[0]?.look).toBe('lever');
    expect(() => read(put(3, 'orb', [flag, str('look', 'bulb')]), gate)).toThrow(/unknown look/);

    expect(() => read(put(1, 'bolt_statue', [every]))).toThrow(/direction or aims/);
    expect(() =>
      read(put(1, 'bolt_statue', [str('direction', 'up'), bool('aims', true), every])),
    ).toThrow(/direction or aims/);
    expect(() => read(put(1, 'bolt_statue', [str('direction', 'up')]))).toThrow(/interval_ms/);
    expect(() => read(lane, { ...lane, id: 4 })).toThrow(/two statues/);
    expect(() => read(lane, crystal)).toThrow(/statue's flag/);
    // The boomerang lights an orb but not a crystal, so one flag can't be both.
    expect(() => read(crystal, put(5, 'orb', [flag]))).toThrow(/work alike/);
  });

  it('reads small keys in chests and lying about, and doors they open', () => {
    const bool = (name: string, value: boolean) => ({ name, type: 'bool', value });
    const at = { x: 32, y: 48, point: true };
    const objects = parseRoomObjects(
      makeMap([
        chest(1, [str('flag', 'chest_test_keys_key'), bool('small_key', true)]),
        {
          id: 2,
          name: '',
          type: 'pickup',
          ...at,
          properties: [str('pickup_id', 'small-key'), str('flag', 'pickup_test_keys_key')],
        },
        {
          id: 3,
          name: '',
          type: 'lock',
          ...at,
          properties: [
            str('look', 'key_door_n'),
            str('flag', 'door_test_keys_north'),
            str('key', 'small'),
          ],
        },
      ]),
      'm',
    );
    expect(objects.chests[0]!.contents).toEqual({ kind: 'small_key' });
    expect(objects.pickups).toEqual([
      { pickupId: 'small-key', flag: 'pickup_test_keys_key', x: 32, y: 48 },
    ]);
    expect(objects.locks[0]).toMatchObject({
      look: 'key_door_n',
      opener: { kind: 'small_key' },
      dialogueId: 'key_door_locked',
    });
    expect(usesSmallKeys(objects)).toBe(true);
  });

  it('reads a pickup that comes back, and refuses one that also has a flag', () => {
    const at = { x: 32, y: 48, point: true };
    const one = (properties: TiledProperty[]) =>
      makeMap([{ id: 1, name: '', type: 'pickup', ...at, properties }]);
    const bombs = [str('pickup_id', 'bombs-5'), int('respawn_ms', 10000)];
    expect(parseRoomObjects(one(bombs), 'm').pickups).toEqual([
      {
        pickupId: 'bombs-5',
        flag: undefined,
        needsFlag: undefined,
        respawnMs: 10000,
        x: 32,
        y: 48,
      },
    ]);
    expect(() =>
      parseRoomObjects(one([...bombs, str('flag', 'pickup_test_keys_key')]), 'm'),
    ).toThrow(/respawn_ms/);
  });

  it('rejects a lying-about key without a flag, and a lock with an item and a key', () => {
    const at = { x: 32, y: 48, point: true };
    const one = (type: string, properties: TiledProperty[]) =>
      makeMap([{ id: 1, name: '', type, ...at, properties }]);
    expect(() => parseRoomObjects(one('pickup', [str('pickup_id', 'small-key')]), 'm')).toThrow(
      /needs a flag/,
    );
    const lock = [str('look', 'key_door_n'), str('flag', 'door_test_keys_north')];
    expect(() =>
      parseRoomObjects(
        one('lock', [...lock, str('key', 'small'), str('item_id', 'croak_key')]),
        'm',
      ),
    ).toThrow(/not both/);
    expect(() => parseRoomObjects(one('lock', lock), 'm')).toThrow(/item_id or key small/);
    expect(() => parseRoomObjects(one('lock', [...lock, str('key', 'big')]), 'm')).toThrow(/key/);
  });

  it('reads flyover areas (water the boomerang passes over)', () => {
    const map = makeMap([
      { id: 1, name: '', type: 'flyover', x: 16, y: 32, width: 48, height: 16 },
    ]);
    expect(parseRoomObjects(map, 'm').flyovers).toEqual([{ x: 16, y: 32, width: 48, height: 16 }]);
  });

  it('reads log lanes, two tiles across', () => {
    const lane = (width: number, properties: TiledProperty[]): TiledMap =>
      makeMap([{ id: 1, name: '', type: 'log', x: 16, y: 0, width, height: 48, properties }]);
    const interval = { name: 'interval_ms', type: 'int', value: 500 } as TiledProperty;
    expect(parseRoomObjects(lane(32, [str('direction', 'down'), interval]), 'm').logs).toEqual([
      { x: 16, y: 0, width: 32, height: 48, direction: 'down', intervalMs: 500, offsetMs: 0 },
    ]);
    expect(() => parseRoomObjects(lane(48, [str('direction', 'down'), interval]), 'm')).toThrow(
      /32 px across/,
    );
    expect(() => parseRoomObjects(lane(32, [str('direction', 'down')]), 'm')).toThrow(
      /interval_ms/,
    );
  });

  it('reads vines as a tile or a tile-aligned area, with an optional flag and look', () => {
    const vine = (obj: Partial<TiledObject>): TiledMap =>
      makeMap([{ id: 1, name: '', type: 'vine', x: 0, y: 0, ...obj }]);
    expect(parseRoomObjects(vine({ x: 24, y: 48, point: true }), 'm').vines).toEqual([
      { x: 16, y: 32, width: 16, height: 16, flag: undefined, look: 'bramble' },
    ]);
    const wall = vine({
      x: 32,
      y: 16,
      width: 48,
      height: 16,
      properties: [str('flag', 'puzzle_test_push_gate')],
    });
    expect(parseRoomObjects(wall, 'm').vines).toEqual([
      { x: 32, y: 16, width: 48, height: 16, flag: 'puzzle_test_push_gate', look: 'bramble' },
    ]);
    const bush = vine({
      x: 0,
      y: 0,
      width: 32,
      height: 16,
      properties: [str('look', 'thorn_bush')],
    });
    expect(parseRoomObjects(bush, 'm').vines[0]?.look).toBe('thorn_bush');
    const roots = vine({
      x: 0,
      y: 0,
      width: 32,
      height: 16,
      properties: [str('look', 'door_roots')],
    });
    expect(parseRoomObjects(roots, 'm').vines[0]?.look).toBe('door_roots');
    // A bush may sit off the grid (rounded to whole pixels); a bramble may not.
    const offGrid = { x: 489.12, y: 71.53, width: 32, height: 16 };
    expect(
      parseRoomObjects(vine({ ...offGrid, properties: [str('look', 'thorn_bush')] }), 'm').vines,
    ).toEqual([{ x: 489, y: 72, width: 32, height: 16, flag: undefined, look: 'thorn_bush' }]);
    expect(() => parseRoomObjects(vine(offGrid), 'm')).toThrow(/line up/);
    const odd = vine({ x: 0, y: 0, width: 16, height: 16, properties: [str('look', 'cactus')] });
    expect(() => parseRoomObjects(odd, 'm')).toThrow(/unknown look/);
    expect(() => parseRoomObjects(vine({ x: 8, y: 16, width: 16, height: 16 }), 'm')).toThrow(
      /line up/,
    );
  });

  it('reads cracked walls (tile-aligned, with a flag) and boulders (flag optional)', () => {
    const one = (obj: Partial<TiledObject>): TiledMap =>
      makeMap([{ id: 1, name: '', x: 0, y: 0, ...obj }]);
    const wall = one({
      type: 'cracked',
      x: 32,
      y: 16,
      width: 32,
      height: 16,
      properties: [str('flag', 'wall_test_bombs_alcove')],
    });
    expect(parseRoomObjects(wall, 'm').cracked).toEqual([
      { x: 32, y: 16, width: 32, height: 16, flag: 'wall_test_bombs_alcove', look: 'stone' },
    ]);
    const mineWall = (width: number): TiledMap =>
      one({
        type: 'cracked',
        x: 48,
        y: 16,
        width,
        height: 32,
        properties: [str('flag', 'wall_test_bombs_alcove'), str('look', 'mine_wall')],
      });
    expect(parseRoomObjects(mineWall(48), 'm').cracked[0]?.look).toBe('mine_wall');
    expect(() => parseRoomObjects(mineWall(32), 'm')).toThrow(/must be 48x32/);
    const noFlag = one({ type: 'cracked', x: 32, y: 16, width: 16, height: 16 });
    expect(() => parseRoomObjects(noFlag, 'm')).toThrow(/needs a flag/);
    const offGrid = one({
      type: 'cracked',
      x: 8,
      y: 16,
      width: 16,
      height: 16,
      properties: [str('flag', 'wall_test_bombs_alcove')],
    });
    expect(() => parseRoomObjects(offGrid, 'm')).toThrow(/line up/);
    const boulder = one({ type: 'boulder', x: 40, y: 48, point: true });
    expect(parseRoomObjects(boulder, 'm').boulders).toEqual([{ x: 40, y: 48, flag: undefined }]);
    const flagged = one({
      type: 'boulder',
      x: 40,
      y: 48,
      point: true,
      properties: [str('flag', 'boulder_test_bombs_ledge')],
    });
    expect(parseRoomObjects(flagged, 'm').boulders[0]?.flag).toBe('boulder_test_bombs_ledge');
  });

  it('reads rails, points, carts and levers, and checks how they fit', () => {
    const rail = (id: number, name: string, x: number, y: number, points: number[][]) => ({
      id,
      name,
      type: 'rail',
      x,
      y,
      polyline: points.map(([px = 0, py = 0]) => ({ x: px, y: py })),
    });
    const objects = [
      rail(1, 'a', 40, 104, [
        [0, 0],
        [112, 0],
      ]),
      rail(2, 'b', 152, 104, [
        [0, 0],
        [0, -48],
      ]),
      { id: 3, name: '', type: 'cart', x: 72, y: 104, point: true },
      {
        id: 4,
        name: 'junction',
        type: 'points',
        x: 152,
        y: 104,
        point: true,
        properties: [str('rails', 'a, b'), str('set', 'b')],
      },
      {
        id: 5,
        name: '',
        type: 'lever',
        x: 136,
        y: 80,
        point: true,
        properties: [str('points', 'junction')],
      },
    ];
    const parsed = parseRoomObjects(makeMap(objects), 'm');
    expect(parsed.rails[1]).toEqual({
      name: 'b',
      path: [
        { x: 152, y: 104 },
        { x: 152, y: 56 },
      ],
      drawn: true,
    });
    expect(parsed.carts).toEqual([{ x: 72, y: 104 }]);
    expect(parsed.railPoints[0]?.rails).toEqual(['a', 'b']);
    expect(parsed.levers).toEqual([{ points: 'junction', timerMs: undefined, x: 136, y: 80 }]);
    const offRail = objects.map((o) => (o.id === 3 ? { ...o, x: 80 } : o));
    expect(() => parseRoomObjects(makeMap(offRail), 'm')).toThrow(/cart must stand on a rail/);
    const noLine = [{ id: 1, name: 'a', type: 'rail', x: 40, y: 104 }];
    expect(() => parseRoomObjects(makeMap(noLine), 'm')).toThrow(/polyline/);
  });

  it('reads crumbling floors, which must line up with the tiles', () => {
    const one = (obj: Partial<TiledObject>): TiledMap =>
      makeMap([{ id: 1, name: '', x: 0, y: 0, ...obj }]);
    const floor = one({ type: 'crumble', x: 32, y: 16, width: 48, height: 16 });
    expect(parseRoomObjects(floor, 'm').crumbles).toEqual([
      { x: 32, y: 16, width: 48, height: 16, look: 'floor' },
    ]);
    const look = (value: string) =>
      one({ type: 'crumble', width: 16, height: 16, properties: [str('look', value)] });
    expect(parseRoomObjects(look('planks'), 'm').crumbles[0]!.look).toBe('planks');
    expect(parseRoomObjects(look('cloud'), 'm').crumbles[0]!.look).toBe('cloud');
    expect(() => parseRoomObjects(look('jelly'), 'm')).toThrow('jelly');
    const offGrid = one({ type: 'crumble', x: 32, y: 20, width: 16, height: 16 });
    expect(() => parseRoomObjects(offGrid, 'm')).toThrow(/line up/);
  });

  it('rejects an unknown glow colour or size, and a glow object without a glow', () => {
    const glowObj = (properties: TiledProperty[]): TiledMap =>
      makeMap([{ id: 9, name: 'g', type: 'glow', x: 0, y: 0, point: true, properties }]);
    expect(() => parseRoomObjects(glowObj([str('glow', 'neon')]), 'm')).toThrow(
      'unknown glow "neon"',
    );
    expect(() =>
      parseRoomObjects(glowObj([str('glow', 'gold'), str('glow_size', 'huge')]), 'm'),
    ).toThrow('unknown glow_size "huge"');
    expect(() => parseRoomObjects(glowObj([]), 'm')).toThrow('needs a glow property');
  });
});

describe('triggerAt', () => {
  const triggers = [
    { x: 0, y: 0, width: 16, height: 16, flag: 'trigger_treehouse_morning' as const, hints: [] },
    { x: 16, y: 0, width: 16, height: 16, flag: 'prologue_done' as const, hints: [] },
  ];
  it('finds the trigger under the feet that has not happened yet', () => {
    expect(triggerAt(triggers, 20, 8, () => false)?.flag).toBe('prologue_done');
    expect(triggerAt(triggers, 20, 8, (flag) => flag === 'prologue_done')).toBeUndefined();
    expect(triggerAt(triggers, 40, 8, () => false)).toBeUndefined();
  });

  it("waits for a trigger's needs_flag", () => {
    const later = [{ ...triggers[0]!, needsFlag: 'has_sword' as const }];
    expect(triggerAt(later, 8, 8, () => false)).toBeUndefined();
    expect(triggerAt(later, 8, 8, (flag) => flag === 'has_sword')?.flag).toBe(
      'trigger_treehouse_morning',
    );
  });
});

describe('spotShows', () => {
  const has = (set: string[]) => (flag: string) => set.includes(flag);

  it('shows a spot with no flags always', () => {
    expect(spotShows({}, has([]))).toBe(true);
  });

  it('waits for needs_flag and goes for good with until_flag', () => {
    expect(spotShows({ needsFlag: 'd1_cleared' }, has([]))).toBe(false);
    expect(spotShows({ needsFlag: 'd1_cleared' }, has(['d1_cleared']))).toBe(true);
    expect(spotShows({ untilFlag: 'd1_cleared' }, has([]))).toBe(true);
    expect(spotShows({ untilFlag: 'd1_cleared' }, has(['d1_cleared']))).toBe(false);
  });
});
