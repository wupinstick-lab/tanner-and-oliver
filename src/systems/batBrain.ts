import type { Point } from './dash';

/**
 * Velocity `ms` into a swoop: straight along `heading` (a unit vector) at `speed`, swaying
 * from side to side in a wave of `amplitude` px every `periodMs`, so it flies a wavy line.
 */
export function swoopVelocity(
  heading: Point,
  speed: number,
  ms: number,
  amplitude: number,
  periodMs: number,
): Point {
  const omega = (Math.PI * 2) / periodMs;
  // The side offset is amplitude * sin(omega * t); its rate of change is the sideways speed.
  const side = amplitude * omega * 1000 * Math.cos(omega * ms);
  return { x: heading.x * speed - heading.y * side, y: heading.y * speed + heading.x * side };
}

/** A unit vector from `from` to `to` (straight down if they're the same point). */
export function headingTo(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length === 0 ? { x: 0, y: 1 } : { x: dx / length, y: dy / length };
}

/** How long to swoop to pass `overshoot` px beyond the target at `speed` (px/s). */
export function swoopMs(from: Point, to: Point, speed: number, overshoot: number): number {
  return ((Math.hypot(to.x - from.x, to.y - from.y) + overshoot) / speed) * 1000;
}

/** Height (px) it flies at, bobbing gently by `bob` px every `periodMs`. */
export function flyHeight(base: number, bob: number, ms: number, periodMs: number): number {
  return Math.round(base + bob * Math.sin((ms / periodMs) * Math.PI * 2));
}
