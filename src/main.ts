import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './data/constants';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TitleScene } from './scenes/TitleScene';
import { WorldScene } from './scenes/WorldScene';
import { UIScene } from './scenes/UIScene';
import { PauseScene } from './scenes/PauseScene';
import { CreditsScene } from './scenes/CreditsScene';
import { CutsceneScene } from './scenes/CutsceneScene';
import { crispZoom } from './core/screenFit';
import { watchOrientation } from './ui/rotatePrompt';

const fitZoom = (width: number, height: number): number =>
  crispZoom(width, height, window.devicePixelRatio, GAME_WIDTH, GAME_HEIGHT);

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  // See-through, so the title painting behind the canvas shows (src/ui/titleArt.ts). Everywhere
  // else the page's own navy shows wherever a room doesn't draw.
  transparent: true,
  scale: {
    // NONE + our own zoom gives true integer scaling in device pixels (FIT would scale by fractions).
    mode: Phaser.Scale.NONE,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    zoom: fitZoom(window.innerWidth, window.innerHeight),
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    pixelArt: true,
    roundPixels: true,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  input: { activePointers: 3 },
  scene: [
    BootScene,
    PreloadScene,
    TitleScene,
    CutsceneScene,
    CreditsScene,
    WorldScene,
    UIScene,
    PauseScene,
  ],
});

// Re-pick the biggest crisp zoom whenever the window size (or phone orientation) changes.
game.scale.on(Phaser.Scale.Events.RESIZE, () => {
  const zoom = fitZoom(game.scale.parentSize.width, game.scale.parentSize.height);
  if (zoom !== game.scale.zoom) game.scale.setZoom(zoom);
});

watchOrientation(game);
