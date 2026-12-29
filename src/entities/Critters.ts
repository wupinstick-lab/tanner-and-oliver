import type * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import { CRAB, CRAB_FEET, CRAB_SHEETS, GULL, GULL_FEET, GULL_SHEETS } from '../data/critters';
import { animationKey } from '../data/sprites';
import type { Rect } from '../systems/combat';
import {
  newCrab,
  newGull,
  stepCrab,
  stepGull,
  type CrabState,
  type GullState,
} from '../systems/critterBrain';
import type { Point } from '../systems/dash';
import type { CritterSpot } from '../systems/rooms';

interface Critter {
  update(delta: number, leader: Point): void;
  stop(): void;
}

/** Scuttles sideways along its strip of sand. */
class Crab implements Critter {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: CrabState;

  constructor(
    scene: Phaser.Scene,
    private readonly area: Rect,
  ) {
    this.state = newCrab(area);
    const y = area.y + area.height / 2;
    this.shadow = scene.add.image(this.state.x, y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.shadow.setDepth(y - 0.5);
    this.sprite = scene.add.sprite(this.state.x, y, CRAB_SHEETS.idle);
    this.sprite.setOrigin(0.5, CRAB_FEET).setDepth(y);
    this.stop();
  }

  update(delta: number, leader: Point): void {
    this.state = stepCrab(this.state, delta, leader, this.area, CRAB, Math.random);
    const sheet = this.state.direction === 0 ? CRAB_SHEETS.idle : CRAB_SHEETS.scuttle;
    this.sprite.setX(this.state.x).play(animationKey(sheet, 'down'), true);
    this.shadow.setX(this.state.x);
  }

  stop(): void {
    this.sprite.play(animationKey(CRAB_SHEETS.idle, 'down'), true);
  }
}

/** Sits on its perch, and flaps off out to sea when the leader comes close. */
class Gull implements Critter {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private state: GullState;

  constructor(
    scene: Phaser.Scene,
    private readonly perch: Point,
    private readonly room: { widthPx: number; heightPx: number },
    private readonly flyDepth: number,
  ) {
    this.state = newGull(perch);
    this.shadow = scene.add.image(perch.x, perch.y - 1, 'shadow').setAlpha(SHADOW_ALPHA);
    this.sprite = scene.add.sprite(perch.x, perch.y, GULL_SHEETS.idle).setOrigin(0.5, GULL_FEET);
    this.draw();
  }

  update(delta: number, leader: Point): void {
    this.state = stepGull(this.state, delta, leader, this.perch, this.room, GULL);
    this.draw();
  }

  /** Nothing to do: caught in the air by a talk, it hovers there flapping. */
  stop(): void {}

  private draw(): void {
    const { mode, x, y, height, side } = this.state;
    const perched = mode === 'perched';
    const sheet = perched ? GULL_SHEETS.idle : GULL_SHEETS.fly;
    this.sprite
      .setVisible(mode !== 'away')
      .setPosition(x, y - height)
      .setDepth(perched ? y : this.flyDepth)
      .play(animationKey(sheet, side < 0 ? 'left' : 'right'), true);
    this.shadow
      .setVisible(mode !== 'away')
      .setPosition(x, y - 1)
      .setDepth(y - 0.5);
  }
}

/** The room's harmless animals (src/data/critters.ts). */
export class Critters {
  private readonly all: Critter[];

  constructor(
    scene: Phaser.Scene,
    spots: readonly CritterSpot[],
    room: { widthPx: number; heightPx: number },
    flyDepth: number,
  ) {
    this.all = spots.map((spot) =>
      spot.kind === 'crab'
        ? new Crab(scene, spot.area)
        : new Gull(scene, { x: spot.x, y: spot.y }, room, flyDepth),
    );
  }

  update(delta: number, leader: Point): void {
    for (const critter of this.all) critter.update(delta, leader);
  }

  /** The boys are talking or leaving: the crabs stand still. */
  stop(): void {
    for (const critter of this.all) critter.stop();
  }
}
