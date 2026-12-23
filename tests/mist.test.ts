import { describe, expect, it } from 'vitest';
import { MIST_PUFFS } from '../src/data/fog';
import { MIST_ALPHA, MIST_COLOR } from '../src/data/lighting';
import { puffCount, puffStarts, puffX } from '../src/systems/mist';

const CLOUD_ATLAS = Object.values(
  import.meta.glob<{ frames: Record<string, unknown> }>(
    '../public/assets/sprites/mist-clouds.json',
    {
      eager: true,
      import: 'default',
    },
  ),
)[0];
const WIDTH = 640;
const HEIGHT = 176;
const PUFF_W = 96;
const PUFF_H = 52;

describe('the mist over Foggy Pass', () => {
  it('is the Gloom purple-grey from ART.md, see-through', () => {
    expect(MIST_COLOR).toBe(0x3c2a5a);
    expect(MIST_ALPHA).toBeGreaterThan(0);
    expect(MIST_ALPHA).toBeLessThan(1);
  });

  it('draws its puffs at a whole-number size', () => {
    expect(Number.isInteger(MIST_PUFFS.scale)).toBe(true);
  });

  it('takes every cloud from its sheet', () => {
    for (const frame of MIST_PUFFS.frames) expect(CLOUD_ATLAS?.frames[frame]).toBeDefined();
  });
});

describe('mist puffs', () => {
  it('gives a bigger map more puffs, and every map at least one', () => {
    expect(puffCount(WIDTH, HEIGHT, MIST_PUFFS.areaPerPuff)).toBeGreaterThan(
      puffCount(WIDTH / 2, HEIGHT, MIST_PUFFS.areaPerPuff),
    );
    expect(puffCount(16, 16, MIST_PUFFS.areaPerPuff)).toBe(1);
  });

  it('spreads them across the map, none two at the same height', () => {
    const starts = puffStarts(6, WIDTH, HEIGHT, PUFF_H, 5, 2);
    const xs = starts.map((s) => s.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(new Set(starts.map((s) => s.y)).size).toBe(6);
    for (const { y } of starts) {
      expect(y).toBeGreaterThanOrEqual(-PUFF_H);
      expect(y).toBeLessThanOrEqual(HEIGHT);
    }
  });

  it('drifts each east at its own speed, never backwards', () => {
    const starts = puffStarts(3, WIDTH, HEIGHT, PUFF_H, 5, 2);
    expect(starts.map((s) => s.speed)).toEqual([3, 5, 7]);
    expect(starts.every((s) => s.speed > 0)).toBe(true);
  });

  it('moves in whole pixels and comes back in from the west after leaving the east', () => {
    const start = { x: WIDTH - 10, y: 0, speed: 10 };
    expect(puffX(start, 0, WIDTH, PUFF_W)).toBe(WIDTH - 10);
    expect(puffX(start, 500, WIDTH, PUFF_W)).toBe(WIDTH - 5);
    // Wholly off the east edge, it is just off the west edge instead, and drifts back in.
    expect(puffX(start, 1000, WIDTH, PUFF_W)).toBe(-PUFF_W);
    expect(puffX(start, 2000, WIDTH, PUFF_W)).toBe(-PUFF_W + 10);
    expect(Number.isInteger(puffX(start, 333, WIDTH, PUFF_W))).toBe(true);
  });
});
