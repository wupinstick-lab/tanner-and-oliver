import type { Facing } from '../components/movement';
import type { Point } from './dash';

/** One step along each way it can face. */
export const FACING_STEP: Readonly<Record<Facing, Point>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/**
 * The way to charge if the target stands in line with it: in the same row or column (give or
 * take `tolerance` px) and no further than `range` px along it. Otherwise undefined.
 */
export function lineUp(toTarget: Point, tolerance: number, range: number): Facing | undefined {
  const { x, y } = toTarget;
  if (Math.abs(y) <= tolerance && Math.abs(x) <= range && x !== 0) return x > 0 ? 'right' : 'left';
  if (Math.abs(x) <= tolerance && Math.abs(y) <= range && y !== 0) return y > 0 ? 'down' : 'up';
  return undefined;
}

/** How its shell takes a blow: a bomb's blast always lands (and breaks it for good). */
export interface ShellBlow {
  shellBroken: boolean;
  dizzy: boolean;
  blast: boolean;
}

/** Whether a blow gets through: its shell turns blows aside unless broken or it's dizzy. */
export function blowLands({ shellBroken, dizzy, blast }: ShellBlow): boolean {
  return blast || shellBroken || dizzy;
}

/**
 * Whether nothing solid lies on the straight line from `from` to `to`, checked every `step`
 * px with `walkable` (the room's collision tiles).
 */
export function clearLine(
  from: Point,
  to: Point,
  step: number,
  walkable: (x: number, y: number) => boolean,
): boolean {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / step);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!walkable(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)) return false;
  }
  return true;
}
