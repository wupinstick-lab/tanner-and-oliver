import type { BoyId } from '../core/GameState';

/** What the player does that makes a hint go away. */
export type HintAction =
  'move' | 'interact' | 'swap' | 'push' | 'dash' | 'attack' | 'item' | 'block';

/**
 * A control hint shown in the bar at the top of the screen until the player does it.
 * Keyboard players read `keys: text`; touch players see the button's icon (or
 * `touchLabel`) and the same text, so both get told about the controls they really have.
 */
export interface HintDef {
  text: string;
  /** The keys from INPUT_MAP (src/data/input.ts), as the player reads them. */
  keys: string;
  /** The touch button's icon texture (src/data/touch.ts). */
  touchIcon?: string;
  /** For touch controls that aren't a button, like the joystick. */
  touchLabel?: string;
  doneBy: HintAction;
  /** Only worth showing while this boy leads (e.g. "swap to Tanner" while Oliver leads). */
  onlyIfLeader?: BoyId;
}

export const HINTS = {
  move: { text: 'walk', keys: 'WASD/arrows', touchLabel: 'Drag on the left', doneBy: 'move' },
  look: {
    text: 'look at things',
    keys: 'K/E',
    touchIcon: 'touch-icon-interact',
    doneBy: 'interact',
  },
  swap_to_tanner: {
    text: 'swap to Tanner',
    keys: 'Q/Tab',
    touchIcon: 'touch-icon-swap',
    doneBy: 'swap',
    onlyIfLeader: 'oliver',
  },
  push: {
    text: 'push the boulder',
    keys: 'Hold arrow',
    touchLabel: 'Hold the stick',
    doneBy: 'push',
    onlyIfLeader: 'tanner',
  },
  swap_to_oliver: {
    text: 'swap to Oliver',
    keys: 'Q/Tab',
    touchIcon: 'touch-icon-swap',
    doneBy: 'swap',
    onlyIfLeader: 'tanner',
  },
  dash: {
    text: 'dash over the gap',
    keys: 'Shift',
    touchIcon: 'touch-icon-dash',
    doneBy: 'dash',
    onlyIfLeader: 'oliver',
  },
  catch_chicken: {
    text: 'dash to catch the chicken',
    keys: 'Shift',
    touchIcon: 'touch-icon-dash',
    doneBy: 'dash',
    onlyIfLeader: 'oliver',
  },
  attack: {
    text: 'swing the sword',
    keys: 'J/Space',
    touchIcon: 'touch-icon-attack',
    doneBy: 'attack',
  },
  /** The Cloud Tower's first bolt statue: the shield needs no button, only facing the bolt. */
  shield: {
    text: 'your shield blocks it',
    keys: 'Face the bolt',
    touchLabel: 'Face the bolt',
    doneBy: 'block',
  },
  /** Shown once the boys get the boomerang (its `hint` in ITEMS). */
  item: {
    text: 'throw the boomerang',
    keys: 'L',
    touchIcon: 'touch-icon-item',
    doneBy: 'item',
  },
  /** Shown once the boys get the bombs (their `hint` in ITEMS). */
  bombs: {
    text: 'bomb, again to throw',
    keys: 'L',
    touchIcon: 'touch-icon-item',
    doneBy: 'item',
  },
} as const satisfies Record<string, HintDef>;

export type HintId = keyof typeof HINTS;

export function isHintId(value: string): value is HintId {
  return Object.hasOwn(HINTS, value);
}

/** The hint bar sits under the hearts, centred. Sizes in game pixels. */
export const HINT_BAR = { y: 24, height: 14, padding: 4, iconGap: 3 } as const;
/** Hints are one line, so the words (and icon) must fit across the screen. */
export const HINT_MAX_WIDTH = 300;
