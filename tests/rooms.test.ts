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
    expect(() => parseRoomObjects(bad([], 'chest'), 'm')).toThrow(/unknown object type/);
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
});
