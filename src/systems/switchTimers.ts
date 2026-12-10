import type { FlagName } from '../data/flags';
import { rectsOverlap, type Rect } from './combat';
import type { Point } from './dash';

/** A timed switch or orb that is on: its gates are open until the time runs out. */
export interface Timer {
  totalMs: number;
  leftMs: number;
}

export type Timers = Map<FlagName, Timer>;

/** Turns a timed flag on (again) for its whole time. */
export function startTimer(timers: Timers, flag: FlagName, ms: number): void {
  timers.set(flag, { totalMs: ms, leftMs: ms });
}

/** Counts every timer down; returns the flags whose time has just run out (and drops them). */
export function tickTimers(timers: Timers, delta: number): FlagName[] {
  const done: FlagName[] = [];
  for (const [flag, timer] of timers) {
    timer.leftMs -= delta;
    if (timer.leftMs <= 0) done.push(flag);
  }
  for (const flag of done) timers.delete(flag);
  return done;
}

/** How many of `count` pips still show over a running timer (all of them at the start). */
export function pipsLeft(timer: Timer, count: number): number {
  return Math.max(0, Math.ceil((timer.leftMs / timer.totalMs) * count));
}

/** A switch tile (top-left at x, y) someone's feet are on. */
export function isSteppedOn(spot: Point, tileSize: number, feet: readonly Point[]): boolean {
  return feet.some(
    (f) => f.x >= spot.x && f.x < spot.x + tileSize && f.y > spot.y && f.y <= spot.y + tileSize,
  );
}

/** A gate is open for good once its own flag or its `stays_open_flag` is set. */
export function isOpenForGood(
  gate: { flag: FlagName; staysOpenFlag?: FlagName },
  has: (flag: FlagName) => boolean,
): boolean {
  return has(gate.flag) || (gate.staysOpenFlag !== undefined && has(gate.staysOpenFlag));
}

/** A timed gate only shuts once nobody is standing in its way (nobody gets shut inside). */
export function mayShut(gate: Rect, bodies: readonly Rect[]): boolean {
  return !bodies.some((body) => rectsOverlap(gate, body));
}
