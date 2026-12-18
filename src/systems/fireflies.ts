import { hasFlag, setFlag, type GameState } from '../core/GameState';
import { FLAGS, type FlagName } from '../data/flags';
import {
  FIREFLIES_ALL_FLAG,
  FIREFLY_BOB,
  FIREFLY_BOOMERANG_BOX,
  FIREFLY_CATCH_BOX,
  FIREFLY_COUNT_UNTIL,
  FIREFLY_GOAL,
  FIREFLY_HEIGHT,
  FIREFLY_JAR_FLAG,
  FIREFLY_RISE_MS,
  FIREFLY_UNDER_ROCK_PX,
  type FireflyKind,
} from '../data/fireflies';
import type { Rect } from './combat';
import type { Point } from './dash';

/** Every firefly's flag: they're named firefly_<map>_<what>. */
export const FIREFLY_FLAGS: readonly FlagName[] = FLAGS.filter((f) => f.startsWith('firefly_'));

export function isFireflyFlag(flag: string): flag is FlagName {
  return (FIREFLY_FLAGS as readonly string[]).includes(flag);
}

/** How many are in the jar, worked out from their flags so the two can never disagree. */
export function fireflyCount(state: GameState): number {
  return FIREFLY_FLAGS.filter((flag) => hasFlag(state, flag)).length;
}

/** Only once Pip has given the boys a jar. */
export function canCatchFireflies(state: GameState): boolean {
  return hasFlag(state, FIREFLY_JAR_FLAG);
}

/** The HUD shows the count from the jar until the lantern is lit. */
export function showsFireflyCount(state: GameState): boolean {
  return canCatchFireflies(state) && !hasFlag(state, FIREFLY_COUNT_UNTIL);
}

export interface JarResult {
  count: number;
  first: boolean;
  /** This one was the last Pip asked for. */
  all: boolean;
}

/** Puts one in the jar (sets its flag) and, with the last, the all-caught flag too. */
export function putInJar(state: GameState, flag: FlagName): JarResult {
  const before = fireflyCount(state);
  setFlag(state, flag);
  const count = fireflyCount(state);
  const all = count >= FIREFLY_GOAL && before < FIREFLY_GOAL;
  if (all) setFlag(state, FIREFLIES_ALL_FLAG);
  return { count, first: before === 0 && count === 1, all };
}

/**
 * How far over its ground spot it is drawn (px): its kind's height plus a gentle bob, in
 * whole pixels so it stays crisp. A rock one rises out from the ground once revealed.
 */
export function flyHeight(kind: FireflyKind, ms: number, risingMs?: number): number {
  const bob = Math.round(Math.sin((ms / FIREFLY_BOB.ms) * Math.PI * 2) * FIREFLY_BOB.px);
  const full = FIREFLY_HEIGHT[kind] + bob;
  if (risingMs === undefined) return full;
  return Math.round(full * Math.min(1, risingMs / FIREFLY_RISE_MS));
}

/** The box a boy has to touch (around its ground spot). */
export function catchBox(spot: Point): Rect {
  const { width, height } = FIREFLY_CATCH_BOX;
  return { x: spot.x - width / 2, y: spot.y - height / 2, width, height };
}

/** The box the boomerang has to touch on a high one: from where it's drawn down to its spot. */
export function boomerangBox(spot: Point, height: number): Rect {
  const { width, margin } = FIREFLY_BOOMERANG_BOX;
  return {
    x: spot.x - width / 2,
    y: spot.y - height - margin,
    width,
    height: height + 2 * margin,
  };
}

/** True if the firefly sits under this rock (a `rock` firefly is placed on its rock). */
export function underRock(firefly: Point, rock: Point): boolean {
  return Math.hypot(firefly.x - rock.x, firefly.y - rock.y) <= FIREFLY_UNDER_ROCK_PX;
}

/** How each kind is caught (docs/plans/quest-2.md): a dash, a touch, or the boomerang. */
export type CatchBy = 'dash' | 'touch' | 'boomerang';

export function caughtBy(kind: FireflyKind): CatchBy {
  if (kind === 'fast') return 'dash';
  if (kind === 'rock') return 'touch';
  return 'boomerang';
}
