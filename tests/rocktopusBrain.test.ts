import { describe, expect, it } from 'vitest';
import { ROCKTOPUS as DEF } from '../src/data/bosses';
import {
  RocktopusBrain,
  nearestHoles,
  rocktopusPhase,
  shotPoint,
  sweepArea,
  tentacleArea,
  type RocktopusEvent,
  type RocktopusView,
  type Tentacle,
} from '../src/systems/rocktopusBrain';

const POOL = { x: 160, y: 48 };
const HOLES = [
  { x: 80, y: 112 },
  { x: 160, y: 120 },
  { x: 240, y: 112 },
];
const FLOOR = { left: 16, right: 304 };
const LEADER = { x: 100, y: 130 };

function brain(): RocktopusBrain {
  return new RocktopusBrain(POOL, HOLES, FLOOR);
}

/** Runs the brain until `until` is true (in 10 ms steps), collecting what happened. */
function runUntil(
  b: RocktopusBrain,
  until: (b: RocktopusBrain) => boolean,
  view: RocktopusView = { leader: LEADER },
  maxMs = 60_000,
): RocktopusEvent[] {
  const events: RocktopusEvent[] = [];
  for (let t = 0; t < maxMs && !until(b); t += 10) events.push(...b.update(10, view));
  expect(until(b)).toBe(true);
  return events;
}

const kinds = (events: RocktopusEvent[]) => events.map((e) => e.kind);

/** Blasts every plate off him and waits until he's dizzy on the shore. */
function beachHim(b: RocktopusBrain): RocktopusEvent[] {
  for (let i = 0; i < DEF.plates; i++) expect(b.blast(true, () => false)).toBe(true);
  return runUntil(b, (x) => x.action === 'dizzy');
}

describe('rocktopus phases', () => {
  it('slams, then throws rocks, then squirts ink as his hit points go down', () => {
    expect(rocktopusPhase(DEF.maxHp)).toBe('slam');
    expect(rocktopusPhase(DEF.rocksAtHp)).toBe('rocks');
    expect(rocktopusPhase(DEF.inkAtHp)).toBe('ink');
    expect(rocktopusPhase(1)).toBe('ink');
  });
});

describe('his tentacles', () => {
  it('come up out of the two holes nearest the leader', () => {
    expect(nearestHoles(HOLES, LEADER, 2)).toEqual([HOLES[0], HOLES[1]]);
    const b = brain();
    const events = runUntil(b, (x) => x.action === 'slam');
    const crack = events.find((e) => e.kind === 'crack');
    expect(crack).toEqual({ kind: 'crack', holes: [HOLES[0], HOLES[1]] });
    expect(b.tentacles.map((t) => t.stage)).toEqual(['warn', 'warn']);
  });

  it('fall flat across their holes, their tips toward the leader', () => {
    const b = brain();
    runUntil(b, (x) => x.tentacles.some((t) => t.stage === 'flat'));
    const [first, second] = b.tentacles;
    expect(first!.side).toBe(1); // the leader is right of the first hole
    expect(second!.side).toBe(-1);
    const area = tentacleArea(first!, DEF.slam)!;
    expect(area.x).toBe(HOLES[0]!.x - DEF.slam.length / 2);
    expect(area.width).toBe(DEF.slam.length);
  });

  it('only get in the way while they stand or lie flat', () => {
    const t: Tentacle = { hole: { x: 50, y: 50 }, side: 1, stage: 'warn', ms: 0 };
    expect(tentacleArea(t, DEF.slam)).toBeUndefined();
    expect(tentacleArea({ ...t, stage: 'up' }, DEF.slam)).toBeDefined();
    expect(tentacleArea({ ...t, stage: 'fall' }, DEF.slam)).toBeUndefined();
    expect(tentacleArea({ ...t, stage: 'sink' }, DEF.slam)).toBeUndefined();
  });

  it('go back down before his next move', () => {
    const b = brain();
    runUntil(b, (x) => x.action === 'slam');
    runUntil(b, (x) => x.action === 'sit');
    expect(b.tentacles).toEqual([]);
  });
});

describe('his plates', () => {
  it('come off one blast at a time, on him or on a standing tentacle', () => {
    const b = brain();
    expect(b.blast(false, () => true)).toBe(false); // no tentacle up yet
    runUntil(b, (x) => x.tentacles.some((t) => t.stage === 'up'));
    expect(b.blast(false, () => true)).toBe(true);
    expect(b.blast(true, () => false)).toBe(true);
    expect(b.plates).toBe(DEF.plates - 2);
    expect(kinds(b.update(0, { leader: LEADER }))).toEqual(['plate_off', 'plate_off']);
  });

  it('a blast that misses him and his tentacles does nothing', () => {
    const b = brain();
    expect(b.blast(false, () => false)).toBe(false);
    expect(b.plates).toBe(DEF.plates);
  });

  it('with the last one off he flops onto the shore, dizzy, then slides back', () => {
    const b = brain();
    const events = beachHim(b);
    expect(kinds(events)).toContain('flop');
    expect(b.feet).toEqual({ x: POOL.x + DEF.shore.x, y: POOL.y + DEF.shore.y });
    expect(b.blast(true, () => false)).toBe(false); // nothing left to knock off
    const back = runUntil(b, (x) => x.action === 'sit');
    expect(kinds(back)).toEqual(['back', 'regrown']);
    expect(b.feet).toEqual(POOL);
    expect(b.plates).toBe(DEF.plates);
  });
});

describe('hurting him', () => {
  it('the sword clinks off unless he is dizzy on the shore', () => {
    const b = brain();
    expect(b.swordHit(2)).toBe('blocked');
    beachHim(b);
    expect(b.swordHit(2)).toBe('hurt');
    expect(b.hp).toBe(DEF.maxHp - 2);
  });

  it('takes 6 Tanner hits, and moves on a phase as he goes', () => {
    const b = brain();
    beachHim(b);
    b.swordHit(2);
    b.swordHit(2);
    expect(kinds(b.update(0, { leader: LEADER }))).toEqual(['phase']);
    expect(b.phase).toBe('rocks');
    b.swordHit(2);
    b.swordHit(2);
    b.swordHit(2);
    expect(b.swordHit(2)).toBe('defeated');
    expect(kinds(b.update(0, { leader: LEADER }))).toContain('defeated');
  });
});

describe('rocks, sweeps and ink', () => {
  /** Beats him down to `hp` and lets him back into the pool for the next phase's cycle. */
  function downTo(hp: number): RocktopusBrain {
    const b = brain();
    while (b.hp > hp) {
      beachHim(b);
      while (b.hp > hp && b.action === 'dizzy') b.swordHit(1);
      runUntil(b, (x) => x.action === 'sit');
    }
    return b;
  }

  it('throws rocks at where the leader stood, every third with a bomb in it', () => {
    const b = downTo(DEF.rocksAtHp);
    const thrown: RocktopusEvent[] = [];
    for (let t = 0; t < 40_000; t += 10) {
      thrown.push(...b.update(10, { leader: LEADER }).filter((e) => e.kind === 'throw'));
    }
    expect(thrown.length).toBeGreaterThanOrEqual(DEF.rock.bombEvery);
    const shots = thrown.map((e) => (e.kind === 'throw' ? e.shot : undefined));
    expect(shots.every((s) => s?.kind === 'rock' && s.to.x === LEADER.x)).toBe(true);
    expect(shots.map((s) => s!.bomb).slice(0, DEF.rock.bombEvery)).toEqual([false, false, true]);
  });

  it('a rock lands where it was thrown and counts as a hit for a moment', () => {
    const b = downTo(DEF.rocksAtHp);
    runUntil(b, (x) => x.shots.length > 0);
    const events = runUntil(b, (x) => x.impacts.length > 0);
    expect(kinds(events)).toContain('landed');
    expect(b.impacts[0]!.at).toEqual(LEADER);
    runUntil(b, (x) => x.impacts.length === 0, { leader: LEADER }, DEF.impactMs + 20);
  });

  it('sweeps along the leader row from the far side, after a warning', () => {
    const b = downTo(DEF.rocksAtHp);
    runUntil(b, (x) => x.sweep !== undefined);
    const sweep = b.sweep!;
    expect(sweep.y).toBe(LEADER.y);
    expect(sweep.dir).toBe(-1); // the leader is on the left, so it comes from the right
    expect(sweepArea(sweep, DEF.sweep)).toBeUndefined();
    runUntil(b, (x) => x.sweep !== undefined && x.sweep.warnMs <= 0);
    runUntil(b, (x) => x.sweep === undefined);
  });

  it('squirts ink once grumpy, and goes faster', () => {
    const b = downTo(DEF.inkAtHp);
    expect(b.phase).toBe('ink');
    const events = runUntil(b, (x) => x.shots.some((s) => s.kind === 'ink'));
    expect(kinds(events)).toContain('crack');
  });

  it('a shot arcs up and comes down where it was aimed', () => {
    const shot = { kind: 'rock' as const, from: POOL, to: LEADER, ms: 0, bomb: false };
    expect(shotPoint(shot, 800, 32)).toEqual({ ...POOL, height: 0 });
    expect(shotPoint({ ...shot, ms: 400 }, 800, 32).height).toBe(32);
    expect(shotPoint({ ...shot, ms: 800 }, 800, 32)).toEqual({ ...LEADER, height: 0 });
  });
});
