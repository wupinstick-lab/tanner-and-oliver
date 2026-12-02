export interface DirectionInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export type Facing = 'up' | 'down' | 'left' | 'right';

/** 8-way velocity with diagonals normalised so they aren't faster than straight lines. */
export function velocityFromInput(input: DirectionInput, speed: number): { x: number; y: number } {
  const dx = Number(input.right) - Number(input.left);
  const dy = Number(input.down) - Number(input.up);
  if (dx === 0 && dy === 0) return { x: 0, y: 0 };
  const length = Math.hypot(dx, dy);
  return { x: (dx / length) * speed, y: (dy / length) * speed };
}

/**
 * 4-way facing for sprites and interaction. On diagonals, keep the current facing
 * if it's one of the pressed directions, so the sprite doesn't flicker.
 */
export function facingFromInput(input: DirectionInput, current: Facing): Facing {
  const pressed: Facing[] = [];
  if (input.up && !input.down) pressed.push('up');
  if (input.down && !input.up) pressed.push('down');
  if (input.left && !input.right) pressed.push('left');
  if (input.right && !input.left) pressed.push('right');
  if (pressed.length === 0 || pressed.includes(current)) return current;
  return pressed[0] ?? current;
}
