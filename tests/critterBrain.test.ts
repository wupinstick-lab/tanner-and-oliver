import { describe, expect, it } from 'vitest';
import { CRAB, GULL } from '../src/data/critters';
import {
  newCrab,
  newGull,
  stepCrab,
  stepGull,
  type CrabState,
  type GullState,
} from '../src/systems/critterBrain';

const FRAME = 1000 / 60;
const FAR = { x: 1000, y: 1000 };

describe('crabs', () => {
  const area = { x: 100, y: 96, width: 60, height: 8 };
  const run = (crab: CrabState, boy: { x: number; y: number }, ms: number) => {
    const seen = [crab];
    for (let t = 0; t < ms; t += FRAME) {
      crab = stepCrab(crab, FRAME, boy, area, CRAB, () => 0.3);
      seen.push(crab);
    }
    return seen;
  };

  it('strolls and rests by turns, never leaving its strip', () => {
    const seen = run(newCrab(area), FAR, 20_000);
    expect(seen.some((c) => c.direction === 0 && c.leftMs > 0)).toBe(true);
    expect(seen.some((c) => c.direction !== 0)).toBe(true);
    expect(seen.every((c) => !c.scurrying && c.x >= 100 && c.x <= 160)).toBe(true);
  });

  it('scurries away from the boy on whichever side he comes from', () => {
    expect(run(newCrab(area), { x: 115, y: 100 }, 100).at(-1)!.x).toBeGreaterThan(130);
    expect(run(newCrab(area), { x: 145, y: 100 }, 100).at(-1)!.x).toBeLessThan(130);
  });

  it('runs back past a boy who corners it, rather than jittering at the edge', () => {
    const seen = run({ ...newCrab(area), x: 158 }, { x: 140, y: 100 }, 1000);
    expect(seen.some((c) => c.x < 130)).toBe(true);
    let turns = 0;
    for (let i = 2; i < seen.length; i++) {
      if (seen[i]?.direction !== seen[i - 1]?.direction) turns++;
    }
    expect(turns).toBeLessThanOrEqual(2);
  });
});

describe('gull', () => {
  const perch = { x: 180, y: 180 };
  const room = { widthPx: 320, heightPx: 352 };
  const run = (gull: GullState, boy: { x: number; y: number }, ms: number) => {
    const seen = [gull];
    for (let t = 0; t < ms; t += FRAME) {
      gull = stepGull(gull, FRAME, boy, perch, room, GULL);
      seen.push(gull);
    }
    return seen;
  };

  it('sits still while nobody is near', () => {
    expect(run(newGull(perch), FAR, 3000).at(-1)).toEqual(newGull(perch));
  });

  it('flies off away from the boy, up and out of the room', () => {
    const seen = run(newGull(perch), { x: 160, y: 190 }, 5000);
    expect(seen.at(-1)!.mode).toBe('away');
    expect(seen.at(-1)!.x).toBeGreaterThan(perch.x);
    expect(Math.max(...seen.map((g) => g.height))).toBe(GULL.height);
  });

  it('stays away while the boy waits at its perch, and lands again once he has gone', () => {
    const away = run(newGull(perch), { x: 160, y: 190 }, 30_000).at(-1)!;
    expect(away.mode).toBe('away');
    const seen = run(away, FAR, 6000);
    expect(seen.at(-1)).toMatchObject({ mode: 'perched', ...perch, height: 0 });
    // It glides down rather than dropping the last bit.
    const landing = seen.findIndex((g) => g.mode === 'perched');
    expect(seen[landing - 1]!.height).toBeLessThan(3);
  });

  it('turns away again if he comes back before it lands', () => {
    const coming: GullState = { ...newGull(perch), mode: 'returning', x: 260, y: 120, height: 36 };
    expect(run(coming, { x: 175, y: 185 }, 100).at(-1)!.mode).toBe('leaving');
  });
});
