import * as Phaser from 'phaser';
import {
  BOLT_GLOW_ALPHA,
  BOLT_DEPTH,
  BOLT_LOOKS,
  STATUE_BODY,
  STATUE_HIT,
  STATUE_MUZZLE_HEIGHT,
  STATUE_MUZZLE_REACH,
  STATUE_TEXTURES,
  STATUE_WARN_MS,
} from '../data/bolts';
import { hasFlag, type GameState } from '../core/GameState';
import {
  startStatueClock,
  statueAim,
  tickStatue,
  type BoltStatueSpot,
  type StatueClock,
} from '../systems/bolts';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';

export interface BoltStatue {
  spot: BoltStatueSpot;
  asleep: boolean;
}

interface Drawn extends BoltStatue {
  clock: StatueClock;
  image: Phaser.GameObjects.Image;
  /** The bolt gathering at its muzzle: a warning, and it shows which way it will fly. */
  charge: Phaser.GameObjects.Image;
}

/** The room's stone statues that fire magic bolts (docs/plans/dungeon-3.md 2.2). */
export class BoltStatues {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private readonly statues: Drawn[];

  constructor(scene: Phaser.Scene, spots: readonly BoltStatueSpot[], state: GameState) {
    this.statues = spots.map((spot) => {
      const { x, y } = spot;
      const asleep = spot.flag !== undefined && hasFlag(state, spot.flag);
      const texture = asleep ? STATUE_TEXTURES.asleep : STATUE_TEXTURES.awake;
      const image = scene.add.image(x, y, texture).setOrigin(0.5, 1).setDepth(y);
      const charge = scene.add
        .image(x, y, BOLT_LOOKS.magic.glow)
        .setDepth(BOLT_DEPTH)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(BOLT_GLOW_ALPHA)
        .setVisible(false);
      const { width, height } = STATUE_BODY;
      const zone = scene.add.zone(x, y - height / 2, width, height);
      scene.physics.add.existing(zone, true);
      this.solids.push(zone);
      return { spot, asleep, clock: startStatueClock(spot, STATUE_WARN_MS), image, charge };
    });
  }

  /**
   * Counts every waking statue down to its next bolt and fires it. `target` is the leader's
   * middle; `sees` tells whether a bolt from a point would get to him.
   */
  update(
    deltaMs: number,
    target: Point,
    sees: (from: Point) => boolean,
    fire: (from: Point, dir: Point, statue: BoltStatue) => void,
  ): void {
    for (const statue of this.statues) {
      if (statue.asleep) continue;
      const { spot, clock, image, charge } = statue;
      const middle = { x: spot.x, y: spot.y - STATUE_MUZZLE_HEIGHT };
      const dir = statueAim(spot, middle, target);
      const muzzle = {
        x: middle.x + dir.x * STATUE_MUZZLE_REACH,
        y: middle.y + dir.y * STATUE_MUZZLE_REACH,
      };
      const ready = spot.aim !== 'leader' || sees(muzzle);
      const { warning, fires } = tickStatue(clock, deltaMs, spot.intervalMs, STATUE_WARN_MS, ready);
      image.setTexture(warning ? STATUE_TEXTURES.warning : STATUE_TEXTURES.awake);
      charge.setVisible(warning).setPosition(Math.round(muzzle.x), Math.round(muzzle.y));
      if (fires) fire(muzzle, dir, statue);
    }
  }

  /** The statue a bolt lands on, if any. */
  hitBy(bolt: Rect): BoltStatue | undefined {
    return this.statues.find(({ spot }) =>
      rectsOverlap(bolt, boxAtFeet(spot.x, spot.y, STATUE_HIT.width, STATUE_HIT.height)),
    );
  }

  /** Its own bolt came back: it nods off for good. */
  putToSleep(statue: BoltStatue): void {
    const drawn = this.statues.find((s) => s === statue);
    if (!drawn) return;
    drawn.asleep = true;
    drawn.image.setTexture(STATUE_TEXTURES.asleep);
    drawn.charge.setVisible(false);
  }
}
