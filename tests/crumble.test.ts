import { describe, expect, it } from 'vitest';
import { BOY_BODY_HEIGHT, BOY_BODY_WIDTH, OLIVER_SPEED, TANNER_SPEED } from '../src/data/constants';
import { CRUMBLE_MS } from '../src/data/crumble';
import { boxAtFeet } from '../src/systems/combat';
import {
  crumbleTiles,
  edgesOf,
  fallsThrough,
  onCrumble,
  stepOn,
  tickCrumble,
  type CrumbleTile,
} from '../src/systems/crumble';

const T = 16;
const box = (x: number, y: number) => boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT);

describe('crumbling floor', () => {
  it('splits an area into whole tiles', () => {
    const tiles = crumbleTiles([{ x: 32, y: 16, width: 48, height: 16, look: 'floor' }], T);
    expect(tiles.map((t) => [t.x, t.y, t.state])).toEqual([
      [32, 16, 'whole'],
      [48, 16, 'whole'],
      [64, 16, 'whole'],
    ]);
  });

  it('tells each tile its look and its place in the area, for looks drawn as a sheet', () => {
    const tiles = crumbleTiles([{ x: 32, y: 48, width: 32, height: 32, look: 'planks' }], T);
    expect(tiles.map((t) => [t.look, t.column, t.row])).toEqual([
      ['planks', 0, 0],
      ['planks', 1, 0],
      ['planks', 0, 1],
      ['planks', 1, 1],
    ]);
  });

  it('finds the sides where the floor ends, across areas and round fallen tiles', () => {
    const tiles = crumbleTiles(
      [
        { x: 0, y: 0, width: 32, height: 16, look: 'cloud' },
        { x: 32, y: 0, width: 16, height: 16, look: 'cloud' },
        { x: 0, y: 16, width: 16, height: 16, look: 'floor' },
      ],
      T,
    );
    const edges = () => tiles.slice(0, 3).map((tile) => edgesOf(tiles, tile));
    expect(edges()).toEqual([1 + 4 + 8, 1 + 4, 1 + 2 + 4]);
    tiles[1]!.state = 'fallen';
    expect(edges()).toEqual([15, 1 + 4, 15]);
  });

  it('cracks the tiles a box touches, then drops them after CRUMBLE_MS', () => {
    const tiles = crumbleTiles([{ x: 0, y: 0, width: 32, height: 16, look: 'floor' }], T);
    const started = stepOn(tiles, box(16, 10));
    expect(started).toHaveLength(2);
    expect(stepOn(tiles, box(16, 10))).toHaveLength(0);
    expect(tickCrumble(tiles, CRUMBLE_MS - 1)).toHaveLength(0);
    expect(tickCrumble(tiles, 1)).toHaveLength(2);
    expect(tiles.every((t) => t.state === 'fallen')).toBe(true);
  });

  it('only drops a boy whose middle is over the hole', () => {
    const tiles: CrumbleTile[] = crumbleTiles(
      [{ x: 16, y: 0, width: 16, height: 16, look: 'floor' }],
      T,
    );
    for (const tile of tiles) tile.state = 'fallen';
    expect(fallsThrough(tiles, { x: 20, y: 10 }, BOY_BODY_HEIGHT)).toBe(true);
    expect(fallsThrough(tiles, { x: 14, y: 10 }, BOY_BODY_HEIGHT)).toBe(false);
    expect(onCrumble(tiles, box(20, 10))).toBe(false);
  });

  // The point of the floor: only Oliver's dash gets across. Walk each boy along a row of
  // crumbling tiles frame by frame and check the floor goes from under him on the way.
  it.each([
    ['Tanner', TANNER_SPEED],
    ['Oliver', OLIVER_SPEED],
  ])('%s cannot walk across it', (_name, speed) => {
    const tiles = crumbleTiles([{ x: 32, y: 0, width: 64, height: 16, look: 'floor' }], T);
    const frameMs = 1000 / 60;
    let fell = false;
    for (let x = 20; x < 110 && !fell; x += (speed * frameMs) / 1000) {
      stepOn(tiles, box(x, 11));
      tickCrumble(tiles, frameMs);
      fell = fallsThrough(tiles, { x, y: 11 }, BOY_BODY_HEIGHT);
    }
    expect(fell).toBe(true);
  });
});
