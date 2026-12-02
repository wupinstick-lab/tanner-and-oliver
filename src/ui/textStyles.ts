import type * as Phaser from 'phaser';

/** UI colors from docs/ART.md. */
export const UI_NAVY = 0x1c1c2b;
export const UI_CREAM = 0xe8d7b0;
export const UI_CREAM_CSS = '#e8d7b0';

/** Placeholder text style until a pixel font is added to /public/assets/fonts. */
export const SMALL_TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: 'monospace',
  fontSize: '8px',
  color: UI_CREAM_CSS,
};

export const TITLE_TEXT: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: 'monospace',
  fontSize: '16px',
  color: UI_CREAM_CSS,
};
