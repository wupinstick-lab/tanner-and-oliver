import type { DialogueId } from './dialogue';

/**
 * How a locked door looks (Tiled `lock` object, `look`): a closed and an open picture
 * placed by the middle of their bottom edge, the solid part of the building, and the
 * doorway in the middle of it that stays shut until the door is unlocked. Pictures are in
 * public/assets/sprites (sources in assets-source/buildings, assets-source/objects/key-door
 * and .../chain-door).
 */
export interface LockLookDef {
  /** A still picture, or with `animated` a looping sheet in SPRITE_SHEETS (sprites.ts). */
  closed: string;
  /** Without one the door is simply gone once open (a key door sinks into the floor). */
  open?: string;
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
  /** Closed and open are looping sheets rather than still pictures. */
  animated?: boolean;
}

/** The Hero's Shrine's glowing windows, locked and open (assets-source/buildings/shrine_sheets.py). */
export const SHRINE_SHEETS = { locked: 'hero-shrine-locked', open: 'hero-shrine-open' } as const;
export const SHRINE_FRAMES = 9;
export const SHRINE_FPS = 8;

/** How far in front of a door the leader may stand and still try it (px). */
const DOOR_TRY_DEPTH = 12;
/** The "!" floats this far above a door's top edge (px). */
const DOOR_BUBBLE_GAP = -2;

/** A door filling a gap in a wall: all of it is doorway, shut until it's unlocked. */
function wallDoor(closed: string, width: number, height: number): LockLookDef {
  return {
    closed,
    bodyWidth: width,
    bodyHeight: height,
    doorwayWidth: width,
    tryWidth: width,
    tryHeight: Math.max(height, DOOR_TRY_DEPTH),
    bubbleHeight: height + DOOR_BUBBLE_GAP,
  };
}

export const LOCK_LOOKS = {
  /**
   * The Hero's Shrine in Whispering Woods (docs/STORY.md Quest 1): 76x87, its steps up to
   * the door 20 px deep and the roof's overhang left walkable behind the solid front.
   */
  shrine: {
    closed: SHRINE_SHEETS.locked,
    open: SHRINE_SHEETS.open,
    animated: true,
    bodyWidth: 76,
    bodyHeight: 48,
    doorwayWidth: 22,
    tryWidth: 22,
    tryHeight: 12,
    bubbleHeight: 50,
  },
  /**
   * Thornroot Hollow's small-key doors, one per wall they sit in (docs/plans/dungeon-1.md
   * 2.6): the whole picture is the doorway, two tiles wide, in the gap in the wall.
   */
  key_door_n: wallDoor('key-door-n', 32, 32),
  key_door_s: wallDoor('key-door-s', 32, 16),
  key_door_e: wallDoor('key-door-e', 16, 32),
  key_door_w: wallDoor('key-door-w', 16, 32),
  /**
   * The chained door of the dungeon kit (ART.md "Dungeon rooms"), for a north wall and,
   * cut down, a south and an east wall. A west version is made when a room needs one.
   */
  chain_door_n: wallDoor('chain-door-n', 32, 32),
  chain_door_s: wallDoor('chain-door-s', 32, 16),
  chain_door_e: wallDoor('chain-door-e', 16, 32),
  /** The Cloud Tower's, with a violet gem; the big one takes the Hat Key. */
  chain_door_violet_n: wallDoor('chain-door-violet-n', 32, 32),
  chain_door_violet_e: wallDoor('chain-door-violet-e', 16, 32),
  chain_door_violet_big: wallDoor('chain-door-violet-big', 48, 32),
  /** The big door to King Croakwart's pond, opened with the Croak Key (north wall). */
  big_door: wallDoor('big-door', 48, 32),
  /** The same big door in the dungeon kit: three panels under a gold chain cross. */
  chain_door_big: wallDoor('chain-door-big', 48, 32),
} as const satisfies Record<string, LockLookDef>;

export type LockLook = keyof typeof LOCK_LOOKS;

/** Said when a small-key door is tried with no key, unless the lock names its own line. */
export const KEY_DOOR_DIALOGUE: DialogueId = 'key_door_locked';
