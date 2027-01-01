import { GLOOM_KNIGHT, type GloomKnightDef } from '../data/bosses';
import type { Facing } from '../components/movement';
import type { HitOutcome } from '../entities/Enemy';
import type { Rect } from './combat';
import type { Point } from './dash';

/**
 * The Gloom Knight's fight (docs/plans/dungeon-3.md §4.2), with no Phaser in it: what he's
 * doing, how he wants to move, and what each hit does. `entities/GloomKnight.ts` draws it.
 *
 * In his armour he clanks after the leader and swings his sword down; blows clink off, except
 * while the sword is stuck in the floor or a bomb has him staggering. After a few hits the
 * helmet pops off and the fog pours out: the armour stands empty while the fog drifts after the
 * leader, and only the lantern light makes it solid enough to hit. Then it slips back in and he
 * starts again, a bit faster.
 */
export type GloomKnightAction =
  /** In his armour. */
  | 'walk'
  | 'windup'
  | 'swing'
  | 'stuck'
  | 'pull'
  | 'stagger'
  /** The helmet pops off; the fog is out; it flows back; the helmet drops back on. */
  | 'open'
  | 'fog'
  | 'return'
  | 'close'
  | 'defeated';

/** What he can see each frame: the leader's feet, and where the physics has put his own. */
export interface GloomKnightView {
  leader: Point;
  feet: Point;
}

/** One blow, and whether the boys' lantern light is on him. */
export interface KnightBlow {
  damage: number;
  knockback: Point;
  lit: boolean;
  /** A bomb: it staggers the armour, and reaches the fog even in the dark. */
  blast?: boolean;
}

const STILL: Point = { x: 0, y: 0 };

/** The way he turns to look at a point: along the longer side. */
export function facingTo(from: Point, to: Point): Facing {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}

/** The strip of floor his sword comes down on, in front of his feet. */
export function swingArea(feet: Point, facing: Facing, swing: GloomKnightDef['swing']): Rect {
  const { length, width } = swing;
  const across = { x: feet.x - width / 2, y: feet.y - width / 2 };
  switch (facing) {
    case 'down':
      return { x: across.x, y: feet.y, width, height: length };
    case 'up':
      return { x: across.x, y: feet.y - length, width, height: length };
    case 'left':
      return { x: feet.x - length, y: across.y, width: length, height: width };
    case 'right':
      return { x: feet.x, y: across.y, width: length, height: width };
  }
}

function inside(area: Rect, { x, y }: Point): boolean {
  return x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;
}

function towards(from: Point, to: Point, speed: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  // Right on top of him: no way to go.
  return dist < 1 ? STILL : { x: (dx / dist) * speed, y: (dy / dist) * speed };
}

/**
 * Where his helmet rolls to from the heap: just short of the leader's feet, or out to the
 * heap's far side when he's standing right by it, so he never hides it.
 */
export function helmetRest(heap: Point, leader: Point, stopShort: number, clear: number): Point {
  const away = Math.hypot(leader.x - heap.x, leader.y - heap.y);
  const roll = away - stopShort;
  if (roll < clear) return { x: heap.x + (leader.x < heap.x ? clear : -clear), y: heap.y };
  return {
    x: heap.x + ((leader.x - heap.x) * roll) / away,
    y: heap.y + ((leader.y - heap.y) * roll) / away,
  };
}

export class GloomKnightBrain {
  hp: number;
  action: GloomKnightAction = 'walk';
  facing: Facing = 'down';
  /** How he wants to move (px per second); the physics does the moving. */
  velocity: Point = STILL;
  /** Where the empty armour stands while the fog is out. */
  stand: Point;
  /** Still reeling from a blow. */
  flinchMs = 0;
  private timer: number;
  private actionMs: number;
  /** Where the fog was when it turned back to the armour. */
  private returnFrom: Point;
  /** Hit points lost since the fog last went in (or came out). */
  private lost = 0;
  /** How many times the fog has gone back in: he's faster each time. */
  private rounds = 0;

  constructor(
    start: Point,
    private readonly def: GloomKnightDef = GLOOM_KNIGHT,
  ) {
    this.hp = def.maxHp;
    this.stand = { ...start };
    this.returnFrom = { ...start };
    this.timer = this.actionMs = def.restMs;
  }

  /** The share of the time each of his own moves takes: less after every round. */
  get pace(): number {
    return Math.max(this.def.fastestPace, this.def.pacePerRound ** this.rounds);
  }

  /** How far through this action he is, from 0 to 1. */
  get progress(): number {
    return this.actionMs > 0 ? Math.min(1, Math.max(0, 1 - this.timer / this.actionMs)) : 1;
  }

  /** Blows get through his armour. */
  get open(): boolean {
    return this.action === 'stuck' || this.action === 'stagger';
  }

  /** The fog is out of the armour (the armour stands empty at `stand`). */
  get isFog(): boolean {
    return this.action === 'fog' || this.action === 'return';
  }

  /** The fog is just pouring out: it slips away from the leader, and can't hurt or be hurt. */
  get rising(): boolean {
    return this.action === 'fog' && this.actionMs - this.timer < this.def.fog.riseMs;
  }

  /**
   * Whether touching him hurts: clanking about, or as fog once it has risen. Not with his sword
   * up, so stepping round him to get out of its way is safe, nor while he rests, so there's time
   * to back off.
   */
  get touchHurts(): boolean {
    if (this.action === 'walk') return this.timer <= 0;
    return this.action === 'fog' && !this.rising && this.flinchMs <= 0;
  }

  /** The strip his sword is coming down on, while it can still be got out of (or hurts). */
  get swingStrip(): Rect | undefined {
    if (this.action !== 'windup' && this.action !== 'swing') return undefined;
    return swingArea(this.stand, this.facing, this.def.swing);
  }

  /** Where the fog is on its way back into the armour (it flows through anything). */
  get slideTo(): Point | undefined {
    if (this.action !== 'return') return undefined;
    const t = this.progress;
    return {
      x: this.returnFrom.x + (this.stand.x - this.returnFrom.x) * t,
      y: this.returnFrom.y + (this.stand.y - this.returnFrom.y) * t,
    };
  }

  update(delta: number, { leader, feet }: GloomKnightView): void {
    if (this.action === 'defeated') return;
    // In his armour, where he stands is where his armour is.
    if (!this.isFog) this.stand = { ...feet };
    const flinching = this.flinchMs > 0;
    this.flinchMs = Math.max(0, this.flinchMs - delta);
    this.timer -= delta;
    switch (this.action) {
      case 'walk':
        this.walk(leader, feet);
        return;
      case 'fog':
        this.drift(leader, feet, flinching);
        return;
      default:
        this.velocity = STILL;
        if (this.timer <= 0) this.next();
    }
  }

  /** A blow lands on him: what it does depends on what he's doing. */
  hit({ damage, knockback, lit, blast = false }: KnightBlow): HitOutcome {
    if (this.action === 'fog') {
      if (this.rising || (!lit && !blast)) return 'blocked';
      this.velocity = knockback;
      return this.hurt(damage, this.def.fog.backAfterDamage, 'return');
    }
    if (this.open) return this.hurt(damage, this.def.fogAfterDamage, 'open');
    const armoured =
      this.action === 'walk' ||
      this.action === 'windup' ||
      this.action === 'swing' ||
      this.action === 'pull';
    if (blast && armoured) {
      this.start('stagger', this.def.staggerMs);
      this.velocity = STILL;
    }
    return 'blocked';
  }

  /** The boomerang: it holds the fog still for a moment in the light; off the armour it clinks. */
  hold(ms: number, lit: boolean): boolean {
    if (this.action !== 'fog' || this.rising || !lit) return false;
    this.flinchMs = Math.max(this.flinchMs, ms);
    this.velocity = STILL;
    return true;
  }

  private hurt(damage: number, limit: number, then: 'open' | 'return'): HitOutcome {
    this.hp = Math.max(0, this.hp - damage);
    this.lost += damage;
    this.flinchMs = this.def.flinchMs;
    if (this.hp === 0) {
      this.action = 'defeated';
      this.velocity = STILL;
      return 'defeated';
    }
    // The fog still reels back from its last blow before it turns home (see `drift`).
    if (this.lost >= limit && then === 'open') this.start('open', this.def.openMs);
    return 'hurt';
  }

  private start(action: GloomKnightAction, ms: number): void {
    this.action = action;
    this.timer = this.actionMs = ms;
  }

  /** After the leader; once he's in front within reach, the sword goes up. */
  private walk(leader: Point, feet: Point): void {
    this.facing = facingTo(feet, leader);
    // A moment's rest after each swing before he comes on again.
    if (this.timer > 0) {
      this.velocity = STILL;
      return;
    }
    this.velocity = towards(feet, leader, this.def.walkSpeed / this.pace);
    if (!inside(swingArea(feet, this.facing, this.def.swing), leader)) return;
    this.velocity = STILL;
    this.start('windup', this.def.swing.warnMs * this.pace);
  }

  private drift(leader: Point, feet: Point, flinching: boolean): void {
    if (this.rising) {
      this.velocity = towards(leader, feet, this.def.fog.riseSpeed);
      return;
    }
    if (flinching && this.flinchMs > 0) return; // pushed back, or held by the boomerang
    if (this.timer <= 0 || this.lost >= this.def.fog.backAfterDamage) {
      this.returnFrom = { ...feet };
      this.velocity = STILL;
      this.start('return', this.def.fog.returnMs);
      return;
    }
    this.velocity = towards(feet, leader, this.def.fog.speed / this.pace);
  }

  private next(): void {
    const { swing, pullMs, restMs, closeMs, fog } = this.def;
    switch (this.action) {
      case 'windup':
        this.start('swing', swing.downMs);
        return;
      case 'swing':
        // Never shorter: it's the boys' chance, however fast he gets.
        this.start('stuck', swing.stuckMs);
        return;
      case 'stuck':
        this.start('pull', pullMs * this.pace);
        return;
      case 'open':
        this.lost = 0;
        this.start('fog', fog.outMs);
        return;
      case 'return':
        this.lost = 0;
        this.start('close', closeMs);
        return;
      case 'close':
        this.rounds += 1;
        this.start('walk', restMs * this.pace);
        return;
      default:
        this.start('walk', restMs * this.pace);
    }
  }
}
