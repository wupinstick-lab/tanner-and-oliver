import { describe, expect, it } from 'vitest';
import { createNewGameState, setFlag } from '../src/core/GameState';
import {
  allTorchesLit,
  canLightTorches,
  isTorchLit,
  lightTorch,
  parseTorchList,
  torchFlagName,
} from '../src/systems/torches';
import { boysGiveLight, entryBlock, ENTRY_BLOCKED_DIALOGUE } from '../src/systems/darkness';
import { GLOOM_FALL_MS, GLOOM_LIFT_MS } from '../src/data/lighting';
import { tickGloom } from '../src/systems/gloom';
import { DIALOGUES } from '../src/data/dialogue';

describe('torches', () => {
  it('names a torch flag after its map and Tiled name', () => {
    expect(torchFlagName('test-dark', 'a')).toBe('torch_test_dark_a');
  });

  it('reads a needs_torches list, forgiving spaces', () => {
    expect(parseTorchList('a, b,c ')).toEqual(['a', 'b', 'c']);
    expect(parseTorchList(' , ')).toEqual([]);
  });

  it('needs the lantern in the inventory to light a torch, nothing to hold', () => {
    const state = createNewGameState();
    expect(canLightTorches(state)).toBe(false);
    expect(lightTorch(state, 'torch_test_dark_a')).toBe(false);
    expect(isTorchLit(state, 'torch_test_dark_a')).toBe(false);

    setFlag(state, 'has_lantern');
    expect(lightTorch(state, 'torch_test_dark_a')).toBe(true);
    expect(isTorchLit(state, 'torch_test_dark_a')).toBe(true);
    expect(lightTorch(state, 'torch_test_dark_a')).toBe(false);
  });

  it('opens things only once every listed torch is lit', () => {
    const state = createNewGameState();
    setFlag(state, 'has_lantern');
    const needs = ['torch_test_dark_a', 'torch_test_dark_b'] as const;
    expect(allTorchesLit(state, needs)).toBe(false);
    lightTorch(state, 'torch_test_dark_a');
    expect(allTorchesLit(state, needs)).toBe(false);
    lightTorch(state, 'torch_test_dark_b');
    expect(allTorchesLit(state, needs)).toBe(true);
    expect(allTorchesLit(state, [])).toBe(true);
  });
});

describe('the Gloom coming and going', () => {
  /** Runs it for `ms` in frames of `step`. */
  const run = (amount: number, allLit: boolean, ms: number, step: number) => {
    for (let t = 0; t < ms; t += step) amount = tickGloom(amount, allLit, step);
    return amount;
  };

  it('closes in while a torch is out and lifts once all burn, at any frame rate', () => {
    for (const step of [10, 50]) {
      expect(run(0, false, GLOOM_FALL_MS / 2, step)).toBeCloseTo(0.5);
      expect(run(0, false, GLOOM_FALL_MS * 2, step)).toBe(1);
      expect(run(1, true, GLOOM_LIFT_MS * 2, step)).toBe(0);
    }
  });

  it('turns round from where it is', () => {
    const half = run(0, false, GLOOM_FALL_MS / 2, 10);
    expect(tickGloom(half, true, 10)).toBeLessThan(half);
    expect(tickGloom(half, true, 10)).toBeGreaterThan(0);
  });
});

describe('dark rooms', () => {
  it('keeps the boys out of a dark room until they own the lantern', () => {
    const state = createNewGameState();
    expect(entryBlock({ dark: true }, state)).toBe('dark');
    expect(entryBlock({ dark: false }, state)).toBeUndefined();
    setFlag(state, 'has_lantern');
    expect(entryBlock({ dark: true }, state)).toBeUndefined();
  });

  it('keeps them out of one that may go dark, too: only the lantern relights its torches', () => {
    const state = createNewGameState();
    expect(entryBlock({ dark: false, gloom: true }, state)).toBe('dark');
    setFlag(state, 'has_lantern');
    expect(entryBlock({ dark: false, gloom: true }, state)).toBeUndefined();
  });

  it('lights the boys up only with the lantern', () => {
    const state = createNewGameState();
    expect(boysGiveLight(state)).toBe(false);
    setFlag(state, 'has_lantern');
    expect(boysGiveLight(state)).toBe(true);
  });

  it('gives Tanner and Oliver their own line when they refuse to go in', () => {
    const line = DIALOGUES[ENTRY_BLOCKED_DIALOGUE.dark].lines[0];
    expect(line && 'byBoy' in line).toBe(true);
    if (line && 'byBoy' in line) expect(line.byBoy.tanner).not.toBe(line.byBoy.oliver);
  });
});
