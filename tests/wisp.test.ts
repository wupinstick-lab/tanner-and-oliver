import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { LOOT_TABLES } from '../src/data/loot';
import { LIGHT_KINDS } from '../src/data/lighting';
import { PLACEHOLDER_TEXTURES } from '../src/data/placeholderArt';
import { bladeTargets, harmfulTouch } from '../src/systems/combat';
import {
  cycleStartMs,
  driftVelocity,
  fadeCycleMs,
  inBoyLight,
  wispPhase,
} from '../src/systems/wispBrain';

const WISP = ENEMIES.fog_wisp;

describe('fog wisp fade cycle', () => {
  const cycle = fadeCycleMs(WISP);

  it('is shown, fades out, stays faded, then fades back in', () => {
    expect(wispPhase(0, WISP)).toEqual({ phase: 'shown', alpha: 1 });
    expect(wispPhase(WISP.shownMs + WISP.fadeMs / 2, WISP)).toEqual({
      phase: 'fading',
      alpha: 0.5,
    });
    expect(wispPhase(WISP.shownMs + WISP.fadeMs + 1, WISP)).toEqual({ phase: 'faded', alpha: 0 });
    const appearing = wispPhase(cycle - WISP.fadeMs / 4, WISP);
    expect(appearing.phase).toBe('appearing');
    expect(appearing.alpha).toBeCloseTo(0.75);
  });

  it('repeats, and never shows more than whole or less than nothing', () => {
    expect(wispPhase(cycle + 10, WISP)).toEqual(wispPhase(10, WISP));
    for (let ms = 0; ms < cycle * 2; ms += 37) {
      const { alpha } = wispPhase(ms, WISP);
      expect(alpha).toBeGreaterThanOrEqual(0);
      expect(alpha).toBeLessThanOrEqual(1);
    }
  });

  it('is shown for most of the cycle, so there is time to hit it', () => {
    expect(WISP.shownMs).toBeGreaterThan(cycle / 2);
  });

  it('starts wisps placed apart at different points of the cycle', () => {
    const a = cycleStartMs(100, 60, WISP);
    const b = cycleStartMs(180, 60, WISP);
    expect(a).not.toBe(b);
    for (const start of [a, b]) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start).toBeLessThan(cycle);
    }
  });
});

describe('fog wisp drift', () => {
  it('heads for the leader, swaying no faster than its sway allows', () => {
    const v = driftVelocity({ x: 0, y: 0 }, { x: 100, y: 0 }, WISP.driftSpeed, 0, 4, 900);
    expect(v.x).toBeCloseTo(WISP.driftSpeed);
    const side = ((4 * Math.PI * 2) / 900) * 1000;
    expect(Math.abs(v.y)).toBeCloseTo(side);
  });

  it('is slower than a walking boy, so the boys can get away', () => {
    expect(WISP.driftSpeed).toBeLessThan(60);
  });
});

describe('the lantern light on a wisp', () => {
  const leader = { x: 100, y: 100, radius: LIGHT_KINDS.leader.radius };

  it('is in the light inside the circle, out of it beyond', () => {
    expect(inBoyLight({ x: 100 + LIGHT_KINDS.leader.radius - 1, y: 100 }, [leader])).toBe(true);
    expect(inBoyLight({ x: 100 + LIGHT_KINDS.leader.radius + 1, y: 100 }, [leader])).toBe(false);
  });

  it('has no light at all without the lantern', () => {
    expect(inBoyLight({ x: 100, y: 100 }, [])).toBe(false);
  });
});

describe('blows and a wisp they pass through', () => {
  const box = { x: 0, y: 0, width: 14, height: 14 };
  const blade = { x: 4, y: 4, width: 14, height: 14 };

  it('the blade misses one out of the light, and hits one in it', () => {
    const unlit = { hurtbox: box, canHurt: true, passesThrough: true };
    const lit = { hurtbox: box, canHurt: true, passesThrough: false };
    expect(bladeTargets([unlit], blade, new Set())).toEqual([]);
    expect(bladeTargets([lit], blade, new Set())).toEqual([lit]);
  });

  it('only hurts the boys while it can', () => {
    const faded = { hurtbox: box, canHurt: false, passesThrough: true };
    expect(harmfulTouch([faded], blade)).toBeUndefined();
  });
});

describe('fog wisp data', () => {
  it('has its loot table, a glow and its placeholder picture', () => {
    expect(WISP.brain).toBe('drifter');
    expect(LOOT_TABLES[WISP.loot]).toBeDefined();
    expect(WISP.glow).toBe('violet');
    expect(PLACEHOLDER_TEXTURES.map((t) => t.key)).toContain(WISP.sheets.idle);
  });

  it('takes one Tanner hit or two Oliver hits, and half a heart on touch', () => {
    expect(WISP.maxHp).toBe(2);
    expect(WISP.contactDamage).toBe(1);
  });
});
