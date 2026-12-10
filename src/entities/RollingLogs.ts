import * as Phaser from 'phaser';
import { LOG_HIT, LOG_LENGTH, LOG_SPEED, LOG_TEXTURE, LOG_THICKNESS } from '../data/logs';
import { animationKey } from '../data/sprites';
import { rectsOverlap, type Rect } from '../systems/combat';
import { intersection, logFrameSize, logHitbox, logsInLane, type LogLane } from '../systems/logs';

const SIZE = { length: LOG_LENGTH, thickness: LOG_THICKNESS };

interface Lane {
  lane: LogLane;
  sprites: Phaser.GameObjects.Sprite[];
}

/**
 * A room's rolling logs (docs/plans/dungeon-1.md 2.5): they roll along their lanes again and
 * again, sliding out from under one end and away under the other. Not solid: touching one
 * hurts the leader like a slime, unless Oliver is dashing.
 */
export class RollingLogs {
  private lanes: Lane[];
  private timeMs = 0;
  private hitboxes: Rect[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    lanes: readonly LogLane[],
  ) {
    this.lanes = lanes.map((lane) => ({ lane, sprites: [] }));
    this.update(0);
  }

  /** Rolls every log on by `delta` ms. */
  update(delta: number): void {
    this.timeMs += delta;
    this.hitboxes = [];
    for (const { lane, sprites } of this.lanes) {
      const frame = logFrameSize(lane.direction, SIZE);
      const logs = logsInLane(lane, this.timeMs, LOG_SPEED, SIZE);
      while (sprites.length < logs.length) sprites.push(this.addSprite(lane));
      sprites.forEach((sprite, i) => {
        const log = logs[i];
        // Whole pixels, so the picture and its crop never land between pixels.
        const at = log && { x: Math.round(log.x), y: Math.round(log.y) };
        const shown = at && intersection({ ...at, ...frame }, lane);
        if (!at || !shown) {
          sprite.setVisible(false);
          return;
        }
        // Only the part inside the lane shows: it slides out from under the lane's ends.
        sprite
          .setVisible(true)
          .setPosition(at.x, at.y)
          .setCrop(shown.x - at.x, shown.y - at.y, shown.width, shown.height)
          .setDepth(shown.y + shown.height);
        const hit = logHitbox(at, lane, SIZE, LOG_HIT);
        if (hit) this.hitboxes.push(hit);
      });
    }
  }

  /** The first log touching the body, if any. */
  touching(body: Rect): Rect | undefined {
    return this.hitboxes.find((hit) => rectsOverlap(hit, body));
  }

  private addSprite(lane: LogLane): Phaser.GameObjects.Sprite {
    const sprite = this.scene.add.sprite(0, 0, LOG_TEXTURE).setOrigin(0);
    sprite.play(animationKey(LOG_TEXTURE, lane.direction));
    return sprite;
  }
}
