import { describe, expect, it } from 'vitest';
import {
  allPressed,
  canPull,
  canSlideTo,
  fallsInto,
  isAgainst,
  isPulling,
  pullStep,
  pulledTo,
  pushDirection,
  pushedTo,
} from '../src/systems/blocks';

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

describe('blocks and pits', () => {
  const pit = { x: 48, y: 32, width: 32, height: 16 };

  it('falls in only when the whole block is over a pit', () => {
    expect(fallsInto({ ...block, x: 48 }, [pit], 16)).toBe(true);
    expect(fallsInto({ ...block, x: 64 }, [pit], 16)).toBe(true);
    expect(fallsInto(block, [pit], 16)).toBe(false);
    expect(fallsInto({ ...block, x: 48, y: 48 }, [pit], 16)).toBe(false);
  });

  it('needs every tile of a big block over a pit, from one gap or several', () => {
    const big = { x: 48, y: 32, width: 32, height: 32 };
    expect(fallsInto(big, [pit], 16)).toBe(false);
    expect(fallsInto(big, [pit, { ...pit, y: 48 }], 16)).toBe(true);
  });
});

describe('pulling blocks', () => {
  it('needs the direction opposite to the way he faces, and only that one', () => {
    expect(isPulling('up', { ...still, down: true })).toBe(true);
    expect(isPulling('up', { ...still, up: true })).toBe(false);
    expect(isPulling('up', { ...still, down: true, left: true })).toBe(false);
    expect(isPulling('left', still)).toBe(false);
  });

  it('brings the block one tile toward him while he steps back one', () => {
    expect(pulledTo(block, 'up', 16)).toEqual({ ...block, y: 48 });
    expect(pulledTo(block, 'right', 16)).toEqual({ ...block, x: 16 });
    expect(pullStep('up', 16)).toEqual({ x: 0, y: 16 });
    expect(pullStep('left', 16)).toEqual({ x: 16, y: 0 });
  });

  it('needs open floor behind him', () => {
    // Below the block facing up: open floor behind him.
    expect(canPull(block, { x: 40, y: 54 }, body, 'up', room, [])).toBe(true);
    // Above the block facing down: the solid top row is right behind him.
    expect(canPull(block, { x: 40, y: 32 }, body, 'down', room, [])).toBe(false);
    // Something standing where he would step back to.
    const behind = { x: 36, y: 64, width: 8, height: 8 };
    expect(canPull(block, { x: 40, y: 54 }, body, 'up', room, [behind])).toBe(false);
  });

  it('needs the tile he stands on free for the block', () => {
    const inTheWay = { x: 40, y: 50, width: 4, height: 4 };
    expect(canPull(block, { x: 40, y: 54 }, body, 'up', room, [inTheWay])).toBe(false);
  });
});
