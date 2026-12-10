import type { Facing } from '../components/movement';
import { boxAtFeet, rectsOverlap, type Rect } from './combat';
import type { Point } from './dash';

const STEP: Record<Facing, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/**
 * Where a thrown thing comes down: up to `distance` px from `from` in the facing
 * direction, stopping short of the first spot that isn't open (a wall, a block...).
 * `isOpen` is asked about the thing's ground point, one pixel at a time.
 */
export function landingPoint(
  from: Point,
  facing: Facing,
  distance: number,
  isOpen: (p: Point) => boolean,
): Point {
  const step = STEP[facing];
  let last = { ...from };
  for (let d = 1; d <= distance; d++) {
    const next = { x: from.x + step.x * d, y: from.y + step.y * d };
    if (!isOpen(next)) break;
    last = next;
  }
  return last;
}

/** A thrown thing in the air: its ground point, and how high above it the thing is drawn. */
export interface FlightPoint extends Point {
  height: number;
}

/**
 * Where a throw is at `t` (0 = just thrown, 1 = landed). It leaves from `startHeight` over
 * the boy's head, rises a little (`arc`) and comes down to the ground at `to`.
 */
export function flightPoint(
  from: Point,
  to: Point,
  t: number,
  startHeight: number,
  arc: number,
): FlightPoint {
  const k = Math.min(1, Math.max(0, t));
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    height: startHeight * (1 - k) + arc * 4 * k * (1 - k),
  };
}

/** A thrown thing knocks what it hits on in the direction it was flying. */
export function throwKnockback(facing: Facing, speed: number): Point {
  const step = STEP[facing];
  return { x: step.x * speed, y: step.y * speed };
}

/** How long a throw of `distance` px stays in the air at `speed` px/s (never zero). */
export function flightMs(distance: number, speed: number): number {
  return Math.max(1, (distance / speed) * 1000);
}

/** The first target whose hurtbox a thrown thing's box (on its ground point) touches. */
export function thrownHit<T extends { hurtbox: Rect }>(
  at: Point,
  size: number,
  targets: readonly T[],
): T | undefined {
  const box = boxAtFeet(at.x, at.y, size, size);
  return targets.find((t) => rectsOverlap(box, t.hurtbox));
}
