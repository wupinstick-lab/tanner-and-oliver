import type { CRAB, GULL } from '../data/critters';
import type { Rect } from './combat';
import type { Point } from './dash';

type CrabTuning = typeof CRAB;
type GullTuning = typeof GULL;
type Side = -1 | 1;

export interface CrabState {
  x: number;
  /** Which way it is going; 0 while it rests. */
  direction: Side | 0;
  scurrying: boolean;
  /** What is left of this stroll or rest. */
  leftMs: number;
}

export function newCrab(area: Rect): CrabState {
  return { x: area.x + area.width / 2, direction: 0, scurrying: false, leftMs: 0 };
}

/**
 * One frame of a crab: it only ever goes sideways, inside its area. When the boy comes near
 * it scurries away from him; at the end of its strip it turns round and runs back past him,
 * and keeps that up until he is far enough away.
 */
export function stepCrab(
  crab: CrabState,
  deltaMs: number,
  boy: Point,
  area: Rect,
  tuning: CrabTuning,
  random: () => number,
): CrabState {
  const right = area.x + area.width;
  const distance = Math.hypot(crab.x - boy.x, area.y + area.height / 2 - boy.y);
  const scurrying = distance <= (crab.scurrying ? tuning.calmRadius : tuning.fleeRadius);
  let { direction, leftMs } = crab;
  if (scurrying) {
    if (!crab.scurrying || direction === 0) direction = crab.x >= boy.x ? 1 : -1;
    leftMs = 0;
  } else {
    leftMs -= deltaMs;
    if (leftMs <= 0) {
      const rests = crab.direction !== 0;
      direction = rests ? 0 : random() < 0.5 ? -1 : 1;
      const span = rests ? tuning.restMs : tuning.strollMs;
      leftMs = span.min + random() * (span.max - span.min);
    }
  }
  if (direction < 0 && crab.x <= area.x) direction = 1;
  else if (direction > 0 && crab.x >= right) direction = -1;
  const speed = scurrying ? tuning.scurrySpeed : tuning.strollSpeed;
  const x = crab.x + (direction * speed * deltaMs) / 1000;
  return { x: Math.min(Math.max(x, area.x), right), direction, scurrying, leftMs };
}

export interface GullState {
  mode: 'perched' | 'leaving' | 'away' | 'returning';
  /** The spot on the ground under it, and how high over that it flies. */
  x: number;
  y: number;
  height: number;
  side: Side;
  awayMs: number;
}

export function newGull(perch: Point): GullState {
  return { mode: 'perched', x: perch.x, y: perch.y, height: 0, side: -1, awayMs: 0 };
}

/**
 * One frame of a gull: it sits on its perch until the boy comes near, flaps off away from him
 * and out over the sea, and flies back once he has left its perch alone for a while.
 */
export function stepGull(
  gull: GullState,
  deltaMs: number,
  boy: Point,
  perch: Point,
  room: { widthPx: number; heightPx: number },
  tuning: GullTuning,
): GullState {
  const seconds = deltaMs / 1000;
  const boyToPerch = Math.hypot(perch.x - boy.x, perch.y - boy.y);
  switch (gull.mode) {
    case 'perched':
      if (boyToPerch > tuning.fleeRadius) return gull;
      return { ...gull, mode: 'leaving', side: gull.x >= boy.x ? 1 : -1 };
    case 'leaving': {
      const next = {
        ...gull,
        x: gull.x + gull.side * tuning.flySpeed * seconds,
        y: gull.y - tuning.flySpeed * tuning.seaward * seconds,
        height: Math.min(gull.height + tuning.climbSpeed * seconds, tuning.height),
      };
      const gone =
        next.x < -tuning.offMap || next.x > room.widthPx + tuning.offMap || next.y < -tuning.offMap;
      return gone ? { ...next, mode: 'away', awayMs: tuning.awayMs } : next;
    }
    case 'away': {
      const awayMs = Math.max(gull.awayMs - deltaMs, 0);
      if (awayMs > 0 || boyToPerch <= tuning.returnRadius) return { ...gull, awayMs };
      return { ...gull, awayMs, mode: 'returning', side: perch.x >= gull.x ? 1 : -1 };
    }
    case 'returning': {
      // Somebody is at its perch again: it turns away before it lands.
      if (boyToPerch <= tuning.fleeRadius) {
        return { ...gull, mode: 'leaving', side: gull.x >= boy.x ? 1 : -1 };
      }
      const dx = perch.x - gull.x;
      const dy = perch.y - gull.y;
      const left = Math.hypot(dx, dy);
      const step = tuning.flySpeed * seconds;
      if (left <= step) return { ...newGull(perch), side: gull.side };
      // It comes down over the last stretch, at the same rate it climbs.
      const glide = ((left - step) / tuning.flySpeed) * tuning.climbSpeed;
      return {
        ...gull,
        x: gull.x + (dx / left) * step,
        y: gull.y + (dy / left) * step,
        height: Math.min(tuning.height, glide, gull.height + tuning.climbSpeed * seconds),
      };
    }
  }
}
