import { describe, expect, it } from 'vitest';
import { BOLT_DAMAGE } from '../src/data/bolts';
import { BOY_COMBAT, SWORD_REACH } from '../src/data/combat';
import { OLIVER_SPEED, TANNER_SPEED } from '../src/data/constants';
import { ENEMIES } from '../src/data/enemies';
import { LOOT_TABLES } from '../src/data/loot';
import { SPRITE_SHEETS } from '../src/data/sprites';
import { hoverVelocity, startPuffClock } from '../src/systems/zapperBrain';

const PUFF = ENEMIES.storm_puff;
const HOME = { x: 200, y: 100 };

/** Where it ends up after hovering for `ms` with the leader standing still at `target`. */
function hover(from: { x: number; y: number }, target: { x: number; y: number }, ms: number) {
  const at = { ...from };
  let furthest = 0;
  for (let t = 0; t < ms; t += 16) {
    const v = hoverVelocity(at, HOME, target, PUFF);
    at.x += (v.x * 16) / 1000;
    at.y += (v.y * 16) / 1000;
    furthest = Math.max(furthest, Math.hypot(at.x - HOME.x, at.y - HOME.y));
  }
  return { at, furthest };
}

describe('storm puff hovering', () => {
  it('backs off from a boy who comes close, and comes nearer one further off', () => {
    const close = hoverVelocity(HOME, HOME, { x: HOME.x - PUFF.keepAway + 5, y: HOME.y }, PUFF);
    expect(close.x).toBe(PUFF.hoverSpeed);
    expect(close.y).toBeCloseTo(0);
    const far = hoverVelocity(HOME, HOME, { x: HOME.x - PUFF.comeWithin - 5, y: HOME.y }, PUFF);
    expect(far.x).toBe(-PUFF.hoverSpeed);
  });

  it('hangs still at a good distance, or when he is too far to notice', () => {
    const still = { x: 0, y: 0 };
    const between = (PUFF.keepAway + PUFF.comeWithin) / 2;
    expect(hoverVelocity(HOME, HOME, { x: HOME.x + between, y: HOME.y }, PUFF)).toEqual(still);
    const away = HOME.x + PUFF.noticeRadius + 1;
    expect(hoverVelocity(HOME, HOME, { x: away, y: HOME.y }, PUFF)).toEqual(still);
  });

  it('never leaves its spot by more than its roam radius', () => {
    for (let a = 0; a < 360; a += 30) {
      for (const distance of [0, 20, 50, 120]) {
        const r = (a * Math.PI) / 180;
        const boy = { x: HOME.x + Math.cos(r) * distance, y: HOME.y + Math.sin(r) * distance };
        expect(hover(HOME, boy, 8000).furthest).toBeLessThanOrEqual(PUFF.roamRadius + 1);
      }
    }
  });

  it('comes home after being knocked away', () => {
    const { at } = hover({ x: HOME.x + 60, y: HOME.y }, { x: HOME.x + 600, y: HOME.y }, 5000);
    expect(Math.hypot(at.x - HOME.x, at.y - HOME.y)).toBeLessThanOrEqual(PUFF.roamRadius + 2);
  });
});

describe('storm puff numbers', () => {
  it('is beaten by one bounced zap, one of Tanner’s hits or two of Oliver’s', () => {
    expect(Math.ceil(PUFF.maxHp / BOLT_DAMAGE)).toBe(1);
    expect(Math.ceil(PUFF.maxHp / BOY_COMBAT.tanner.damage)).toBe(1);
    expect(Math.ceil(PUFF.maxHp / BOY_COMBAT.oliver.damage)).toBe(2);
  });

  it('is slower than the boys, who can catch one over floor', () => {
    expect(PUFF.hoverSpeed).toBeLessThan(Math.min(TANNER_SPEED, OLIVER_SPEED));
    expect(PUFF.keepAway).toBeGreaterThan(SWORD_REACH);
  });

  it('always swells up in full first, and puffs placed apart take turns', () => {
    const a = startPuffClock({ x: 160, y: 92 }, PUFF.warnMs, PUFF.zapEveryMs);
    const b = startPuffClock({ x: 256, y: 88 }, PUFF.warnMs, PUFF.zapEveryMs);
    for (const { waitMs } of [a, b]) {
      expect(waitMs).toBeGreaterThanOrEqual(PUFF.warnMs);
      expect(waitMs).toBeLessThan(PUFF.warnMs + PUFF.zapEveryMs);
    }
    expect(a.waitMs).not.toBe(b.waitMs);
  });

  it('has lit right up by the time it zaps', () => {
    const charge = SPRITE_SHEETS.find((s) => s.key === PUFF.sheets.charge)!;
    expect((charge.frames / charge.fps) * 1000).toBeLessThanOrEqual(PUFF.warnMs);
  });

  it('has its sheets and a loot table', () => {
    const sheets = SPRITE_SHEETS.map((s) => s.key);
    for (const key of Object.values(PUFF.sheets)) expect(sheets).toContain(key);
    expect(LOOT_TABLES[PUFF.loot]).toBeDefined();
  });
});
