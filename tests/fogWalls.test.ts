import { describe, expect, it } from 'vitest';
import { fogDrift, fogStands, puffSpots } from '../src/systems/fogWalls';

const wall = { x: 16, y: 32, width: 16, height: 32 };

describe('fog walls', () => {
  it('stand until their flag is set, and for good without one', () => {
    const storyWall = { ...wall, flag: 'd1_cleared' as const };
    expect(fogStands(storyWall, () => false)).toBe(true);
    expect(fogStands(storyWall, (flag) => flag === 'd1_cleared')).toBe(false);
    expect(fogStands(wall, () => true)).toBe(true);
  });

  it('a clear one stands only while enemies are out and its flag is unset', () => {
    const doorFog = { ...wall, flag: 'peak_fog_cleared' as const, clear: true };
    expect(fogStands(doorFog, () => false, true)).toBe(true);
    expect(fogStands(doorFog, () => false, false)).toBe(false);
    expect(fogStands(doorFog, () => true, true)).toBe(false);
  });

  it('fill the wall evenly with puffs, at least one', () => {
    expect(puffSpots(wall, 16, 16)).toEqual([
      { x: 24, y: 40 },
      { x: 24, y: 56 },
    ]);
    expect(puffSpots({ ...wall, width: 4, height: 4 }, 16, 16)).toEqual([{ x: 18, y: 34 }]);
  });

  it('drift to and fro in whole pixels, back where they began after one round', () => {
    const at = (ms: number) => fogDrift(ms, 0, 4, 1000);
    expect([at(0), at(250), at(500), at(750), at(1000)]).toEqual([0, 4, 0, -4, 0]);
    expect(Number.isInteger(fogDrift(130, 0.2, 4, 1000))).toBe(true);
  });
});
