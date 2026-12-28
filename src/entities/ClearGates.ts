import * as Phaser from 'phaser';
import { GATE_LOOKS } from '../data/blocks';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import type { ClearGateSpot } from '../systems/rooms';
import type { Point } from '../systems/dash';
import { rectsOverlap, type Rect } from '../systems/combat';

interface Gate {
  spot: ClearGateSpot;
  image: Phaser.GameObjects.TileSprite;
  blocker: Phaser.GameObjects.Zone;
}

/**
 * A room's clear gates: shut while enemies are about, open for good (their flags) once the
 * last one is beaten. A room with no enemies out (e.g. before the boys have a sword) has no
 * gates up at all.
 */
export class ClearGates {
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private gates: Gate[] = [];

  constructor(
    scene: Phaser.Scene,
    spots: readonly ClearGateSpot[],
    enemiesOut: boolean,
    state: GameState,
  ) {
    if (!enemiesOut) return;
    for (const spot of spots) {
      if (hasFlag(state, spot.flag)) continue;
      const { x, y, width, height } = spot;
      const image = scene.add
        .tileSprite(x, y, width, height, GATE_LOOKS[spot.look].texture)
        .setOrigin(0)
        .setDepth(y + height);
      const blocker = scene.add.zone(x + width / 2, y + height / 2, width, height);
      scene.physics.add.existing(blocker, true);
      this.solids.push(blocker);
      this.gates.push({ spot, image, blocker });
    }
  }

  /** True if a shut gate overlaps the area (nobody should be placed there). */
  covers(area: Rect): boolean {
    return this.gates.some(({ spot }) => rectsOverlap(spot, area));
  }

  /**
   * Call when the room's enemies are all gone: opens every gate and sets its flag. Returns
   * the middle of each opened tile, for a sparkle (empty if none were shut).
   */
  openAll(state: GameState, tileSize: number): Point[] {
    const opened: Point[] = [];
    for (const { spot, image, blocker } of this.gates) {
      setFlag(state, spot.flag);
      for (let dx = 0; dx < spot.width; dx += tileSize) {
        opened.push({ x: spot.x + dx + tileSize / 2, y: spot.y + spot.height / 2 });
      }
      image.destroy();
      // Colliders still point at the blocker, so switch it off rather than destroy it.
      (blocker.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    }
    this.gates = [];
    return opened;
  }
}
