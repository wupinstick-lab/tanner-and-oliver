import type * as Phaser from 'phaser';
import { SPEAKERS, isPortraitCrop, portraitFrameName, type SpeakerId } from '../data/speakers';

/** Where to find a speaker's portrait image, and the whole-number zoom to show it at. */
export interface PortraitImage {
  texture: string;
  frame?: string;
  scale: number;
}

/**
 * Adds each cropped face as an extra frame of the sheet it comes from, so the dialogue
 * box can show it like any other image. Real portrait textures need nothing here.
 */
export function registerPortraits(textures: Phaser.Textures.TextureManager): void {
  for (const id of Object.keys(SPEAKERS) as SpeakerId[]) {
    const portrait = SPEAKERS[id].portrait;
    if (!isPortraitCrop(portrait)) continue;
    const sheet = textures.get(portrait.sheet);
    const source = sheet.get(portrait.frame);
    sheet.add(
      portraitFrameName(id),
      source.sourceIndex,
      source.cutX + portrait.x,
      source.cutY + portrait.y,
      portrait.width,
      portrait.height,
    );
  }
}

export function portraitImage(id: SpeakerId): PortraitImage {
  const portrait = SPEAKERS[id].portrait;
  if (isPortraitCrop(portrait)) {
    return { texture: portrait.sheet, frame: portraitFrameName(id), scale: portrait.scale };
  }
  return { texture: portrait.texture, scale: 1 };
}
