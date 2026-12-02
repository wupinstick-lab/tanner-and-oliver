import * as Phaser from 'phaser';
import { INPUT_MAP, type InputAction } from '../data/input';
import type { DirectionInput } from '../components/movement';

/** Reads the actions in INPUT_MAP from the keyboard. Touch controls will plug in here later. */
export class Controls {
  private keys = new Map<InputAction, Phaser.Input.Keyboard.Key[]>();
  /**
   * Actions pressed since last checked. Phaser's JustDown() loses a tap that is
   * pressed and released within one frame, so we latch the key's DOWN event instead.
   */
  private pressed = new Set<InputAction>();

  constructor(scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) return;
    for (const action of Object.keys(INPUT_MAP) as InputAction[]) {
      const keys = INPUT_MAP[action].map((name) =>
        keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[name]),
      );
      for (const key of keys)
        key.on(Phaser.Input.Keyboard.Events.DOWN, () => this.pressed.add(action));
      this.keys.set(action, keys);
    }
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const keys of this.keys.values()) for (const key of keys) key.removeAllListeners();
    });
  }

  isDown(action: InputAction): boolean {
    return this.keys.get(action)?.some((k) => k.isDown) ?? false;
  }

  /** True once per press of any key bound to the action. */
  justPressed(action: InputAction): boolean {
    return this.pressed.delete(action);
  }

  /** Forgets presses that happened while this scene wasn't accepting input. */
  clearPresses(): void {
    this.pressed.clear();
  }

  direction(): DirectionInput {
    return {
      up: this.isDown('up'),
      down: this.isDown('down'),
      left: this.isDown('left'),
      right: this.isDown('right'),
    };
  }
}
