import { describe, expect, it } from 'vitest';
import { addItem, createNewGameState } from '../src/core/GameState';
import {
  BOMB_FUSE_MS,
  BOMB_RADIUS,
  BOMB_SET_DISTANCE,
  BOMB_SPARK_FPS,
  BOMB_SPARK_FRAMES,
  BOMB_START_MAX,
} from '../src/data/bombs';
import {
  addBombs,
  blinkOn,
  bombCount,
  bombFrame,
  bombPress,
  bombMax,
  bombSpot,
  fuseDone,
  inBlast,
  useBomb,
} from '../src/systems/bombs';

describe('the bomb bag', () => {
  it('is empty before the bombs are found, and full once they are', () => {
    const state = createNewGameState();
    expect(bombCount(state)).toBe(0);
    expect(useBomb(state)).toBe(false);
    addItem(state, 'bombs');
    expect(bombCount(state)).toBe(BOMB_START_MAX);
    expect(state.equipped).toBe('bombs');
  });

  it('uses one bomb at a time until it is empty', () => {
    const state = createNewGameState();
    state.counters.bombs = 2;
    expect(useBomb(state)).toBe(true);
    expect(useBomb(state)).toBe(true);
    expect(useBomb(state)).toBe(false);
    expect(bombCount(state)).toBe(0);
  });

  it('never fills past what the bag holds', () => {
    const state = createNewGameState();
    state.counters.bombs = BOMB_START_MAX - 1;
    addBombs(state, 5);
    expect(bombCount(state)).toBe(BOMB_START_MAX);
    state.counters.bomb_max = 20;
    expect(bombMax(state)).toBe(20);
    addBombs(state, 5);
    expect(bombCount(state)).toBe(15);
  });
});

describe('the fuse', () => {
  it('runs out after BOMB_FUSE_MS', () => {
    expect(fuseDone(BOMB_FUSE_MS - 1)).toBe(false);
    expect(fuseDone(BOMB_FUSE_MS)).toBe(true);
  });

  it('starts plain, then flashes faster and faster', () => {
    expect(blinkOn(0)).toBe(false);
    const flips = (from: number, to: number) => {
      let n = 0;
      for (let t = from + 1; t < to; t++) if (blinkOn(t) !== blinkOn(t - 1)) n++;
      return n;
    };
    const quarter = BOMB_FUSE_MS / 4;
    expect(flips(3 * quarter, BOMB_FUSE_MS)).toBeGreaterThan(flips(0, quarter));
  });

  it('shows the flash frames while it flashes, the plain ones otherwise', () => {
    for (let t = 0; t < BOMB_FUSE_MS; t += 7) {
      expect(bombFrame(t).startsWith(blinkOn(t) ? 'flash-' : 'lit-')).toBe(true);
    }
  });

  it('flickers the spark through every frame of the sheet', () => {
    const step = 1000 / BOMB_SPARK_FPS;
    const sparks = new Set<string>();
    for (let i = 0; i < BOMB_SPARK_FRAMES * 2; i++) {
      sparks.add(bombFrame(i * step + 1).replace(/^\w+-/, ''));
    }
    expect([...sparks].sort()).toEqual(['0', '1', '2', '3']);
  });
});

describe('the blast', () => {
  const middle = { x: 100, y: 100 };

  it('reaches boxes that touch its circle', () => {
    expect(inBlast(middle, { x: 100 + BOMB_RADIUS, y: 95, width: 10, height: 10 })).toBe(true);
    expect(inBlast(middle, { x: 101 + BOMB_RADIUS, y: 95, width: 10, height: 10 })).toBe(false);
    // A box the middle is inside.
    expect(inBlast(middle, { x: 90, y: 90, width: 30, height: 30 })).toBe(true);
  });

  it('misses a box past the circle on the diagonal', () => {
    const corner = BOMB_RADIUS * 0.8;
    expect(inBlast(middle, { x: 100 + corner, y: 100 + corner, width: 8, height: 8 })).toBe(false);
  });
});

describe('setting a bomb down', () => {
  const feet = { x: 50, y: 50 };

  it('goes a step ahead when there is room', () => {
    expect(bombSpot(feet, 'right', () => true)).toEqual({ x: 50 + BOMB_SET_DISTANCE, y: 50 });
    expect(bombSpot(feet, 'up', () => true)).toEqual({ x: 50, y: 50 - BOMB_SET_DISTANCE });
  });

  it('goes at his feet against a wall', () => {
    expect(bombSpot(feet, 'left', () => false)).toEqual(feet);
  });
});

describe('the Item button with bombs', () => {
  it('has Tanner pull one out, and Oliver set one down', () => {
    expect(bombPress(true, false, false)).toBe('lift');
    expect(bombPress(true, false, true)).toBe('lift');
    expect(bombPress(false, false, true)).toBe('set');
  });

  it('throws the one held while walking, and sets it down standing still', () => {
    expect(bombPress(true, true, true)).toBe('throw');
    expect(bombPress(true, true, false)).toBe('putDown');
  });
});
