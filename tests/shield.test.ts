import { describe, expect, it } from 'vitest';
import type { Facing } from '../src/components/movement';
import { SHIELD_HALF_ANGLE } from '../src/data/bolts';
import {
  FACING_STEP,
  blocksBolt,
  bounceDirection,
  isShieldUp,
  type Hands,
} from '../src/systems/shield';

const FACINGS: Facing[] = ['up', 'down', 'left', 'right'];
const FREE: Hands = {
  hasShield: true,
  swinging: false,
  dashing: false,
  throwing: false,
  lifting: false,
  carrying: false,
  gripping: false,
  knockedBack: false,
};

/** A bolt's direction when it comes at him from `degrees` round from the way he faces. */
function comingFrom(facing: Facing, degrees: number) {
  const front = FACING_STEP[facing];
  const a = Math.atan2(front.y, front.x) + (degrees * Math.PI) / 180;
  return { x: -Math.cos(a), y: -Math.sin(a) };
}

describe('isShieldUp', () => {
  it('is up by itself when his hands are free', () => {
    expect(isShieldUp(FREE)).toBe(true);
    expect(isShieldUp({ ...FREE, hasShield: false })).toBe(false);
  });

  it('is down while he is busy with anything', () => {
    for (const key of Object.keys(FREE).filter((k) => k !== 'hasShield')) {
      expect(isShieldUp({ ...FREE, [key]: true }), key).toBe(false);
    }
  });
});

describe('blocksBolt', () => {
  it.each(FACINGS)('stops bolts from the front, up to the edge, facing %s', (facing) => {
    for (const angle of [0, 45, -45, SHIELD_HALF_ANGLE, -SHIELD_HALF_ANGLE]) {
      expect(blocksBolt(facing, comingFrom(facing, angle), SHIELD_HALF_ANGLE), `${angle}`).toBe(
        true,
      );
    }
  });

  it.each(FACINGS)('lets bolts from the side and behind through, facing %s', (facing) => {
    for (const angle of [65, -65, 90, -90, 135, 180]) {
      expect(blocksBolt(facing, comingFrom(facing, angle), SHIELD_HALF_ANGLE), `${angle}`).toBe(
        false,
      );
    }
  });
});

describe('bounceDirection', () => {
  const at = { x: 100, y: 100 };

  it('goes straight ahead when no enemy fired it, whatever way it came', () => {
    for (const facing of FACINGS) {
      expect(bounceDirection(facing, at, undefined, SHIELD_HALF_ANGLE)).toEqual(
        FACING_STEP[facing],
      );
    }
  });

  it('goes back at an enemy in front of him', () => {
    const dir = bounceDirection('right', at, { x: 130, y: 60 }, SHIELD_HALF_ANGLE);
    expect(dir.x).toBeCloseTo(0.6);
    expect(dir.y).toBeCloseTo(-0.8);
  });

  it('goes straight ahead if the enemy has moved round to his side or behind', () => {
    for (const shooter of [{ x: 100, y: 40 }, { x: 40, y: 100 }, at]) {
      expect(bounceDirection('right', at, shooter, SHIELD_HALF_ANGLE)).toEqual({ x: 1, y: 0 });
    }
  });
});
