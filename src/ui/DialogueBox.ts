import * as Phaser from 'phaser';
import type { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import { hasFlag } from '../core/GameState';
import { DIALOGUES, DIALOGUE_VARIANTS, type DialogueId } from '../data/dialogue';
import {
  DIALOGUE_ARROW,
  DIALOGUE_BORDER,
  DIALOGUE_BOX,
  DIALOGUE_LINE_HEIGHT,
  DIALOGUE_NAME_TAB,
  DIALOGUE_PORTRAIT_FRAME,
  DIALOGUE_PORTRAIT_X,
  DIALOGUE_TEXT_WIDTH,
  DIALOGUE_TEXT_X,
  DIALOGUE_TEXT_Y,
  TYPE_CHARS_PER_SECOND,
} from '../data/dialogueBox';
import { TEXT_HEIGHT } from '../data/font';
import { PORTRAIT_SIZE, SPEAKERS, type SpeakerId } from '../data/speakers';
import { DialogueRunner, finishConversation, resolveDialogue } from '../systems/dialogue';
import { textWidth } from '../systems/textWidth';
import { portraitImage } from './portraits';
import { SharpText } from './SharpText';
import { UI_CREAM, UI_NAVY } from './textStyles';

/** Portrait sits vertically centred in the box, inside a cream frame. */
const PORTRAIT_Y = DIALOGUE_BOX.y + (DIALOGUE_BOX.height - PORTRAIT_SIZE) / 2;

/**
 * The dialogue box at the bottom of the screen (docs/ART.md). It only draws what the
 * DialogueRunner says and passes Interact presses to it; the rules live in
 * src/systems/dialogue.ts. Runs in the UI scene so it stays put while the camera moves.
 */
export class DialogueBox {
  private readonly scene: Phaser.Scene;
  private readonly controls: Controls;
  private readonly root: Phaser.GameObjects.Container;
  private readonly nameTab: Phaser.GameObjects.Graphics;
  private readonly nameText: SharpText;
  private readonly portrait: Phaser.GameObjects.Image;
  private readonly text: SharpText;
  private readonly arrow: Phaser.GameObjects.Image;
  private runner: DialogueRunner | null = null;
  private dialogueId: DialogueId | null = null;
  private returnTo: 'Playing' | 'Cutscene' = 'Playing';
  private shownSpeaker: SpeakerId | null = null;
  private speaking: SpeakerId | null = null;

  constructor(scene: Phaser.Scene, controls: Controls) {
    this.scene = scene;
    this.controls = controls;

    const { x, y, width, height } = DIALOGUE_BOX;
    const box = scene.add
      .graphics()
      .fillStyle(UI_NAVY, 1)
      .fillRect(x, y, width, height)
      .lineStyle(DIALOGUE_BORDER, UI_CREAM, 1)
      .strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
    const frameSize = PORTRAIT_SIZE + DIALOGUE_PORTRAIT_FRAME * 2;
    const portraitFrame = scene.add
      .graphics()
      .fillStyle(UI_CREAM, 1)
      .fillRect(
        DIALOGUE_PORTRAIT_X - DIALOGUE_PORTRAIT_FRAME,
        PORTRAIT_Y - DIALOGUE_PORTRAIT_FRAME,
        frameSize,
        frameSize,
      )
      .fillStyle(UI_NAVY, 1)
      .fillRect(DIALOGUE_PORTRAIT_X, PORTRAIT_Y, PORTRAIT_SIZE, PORTRAIT_SIZE);
    this.portrait = scene.add.image(DIALOGUE_PORTRAIT_X, PORTRAIT_Y, '__DEFAULT').setOrigin(0);
    this.nameTab = scene.add.graphics();
    this.nameText = new SharpText(
      scene,
      DIALOGUE_NAME_TAB.x + DIALOGUE_NAME_TAB.padding,
      DIALOGUE_NAME_TAB.y + Math.floor((DIALOGUE_NAME_TAB.height - TEXT_HEIGHT) / 2),
      '',
    );
    this.text = new SharpText(scene, DIALOGUE_TEXT_X, DIALOGUE_TEXT_Y, '', {
      lineHeight: DIALOGUE_LINE_HEIGHT,
    });
    this.arrow = scene.add.image(DIALOGUE_ARROW.x, DIALOGUE_ARROW.y, 'dialogue-arrow');
    this.root = scene.add
      .container(0, 0, [
        box,
        portraitFrame,
        this.portrait,
        this.nameTab,
        this.nameText,
        this.text,
        this.arrow,
      ])
      .setVisible(false);

    const offs = [
      events.on('dialogue_started', ({ dialogueId, returnTo }) =>
        this.open(dialogueId, returnTo ?? 'Playing'),
      ),
      events.on('dialogue_cancelled', () => this.cancel()),
    ];
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
  }

  update(delta: number): void {
    const runner = this.runner;
    if (!runner || modes.current !== 'Dialogue') return;
    if (this.controls.justPressed('interact') && runner.advance() === 'finished') {
      this.close(runner);
      return;
    }
    runner.update(delta);
    this.render(runner);
  }

  private open(dialogueId: DialogueId, returnTo: 'Playing' | 'Cutscene'): void {
    this.dialogueId = dialogueId;
    this.returnTo = returnTo;
    const state = getState();
    const said = resolveDialogue(dialogueId, DIALOGUE_VARIANTS, (flag) => hasFlag(state, flag));
    this.runner = new DialogueRunner(DIALOGUES[said], state.activeBoy, {
      charsPerSecond: TYPE_CHARS_PER_SECOND,
      maxWidth: DIALOGUE_TEXT_WIDTH,
    });
    // The press that started the talk must not also skip the first line.
    this.controls.clearPresses();
    this.shownSpeaker = null;
    this.root.setVisible(true);
    this.render(this.runner);
  }

  private close(runner: DialogueRunner): void {
    const dialogueId = this.dialogueId;
    this.runner = null;
    this.dialogueId = null;
    this.root.setVisible(false);
    this.setSpeaking(null);
    const state = getState();
    const gave = finishConversation(state, runner.conversation);
    // A conversation that moves the story on (e.g. Grandpa starting a quest) is kept.
    if (runner.conversation.setsFlag || gave) {
      saves.save(state);
      events.emit('stats_changed', undefined);
    }
    if (gave) events.emit('item_collected', { id: gave });
    modes.transition(this.returnTo);
    const cutscene = runner.conversation.startsCutscene;
    if (dialogueId) events.emit('dialogue_finished', { dialogueId, gave, cutscene });
  }

  /** Closes the box mid-conversation: no flag is set and nobody hears it finished. */
  private cancel(): void {
    if (!this.runner) return;
    this.runner = null;
    this.dialogueId = null;
    this.root.setVisible(false);
    this.setSpeaking(null);
    modes.transition(this.returnTo);
  }

  private render(runner: DialogueRunner): void {
    const { speaker } = runner.line;
    if (speaker !== this.shownSpeaker) this.showSpeaker(speaker);
    this.text.setText(runner.visibleRows.join('\n'));
    this.setSpeaking(runner.lineComplete ? null : speaker);

    const showArrow = runner.lineComplete && runner.hasMoreLines;
    // Bob by a whole pixel at a time so the arrow stays crisp.
    const bob = Math.floor(this.scene.time.now / DIALOGUE_ARROW.bobMs) % 2;
    this.arrow.setVisible(showArrow).setY(DIALOGUE_ARROW.y + bob * DIALOGUE_ARROW.bobPx);
  }

  private showSpeaker(speaker: SpeakerId): void {
    this.shownSpeaker = speaker;
    const portrait = portraitImage(speaker);
    this.portrait.setTexture(portrait.texture, portrait.frame).setScale(portrait.scale);

    const name = SPEAKERS[speaker].name;
    this.nameText.setText(name);
    const { x, y, height, padding } = DIALOGUE_NAME_TAB;
    const width = textWidth(name) + padding * 2;
    this.nameTab
      .clear()
      .fillStyle(UI_CREAM, 1)
      .fillRect(
        x - DIALOGUE_BORDER,
        y - DIALOGUE_BORDER,
        width + DIALOGUE_BORDER * 2,
        height + DIALOGUE_BORDER * 2,
      )
      .fillStyle(UI_NAVY, 1)
      .fillRect(x, y, width, height);
  }

  /** Tells the world who is talking, so their sprite can play its talk animation. */
  private setSpeaking(speaker: SpeakerId | null): void {
    if (speaker === this.speaking) return;
    this.speaking = speaker;
    events.emit('dialogue_speaking', { speaker });
  }
}
