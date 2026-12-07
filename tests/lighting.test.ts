import { describe, expect, it } from 'vitest';
import {
  createFlicker,
  flickerOffset,
  flickerOffsets,
  lightMask,
  lightSize,
  lightTextureKey,
  tickFlicker,
} from '../src/systems/lighting';

describe('lightMask', () => {
  const radius = 12;
  const size = lightSize(radius);
  const mask = lightMask(radius, 1, 4, 0.45);
  const at = (x: number, y: number) => mask[y * size + x] ?? NaN;

  it('is an even square with room for the dithered edge', () => {
    expect(size % 2).toBe(0);
    expect(size).toBeGreaterThan(radius * 2);
    expect(mask).toHaveLength(size * size);
  });

  it('is brightest in the middle and dark outside the radius', () => {
    expect(at(size / 2, size / 2)).toBe(1);
    expect(at(0, 0)).toBe(0);
    expect(at(size / 2, 0)).toBe(0);
  });

  it('only uses whole brightness steps, so the edges stay crisp', () => {
    expect([...new Set(mask)].sort()).toEqual([0, 1 / 3, 2 / 3, 1]);
  });

  it('never gets brighter going out from the middle, apart from the dither', () => {
    const row = Array.from({ length: size / 2 }, (_, i) => at(size / 2 + i, size / 2));
    const steps = row.filter((v, i) => i > 0 && v > (row[i - 1] ?? 0));
    expect(steps.length).toBeLessThanOrEqual(3);
  });

  it('is the same on every side', () => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Mirroring moves the 4x4 dither pattern, so compare within a step of each other.
        expect(Math.abs(at(x, y) - at(size - 1 - x, y))).toBeLessThanOrEqual(1 / 3 + 1e-9);
      }
    }
  });

  it('dithers the borders between steps instead of blurring them', () => {
    const mixed = Array.from({ length: size }, (_, x) => at(x, size / 2 - 3));
    const pattern = lightMask(radius, 1, 4, 0);
    expect(new Set(pattern).size).toBe(4);
    expect(mixed.some((v, i) => i > 0 && v < (mixed[i - 1] ?? 0) && i < size / 2)).toBe(true);
  });

  it('scales its brightness by strength', () => {
    const dim = lightMask(radius, 0.5, 4, 0.45);
    expect(Math.max(...dim)).toBe(0.5);
  });
});

describe('flicker', () => {
  it('stays within a pixel of the normal radius and mostly holds still', () => {
    const seen = Array.from({ length: 100 }, (_, i) => flickerOffset(i / 100, 1));
    expect(new Set(seen)).toEqual(new Set([-1, 0, 1]));
    expect(seen.filter((o) => o === 0).length).toBe(50);
    expect(flickerOffset(0.999999, 1)).toBe(1);
  });

  it('picks a new offset once per step, keeping the rhythm after long frames', () => {
    const flicker = createFlicker(50);
    const random = () => 0.99;
    expect(tickFlicker(flicker, 40, 140, random)).toBe(0);
    expect(tickFlicker(flicker, 20, 140, random)).toBe(1);
    expect(flicker.untilMs).toBe(130);
    tickFlicker(flicker, 400, 140, random);
    expect(flicker.untilMs).toBeGreaterThan(0);
    expect(flicker.untilMs).toBeLessThanOrEqual(140);
  });

  it('has one texture per offset', () => {
    expect(flickerOffsets(1)).toEqual([-1, 0, 1]);
    expect(lightTextureKey('torch', -1)).toBe('light-torch--1');
  });
});
