/** What a Title screen option does. */
export type TitleAction = 'continue' | 'new_game' | 'confirm_yes' | 'confirm_no';

export interface TitleOption {
  action: TitleAction;
  label: string;
}

/** The words on the Title screen. */
export const TITLE_WORDS = {
  start: 'Press Enter or tap to start',
  confirm: 'Start over?\nThis erases\nyour save.',
} as const;

/** With a save the player picks; New game asks first, so a save is never lost by accident. */
export const TITLE_MAIN_OPTIONS: readonly TitleOption[] = [
  { action: 'continue', label: 'Continue' },
  { action: 'new_game', label: 'New game' },
];

/** "No" comes first, so pressing Enter twice by mistake keeps the save. */
export const TITLE_CONFIRM_OPTIONS: readonly TitleOption[] = [
  { action: 'confirm_no', label: 'No' },
  { action: 'confirm_yes', label: 'Yes' },
];

/** Layout in game pixels. */
export const TITLE_LAYOUT = {
  /** The start prompt's plate, under the boys' feet. */
  promptY: 170,
  /** The menu's plate: under the logo, beside the boys. Its height fits what's on it. */
  menuX: 264,
  menuTop: 76,
  menuWidth: 100,
  platePadding: 6,
  /** Navy with a little of the painting showing through. */
  plateAlpha: 0.85,
  confirmLineHeight: 11,
  optionSpacing: 14,
  /** Space between the cursor and the selected option. */
  cursorGap: 4,
  /** Each option's tap area is this much taller than its text, for fingers. */
  tapPadding: 3,
  blinkMs: 500,
} as const;
