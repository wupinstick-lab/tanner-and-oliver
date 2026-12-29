import { describe, expect, it } from 'vitest';
import { createNewGameState } from '../src/core/GameState';
import { parseSave } from '../src/core/SaveSystem';
import { HP_PER_HEART, SAVE_VERSION } from '../src/data/constants';
import type { FlagName } from '../src/data/flags';
import {
  HEART_PIECE_FLAGS,
  heartPieceCount,
  heartPieceMessage,
  heartPieceTexture,
  heldUpTexture,
  piecesInHeart,
  takeHeartPiece,
} from '../src/systems/heartPieces';

const maps = import.meta.glob<string>('../public/assets/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const [one, two, three, four, five] = HEART_PIECE_FLAGS as [
  FlagName,
  FlagName,
  FlagName,
  FlagName,
  FlagName,
];

describe('pieces of heart', () => {
  it('fill a heart by quarters, and the fourth gives one more heart, all filled', () => {
    const state = createNewGameState();
    const before = state.maxHp;
    state.hp = 1;
    expect([one, two, three].map((flag) => takeHeartPiece(state, flag))).toEqual([1, 2, 3]);
    expect([state.hp, state.maxHp, piecesInHeart(state)]).toEqual([1, before, 3]);
    expect(takeHeartPiece(state, four)).toBe(4);
    expect(state.maxHp).toBe(before + HP_PER_HEART);
    expect(state.hp).toBe(state.maxHp);
    expect(piecesInHeart(state)).toBe(0);
    // The next one starts a new heart.
    expect(takeHeartPiece(state, five)).toBe(1);
    expect(heartPieceCount(state)).toBe(5);
    expect(state.maxHp).toBe(before + HP_PER_HEART);
  });

  it('count once each', () => {
    const state = createNewGameState();
    takeHeartPiece(state, one);
    expect(takeHeartPiece(state, one)).toBeUndefined();
    expect(heartPieceCount(state)).toBe(1);
  });

  it('are still counted after saving and loading', () => {
    const state = createNewGameState();
    for (const flag of [one, two, three, four, five]) takeHeartPiece(state, flag);
    const loaded = parseSave(JSON.stringify({ version: SAVE_VERSION, state }))!;
    expect(heartPieceCount(loaded)).toBe(5);
    expect(loaded.maxHp).toBe(state.maxHp);
  });

  it('say how far along the heart is', () => {
    expect(heartPieceMessage(1)).toBe('Piece of Heart! (1/4)');
    expect(heartPieceMessage(4)).toBe('Piece of Heart! (4/4) You got a new heart!');
    expect(heartPieceTexture(0)).toBe('heart-pieces-0');
    expect(heartPieceTexture(4)).toBe('heart-pieces-4');
    expect([1, 2, 3, 4].map(heldUpTexture)).toEqual([
      'heart-piece',
      'heart-piece',
      'heart-piece',
      'heart-pieces-4',
    ]);
  });

  it('each have a flag of their own, used by exactly one spot in the maps', () => {
    const used: string[] = [];
    for (const text of Object.values(maps)) {
      used.push(...[...text.matchAll(/"(heart_piece_\w+)"/g)].map((m) => m[1] ?? ''));
    }
    expect(used.sort()).toEqual([...HEART_PIECE_FLAGS].sort());
  });
});
