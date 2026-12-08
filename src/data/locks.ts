/**
 * How a locked door looks (Tiled `lock` object, `look`): a closed and an open picture
 * placed by the middle of their bottom edge, the solid part of the building, and the
 * doorway in the middle of it that stays shut until the door is unlocked. Pictures are in
 * public/assets/sprites (source in assets-source/objects/shrine).
 */
export interface LockLookDef {
  closed: string;
  open: string;
  /** The front of the building that nobody walks through, up from the bottom edge (px). */
  bodyWidth: number;
  bodyHeight: number;
  /** The doorway, centred on the picture, and how far up it goes (px). */
  doorwayWidth: number;
  /** Facing the doorway up close: the area the leader must face to try the door (px). */
  tryWidth: number;
  tryHeight: number;
  /** Where the "!" floats, above the bottom edge (px). */
  bubbleHeight: number;
}

export const LOCK_LOOKS = {
  /** The Hero's Shrine in Whispering Woods (docs/STORY.md Quest 1): 64x56. */
  shrine: {
    closed: 'shrine-closed',
    open: 'shrine-open',
    bodyWidth: 64,
    bodyHeight: 40,
    doorwayWidth: 22,
    tryWidth: 22,
    tryHeight: 12,
    bubbleHeight: 34,
  },
} as const satisfies Record<string, LockLookDef>;

export type LockLook = keyof typeof LOCK_LOOKS;
