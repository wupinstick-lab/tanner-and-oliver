import type { Facing } from '../components/movement';
import { facingFromVelocity } from '../components/movement';
import type { Point } from './dash';

/** Where the thorn snapper's head is: out, pulled into its shell, or lying on its back. */
export type ShellState = 'upright' | 'hidden' | 'flipped';

/** Its shell turns every blow aside until the boomerang has flipped it over. */
export function shellBlocks(shell: ShellState): boolean {
  return shell !== 'flipped';
}

/** Close enough, and rested since the last snap. */
export function canSnap(distance: number, snapRange: number, cooldownMs: number): boolean {
  return distance <= snapRange && cooldownMs <= 0;
}

/** Plods straight at the target at `speed`, turned to face the way it walks. */
export function plodToward(
  toTarget: Point,
  speed: number,
  facing: Facing,
): { velocity: Point; facing: Facing } {
  const dist = Math.hypot(toTarget.x, toTarget.y);
  if (dist === 0) return { velocity: { x: 0, y: 0 }, facing };
  return {
    velocity: { x: (toTarget.x / dist) * speed, y: (toTarget.y / dist) * speed },
    facing: facingFromVelocity(toTarget.x, toTarget.y, facing),
  };
}
