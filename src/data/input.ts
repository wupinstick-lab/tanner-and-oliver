/**
 * The input map. CLAUDE.md: do not change this without asking.
 * Keys are Phaser KeyCode names (Phaser.Input.Keyboard.KeyCodes).
 */
export const INPUT_MAP = {
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
  attack: ['J', 'SPACE'],
  interact: ['K', 'E'],
  item: ['L'],
  swap: ['Q', 'TAB'],
  dash: ['SHIFT'],
  pause: ['ESC', 'ENTER'],
} as const;

export type InputAction = keyof typeof INPUT_MAP;
