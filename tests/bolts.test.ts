import { describe, expect, it } from 'vitest';
import {
  aimAt,
  boltHitbox,
  boltSteps,
  clearShot,
  startStatueClock,
  statueAim,
  tickStatue,
  type BoltStatueSpot,
} from '../src/systems/bolts';

const WARN = 400;
const lane: BoltStatueSpot = { x: 50, y: 50, aim: 'left', intervalMs: 2000 };

describe('statue clock', () => {
  /** When (ms) a statue fires over `forMs`, ticking at `frameMs`, and how long it warned. */
  function run(spot: BoltStatueSpot, forMs: number, frameMs: number, sees = (_ms: number) => true) {
    const clock = startStatueClock(spot, WARN);
    const shots: number[] = [];
    let warned = 0;
    for (let ms = frameMs; ms <= forMs; ms += frameMs) {
      const step = tickStatue(clock, frameMs, spot.intervalMs, WARN, sees(ms));
      if (step.fires) shots.push(ms);
      if (step.warning) warned += frameMs;
    }
    return { shots, warned };
  }

  it('fires once an interval, the first after its offset', () => {
    expect(run(lane, 6000, 10).shots).toEqual([2000, 4000, 6000]);
    expect(run({ ...lane, offsetMs: 500 }, 5000, 10).shots).toEqual([500, 2500, 4500]);
  });

  it('keeps time whatever the frame rate', () => {
    expect(run(lane, 20050, 16).shots).toHaveLength(10);
    expect(run(lane, 20050, 33).shots).toHaveLength(10);
  });

  it('always warns first, even with a tiny offset', () => {
    const { shots, warned } = run({ ...lane, offsetMs: 1 }, 400, 10);
    expect(shots).toEqual([400]);
    expect(warned).toBeGreaterThan(WARN - 30);
  });

  it('waits while it cannot see him, then gives the full warning', () => {
    const { shots } = run({ ...lane, aim: 'leader' }, 6000, 10, (ms) => ms > 5000);
    expect(shots).toEqual([5000 + WARN]);
  });

  it('fires once, not a burst, after a long stall', () => {
    const clock = startStatueClock(lane, WARN);
    expect(tickStatue(clock, 60000, 2000, WARN, true).fires).toBe(true);
    expect(tickStatue(clock, 16, 2000, WARN, true).fires).toBe(false);
  });
});

describe('aiming', () => {
  it('fires along its lane, or at the leader', () => {
    const target = { x: 80, y: 90 };
    expect(statueAim(lane, { x: 50, y: 50 }, target)).toEqual({ x: -1, y: 0 });
    const dir = statueAim({ ...lane, aim: 'leader' }, { x: 50, y: 50 }, target);
    expect(dir.x).toBeCloseTo(0.6);
    expect(dir.y).toBeCloseTo(0.8);
  });

  it('has a direction even right on top of him', () => {
    expect(aimAt({ x: 5, y: 5 }, { x: 5, y: 5 })).toEqual({ x: 0, y: 1 });
  });

  it('sees him unless something a bolt stops at is between them', () => {
    const wallAt = (from: number, to: number) => (p: { x: number }) => p.x < from || p.x > to;
    expect(clearShot({ x: 0, y: 0 }, { x: 100, y: 40 }, 4, () => true)).toBe(true);
    expect(clearShot({ x: 0, y: 0 }, { x: 100, y: 40 }, 4, wallAt(48, 64))).toBe(false);
  });
});

describe('flight', () => {
  it('goes the same distance at any frame rate, in short steps', () => {
    for (const frame of [7, 16, 33, 250]) {
      const steps = boltSteps(frame, 90, 4);
      expect(steps.reduce((a, b) => a + b, 0)).toBeCloseTo((90 * frame) / 1000);
      expect(Math.max(...steps)).toBeLessThanOrEqual(4);
    }
    expect(boltSteps(0, 90, 4)).toEqual([]);
  });

  it('has its hitbox round its middle', () => {
    expect(boltHitbox({ x: 20, y: 30 }, 8)).toEqual({ x: 16, y: 26, width: 8, height: 8 });
  });
});
