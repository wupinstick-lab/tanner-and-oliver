import type { InputAction } from '../data/input';

export type PressListener = (action: InputAction) => void;

/**
 * Actions held by the on-screen joystick and buttons. Kept free of Phaser so it can be
 * unit-tested; Controls reads it alongside the keyboard so touch and keys act the same.
 */
export class TouchInput {
  /** Whether the on-screen controls are shown (a touch device, and no keyboard used). */
  enabled = false;
  private held = new Set<InputAction>();
  private listeners = new Set<PressListener>();

  isDown(action: InputAction): boolean {
    return this.held.has(action);
  }

  /** Starts holding an action; listeners hear about it once per press, like a key's DOWN. */
  press(action: InputAction): void {
    if (this.held.has(action)) return;
    this.held.add(action);
    for (const listener of [...this.listeners]) listener(action);
  }

  release(action: InputAction): void {
    this.held.delete(action);
  }

  /** Presses or releases an action to match `down` (used by the joystick every move). */
  setHeld(action: InputAction, down: boolean): void {
    if (down) this.press(action);
    else this.release(action);
  }

  releaseAll(): void {
    this.held.clear();
  }

  onPress(listener: PressListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
