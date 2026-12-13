import { describe, expect, it } from 'vitest';
import { KING_CROAKWART as DEF } from '../src/data/bosses';
import {
  CroakwartBrain,
  aimAt,
  hopHeight,
  hopTarget,
  inRing,
  onTongue,
  phaseFor,
  shockwaveRadius,
  tongueLength,
  type CroakwartEvent,
  type CroakwartView,
} from '../src/systems/croakwartBrain';

const ARENA = { x: 32, y: 48, width: 256, height: 96 };
const CENTRE = { x: 160, y: 96 };
const START = { x: 160, y: 64 };

function brain(): CroakwartBrain {
  return new CroakwartBrain(START, ARENA, CENTRE);
}

/** Runs the brain until `until` is true (in 10 ms steps), collecting what happened. */
function runUntil(
  b: CroakwartBrain,
  until: (b: CroakwartBrain) => boolean,
  view: CroakwartView = { leader: { x: 160, y: 140 }, slimes: 0 },
  maxMs = 60_000,
): CroakwartEvent[] {
  const events: CroakwartEvent[] = [];
  for (let t = 0; t < maxMs && !until(b); t += 10) events.push(...b.update(10, view));
  expect(until(b)).toBe(true);
  return events;
}

const kinds = (events: CroakwartEvent[]) => events.map((e) => e.kind);

/** Gets him puffed, stunned with the boomerang, and dizzy. */
function makeDizzy(b: CroakwartBrain, view?: CroakwartView): void {
  runUntil(b, (x) => x.action === 'puff', view);
  expect(b.boomerangHit()).toBe(true);
  expect(b.action).toBe('dizzy');
}

describe('King Croakwart, the rules', () => {
  it('moves through hop, tongue and grumpy as his hit points go down', () => {
    expect(phaseFor(12)).toBe('hop');
    expect(phaseFor(9)).toBe('hop');
    expect(phaseFor(8)).toBe('tongue');
    expect(phaseFor(5)).toBe('tongue');
    expect(phaseFor(4)).toBe('grumpy');
    expect(phaseFor(1)).toBe('grumpy');
  });

  it('hops at the leader, but no further than his hop and never out of the pond', () => {
    expect(hopTarget({ x: 100, y: 100 }, { x: 130, y: 140 }, 96, ARENA)).toEqual({
      x: 130,
      y: 140,
    });
    const far = hopTarget({ x: 100, y: 100 }, { x: 400, y: 100 }, 96, ARENA);
    expect(far).toEqual({ x: 196, y: 100 });
    expect(hopTarget({ x: 60, y: 60 }, { x: 0, y: 0 }, 96, ARENA)).toEqual({ x: 32, y: 48 });
  });

  it('aims straight at the leader, or down when he is right on top', () => {
    expect(aimAt({ x: 0, y: 0 }, { x: 0, y: 10 })).toEqual({ x: 0, y: 1 });
    expect(aimAt({ x: 0, y: 0 }, { x: -5, y: 0 })).toEqual({ x: -1, y: 0 });
    expect(aimAt({ x: 3, y: 3 }, { x: 3, y: 3 })).toEqual({ x: 0, y: 1 });
  });

  it('rises and falls in an arc through the hop', () => {
    expect(hopHeight(0, 28)).toBe(0);
    expect(hopHeight(0.5, 28)).toBe(28);
    expect(hopHeight(1, 28)).toBe(0);
    expect(hopHeight(0.25, 28)).toBe(hopHeight(0.75, 28));
  });

  it('shoots the tongue out, holds it, and pulls it back in', () => {
    const { outMs, holdMs, backMs, length } = DEF.tongue;
    expect(tongueLength(0, DEF.tongue)).toBe(0);
    expect(tongueLength(outMs / 2, DEF.tongue)).toBeCloseTo(length / 2);
    expect(tongueLength(outMs + holdMs / 2, DEF.tongue)).toBe(length);
    expect(tongueLength(outMs + holdMs + backMs / 2, DEF.tongue)).toBeCloseTo(length / 2);
    expect(tongueLength(outMs + holdMs + backMs, DEF.tongue)).toBe(0);
  });

  it('hits only what is along the tongue and within its width', () => {
    const mouth = { x: 100, y: 100 };
    const down = { x: 0, y: 1 };
    expect(onTongue(mouth, down, 50, 8, { x: 102, y: 140 })).toBe(true);
    expect(onTongue(mouth, down, 50, 8, { x: 106, y: 140 })).toBe(false);
    expect(onTongue(mouth, down, 50, 8, { x: 100, y: 160 })).toBe(false);
    expect(onTongue(mouth, down, 50, 8, { x: 100, y: 90 })).toBe(false);
  });

  it('sends a ring out that hurts on its band, not inside or outside it', () => {
    const { ms, radius } = DEF.shockwave;
    expect(shockwaveRadius(ms / 2, DEF.shockwave)).toBeCloseTo(radius / 2);
    expect(shockwaveRadius(ms, DEF.shockwave)).toBe(0);
    const c = { x: 0, y: 0 };
    expect(inRing(c, 20, 6, { x: 20, y: 0 })).toBe(true);
    expect(inRing(c, 20, 6, { x: 0, y: -22 })).toBe(true);
    expect(inRing(c, 20, 6, { x: 5, y: 0 })).toBe(false);
    expect(inRing(c, 20, 6, { x: 30, y: 0 })).toBe(false);
    expect(inRing(c, 0, 6, c)).toBe(false);
  });
});

describe('King Croakwart, the fight', () => {
  it('hops three times at the leader, then puffs his throat', () => {
    const b = brain();
    const events = runUntil(b, (x) => x.action === 'puff');
    const moves = kinds(events).filter((k) => ['crouch', 'hop', 'land', 'puff'].includes(k));
    expect(moves).toEqual([...Array(3).fill(['crouch', 'hop', 'land']).flat(), 'puff']);
  });

  it('shows where he will land before he hops, and lands there', () => {
    const b = brain();
    const leader = { x: 200, y: 120 };
    const events = runUntil(b, (x) => x.action === 'land', { leader, slimes: 0 });
    const crouch = events.find((e) => e.kind === 'crouch');
    const land = events.find((e) => e.kind === 'land');
    expect(crouch && 'target' in crouch && crouch.target).toEqual(leader);
    expect(land && 'at' in land && land.at).toEqual(leader);
    expect(b.feet).toEqual(leader);
  });

  it('is up in the air mid-hop, and touching him then does not hurt', () => {
    const b = brain();
    runUntil(b, (x) => x.action === 'air');
    runUntil(b, (x) => x.progress >= 0.5);
    expect(b.height).toBeGreaterThan(DEF.hop.height / 2);
    expect(b.touchHurts).toBe(false);
    runUntil(b, (x) => x.action === 'land');
    expect(b.height).toBe(0);
    expect(b.touchHurts).toBe(true);
  });

  it('shrugs off the sword and the boomerang until his throat is puffed', () => {
    const b = brain();
    expect(b.swordHit(2)).toBe('blocked');
    expect(b.boomerangHit()).toBe(false);
    runUntil(b, (x) => x.action === 'crouch');
    expect(b.boomerangHit()).toBe(false);
    expect(b.swordHit(2)).toBe('blocked');
    expect(b.hp).toBe(DEF.maxHp);
  });

  it('goes dizzy when the boomerang hits his puffed throat, and the sword hurts then', () => {
    const b = brain();
    makeDizzy(b);
    expect(b.update(10, { leader: START, slimes: 0 }).map((e) => e.kind)).toEqual([
      'deflate',
      'dizzy',
    ]);
    expect(b.touchHurts).toBe(false);
    expect(b.swordHit(2)).toBe('hurt');
    expect(b.hp).toBe(DEF.maxHp - 2);
    expect(b.flinchMs).toBe(DEF.flinchMs);
    expect(b.action).toBe('dizzy');
  });

  it('lets his throat go down again if nobody hits it', () => {
    const b = brain();
    runUntil(b, (x) => x.action === 'puff');
    const events = runUntil(b, (x) => x.action === 'crouch');
    expect(kinds(events)).toContain('deflate');
    expect(b.hp).toBe(DEF.maxHp);
  });

  it('gets over being dizzy and starts hopping again', () => {
    const b = brain();
    makeDizzy(b);
    const events = runUntil(b, (x) => x.action === 'crouch');
    expect(kinds(events)).toContain('recover');
  });

  it('starts the tongue phase on the big pad once he is down to 8', () => {
    const b = brain();
    makeDizzy(b);
    b.swordHit(2);
    b.swordHit(2);
    const hit = b.update(10, { leader: START, slimes: 0 });
    expect(hit).toContainEqual({ kind: 'phase', phase: 'tongue' });
    runUntil(b, (x) => x.action === 'land');
    expect(b.feet).toEqual(CENTRE);
    const events = runUntil(b, (x) => x.action === 'puff');
    expect(kinds(events).filter((k) => ['aim', 'croak'].includes(k))).toEqual([
      'aim',
      'croak',
      'aim',
    ]);
  });

  it('flashes before the tongue shoots, and aims it at the leader', () => {
    const b = brain();
    b.hp = 8;
    makeDizzy(b);
    const leader = { x: CENTRE.x, y: CENTRE.y + 40 };
    runUntil(b, (x) => x.action === 'aim', { leader, slimes: 0 });
    expect(b.aim).toEqual({ x: 0, y: 1 });
    expect(b.tongue).toBe(0);
    runUntil(b, (x) => x.action === 'tongue', { leader, slimes: 0 });
    runUntil(b, (x) => x.elapsed >= DEF.tongue.outMs + 10, { leader, slimes: 0 });
    expect(b.tongue).toBe(DEF.tongue.length);
  });

  it('croaks out slimes, but never more than three on the floor', () => {
    const counts = [0, 2, 3].map((slimes) => {
      const b = brain();
      b.hp = 8;
      makeDizzy(b);
      const events = runUntil(b, (x) => x.action === 'croak', { leader: START, slimes });
      const croak = events.find((e) => e.kind === 'croak');
      return croak && 'count' in croak ? croak.count : -1;
    });
    expect(counts).toEqual([2, 1, 0]);
  });

  it('is quicker when grumpy: hop, tongue, hop, and a shorter puff', () => {
    const b = brain();
    b.hp = 4;
    makeDizzy(b);
    const events = runUntil(b, (x) => x.action === 'puff');
    expect(kinds(events).filter((k) => ['crouch', 'aim', 'puff'].includes(k))).toEqual([
      'crouch',
      'aim',
      'crouch',
      'puff',
    ]);
    const puff = events.find((e) => e.kind === 'puff');
    expect(puff && 'ms' in puff && puff.ms).toBe(DEF.grumpyPuffMs);

    const calm = brain();
    runUntil(calm, (x) => x.action === 'crouch');
    runUntil(b, (x) => x.action === 'crouch');
    expect(b.elapsed).toBe(0);
    const grumpyWarn = runFor(b);
    const calmWarn = runFor(calm);
    expect(grumpyWarn).toBeLessThan(calmWarn);
  });

  it('is beaten at 0 hit points and then does nothing more', () => {
    const b = brain();
    b.hp = 2;
    makeDizzy(b);
    expect(b.swordHit(2)).toBe('defeated');
    expect(b.update(10, { leader: START, slimes: 0 })).toContainEqual({ kind: 'defeated' });
    expect(b.action).toBe('defeated');
    expect(b.touchHurts).toBe(false);
    expect(b.update(60_000, { leader: START, slimes: 0 })).toEqual([]);
    expect(b.swordHit(2)).toBe('blocked');
    expect(b.boomerangHit()).toBe(false);
  });
});

/** How long the current move lasts from here (ms). */
function runFor(b: CroakwartBrain): number {
  const action = b.action;
  let ms = 0;
  while (b.action === action && ms < 10_000) {
    b.update(10, { leader: START, slimes: 0 });
    ms += 10;
  }
  return ms;
}
