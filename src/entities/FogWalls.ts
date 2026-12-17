import * as Phaser from 'phaser';
import { FOG_WALL } from '../data/fog';
import { rectsOverlap, type Rect } from '../systems/combat';
import { fogDrift, puffSpots, type FogWallSpot } from '../systems/fogWalls';

interface Puff {
  image: Phaser.GameObjects.Image;
  homeX: number;
  phase: number;
}

/** The room's standing walls of Gloom fog: solid, with puffs drifting gently to and fro. */
export class FogWalls {
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private readonly puffs: Puff[] = [];
  private ms = 0;

  constructor(
    scene: Phaser.Scene,
    readonly walls: readonly FogWallSpot[],
  ) {
    for (const wall of walls) {
      const { x, y, width, height } = wall;
      const blocker = scene.add.zone(x + width / 2, y + height / 2, width, height);
      scene.physics.add.existing(blocker, true);
      this.solids.push(blocker);
      puffSpots(wall, FOG_WALL.spacingX, FOG_WALL.spacingY).forEach((spot, i) => {
        const image = scene.add
          .image(spot.x, spot.y, FOG_WALL.texture)
          .setAlpha(FOG_WALL.alpha)
          // Sorted by the wall's top edge, not its foot: the puffs reach past the solid part, and
          // only a boy behind the wall should be hidden, not one standing beside it.
          .setDepth(y);
        this.puffs.push({ image, homeX: spot.x, phase: (i * FOG_WALL.stagger) % 1 });
      });
    }
    this.update(0);
  }

  update(deltaMs: number): void {
    this.ms = (this.ms + deltaMs) % FOG_WALL.driftMs;
    for (const { image, homeX, phase } of this.puffs) {
      image.setX(homeX + fogDrift(this.ms, phase, FOG_WALL.drift, FOG_WALL.driftMs));
    }
  }

  covers(area: Rect): boolean {
    return this.walls.some((wall) => rectsOverlap(wall, area));
  }
}
