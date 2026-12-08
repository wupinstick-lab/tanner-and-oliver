import { describe, expect, it } from 'vitest';
import {
  applyDamage,
  createHealth,
  createInvulnerability,
  flickerVisible,
  isDefeated,
  isInvulnerable,
  startInvulnerability,
  tickInvulnerability,
} from '../src/components/health';
import {
  bladeTargets,
  boxAtFeet,
  harmfulTouch,
  knockbackVelocity,
  rectsOverlap,
  reviveTeam,
  swordHitbox,
} from '../src/systems/combat';
import { hopVelocity, nextSlimeMode } from '../src/systems/slimeBrain';
import { createNewGameState } from '../src/core/GameState';
import { BOY_COMBAT } from '../src/data/combat';
import { ENEMIES, ENEMY_BRAINS } from '../src/data/enemies';

const sword = { reach: 14, width: 16, bodyCenterY: 8 };

describe('health', () => {
  it('takes damage and never goes below zero', () => {
    const h = createHealth(2);
    applyDamage(h, 1);
    expect(h.hp).toBe(1);
    expect(isDefeated(h)).toBe(false);
    applyDamage(h, 5);
    expect(h.hp).toBe(0);
    expect(isDefeated(h)).toBe(true);
  });

  it('counts invulnerability down with delta time', () => {
    const inv = createInvulnerability();
    expect(isInvulnerable(inv)).toBe(false);
    startInvulnerability(inv, 750);
    tickInvulnerability(inv, 500);
    expect(isInvulnerable(inv)).toBe(true);
    tickInvulnerability(inv, 300);
    expect(isInvulnerable(inv)).toBe(false);
    expect(inv.remainingMs).toBe(0);
  });

  it('flickers only while invulnerable', () => {
    const inv = createInvulnerability();
    expect(flickerVisible(inv, 60)).toBe(true);
    startInvulnerability(inv, 120);
    const seen = new Set<boolean>();
    for (let t = 0; t < 120; t += 10) {
      seen.add(flickerVisible(inv, 60));
      tickInvulnerability(inv, 10);
    }
    expect(seen).toEqual(new Set([true, false]));
    expect(flickerVisible(inv, 60)).toBe(true);
  });
});

describe('swordHitbox', () => {
  const feet = { x: 100, y: 100 };
  const centre = (r: { x: number; y: number; width: number; height: number }) => ({
    x: r.x + r.width / 2,
    y: r.y + r.height / 2,
  });

  it('sits in front of the boy for every facing', () => {
    const body = { x: feet.x, y: feet.y - sword.bodyCenterY };
    expect(centre(swordHitbox(feet.x, feet.y, 'right', sword)).x).toBeGreaterThan(body.x);
    expect(centre(swordHitbox(feet.x, feet.y, 'left', sword)).x).toBeLessThan(body.x);
    expect(centre(swordHitbox(feet.x, feet.y, 'down', sword)).y).toBeGreaterThan(body.y);
    expect(centre(swordHitbox(feet.x, feet.y, 'up', sword)).y).toBeLessThan(body.y);
  });

  it('is mirrored left/right', () => {
    const r = swordHitbox(feet.x, feet.y, 'right', sword);
    const l = swordHitbox(feet.x, feet.y, 'left', sword);
    expect(l.width).toBe(r.width);
    expect(feet.x - l.x).toBe(r.x + r.width - feet.x);
  });

  it('hits a slime right in front but not one behind', () => {
    const { width, height } = ENEMIES.slime.hurtbox;
    const inFront = boxAtFeet(feet.x + 14, feet.y, width, height);
    const behind = boxAtFeet(feet.x - 24, feet.y, width, height);
    const hit = swordHitbox(feet.x, feet.y, 'right', sword);
    expect(rectsOverlap(hit, inFront)).toBe(true);
    expect(rectsOverlap(hit, behind)).toBe(false);
  });
});

describe('rectsOverlap', () => {
  it('does not count boxes that only touch edges', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    expect(rectsOverlap(a, { x: 10, y: 0, width: 5, height: 5 })).toBe(false);
    expect(rectsOverlap(a, { x: 9, y: 9, width: 5, height: 5 })).toBe(true);
  });
});

describe('enemy touch and blade checks', () => {
  const box = { x: 0, y: 0, width: 10, height: 10 };
  const near = { hurtbox: { x: 5, y: 5, width: 10, height: 10 }, canHurt: true };
  const stunned = { hurtbox: { x: 5, y: 5, width: 10, height: 10 }, canHurt: false };
  const far = { hurtbox: { x: 50, y: 50, width: 10, height: 10 }, canHurt: true };

  it('finds an enemy touching the leader, skipping stunned and faraway ones', () => {
    expect(harmfulTouch([stunned, far, near], box)).toBe(near);
    expect(harmfulTouch([stunned, far], box)).toBeUndefined();
  });

  it('hits every enemy under the blade, even stunned ones, but each only once per swing', () => {
    expect(bladeTargets([near, stunned, far], box, new Set())).toEqual([near, stunned]);
    expect(bladeTargets([near, stunned, far], box, new Set([near]))).toEqual([stunned]);
  });
});

describe('knockbackVelocity', () => {
  it('pushes straight away from the attacker at the given speed', () => {
    const v = knockbackVelocity({ x: 0, y: 0 }, { x: 3, y: 4 }, 100);
    expect(v.x).toBeCloseTo(60);
    expect(v.y).toBeCloseTo(80);
  });

  it('pushes down when both are on the same spot', () => {
    expect(knockbackVelocity({ x: 5, y: 5 }, { x: 5, y: 5 }, 100)).toEqual({ x: 0, y: 100 });
  });
});

describe('boy combat data', () => {
  it('makes Tanner hit harder and further than Oliver (STORY.md)', () => {
    expect(BOY_COMBAT.tanner.damage).toBeGreaterThan(BOY_COMBAT.oliver.damage);
    expect(BOY_COMBAT.tanner.knockbackSpeed).toBeGreaterThan(BOY_COMBAT.oliver.knockbackSpeed);
  });

  it('lets Tanner beat a slime in one hit and Oliver in two', () => {
    const hitsNeeded = (damage: number) => Math.ceil(ENEMIES.slime.maxHp / damage);
    expect(hitsNeeded(BOY_COMBAT.tanner.damage)).toBe(1);
    expect(hitsNeeded(BOY_COMBAT.oliver.damage)).toBe(2);
  });
});

describe('reviveTeam', () => {
  it('refills the hearts and moves the boys to the spawn point', () => {
    const state = createNewGameState();
    state.hp = 0;
    state.position = { x: 5, y: 5 };
    reviveTeam(state, { x: 160, y: 120 });
    expect(state.hp).toBe(state.maxHp);
    expect(state.position).toEqual({ x: 160, y: 120 });
  });
});

describe('slime brain', () => {
  const range = { chaseRadius: 64, giveUpRadius: 112 };

  it('starts chasing when the leader comes close', () => {
    expect(nextSlimeMode('wander', 100, range)).toBe('wander');
    expect(nextSlimeMode('wander', 60, range)).toBe('chase');
  });

  it('keeps chasing until the leader is clearly far away', () => {
    expect(nextSlimeMode('chase', 100, range)).toBe('chase');
    expect(nextSlimeMode('chase', 120, range)).toBe('wander');
  });

  it('hops straight at the leader while chasing', () => {
    const v = hopVelocity('chase', { x: 0, y: -50 }, 45, () => 0);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(-45);
  });

  it('hops at the same speed in a random direction while wandering', () => {
    const v = hopVelocity('wander', { x: 0, y: -50 }, 45, () => 0.25);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(45);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(45);
  });
});

describe('enemy data', () => {
  it('gives every enemy a known brain', () => {
    for (const def of Object.values(ENEMIES)) expect(ENEMY_BRAINS).toContain(def.brain);
  });

  it('keeps the slime a hopper', () => {
    expect(ENEMIES.slime.brain).toBe('hopper');
  });
});
