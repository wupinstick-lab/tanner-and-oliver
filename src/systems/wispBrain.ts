import { headingTo, swoopVelocity } from './batBrain';
import type { Point } from './dash';

/**
 * The fog wisp's rules (docs/plans/foggy.md §3): it fades in and out on a slow cycle and
 * drifts after the leader in a gentle wave. Only while it's shown and in the boys' lantern
 * light can blows and the boomerang touch it.
 */

/** Where it is in its fade cycle. */
export type WispPhase = 'shown' | 'fading' | 'faded' | 'appearing';

export interface FadeTiming {
  shownMs: number;
  fadeMs: number;
  fadedMs: number;
}

export function fadeCycleMs({ shownMs, fadeMs, fadedMs }: FadeTiming): number {
  return shownMs + fadeMs * 2 + fadedMs;
}

/** Its phase and how much of it shows (0..1), `ms` into its cycle (any ms; it repeats). */
export function wispPhase(ms: number, timing: FadeTiming): { phase: WispPhase; alpha: number } {
  const { shownMs, fadeMs, fadedMs } = timing;
  const cycle = fadeCycleMs(timing);
  let t = ((ms % cycle) + cycle) % cycle;
  if (t < shownMs) return { phase: 'shown', alpha: 1 };
  t -= shownMs;
  if (t < fadeMs) return { phase: 'fading', alpha: 1 - t / fadeMs };
  t -= fadeMs;
  if (t < fadedMs) return { phase: 'faded', alpha: 0 };
  t -= fadedMs;
  return { phase: 'appearing', alpha: t / fadeMs };
}

/**
 * Where a wisp starts in its cycle, from where it was placed, so the wisps in a room don't
 * all fade together.
 */
export function cycleStartMs(x: number, y: number, timing: FadeTiming): number {
  return Math.round(Math.abs(x * 7 + y * 13)) % fadeCycleMs(timing);
}

/** Drifting after the target in a wave of `amplitude` px every `periodMs`, at `speed` px/s. */
export function driftVelocity(
  from: Point,
  target: Point,
  speed: number,
  ms: number,
  amplitude: number,
  periodMs: number,
): Point {
  return swoopVelocity(headingTo(from, target), speed, ms, amplitude, periodMs);
}

/** A circle of the boys' lantern light. */
export interface LightCircle {
  x: number;
  y: number;
  radius: number;
}

/** True if `point` is inside any of the circles. */
export function inBoyLight(point: Point, circles: readonly LightCircle[]): boolean {
  return circles.some((c) => Math.hypot(point.x - c.x, point.y - c.y) <= c.radius);
}
