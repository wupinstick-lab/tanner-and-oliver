import { describe, expect, it } from 'vitest';
import { isTileAligned, tileAtBase, tilesOf, vinesCut } from '../src/systems/vines';

describe('vines', () => {
  it('splits an area into its tiles', () => {
    expect(tilesOf({ x: 16, y: 32, width: 32, height: 16 }, 16)).toEqual([
      { x: 16, y: 32, width: 16, height: 16 },
      { x: 32, y: 32, width: 16, height: 16 },
    ]);
  });

  it('knows a tile-aligned area', () => {
    expect(isTileAligned({ x: 16, y: 32, width: 48, height: 16 }, 16)).toBe(true);
    expect(isTileAligned({ x: 8, y: 32, width: 16, height: 16 }, 16)).toBe(false);
  });

  it('takes the tile a point sits at the base of', () => {
    expect(tileAtBase(24, 48, 16)).toEqual({ x: 16, y: 32, width: 16, height: 16 });
  });

  it('cuts only the tiles the blade touches', () => {
    const left = { x: 0, y: 0, width: 16, height: 16 };
    const right = { x: 16, y: 0, width: 16, height: 16 };
    expect(vinesCut([left, right], { x: 18, y: 4, width: 8, height: 8 })).toEqual([right]);
    expect(vinesCut([left, right], { x: 40, y: 4, width: 8, height: 8 })).toEqual([]);
  });
});
