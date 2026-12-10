import { describe, expect, it } from 'vitest';
import {
  flightHitbox,
  startFlight,
  stepFlight,
  throwDirection,
  turnBack,
} from '../src/systems/boomerang';

const numbers = { range: 96, speed: 200, returnSpeed: 200, catchRadius: 8 };

describe('boomerang flight', () => {
  it('goes the way he holds, 8-way, or the way he faces', () => {
    expect(throwDirection({ x: 0, y: 0 }, 'left')).toEqual({ x: -1, y: 0 });
    expect(throwDirection({ x: 0, y: 100 }, 'left')).toEqual({ x: 0, y: 1 });
    const diagonal = throwDirection({ x: 1, y: -1 }, 'down');
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
    expect(diagonal.x).toBeCloseTo(Math.SQRT1_2);
  });

  it('flies out its range, then turns back', () => {
    const flight = startFlight({ x: 0, y: 0 }, { x: 1, y: 0 }, 'tanner');
    stepFlight(flight, 250, { x: 0, y: 0 }, numbers);
    expect(flight).toMatchObject({ x: 50, phase: 'out' });
    stepFlight(flight, 500, { x: 0, y: 0 }, numbers);
    // Never past its range, even on a long frame.
    expect(flight).toMatchObject({ x: 96, travelled: 96, phase: 'back' });
  });

  it('comes back to the thrower wherever he walked, and is caught', () => {
    const flight = startFlight({ x: 0, y: 0 }, { x: 1, y: 0 }, 'oliver');
    turnBack(flight);
    flight.x = 100;
    expect(stepFlight(flight, 250, { x: 100, y: 100 }, numbers)).toBe(false);
    expect(flight).toMatchObject({ x: 100, y: 50 });
    expect(stepFlight(flight, 250, { x: 100, y: 100 }, numbers)).toBe(true);
    expect(flight).toMatchObject({ x: 100, y: 100 });
  });

  it('turns back early when it hits something', () => {
    const flight = startFlight({ x: 0, y: 0 }, { x: 0, y: -1 }, 'tanner');
    stepFlight(flight, 100, { x: 0, y: 0 }, numbers);
    turnBack(flight);
    stepFlight(flight, 50, { x: 0, y: 0 }, numbers);
    expect(flight.y).toBeCloseTo(-10);
    expect(flight.phase).toBe('back');
  });

  it('hits with a square round its middle', () => {
    expect(flightHitbox({ x: 20, y: 30 }, 10)).toEqual({ x: 15, y: 25, width: 10, height: 10 });
  });
});
