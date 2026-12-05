import * as Phaser from 'phaser';
import { directionFromStick } from '../components/movement';
import { events, modes, touch } from '../core/GameContext';
import {
  STICK_BASE_RADIUS,
  STICK_DEAD_ZONE,
  STICK_EDGE_MARGIN,
  STICK_KNOB_RADIUS,
  STICK_MAX_TRAVEL,
  STICK_REST_ALPHA,
  STICK_REST_X,
  STICK_REST_Y,
  STICK_ZONE_MAX_X,
  TOUCH_BUTTONS,
  TOUCH_FILL_ALPHA,
  TOUCH_FILL_PRESSED_ALPHA,
  TOUCH_HIT_MARGIN,
  TOUCH_ICON_ALPHA,
  TOUCH_RIM_ALPHA,
  TOUCH_VISIBLE_MODES,
  type TouchButton,
} from '../data/touch';
import { UI_CREAM, UI_NAVY } from './textStyles';

interface ButtonView {
  def: TouchButton;
  graphics: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  pointerId: number | null;
}

/** Shows the controls straight away on phones and tablets (touch is the main pointer). */
function isTouchFirstDevice(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

/**
 * On-screen joystick and buttons. They only feed the shared TouchInput with the same
 * actions as the keyboard (src/data/input.ts); all game logic stays in the scenes.
 */
export class TouchControls {
  private readonly scene: Phaser.Scene;
  private readonly onVisibilityChange: (visible: boolean) => void;
  private buttons: ButtonView[] = [];
  private stickBase!: Phaser.GameObjects.Graphics;
  private stickKnob!: Phaser.GameObjects.Graphics;
  private stickPointerId: number | null = null;
  private stickX = STICK_REST_X;
  private stickY = STICK_REST_Y;
  private visible = false;
  /** A tap that un-pauses must not also press the button under it, so skip that frame. */
  private shownOnFrame = -1;

  constructor(scene: Phaser.Scene, onVisibilityChange: (visible: boolean) => void) {
    this.scene = scene;
    this.onVisibilityChange = onVisibilityChange;
    if (isTouchFirstDevice()) touch.enabled = true;

    this.stickBase = scene.add.graphics();
    this.stickKnob = scene.add.graphics();
    this.buttons = TOUCH_BUTTONS.map((def) => ({
      def,
      graphics: scene.add.graphics(),
      icon: scene.add.image(def.x, def.y, def.icon).setAlpha(TOUCH_ICON_ALPHA),
      pointerId: null,
    }));

    const input = scene.input;
    input.on(Phaser.Input.Events.POINTER_DOWN, this.handleDown, this);
    input.on(Phaser.Input.Events.POINTER_MOVE, this.handleMove, this);
    input.on(Phaser.Input.Events.POINTER_UP, this.handleUp, this);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handleUp, this);
    // Keyboard players never see the touch controls, even on a touchscreen laptop.
    input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, () => {
      touch.enabled = false;
      this.refreshVisibility();
    });

    const offMode = events.on('mode_changed', () => this.refreshVisibility());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offMode();
      touch.releaseAll();
    });

    this.drawAll();
    // New game objects start visible, so apply the first state even if it looks unchanged.
    this.refreshVisibility(true);
  }

  private refreshVisibility(force = false): void {
    const visible = touch.enabled && TOUCH_VISIBLE_MODES.includes(modes.current);
    if (visible === this.visible && !force) return;
    this.visible = visible;
    if (visible) this.shownOnFrame = this.scene.game.loop.frame;
    else this.releaseEverything();
    this.stickBase.setVisible(visible);
    this.stickKnob.setVisible(visible);
    for (const b of this.buttons) {
      b.graphics.setVisible(visible);
      b.icon.setVisible(visible);
    }
    this.onVisibilityChange(visible);
  }

  private handleDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.wasTouch && !touch.enabled) {
      touch.enabled = true;
      this.refreshVisibility();
      // This touch woke the controls, so it should still press what's under it.
      this.shownOnFrame = -1;
    }
    if (!this.visible || this.scene.game.loop.frame === this.shownOnFrame) return;

    const button = this.buttonAt(pointer.x, pointer.y);
    if (button) {
      if (button.pointerId !== null) return;
      button.pointerId = pointer.id;
      touch.press(button.def.action);
      this.drawButton(button);
      return;
    }
    if (pointer.x < STICK_ZONE_MAX_X && this.stickPointerId === null) {
      this.stickPointerId = pointer.id;
      this.stickX = Phaser.Math.Clamp(
        pointer.x,
        STICK_BASE_RADIUS + STICK_EDGE_MARGIN,
        STICK_ZONE_MAX_X - STICK_BASE_RADIUS,
      );
      this.stickY = Phaser.Math.Clamp(
        pointer.y,
        STICK_BASE_RADIUS + STICK_EDGE_MARGIN,
        this.scene.scale.height - STICK_BASE_RADIUS - STICK_EDGE_MARGIN,
      );
      this.updateStick(pointer.x, pointer.y);
    }
  }

  private handleMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.stickPointerId) this.updateStick(pointer.x, pointer.y);
  }

  private handleUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.stickPointerId) this.releaseStick();
    for (const b of this.buttons) {
      if (b.pointerId !== pointer.id) continue;
      b.pointerId = null;
      touch.release(b.def.action);
      this.drawButton(b);
    }
  }

  private buttonAt(x: number, y: number): ButtonView | undefined {
    return this.buttons.find(
      (b) => Math.hypot(x - b.def.x, y - b.def.y) <= b.def.radius + TOUCH_HIT_MARGIN,
    );
  }

  private updateStick(x: number, y: number): void {
    const dx = x - this.stickX;
    const dy = y - this.stickY;
    const dir = directionFromStick(dx, dy, STICK_DEAD_ZONE);
    touch.setHeld('up', dir.up);
    touch.setHeld('down', dir.down);
    touch.setHeld('left', dir.left);
    touch.setHeld('right', dir.right);

    const dist = Math.hypot(dx, dy);
    const scale = dist > STICK_MAX_TRAVEL ? STICK_MAX_TRAVEL / dist : 1;
    this.drawStick(Math.round(dx * scale), Math.round(dy * scale));
  }

  private releaseStick(): void {
    this.stickPointerId = null;
    for (const action of ['up', 'down', 'left', 'right'] as const) touch.release(action);
    this.stickX = STICK_REST_X;
    this.stickY = STICK_REST_Y;
    this.drawStick(0, 0);
  }

  private releaseEverything(): void {
    this.releaseStick();
    for (const b of this.buttons) {
      b.pointerId = null;
      this.drawButton(b);
    }
    touch.releaseAll();
  }

  private drawAll(): void {
    this.drawStick(0, 0);
    for (const b of this.buttons) this.drawButton(b);
  }

  private drawStick(knobDx: number, knobDy: number): void {
    const active = this.stickPointerId !== null;
    const alpha = active ? 1 : STICK_REST_ALPHA;
    this.stickBase
      .clear()
      .fillStyle(UI_NAVY, TOUCH_FILL_ALPHA * alpha)
      .fillCircle(this.stickX, this.stickY, STICK_BASE_RADIUS)
      .lineStyle(1, UI_CREAM, TOUCH_RIM_ALPHA * alpha)
      .strokeCircle(this.stickX, this.stickY, STICK_BASE_RADIUS);
    this.stickKnob
      .clear()
      .fillStyle(UI_CREAM, (active ? TOUCH_FILL_PRESSED_ALPHA : TOUCH_FILL_ALPHA) * alpha)
      .fillCircle(this.stickX + knobDx, this.stickY + knobDy, STICK_KNOB_RADIUS)
      .lineStyle(1, UI_NAVY, TOUCH_RIM_ALPHA * alpha)
      .strokeCircle(this.stickX + knobDx, this.stickY + knobDy, STICK_KNOB_RADIUS);
  }

  private drawButton(b: ButtonView): void {
    const pressed = b.pointerId !== null;
    const { x, y, radius } = b.def;
    b.graphics
      .clear()
      .fillStyle(
        pressed ? UI_CREAM : UI_NAVY,
        pressed ? TOUCH_FILL_PRESSED_ALPHA : TOUCH_FILL_ALPHA,
      )
      .fillCircle(x, y, radius)
      .lineStyle(1, UI_CREAM, TOUCH_RIM_ALPHA)
      .strokeCircle(x, y, radius);
    // Navy icon on the bright pressed button, cream on the dark one.
    b.icon.setTint(pressed ? UI_NAVY : 0xffffff);
  }
}
