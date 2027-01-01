import type { Facing } from '../components/movement';
import type { Point } from './dash';

export const FACING_STEP: Record<Facing, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** What the leader is busy with; any of these keeps his shield down. */
export interface Hands {
  hasShield: boolean;
  swinging: boolean;
  dashing: boolean;
  throwing: boolean;
  lifting: boolean;
  carrying: boolean;
  /** Holding on to a block, or stepping back with it. */
  gripping: boolean;
  knockedBack: boolean;
}

/** The shield is up by itself whenever his hands are free; there's no button for it. */
export function isShieldUp({ hasShield, ...busy }: Hands): boolean {
  return hasShield && !Object.values(busy).some(Boolean);
}

/** Whether `to` (any length) points within `halfAngle` degrees of the way he faces. */
export function isInFront(facing: Facing, to: Point, halfAngle: number): boolean {
  const length = Math.hypot(to.x, to.y);
  if (length === 0) return false;
  const step = FACING_STEP[facing];
  const cos = (to.x * step.x + to.y * step.y) / length;
  // A hair of slack, so a bolt right on the edge counts as in front.
  return cos >= Math.cos((halfAngle * Math.PI) / 180) - 1e-9;
}

/** Whether the shield stops a bolt flying along `dir`: it must come at him from the front. */
export function blocksBolt(facing: Facing, dir: Point, halfAngle: number): boolean {
  return isInFront(facing, { x: -dir.x, y: -dir.y }, halfAngle);
}

/**
 * Which way a blocked bolt goes (a unit vector): back at the enemy that fired it if that's in
 * front of him, which keeps fights forgiving; otherwise straight ahead, the way he faces,
 * which is how a statue's bolt is aimed at a storm crystal.
 */
export function bounceDirection(
  facing: Facing,
  from: Point,
  shooter: Point | undefined,
  halfAngle: number,
): Point {
  if (shooter) {
    const to = { x: shooter.x - from.x, y: shooter.y - from.y };
    const length = Math.hypot(to.x, to.y);
    if (isInFront(facing, to, halfAngle)) return { x: to.x / length, y: to.y / length };
  }
  return { ...FACING_STEP[facing] };
}
