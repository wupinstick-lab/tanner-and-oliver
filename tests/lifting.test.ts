import { describe, expect, it } from 'vitest';
import {
  flightMs,
  flightPoint,
  landingPoint,
  throwKnockback,
  thrownHit,
} from '../src/systems/lifting';

describe('throwing', () => {
  const open = () => true;

  it('lands the full distance ahead on open floor', () => {
    expect(landingPoint({ x: 40, y: 40 }, 'right', 48, open)).toEqual({ x: 88, y: 40 });
    expect(landingPoint({ x: 40, y: 80 }, 'up', 48, open)).toEqual({ x: 40, y: 32 });
  });

  it('comes down short of a wall', () => {
    const wallFrom60 = (p: { x: number }) => p.x < 60;
    expect(landingPoint({ x: 40, y: 40 }, 'right', 48, wallFrom60)).toEqual({ x: 59, y: 40 });
  });

  it('drops at his feet when he faces a wall', () => {
    expect(landingPoint({ x: 40, y: 40 }, 'left', 48, () => false)).toEqual({ x: 40, y: 40 });
  });

  it('flies from over his head down to the landing point', () => {
    const from = { x: 0, y: 0 };
    const to = { x: 48, y: 0 };
    expect(flightPoint(from, to, 0, 20, 6)).toEqual({ x: 0, y: 0, height: 20 });
    expect(flightPoint(from, to, 1, 20, 6)).toEqual({ x: 48, y: 0, height: 0 });
    // Half way: half the start height plus the whole arc.
    expect(flightPoint(from, to, 0.5, 20, 6)).toEqual({ x: 24, y: 0, height: 16 });
    // Times outside 0..1 are held at the ends.
    expect(flightPoint(from, to, 2, 20, 6).x).toBe(48);
  });

  it('takes distance over speed in the air', () => {
    expect(flightMs(48, 160)).toBe(300);
    expect(flightMs(0, 160)).toBe(1);
  });

  it('knocks what it hits on the way it was flying', () => {
    expect(throwKnockback('left', 140)).toEqual({ x: -140, y: 0 });
    expect(throwKnockback('down', 140)).toEqual({ x: 0, y: 140 });
  });

  it('hits the first target its box touches', () => {
    const near = { hurtbox: { x: 50, y: 30, width: 10, height: 10 } };
    const far = { hurtbox: { x: 200, y: 30, width: 10, height: 10 } };
    expect(thrownHit({ x: 52, y: 40 }, 12, [far, near])).toBe(near);
    expect(thrownHit({ x: 100, y: 40 }, 12, [far, near])).toBeUndefined();
  });
});
