import { describe, expect, it } from 'vitest';
import { clampToArea, fleeVelocity, wanderDirection } from '../src/systems/chickenBrain';

const area = { x: 0, y: 0, width: 100, height: 60 };
const tuning = { fleeRadius: 50, calmRadius: 75, runSpeed: 100, edgeMargin: 5 };

describe('the runaway chicken', () => {
  it('pecks on while the boy is far away, and runs once he comes close', () => {
    expect(fleeVelocity({ x: 50, y: 30 }, { x: -5, y: 30 }, area, false, tuning)).toBeUndefined();
    expect(fleeVelocity({ x: 50, y: 30 }, { x: 10, y: 30 }, area, false, tuning)).toEqual({
      x: 100,
      y: 0,
    });
  });

  it('keeps running until he is further off than where it bolted', () => {
    expect(fleeVelocity({ x: 50, y: 30 }, { x: -10, y: 30 }, area, true, tuning)).toBeDefined();
    expect(fleeVelocity({ x: 50, y: 30 }, { x: -30, y: 30 }, area, true, tuning)).toBeUndefined();
  });

  it('slides along a fence instead of running into it', () => {
    const v = fleeVelocity({ x: 98, y: 20 }, { x: 80, y: 30 }, area, false, tuning);
    expect(v).toEqual({ x: 0, y: -100 });
  });

  it('dashes out of a corner along the side with more room', () => {
    const v = fleeVelocity({ x: 98, y: 58 }, { x: 90, y: 50 }, area, false, tuning);
    expect(v).toEqual({ x: -100, y: 0 });
  });

  it('never leaves its area', () => {
    expect(clampToArea({ x: -4, y: 70 }, area)).toEqual({ x: 0, y: 60 });
    expect(clampToArea({ x: 30, y: 20 }, area)).toEqual({ x: 30, y: 20 });
  });

  it('sometimes stands still to peck, otherwise ambles a unit step', () => {
    expect(wanderDirection(() => 0.1)).toEqual({ x: 0, y: 0 });
    const step = wanderDirection(() => 0.5);
    expect(Math.hypot(step.x, step.y)).toBeCloseTo(1);
  });
});
