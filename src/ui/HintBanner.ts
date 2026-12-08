import * as Phaser from 'phaser';
import { events, getState, modes, touch } from '../core/GameContext';
import { DIALOGUE_CHAR_WIDTH, DIALOGUE_FONT_FAMILY, DIALOGUE_FONT_SIZE } from '../data/dialogueBox';
import { HINT_BAR, HINTS, type HintDef, type HintId } from '../data/hints';
import { HintQueue, keyboardHintText, touchHintText } from '../systems/hints';
import { UI_CREAM, UI_CREAM_CSS, UI_NAVY } from './textStyles';

const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: DIALOGUE_FONT_FAMILY,
  fontSize: `${DIALOGUE_FONT_SIZE}px`,
  color: UI_CREAM_CSS,
};

/**
 * A small navy-and-cream bar at the top of the screen telling the player which control to
 * use next (tutorial hints). It hides while talking or in cutscenes and goes away once the
 * player does what it says. Runs in the UI scene.
 */
export class HintBanner {
  private readonly queue = new HintQueue(HINTS);
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly text: Phaser.GameObjects.Text;
  private shownKey = '';

  constructor(private readonly scene: Phaser.Scene) {
    this.box = scene.add.graphics();
    this.icon = scene.add.image(0, 0, '__DEFAULT').setOrigin(0, 0.5);
    this.text = scene.add.text(0, 0, '', TEXT_STYLE).setOrigin(0, 0.5);
    const offs = [
      events.on('hints_requested', ({ hints }) => this.queue.show(hints, getState().activeBoy)),
      events.on('ability_used', ({ ability }) => this.queue.did(ability, getState().activeBoy)),
    ];
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
    this.hide();
  }

  update(): void {
    const id = this.queue.current;
    if (id === null || modes.current !== 'Playing') {
      this.hide();
      return;
    }
    // Redraw only when the hint or the kind of controls changes.
    const key = `${id}:${touch.enabled}`;
    if (key !== this.shownKey) this.draw(id);
  }

  private draw(id: HintId): void {
    this.shownKey = `${id}:${touch.enabled}`;
    const def: HintDef = HINTS[id];
    const useIcon = touch.enabled && def.touchIcon !== undefined;
    const words = touch.enabled ? touchHintText(def) : keyboardHintText(def);
    const iconWidth = useIcon && def.touchIcon ? this.iconWidth(def.touchIcon) : 0;
    const gap = iconWidth > 0 ? HINT_BAR.iconGap : 0;
    const width = HINT_BAR.padding * 2 + iconWidth + gap + words.length * DIALOGUE_CHAR_WIDTH;
    const x = Math.round((this.scene.scale.width - width) / 2);
    const { y, height } = HINT_BAR;
    // Whole pixels, so the icon and the text stay crisp.
    const middle = y + Math.floor(height / 2);

    this.box
      .clear()
      .fillStyle(UI_CREAM, 1)
      .fillRect(x - 1, y - 1, width + 2, height + 2)
      .fillStyle(UI_NAVY, 1)
      .fillRect(x, y, width, height)
      .setVisible(true);
    this.icon.setVisible(useIcon);
    if (useIcon && def.touchIcon)
      this.icon.setTexture(def.touchIcon).setPosition(x + HINT_BAR.padding, middle);
    this.text
      .setText(words)
      .setPosition(x + HINT_BAR.padding + iconWidth + gap, middle)
      .setVisible(true);
  }

  private iconWidth(texture: string): number {
    return this.scene.textures.getFrame(texture).width;
  }

  private hide(): void {
    if (this.shownKey === '' && !this.box.visible) return;
    this.shownKey = '';
    this.box.setVisible(false);
    this.icon.setVisible(false);
    this.text.setVisible(false);
  }
}
