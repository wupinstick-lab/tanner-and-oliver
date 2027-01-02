import { GLOOM_KNIGHT_TEXTURES } from './bosses';

/**
 * Who can talk in a dialogue box: the name shown on the box and the portrait beside it.
 * No portrait art exists yet, so each portrait is a crop of the face from the character's
 * south-facing idle frame, shown at a whole-number scale. When real portraits are drawn,
 * change that speaker's entry to `{ texture: 'portrait-<speaker>' }` and load the PNG.
 */
export interface PortraitCrop {
  /** Atlas the face is cut from, and the frame inside it. */
  sheet: string;
  frame: string;
  /** The face, in pixels inside that frame. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Whole-number zoom, so the crop fills PORTRAIT_SIZE without blurring pixels. */
  scale: number;
}

/** A finished portrait image, already PORTRAIT_SIZE square. */
export interface PortraitTexture {
  texture: string;
}

export type PortraitDef = PortraitCrop | PortraitTexture;

export interface SpeakerDef {
  name: string;
  portrait: PortraitDef;
}

/** Portraits show at 32x32 (docs/ART.md allows 32x32 or 48x48). */
export const PORTRAIT_SIZE = 32;

const SOUTH_IDLE = 'idle-down-0';

export type SpeakerId =
  | 'tanner'
  | 'oliver'
  | 'grandpa-bramble'
  | 'farmer'
  | 'baker'
  | 'shopkeeper'
  | 'pip'
  | 'morty'
  | 'morty-festival'
  | 'croakwart'
  | 'rocktopus'
  | 'gloom-knight';

/** A 16x16 face cut from a character's south idle frame, shown at 2x. */
function faceCrop(sheet: string, x: number, y: number): PortraitCrop {
  return { sheet, frame: SOUTH_IDLE, x, y, width: 16, height: 16, scale: 2 };
}

/** Typed as SpeakerDef (not narrowed) so code also handles portraits drawn as their own texture. */
export const SPEAKERS: Record<SpeakerId, SpeakerDef> = {
  tanner: {
    name: 'Tanner',
    portrait: {
      sheet: 'tanner-idle',
      frame: SOUTH_IDLE,
      x: 8,
      y: 3,
      width: 16,
      height: 16,
      scale: 2,
    },
  },
  oliver: {
    name: 'Oliver',
    portrait: {
      sheet: 'oliver-idle',
      frame: SOUTH_IDLE,
      x: 7,
      y: 3,
      width: 16,
      height: 16,
      scale: 2,
    },
  },
  'grandpa-bramble': {
    name: 'Grandpa Bramble',
    portrait: {
      sheet: 'grandpa-bramble-idle',
      frame: SOUTH_IDLE,
      x: 8,
      y: 2,
      width: 16,
      height: 16,
      scale: 2,
    },
  },
  // docs/STORY.md doesn't name the villagers yet, so they go by their jobs.
  farmer: { name: 'Farmer', portrait: faceCrop('farmer-idle', 8, 2) },
  baker: { name: 'Baker', portrait: faceCrop('baker-idle', 8, 3) },
  shopkeeper: { name: 'Shopkeeper', portrait: faceCrop('shopkeeper-idle', 8, 5) },
  pip: {
    name: 'Pip',
    portrait: { ...faceCrop('pip-nervous-idle', 8, 4), frame: 'nervous-idle-down-0' },
  },
  morty: {
    name: 'Morty Muks',
    portrait: {
      sheet: 'morty-float-idle',
      frame: 'float-idle-down-0',
      x: 8,
      y: 10,
      width: 16,
      height: 16,
      scale: 2,
    },
  },
  // In his festival hat.
  'morty-festival': {
    name: 'Morty Muks',
    portrait: {
      ...faceCrop('morty-festival-float-idle', 8, 10),
      frame: 'float-idle-down-0',
    },
  },
  // His frames are 64x64, so his face and crown fill the portrait at 1x.
  croakwart: {
    name: 'King Croakwart',
    portrait: {
      sheet: 'croakwart-idle',
      frame: 'idle-down-0',
      x: 13,
      y: 2,
      width: 32,
      height: 32,
      scale: 1,
    },
  },
  // 80x64 frames: his grumpy face under the dome (the rock plates are drawn over it apart).
  rocktopus: {
    name: 'Rocktopus',
    portrait: {
      sheet: 'rocktopus-idle',
      frame: 'idle-down-0',
      x: 24,
      y: 16,
      width: 32,
      height: 32,
      scale: 1,
    },
  },
  // Nobody's in there: just his helmet.
  'gloom-knight': {
    name: 'Gloom Knight',
    portrait: { texture: GLOOM_KNIGHT_TEXTURES.portrait },
  },
};

export function isPortraitCrop(portrait: PortraitDef): portrait is PortraitCrop {
  return 'sheet' in portrait;
}

/** Texture key the cropped face is registered under (as a frame of its sheet). */
export function portraitFrameName(speaker: SpeakerId): string {
  return `portrait-${speaker}`;
}
