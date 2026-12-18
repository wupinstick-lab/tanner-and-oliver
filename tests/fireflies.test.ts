import { describe, expect, it } from 'vitest';
import { createNewGameState, hasFlag, setFlag } from '../src/core/GameState';
import { FIREFLY_FAST, FIREFLY_GOAL, FIREFLY_HEIGHT, FIREFLY_RISE_MS } from '../src/data/fireflies';
import { OLIVER_SPEED, TANNER_SPEED } from '../src/data/constants';
import { DASH_SPEED } from '../src/data/dash';
import { rectsOverlap } from '../src/systems/combat';
import {
  FIREFLY_FLAGS,
  boomerangBox,
  canCatchFireflies,
  catchBox,
  caughtBy,
  fireflyCount,
  flyHeight,
  putInJar,
  showsFireflyCount,
  underRock,
} from '../src/systems/fireflies';

describe('fireflies', () => {
  it('has one flag for each firefly Pip asks for', () => {
    expect(FIREFLY_FLAGS).toHaveLength(FIREFLY_GOAL);
  });

  it('can only be caught once Pip has given the boys a jar', () => {
    const state = createNewGameState();
    expect(canCatchFireflies(state)).toBe(false);
    setFlag(state, 'quest2_started');
    expect(canCatchFireflies(state)).toBe(true);
  });

  it('counts them on the HUD from the jar until the lantern is lit', () => {
    const state = createNewGameState();
    expect(showsFireflyCount(state)).toBe(false);
    setFlag(state, 'quest2_started');
    expect(showsFireflyCount(state)).toBe(true);
    setFlag(state, 'has_lantern');
    expect(showsFireflyCount(state)).toBe(false);
  });

  it('counts from their flags and marks the first and the last', () => {
    const state = createNewGameState();
    const results = FIREFLY_FLAGS.map((flag) => putInJar(state, flag));
    expect(results.map((r) => r.count)).toEqual([1, 2, 3, 4, 5]);
    expect(results.map((r) => r.first)).toEqual([true, false, false, false, false]);
    expect(results.map((r) => r.all)).toEqual([false, false, false, false, true]);
    expect(fireflyCount(state)).toBe(FIREFLY_GOAL);
    expect(hasFlag(state, 'fireflies_all_caught')).toBe(true);
  });

  it('does not count the same firefly twice', () => {
    const state = createNewGameState();
    putInJar(state, FIREFLY_FLAGS[0]!);
    expect(putInJar(state, FIREFLY_FLAGS[0]!)).toEqual({ count: 1, first: false, all: false });
  });

  it('is caught a different way by kind: Oliver dashes, Tanner lifts, the boomerang fetches', () => {
    expect(caughtBy('fast')).toBe('dash');
    expect(caughtBy('rock')).toBe('touch');
    expect(caughtBy('high')).toBe('boomerang');
  });

  it('flees faster than either boy walks but slower than a dash', () => {
    expect(FIREFLY_FAST.runSpeed).toBeGreaterThan(Math.max(OLIVER_SPEED, TANNER_SPEED));
    expect(FIREFLY_FAST.runSpeed).toBeLessThan(DASH_SPEED);
  });

  it('bobs a little over its height, and a rock one rises from the ground', () => {
    for (let ms = 0; ms < 2000; ms += 100) {
      expect(Math.abs(flyHeight('high', ms) - FIREFLY_HEIGHT.high)).toBeLessThanOrEqual(2);
      expect(Number.isInteger(flyHeight('fast', ms))).toBe(true);
    }
    expect(flyHeight('rock', 0, 0)).toBe(0);
    expect(flyHeight('rock', 0, FIREFLY_RISE_MS)).toBe(flyHeight('rock', 0));
  });

  it('is fetched by a boomerang aimed at it or at the spot under it', () => {
    const spot = { x: 100, y: 100 };
    const box = boomerangBox(spot, FIREFLY_HEIGHT.high);
    const at = (x: number, y: number) => ({ x: x - 4, y: y - 4, width: 8, height: 8 });
    expect(rectsOverlap(box, at(100, 100 - FIREFLY_HEIGHT.high))).toBe(true);
    expect(rectsOverlap(box, at(100, 100))).toBe(true);
    expect(rectsOverlap(box, at(130, 100))).toBe(false);
    expect(rectsOverlap(catchBox(spot), at(100, 100 - FIREFLY_HEIGHT.high))).toBe(false);
  });

  it('knows which rock it hides under', () => {
    expect(underRock({ x: 456, y: 48 }, { x: 456, y: 48 })).toBe(true);
    expect(underRock({ x: 456, y: 48 }, { x: 216, y: 240 })).toBe(false);
  });
});
