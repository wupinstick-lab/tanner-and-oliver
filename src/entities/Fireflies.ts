import * as Phaser from 'phaser';
import {
  FIREFLY_FAST,
  FIREFLY_SHEET,
  FIREFLY_HEIGHT,
  FIREFLY_RISE_MS,
  type FireflyKind,
} from '../data/fireflies';
import { GLOW_ALPHA, GLOW_COLORS } from '../data/lighting';
import { animationKey } from '../data/sprites';
import { clampToArea, fleeVelocity, wanderDirection } from '../systems/chickenBrain';
import { rectsOverlap, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import {
  boomerangBox,
  catchBox,
  caughtBy,
  flyHeight,
  underRock,
  type CatchBy,
} from '../systems/fireflies';
import type { FireflySpot } from '../systems/rooms';
import type { LightSource } from './Darkness';

/** One firefly in the room, still free. */
export interface Firefly {
  readonly spot: FireflySpot;
  readonly kind: FireflyKind;
  /** Where it is over the ground (it's drawn higher up). */
  ground: Point;
  readonly sprite: Phaser.GameObjects.Sprite;
  /** A rock one is under its rock until the rock is lifted. */
  hidden: boolean;
  /** Time since it came out from under its rock, while it rises. */
  risingMs?: number;
  /** Riding back on the boomerang: left alone until it's caught. */
  fetched: boolean;
  running: boolean;
  wander: Point;
  wanderLeftMs: number;
}

/**
 * Quest 2's fireflies in a room (docs/plans/quest-2.md). Fast ones flee the leader like the
 * runaway chicken, rock ones hide under rocks, high ones hover out of reach. The scene decides
 * when one is caught; this keeps them moving, drawn and lit.
 */
export class Fireflies {
  private readonly all: Firefly[] = [];
  private clockMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly FireflySpot[],
    private readonly depth: number,
  ) {
    spots.forEach((spot, i) => this.add(spot, i));
  }

  /** Moves them about. `leader` is the leading boy's feet, which fast ones flee. */
  update(delta: number, leader: Point): void {
    this.clockMs += delta;
    for (const fly of this.all) {
      if (fly.hidden || fly.fetched) continue;
      if (fly.risingMs !== undefined) fly.risingMs += delta;
      if (fly.kind === 'fast') this.move(fly, delta, leader);
      this.place(fly);
    }
  }

  /** A rock was lifted here: the firefly under it comes out. */
  revealUnder(rock: Point): void {
    for (const fly of this.all) {
      if (!fly.hidden || !underRock(fly.spot, rock)) continue;
      fly.hidden = false;
      fly.risingMs = 0;
      fly.sprite.setVisible(true);
      this.place(fly);
    }
  }

  /** The first free one caught this way by a boy whose body is here. */
  touchedBy(body: Rect, how: Exclude<CatchBy, 'boomerang'>): Firefly | undefined {
    return this.all.find(
      (fly) =>
        !fly.hidden &&
        !fly.fetched &&
        // A rock one has to be all the way out first, so it's seen coming out.
        (fly.risingMs === undefined || fly.risingMs >= FIREFLY_RISE_MS) &&
        caughtBy(fly.kind) === how &&
        rectsOverlap(body, catchBox(fly.ground)),
    );
  }

  /** High ones the boomerang touches; fast ones it passes through, so they stay Oliver's. */
  hitByBoomerang(hit: Rect): Firefly[] {
    return this.all.filter(
      (fly) =>
        !fly.fetched &&
        caughtBy(fly.kind) === 'boomerang' &&
        rectsOverlap(hit, boomerangBox(fly.ground, FIREFLY_HEIGHT.high)),
    );
  }

  /** Rides on the boomerang (`at` is where the boomerang is drawn). */
  carry(fly: Firefly, at: Point): void {
    fly.fetched = true;
    fly.sprite.setPosition(Math.round(at.x), Math.round(at.y));
  }

  /** In the jar: gone from the room. */
  remove(fly: Firefly): void {
    fly.sprite.destroy();
    this.all.splice(this.all.indexOf(fly), 1);
  }

  /** Where each free one is drawn, as a small firefly-yellow light for dusk and dark rooms. */
  lights(): LightSource[] {
    return this.all
      .filter((fly) => !fly.hidden)
      .map((fly) => ({
        id: `firefly-${fly.spot.flag}`,
        kind: 'glow-small',
        x: fly.sprite.x,
        y: fly.sprite.y,
        glow: { color: GLOW_COLORS.firefly, alpha: GLOW_ALPHA },
      }));
  }

  private add(spot: FireflySpot, index: number): void {
    const hidden = spot.kind === 'rock';
    const sprite = this.scene.add.sprite(spot.x, spot.y, FIREFLY_SHEET).setDepth(this.depth);
    // Each starts its pulse at a different frame so they don't blink together.
    sprite.play({ key: animationKey(FIREFLY_SHEET, 'down'), startFrame: index % 4 });
    sprite.setVisible(!hidden);
    const fly: Firefly = {
      spot,
      kind: spot.kind,
      ground: { x: spot.x, y: spot.y },
      sprite,
      hidden,
      fetched: false,
      running: false,
      wander: { x: 0, y: 0 },
      wanderLeftMs: 0,
    };
    this.all.push(fly);
    this.place(fly);
  }

  /** Flees the leader within its area, or drifts about when he's far enough away. */
  private move(fly: Firefly, delta: number, leader: Point): void {
    const area = fly.spot.area;
    if (!area) return;
    const flee = fleeVelocity(fly.ground, leader, area, fly.running, FIREFLY_FAST);
    fly.running = flee !== undefined;
    let velocity = flee;
    if (!velocity) {
      fly.wanderLeftMs -= delta;
      if (fly.wanderLeftMs <= 0) {
        const { min, max } = FIREFLY_FAST.wanderMs;
        fly.wander = wanderDirection(Math.random);
        fly.wanderLeftMs = min + Math.random() * (max - min);
      }
      velocity = {
        x: fly.wander.x * FIREFLY_FAST.wanderSpeed,
        y: fly.wander.y * FIREFLY_FAST.wanderSpeed,
      };
    }
    const seconds = delta / 1000;
    fly.ground = clampToArea(
      { x: fly.ground.x + velocity.x * seconds, y: fly.ground.y + velocity.y * seconds },
      area,
    );
  }

  /** Draws it over its ground spot, bobbing, on whole pixels. */
  private place(fly: Firefly): void {
    const height = flyHeight(fly.kind, this.clockMs + fly.spot.x * 7, fly.risingMs);
    fly.sprite.setPosition(Math.round(fly.ground.x), Math.round(fly.ground.y) - height);
  }
}
