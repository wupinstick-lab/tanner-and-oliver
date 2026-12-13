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

const OPPOSITE: Record<Facing, Facing> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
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

/**
 * True when every tile of `target` lies over a gap: a loose block pushed there drops into
 * the pit. A block only partly over one is stopped at the edge instead.
 */
export function fallsInto(target: Rect, gaps: readonly Rect[], tileSize: number): boolean {
  for (let y = target.y; y < target.y + target.height; y += tileSize) {
    for (let x = target.x; x < target.x + target.width; x += tileSize) {
      const middle = { x: x + tileSize / 2, y: y + tileSize / 2 };
      const over = gaps.some(
        (g) =>
          middle.x >= g.x &&
          middle.x < g.x + g.width &&
          middle.y >= g.y &&
          middle.y < g.y + g.height,
      );
      if (!over) return false;
    }
  }
  return true;
}

/** Pulling: he faces the block and holds exactly the opposite way. */
export function isPulling(facing: Facing, input: DirectionInput): boolean {
  return pushDirection(input) === OPPOSITE[facing];
}

/** Where a block he faces ends up when he pulls it: one tile toward him. */
export function pulledTo(block: Rect, facing: Facing, tileSize: number): Rect {
  return pushedTo(block, OPPOSITE[facing], tileSize);
}

/** How far he steps back while pulling (one tile, away from the block he faces). */
export function pullStep(facing: Facing, tileSize: number): Point {
  const step = STEP[OPPOSITE[facing]];
  return { x: step.x * tileSize, y: step.y * tileSize };
}

/**
 * A pull needs free floor for the block (where he stands now) and for him one tile further
 * back. `taken` must leave out the boys themselves: he moves out of the block's way.
 */
export function canPull(
  block: Rect,
  feet: Point,
  body: BodySize,
  facing: Facing,
  room: Pick<Room, 'collision' | 'tileSize'>,
  taken: readonly Rect[],
): boolean {
  if (!canSlideTo(pulledTo(block, facing, room.tileSize), room, taken)) return false;
  const back = pullStep(facing, room.tileSize);
  const box = boxAtFeet(feet.x + back.x, feet.y + back.y, body.width, body.height);
  const right = box.x + box.width - 1;
  const bottom = box.y + box.height - 1;
  const corners: Point[] = [
    { x: box.x, y: box.y },
    { x: right, y: box.y },
    { x: box.x, y: bottom },
    { x: right, y: bottom },
  ];
  return (
    corners.every(({ x, y }) => isWalkable(room, x, y)) && !taken.some((r) => rectsOverlap(r, box))
  );
}

/** True when every one of the switches has a block sitting squarely on it. */
export function allPressed(switches: readonly Point[], blocks: readonly Rect[]): boolean {
  return (
    switches.length > 0 && switches.every((s) => blocks.some((b) => b.x === s.x && b.y === s.y))
  );
}
