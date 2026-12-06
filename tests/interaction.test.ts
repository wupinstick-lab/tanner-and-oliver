import { describe, expect, it } from 'vitest';
import {
  frontTarget,
  oppositeFacing,
  talkTarget,
  type TalkShape,
} from '../src/systems/interaction';

const shape: TalkShape = {
  front: { reach: 10, width: 12, bodyCenterY: 8 },
  npcWidth: 16,
  npcHeight: 24,
};
const npc = { x: 100, y: 100, name: 'grandpa' };

describe('talkTarget', () => {
  it('finds an NPC right in front in each direction', () => {
    // Boy below Grandpa (stopped by his feet blocker), facing up.
    expect(talkTarget(100, 110, 'up', [npc], shape)).toBe(npc);
    // Boy above Grandpa facing down.
    expect(talkTarget(100, 80, 'down', [npc], shape)).toBe(npc);
    // Boy to the left facing right, and to the right facing left.
    expect(talkTarget(88, 100, 'right', [npc], shape)).toBe(npc);
    expect(talkTarget(112, 100, 'left', [npc], shape)).toBe(npc);
  });

  it('ignores an NPC behind the boy', () => {
    expect(talkTarget(100, 110, 'down', [npc], shape)).toBeUndefined();
    expect(talkTarget(88, 100, 'left', [npc], shape)).toBeUndefined();
  });

  it('ignores an NPC too far away', () => {
    expect(talkTarget(100, 140, 'up', [npc], shape)).toBeUndefined();
    expect(talkTarget(60, 100, 'right', [npc], shape)).toBeUndefined();
  });

  it('picks the nearest of two NPCs', () => {
    const near = { x: 100, y: 96, name: 'near' };
    const far = { x: 100, y: 84, name: 'far' };
    expect(talkTarget(100, 104, 'up', [far, near], shape)).toBe(near);
  });
});

describe('oppositeFacing', () => {
  it('turns the NPC to face the boy', () => {
    expect(oppositeFacing('up')).toBe('down');
    expect(oppositeFacing('down')).toBe('up');
    expect(oppositeFacing('left')).toBe('right');
    expect(oppositeFacing('right')).toBe('left');
  });
});

describe('frontTarget', () => {
  const small = { x: 100, y: 100, width: 16, height: 14 };
  const big = { x: 100, y: 100, width: 30, height: 24 };
  const sizeOf = (t: { width: number; height: number }) => t;

  it('uses each thing’s own size', () => {
    // Facing right from 28 px to the left: only the wide chest reaches the boy's front box.
    expect(frontTarget(72, 100, 'right', [small], shape.front, sizeOf)).toBeUndefined();
    expect(frontTarget(72, 100, 'right', [big], shape.front, sizeOf)).toBe(big);
  });

  it('finds a chest the boy faces from below', () => {
    expect(frontTarget(100, 106, 'up', [small], shape.front, sizeOf)).toBe(small);
    expect(frontTarget(100, 106, 'down', [small], shape.front, sizeOf)).toBeUndefined();
  });
});
