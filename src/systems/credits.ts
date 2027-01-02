import {
  CREDITS_FADE,
  CREDITS_FIREWORKS,
  CREDITS_LAYOUT,
  CREDITS_REST_MS,
  CREDITS_REST_Y,
  CREDITS_SPEED,
  type CreditSection,
} from '../data/credits';
import type { FireworkId } from '../data/fireworks';
import { chance } from './fireworks';

/** One line of the credits; `y` is how far its top is below the first line's. */
export interface CreditRow {
  words: string;
  y: number;
  scale: 1 | 2;
}

/** Sets the credits out in one long column. */
export function layoutCredits(sections: readonly CreditSection[]): CreditRow[] {
  const { lineHeight, bigLineHeight, headingGap, sectionGap, aloneGap } = CREDITS_LAYOUT;
  const rows: CreditRow[] = [];
  let y = 0;
  for (const { heading, lines, big, alone } of sections) {
    if (alone) y += aloneGap;
    if (heading !== undefined) {
      // Big names have a small heading over them, and small names a big one.
      rows.push({ words: heading, y, scale: big ? 1 : 2 });
      y += (big ? lineHeight : bigLineHeight) + headingGap;
    }
    for (const words of lines) {
      rows.push({ words, y, scale: big ? 2 : 1 });
      y += big ? bigLineHeight : lineHeight;
    }
    y += sectionGap;
  }
  return rows;
}

/** How long the words climb before the last of them come to rest (ms). */
export function climbMs(rows: readonly CreditRow[]): number {
  const last = rows.at(-1)?.y ?? 0;
  return ((CREDITS_FADE.bottom[0] - CREDITS_REST_Y + last) / CREDITS_SPEED) * 1000;
}

/** The whole thing, with the rest at the end (ms). */
export function creditsMs(rows: readonly CreditRow[]): number {
  return climbMs(rows) + CREDITS_REST_MS;
}

/** Where the top of a row is on the screen `age` ms in. */
export function rowY(row: CreditRow, rows: readonly CreditRow[], age: number): number {
  const climbed = (Math.min(age, climbMs(rows)) / 1000) * CREDITS_SPEED;
  return CREDITS_FADE.bottom[0] + row.y - climbed;
}

/** How clearly a row shows at a height on the screen (0-1). */
export function rowAlpha(y: number): number {
  const between = ([gone, there]: readonly [number, number]) => (y - gone) / (there - gone);
  const alpha = Math.min(between(CREDITS_FADE.bottom), between(CREDITS_FADE.top));
  return Math.min(1, Math.max(0, alpha));
}

/** The `n`th rocket behind the words: which one, and where it bursts. They take turns by side. */
export function creditsRocket(n: number, width: number): { id: FireworkId; x: number; y: number } {
  const { ids, edge, height } = CREDITS_FIREWORKS;
  const pick = ([from, to]: readonly [number, number], seed: number) =>
    Math.round(from + (to - from) * chance(seed));
  const inset = pick(edge, n + 0.5);
  return {
    id: ids[n % ids.length] ?? ids[0],
    x: n % 2 === 0 ? inset : width - inset,
    y: pick(height, n + 100.5),
  };
}
