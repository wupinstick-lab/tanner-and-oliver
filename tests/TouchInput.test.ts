import { describe, expect, it } from 'vitest';
import { TouchInput } from '../src/core/TouchInput';
import type { InputAction } from '../src/data/input';

describe('TouchInput', () => {
  it('holds an action until released', () => {
    const touch = new TouchInput();
    touch.press('attack');
    expect(touch.isDown('attack')).toBe(true);
    touch.release('attack');
    expect(touch.isDown('attack')).toBe(false);
  });

  it('tells listeners once per press, not while held', () => {
    const touch = new TouchInput();
    const heard: InputAction[] = [];
    touch.onPress((a) => heard.push(a));
    touch.setHeld('left', true);
    touch.setHeld('left', true);
    touch.setHeld('left', false);
    touch.setHeld('left', true);
    expect(heard).toEqual(['left', 'left']);
  });

  it('lets a joystick direction and a button be held together', () => {
    const touch = new TouchInput();
    touch.press('up');
    touch.press('swap');
    expect(touch.isDown('up') && touch.isDown('swap')).toBe(true);
    touch.releaseAll();
    expect(touch.isDown('up') || touch.isDown('swap')).toBe(false);
  });

  it('stops telling a listener after it unsubscribes', () => {
    const touch = new TouchInput();
    const heard: InputAction[] = [];
    const off = touch.onPress((a) => heard.push(a));
    off();
    touch.press('pause');
    expect(heard).toEqual([]);
  });
});
