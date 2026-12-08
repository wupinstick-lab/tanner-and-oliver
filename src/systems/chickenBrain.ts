import type { Rect } from './combat';
import type { Point } from './dash';

export interface ChickenTuning {
  fleeRadius: number;
  calmRadius: number;
  runSpeed: number;
  edgeMargin: number;
}

/**
 * Which way the chicken runs from the boy: straight away from him, but never out of its
 * area. Running into a fence it slides along it; backed into a corner it dashes off along
 * the side with the most room, past the boy, which is what makes a dash the only way to
 * catch it. Returns undefined when the boy is far enough away to stop running.
 */
export function fleeVelocity(
  chicken: Point,
  boy: Point,
  area: Rect,
  running: boolean,
  tuning: ChickenTuning,
): Point | undefined {
  const dx = chicken.x - boy.x;
  const dy = chicken.y - boy.y;
  const dist = Math.hypot(dx, dy);
  const radius = running ? tuning.calmRadius : tuning.fleeRadius;
  if (dist > radius) return undefined;
  // Standing right on it: any way out will do.
  let away = dist === 0 ? { x: 1, y: 0 } : { x: dx / dist, y: dy / dist };
  const m = tuning.edgeMargin;
  const blockedX =
    (away.x < 0 && chicken.x <= area.x + m) || (away.x > 0 && chicken.x >= area.x + area.width - m);
  const blockedY =
    (away.y < 0 && chicken.y <= area.y + m) ||
    (away.y > 0 && chicken.y >= area.y + area.height - m);
  if (blockedX && blockedY) away = cornerEscape(chicken, area);
  else if (blockedX) away = { x: 0, y: Math.sign(away.y) || roomierY(chicken, area) };
  else if (blockedY) away = { x: Math.sign(away.x) || roomierX(chicken, area), y: 0 };
  const len = Math.hypot(away.x, away.y);
  return { x: (away.x / len) * tuning.runSpeed, y: (away.y / len) * tuning.runSpeed };
}

/** Out of a corner: along whichever side of the area has more room ahead. */
function cornerEscape(chicken: Point, area: Rect): Point {
  const roomX = Math.max(chicken.x - area.x, area.x + area.width - chicken.x);
  const roomY = Math.max(chicken.y - area.y, area.y + area.height - chicken.y);
  return roomX >= roomY
    ? { x: roomierX(chicken, area), y: 0 }
    : { x: 0, y: roomierY(chicken, area) };
}

function roomierX(chicken: Point, area: Rect): number {
  return chicken.x - area.x < area.x + area.width - chicken.x ? 1 : -1;
}

function roomierY(chicken: Point, area: Rect): number {
  return chicken.y - area.y < area.y + area.height - chicken.y ? 1 : -1;
}

/** Keeps a point inside the chicken's area. */
export function clampToArea(p: Point, area: Rect): Point {
  return {
    x: Math.min(Math.max(p.x, area.x), area.x + area.width),
    y: Math.min(Math.max(p.y, area.y), area.y + area.height),
  };
}

/** A random wander step: which way to amble (a unit vector, or still to peck). */
export function wanderDirection(random: () => number): Point {
  if (random() < 0.4) return { x: 0, y: 0 };
  const angle = random() * Math.PI * 2;
  return { x: Math.cos(angle), y: Math.sin(angle) };
}
