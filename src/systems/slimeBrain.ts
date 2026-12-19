/** What a slime is doing: wandering around on its own, or hopping after the leader. */
export type SlimeMode = 'wander' | 'chase';

export interface ChaseRange {
  chaseRadius: number;
  giveUpRadius: number;
}

/**
 * Starts chasing inside chaseRadius and only gives up beyond the larger giveUpRadius, so a
 * slime doesn't flip back and forth when the boy stands right at the edge.
 */
export function nextSlimeMode(mode: SlimeMode, distance: number, range: ChaseRange): SlimeMode {
  if (mode === 'wander') return distance <= range.chaseRadius ? 'chase' : 'wander';
  return distance > range.giveUpRadius ? 'wander' : 'chase';
}

/**
 * Velocity for the next hop: straight at the target while chasing, or in a random
 * direction (from `random`, 0..1) while wandering.
 */
export function hopVelocity(
  mode: SlimeMode,
  toTarget: { x: number; y: number },
  speed: number,
  random: () => number,
): { x: number; y: number } {
  const dist = Math.hypot(toTarget.x, toTarget.y);
  if (mode === 'chase' && dist > 0) {
    return { x: (toTarget.x / dist) * speed, y: (toTarget.y / dist) * speed };
  }
  const angle = random() * Math.PI * 2;
  return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
}

/**
 * Where the small slimes land when one splits: `count` of them spread evenly left and right
 * of where it stood, `spread` px apart.
 */
export function splitSpots(at: { x: number; y: number }, count: number, spread: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: at.x + (i - (count - 1) / 2) * spread,
    y: at.y,
  }));
}
