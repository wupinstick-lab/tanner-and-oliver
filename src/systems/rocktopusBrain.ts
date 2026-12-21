import { ROCKTOPUS, type RocktopusDef } from '../data/bosses';
import type { HitOutcome } from '../entities/Enemy';
import type { Rect } from './combat';
import type { Point } from './dash';

/**
 * Rocktopus's fight (docs/plans/dungeon-2.md §4.4), with no Phaser in it: which move he's
 * making, where his tentacles, rocks and ink are, and what each hit does.
 * `entities/Rocktopus.ts` draws it.
 *
 * He sits in his pool, out of reach, armoured in rock plates. A bomb's blast on him, or on a
 * tentacle standing up out of its hole, knocks a plate off; with all of them off he flops onto
 * the shore, dizzy, and only then does the sword hurt him. Then he slides back and the plates
 * grow again.
 */
export type RocktopusPhase = 'slam' | 'rocks' | 'ink';

/** What he's doing right now. */
export type RocktopusAction =
  'sit' | 'slam' | 'throw' | 'sweep' | 'ink' | 'flop' | 'dizzy' | 'back' | 'defeated';

type Move = 'slam' | 'throw' | 'sweep' | 'ink';

const CYCLES: Record<RocktopusPhase, readonly Move[]> = {
  slam: ['slam'],
  rocks: ['slam', 'throw', 'sweep', 'throw'],
  ink: ['slam', 'ink', 'throw', 'sweep', 'ink'],
};

/** A tentacle coming up out of a hole: warn (the floor cracks), rise, up, fall, flat, sink. */
export type TentacleStage = 'warn' | 'rise' | 'up' | 'fall' | 'flat' | 'sink';
const STAGES: readonly TentacleStage[] = ['warn', 'rise', 'up', 'fall', 'flat', 'sink'];

export interface Tentacle {
  hole: Point;
  /** Which way its curled tip points once it lies flat: toward the leader, -1 left, 1 right. */
  side: -1 | 1;
  stage: TentacleStage;
  /** Time in this stage. */
  ms: number;
}

/** A rock or an ink drop in the air, from his mouth to where the leader stood. */
export interface Shot {
  kind: 'rock' | 'ink';
  from: Point;
  to: Point;
  ms: number;
  /** A rock with a bomb in it. */
  bomb: boolean;
}

/** One tentacle sweeping flat along a row: `x` is its leading tip, moving `dir`. */
export interface Sweep {
  y: number;
  x: number;
  dir: -1 | 1;
  /** Warned (the row shimmers) before it comes. */
  warnMs: number;
}

/** Where something landed and can hurt for a moment. */
export interface Impact {
  kind: 'rock' | 'ink';
  at: Point;
  ms: number;
}

/** One-off things for the drawing to react to, in the order they happened. */
export type RocktopusEvent =
  | { kind: 'crack'; holes: Point[] }
  | { kind: 'slammed'; hole: Point; side: -1 | 1 }
  | { kind: 'throw'; shot: Shot }
  | { kind: 'landed'; shot: Shot }
  | { kind: 'sweep'; sweep: Sweep }
  | { kind: 'plate_off'; left: number }
  | { kind: 'flop'; from: Point; to: Point }
  | { kind: 'dizzy'; ms: number }
  | { kind: 'back' }
  | { kind: 'regrown' }
  | { kind: 'phase'; phase: RocktopusPhase }
  | { kind: 'defeated' };

/** What he can see of the room each frame. */
export interface RocktopusView {
  /** The leader's feet. */
  leader: Point;
}

export function rocktopusPhase(hp: number, def: RocktopusDef = ROCKTOPUS): RocktopusPhase {
  if (hp > def.rocksAtHp) return 'slam';
  if (hp > def.inkAtHp) return 'rocks';
  return 'ink';
}

/** The `count` holes nearest `point`, nearest first. */
export function nearestHoles(holes: readonly Point[], point: Point, count: number): Point[] {
  const dist = (h: Point) => Math.hypot(h.x - point.x, h.y - point.y);
  return [...holes].sort((a, b) => dist(a) - dist(b)).slice(0, count);
}

/** How long each stage of a tentacle lasts. */
export function stageMs(stage: TentacleStage, slam: RocktopusDef['slam']): number {
  switch (stage) {
    case 'warn':
      return slam.warnMs;
    case 'rise':
      return slam.riseMs;
    case 'up':
      return slam.upMs;
    case 'fall':
      return slam.fallMs;
    case 'flat':
      return slam.flatMs;
    case 'sink':
      return slam.sinkMs;
  }
}

/**
 * The floor a tentacle is in the way of: standing (rise, up), a column over its hole; lying
 * (flat), a strip across its hole. Nothing while the floor only cracks, while
 * it falls or while it sinks.
 */
export function tentacleArea(t: Tentacle, slam: RocktopusDef['slam']): Rect | undefined {
  const { x, y } = t.hole;
  if (t.stage === 'rise' || t.stage === 'up') {
    return {
      x: x - slam.upWidth / 2,
      y: y - slam.upWidth / 2,
      width: slam.upWidth,
      height: slam.upWidth,
    };
  }
  if (t.stage === 'flat') {
    // It lies across its hole, its curled tip toward the leader.
    return {
      x: x - slam.length / 2,
      y: y - slam.width / 2,
      width: slam.length,
      height: slam.width,
    };
  }
  return undefined;
}

/** A tentacle a bomb can catch: one coming up or standing up out of its hole. */
export function tentacleStanding(t: Tentacle): boolean {
  return t.stage === 'rise' || t.stage === 'up';
}

/** Where a shot is `ms` into its flight: along the line, `arc` high at the middle. */
export function shotPoint(shot: Shot, flightMs: number, arc: number): Point & { height: number } {
  const t = Math.min(Math.max(shot.ms / flightMs, 0), 1);
  return {
    x: shot.from.x + (shot.to.x - shot.from.x) * t,
    y: shot.from.y + (shot.to.y - shot.from.y) * t,
    height: Math.round(4 * arc * t * (1 - t)),
  };
}

/** The strip a sweeping tentacle covers: `length` back from its tip. */
export function sweepArea(sweep: Sweep, def: RocktopusDef['sweep']): Rect | undefined {
  if (sweep.warnMs > 0) return undefined;
  const tail = sweep.x - sweep.dir * def.length;
  return {
    x: Math.min(tail, sweep.x),
    y: sweep.y - def.width / 2,
    width: def.length,
    height: def.width,
  };
}

export class RocktopusBrain {
  hp: number;
  plates: number;
  action: RocktopusAction = 'sit';
  /** His feet: in the pool, or on the shore while he's beached. */
  feet: Point;
  tentacles: Tentacle[] = [];
  shots: Shot[] = [];
  sweep: Sweep | undefined;
  impacts: Impact[] = [];
  /** Still flinching from a sword hit (he stays dizzy). */
  flinchMs = 0;
  private timer: number;
  private actionMs: number;
  /** Where he sits in his pool (his feet). */
  readonly pool: Point;
  private moveIndex = 0;
  private rocksThrown = 0;
  private cyclePhase: RocktopusPhase;
  private pending: RocktopusEvent[] = [];

  constructor(
    start: Point,
    /** The floor holes his tentacles come up through. */
    private readonly holes: readonly Point[],
    /** The room's floor, left to right: where a sweep starts and ends. */
    private readonly floor: { left: number; right: number },
    private readonly def: RocktopusDef = ROCKTOPUS,
  ) {
    this.hp = def.maxHp;
    this.plates = def.plates;
    this.feet = { ...start };
    this.pool = { ...start };
    this.cyclePhase = rocktopusPhase(this.hp, def);
    this.timer = this.actionMs = def.sitMs;
  }

  get phase(): RocktopusPhase {
    return rocktopusPhase(this.hp, this.def);
  }

  /** How far through the current move he is, from 0 to 1. */
  get progress(): number {
    return this.actionMs > 0 ? Math.min(1, 1 - this.timer / this.actionMs) : 1;
  }

  /** Beached on the shore: dizzy, or flopping there or sliding back. */
  get beached(): boolean {
    return this.action === 'flop' || this.action === 'dizzy' || this.action === 'back';
  }

  update(delta: number, view: RocktopusView): RocktopusEvent[] {
    const events = this.pending;
    this.pending = [];
    if (this.action === 'defeated') return events;
    const speed = this.speed();
    this.flinchMs = Math.max(0, this.flinchMs - delta);
    this.tickTentacles(delta, speed);
    this.tickShots(delta, events);
    this.tickSweep(delta, speed);
    this.impacts = this.impacts
      .map((i) => ({ ...i, ms: i.ms + delta }))
      .filter((i) => i.ms < this.def.impactMs);
    this.timer -= delta;
    this.moveFeet();
    if (this.timer <= 0) this.next(view, events);
    return events;
  }

  /**
   * A bomb went off. `onBody` if its blast reached him, `onTentacle(t)` for each tentacle it
   * reached. A plate comes off if it caught him or a standing tentacle; true if one did.
   */
  blast(onBody: boolean, onTentacle: (t: Tentacle) => boolean): boolean {
    if (this.plates === 0 || this.beached || this.action === 'defeated') return false;
    const caught = onBody || this.tentacles.some((t) => tentacleStanding(t) && onTentacle(t));
    if (!caught) return false;
    this.plates -= 1;
    this.pending.push({ kind: 'plate_off', left: this.plates });
    if (this.plates === 0) this.beach();
    return true;
  }

  /** A sword (or thrown) blow: it only hurts while he's dizzy on the shore. */
  swordHit(damage: number): HitOutcome {
    if (this.action !== 'dizzy') return 'blocked';
    const before = this.phase;
    this.hp = Math.max(0, this.hp - damage);
    this.flinchMs = this.def.flinchMs;
    if (this.hp === 0) {
      this.action = 'defeated';
      this.tentacles = [];
      this.sweep = undefined;
      this.pending.push({ kind: 'defeated' });
      return 'defeated';
    }
    if (this.phase !== before) this.pending.push({ kind: 'phase', phase: this.phase });
    return 'hurt';
  }

  /** Grumpy (the ink phase), everything but the dizzy spell goes faster. */
  private speed(): number {
    return this.phase === 'ink' ? this.def.grumpySpeed : 1;
  }

  private ms(base: number): number {
    return Math.round(base * this.speed());
  }

  private start(action: RocktopusAction, ms: number): void {
    this.action = action;
    this.timer = this.actionMs = ms;
  }

  /** The last plate is off: his tentacles drop back, and he flops onto the shore. */
  private beach(): void {
    this.tentacles = [];
    this.sweep = undefined;
    this.start('flop', this.def.flopMs);
    this.pending.push({ kind: 'flop', from: { ...this.pool }, to: this.shoreSpot() });
  }

  private shoreSpot(): Point {
    return { x: this.pool.x + this.def.shore.x, y: this.pool.y + this.def.shore.y };
  }

  /** Flopping out and sliding back move his feet between the pool and the shore. */
  private moveFeet(): void {
    const shore = this.shoreSpot();
    const t = this.progress;
    if (this.action === 'flop') this.feet = lerp(this.pool, shore, t);
    else if (this.action === 'back') this.feet = lerp(shore, this.pool, t);
  }

  private tickTentacles(delta: number, speed: number): void {
    const slam = this.def.slam;
    for (const t of this.tentacles) {
      t.ms += delta;
      let length = Math.round(stageMs(t.stage, slam) * speed);
      while (t.ms >= length) {
        const next = STAGES[STAGES.indexOf(t.stage) + 1];
        if (!next) break; // sunk: filtered out below
        t.ms -= length;
        t.stage = next;
        if (next === 'flat') this.pending.push({ kind: 'slammed', hole: t.hole, side: t.side });
        length = Math.round(stageMs(t.stage, slam) * speed);
      }
    }
    this.tentacles = this.tentacles.filter(
      (t) => !(t.stage === 'sink' && t.ms >= Math.round(slam.sinkMs * speed)),
    );
  }

  private tickShots(delta: number, events: RocktopusEvent[]): void {
    for (const shot of this.shots) shot.ms += delta;
    const landed = this.shots.filter((s) => s.ms >= this.flightMs(s));
    this.shots = this.shots.filter((s) => s.ms < this.flightMs(s));
    for (const shot of landed) {
      this.impacts.push({ kind: shot.kind, at: { ...shot.to }, ms: 0 });
      events.push({ kind: 'landed', shot });
    }
  }

  private flightMs(shot: Shot): number {
    return shot.kind === 'rock' ? this.def.rock.flightMs : this.def.ink.flightMs;
  }

  private tickSweep(delta: number, speed: number): void {
    const sweep = this.sweep;
    if (!sweep) return;
    if (sweep.warnMs > 0) {
      sweep.warnMs -= delta;
      return;
    }
    sweep.x += (sweep.dir * this.def.sweep.speed * delta) / 1000 / speed;
    const tail = sweep.x - sweep.dir * this.def.sweep.length;
    const gone = sweep.dir > 0 ? tail > this.floor.right : tail < this.floor.left;
    if (gone) this.sweep = undefined;
  }

  private next(view: RocktopusView, events: RocktopusEvent[]): void {
    switch (this.action) {
      case 'flop':
        this.feet = this.shoreSpot();
        this.start('dizzy', this.def.dizzyMs);
        events.push({ kind: 'dizzy', ms: this.def.dizzyMs });
        return;
      case 'dizzy':
        this.start('back', this.def.backMs);
        events.push({ kind: 'back' });
        return;
      case 'back':
        this.feet = { ...this.pool };
        this.plates = this.def.plates;
        events.push({ kind: 'regrown' });
        // A new phase starts its cycle from the top.
        if (this.phase !== this.cyclePhase) {
          this.cyclePhase = this.phase;
          this.moveIndex = 0;
        }
        break;
      case 'sit':
        this.begin(this.nextMove(), view, events);
        return;
      default:
        break;
    }
    this.start('sit', this.ms(this.def.sitMs));
  }

  private nextMove(): Move {
    const cycle = CYCLES[this.cyclePhase];
    const move = cycle[this.moveIndex % cycle.length]!;
    this.moveIndex = (this.moveIndex + 1) % cycle.length;
    return move;
  }

  private begin(move: Move, view: RocktopusView, events: RocktopusEvent[]): void {
    const { slam, rock, sweep, ink } = this.def;
    const { leader } = view;
    switch (move) {
      case 'slam': {
        const holes = nearestHoles(this.holes, leader, slam.holes);
        for (const hole of holes) {
          this.tentacles.push({ hole, side: leader.x < hole.x ? -1 : 1, stage: 'warn', ms: 0 });
        }
        events.push({ kind: 'crack', holes });
        // He waits for them to come up and go down again before his next move.
        const total = STAGES.reduce((sum, s) => sum + stageMs(s, slam), 0);
        this.start('slam', this.ms(total));
        return;
      }
      case 'throw':
      case 'ink': {
        this.rocksThrown += move === 'throw' ? 1 : 0;
        const shot: Shot = {
          kind: move === 'throw' ? 'rock' : 'ink',
          from: { ...this.feet },
          to: { ...leader },
          ms: 0,
          bomb: move === 'throw' && this.rocksThrown % rock.bombEvery === 0,
        };
        this.shots.push(shot);
        events.push({ kind: 'throw', shot });
        this.start(move, this.ms(move === 'throw' ? rock.throwMs : ink.throwMs));
        return;
      }
      case 'sweep': {
        // From the side further from the leader, so there's time to see it coming.
        const dir = leader.x - this.floor.left < this.floor.right - leader.x ? -1 : 1;
        const x = dir > 0 ? this.floor.left : this.floor.right;
        this.sweep = { y: leader.y, x, dir, warnMs: this.ms(sweep.warnMs) };
        events.push({ kind: 'sweep', sweep: this.sweep });
        const crossMs = ((this.floor.right - this.floor.left + sweep.length) / sweep.speed) * 1000;
        this.start('sweep', this.ms(sweep.warnMs) + Math.round(crossMs));
        return;
      }
    }
  }
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
