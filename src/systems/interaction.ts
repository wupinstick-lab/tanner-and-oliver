import type { Facing } from '../components/movement';
import { boxAtFeet, rectsOverlap, swordHitbox, type Rect, type SwordShape } from './combat';

/** Something standing still that can be talked to, placed by its feet. */
export interface Talkable {
  x: number;
  y: number;
}

export interface TalkShape {
  /** The box in front of the leader (same shape rules as the sword's). */
  front: SwordShape;
  /** Each NPC's talkable area, standing on their feet. */
  npcWidth: number;
  npcHeight: number;
}

/** The box in front of a boy standing with his feet at (x, y). */
export function talkBox(x: number, y: number, facing: Facing, shape: TalkShape): Rect {
  return swordHitbox(x, y, facing, shape.front);
}

/** The nearest NPC in front of the leader, if any (CLAUDE.md: check the facing direction). */
export function talkTarget<T extends Talkable>(
  x: number,
  y: number,
  facing: Facing,
  npcs: readonly T[],
  shape: TalkShape,
): T | undefined {
  const size = { width: shape.npcWidth, height: shape.npcHeight };
  return frontTarget(x, y, facing, npcs, shape.front, () => size);
}

/**
 * The nearest thing in front of a boy standing at (x, y), if any. Each thing stands on
 * its (x, y) with the area `sizeOf` gives it, e.g. a chest's front.
 */
export function frontTarget<T extends Talkable>(
  x: number,
  y: number,
  facing: Facing,
  things: readonly T[],
  front: SwordShape,
  sizeOf: (thing: T) => { width: number; height: number },
): T | undefined {
  const box = swordHitbox(x, y, facing, front);
  let best: T | undefined;
  let bestDist = Infinity;
  for (const thing of things) {
    const { width, height } = sizeOf(thing);
    if (!rectsOverlap(box, boxAtFeet(thing.x, thing.y, width, height))) continue;
    const dist = Math.hypot(thing.x - x, thing.y - y);
    if (dist < bestDist) {
      best = thing;
      bestDist = dist;
    }
  }
  return best;
}

const OPPOSITE: Record<Facing, Facing> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** The boy faces the NPC, so the NPC turns the opposite way to face him back. */
export function oppositeFacing(facing: Facing): Facing {
  return OPPOSITE[facing];
}
