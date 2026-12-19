import { describe, expect, it } from 'vitest';
import {
  flipped,
  locate,
  pathLength,
  pointAt,
  positionOf,
  pushMove,
  railProblem,
  rollOn,
  type Move,
  type Network,
  type PointsSettings,
  type RailPos,
} from '../src/systems/rails';

const T = 16;
const mid = (col: number, row: number) => ({ x: col * T + 8, y: row * T + 8 });

// The test-carts layout: trunk `a` runs east to the points at (9, 6); branch `b` carries on
// east, branch `c` turns north then east.
const junction = { name: 'junction', ...mid(9, 6), rails: ['a', 'b', 'c'], set: 'b' };
const net: Network = {
  rails: [
    { name: 'a', path: [mid(2, 6), mid(9, 6)] },
    { name: 'b', path: [mid(9, 6), mid(16, 6)] },
    { name: 'c', path: [mid(9, 6), mid(9, 3), mid(14, 3)] },
  ],
  points: [junction],
};
const setTo = (branch: string): PointsSettings => new Map([['junction', branch]]);

/** Rolls a cart from `move` until it stops; returns where it stopped. */
function rollToEnd(settings: PointsSettings, move: Move): RailPos {
  let at = move;
  for (let i = 0; i < 100; i++) {
    const next = rollOn(net, settings, at.pos, at.dir, T);
    if (!next) return at.pos;
    at = next;
  }
  throw new Error('never stopped');
}

describe('rails', () => {
  it('measures and walks a path with a corner', () => {
    const c = [mid(9, 6), mid(9, 3), mid(14, 3)];
    expect(pathLength(c)).toBe(8 * T);
    expect(pointAt(c, 3 * T)).toEqual(mid(9, 3));
    expect(pointAt(c, 4 * T)).toEqual(mid(10, 3));
  });

  it('finds a cart on the rail at its node', () => {
    expect(locate(net, mid(4, 6), T)).toEqual({ rail: 'a', s: 2 * T });
    expect(locate(net, { x: 70, y: 104 }, T)).toBeUndefined();
  });

  it('pushed along the trunk, a cart takes the set branch to its end', () => {
    const start = { rail: 'a', s: 2 * T };
    const push = pushMove(net, new Map(), start, 'right', T);
    expect(push).toBeDefined();
    expect(positionOf(net, rollToEnd(new Map(), push!))).toEqual(mid(16, 6));
    expect(positionOf(net, rollToEnd(setTo('c'), push!))).toEqual(mid(14, 3));
  });

  it("can't be pushed where no rail leads, and stops at the trunk's buffer", () => {
    const start = { rail: 'a', s: 2 * T };
    expect(pushMove(net, new Map(), start, 'up', T)).toBeUndefined();
    const back = pushMove(net, new Map(), start, 'left', T)!;
    expect(positionOf(net, rollToEnd(new Map(), back))).toEqual(mid(2, 6));
  });

  it('coming back along a branch the points are against, it stops at the junction', () => {
    const onB = { rail: 'b', s: 4 * T };
    const west = pushMove(net, setTo('c'), onB, 'left', T)!;
    expect(positionOf(net, rollToEnd(setTo('c'), west))).toEqual(mid(9, 6));
    // From there it can set off along the trunk or the set branch.
    const atJunction = rollToEnd(setTo('c'), west);
    expect(pushMove(net, setTo('c'), atJunction, 'up', T)).toBeDefined();
    expect(pushMove(net, setTo('c'), atJunction, 'left', T)).toBeDefined();
  });

  it('coming back along the set branch, it carries on down the trunk', () => {
    const onB = { rail: 'b', s: 4 * T };
    const west = pushMove(net, new Map(), onB, 'left', T)!;
    expect(positionOf(net, rollToEnd(new Map(), west))).toEqual(mid(2, 6));
  });

  it('a lever throws the points round their branches', () => {
    const points = junction;
    expect(flipped(points, new Map())).toBe('c');
    expect(flipped(points, setTo('c'))).toBe('b');
  });

  it('checks the layout', () => {
    expect(railProblem(net, [mid(4, 6)], [{ points: 'junction' }], T)).toBeUndefined();
    const crooked: Network = { rails: [{ name: 'x', path: [mid(1, 1), mid(3, 3)] }], points: [] };
    expect(railProblem(crooked, [], [], T)).toMatch(/straight/);
    const offGrid: Network = {
      rails: [{ name: 'x', path: [{ x: 0, y: 8 }, mid(3, 0)] }],
      points: [],
    };
    expect(railProblem(offGrid, [], [], T)).toMatch(/middles/);
    expect(railProblem(net, [{ x: 70, y: 104 }], [], T)).toMatch(/cart/);
    expect(railProblem(net, [], [{ points: 'nowhere' }], T)).toMatch(/unknown points/);
    const loose: Network = { ...net, points: [{ ...junction, rails: ['a', 'b', 'x'] }] };
    expect(railProblem(loose, [], [], T)).toMatch(/unknown rail/);
  });
});
