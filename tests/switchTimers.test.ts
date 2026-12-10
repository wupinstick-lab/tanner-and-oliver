import { describe, expect, it } from 'vitest';
import {
  isOpenForGood,
  isSteppedOn,
  mayShut,
  pipsLeft,
  startTimer,
  tickTimers,
  type Timers,
} from '../src/systems/switchTimers';

describe('switch timers', () => {
  it('runs a timer out and drops it', () => {
    const timers: Timers = new Map();
    startTimer(timers, 'puzzle_test_push_gate', 1000);
    expect(tickTimers(timers, 600)).toEqual([]);
    expect(timers.get('puzzle_test_push_gate')?.leftMs).toBe(400);
    expect(tickTimers(timers, 400)).toEqual(['puzzle_test_push_gate']);
    expect(timers.size).toBe(0);
  });

  it('starts again from the top when pressed again', () => {
    const timers: Timers = new Map();
    startTimer(timers, 'puzzle_test_push_gate', 1000);
    tickTimers(timers, 900);
    startTimer(timers, 'puzzle_test_push_gate', 1000);
    expect(timers.get('puzzle_test_push_gate')?.leftMs).toBe(1000);
  });

  it('shows fewer pips as the time runs down', () => {
    expect(pipsLeft({ totalMs: 4000, leftMs: 4000 }, 4)).toBe(4);
    expect(pipsLeft({ totalMs: 4000, leftMs: 2500 }, 4)).toBe(3);
    expect(pipsLeft({ totalMs: 4000, leftMs: 1 }, 4)).toBe(1);
    expect(pipsLeft({ totalMs: 4000, leftMs: -5 }, 4)).toBe(0);
  });

  it('knows when feet are on a switch tile', () => {
    const spot = { x: 32, y: 48 };
    expect(isSteppedOn(spot, 16, [{ x: 40, y: 60 }])).toBe(true);
    expect(isSteppedOn(spot, 16, [{ x: 40, y: 48 }])).toBe(false);
    expect(isSteppedOn(spot, 16, [{ x: 50, y: 60 }])).toBe(false);
  });

  it('keeps a gate open for good by its flag or its stays_open_flag', () => {
    const gate = {
      flag: 'puzzle_test_push_gate' as const,
      staysOpenFlag: 'chest_test_push_coins' as const,
    };
    expect(isOpenForGood(gate, () => false)).toBe(false);
    expect(isOpenForGood(gate, (f) => f === 'chest_test_push_coins')).toBe(true);
    expect(isOpenForGood({ flag: gate.flag }, (f) => f === 'puzzle_test_push_gate')).toBe(true);
  });

  it('waits to shut while someone stands in the gateway', () => {
    const gate = { x: 0, y: 0, width: 16, height: 16 };
    expect(mayShut(gate, [{ x: 10, y: 10, width: 8, height: 4 }])).toBe(false);
    expect(mayShut(gate, [{ x: 20, y: 10, width: 8, height: 4 }])).toBe(true);
  });
});
