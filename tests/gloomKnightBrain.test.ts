import { describe, expect, it } from 'vitest';
import { GLOOM_KNIGHT as DEF } from '../src/data/bosses';
import type { Point } from '../src/systems/dash';
import {
  GloomKnightBrain,
  facingTo,
  helmetRest,
  swingArea,
  type GloomKnightAction,
} from '../src/systems/gloomKnightBrain';

const START = { x: 160, y: 80 };
const NEAR = { x: 160, y: 100 };
const FAR = { x: 160, y: 300 };
const STEP_MS = 10;
const NO_PUSH = { x: 0, y: 0 };

/** The brain with a body that goes where it asks, in a room with no walls. */
class Fight {
  readonly brain = new GloomKnightBrain(START);
  feet: Point = { ...START };
  leader: Point = NEAR;

  step(): void {
    this.brain.update(STEP_MS, { leader: this.leader, feet: this.feet });
    const { velocity, slideTo } = this.brain;
    this.feet = slideTo ?? {
      x: this.feet.x + (velocity.x * STEP_MS) / 1000,
      y: this.feet.y + (velocity.y * STEP_MS) / 1000,
    };
  }

  /** Runs until he's doing `action`; returns how long it took. */
  until(action: GloomKnightAction, maxMs = 30_000): number {
    let ms = 0;
    while (this.brain.action !== action && ms < maxMs) {
      this.step();
      ms += STEP_MS;
    }
    expect(this.brain.action).toBe(action);
    return ms;
  }

  run(ms: number): void {
    for (let t = 0; t < ms; t += STEP_MS) this.step();
  }

  hit(damage: number, { lit = true, blast = false } = {}) {
    return this.brain.hit({ damage, knockback: NO_PUSH, lit, blast });
  }

  /** Hits him while his sword is stuck until the fog comes out. */
  letTheFogOut(damage: number): void {
    this.leader = this.nearFront();
    while (this.brain.action !== 'open') {
      if (this.brain.action !== 'stuck') this.until('stuck');
      expect(this.hit(damage)).toBe('hurt');
    }
    this.until('fog');
  }

  /** ...and waits until it has risen. */
  letTheFogRise(damage: number): void {
    this.letTheFogOut(damage);
    this.run(DEF.fog.riseMs);
  }

  /** A spot he can reach with a swing. */
  nearFront(): Point {
    return { x: this.feet.x, y: this.feet.y + 20 };
  }
}

describe('the Gloom Knight in his armour', () => {
  it('turns to the leader and clanks after him', () => {
    expect(facingTo(START, { x: 100, y: 90 })).toBe('left');
    expect(facingTo(START, { x: 170, y: 20 })).toBe('up');
    const f = new Fight();
    f.leader = FAR;
    // He rests first, harmless.
    f.run(DEF.restMs - 50);
    expect(f.feet).toEqual(START);
    expect(f.brain.touchHurts).toBe(false);
    f.run(50);
    f.run(1000);
    expect(f.feet.y - START.y).toBeCloseTo(DEF.walkSpeed, 0);
    expect(f.brain.action).toBe('walk');
    expect(f.brain.touchHurts).toBe(true);
  });

  it('only swings at someone his sword can reach, with a long warning', () => {
    const f = new Fight();
    f.until('windup');
    // Stepping round him to get out of the way is safe.
    expect(f.brain.touchHurts).toBe(false);
    expect(f.until('swing')).toBeGreaterThanOrEqual(DEF.swing.warnMs - STEP_MS);
    const strip = f.brain.swingStrip!;
    expect(strip).toEqual(swingArea(f.feet, 'down', DEF.swing));
    expect(strip.y + strip.height).toBe(f.feet.y + DEF.swing.length);
  });

  it("doesn't turn once the sword is up, so a side step gets out of the way", () => {
    const f = new Fight();
    f.until('windup');
    f.leader = { x: f.feet.x + 30, y: f.feet.y };
    f.until('swing');
    expect(f.brain.facing).toBe('down');
  });

  it('shrugs off blows except while his sword is stuck in the floor', () => {
    const f = new Fight();
    for (const action of ['walk', 'windup', 'swing'] as const) {
      f.until(action);
      expect(f.hit(2)).toBe('blocked');
    }
    f.until('stuck');
    expect(f.brain.touchHurts).toBe(false);
    expect(f.hit(2)).toBe('hurt');
    expect(f.brain.hp).toBe(DEF.maxHp - 2);
    f.until('pull');
    expect(f.hit(2)).toBe('blocked');
  });

  it('staggers from a bomb, unhurt, and then blows get through', () => {
    const f = new Fight();
    expect(f.hit(2, { blast: true })).toBe('blocked');
    expect(f.brain.hp).toBe(DEF.maxHp);
    expect(f.brain.action).toBe('stagger');
    expect(f.hit(1)).toBe('hurt');
  });

  it("isn't held by the boomerang", () => {
    expect(new Fight().brain.hold(1000, true)).toBe(false);
  });
});

describe('the fog', () => {
  it('pours out after a few hits and leaves the armour standing', () => {
    const f = new Fight();
    f.letTheFogOut(1);
    expect(f.brain.hp).toBe(DEF.maxHp - DEF.fogAfterDamage);
    const armour = { ...f.brain.stand };
    f.leader = FAR;
    f.run(4000);
    expect(f.brain.stand).toEqual(armour);
    expect(f.feet.y).toBeGreaterThan(armour.y + 20);
  });

  it("slips away from the leader as it rises, and can't hurt or be hurt yet", () => {
    const f = new Fight();
    f.letTheFogOut(2);
    const from = { ...f.feet };
    f.leader = f.nearFront();
    f.run(DEF.fog.riseMs - 50);
    expect(from.y - f.feet.y).toBeGreaterThan(40);
    expect(f.brain.touchHurts).toBe(false);
    expect(f.hit(1)).toBe('blocked');
    f.run(60);
    expect(f.brain.touchHurts).toBe(true);
    expect(f.hit(1)).toBe('hurt');
  });

  it('is only solid in the lantern light, but a bomb always reaches it', () => {
    const f = new Fight();
    f.letTheFogRise(1);
    expect(f.hit(1, { lit: false })).toBe('blocked');
    expect(f.hit(1, { lit: true })).toBe('hurt');
    expect(f.hit(1, { lit: false, blast: true })).toBe('hurt');
  });

  it('is held still by the boomerang in the light', () => {
    const f = new Fight();
    f.letTheFogRise(1);
    f.leader = FAR;
    expect(f.brain.hold(1000, false)).toBe(false);
    expect(f.brain.hold(1000, true)).toBe(true);
    const at = { ...f.feet };
    f.run(900);
    expect(f.feet).toEqual(at);
    expect(f.brain.touchHurts).toBe(false);
  });

  it('slips back into the armour after a couple of hits, or after a while', () => {
    const f = new Fight();
    f.letTheFogOut(1);
    f.leader = FAR;
    f.run(1000);
    f.hit(DEF.fog.backAfterDamage);
    f.until('return', DEF.flinchMs + 50);
    f.until('close');
    const { x, y } = f.brain.stand;
    // Within a frame's move of it.
    expect(Math.hypot(f.feet.x - x, f.feet.y - y)).toBeLessThan(1);

    const g = new Fight();
    g.letTheFogOut(1);
    g.leader = FAR;
    expect(g.until('return')).toBeLessThanOrEqual(DEF.fog.outMs + STEP_MS);
  });

  it('makes him faster each time it goes back in, but never shortens the chance to hit', () => {
    const f = new Fight();
    const paces = [f.brain.pace];
    for (let round = 0; round < 2; round++) {
      f.letTheFogOut(1);
      f.until('walk');
      paces.push(f.brain.pace);
    }
    expect(paces[1]!).toBeLessThan(paces[0]!);
    expect(paces[2]!).toBeLessThan(paces[1]!);
    expect(paces[2]!).toBeGreaterThanOrEqual(DEF.fastestPace);
    f.leader = f.nearFront();
    f.until('stuck');
    expect(f.until('pull')).toBeGreaterThanOrEqual(DEF.swing.stuckMs - STEP_MS);
  });
});

describe('his helmet', () => {
  it("rolls to just short of the boys' feet, and always clear of the heap", () => {
    expect(helmetRest({ x: 100, y: 100 }, { x: 100, y: 180 }, 18, 26)).toEqual({ x: 100, y: 162 });
    expect(helmetRest({ x: 100, y: 100 }, { x: 90, y: 80 }, 18, 26)).toEqual({ x: 126, y: 100 });
    expect(helmetRest({ x: 100, y: 100 }, { x: 110, y: 100 }, 18, 26)).toEqual({ x: 74, y: 100 });
  });
});

describe('beating him', () => {
  /** Hits him whenever a blow would land; returns the number of hits. */
  function fightOut(damage: number): { hits: number; fogs: number } {
    const f = new Fight();
    let hits = 0;
    let fogs = 0;
    let before: GloomKnightAction = 'walk';
    for (let ms = 0; ms < 120_000 && f.brain.action !== 'defeated'; ms += STEP_MS) {
      f.leader = f.nearFront();
      f.step();
      if (f.brain.action === 'fog' && before !== 'fog') fogs += 1;
      before = f.brain.action;
      if ((f.brain.open || f.brain.action === 'fog') && f.brain.flinchMs <= 0) {
        if (f.hit(damage) !== 'blocked') hits += 1;
      }
    }
    expect(f.brain.action).toBe('defeated');
    expect(f.hit(damage)).toBe('blocked');
    return { hits, fogs };
  }

  it('takes Tanner 5 hits and Oliver 10, and both meet the fog', () => {
    const tanner = fightOut(2);
    const oliver = fightOut(1);
    expect(tanner.hits).toBe(5);
    expect(oliver.hits).toBe(10);
    expect(tanner.fogs).toBe(2);
    expect(oliver.fogs).toBe(2);
  });
});
