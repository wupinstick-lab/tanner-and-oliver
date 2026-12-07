import { describe, expect, it } from 'vitest';
import { BOY_BODY_HEIGHT, BOY_BODY_WIDTH } from '../src/data/constants';
import { crossesGap, dashVelocity, landingSpot } from '../src/systems/dash';

const still = { up: false, down: false, left: false, right: false };
const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
/** A 2-tile wide pit running down the room. */
const gaps = [{ x: 176, y: 0, width: 32, height: 176 }];

describe('dashVelocity', () => {
  it('dashes the way the boy faces when nothing is held', () => {
    expect(dashVelocity(still, 'left', 100)).toEqual({ x: -100, y: 0 });
  });

  it('follows the held direction, with diagonals no faster', () => {
    const v = dashVelocity({ ...still, right: true, down: true }, 'left', 100);
    expect(v.x).toBeGreaterThan(0);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(100);
  });
});

describe('landingSpot', () => {
  it('lands where the dash ended on solid ground', () => {
    expect(landingSpot({ x: 230, y: 80 }, body, gaps)).toEqual({ x: 230, y: 80 });
  });

  it('is a fall when the feet come down in the gap', () => {
    expect(landingSpot({ x: 190, y: 80 }, body, gaps)).toBeUndefined();
  });

  it('nudges a body that only clips an edge off it', () => {
    expect(landingSpot({ x: 210, y: 80 }, body, gaps)).toEqual({ x: 213, y: 80 });
    expect(landingSpot({ x: 173, y: 80 }, body, gaps)).toEqual({ x: 171, y: 80 });
  });

  it('nudges off the top and bottom edges too', () => {
    const pit = [{ x: 0, y: 64, width: 320, height: 32 }];
    expect(landingSpot({ x: 50, y: 66 }, body, pit)).toEqual({ x: 50, y: 64 });
    expect(landingSpot({ x: 50, y: 100 }, body, pit)).toEqual({ x: 50, y: 102 });
  });
});

describe('crossesGap', () => {
  it('knows when two spots are on opposite sides', () => {
    expect(crossesGap({ x: 150, y: 80 }, { x: 230, y: 90 }, gaps)).toBe(true);
  });

  it('is false for two spots on the same side', () => {
    expect(crossesGap({ x: 150, y: 80 }, { x: 160, y: 20 }, gaps)).toBe(false);
  });
});
