import * as Phaser from 'phaser';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import type { FlagName } from '../data/flags';
import {
  BOULDER_SIZE,
  BOULDER_TEXTURE,
  CRACKED_LOOKS,
  RUBBLE,
  type CrackedLookDef,
} from '../data/bombs';
import { inBlast } from '../systems/bombs';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import type { BoulderSpot, CrackedSpot } from '../systems/rooms';
import { tilesOf } from '../systems/vines';

interface Breakable {
  area: Rect;
  flag?: FlagName;
  images: Phaser.GameObjects.Image[];
  blocker: Phaser.GameObjects.Zone;
}

/** What one blast did: what it broke, and whether a flagged one is now gone for good. */
export interface BlastBreak {
  broken: Rect[];
  flagged: boolean;
}

/**
 * A room's cracked walls and boulders (docs/plans/dungeon-2.md 2.2): solid until a bomb
 * blast reaches them, then they crumble into rubble. Cracked walls always have a flag and
 * stay open; a boulder without one is back when the room loads.
 */
export class Breakables {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private standing: Breakable[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    cracked: readonly CrackedSpot[],
    boulders: readonly BoulderSpot[],
    tileSize: number,
    state: GameState,
  ) {
    for (const wall of cracked) {
      if (hasFlag(state, wall.flag)) continue;
      const look: CrackedLookDef = CRACKED_LOOKS[wall.look];
      const pieces = look.kind === 'whole' ? [wall] : tilesOf(wall, tileSize);
      const images = pieces.map((piece) =>
        scene.add
          .image(piece.x, piece.y, look.texture)
          .setOrigin(0, 0)
          .setDepth(piece.y + piece.height),
      );
      this.add(wall, wall.flag, images);
    }
    for (const boulder of boulders) {
      if (boulder.flag && hasFlag(state, boulder.flag)) continue;
      const area = boxAtFeet(boulder.x, boulder.y, BOULDER_SIZE, BOULDER_SIZE);
      const image = scene.add
        .image(boulder.x, boulder.y, BOULDER_TEXTURE)
        .setOrigin(0.5, 1)
        .setDepth(boulder.y);
      this.add(area, boulder.flag, [image]);
    }
  }

  /** True when one still stands on any part of the area (thrown things stop at it). */
  covers(area: Rect): boolean {
    return this.standing.some((b) => rectsOverlap(b.area, area));
  }

  /** Breaks every one the blast reaches; sets their flags. */
  blast(middle: Point, state: GameState): BlastBreak {
    const hit = this.standing.filter((b) => inBlast(middle, b.area));
    let flagged = false;
    for (const b of hit) {
      this.standing = this.standing.filter((s) => s !== b);
      for (const image of b.images) image.destroy();
      b.blocker.destroy();
      this.rubble(b.area);
      if (b.flag) {
        setFlag(state, b.flag);
        flagged = true;
      }
    }
    return { broken: hit.map((b) => b.area), flagged };
  }

  private add(area: Rect, flag: FlagName | undefined, images: Phaser.GameObjects.Image[]): void {
    const blocker = this.scene.add.zone(
      area.x + area.width / 2,
      area.y + area.height / 2,
      area.width,
      area.height,
    );
    this.scene.physics.add.existing(blocker, true);
    this.solids.push(blocker);
    this.standing.push({ area: { ...area }, flag, images, blocker });
  }

  /** Bits of stone fly and fall where it broke. */
  private rubble(area: Rect): void {
    const bottom = area.y + area.height;
    const emitter = this.scene.add.particles(
      area.x + area.width / 2,
      area.y + area.height / 2,
      'rubble',
      {
        speed: { min: RUBBLE.speedMin, max: RUBBLE.speedMax },
        lifespan: RUBBLE.lifespanMs,
        gravityY: RUBBLE.gravity,
        alpha: { start: 1, end: 0 },
        tint: [...RUBBLE.tints],
        emitting: false,
      },
    );
    emitter.setDepth(bottom + 1);
    emitter.explode(RUBBLE.count);
    this.scene.time.delayedCall(RUBBLE.lifespanMs, () => emitter.destroy());
  }
}
