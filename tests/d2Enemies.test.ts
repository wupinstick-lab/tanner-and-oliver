import { describe, expect, it } from 'vitest';
import { blowLands, clearLine, lineUp } from '../src/systems/beetleBrain';
import { flyHeight, headingTo, swoopMs, swoopVelocity } from '../src/systems/batBrain';
import { splitSpots } from '../src/systems/slimeBrain';
import { ENEMIES } from '../src/data/enemies';
import { LOOT_TABLES } from '../src/data/loot';
import { SPRITE_SHEETS } from '../src/data/sprites';
import { seenInLight } from '../src/systems/lighting';

describe('rock beetle', () => {
  it('charges only at a target in its row or column, within range', () => {
    expect(lineUp({ x: 60, y: 3 }, 6, 96)).toBe('right');
    expect(lineUp({ x: -40, y: -5 }, 6, 96)).toBe('left');
    expect(lineUp({ x: 2, y: 80 }, 6, 96)).toBe('down');
    expect(lineUp({ x: -6, y: -30 }, 6, 96)).toBe('up');
    expect(lineUp({ x: 40, y: 20 }, 6, 96)).toBeUndefined();
    expect(lineUp({ x: 120, y: 0 }, 6, 96)).toBeUndefined();
  });

  it('turns blows aside until dizzy or its shell is broken; a blast always lands', () => {
    expect(blowLands({ shellBroken: false, dizzy: false, blast: false })).toBe(false);
    expect(blowLands({ shellBroken: false, dizzy: true, blast: false })).toBe(true);
    expect(blowLands({ shellBroken: true, dizzy: false, blast: false })).toBe(true);
    expect(blowLands({ shellBroken: false, dizzy: false, blast: true })).toBe(true);
  });

  it('only sees the leader when no wall stands between them', () => {
    const wallAt100 = (x: number) => x < 96 || x > 104;
    expect(clearLine({ x: 0, y: 0 }, { x: 80, y: 0 }, 8, wallAt100)).toBe(true);
    expect(clearLine({ x: 0, y: 0 }, { x: 160, y: 0 }, 8, wallAt100)).toBe(false);
  });
});

describe('bats', () => {
  it('swoop along their heading at speed, swaying side to side', () => {
    const v0 = swoopVelocity({ x: 1, y: 0 }, 100, 0, 6, 400);
    expect(v0.x).toBeCloseTo(100);
    expect(Math.abs(v0.y)).toBeGreaterThan(0);
    const quarter = swoopVelocity({ x: 1, y: 0 }, 100, 100, 6, 400);
    expect(quarter.y).toBeCloseTo(0);
    const half = swoopVelocity({ x: 1, y: 0 }, 100, 200, 6, 400);
    expect(Math.sign(half.y)).toBe(-Math.sign(v0.y));
  });

  it('aim at the target and fly a little past it', () => {
    expect(headingTo({ x: 0, y: 0 }, { x: 3, y: 4 })).toEqual({ x: 0.6, y: 0.8 });
    expect(headingTo({ x: 5, y: 5 }, { x: 5, y: 5 })).toEqual({ x: 0, y: 1 });
    expect(swoopMs({ x: 0, y: 0 }, { x: 30, y: 40 }, 100, 50)).toBeCloseTo(1000);
  });

  it("show in the dark only in the boys' light, fading out just beyond it", () => {
    expect(seenInLight(30, 44, 16)).toBe(1);
    expect(seenInLight(52, 44, 16)).toBe(0.5);
    expect(seenInLight(70, 44, 16)).toBe(0);
  });

  it('bob gently around their flying height', () => {
    expect(flyHeight(8, 2, 0, 800)).toBe(8);
    expect(flyHeight(8, 2, 200, 800)).toBe(10);
  });
});

describe('Gloom slime', () => {
  it('splits into small slimes spread either side of where it stood', () => {
    expect(splitSpots({ x: 100, y: 50 }, 2, 12)).toEqual([
      { x: 94, y: 50 },
      { x: 106, y: 50 },
    ]);
  });

  it('splits into an enemy that exists and does not split again', () => {
    const into = ENEMIES[ENEMIES.gloom_slime.split.into];
    expect(into.brain).toBe('hopper');
    expect('split' in into).toBe(false);
    expect(into.maxHp).toBe(1);
  });
});

describe('Dungeon 2 enemy data', () => {
  const sheetKeys = new Set(SPRITE_SHEETS.map((s) => s.key));
  const ids = [
    'gloom_slime',
    'gloom_slime_small',
    'rock_beetle',
    'crystal_bat',
    'dusk_bat',
  ] as const;

  it.each(ids)('%s has its sheets and a loot table', (id) => {
    const def = ENEMIES[id];
    for (const key of Object.values(def.sheets)) expect(sheetKeys.has(key)).toBe(true);
    expect(LOOT_TABLES[def.loot]).toBeDefined();
  });
});
