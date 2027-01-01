import { GLOOM_FALL_MS, GLOOM_LIFT_MS } from '../data/lighting';

/**
 * How dark a gloom room is (0 lit, 1 fully dark) `deltaMs` on (docs/plans/dungeon-3.md §2.4).
 * The Gloom comes in while any of the room's relightable torches is out, and lifts once they
 * all burn again; it may turn round half way.
 */
export function tickGloom(amount: number, allLit: boolean, deltaMs: number): number {
  const step = allLit ? -deltaMs / GLOOM_LIFT_MS : deltaMs / GLOOM_FALL_MS;
  return Math.min(1, Math.max(0, amount + step));
}
