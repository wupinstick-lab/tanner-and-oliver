import { describe, expect, it } from 'vitest';
import { facingFromInput, velocityFromInput } from '../src/components/movement';

const none = { up: false, down: false, left: false, right: false };

describe('velocityFromInput', () => {
  it('is zero with no input', () => {
    expect(velocityFromInput(none, 100)).toEqual({ x: 0, y: 0 });
  });

  it('moves at full speed in a straight line', () => {
    expect(velocityFromInput({ ...none, right: true }, 100)).toEqual({ x: 100, y: 0 });
  });

  it('is not faster on diagonals', () => {
    const v = velocityFromInput({ ...none, up: true, left: true }, 100);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(100);
    expect(v.x).toBeLessThan(0);
    expect(v.y).toBeLessThan(0);
  });

  it('cancels out opposite directions', () => {
    expect(velocityFromInput({ ...none, left: true, right: true }, 100)).toEqual({ x: 0, y: 0 });
  });
});

describe('facingFromInput', () => {
  it('keeps facing with no input', () => {
    expect(facingFromInput(none, 'left')).toBe('left');
  });

  it('turns to the pressed direction', () => {
    expect(facingFromInput({ ...none, up: true }, 'down')).toBe('up');
  });

  it('keeps current facing on a diagonal that includes it', () => {
    expect(facingFromInput({ ...none, up: true, right: true }, 'right')).toBe('right');
  });
});
