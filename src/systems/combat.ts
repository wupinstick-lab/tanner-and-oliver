import type { Facing } from '../components/movement';
import type { GameState } from '../core/GameState';

/** An axis-aligned box in world pixels; x/y is the top-left corner. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SwordShape {
  reach: number;
  width: number;
  /** How far above the feet the body's middle is, for left/right swings. */
  bodyCenterY: number;
}

/**
 * The sword's hitbox in front of a boy standing with his feet at (x, y). Up/down swings
 * start at the feet or the top of the body; left/right swings are centred on the body.
 */
export function swordHitbox(x: number, y: number, facing: Facing, sword: SwordShape): Rect {
  const { reach, width, bodyCenterY } = sword;
  const half = width / 2;
  switch (facing) {
    case 'down':
      return { x: x - half, y: y - half, width, height: reach + half };
    case 'up':
      return { x: x - half, y: y - bodyCenterY * 2 - reach, width, height: reach + half };
    case 'left':
      return { x: x - reach - half, y: y - bodyCenterY - half, width: reach + half, height: width };
    case 'right':
      return { x: x, y: y - bodyCenterY - half, width: reach + half, height: width };
  }
}

/** A box of the given size standing on the feet point (x, y), centred horizontally. */
export function boxAtFeet(x: number, y: number, width: number, height: number): Rect {
  return { x: x - width / 2, y: y - height, width, height };
}

export function middleOf({ x, y, width, height }: Rect): { x: number; y: number } {
  return { x: x + width / 2, y: y + height / 2 };
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** The part of an enemy that combat checks look at. */
export interface Hittable {
  hurtbox: Rect;
  canHurt: boolean;
  /** Blows go straight through it for now (a fog wisp out of the lantern light). */
  passesThrough?: boolean;
}

/** The first enemy touching the leader's hurtbox that is able to hurt him, if any. */
export function harmfulTouch<T extends Hittable>(enemies: readonly T[], body: Rect): T | undefined {
  return enemies.find((enemy) => enemy.canHurt && rectsOverlap(body, enemy.hurtbox));
}

/** Enemies under the blade that this swing hasn't hit yet; one swing hits each enemy once. */
export function bladeTargets<T extends Hittable>(
  enemies: readonly T[],
  blade: Rect,
  alreadyHit: ReadonlySet<T>,
): T[] {
  return enemies.filter(
    (enemy) => !alreadyHit.has(enemy) && !enemy.passesThrough && rectsOverlap(blade, enemy.hurtbox),
  );
}

/**
 * Velocity that pushes something at `to` straight away from `from`. If they're on the
 * same spot there's no direction to push in, so push down (towards the player's view).
 */
export function knockbackVelocity(
  from: { x: number; y: number },
  to: { x: number; y: number },
  speed: number,
): { x: number; y: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return { x: 0, y: speed };
  return { x: (dx / dist) * speed, y: (dy / dist) * speed };
}

/**
 * Running out of hearts is kid-friendly for now: the hearts come back and the boys start
 * again at the room's spawn point. A real Game Over screen comes later.
 */
export function reviveTeam(state: GameState, spawn: { x: number; y: number }): void {
  state.hp = state.maxHp;
  state.position = { ...spawn };
}
