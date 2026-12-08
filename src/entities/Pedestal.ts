import * as Phaser from 'phaser';
import { PEDESTAL } from '../data/pedestal';
import { PICKUPS } from '../data/pickups';
import { missingItems, type GameState } from '../core/GameState';
import type { Facing } from '../components/movement';
import { frontTarget } from '../systems/interaction';
import type { SwordShape } from '../systems/combat';
import type { PedestalSpot } from '../systems/rooms';
import type { Point } from '../systems/dash';

/**
 * A stone pedestal (Tiled `pedestal`) holding a pickup's items, like the Hero's Gear. It's
 * solid; facing it with Interact takes what's on it, and then it stands empty.
 */
export class Pedestal {
  readonly blocker: Phaser.GameObjects.Zone;
  private readonly image: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    readonly spot: PedestalSpot,
    state: GameState,
  ) {
    const { x, y } = spot;
    this.image = scene.add
      .image(x, y, this.holding(state) ? PEDESTAL.full : PEDESTAL.empty)
      .setDepth(y);
    this.image.setOrigin(0.5, PEDESTAL.groundY / this.image.height);
    this.blocker = scene.add.zone(
      x,
      y - PEDESTAL.bodyHeight / 2,
      PEDESTAL.bodyWidth,
      PEDESTAL.bodyHeight,
    );
    scene.physics.add.existing(this.blocker, true);
  }

  /** True while the team is still missing something on it. */
  holding(state: GameState): boolean {
    return missingItems(state, PICKUPS[this.spot.pickupId].items).length > 0;
  }

  /** True if the leader faces it up close while it still holds something. */
  facedBy(feet: Point, facing: Facing, front: SwordShape, state: GameState): boolean {
    if (!this.holding(state)) return false;
    const size = { width: PEDESTAL.takeWidth, height: PEDESTAL.takeHeight };
    return frontTarget(feet.x, feet.y, facing, [this.spot], front, () => size) !== undefined;
  }

  get bubbleSpot(): { x: number; y: number; height: number } {
    return { x: this.spot.x, y: this.spot.y, height: PEDESTAL.bubbleHeight };
  }

  /** The items are taken: it stands empty from now on. */
  empty(): void {
    this.image.setTexture(PEDESTAL.empty);
  }
}
