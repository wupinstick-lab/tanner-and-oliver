import { KING_CROAKWART, type CroakwartDef } from '../data/bosses';
import type { HitOutcome } from '../entities/Enemy';
import type { Rect } from './combat';
import type { Point } from './dash';

/**
 * King Croakwart's fight (docs/plans/dungeon-1.md §4.4), with no Phaser in it: which move
 * he's making, where he is, and what each hit does. `entities/KingCroakwart.ts` draws it.
 *
 * He goes round a cycle of moves for his phase. Only the boomerang on his puffed throat sac
 * makes him dizzy, and only while he's dizzy does the sword hurt him.
 */
export type CroakwartPhase = 'hop' | 'tongue' | 'grumpy';

/** What he's doing right now. */
export type CroakwartAction =
  'sit' | 'crouch' | 'air' | 'land' | 'aim' | 'tongue' | 'croak' | 'puff' | 'dizzy' | 'defeated';

type Move = 'hop' | 'hop_centre' | 'tongue' | 'croak' | 'puff';

/** Hop: three hops, then the puff. Tongue: onto the big pad, tongue, croak, tongue, puff. */
const CYCLES: Record<CroakwartPhase, readonly Move[]> = {
  hop: ['hop', 'hop', 'hop', 'puff'],
  tongue: ['hop_centre', 'tongue', 'croak', 'tongue', 'puff'],
  grumpy: ['hop', 'tongue', 'hop', 'puff'],
};

/** One-off things for the drawing to react to, in the order they happened. */
export type CroakwartEvent =
  /** He crouches; his shadow appears where he'll land. */
  | { kind: 'crouch'; target: Point }
  | { kind: 'hop'; from: Point; to: Point; ms: number }
  /** He's down: the shockwave starts here. */
  | { kind: 'land'; at: Point }
  /** His mouth flashes: the tongue will shoot along `direction` (a unit vector). */
  | { kind: 'aim'; direction: Point }
  | { kind: 'tongue'; direction: Point; ms: number }
  /** Croaks out this many slimes (may be 0 when the floor is full). */
  | { kind: 'croak'; count: number }
  | { kind: 'puff'; ms: number }
  | { kind: 'deflate' }
  | { kind: 'dizzy'; ms: number }
  | { kind: 'recover' }
  | { kind: 'phase'; phase: CroakwartPhase }
  | { kind: 'defeated' };

/** What he can see of the room each frame. */
export interface CroakwartView {
  /** The leader's feet. */
  leader: Point;
  /** How many slimes are about. */
  slimes: number;
}

export function phaseFor(hp: number, def: CroakwartDef = KING_CROAKWART): CroakwartPhase {
  if (hp > def.tongueAtHp) return 'hop';
  if (hp > def.grumpyAtHp) return 'tongue';
  return 'grumpy';
}

/** Where his feet may come down in a room this size: the room less his `arenaInset`. */
export function bossArena(
  width: number,
  height: number,
  inset: CroakwartDef['arenaInset'] = KING_CROAKWART.arenaInset,
): Rect {
  const { left, top, right, bottom } = inset;
  return { x: left, y: top, width: width - left - right, height: height - top - bottom };
}

/** Where a hop at `toward` comes down: no further than `maxDistance`, and inside `arena`. */
export function hopTarget(from: Point, toward: Point, maxDistance: number, arena: Rect): Point {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const dist = Math.hypot(dx, dy);
  const scale = dist > maxDistance ? maxDistance / dist : 1;
  return {
    x: Math.min(Math.max(from.x + dx * scale, arena.x), arena.x + arena.width),
    y: Math.min(Math.max(from.y + dy * scale, arena.y), arena.y + arena.height),
  };
}

/** The way from him to the leader as a unit vector (straight down if they're on top of him). */
export function aimAt(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  return dist === 0 ? { x: 0, y: 1 } : { x: dx / dist, y: dy / dist };
}

/** How high he is mid-hop: an arc from the ground up to `height` and back (t from 0 to 1). */
export function hopHeight(t: number, height: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return Math.round(4 * height * c * (1 - c));
}

/** How far the tongue reaches `elapsed` ms after it shoots: out, held, back in. */
export function tongueLength(
  elapsed: number,
  tongue: Pick<CroakwartDef['tongue'], 'outMs' | 'holdMs' | 'backMs' | 'length'>,
): number {
  const { outMs, holdMs, backMs, length } = tongue;
  if (elapsed <= 0) return 0;
  if (elapsed < outMs) return (length * elapsed) / outMs;
  if (elapsed < outMs + holdMs) return length;
  const back = elapsed - outMs - holdMs;
  return back >= backMs ? 0 : length * (1 - back / backMs);
}

/** True if `point` is on a tongue of `length` from `mouth` along `direction`, `width` wide. */
export function onTongue(
  mouth: Point,
  direction: Point,
  length: number,
  width: number,
  point: Point,
): boolean {
  const dx = point.x - mouth.x;
  const dy = point.y - mouth.y;
  const along = dx * direction.x + dy * direction.y;
  if (along < 0 || along > length) return false;
  const across = Math.abs(dx * direction.y - dy * direction.x);
  return across <= width / 2;
}

/** How far the landing ring has run out `elapsed` ms after he lands (0 once it's gone). */
export function shockwaveRadius(
  elapsed: number,
  wave: Pick<CroakwartDef['shockwave'], 'ms' | 'radius'>,
): number {
  if (elapsed < 0 || elapsed >= wave.ms) return 0;
  return (wave.radius * elapsed) / wave.ms;
}

/** True if `point` is in the ring's band: the ring hurts, the middle and outside don't. */
export function inRing(centre: Point, radius: number, thickness: number, point: Point): boolean {
  if (radius <= 0) return false;
  const d = Math.hypot(point.x - centre.x, point.y - centre.y);
  return Math.abs(d - radius) <= thickness / 2;
}

export class CroakwartBrain {
  hp: number;
  action: CroakwartAction = 'sit';
  /** His feet: on the ground, or along the hop's line while he's in the air. */
  feet: Point;
  /** Where he's going to land (crouch and air), for the shadow. */
  target: Point | undefined;
  /** Which way the tongue goes (aim and tongue). */
  aim: Point | undefined;
  /** Still flinching from a sword hit (he stays dizzy). */
  flinchMs = 0;
  private timer: number;
  private actionMs: number;
  private from: Point;
  private moveIndex = 0;
  private cyclePhase: CroakwartPhase;
  private pending: CroakwartEvent[] = [];

  constructor(
    start: Point,
    /** Where his feet may come down. */
    private readonly arena: Rect,
    /** The big centre lily pad. */
    private readonly centre: Point,
    private readonly def: CroakwartDef = KING_CROAKWART,
  ) {
    this.hp = def.maxHp;
    this.feet = { ...start };
    this.from = { ...start };
    this.cyclePhase = phaseFor(this.hp, def);
    this.timer = this.actionMs = def.sitMs;
  }

  get phase(): CroakwartPhase {
    return phaseFor(this.hp, this.def);
  }

  /** How far through the current move he is, from 0 to 1. */
  get progress(): number {
    return this.actionMs > 0 ? Math.min(1, 1 - this.timer / this.actionMs) : 1;
  }

  /** Time since the current move started. */
  get elapsed(): number {
    return this.actionMs - this.timer;
  }

  /** How high he is off the ground (only mid-hop). */
  get height(): number {
    return this.action === 'air' ? hopHeight(this.progress, this.def.hop.height) : 0;
  }

  /** Touching him hurts unless he's in the air, dizzy or beaten. */
  get touchHurts(): boolean {
    return this.action !== 'air' && this.action !== 'dizzy' && this.action !== 'defeated';
  }

  /** How far his tongue reaches right now. */
  get tongue(): number {
    return this.action === 'tongue' ? tongueLength(this.elapsed, this.def.tongue) : 0;
  }

  update(delta: number, view: CroakwartView): CroakwartEvent[] {
    const events = this.pending;
    this.pending = [];
    if (this.action === 'defeated') return events;
    this.flinchMs = Math.max(0, this.flinchMs - delta);
    this.timer -= delta;
    if (this.action === 'air' && this.target) {
      const t = this.progress;
      this.feet = {
        x: this.from.x + (this.target.x - this.from.x) * t,
        y: this.from.y + (this.target.y - this.from.y) * t,
      };
    }
    if (this.timer <= 0) this.next(view, events);
    return events;
  }

  /**
   * The boomerang hit him. On his puffed throat sac it makes him dizzy (true); anywhere else
   * it bounces off (false).
   */
  boomerangHit(): boolean {
    if (this.action !== 'puff') return false;
    this.start('dizzy', this.def.dizzyMs);
    this.pending.push({ kind: 'deflate' }, { kind: 'dizzy', ms: this.def.dizzyMs });
    return true;
  }

  /** A sword (or thrown) blow: it only hurts while he's dizzy. */
  swordHit(damage: number): HitOutcome {
    if (this.action !== 'dizzy') return 'blocked';
    const before = this.phase;
    this.hp = Math.max(0, this.hp - damage);
    this.flinchMs = this.def.flinchMs;
    if (this.hp === 0) {
      this.action = 'defeated';
      this.target = this.aim = undefined;
      this.pending.push({ kind: 'defeated' });
      return 'defeated';
    }
    if (this.phase !== before) this.pending.push({ kind: 'phase', phase: this.phase });
    return 'hurt';
  }

  private start(action: CroakwartAction, ms: number): void {
    this.action = action;
    this.timer = this.actionMs = ms;
  }

  /** Grumpy, everything but the dizzy spell goes faster. */
  private ms(base: number): number {
    return this.phase === 'grumpy' ? Math.round(base * this.def.grumpySpeed) : base;
  }

  private next(view: CroakwartView, events: CroakwartEvent[]): void {
    const { hop, tongue } = this.def;
    switch (this.action) {
      case 'crouch':
        this.from = { ...this.feet };
        this.start('air', this.ms(hop.airMs));
        events.push({ kind: 'hop', from: this.from, to: this.target!, ms: this.actionMs });
        return;
      case 'air':
        this.feet = { ...this.target! };
        this.target = undefined;
        this.start('land', this.ms(hop.landMs));
        events.push({ kind: 'land', at: { ...this.feet } });
        return;
      case 'aim':
        this.start('tongue', tongue.outMs + tongue.holdMs + tongue.backMs);
        events.push({ kind: 'tongue', direction: this.aim!, ms: this.actionMs });
        return;
      case 'puff':
        events.push({ kind: 'deflate' });
        break;
      case 'dizzy':
        events.push({ kind: 'recover' });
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
    this.aim = undefined;
    this.start('sit', this.ms(this.def.sitMs));
  }

  private nextMove(): Move {
    const cycle = CYCLES[this.cyclePhase];
    const move = cycle[this.moveIndex % cycle.length]!;
    this.moveIndex = (this.moveIndex + 1) % cycle.length;
    return move;
  }

  private begin(move: Move, view: CroakwartView, events: CroakwartEvent[]): void {
    const { hop, tongue, croak } = this.def;
    switch (move) {
      case 'hop':
      case 'hop_centre': {
        const toward = move === 'hop' ? view.leader : this.centre;
        this.target = hopTarget(
          this.feet,
          toward,
          move === 'hop' ? hop.maxDistance : Infinity,
          this.arena,
        );
        this.start('crouch', this.ms(hop.warnMs));
        events.push({ kind: 'crouch', target: { ...this.target } });
        return;
      }
      case 'tongue':
        this.aim = aimAt(this.feet, view.leader);
        this.start('aim', this.ms(tongue.warnMs));
        events.push({ kind: 'aim', direction: this.aim });
        return;
      case 'croak': {
        const count = Math.max(0, Math.min(croak.count, croak.maxSlimes - view.slimes));
        this.start('croak', this.ms(croak.ms));
        events.push({ kind: 'croak', count });
        return;
      }
      case 'puff': {
        const ms = this.phase === 'grumpy' ? this.def.grumpyPuffMs : this.def.puffMs;
        this.start('puff', ms);
        events.push({ kind: 'puff', ms });
        return;
      }
    }
  }
}
