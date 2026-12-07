import { describe, expect, it } from 'vitest';
import {
  doorAt,
  parseRoom,
  parseRoomObjects,
  resolveStart,
  spotBehind,
  type Room,
  type TiledMap,
  type TiledObject,
  type TiledProperty,
} from '../src/systems/rooms';
import type { MapKey } from '../src/data/maps';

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
      gates: [],
    });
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
    const gap: TiledObject = { id: 1, name: 'pit', type: 'gap', x: 16, y: 16, width: 32, height: 8 };
    expect(parseRoomObjects(makeMap([gap]), 'm').gaps).toEqual([
      { x: 16, y: 16, width: 32, height: 8 },
    ]);
    expect(() => parseRoomObjects(makeMap([{ ...gap, point: true }]), 'm')).toThrow(/rectangle/);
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
        size: 'big',
        contents: { kind: 'item', item: 'shrine_key' },
        x: 32,
        y: 48,
      },
      {
        flag: 'chest_test_room_coins',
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
    expect(() => parseRoomObjects(one([flag]), 'm')).toThrow(/item_id or coins/);
    expect(() =>
      parseRoomObjects(one([flag, str('item_id', 'sword'), int('coins', 5)]), 'm'),
    ).toThrow(/not both/);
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
