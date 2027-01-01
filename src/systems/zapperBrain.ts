import type { Point } from './dash';
import type { ShotClock } from './bolts';

/**
 * The storm puff's rules (docs/plans/dungeon-3.md §4.1): it hovers about one spot, keeping its
 * distance from the leader, and now and then puffs itself up and zaps him. When it may fire is
 * `tickShot`'s (src/systems/bolts.ts), the same as for a statue that aims.
 */
export interface HoverNumbers {
  hoverSpeed: number;
  /** Backs off when the leader is nearer than this, and comes closer when he's further (px). */
  keepAway: number;
  comeWithin: number;
  /** Takes notice of him this far off (px). */
  noticeRadius: number;
  /** Never goes further than this from where it was placed, e.g. over its pit (px). */
  roamRadius: number;
}

/** Slack before it heads home, so it doesn't jitter at the edge of where it roams (px). */
const ROAM_SLACK_PX = 2;

function towards(from: Point, to: Point, speed: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length === 0 ? { x: 0, y: 0 } : { x: (dx / length) * speed, y: (dy / length) * speed };
}

/** Its velocity while it hovers at `at`, given its home spot and where the leader is. */
export function hoverVelocity(at: Point, home: Point, target: Point, n: HoverNumbers): Point {
  const still = { x: 0, y: 0 };
  const strayed = Math.hypot(at.x - home.x, at.y - home.y);
  // Knocked away from its spot: straight back.
  if (strayed > n.roamRadius + ROAM_SLACK_PX) return towards(at, home, n.hoverSpeed);
  const distance = Math.hypot(target.x - at.x, target.y - at.y);
  if (distance > n.noticeRadius) return still;
  if (distance >= n.keepAway && distance <= n.comeWithin) return still;
  const to = towards(at, target, n.hoverSpeed);
  const v = distance < n.keepAway ? { x: -to.x, y: -to.y } : to;
  const outward = v.x * (at.x - home.x) + v.y * (at.y - home.y) > 0;
  return strayed >= n.roamRadius && outward ? still : v;
}

/** Its first shot's wait, from where it was placed, so the puffs in a room take turns. */
export function startPuffClock(at: Point, warnMs: number, intervalMs: number): ShotClock {
  return { waitMs: warnMs + (Math.round(Math.abs(at.x * 31 + at.y * 17)) % intervalMs) };
}
