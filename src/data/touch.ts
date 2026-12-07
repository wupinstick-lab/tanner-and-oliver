import type { BoyId } from '../core/GameState';
import type { GameMode } from '../core/GameStateMachine';
import type { InputAction } from './input';

/**
 * Layout of the on-screen touch controls, in game pixels (320x180 screen).
 * A game pixel is about 2–2.5 CSS pixels on a phone held sideways, so the
 * button radii below give targets of roughly 55–65 CSS px for a kid's thumb.
 */
export interface TouchButton {
  action: InputAction;
  x: number;
  y: number;
  radius: number;
  icon: string;
  /** Shown only while this boy leads (his own ability). */
  onlyBoy?: BoyId;
}

/** Extra invisible margin around each button so near-misses still count. */
export const TOUCH_HIT_MARGIN = 3;

export const TOUCH_BUTTONS: readonly TouchButton[] = [
  { action: 'attack', x: 288, y: 146, radius: 15, icon: 'touch-icon-attack' },
  { action: 'interact', x: 296, y: 112, radius: 12, icon: 'touch-icon-interact' },
  { action: 'item', x: 262, y: 120, radius: 12, icon: 'touch-icon-item' },
  { action: 'swap', x: 253, y: 156, radius: 12, icon: 'touch-icon-swap' },
  { action: 'dash', x: 227, y: 137, radius: 12, icon: 'touch-icon-dash', onlyBoy: 'oliver' },
  { action: 'pause', x: 308, y: 12, radius: 8, icon: 'touch-icon-pause' },
];

/** Room the pause button takes at the top-right, so the HUD name moves left of it. */
export const TOUCH_PAUSE_RESERVED_WIDTH = 20;

/** The joystick appears where the thumb lands, anywhere left of this x. */
export const STICK_ZONE_MAX_X = 160;
export const STICK_BASE_RADIUS = 18;
export const STICK_KNOB_RADIUS = 7;
/** How far the knob can travel from the centre. */
export const STICK_MAX_TRAVEL = 14;
/** Small wiggles near the centre don't move the boy. */
export const STICK_DEAD_ZONE = 4;
/** Where the faint resting joystick sits, hinting where to put a thumb. */
export const STICK_REST_X = 40;
export const STICK_REST_Y = 138;
/** Gap kept between the joystick ring and the screen edge. */
export const STICK_EDGE_MARGIN = 2;

/** Slightly see-through, per the request; brighter while a thumb is on it. */
export const TOUCH_FILL_ALPHA = 0.5;
export const TOUCH_FILL_PRESSED_ALPHA = 0.8;
export const TOUCH_RIM_ALPHA = 0.8;
export const TOUCH_ICON_ALPHA = 0.9;
export const STICK_REST_ALPHA = 0.35;

/** The controls show in these modes; elsewhere (e.g. Paused) a tap means something else. */
export const TOUCH_VISIBLE_MODES: readonly GameMode[] = ['Playing', 'Dialogue'];

/**
 * While talking only these buttons show (the rest would cover the dialogue box and do
 * nothing), and a tap anywhere else on the screen also counts as Interact.
 */
export const TOUCH_DIALOGUE_ACTIONS: readonly InputAction[] = ['interact'];
