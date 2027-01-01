import type { Facing } from '../components/movement';
import type { FlagName } from '../data/flags';
import type { Rect } from './combat';
import type { Point } from './dash';
import { FACING_STEP } from './shield';

/**
 * A stone statue that fires magic bolts, placed by the middle of its base: along one lane
 * (`direction`), or at the leader while it can see him (`aims`). With a `flag`, its own bolt
 * sent back puts it to sleep for good and opens that flag's gates.
 */
export interface BoltStatueSpot extends Point {
  aim: Facing | 'leader';
  intervalMs: number;
  /** When its first bolt comes after the room loads; one interval if it isn't given. */
  offsetMs?: number;
  flag?: FlagName;
}

/** Time until the next bolt of a statue (or a storm puff). */
export interface ShotClock {
  waitMs: number;
}

export function startStatueClock(spot: BoltStatueSpot, warnMs: number): ShotClock {
  // Never without a warning, even right after the boys walk in.
  return { waitMs: Math.max(warnMs, spot.offsetMs ?? spot.intervalMs) };
}

/**
 * Counts down to the next bolt. A shooter that can't see its target holds just before its
 * warning, so he always gets the full warning once he steps into sight.
 */
export function tickShot(
  clock: ShotClock,
  deltaMs: number,
  intervalMs: number,
  warnMs: number,
  seesTarget: boolean,
): { warning: boolean; fires: boolean } {
  clock.waitMs -= deltaMs;
  if (!seesTarget) {
    clock.waitMs = Math.max(clock.waitMs, warnMs);
    return { warning: false, fires: false };
  }
  if (clock.waitMs > 0) return { warning: clock.waitMs < warnMs, fires: false };
  // Late by a frame at most; after a long stall it doesn't fire a burst to catch up.
  clock.waitMs = Math.max(warnMs, clock.waitMs + intervalMs);
  return { warning: false, fires: true };
}

/** Unit vector from one point to another (down if they're the same spot). */
export function aimAt(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length === 0 ? { x: 0, y: 1 } : { x: dx / length, y: dy / length };
}

/** Which way a statue shoots, from `muzzle` (its middle), with the leader's middle at `target`. */
export function statueAim(spot: BoltStatueSpot, muzzle: Point, target: Point): Point {
  return spot.aim === 'leader' ? aimAt(muzzle, target) : { ...FACING_STEP[spot.aim] };
}

/** Whether nothing a bolt stops at lies between two points. */
export function clearShot(
  from: Point,
  to: Point,
  stepPx: number,
  canPass: (p: Point) => boolean,
): boolean {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.ceil(distance / stepPx);
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    if (!canPass({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k })) {
      return false;
    }
  }
  return true;
}

/** Splits this frame's flight into steps no longer than `stepPx` (px each). */
export function boltSteps(deltaMs: number, speed: number, stepPx: number): number[] {
  const distance = (speed * deltaMs) / 1000;
  const count = Math.ceil(distance / stepPx);
  return Array.from({ length: count }, () => distance / count);
}

/** The square around a bolt's middle that hits things. */
export function boltHitbox(at: Point, size: number): Rect {
  return { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size };
}
