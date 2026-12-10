import type { Facing } from '../components/movement';
import { type Rect } from './combat';
import type { Point } from './dash';

/** A lane logs roll along, again and again (a Tiled `log` rectangle). */
export interface LogLane extends Rect {
  direction: Facing;
  intervalMs: number;
  /** Starts the lane this far into its cycle, so neighbouring lanes needn't roll in step. */
  offsetMs: number;
}

export interface LogSize {
  length: number;
  thickness: number;
}

/** True when the log rolls up or down the screen (so it lies across, wide and flat). */
export function isUpDown(direction: Facing): boolean {
  return direction === 'up' || direction === 'down';
}

/** The picture's size for a lane's direction. */
export function logFrameSize(direction: Facing, size: LogSize): { width: number; height: number } {
  return isUpDown(direction)
    ? { width: size.length, height: size.thickness }
    : { width: size.thickness, height: size.length };
}

/**
 * The top-left corners of the logs in the lane `timeMs` after the room loaded. Logs slide in
 * from just outside the lane's start edge and out past its end; the lane has been rolling
 * all along, so there are logs mid-lane from the first frame.
 */
export function logsInLane(lane: LogLane, timeMs: number, speed: number, size: LogSize): Point[] {
  const along = isUpDown(lane.direction) ? lane.height : lane.width;
  const travelMs = ((along + size.thickness) / speed) * 1000;
  const cycle = (((timeMs + lane.offsetMs) % lane.intervalMs) + lane.intervalMs) % lane.intervalMs;
  const logs: Point[] = [];
  for (let age = cycle; age < travelMs; age += lane.intervalMs) {
    const moved = (age / 1000) * speed;
    switch (lane.direction) {
      case 'down':
        logs.push({ x: lane.x, y: lane.y - size.thickness + moved });
        break;
      case 'up':
        logs.push({ x: lane.x, y: lane.y + lane.height - moved });
        break;
      case 'right':
        logs.push({ x: lane.x - size.thickness + moved, y: lane.y });
        break;
      case 'left':
        logs.push({ x: lane.x + lane.width - moved, y: lane.y });
        break;
    }
  }
  return logs;
}

/** Where two rects overlap, if they do. */
export function intersection(a: Rect, b: Rect): Rect | undefined {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.width, b.x + b.width);
  const bottom = Math.min(a.y + a.height, b.y + b.height);
  if (right <= x || bottom <= y) return undefined;
  return { x, y, width: right - x, height: bottom - y };
}

/**
 * The part of a log (top-left at `at`) that hurts: its trunk, inset from the picture, and
 * only where it is inside the lane (it is hidden under the lane's ends).
 */
export function logHitbox(
  at: Point,
  lane: LogLane,
  size: LogSize,
  hit: { inset: number; depth: number },
): Rect | undefined {
  const across = (size.thickness - hit.depth) / 2;
  const trunk = isUpDown(lane.direction)
    ? {
        x: at.x + hit.inset,
        y: at.y + across,
        width: size.length - 2 * hit.inset,
        height: hit.depth,
      }
    : {
        x: at.x + across,
        y: at.y + hit.inset,
        width: hit.depth,
        height: size.length - 2 * hit.inset,
      };
  return intersection(trunk, lane);
}
