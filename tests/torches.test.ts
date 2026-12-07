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

describe('dark rooms', () => {
  it('keeps the boys out of a dark room until they own the lantern', () => {
    const state = createNewGameState();
    expect(entryBlock({ dark: true }, state)).toBe('dark');
    expect(entryBlock({ dark: false }, state)).toBeUndefined();
    setFlag(state, 'has_lantern');
    expect(entryBlock({ dark: true }, state)).toBeUndefined();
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
