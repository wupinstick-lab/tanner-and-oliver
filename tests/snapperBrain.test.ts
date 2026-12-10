import { describe, expect, it } from 'vitest';
import { canSnap, plodToward, shellBlocks } from '../src/systems/snapperBrain';

describe('thorn snapper brain', () => {
  it('blocks every blow until it is flipped', () => {
    expect(shellBlocks('upright')).toBe(true);
    expect(shellBlocks('hidden')).toBe(true);
    expect(shellBlocks('flipped')).toBe(false);
  });

  it('snaps only up close and once rested', () => {
    expect(canSnap(20, 26, 0)).toBe(true);
    expect(canSnap(30, 26, 0)).toBe(false);
    expect(canSnap(20, 26, 100)).toBe(false);
  });

  it('plods at the target and faces the way it walks', () => {
    const { velocity, facing } = plodToward({ x: -30, y: 4 }, 24, 'down');
    expect(Math.hypot(velocity.x, velocity.y)).toBeCloseTo(24);
    expect(facing).toBe('left');
    expect(plodToward({ x: 0, y: 0 }, 24, 'up')).toEqual({
      velocity: { x: 0, y: 0 },
      facing: 'up',
    });
  });
});
