import { describe, expect, it } from 'vitest';
import {
  intersection,
  logFrameSize,
  logHitbox,
  logsInLane,
  type LogLane,
} from '../src/systems/logs';

const size = { length: 32, thickness: 16 };
const down: LogLane = {
  x: 32,
  y: 0,
  width: 32,
  height: 64,
  direction: 'down',
  intervalMs: 500,
  offsetMs: 0,
};

describe('rolling logs', () => {
  it('lies across an up/down lane and along a left/right one', () => {
    expect(logFrameSize('down', size)).toEqual({ width: 32, height: 16 });
    expect(logFrameSize('left', size)).toEqual({ width: 16, height: 32 });
  });

  it('rolls logs down the lane from just above its top edge', () => {
    // 100 px/s: a log every 500 ms is 50 px behind the one before; 80 px to travel.
    expect(logsInLane(down, 0, 100, size)).toEqual([
      { x: 32, y: -16 },
      { x: 32, y: 34 },
    ]);
    expect(logsInLane(down, 250, 100, size)).toEqual([
      { x: 32, y: 9 },
      { x: 32, y: 59 },
    ]);
  });

  it('rolls the other ways too', () => {
    const left: LogLane = { ...down, x: 0, y: 32, width: 64, height: 32, direction: 'left' };
    expect(logsInLane(left, 100, 100, size)[0]).toEqual({ x: 54, y: 32 });
    const up: LogLane = { ...down, direction: 'up' };
    expect(logsInLane(up, 100, 100, size)[0]).toEqual({ x: 32, y: 54 });
  });

  it('lets a lane start part way through its cycle', () => {
    expect(logsInLane({ ...down, offsetMs: 250 }, 0, 100, size)).toEqual(
      logsInLane(down, 250, 100, size),
    );
  });

  it('only hurts with the trunk, and only inside the lane', () => {
    const hit = { inset: 3, depth: 10 };
    expect(logHitbox({ x: 32, y: 20 }, down, size, hit)).toEqual({
      x: 35,
      y: 23,
      width: 26,
      height: 10,
    });
    // Still sliding in from above the lane: only the part inside hurts.
    expect(logHitbox({ x: 32, y: -10 }, down, size, hit)).toEqual({
      x: 35,
      y: 0,
      width: 26,
      height: 3,
    });
    expect(logHitbox({ x: 32, y: -16 }, down, size, hit)).toBeUndefined();
  });

  it('finds where two boxes overlap', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    expect(intersection(a, { x: 5, y: 5, width: 10, height: 10 })).toEqual({
      x: 5,
      y: 5,
      width: 5,
      height: 5,
    });
    expect(intersection(a, { x: 10, y: 0, width: 5, height: 5 })).toBeUndefined();
  });
});
