import { DIALOGUE_FONT_SIZE } from './dialogueBox';
import { SMALL_KEY_ICON } from './dungeons';
import { COIN_ICON } from './chests';

/** HUD hearts (11x10), painted by `assets-source/ui/hearts/paint.py`. */
export const HEART_TEXTURES = {
  full: 'heart-full',
  half: 'heart-half',
  empty: 'heart-empty',
} as const;

/**
 * The HUD: hearts, coins and small keys in one row at the top-left, the leader's name at the
 * top-right, each on a navy plate so they show over any background. Both end above the hint
 * bar (`HINT_BAR`). Sizes in game pixels.
 */
export const HUD = {
  /** Space between the plates and the screen's edges. */
  margin: 3,
  plateHeight: 16,
  /** Navy with a little of the world showing through. */
  plateAlpha: 0.8,
  /** Space inside a plate, left and right of what's on it. */
  padding: 4,
  heartSpacing: 12,
  /** Between the hearts, the coins and the keys. */
  groupGap: 5,
  iconGap: 2,
  fontSize: DIALOGUE_FONT_SIZE,
  /** Space between the name plate and the item box under it. */
  itemBoxGap: 2,
  itemBoxSize: 20,
  coin: { icon: COIN_ICON, width: 8 },
  key: { icon: SMALL_KEY_ICON, width: 16 },
} as const;
