import * as Phaser from 'phaser';
import { GAME_WIDTH } from '../data/constants';
import { FONT_FAMILY, FONT_SIZE } from '../data/font';
import { UI_TEXT_CSS } from './textStyles';

/** One line to draw this frame, in game pixels; `y` is the baseline. */
export interface TextLine {
  words: string;
  x: number;
  y: number;
  /** 1 for normal text, 2 for headings. */
  scale: number;
  alpha: number;
}

/**
 * A see-through canvas laid exactly over the game canvas, with one canvas pixel per device
 * pixel, so letters can be finer than the 320x180 game pixels. Each SharpText hands in its
 * lines while Phaser renders it, so hidden or finished scenes drop their words by themselves.
 * Everything here shows over the whole game: only use it for text nothing has to cover.
 */
class TextLayer {
  private readonly canvas = document.createElement('canvas');
  private lines: TextLine[] = [];
  /** What is on the canvas now; it is only redrawn when this changes. */
  private drawn = '';

  constructor(private readonly game: Phaser.Game) {
    this.canvas.style.position = 'fixed';
    this.canvas.style.pointerEvents = 'none';
    game.canvas.after(this.canvas);
    game.events.on(Phaser.Core.Events.PRE_RENDER, () => (this.lines = []));
    game.events.on(Phaser.Core.Events.POST_RENDER, () => this.draw());
    game.events.once(Phaser.Core.Events.DESTROY, () => this.canvas.remove());
  }

  add(line: TextLine): void {
    this.lines.push(line);
  }

  private draw(): void {
    const { left, top, width, height } = this.game.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio;
    const wanted = JSON.stringify([left, top, width, height, ratio, this.lines]);
    if (wanted === this.drawn) return;
    this.drawn = wanted;

    // Setting the size also wipes the canvas.
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    Object.assign(this.canvas.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${this.canvas.width / ratio}px`,
      height: `${this.canvas.height / ratio}px`,
    });
    const context = this.canvas.getContext('2d');
    if (!context) return;
    const devicePixels = this.canvas.width / GAME_WIDTH;
    context.fillStyle = UI_TEXT_CSS;
    // Letter widths come from src/data/font.ts, which has no kerning.
    context.fontKerning = 'none';
    for (const { words, x, y, scale, alpha } of this.lines) {
      context.globalAlpha = alpha;
      context.font = `${FONT_SIZE * scale * devicePixels}px ${FONT_FAMILY}`;
      context.fillText(words, Math.round(x * devicePixels), Math.round(y * devicePixels));
    }
  }
}

const layers = new WeakMap<Phaser.Game, TextLayer>();

/** The game's text layer, made the first time something is written on it. */
export function textLayerOf(game: Phaser.Game): TextLayer {
  let layer = layers.get(game);
  if (!layer) {
    layer = new TextLayer(game);
    layers.set(game, layer);
  }
  return layer;
}
