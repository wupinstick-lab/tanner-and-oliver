import * as Phaser from 'phaser';
import {
  BOLT_DEPTH,
  BOLT_FPS,
  BOLT_FRAMES,
  BOLT_GLOW_ALPHA,
  BOLT_HIT_SIZE,
  BOLT_LOOKS,
  BOLT_SPEED,
  BOLT_STEP_PX,
  type BoltLook,
} from '../data/bolts';
import { GLOW_ALPHA, GLOW_COLORS } from '../data/lighting';
import { aimAt, boltHitbox, boltSteps } from '../systems/bolts';
import { middleOf, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import type { LightSource } from './Darkness';
import type { Enemy } from './Enemy';

/** Who fired a bolt: an enemy gets it sent back; a statue only sleeps from its own. */
export type Shooter = { enemy: Enemy } | { statue: object };

/** A bolt in the air, by its middle. */
export interface Bolt extends Point {
  /** Unit vector it flies along. */
  dir: Point;
  shooter: Shooter;
  /** Off the shield: it hurts enemies and wakes storm crystals, and leaves the boys alone. */
  bounced: boolean;
  /** Sent back at this enemy: it follows it, so a good block never misses. */
  homesOn?: Enemy;
}

interface Drawn {
  bolt: Bolt;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
}

/**
 * The magic bolts flying about a room. They only fly and glow here; what one hits, and what
 * comes of it, is WorldScene's to decide.
 */
export class Bolts {
  private drawn: Drawn[] = [];
  private clockMs = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  fire(from: Point, dir: Point, shooter: Shooter): void {
    const bolt: Bolt = { x: from.x, y: from.y, dir, shooter, bounced: false };
    const image = this.scene.add.image(0, 0, BOLT_LOOKS.magic.texture).setDepth(BOLT_DEPTH);
    const glow = this.scene.add
      .image(0, 0, BOLT_LOOKS.magic.glow)
      .setDepth(BOLT_DEPTH)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(BOLT_GLOW_ALPHA);
    const drawn = { bolt, image, glow };
    this.drawn.push(drawn);
    this.draw(drawn);
  }

  /** Sends a bolt off the shield along `dir`, from where the shield is (at `homesOn`, if any). */
  bounce(bolt: Bolt, from: Point, dir: Point, homesOn?: Enemy): void {
    Object.assign(bolt, { x: from.x, y: from.y, dir, bounced: true, homesOn });
  }

  /**
   * Flies every bolt on, a few px at a time. `stops` is asked at each step whether the bolt
   * hit something it goes out on; it may bounce the bolt instead.
   */
  update(deltaMs: number, stops: (bolt: Bolt, hitbox: Rect) => boolean): void {
    this.clockMs += deltaMs;
    for (const drawn of [...this.drawn]) {
      const { bolt } = drawn;
      if (bolt.homesOn && !bolt.homesOn.defeated && !bolt.homesOn.passesThrough) {
        bolt.dir = aimAt(bolt, middleOf(bolt.homesOn.hurtbox));
      }
      for (const step of boltSteps(deltaMs, BOLT_SPEED, BOLT_STEP_PX)) {
        bolt.x += bolt.dir.x * step;
        bolt.y += bolt.dir.y * step;
        if (!stops(bolt, boltHitbox(bolt, BOLT_HIT_SIZE))) continue;
        this.remove(drawn);
        break;
      }
      if (this.drawn.includes(drawn)) this.draw(drawn);
    }
  }

  /** Small lights in a dark room, so a bolt is seen coming. */
  lights(): LightSource[] {
    return this.drawn.map(({ bolt }, i) => ({
      id: `bolt-${i}`,
      kind: 'glow-small',
      x: bolt.x,
      y: bolt.y,
      glow: { color: GLOW_COLORS[lookOf(bolt).light], alpha: GLOW_ALPHA },
    }));
  }

  /** Puts every bolt out (the team was beaten and starts again). */
  clear(): void {
    for (const drawn of [...this.drawn]) this.remove(drawn);
  }

  private remove(drawn: Drawn): void {
    drawn.image.destroy();
    drawn.glow.destroy();
    this.drawn = this.drawn.filter((d) => d !== drawn);
  }

  private draw({ bolt, image, glow }: Drawn): void {
    const look = lookOf(bolt);
    const frame = Math.floor((this.clockMs / 1000) * BOLT_FPS) % BOLT_FRAMES;
    const x = Math.round(bolt.x);
    const y = Math.round(bolt.y);
    image.setTexture(look.texture, `${look.prefix}${frame}`).setPosition(x, y);
    glow.setTexture(look.glow).setPosition(x, y);
  }
}

function lookOf(bolt: Bolt): BoltLook {
  return bolt.bounced ? BOLT_LOOKS.bounced : BOLT_LOOKS.magic;
}
