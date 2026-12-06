/**
 * Dialogue box layout (game pixels, 320x180 screen) and timing. The box sits at the
 * bottom, below the touch Interact button (src/data/touch.ts), which stays usable.
 */
/** Loaded from public/assets/fonts/public-pixel.woff2 under this family name. */
export const DIALOGUE_FONT_FAMILY = 'PublicPixel';
/** Public Pixel is fixed-width on an 8px grid, so text can be wrapped without measuring. */
export const DIALOGUE_FONT_SIZE = 8;
export const DIALOGUE_CHAR_WIDTH = 8;

export const DIALOGUE_BOX = { x: 4, y: 128, width: 312, height: 48 } as const;
export const DIALOGUE_BORDER = 1;
/** Portrait (with a 2px frame) on the left of the box. */
export const DIALOGUE_PORTRAIT_X = 10;
export const DIALOGUE_PORTRAIT_FRAME = 2;
/** Text area to the right of the portrait: 3 rows of 32 characters. */
export const DIALOGUE_TEXT_X = 50;
export const DIALOGUE_TEXT_Y = 136;
export const DIALOGUE_MAX_CHARS = 32;
export const DIALOGUE_MAX_ROWS = 3;
export const DIALOGUE_LINE_SPACING = 4;
/** The speaker's name sits on a tab across the box's top edge. */
export const DIALOGUE_NAME_TAB = { x: 8, y: 119, height: 12, padding: 4 } as const;
/** The "more to read" arrow in the bottom-right corner bobs up and down. */
export const DIALOGUE_ARROW = { x: 306, y: 168, bobPx: 1, bobMs: 300 } as const;

/** How fast text types out. */
export const TYPE_CHARS_PER_SECOND = 40;

/** Talking to NPCs: the box in front of the leader that finds who he's facing. */
export const TALK_REACH = 10;
export const TALK_WIDTH = 12;
/** An NPC's talkable area: roughly their whole body, standing on their feet. */
export const NPC_TALK_WIDTH = 16;
export const NPC_TALK_HEIGHT = 24;
/** The "!" bubble floats above the NPC's head and bobs gently. */
export const TALK_BUBBLE_OFFSET_Y = 30;
export const TALK_BUBBLE_BOB = { px: 1, ms: 400 } as const;
