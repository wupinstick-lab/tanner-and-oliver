import type { BoyId } from '../core/GameState';
import type { Facing } from '../components/movement';
import type { Rect } from './combat';
import type { Point } from './dash';

const STEP: Record<Facing, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** A boomerang in the air. Out until it has gone its range or hit something, then back. */
export interface Flight {
  x: number;
  y: number;
  /** Unit vector it flies out along. */
  dir: Point;
  travelled: number;
  phase: 'out' | 'back';
  /** Who threw it: it comes back to him even if the other boy leads by then. */
  thrower: BoyId;
}

export interface FlightNumbers {
  range: number;
  speed: number;
  returnSpeed: number;
  catchRadius: number;
}

/**
 * Which way it goes: the direction held (8-way, like walking, so diagonals are as long as
 * straight throws), or the way he faces if nothing is held.
 */
export function throwDirection(held: Point, facing: Facing): Point {
  const length = Math.hypot(held.x, held.y);
  if (length > 0) return { x: held.x / length, y: held.y / length };
  return STEP[facing];
}

export function startFlight(from: Point, dir: Point, thrower: BoyId): Flight {
  return { x: from.x, y: from.y, dir, travelled: 0, phase: 'out', thrower };
}

/** Turns it back early (it hit a wall, an enemy or an orb). */
export function turnBack(flight: Flight): void {
  flight.phase = 'back';
}

/**
 * Moves it on by `deltaMs`: out along its direction until it has gone `range`, then
 * straight back to `home` (the thrower, who may have moved). Returns true once caught.
 */
export function stepFlight(
  flight: Flight,
  deltaMs: number,
  home: Point,
  numbers: FlightNumbers,
): boolean {
  const seconds = deltaMs / 1000;
  if (flight.phase === 'out') {
    const step = Math.min(numbers.speed * seconds, numbers.range - flight.travelled);
    flight.x += flight.dir.x * step;
    flight.y += flight.dir.y * step;
    flight.travelled += step;
    if (flight.travelled >= numbers.range) flight.phase = 'back';
    return false;
  }
  const dx = home.x - flight.x;
  const dy = home.y - flight.y;
  const distance = Math.hypot(dx, dy);
  const step = numbers.returnSpeed * seconds;
  if (distance <= numbers.catchRadius || distance <= step) {
    flight.x = home.x;
    flight.y = home.y;
    return true;
  }
  flight.x += (dx / distance) * step;
  flight.y += (dy / distance) * step;
  return false;
}

/** The square around its middle that hits things. */
export function flightHitbox(flight: Point, size: number): Rect {
  return { x: flight.x - size / 2, y: flight.y - size / 2, width: size, height: size };
}
