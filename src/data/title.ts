/** What a Title screen option does. */
export type TitleAction = 'continue' | 'new_game' | 'confirm_yes' | 'confirm_no';

export interface TitleOption {
  action: TitleAction;
  label: string;
}

/** The words on the Title screen. */
export const TITLE_WORDS = {
  start: 'Press Enter or tap to start',
  confirm: 'Start over? This erases your save.',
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
  titleY: 60,
  promptY: 110,
  confirmY: 96,
  optionsY: 112,
  optionSpacing: 14,
  /** The "▶" cursor sits this far left of the selected option's centre. */
  cursorGap: 6,
  /** Each option's tap area is this much taller than its text, for fingers. */
  tapPadding: 3,
  blinkMs: 500,
} as const;
