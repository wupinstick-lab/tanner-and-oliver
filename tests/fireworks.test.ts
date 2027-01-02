import { describe, expect, it } from 'vitest';
import {
  BURST_COOLS,
  FIREWORKS_SHOW,
  ROCKET_MS,
  type FireworkDef,
  type FireworkId,
} from '../src/data/fireworks';
import { burstLight, fireworkMs, rocketAt, rocketSparks, sparksAt } from '../src/systems/fireworks';
import { CUTSCENES } from '../src/data/cutscenes';
import { DIALOGUES } from '../src/data/dialogue';

const all = Object.entries(FIREWORKS_SHOW) as [FireworkId, FireworkDef][];
/** More squares than this at once would be a lot for a phone. */
const MANY_SPARKS = 2000;

describe('rockets', () => {
  const from = { x: 100, y: 200 };
  const to = { x: 130, y: 90 };

  it('climb from the stage to where they burst, never turning back', () => {
    expect(rocketAt(from, to, 0)).toEqual(from);
    expect(rocketAt(from, to, ROCKET_MS)).toEqual(to);
    let last = from.y;
    for (let age = 0; age <= ROCKET_MS; age += 50) {
      const { y } = rocketAt(from, to, age);
      expect(y).toBeLessThanOrEqual(last);
      last = y;
    }
  });

  it('are gone once they burst', () => {
    expect(rocketSparks(from, to, ROCKET_MS / 2).length).toBeGreaterThan(3);
    expect(rocketSparks(from, to, ROCKET_MS)).toEqual([]);
  });
});

describe('bursts', () => {
  it.each(all)('%s opens from a point, stays on whole pixels and goes out', (_id, def) => {
    const spread = (age: number) =>
      Math.max(...sparksAt(def, age).map((s) => Math.hypot(s.x, s.y)));
    expect(spread(0)).toBeLessThanOrEqual(1);
    expect(spread(def.ms * 0.4)).toBeGreaterThan(5);
    for (const { x, y } of sparksAt(def, def.ms / 2)) {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
    }
    const count = (life: number) => sparksAt(def, def.ms * life).length;
    expect(count(0.95)).toBeLessThan(count(0.5) / 2);
    expect(sparksAt(def, -1)).toEqual([]);
    expect(sparksAt(def, def.ms)).toEqual([]);
  });

  it('look the same every time', () => {
    const def = FIREWORKS_SHOW.gold;
    expect(sparksAt(def, 1900)).toEqual(sparksAt(def, 1900));
  });

  it('hang the chicken still while everybody looks at it', () => {
    const def = FIREWORKS_SHOW.chicken;
    expect(new Set(def.rows.map((r) => r.length)).size).toBe(1);
    const places = (life: number) => sparksAt(def, def.ms * life).map(({ x, y }) => [x, y]);
    expect(places(BURST_COOLS[1])).toEqual(places(0.42));
    for (const letter of def.rows.join('').replaceAll('.', '')) {
      expect(def.palette).toHaveProperty(letter);
    }
  });

  it('light the ground and fade with it, but the fizzle lights nothing', () => {
    const { gold, fizzle } = FIREWORKS_SHOW;
    expect(burstLight(gold, 0)).toBe(1);
    expect(burstLight(gold, gold.ms / 2)).toBeCloseTo(0.5);
    expect(burstLight(gold, gold.ms)).toBe(0);
    expect(burstLight(fizzle, 0)).toBe(0);
  });
});

describe("Morty's show", () => {
  const { steps } = CUTSCENES.fireworks;
  /** When each rocket leaves, leaving out the talking (which takes as long as it takes). */
  const launches: { id: FireworkId; at: number }[] = [];
  let at = 0;
  for (const step of steps) {
    if (step.kind === 'firework') launches.push({ id: step.firework, at });
    if ('ms' in step && !('async' in step && step.async)) at += step.ms;
  }

  it('fizzles first, then fills the sky, and ends on the chicken', () => {
    expect(launches[0]!.id).toBe('fizzle');
    expect(launches[1]!.id).toBe('gold');
    expect(launches.at(-1)!.id).toBe('chicken');
  });

  it('never has more sparks up than a phone can draw', () => {
    for (let now = 0; now < at; now += 100) {
      let count = 0;
      for (const { id, at: left } of launches) {
        count += sparksAt(FIREWORKS_SHOW[id], now - left - ROCKET_MS).length;
      }
      expect(count).toBeLessThan(MANY_SPARKS);
    }
  });

  it('lets every burst finish before the story moves on', () => {
    for (const { id, at: left } of launches) {
      expect(left + fireworkMs(FIREWORKS_SHOW[id])).toBeLessThan(at);
    }
  });

  it('finishes the game with the argument and "The End"', () => {
    expect(CUTSCENES.fireworks.setsFlag).toBe('game_complete');
    const said = steps.flatMap((s) => (s.kind === 'say' ? [s.dialogueId] : []));
    expect(said.at(-1)).toBe('festival_argument');
    expect(DIALOGUES.festival_argument.lines).toContainEqual({
      speaker: 'morty-festival',
      text: 'ME. I did the most surrendering.',
    });
    expect(steps.at(-1)).toMatchObject({ kind: 'caption', text: 'The End' });
  });
});
