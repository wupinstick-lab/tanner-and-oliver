import { describe, expect, it } from 'vitest';
import { ageClouds, inSpores, sporeFrame } from '../src/systems/spores';
import {
  SPORE_BURST_MS,
  SPORE_CLOUD_MS,
  SPORE_DRIFT_FRAME_MS,
  SPORE_FADE_MS,
  SPORE_RADIUS,
} from '../src/data/spores';

describe('spore clouds', () => {
  it('bursts, drifts between two frames, then fades', () => {
    expect(sporeFrame(0)).toBe(0);
    expect(sporeFrame(SPORE_BURST_MS)).toBe(1);
    expect(sporeFrame(SPORE_BURST_MS + SPORE_DRIFT_FRAME_MS)).toBe(2);
    expect(sporeFrame(SPORE_BURST_MS + 2 * SPORE_DRIFT_FRAME_MS)).toBe(1);
    expect(sporeFrame(SPORE_CLOUD_MS - SPORE_FADE_MS)).toBe(3);
    expect(sporeFrame(SPORE_CLOUD_MS - 1)).toBe(4);
  });

  it('goes away once it is old enough', () => {
    const clouds = [
      { x: 0, y: 0, ageMs: SPORE_CLOUD_MS - 10 },
      { x: 5, y: 5, ageMs: 0 },
    ];
    expect(ageClouds(clouds, 20)).toEqual([{ x: 5, y: 5, ageMs: 20 }]);
  });

  it('slows feet inside the cloud, not outside it or in the fading wisps', () => {
    const clouds = [{ x: 100, y: 100, ageMs: 500 }];
    expect(inSpores(clouds, { x: 100 + SPORE_RADIUS, y: 100 })).toBe(true);
    expect(inSpores(clouds, { x: 100 + SPORE_RADIUS + 1, y: 100 })).toBe(false);
    expect(inSpores([{ x: 100, y: 100, ageMs: SPORE_CLOUD_MS - 1 }], { x: 100, y: 100 })).toBe(
      false,
    );
  });
});
