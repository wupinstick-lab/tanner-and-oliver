import * as Phaser from 'phaser';
import { TEXT_ASCENT, TEXT_HEIGHT } from '../data/font';
import { textWidth } from '../systems/textWidth';
import { textLayerOf } from './TextLayer';

export interface SharpTextOptions {
  /** 1 for normal text (default), 2 for headings. */
  scale?: 1 | 2;
  /** From one baseline to the next, when the text has several rows. */
  lineHeight?: number;
}

/**
 * The game's text. It sits in a scene or container like Phaser's own Text (position, origin,
 * visible, alpha, taps), but its letters are drawn by the TextLayer. It ignores camera scroll,
 * so it is for screens and overlays, not for signs in the world.
 */
export class SharpText extends Phaser.GameObjects.Zone {
  alpha = 1;
  private rows: string[] = [];
  private readonly textScale: number;
  private readonly lineHeight: number;
  private readonly matrix = new Phaser.GameObjects.Components.TransformMatrix();

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    words: string,
    { scale = 1, lineHeight = TEXT_HEIGHT }: SharpTextOptions = {},
  ) {
    super(scene, x, y);
    this.textScale = scale;
    this.lineHeight = lineHeight;
    this.setOrigin(0).setText(words);
    scene.add.existing(this);
  }

  setText(words: string): this {
    this.rows = words === '' ? [] : words.split('\n');
    const width = Math.max(0, ...this.rows.map(textWidth)) * this.textScale;
    const below = Math.max(0, this.rows.length - 1) * this.lineHeight;
    return this.setSize(width, (TEXT_HEIGHT + below) * this.textScale);
  }

  /** Zone has no alpha of its own; containers and tweens set it through here. */
  setAlpha(alpha = 1): this {
    this.alpha = alpha;
    return this;
  }

  /** Called by Phaser for `text` whenever it is visible, with its container's transform. */
  renderWebGL(
    _renderer: Phaser.Renderer.WebGL.WebGLRenderer,
    text: SharpText,
    drawingContext: Phaser.Renderer.WebGL.DrawingContext,
  ): void {
    drawingContext.camera?.addToRenderList(text);
    if (text.alpha > 0) text.handIn();
  }

  private handIn(): void {
    const { tx, ty } = this.getWorldTransformMatrix(this.matrix);
    const layer = textLayerOf(this.scene.game);
    this.rows.forEach((words, i) => {
      if (words === '') return;
      layer.add({
        words,
        x: tx - this.width * this.originX,
        y: ty - this.height * this.originY + (TEXT_ASCENT + i * this.lineHeight) * this.textScale,
        scale: this.textScale,
        alpha: this.alpha,
      });
    });
  }
}
