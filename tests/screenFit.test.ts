import { describe, expect, it } from 'vitest';
import { crispZoom } from '../src/core/screenFit';

const zoom = (w: number, h: number, dpr: number) => crispZoom(w, h, dpr, 320, 180);

describe('crispZoom', () => {
  it('matches whole-number zoom on a plain desktop screen', () => {
    expect(zoom(1920, 1080, 1)).toBe(6);
    expect(zoom(1366, 768, 1)).toBe(4);
  });

  it('fills a sideways Android phone using device pixels', () => {
    // 915x412 CSS at 2.625 dpr = 2402x1081 device px → 6x device pixels.
    const z = zoom(915, 412, 2.625);
    expect(z * 2.625 * 320).toBeCloseTo(1920);
    expect(z * 180).toBeLessThanOrEqual(412);
    expect(z * 180).toBeGreaterThan(400);
  });

  it('keeps every game pixel a whole number of device pixels', () => {
    for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3]) {
      const devicePixelsPerGamePixel = zoom(844, 390, dpr) * dpr;
      expect(devicePixelsPerGamePixel).toBeCloseTo(Math.round(devicePixelsPerGamePixel));
    }
  });

  it('never goes below one device pixel per game pixel', () => {
    expect(zoom(100, 50, 1)).toBe(1);
    expect(zoom(100, 50, 2)).toBe(0.5);
  });
});
