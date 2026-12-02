import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './data/constants';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TitleScene } from './scenes/TitleScene';
import { WorldScene } from './scenes/WorldScene';
import { UIScene } from './scenes/UIScene';
import { PauseScene } from './scenes/PauseScene';

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  backgroundColor: '#1c1c2b',
  scale: {
    // NONE + whole-number zoom gives true integer scaling (FIT would scale by fractions).
    mode: Phaser.Scale.NONE,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    zoom: Phaser.Scale.MAX_ZOOM,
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
  scene: [BootScene, PreloadScene, TitleScene, WorldScene, UIScene, PauseScene],
});

// Re-pick the biggest whole-number zoom whenever the window size changes.
game.scale.on(Phaser.Scale.Events.RESIZE, () => {
  if (game.scale.getMaxZoom() !== game.scale.zoom) game.scale.setMaxZoom();
});
