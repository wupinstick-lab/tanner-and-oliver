import type { Facing } from '../components/movement';
import type { GameState } from '../core/GameState';
import {
  BOMB_BLINK_FAST_MS,
  BOMB_BLINK_SLOW_MS,
  BOMB_COUNTER,
  BOMB_FUSE_MS,
  BOMB_SPARK_FPS,
  BOMB_SPARK_FRAMES,
  BOMB_MAX_COUNTER,
  BOMB_RADIUS,
  BOMB_SET_DISTANCE,
  BOMB_START_MAX,
} from '../data/bombs';
import type { Rect } from './combat';
import type { Point } from './dash';

const AHEAD: Record<Facing, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function bombCount(state: GameState): number {
  return state.counters[BOMB_COUNTER] ?? 0;
}

/** How many the bag holds. */
export function bombMax(state: GameState): number {
  return state.counters[BOMB_MAX_COUNTER] ?? BOMB_START_MAX;
}

/** Takes one bomb out of the bag; false when it's empty. */
export function useBomb(state: GameState): boolean {
  const count = bombCount(state);
  if (count <= 0) return false;
  state.counters[BOMB_COUNTER] = count - 1;
  return true;
}

/** Puts bombs in the bag, never past what it holds. */
export function addBombs(state: GameState, amount: number): void {
  state.counters[BOMB_COUNTER] = Math.min(bombMax(state), bombCount(state) + amount);
}

/** True once the fuse has run out. */
export function fuseDone(ageMs: number): boolean {
  return ageMs >= BOMB_FUSE_MS;
}

/**
 * Whether a lit bomb shows its white flash now. The flashes come faster and faster as the
 * fuse burns down, so the boys can tell when to run.
 */
export function blinkOn(ageMs: number): boolean {
  let t = 0;
  let on = false;
  while (t <= ageMs) {
    const left = Math.max(0, 1 - t / BOMB_FUSE_MS);
    t += BOMB_BLINK_FAST_MS + (BOMB_BLINK_SLOW_MS - BOMB_BLINK_FAST_MS) * left;
    on = !on;
  }
  // The first stretch is plain, the next one flashed, and so on.
  return !on;
}

/** The lit bomb's frame: the fuse spark flickers all along, the ball flashes on `blinkOn`. */
export function bombFrame(ageMs: number): string {
  const spark = Math.floor((ageMs * BOMB_SPARK_FPS) / 1000) % BOMB_SPARK_FRAMES;
  return `${blinkOn(ageMs) ? 'flash' : 'lit'}-${spark}`;
}

/**
 * What the Item button does with bombs picked. Tanner pulls a lit one out and holds it over
 * his head; pressed again it's thrown the way he's walking, or set down ahead if he's standing
 * still. Oliver can't lift, so he sets one down straight away.
 */
export type BombPress = 'set' | 'lift' | 'throw' | 'putDown';

export function bombPress(canLift: boolean, carryingBomb: boolean, moving: boolean): BombPress {
  if (carryingBomb) return moving ? 'throw' : 'putDown';
  return canLift ? 'lift' : 'set';
}

/** True when any part of the box is within `radius` of the blast's middle. */
export function inBlast(middle: Point, box: Rect, radius = BOMB_RADIUS): boolean {
  const nearX = Math.max(box.x, Math.min(middle.x, box.x + box.width));
  const nearY = Math.max(box.y, Math.min(middle.y, box.y + box.height));
  return (nearX - middle.x) ** 2 + (nearY - middle.y) ** 2 <= radius * radius;
}

/** Where a bomb is set down: a step ahead of his feet, or at his feet if that isn't open. */
export function bombSpot(feet: Point, facing: Facing, isOpen: (p: Point) => boolean): Point {
  const step = AHEAD[facing];
  const ahead = { x: feet.x + step.x * BOMB_SET_DISTANCE, y: feet.y + step.y * BOMB_SET_DISTANCE };
  return isOpen(ahead) ? ahead : { ...feet };
}
