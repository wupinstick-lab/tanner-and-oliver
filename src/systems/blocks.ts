import type { DirectionInput, Facing } from '../components/movement';
import { boxAtFeet, rectsOverlap, type Rect } from './combat';
import type { BodySize, Point } from './dash';
import { isWalkable, type Room } from './rooms';

const STEP: Record<Facing, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** Blocks only move in straight lines: exactly one direction must be held. */
export function pushDirection(input: DirectionInput): Facing | undefined {
  const held = (['up', 'down', 'left', 'right'] as const).filter((d) => input[d]);
  return held.length === 1 ? held[0] : undefined;
}

/** True if a body standing at `feet` is up against the side of `block` it would push. */
export function isAgainst(
  feet: Point,
  body: BodySize,
  direction: Facing,
  block: Rect,
  reach: number,
): boolean {
  const box = boxAtFeet(feet.x, feet.y, body.width, body.height);
  const step = STEP[direction];
  return rectsOverlap({ ...box, x: box.x + step.x * reach, y: box.y + step.y * reach }, block);
}

/** Where a block ends up one tile further along. */
export function pushedTo(block: Rect, direction: Facing, tileSize: number): Rect {
  const step = STEP[direction];
  return { ...block, x: block.x + step.x * tileSize, y: block.y + step.y * tileSize };
}

/**
 * A block may slide onto open floor inside the room that nothing else is using. A big
 * block needs every tile under it open.
 */
export function canSlideTo(
  target: Rect,
  room: Pick<Room, 'collision' | 'tileSize'>,
  taken: readonly Rect[],
): boolean {
  const size = room.tileSize;
  for (let y = target.y; y < target.y + target.height; y += size) {
    for (let x = target.x; x < target.x + target.width; x += size) {
      if (!isWalkable(room, x + size / 2, y + size / 2)) return false;
    }
  }
  return !taken.some((r) => rectsOverlap(r, target));
}

/** True when every one of the switches has a block sitting squarely on it. */
export function allPressed(switches: readonly Point[], blocks: readonly Rect[]): boolean {
  return (
    switches.length > 0 && switches.every((s) => blocks.some((b) => b.x === s.x && b.y === s.y))
  );
}
