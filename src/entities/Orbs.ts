import * as Phaser from 'phaser';
import {
  ORB_BODY_HEIGHT,
  ORB_BODY_WIDTH,
  ORB_HIT_HEIGHT,
  ORB_HIT_WIDTH,
  ORB_OFF,
  ORB_ON,
} from '../data/blocks';
import { LEVER_SWING_MS, LEVER_TEXTURES } from '../data/carts';
import { STORM_CRYSTAL_OFF, STORM_CRYSTAL_ON } from '../data/bolts';
import type { FlagName } from '../data/flags';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { OrbSpot } from '../systems/rooms';

interface Orb {
  spot: OrbSpot;
  image: Phaser.GameObjects.Image;
  on: boolean;
}

/**
 * A room's glow-bulb orbs (docs/plans/dungeon-1.md 2.4) and storm crystals, which only a
 * bounced bolt lights (docs/plans/dungeon-3.md 2.2): solid pedestals a hit switches on. One
 * with the look `lever` is a lever that stays over once it's hit.
 * What switching on does (for good, or for a while) is up to the World scene and
 * `PushPuzzle`; here they are drawn lit while their flag is on.
 */
export class Orbs {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private orbs: Orb[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly OrbSpot[],
  ) {
    for (const spot of spots) {
      const image = scene.add
        .image(spot.x, spot.y, textureOf(spot, false))
        .setOrigin(0.5, 1)
        .setDepth(spot.y);
      const body = boxAtFeet(spot.x, spot.y, ORB_BODY_WIDTH, ORB_BODY_HEIGHT);
      const zone = scene.add.zone(
        body.x + body.width / 2,
        body.y + body.height / 2,
        body.width,
        body.height,
      );
      scene.physics.add.existing(zone, true);
      this.solids.push(zone);
      this.orbs.push({ spot, image, on: false });
    }
  }

  /** The orbs a blow (a sword's blade, the boomerang, a bolt) lands on. */
  hitBy(blow: Rect): OrbSpot[] {
    return this.orbs
      .filter(({ spot }) =>
        rectsOverlap(blow, boxAtFeet(spot.x, spot.y, ORB_HIT_WIDTH, ORB_HIT_HEIGHT)),
      )
      .map(({ spot }) => spot);
  }

  /** Lights the orbs whose flag is on and dims the rest. */
  show(isOn: (flag: FlagName) => boolean): void {
    for (const orb of this.orbs) {
      const on = isOn(orb.spot.flag);
      if (on === orb.on) continue;
      orb.on = on;
      if (orb.spot.look === 'lever') this.swing(orb);
      else orb.image.setTexture(textureOf(orb.spot, on));
    }
  }

  /** A lever stands upright for a moment on its way over. */
  private swing(lever: Orb): void {
    lever.image.setTexture(LEVER_TEXTURES.mid);
    this.scene.time.delayedCall(LEVER_SWING_MS, () => {
      lever.image.setTexture(textureOf(lever.spot, lever.on));
    });
  }
}

function textureOf({ needsBolt, look }: OrbSpot, on: boolean): string {
  if (look === 'lever') return on ? LEVER_TEXTURES.flipped : LEVER_TEXTURES.home;
  if (needsBolt) return on ? STORM_CRYSTAL_ON : STORM_CRYSTAL_OFF;
  return on ? ORB_ON : ORB_OFF;
}
