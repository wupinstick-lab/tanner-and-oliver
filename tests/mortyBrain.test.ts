import { describe, expect, it } from 'vitest';
import { MORTY as DEF } from '../src/data/bosses';
import {
  MortyBrain,
  REAL,
  torchesToBlow,
  type MortyAction,
  type MortyEvent,
} from '../src/systems/mortyBrain';

const HOME = { x: 160, y: 88 };
const STEP_MS = 10;

class Fight {
  readonly brain: MortyBrain;
  readonly events: MortyEvent[] = [];
  leader = { x: 160, y: 140 };
  torchesLit = true;
  slimes = 0;

  constructor(random: () => number = () => 0) {
    this.brain = new MortyBrain(HOME, DEF, random);
  }

  step(): void {
    const { leader, torchesLit, slimes } = this;
    this.brain.update(STEP_MS, { leader, torchesLit, slimes });
    for (const event of this.brain.takeEvents()) {
      this.events.push(event);
      if (event.kind === 'blow_out') this.torchesLit = false;
      if (event.kind === 'slime') this.slimes += 1;
    }
  }

  run(ms: number): void {
    for (let t = 0; t < ms; t += STEP_MS) this.step();
  }

  until(action: MortyAction, maxMs = 60_000): number {
    let ms = 0;
    for (; this.brain.action !== action && ms < maxMs; ms += STEP_MS) this.step();
    expect(this.brain.action).toBe(action);
    return ms;
  }

  of<K extends MortyEvent['kind']>(kind: K) {
    return this.events.filter((e): e is Extract<MortyEvent, { kind: K }> => e.kind === kind);
  }

  /** Knocks him down however this phase allows, then hits him `damage` at a time. */
  beatPhase(damage: number): number {
    const { phase } = this.brain;
    let spells = 0;
    while (this.brain.phase === phase && this.brain.action !== 'defeated') {
      spells += 1;
      if (phase === 'bolts') {
        this.until('cast');
        this.brain.hit(REAL, 'bolt');
      } else if (phase === 'copies') {
        this.until('ring');
        this.brain.hit(REAL, 'boomerang');
      } else {
        this.until('gloom');
        this.torchesLit = true;
        this.step();
      }
      expect(this.brain.action).toBe('dizzy');
      while (this.brain.action === 'dizzy') this.brain.hit(REAL, 'sword', damage);
    }
    return spells;
  }
}

describe('Morty, firing bolts', () => {
  it('fires one bolt, then two, then a fan of three, and starts over', () => {
    const fight = new Fight();
    const counts: number[] = [];
    for (let i = 0; i < 4; i++) {
      fight.until('cast');
      const before = fight.of('fire').length;
      fight.until('drift');
      counts.push(fight.of('fire').length - before);
    }
    expect(counts).toEqual([1, 2, 3, 1]);
    const [left, middle, right] = fight.of('fire').slice(3, 6);
    const dot = (a: { x: number; y: number }, b: typeof a) => a.x * b.x + a.y * b.y;
    for (const side of [left!, right!]) {
      expect(Math.hypot(side.dir.x, side.dir.y)).toBeCloseTo(1);
      expect(dot(side.dir, middle!.dir)).toBeCloseTo(Math.cos((22 * Math.PI) / 180));
    }
  });

  it('always warns with his hands before a bolt, and floats to a new spot each time', () => {
    const fight = new Fight(Math.random);
    fight.until('cast');
    const first = { ...fight.brain.real.at };
    expect(fight.brain.real.casting).toBe(true);
    expect(fight.of('fire')).toHaveLength(0);
    expect(fight.until('rest')).toBeGreaterThanOrEqual(DEF.castMs - STEP_MS);
    fight.until('drift');
    fight.until('cast');
    expect(fight.brain.real.at).not.toEqual(first);
  });

  it('is only brought down by a bounced bolt, and only hurt once he is down', () => {
    const fight = new Fight();
    fight.until('cast');
    for (const blow of ['sword', 'boomerang', 'blast'] as const) {
      expect(fight.brain.hit(REAL, blow, 2)).toBe('blocked');
      expect(fight.brain.action).toBe('cast');
    }
    fight.brain.hit(REAL, 'bolt', 2);
    expect(fight.brain.action).toBe('dizzy');
    expect(fight.brain.hp).toBe(DEF.maxHp);
    expect(fight.brain.hit(REAL, 'sword', 2)).toBe('hurt');
    expect(fight.brain.hp).toBe(DEF.maxHp - 2);
    // Left alone, he gets up and carries on.
    expect(fight.until('vanish')).toBeLessThanOrEqual(DEF.dizzyMs);
    fight.until('cast');
  });

  it('gets away once he has taken enough, and never skips a phase', () => {
    const fight = new Fight();
    fight.until('cast');
    fight.brain.hit(REAL, 'bolt');
    fight.brain.hit(REAL, 'sword', 2);
    fight.brain.hit(REAL, 'sword', 2);
    expect(fight.brain.action).toBe('vanish');
    expect(fight.brain.untouchable).toBe(true);
    fight.until('cast');
    fight.brain.hit(REAL, 'bolt');
    fight.brain.hit(REAL, 'sword', 4);
    expect(fight.brain.hp).toBe(10);
    expect(fight.brain.phase).toBe('copies');
    expect(fight.brain.action).toBe('tantrum');
  });
});

describe('Morty and his copies', () => {
  const copies = (random?: () => number) => {
    const fight = new Fight(random);
    fight.beatPhase(2);
    fight.until('ring');
    return fight;
  };

  it('makes a ring of four, each in a place of its own, and all of them fire', () => {
    const { brain } = copies(Math.random);
    expect(brain.figures.filter((f) => f.here)).toHaveLength(4);
    expect(new Set(brain.figures.map((f) => `${f.at.x},${f.at.y}`)).size).toBe(4);
    const again = copies();
    const before = again.of('fire').length;
    again.until('vanish');
    const shots = again.of('fire').slice(before);
    again.step();
    expect(new Set(shots.map((s) => s.figure)).size).toBe(4);
  });

  it('does not always fire first, so his turn does not give him away', () => {
    const firsts = new Set<number>();
    for (let i = 0; i < 60; i++) {
      const fight = copies(Math.random);
      const before = fight.of('fire').length;
      while (fight.of('fire').length === before) fight.step();
      firsts.add(fight.of('fire')[before]!.figure);
    }
    expect(firsts.size).toBe(4);
  });

  it('pops a copy whatever hits it; only the sword gets a bolt back, after a moment', () => {
    const fight = copies();
    fight.brain.hit(1, 'boomerang');
    fight.brain.hit(2, 'bolt');
    expect(fight.brain.figures.map((f) => f.here)).toEqual([true, false, false, true]);
    const before = fight.of('fire').length;
    fight.brain.hit(3, 'sword', 2);
    expect(fight.brain.hp).toBe(10);
    fight.run(DEF.ring.revengeMs - 2 * STEP_MS);
    expect(fight.of('fire').length).toBe(before);
    fight.run(3 * STEP_MS);
    expect(fight.of('fire').at(-1)).toMatchObject({ figure: 3 });
    expect(fight.brain.hit(3, 'sword', 2)).toBe('blocked');
  });

  it('is found by the boomerang, which sends the copies away', () => {
    const fight = copies();
    expect(fight.brain.hit(REAL, 'sword', 2)).toBe('blocked');
    expect(fight.brain.action).toBe('ring');
    fight.brain.hit(REAL, 'boomerang');
    expect(fight.brain.action).toBe('dizzy');
    expect(fight.brain.figures.map((f) => f.here)).toEqual([true, false, false, false]);
  });

  it('has Oliver point out the shadow once, if nobody has found him for a while', () => {
    const fight = copies();
    fight.run(60_000);
    const said = fight.of('say').filter((e) => e.line === 'shadow');
    expect(said).toHaveLength(1);
  });
});

describe('Morty and the Gloom', () => {
  const gloom = () => {
    const fight = new Fight();
    fight.beatPhase(2);
    fight.beatPhase(2);
    fight.until('gloom');
    return fight;
  };

  it('blows out every torch, and nothing hurts him in the dark', () => {
    const fight = gloom();
    expect(fight.of('blow_out')).toEqual([{ kind: 'blow_out' }]);
    expect(fight.brain.untouchable).toBe(true);
    for (const blow of ['sword', 'bolt', 'boomerang', 'blast'] as const) {
      fight.brain.hit(REAL, blow, 2);
    }
    expect(fight.brain.hp).toBe(5);
    expect(fight.brain.action).toBe('gloom');
  });

  it('calls in no more than two small slimes at a time, far from the leader', () => {
    const fight = gloom();
    fight.leader = { x: 60, y: 90 };
    fight.run(40_000);
    expect(fight.slimes).toBe(DEF.gloom.maxSlimes);
    for (const { at } of fight.of('slime')) expect(at.x).toBeGreaterThan(160);
  });

  it('is dazzled once the torches all burn; getting up, he blows out only two', () => {
    const fight = gloom();
    fight.torchesLit = true;
    fight.step();
    expect(fight.brain.action).toBe('dizzy');
    fight.brain.hit(REAL, 'sword', 2);
    expect(fight.brain.hp).toBe(3);
    fight.until('gloom');
    expect(fight.of('blow_out').at(-1)).toEqual({ kind: 'blow_out', count: 2 });
  });

  it('picks the torches furthest from the leader', () => {
    const torches = [0, 100, 200, 300].map((x) => ({ x, y: 0 }));
    expect(torchesToBlow(torches, { x: 10, y: 0 }, 2).map((t) => t.x)).toEqual([300, 200]);
    expect(torchesToBlow(torches, { x: 10, y: 0 })).toHaveLength(4);
  });
});

describe('the whole fight', () => {
  it.each([
    ['Tanner', 2],
    ['Oliver', 1],
  ])('is won by %s in two spells a phase', (_, damage) => {
    const fight = new Fight();
    expect([1, 2, 3].map(() => fight.beatPhase(damage))).toEqual([2, 2, 2]);
    expect(fight.brain.hp).toBe(0);
    expect(fight.brain.action).toBe('defeated');
    expect(fight.of('say').map((e) => e.line)).toEqual(['copies', 'gloom']);
  });
});
