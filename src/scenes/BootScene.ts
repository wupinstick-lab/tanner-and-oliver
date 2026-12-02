import * as Phaser from 'phaser';

/** First scene. Will load the loading-screen assets once there are any; then hands off to Preload. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    this.scene.start('Preload');
  }
}
