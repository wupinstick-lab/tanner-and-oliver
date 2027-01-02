import { MORTY, type MortyDef } from '../data/bosses';
import type { HitOutcome } from '../entities/Enemy';
import { aimAt } from './bolts';
import type { Point } from './dash';

/**
 * Morty Muks's fight (docs/plans/dungeon-3.md §4.3), with no Phaser in it: where he is, what he
 * does next and what each hit does. `entities/MortyMuks.ts` draws it.
 *
 * Bolts: he floats about and fires; one bounced back knocks him out of the air, dizzy, and only
 * then does the sword hurt him. Copies: he poofs into a ring of four, and the boomerang (or a
 * bounced bolt) pops a copy or knocks the real one down. The Gloom: he blows out the torches,
 * nothing touches him in the dark, and lighting them all again dazzles him.
 */
export type MortyPhase = 'bolts' | 'copies' | 'gloom';
export type MortyAction =
  | 'intro'
  /** Floating to another spot, casting, and a rest after it. */
  | 'drift'
  | 'cast'
  | 'rest'
  /** On the floor: knocked out of the air, or dazzled by the torches. */
  | 'dizzy'
  | 'tantrum'
  | 'vanish'
  | 'ring'
  /** Arms up to blow the torches out; then at home in the dark. */
  | 'summon'
  | 'gloom'
  | 'defeated';

export type MortyBlow = 'sword' | 'bolt' | 'boomerang' | 'blast';

/** Something the room has to do for him. */
export type MortyEvent =
  | { kind: 'fire'; figure: number; from: Point; dir: Point }
  /** Blow out this many torches; all of them if it isn't given. */
  | { kind: 'blow_out'; count?: number }
  | { kind: 'slime'; at: Point }
  | { kind: 'say'; line: 'copies' | 'shadow' | 'gloom' };

/** One of the Mortys about: he's `REAL`, his copies are the others. */
export interface MortyFigure {
  at: Point;
  /** There to be seen and hit. */
  here: boolean;
  casting: boolean;
}

export interface MortyView {
  leader: Point;
  torchesLit: boolean;
  /** Small Gloom slimes about. */
  slimes: number;
}

export const REAL = 0;
const PHASES: readonly MortyPhase[] = ['bolts', 'copies', 'gloom'];
const DEGREE = Math.PI / 180;

interface Waiting {
  ms: number;
  figure: number;
  angle: number;
  /** Where from, if the figure may be gone by then. */
  from?: Point;
}

function plus(a: Point, b: Point): Point {
  return { x: a.x + b.x, y: a.y + b.y };
}

function turned({ x, y }: Point, degrees: number): Point {
  const cos = Math.cos(degrees * DEGREE);
  const sin = Math.sin(degrees * DEGREE);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

function furthest(from: Point, spots: readonly Point[]): Point {
  const away = (p: Point) => Math.hypot(p.x - from.x, p.y - from.y);
  return spots.reduce((best, p) => (away(p) > away(best) ? p : best));
}

/** Which torches he blows out: all, or the `count` furthest from the leader. */
export function torchesToBlow<T extends Point>(
  torches: readonly T[],
  leader: Point,
  count = torches.length,
): T[] {
  const away = (p: Point) => Math.hypot(p.x - leader.x, p.y - leader.y);
  return [...torches].sort((a, b) => away(b) - away(a)).slice(0, count);
}

export class MortyBrain {
  hp: number;
  action: MortyAction = 'intro';
  readonly figures: MortyFigure[];
  private timer: number;
  private actionMs: number;
  /** Which of `phaseFloors` he's heading for. */
  private stage = 0;
  private volley = 0;
  private from: Point;
  private to: Point;
  /** Lost in this dizzy spell. */
  private lost = 0;
  /** Bolts still to come. */
  private waiting: Waiting[] = [];
  /** Turns taken in this ring, and rings nobody has seen through. */
  private turns = 0;
  /** Who fires after whom; mixed up too, so his turn doesn't give him away. */
  private order: number[] = [];
  private rings = 0;
  private hinted = false;
  private blownOut = false;
  private slimeMs = 0;
  private events: MortyEvent[] = [];

  constructor(
    private readonly home: Point,
    private readonly def: MortyDef = MORTY,
    private readonly random: () => number = Math.random,
  ) {
    this.hp = def.maxHp;
    this.timer = this.actionMs = def.introMs;
    this.from = this.to = { ...home };
    this.figures = def.ring.places.map((_, i) => ({
      at: { ...home },
      here: i === REAL,
      casting: false,
    }));
  }

  get phase(): MortyPhase {
    return PHASES[Math.min(this.stage, PHASES.length - 1)]!;
  }

  /** How far through this action he is, from 0 to 1. */
  get progress(): number {
    return this.actionMs > 0 ? Math.min(1, Math.max(0, 1 - this.timer / this.actionMs)) : 1;
  }

  get real(): MortyFigure {
    return this.figures[REAL]!;
  }

  /** On the floor, not floating. */
  get grounded(): boolean {
    return this.action === 'dizzy' || this.action === 'tantrum' || this.action === 'defeated';
  }

  /** Nothing even touches him: poofing about, or at home in the dark. */
  get untouchable(): boolean {
    return this.action === 'vanish' || this.action === 'gloom' || !this.real.here;
  }

  /** What the room has to do since it was last asked. */
  takeEvents(): MortyEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  update(delta: number, view: MortyView): void {
    if (this.action === 'defeated') return;
    this.timer -= delta;
    this.fireWaiting(delta, view.leader);
    switch (this.action) {
      case 'drift': {
        const t = this.progress;
        // Off gently and in gently.
        const eased = t * t * (3 - 2 * t);
        this.real.at = {
          x: this.from.x + (this.to.x - this.from.x) * eased,
          y: this.from.y + (this.to.y - this.from.y) * eased,
        };
        break;
      }
      case 'ring':
        this.tickRing();
        return;
      case 'gloom':
        this.tickGloom(delta, view);
        return;
    }
    if (this.timer <= 0) this.next(view.leader);
  }

  /** A blow lands on one of the Mortys. */
  hit(figure: number, blow: MortyBlow, damage = 0): HitOutcome {
    if (!this.figures[figure]!.here || this.action === 'defeated') return 'blocked';
    if (figure !== REAL) return this.pop(figure, blow);
    if (this.action === 'dizzy') {
      return blow === 'sword' || blow === 'blast' ? this.hurt(damage) : 'blocked';
    }
    const inTheAir = ['intro', 'drift', 'cast', 'rest'].includes(this.action);
    const down =
      (this.phase === 'bolts' && inTheAir && blow === 'bolt') ||
      (this.action === 'ring' && (blow === 'boomerang' || blow === 'bolt'));
    if (down) this.knockDown(this.def.dizzyMs);
    return 'blocked';
  }

  /** A copy's gone in a puff; the sword gets a bolt for its trouble. */
  private pop(figure: number, blow: MortyBlow): HitOutcome {
    const copy = this.figures[figure]!;
    Object.assign(copy, { here: false, casting: false });
    if (blow === 'sword') {
      this.waiting.push({ ms: this.def.ring.revengeMs, figure, angle: 0, from: { ...copy.at } });
    }
    return 'hurt';
  }

  private knockDown(ms: number): void {
    this.onlyHim();
    this.waiting = [];
    this.lost = 0;
    this.rings = 0;
    this.start('dizzy', ms);
  }

  private hurt(damage: number): HitOutcome {
    const floor = this.def.phaseFloors[this.stage] ?? 0;
    this.lost += damage;
    this.hp = Math.max(floor, this.hp - damage);
    if (this.hp === 0) {
      this.waiting = [];
      this.action = 'defeated';
      return 'defeated';
    }
    if (this.hp === floor) {
      this.stage += 1;
      this.start('tantrum', this.def.tantrumMs);
    } else if (this.lost >= this.def.upAfterDamage) this.getUp();
    return 'hurt';
  }

  private start(action: MortyAction, ms: number): void {
    this.action = action;
    this.timer = this.actionMs = ms;
    this.real.casting = action === 'cast';
  }

  private next(leader: Point): void {
    const { castMs, restMs } = this.def;
    switch (this.action) {
      case 'drift':
        this.start('cast', castMs);
        return;
      case 'cast':
        this.castVolley(leader);
        this.start('rest', restMs);
        return;
      case 'tantrum':
        // Said once he's done stamping.
        this.events.push({ kind: 'say', line: this.phase === 'copies' ? 'copies' : 'gloom' });
        this.getUp();
        return;
      case 'dizzy':
        this.getUp();
        return;
      case 'vanish':
        this.comeBack(leader);
        return;
      case 'summon':
        this.events.push({
          kind: 'blow_out',
          ...(this.blownOut && { count: this.def.gloom.againCount }),
        });
        this.blownOut = true;
        this.slimeMs = this.def.gloom.slimeEveryMs / 2;
        this.start('gloom', 0);
        return;
      default:
        this.drift(leader);
    }
  }

  /** Up off the floor: away in a puff, whatever he does next. */
  private getUp(): void {
    this.start('vanish', this.def.vanishMs);
  }

  private comeBack(leader: Point): void {
    if (this.phase === 'copies') {
      this.formRing();
      return;
    }
    this.onlyHim();
    if (this.phase === 'gloom') {
      this.real.at = { ...this.home };
      this.start('summon', this.def.gloom.summonMs);
      return;
    }
    this.real.at = furthest(leader, this.spots());
    this.start('rest', this.def.restMs);
  }

  private onlyHim(): void {
    this.figures.forEach((figure, i) => {
      figure.here = i === REAL;
      figure.casting = false;
    });
  }

  private spots(): Point[] {
    return this.def.spots.map((s) => plus(this.home, s));
  }

  /** To one of the spots away from where he is and where the leader stands. */
  private drift(leader: Point): void {
    const at = this.real.at;
    const gap = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
    const free = this.spots()
      .filter((p) => gap(p, at) > 1)
      .sort((p, q) => gap(q, leader) - gap(p, leader))
      .slice(0, 3);
    this.from = { ...at };
    this.to = free[Math.floor(this.random() * free.length)]!;
    this.start('drift', this.def.driftMs);
  }

  private castVolley(leader: Point): void {
    const { volleys } = this.def;
    for (const { angle, afterMs } of volleys[this.volley % volleys.length]!) {
      if (afterMs === 0) this.fire(REAL, this.real.at, leader, angle);
      else this.waiting.push({ ms: afterMs, figure: REAL, angle });
    }
    this.volley += 1;
  }

  private fire(figure: number, from: Point, leader: Point, angle: number): void {
    const dir = turned(aimAt(from, leader), angle);
    this.events.push({ kind: 'fire', figure, from: { ...from }, dir });
  }

  private fireWaiting(delta: number, leader: Point): void {
    for (const shot of this.waiting) shot.ms -= delta;
    const due = this.waiting.filter((shot) => shot.ms <= 0);
    this.waiting = this.waiting.filter((shot) => shot.ms > 0);
    for (const { figure, from, angle } of due) {
      this.fire(figure, from ?? this.figures[figure]!.at, leader, angle);
    }
  }

  private mixed<T>(things: readonly T[]): T[] {
    const left = [...things];
    return things.map(() => left.splice(Math.floor(this.random() * left.length), 1)[0]!);
  }

  /** Him and his copies, all mixed up. */
  private formRing(): void {
    const places = this.mixed(this.def.ring.places.map((p) => plus(this.home, p)));
    this.figures.forEach((figure, i) => {
      Object.assign(figure, { at: places[i], here: true, casting: false });
    });
    this.order = this.mixed(this.figures.map((_, i) => i));
    this.turns = 0;
    this.start('ring', this.def.ring.everyMs);
    if (this.rings >= this.def.ring.hintAfter && !this.hinted) {
      this.hinted = true;
      this.events.push({ kind: 'say', line: 'shadow' });
    }
  }

  /** The Mortys fire in turn; popped ones miss theirs. Then they mix themselves up again. */
  private tickRing(): void {
    const { everyMs, rounds } = this.def.ring;
    const inTurn = this.order[this.turns % this.order.length]!;
    const figure = this.figures[inTurn]!;
    figure.casting = figure.here && this.timer <= this.def.castMs;
    if (this.timer > 0) return;
    figure.casting = false;
    if (figure.here) this.waiting.push({ ms: 0, figure: inTurn, angle: 0 });
    this.turns += 1;
    if (this.turns < rounds * this.figures.length) {
      this.timer = this.actionMs = everyMs;
      return;
    }
    this.rings += 1;
    this.getUp();
  }

  private tickGloom(delta: number, { leader, torchesLit, slimes }: MortyView): void {
    const { dazzledMs, slimeEveryMs, maxSlimes, slimeSpots } = this.def.gloom;
    if (torchesLit) {
      this.knockDown(dazzledMs);
      return;
    }
    this.slimeMs -= delta;
    if (this.slimeMs > 0) return;
    this.slimeMs = slimeEveryMs;
    if (slimes >= maxSlimes) return;
    const spots = slimeSpots.map((s) => plus(this.home, s));
    this.events.push({ kind: 'slime', at: furthest(leader, spots) });
  }
}
