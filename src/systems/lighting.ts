import { FLICKER_PX, type LightKind } from '../data/lighting';

/** 4x4 ordered-dither thresholds (Bayer matrix), 0–15. */
const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Extra pixels round a light so its dithered outer edge isn't cut off. */
export const LIGHT_MARGIN = 2;

/** Width and height of a light's square picture. Even, so it centres on a whole pixel. */
export function lightSize(radius: number): number {
  return (radius + LIGHT_MARGIN) * 2;
}

function bayer(x: number, y: number): number {
  return ((BAYER_4[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
}

/**
 * A pixel-art circle of light: how bright (0–1) each pixel of a `lightSize` square is, row
 * by row. Brightness comes in flat steps (`levels`, counting "no light"), and the border
 * between two steps is an ordered dither `ditherWidth` of a step wide instead of a blur.
 */
export function lightMask(
  radius: number,
  strength: number,
  levels: number,
  ditherWidth: number,
): number[] {
  const size = lightSize(radius);
  const centre = size / 2;
  const steps = levels - 1;
  const out: number[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - centre, y + 0.5 - centre) / radius;
      // steps + 1 in the middle, 1 at the radius: the outer ring is the dimmest step.
      const s = Math.min(steps, Math.max(0, (1 - d) * steps + 1));
      const boundary = Math.round(s);
      const fromBoundary = s - boundary;
      let level = Math.floor(s);
      if (Math.abs(fromBoundary) < ditherWidth / 2 && boundary > 0 && boundary <= steps) {
        const upper = (fromBoundary + ditherWidth / 2) / ditherWidth;
        level = bayer(x, y) < upper ? boundary : boundary - 1;
      }
      out.push((level / steps) * strength);
    }
  }
  return out;
}

/** A light's wobble: its radius changes by a pixel now and then. */
export interface Flicker {
  offset: number;
  /** Time until it picks a new offset. */
  untilMs: number;
}

/** `phaseMs` puts lights out of step, so they don't all wobble at once. */
export function createFlicker(phaseMs: number): Flicker {
  return { offset: 0, untilMs: phaseMs };
}

/**
 * Turns a random number (0–1) into an offset from -maxPx to maxPx. Standing still is twice
 * as likely as any other offset, which keeps the flicker gentle.
 */
export function flickerOffset(random: number, maxPx: number): number {
  const choices = [0];
  for (let px = -maxPx; px <= maxPx; px++) choices.push(px);
  const index = Math.min(choices.length - 1, Math.floor(random * choices.length));
  return choices[index] ?? 0;
}

/** Advances a flicker by `delta` ms and returns its offset (px). */
export function tickFlicker(
  flicker: Flicker,
  delta: number,
  stepMs: number,
  random: () => number,
  maxPx = FLICKER_PX,
): number {
  flicker.untilMs -= delta;
  if (flicker.untilMs <= 0) {
    // Keep the rhythm, even after a long frame that skipped several steps.
    flicker.untilMs = stepMs + (flicker.untilMs % stepMs);
    flicker.offset = flickerOffset(random(), maxPx);
  }
  return flicker.offset;
}

/** Texture key of a light's picture at one flicker offset. */
export function lightTextureKey(kind: LightKind, offset: number): string {
  return `light-${kind}-${offset}`;
}

/** Every flicker offset a light can have, from -FLICKER_PX to FLICKER_PX. */
export function flickerOffsets(maxPx = FLICKER_PX): number[] {
  const out: number[] = [];
  for (let px = -maxPx; px <= maxPx; px++) out.push(px);
  return out;
}

/**
 * How much of something in a dark room shows (0..1) at `distance` px from the nearest light
 * of `radius`: whole inside it, fading out over `fadePx` beyond it (the crystal bat).
 */
export function seenInLight(distance: number, radius: number, fadePx: number): number {
  return Math.min(1, Math.max(0, (radius + fadePx - distance) / fadePx));
}
