import { velocityFromInput, type DirectionInput, type Facing } from '../components/movement';
import { boxAtFeet, rectsOverlap, type Rect } from './combat';

export interface Point {
  x: number;
  y: number;
}

export interface BodySize {
  width: number;
  height: number;
}

const NO_DIRECTION: DirectionInput = { up: false, down: false, left: false, right: false };

/** A dash goes the way being steered (8-way), or the way the boy faces if standing still. */
export function dashVelocity(input: DirectionInput, facing: Facing, speed: number): Point {
  const steered = velocityFromInput(input, speed);
  if (steered.x !== 0 || steered.y !== 0) return steered;
  return velocityFromInput({ ...NO_DIRECTION, [facing]: true }, speed);
}

/**
 * Where a boy ends up when a dash finishes with his feet at (x, y). Undefined means he came
 * down in a gap. A body that only clips an edge is nudged off it, so a near miss counts.
 */
export function landingSpot(feet: Point, body: BodySize, gaps: readonly Rect[]): Point | undefined {
  let { x, y } = feet;
  const middle = body.height / 2;
  for (const gap of gaps) {
    const box = boxAtFeet(x, y, body.width, body.height);
    if (!rectsOverlap(box, gap)) continue;
    const insideX = x >= gap.x && x < gap.x + gap.width;
    const insideY = y - middle >= gap.y && y - middle < gap.y + gap.height;
    if (insideX && insideY) return undefined;
    if (!insideX) {
      x = x < gap.x ? gap.x - body.width / 2 : gap.x + gap.width + body.width / 2;
    } else {
      y = y - middle < gap.y ? gap.y : gap.y + gap.height + body.height;
    }
  }
  return { x, y };
}

/** True if the straight line between two points passes over any gap. */
export function crossesGap(from: Point, to: Point, gaps: readonly Rect[]): boolean {
  return gaps.some((gap) => segmentHits(from, to, gap));
}

/** Clips the segment against the rectangle's two pairs of sides (Liang–Barsky). */
function segmentHits(from: Point, to: Point, rect: Rect): boolean {
  let enter = 0;
  let leave = 1;
  const axes = [
    [from.x, to.x - from.x, rect.x, rect.x + rect.width],
    [from.y, to.y - from.y, rect.y, rect.y + rect.height],
  ] as const;
  for (const [start, delta, min, max] of axes) {
    if (delta === 0) {
      if (start <= min || start >= max) return false;
      continue;
    }
    const a = (min - start) / delta;
    const b = (max - start) / delta;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter < leave;
}
