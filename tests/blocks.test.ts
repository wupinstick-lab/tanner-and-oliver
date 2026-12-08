import { describe, expect, it } from 'vitest';
import { allPressed, canSlideTo, isAgainst, pushDirection, pushedTo } from '../src/systems/blocks';

const still = { up: false, down: false, left: false, right: false };
const body = { width: 10, height: 6 };
const block = { x: 32, y: 32, width: 16, height: 16 };
/** 6x6 tiles, solid along the top row. */
const room = {
  tileSize: 16,
  collision: [
    Array<number>(6).fill(1),
    ...Array.from({ length: 5 }, () => Array<number>(6).fill(0)),
  ],
};

describe('pushing blocks', () => {
  it('needs exactly one direction held', () => {
    expect(pushDirection({ ...still, up: true })).toBe('up');
    expect(pushDirection({ ...still, up: true, left: true })).toBeUndefined();
    expect(pushDirection(still)).toBeUndefined();
  });

  it('needs the boy right up against the side he pushes', () => {
    expect(isAgainst({ x: 40, y: 54 }, body, 'up', block, 1.5)).toBe(true);
    expect(isAgainst({ x: 27, y: 44 }, body, 'right', block, 1.5)).toBe(true);
    expect(isAgainst({ x: 40, y: 60 }, body, 'up', block, 1.5)).toBe(false);
    expect(isAgainst({ x: 27, y: 44 }, body, 'up', block, 1.5)).toBe(false);
  });

  it('slides one tile', () => {
    expect(pushedTo(block, 'left', 16)).toEqual({ ...block, x: 16 });
  });

  it('only slides onto free floor inside the room', () => {
    expect(canSlideTo(pushedTo(block, 'right', 16), room, [])).toBe(true);
    expect(canSlideTo({ ...block, y: 0 }, room, [])).toBe(false);
    expect(canSlideTo({ ...block, x: 96 }, room, [])).toBe(false);
    expect(canSlideTo(block, room, [{ x: 40, y: 40, width: 4, height: 4 }])).toBe(false);
  });

  it('needs every tile under a big block open', () => {
    const big = { x: 32, y: 16, width: 32, height: 32 };
    expect(canSlideTo(big, room, [])).toBe(true);
    expect(canSlideTo({ ...big, y: 0 }, room, [])).toBe(false);
    expect(canSlideTo({ ...big, x: 80 }, room, [])).toBe(false);
  });

  it('presses switches only when each has a block squarely on it', () => {
    const other = { ...block, x: 64 };
    expect(allPressed([block], [block])).toBe(true);
    expect(allPressed([block, other], [block])).toBe(false);
    expect(allPressed([block], [{ ...block, x: 33 }])).toBe(false);
    expect(allPressed([], [block])).toBe(false);
  });
});
