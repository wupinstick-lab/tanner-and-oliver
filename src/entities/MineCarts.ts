import * as Phaser from 'phaser';
import { PUSH_DELAY_MS, PUSH_REACH, TIMER_PIPS } from '../data/blocks';
import {
  CART_LIFT,
  CART_SIZE,
  CART_SPEED,
  CART_TEXTURES,
  LEVER_BODY_HEIGHT,
  LEVER_BODY_WIDTH,
  LEVER_HEIGHT,
  LEVER_HIT_HEIGHT,
  LEVER_HIT_WIDTH,
  LEVER_SWING_MS,
  LEVER_TEXTURES,
  POINTS_BLADE,
  POINTS_BLADE_COLOR,
  RAIL_BUMPERS,
  RAIL_PIECES,
} from '../data/carts';
import { isAgainst } from '../systems/blocks';
import { boxAtFeet, rectsOverlap, type Rect } from '../systems/combat';
import type { Point } from '../systems/dash';
import {
  flipped,
  locate,
  pathLength,
  pointAt,
  positionOf,
  pushMove,
  rollOn,
  setBranch,
  type Move,
  type Network,
  type RailPos,
} from '../systems/rails';
import {
  bumperSpots,
  railTiles,
  runsAcross,
  type BumperSpot,
  type RailPiece,
} from '../systems/railTiles';
import { isWalkable, type LeverSpot, type Room } from '../systems/rooms';
import { pipsLeft, type Timer } from '../systems/switchTimers';
import type { Pusher } from './PushPuzzle';

/** One tile of rolling: from one rail node to the next. */
interface Leg {
  from: Point;
  to: Point;
  ms: number;
  move: Move;
}

export interface Cart {
  pos: RailPos;
  image: Phaser.GameObjects.Image;
  blocker: Phaser.GameObjects.Zone;
  leg?: Leg;
  /** Enemies already run over on this roll (each is hit once). */
  hit: Set<object>;
}

interface Lever {
  spot: LeverSpot;
  image: Phaser.GameObjects.Image;
}

/** What the carts did this frame. */
export interface CartStep {
  /** Tanner is leaning on a cart. */
  pushing: boolean;
  /** Carts that have just come to a stop (each on a rail node). */
  stopped: Cart[];
}

const LEG_MS = (CART_SIZE / CART_SPEED) * 1000;

/**
 * A room's mine carts, rails, points and levers (docs/plans/dungeon-2.md 2.4). Only Tanner
 * pushes a cart; one push sends it rolling a tile at a time along the rails until a rail
 * ends, the points are against it or something solid is in the way. Levers throw the points;
 * a timed lever throws them back once its time runs out. Everything is back in its place when
 * the room loads (a switch a cart pressed keeps its flag).
 */
export class MineCarts {
  /** Everything the boys and enemies bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private readonly net: Network;
  private readonly carts: Cart[] = [];
  private readonly levers: Lever[] = [];
  /** The tiles bumpers stand on. */
  private readonly bumpers: Rect[] = [];
  private readonly settings = new Map<string, string>();
  private readonly timers = new Map<string, Timer>();
  /** Which rail picture lies on each tile ("x,y" of its middle), for the carts' views. */
  private readonly pieces = new Map<string, RailPiece>();
  private readonly railArt: Phaser.GameObjects.Graphics;
  private readonly pips: Phaser.GameObjects.Graphics;
  private leanMs = 0;

  /** `railDepth`: on the floor, under the carts and the boys. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly room: Room,
    railDepth: number,
  ) {
    const { rails, railPoints, carts, levers } = room.objects;
    this.net = { rails, points: railPoints };
    this.layRails(railDepth);
    this.railArt = scene.add.graphics().setDepth(railDepth);
    this.drawRails();
    for (const at of carts) this.addCart(at);
    for (const spot of levers) this.addLever(spot);
    this.pips = scene.add.graphics().setDepth(TIMER_PIPS.depth);
  }

  /** The carts standing still, each filling its tile (they press switches like blocks). */
  get resting(): Rect[] {
    return this.carts.filter((c) => !c.leg).map((c) => this.boxOf(this.pointOf(c)));
  }

  /** The carts on the move, with the tile each fills right now. */
  get rolling(): { cart: Cart; box: Rect }[] {
    return this.carts.filter((c) => c.leg).map((cart) => ({ cart, box: this.boxOf(cart.image) }));
  }

  /** True if a cart, a lever or a bumper overlaps the area. */
  covers(area: Rect): boolean {
    return (
      this.carts.some((c) => rectsOverlap(this.boxOf(c.image), area)) ||
      this.levers.some(({ spot }) => rectsOverlap(this.leverBody(spot), area)) ||
      this.bumpers.some((b) => rectsOverlap(b, area))
    );
  }

  /** Where a cart stands (its tile's middle). */
  pointOf(cart: Cart): Point {
    return positionOf(this.net, cart.pos);
  }

  /**
   * Call every frame with Tanner if he is pushing. `isFree` says whether a cart may roll
   * into a tile (walls, blocks, gates and the like; other carts and levers are checked here).
   */
  update(delta: number, pusher: Pusher | undefined, isFree: (box: Rect) => boolean): CartStep {
    const stopped: Cart[] = [];
    for (const cart of this.carts) {
      if (cart.leg && this.roll(cart, cart.leg, delta, isFree)) stopped.push(cart);
    }
    const cart = pusher && this.cartAgainst(pusher);
    if (!pusher || !cart) {
      this.leanMs = 0;
      return { pushing: false, stopped };
    }
    this.leanMs += delta;
    if (this.leanMs >= PUSH_DELAY_MS) {
      this.leanMs = 0;
      const move = pushMove(this.net, this.settings, cart.pos, pusher.direction, CART_SIZE);
      if (move && this.mayEnter(cart, move, isFree)) {
        cart.hit.clear();
        this.startLeg(cart, move);
      }
    }
    return { pushing: true, stopped };
  }

  /** The levers a blow (a sword's blade, the boomerang) lands on. */
  hitBy(blow: Rect): LeverSpot[] {
    return this.levers
      .filter(({ spot }) =>
        rectsOverlap(blow, boxAtFeet(spot.x, spot.y, LEVER_HIT_WIDTH, LEVER_HIT_HEIGHT)),
      )
      .map(({ spot }) => spot);
  }

  /** Throws the lever's points over to their next branch (for a while, if it's timed). */
  flip(spot: LeverSpot): void {
    const points = this.net.points.find((p) => p.name === spot.points);
    if (!points) return;
    this.settings.set(points.name, flipped(points, this.settings));
    if (spot.timerMs !== undefined) {
      this.timers.set(points.name, { totalMs: spot.timerMs, leftMs: spot.timerMs });
    }
    this.showPoints();
  }

  /** Timed levers count down and throw their points back when time is up. */
  tickLevers(delta: number): void {
    for (const [name, timer] of this.timers) {
      timer.leftMs -= delta;
      if (timer.leftMs > 0) continue;
      this.timers.delete(name);
      this.settings.delete(name);
      this.showPoints();
    }
    this.drawPips();
  }

  private addCart(at: Point): void {
    const pos = locate(this.net, at, CART_SIZE);
    if (!pos) return;
    const box = this.boxOf(at);
    const across = runsAcross(this.pieces.get(`${at.x},${at.y}`));
    const image = this.scene.add
      .image(at.x, at.y, across ? CART_TEXTURES.sideOn : CART_TEXTURES.endOn)
      .setOrigin(0.5, 0.5 + CART_LIFT / CART_SIZE)
      .setDepth(box.y + box.height);
    const blocker = this.scene.add.zone(at.x, at.y, CART_SIZE, CART_SIZE);
    this.scene.physics.add.existing(blocker, true);
    this.solids.push(blocker);
    this.carts.push({ pos, image, blocker, hit: new Set() });
  }

  private addLever(spot: LeverSpot): void {
    const image = this.scene.add
      .image(spot.x, spot.y, LEVER_TEXTURES.home)
      .setOrigin(0.5, 1)
      .setDepth(spot.y);
    const body = this.leverBody(spot);
    const zone = this.scene.add.zone(
      body.x + body.width / 2,
      body.y + body.height / 2,
      body.width,
      body.height,
    );
    this.scene.physics.add.existing(zone, true);
    this.solids.push(zone);
    this.levers.push({ spot, image });
  }

  private leverBody(spot: LeverSpot): Rect {
    return boxAtFeet(spot.x, spot.y, LEVER_BODY_WIDTH, LEVER_BODY_HEIGHT);
  }

  private boxOf(at: Point): Rect {
    return {
      x: at.x - CART_SIZE / 2,
      y: at.y - CART_SIZE / 2,
      width: CART_SIZE,
      height: CART_SIZE,
    };
  }

  private cartAgainst({ feet, body, direction }: Pusher): Cart | undefined {
    return this.carts.find(
      (c) => !c.leg && isAgainst(feet, body, direction, this.boxOf(this.pointOf(c)), PUSH_REACH),
    );
  }

  /** A cart may roll into a tile no other cart or lever is in, that `isFree` allows. */
  private mayEnter(cart: Cart, move: Move, isFree: (box: Rect) => boolean): boolean {
    const box = this.boxOf(positionOf(this.net, move.pos));
    const others = this.carts.filter((c) => c !== cart);
    if (others.some((c) => rectsOverlap(this.boxOf(c.image), box))) return false;
    if (others.some((c) => c.leg && rectsOverlap(this.boxOf(c.leg.to), box))) return false;
    if (this.levers.some(({ spot }) => rectsOverlap(this.leverBody(spot), box))) return false;
    return isFree(box);
  }

  private startLeg(cart: Cart, move: Move): Leg {
    const leg = { from: this.pointOf(cart), to: positionOf(this.net, move.pos), ms: 0, move };
    cart.leg = leg;
    // It turns to show its side or its end as it sets off along this tile of rail.
    cart.image.setTexture(leg.from.y === leg.to.y ? CART_TEXTURES.sideOn : CART_TEXTURES.endOn);
    return leg;
  }

  /** Moves a rolling cart along; true on the frame it stops. */
  private roll(cart: Cart, leg: Leg, delta: number, isFree: (box: Rect) => boolean): boolean {
    leg.ms += delta;
    const t = Math.min(1, leg.ms / LEG_MS);
    this.place(cart, {
      x: leg.from.x + (leg.to.x - leg.from.x) * t,
      y: leg.from.y + (leg.to.y - leg.from.y) * t,
    });
    if (t < 1) return false;
    cart.pos = leg.move.pos;
    cart.leg = undefined;
    const next = rollOn(this.net, this.settings, cart.pos, leg.move.dir, CART_SIZE);
    if (next && this.mayEnter(cart, next, isFree)) {
      // Carry the time left over into the next tile, so the roll keeps an even speed.
      return this.roll(cart, this.startLeg(cart, next), leg.ms - LEG_MS, isFree);
    }
    return true;
  }

  private place(cart: Cart, at: Point): void {
    const x = Math.round(at.x);
    const y = Math.round(at.y);
    cart.image.setPosition(x, y).setDepth(y + CART_SIZE / 2);
    cart.blocker.setPosition(x, y);
    (cart.blocker.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
  }

  /**
   * A rail picture on every tile the rails cross (those the map's tiles don't already show),
   * each picked from the sides its rails leave by.
   */
  private layRails(depth: number): void {
    const drawn = this.room.objects.rails.filter((rail) => rail.drawn);
    const tiles = railTiles({ rails: drawn, points: this.net.points }, CART_SIZE);
    for (const { x, y, piece } of tiles) {
      this.pieces.set(`${x},${y}`, piece);
      this.scene.add.image(x, y, RAIL_PIECES[piece]).setDepth(depth);
    }
    const open = (p: Point): boolean => isWalkable(this.room, p.x, p.y);
    for (const spot of bumperSpots(tiles, CART_SIZE, open)) this.addBumper(spot);
  }

  /** A bumper on the tile past a run's end: drawn standing up, solid on that tile. */
  private addBumper({ way, x, y, area }: BumperSpot): void {
    const look = RAIL_BUMPERS[way];
    const image = this.scene.add
      .image(x + look.dx, y + look.dy, look.texture)
      .setOrigin(look.originX, look.originY);
    image.setDepth(image.getBounds().bottom);
    const zone = this.scene.add.zone(
      area.x + area.width / 2,
      area.y + area.height / 2,
      area.width,
      area.height,
    );
    this.scene.physics.add.existing(zone, true);
    this.solids.push(zone);
    this.bumpers.push(area);
  }

  /** A bright blade at each set of points, along the branch it's set to. */
  private drawRails(): void {
    const g = this.railArt.clear();
    for (const points of this.net.points) {
      const branch = this.net.rails.find((r) => r.name === setBranch(points, this.settings));
      if (!branch) continue;
      const first = branch.path[0];
      const fromStart = first?.x === points.x && first.y === points.y;
      const length = pathLength(branch.path);
      for (let d = 0; d <= POINTS_BLADE; d++) {
        const p = pointAt(branch.path, fromStart ? d : length - d);
        g.fillStyle(POINTS_BLADE_COLOR).fillRect(p.x - 1, p.y - 1, 2, 2);
      }
    }
  }

  /** Redraws the points' blades and swings each lever whose handle has to change over. */
  private showPoints(): void {
    this.drawRails();
    for (const { spot, image } of this.levers) {
      const home = !this.settings.has(spot.points);
      const target = home ? LEVER_TEXTURES.home : LEVER_TEXTURES.flipped;
      if (image.texture.key === target) continue;
      // Upright for a moment on the way over, so the flip reads as a swing.
      image.setTexture(LEVER_TEXTURES.mid);
      this.scene.time.delayedCall(LEVER_SWING_MS, () => {
        if (image.active) image.setTexture(target);
      });
    }
  }

  /** A row of pips over each timed lever whose points are thrown, one going out at a time. */
  private drawPips(): void {
    const { count, size, gap, above, fill, outline } = TIMER_PIPS;
    const g = this.pips.clear();
    const row = count * size + (count - 1) * gap;
    for (const { spot } of this.levers) {
      // Only over the timed lever, though an untimed one may share its points.
      const timer = spot.timerMs === undefined ? undefined : this.timers.get(spot.points);
      if (!timer) continue;
      const lit = pipsLeft(timer, count);
      const left = Math.round(spot.x - row / 2);
      const top = spot.y - LEVER_HEIGHT - above - size;
      for (let i = 0; i < lit; i++) {
        const px = left + i * (size + gap);
        g.fillStyle(outline).fillRect(px - 1, top - 1, size + 2, size + 2);
        g.fillStyle(fill).fillRect(px, top, size, size);
      }
    }
  }
}
