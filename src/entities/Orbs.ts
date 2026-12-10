import * as Phaser from 'phaser';
import {
  ORB_BODY_HEIGHT,
  ORB_BODY_WIDTH,
  ORB_HIT_HEIGHT,
  ORB_HIT_WIDTH,
  ORB_OFF,
  ORB_ON,
} from '../data/blocks';
import type { FlagName } from '../data/flags';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { OrbSpot } from '../systems/rooms';

interface Orb {
  spot: OrbSpot;
  image: Phaser.GameObjects.Image;
}

/**
 * A room's glow-bulb orbs (docs/plans/dungeon-1.md 2.4): solid pedestals a hit switches on.
 * What switching on does (for good, or for a while) is up to the World scene and
 * `PushPuzzle`; here they are drawn lit while their flag is on.
 */
export class Orbs {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private orbs: Orb[] = [];

  constructor(scene: Phaser.Scene, spots: readonly OrbSpot[]) {
    for (const spot of spots) {
      const image = scene.add.image(spot.x, spot.y, ORB_OFF).setOrigin(0.5, 1).setDepth(spot.y);
      const body = boxAtFeet(spot.x, spot.y, ORB_BODY_WIDTH, ORB_BODY_HEIGHT);
      const zone = scene.add.zone(
        body.x + body.width / 2,
        body.y + body.height / 2,
        body.width,
        body.height,
      );
      scene.physics.add.existing(zone, true);
      this.solids.push(zone);
      this.orbs.push({ spot, image });
    }
  }

  /** The orbs a blow (a sword's blade, later the boomerang) lands on. */
  hitBy(blow: Rect): OrbSpot[] {
    return this.orbs
      .filter(({ spot }) =>
        rectsOverlap(blow, boxAtFeet(spot.x, spot.y, ORB_HIT_WIDTH, ORB_HIT_HEIGHT)),
      )
      .map(({ spot }) => spot);
  }

  /** Lights the orbs whose flag is on and dims the rest. */
  show(isOn: (flag: FlagName) => boolean): void {
    for (const { spot, image } of this.orbs) image.setTexture(isOn(spot.flag) ? ORB_ON : ORB_OFF);
  }
}
