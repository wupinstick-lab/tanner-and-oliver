import * as Phaser from 'phaser';
import { FOG_WALL } from '../data/fog';
import { setFlag, type GameState } from '../core/GameState';
import { rectsOverlap, type Rect } from '../systems/combat';
import { fogDrift, puffSpots, type FogWallSpot } from '../systems/fogWalls';

interface Puff {
  image: Phaser.GameObjects.Image;
  homeX: number;
  phase: number;
}

interface Wall {
  spot: FogWallSpot;
  blocker: Phaser.GameObjects.Zone;
  puffs: Puff[];
}

/**
 * The room's standing walls of Gloom fog: solid, with puffs drifting gently to and fro. A
 * clear one lifts once the room's enemies are all beaten (`lift`).
 */
export class FogWalls {
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private walls: Wall[] = [];
  private ms = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly FogWallSpot[],
  ) {
    for (const spot of spots) {
      const { x, y, width, height } = spot;
      const blocker = scene.add.zone(x + width / 2, y + height / 2, width, height);
      scene.physics.add.existing(blocker, true);
      this.solids.push(blocker);
      const puffs = puffSpots(spot, FOG_WALL.spacingX, FOG_WALL.spacingY).map((at, i) => ({
        image: scene.add
          .image(at.x, at.y, FOG_WALL.texture)
          .setAlpha(FOG_WALL.alpha)
          // Sorted by the wall's top edge, not its foot: the puffs reach past the solid part, and
          // only a boy behind the wall should be hidden, not one standing beside it.
          .setDepth(y),
        homeX: at.x,
        phase: (i * FOG_WALL.stagger) % 1,
      }));
      this.walls.push({ spot, blocker, puffs });
    }
    this.update(0);
  }

  /** The walls still standing. */
  get spots(): FogWallSpot[] {
    return this.walls.map((wall) => wall.spot);
  }

  update(deltaMs: number): void {
    this.ms = (this.ms + deltaMs) % FOG_WALL.driftMs;
    for (const { puffs } of this.walls) {
      for (const { image, homeX, phase } of puffs) {
        image.setX(homeX + fogDrift(this.ms, phase, FOG_WALL.drift, FOG_WALL.driftMs));
      }
    }
  }

  covers(area: Rect): boolean {
    return this.walls.some(({ spot }) => rectsOverlap(spot, area));
  }

  /**
   * The room's enemies are all beaten: every clear wall sets its flag and fades away (it no
   * longer blocks at once). Returns the walls that lifted.
   */
  lift(state: GameState): FogWallSpot[] {
    const lifted = this.walls.filter(({ spot }) => spot.clear);
    for (const { spot, blocker, puffs } of lifted) {
      if (spot.flag) setFlag(state, spot.flag);
      // Colliders still point at the blocker, so switch it off rather than destroy it.
      (blocker.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      for (const { image } of puffs) {
        this.scene.tweens.add({
          targets: image,
          alpha: 0,
          duration: FOG_WALL.liftMs,
          onComplete: () => image.destroy(),
        });
      }
    }
    this.walls = this.walls.filter((wall) => !lifted.includes(wall));
    return lifted.map((wall) => wall.spot);
  }
}
