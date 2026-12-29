import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import {
  BLOCK_FALL_DROP,
  BLOCK_FALL_MS,
  BLOCK_LOOKS,
  GATE_LOOKS,
  PEG_SINK_MS,
  SWITCH_DOWN,
  SWITCH_UP,
  TIMED_SWITCH_DOWN,
  TIMED_SWITCH_UP,
  TIMER_PIPS,
  PUSH_DELAY_MS,
  PUSH_REACH,
  PUSH_SLIDE_MS,
  type BlockLook,
  type GateLookDef,
} from '../data/blocks';
import { events } from '../core/GameContext';
import type { FlagName } from '../data/flags';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import {
  allPressed,
  canPull,
  canSlideTo,
  fallsInto,
  isAgainst,
  pullStep,
  pulledTo,
  pushedTo,
} from '../systems/blocks';
import { rectsOverlap, type Rect } from '../systems/combat';
import type { BodySize, Point } from '../systems/dash';
import type { GateSpot, Room } from '../systems/rooms';
import {
  isOpenForGood,
  isSteppedOn,
  mayShut,
  pipsLeft,
  startTimer,
  tickTimers,
  type Timers,
} from '../systems/switchTimers';

/** Switches lie flat on the ground, under everyone's feet. */
const SWITCH_DEPTH = -0.5;

interface Block {
  /** Where it is, or where it is sliding to. */
  rect: Rect;
  image: Phaser.GameObjects.Image;
  blocker: Phaser.GameObjects.Zone;
  sliding: boolean;
  /** Sitting on a solved switch: it stays there. */
  locked: boolean;
  /** Not part of a switch puzzle (no `flag`): pushed into a pit, it falls in. */
  loose: boolean;
}

interface Gate {
  flag: FlagName;
  staysOpenFlag?: FlagName;
  /** Opened for a while by a timed switch or orb. */
  open: boolean;
  rect: Rect;
  image: Phaser.GameObjects.TileSprite;
  blocker: Phaser.GameObjects.Zone;
  look: GateLookDef;
}

export interface Pusher {
  feet: Point;
  body: BodySize;
  /** The straight direction he is pushing in, or the way he faces while gripping. */
  direction: Facing;
  /**
   * Holding Interact: he grips the block he faces instead of pushing, and pulls it while
   * `heaving` (holding the opposite direction).
   */
  grip?: { heaving: boolean };
}

/** What he is doing with a block, for his animation. */
export type Lean = 'push' | 'grip' | 'pull';

export interface PuzzleStep {
  lean?: Lean;
  /** A pull has just started: he steps back this far along with the block. */
  stepBack?: Point;
  /** A block was pushed into a pit: where it vanishes, and in how long (ms). */
  fell?: { at: Point; inMs: number };
}

/** What the timed switches and orbs did this frame. */
export interface TimerStep {
  /** A timed switch was stepped on and its gates have just opened. */
  opened: boolean;
  /** Time ran out and a timed gate has just shut. */
  shut: boolean;
}

/** The tallest thing pips sit over: the orb on its pedestal (px). */
const ORB_HEIGHT = 32;

/**
 * A room's blocks, floor switches and gates. Covering every switch of a flag sets the flag,
 * which opens its gates for good. Unsolved blocks go back when the room is loaded again.
 * Timed switches (stepped on) and orbs (hit; see `entities/Orbs.ts`) open their gates for a
 * while instead, or for good once a gate's `stays_open_flag` is set. Pits stop blocks, but a
 * loose block (no `flag`) pushed right over one falls in and is gone until the room loads.
 */
export class PushPuzzle {
  /** Everything the boys and slimes bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private blocks: Block[] = [];
  private gates: Gate[] = [];
  private switchImages: { flag: FlagName; timed: boolean; image: Phaser.GameObjects.Image }[] = [];
  private timers: Timers = new Map();
  /** Timed flags whose time is up, waiting for their gateways to be clear to shut. */
  private closing = new Set<FlagName>();
  private pips: Phaser.GameObjects.Graphics;
  private leanMs = 0;
  private lean: Lean | undefined;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly room: Room,
    state: GameState,
  ) {
    const { switches, blocks, gates } = room.objects;
    for (const { flag, hidden, timerMs, x, y } of switches) {
      // A hidden switch only marks where a boulder stays; there's nothing to see.
      if (hidden) continue;
      const timed = timerMs !== undefined;
      const up = timed ? TIMED_SWITCH_UP : hasFlag(state, flag) ? SWITCH_DOWN : SWITCH_UP;
      const image = scene.add.image(x, y, up).setOrigin(0).setDepth(SWITCH_DEPTH);
      this.switchImages.push({ flag, timed, image });
    }
    // Solved puzzles start with their blocks already on the switches.
    const filled = new Set<object>();
    for (const spot of blocks) {
      const solved = spot.flag !== undefined && hasFlag(state, spot.flag);
      const home = solved
        ? switches.find((s) => s.flag === spot.flag && !filled.has(s))
        : undefined;
      if (home) filled.add(home);
      this.addBlock(home ?? spot, spot.look, home !== undefined, spot.flag === undefined);
    }
    for (const gate of gates) {
      if (!isOpenForGood(gate, (flag) => hasFlag(state, flag))) this.addGate(gate);
      else this.addFlatPegs(gate);
    }
    this.pips = scene.add.graphics().setDepth(TIMER_PIPS.depth);
  }

  /** True if he is right up against a movable block on the side he faces. */
  canGrip(pusher: Pusher): boolean {
    return this.blockAgainst(pusher) !== undefined;
  }

  /**
   * Call every frame with the boy leaning on things, if any. `occupied` is whatever a block
   * (or, pulling, the boy stepping back) mustn't move into besides walls, blocks and gates.
   */
  update(delta: number, pusher: Pusher | undefined, occupied: () => Rect[]): PuzzleStep {
    if (this.blocks.some((b) => b.sliding)) return { lean: pusher ? this.lean : undefined };
    const block = pusher && this.blockAgainst(pusher);
    if (!pusher || !block) {
      this.leanMs = 0;
      this.lean = undefined;
      return {};
    }
    if (pusher.grip && !pusher.grip.heaving) {
      this.leanMs = 0;
      this.lean = 'grip';
      return { lean: this.lean };
    }
    this.lean = pusher.grip ? 'pull' : 'push';
    this.leanMs += delta;
    if (this.leanMs < PUSH_DELAY_MS) return { lean: this.lean };
    const { gaps } = this.room.objects;
    const inWay = [
      ...occupied(),
      ...this.blocks.filter((b) => b !== block).map((b) => b.rect),
      ...this.closedGates().map((g) => g.rect),
    ];
    const taken = [...inWay, ...gaps];
    const { feet, body, direction } = pusher;
    const size = this.room.tileSize;
    if (pusher.grip) {
      if (!canPull(block.rect, feet, body, direction, this.room, taken)) return { lean: this.lean };
      this.slide(block, pulledTo(block.rect, direction, size));
      return { lean: this.lean, stepBack: pullStep(direction, size) };
    }
    const target = pushedTo(block.rect, direction, size);
    if (block.loose && fallsInto(target, gaps, size) && canSlideTo(target, this.room, inWay)) {
      this.fall(block, target);
      events.emit('ability_used', { ability: 'push' });
      const at = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
      return { lean: this.lean, fell: { at, inMs: PUSH_SLIDE_MS + BLOCK_FALL_MS } };
    }
    if (canSlideTo(target, this.room, taken)) {
      this.slide(block, target);
      events.emit('ability_used', { ability: 'push' });
    }
    return { lean: this.lean };
  }

  /**
   * Sets the flag of any puzzle that has just been solved. Returns whether one was, and
   * where its gates were (a puzzle may have no gate, like a boulder pushed out of the way).
   * `weights` are other things resting on the floor that press switches (mine carts).
   */
  solve(state: GameState, weights: readonly Rect[] = []): { solved: boolean; opened: Point[] } {
    const opened: Point[] = [];
    let solved = false;
    const still = [...this.blocks.filter((b) => !b.sliding).map((b) => b.rect), ...weights];
    // Blocks only press untimed switches.
    const switches = this.room.objects.switches.filter((s) => s.timerMs === undefined);
    for (const flag of new Set(switches.map((s) => s.flag))) {
      const mine = switches.filter((s) => s.flag === flag);
      if (hasFlag(state, flag) || !allPressed(mine, still)) continue;
      solved = true;
      for (const s of this.switchImages) if (s.flag === flag) s.image.setTexture(SWITCH_DOWN);
      for (const block of this.blocks) {
        if (mine.some((s) => s.x === block.rect.x && s.y === block.rect.y)) block.locked = true;
      }
      opened.push(...this.openForGood(flag, state));
    }
    return { solved, opened };
  }

  /** Sets the flag and opens its gates for good; returns where they were. */
  openForGood(flag: FlagName, state: GameState): Point[] {
    setFlag(state, flag);
    this.timers.delete(flag);
    this.closing.delete(flag);
    return this.removeGates((g) => g.flag === flag);
  }

  /** Opens the flag's gates for `ms` (again from the top if they're open already). */
  openFor(flag: FlagName, ms: number): void {
    startTimer(this.timers, flag, ms);
    this.closing.delete(flag);
    for (const gate of this.gates) if (gate.flag === flag) this.setOpen(gate, true);
  }

  /** True while the flag is set for good or its timer runs. */
  isOn(flag: FlagName, state: GameState): boolean {
    return hasFlag(state, flag) || this.timers.has(flag) || this.closing.has(flag);
  }

  /**
   * Call every frame: timed switches under the boys' feet (re)start their timers, timers
   * count down, and gates whose time is up shut once nobody stands in them. A timed gate
   * whose `stays_open_flag` is set is gone for good, even if it had shut meanwhile.
   */
  tickTimers(
    delta: number,
    feet: readonly Point[],
    bodies: readonly Rect[],
    state: GameState,
  ): TimerStep {
    let opened = false;
    let shut = false;
    for (const s of this.room.objects.switches) {
      if (s.timerMs === undefined || !isSteppedOn(s, this.room.tileSize, feet)) continue;
      if (!this.isOn(s.flag, state)) opened = true;
      this.openFor(s.flag, s.timerMs);
    }
    for (const flag of tickTimers(this.timers, delta)) this.closing.add(flag);
    const has = (flag: FlagName) => hasFlag(state, flag);
    // Shut or open: the timer may run out while he's behind the gate with the chest.
    this.removeGates((g) => isOpenForGood(g, has));
    for (const flag of this.closing) {
      const mine = this.gates.filter((g) => g.flag === flag);
      if (!mine.every((g) => mayShut(g.rect, bodies))) continue;
      for (const gate of mine) this.setOpen(gate, false);
      this.closing.delete(flag);
      shut ||= mine.length > 0;
    }
    for (const s of this.switchImages) {
      if (s.timed)
        s.image.setTexture(this.isOn(s.flag, state) ? TIMED_SWITCH_DOWN : TIMED_SWITCH_UP);
    }
    this.drawPips();
    return { opened, shut };
  }

  /** True if a block or closed gate overlaps the area. */
  covers(area: Rect): boolean {
    return [...this.blocks, ...this.closedGates()].some(({ rect }) => rectsOverlap(rect, area));
  }

  private closedGates(): Gate[] {
    return this.gates.filter((g) => !g.open);
  }

  private setOpen(gate: Gate, open: boolean): void {
    gate.open = open;
    if (gate.look.pegs) this.swingPegs(gate.image, gate.look, !open);
    else gate.image.setVisible(!open);
    (gate.blocker.body as Phaser.Physics.Arcade.StaticBody).enable = !open;
  }

  /**
   * Sinks pegs flat into the floor or raises them, half sunk for a moment on the way. Flat
   * pegs are drawn under everyone, so the boys walk over them.
   */
  private swingPegs(image: Phaser.GameObjects.TileSprite, look: GateLookDef, up: boolean): void {
    const { pegs } = look;
    if (!pegs) return;
    const raisedDepth = image.y + image.height;
    image.setTexture(pegs.mid).setDepth(raisedDepth);
    this.scene.time.delayedCall(look.sinkMs ?? PEG_SINK_MS, () => {
      if (!image.active) return;
      if (up) image.setTexture(look.texture).setDepth(raisedDepth);
      else image.setTexture(pegs.down).setDepth(SWITCH_DEPTH);
    });
  }

  /** A pegs gate already open for good is still there, flat in the floor. */
  private addFlatPegs({ look, x, y, width, height }: GateSpot): void {
    const def: GateLookDef = GATE_LOOKS[look];
    if (!def.pegs) return;
    this.gateImage({ x, y, width, height }, def, def.pegs.down).setDepth(SWITCH_DEPTH);
  }

  /** A gate's picture: repeated over its rectangle, or one picture set round it. */
  private gateImage(rect: Rect, { picture }: GateLookDef, texture: string) {
    const { x, y, width, height } = picture
      ? { ...picture, x: rect.x + picture.x, y: rect.y + picture.y }
      : rect;
    return this.scene.add.tileSprite(x, y, width, height, texture).setOrigin(0);
  }

  /** Takes gates away for good; returns the middle of each of their tiles (for a puff). */
  private removeGates(which: (gate: Gate) => boolean): Point[] {
    const points: Point[] = [];
    const size = this.room.tileSize;
    for (const gate of this.gates.filter(which)) {
      const { x, y, width, height } = gate.rect;
      for (let dy = 0; dy < height; dy += size) {
        points.push({ x: x + width / 2, y: y + dy + size / 2 });
      }
      // Pegs sink and stay in the floor; other gates are gone.
      if (gate.look.pegs) this.swingPegs(gate.image, gate.look, false);
      else gate.image.destroy();
      gate.blocker.destroy();
    }
    this.gates = this.gates.filter((g) => !which(g));
    return points;
  }

  /** A row of pips over each running timed switch and orb, one going out at a time. */
  private drawPips(): void {
    const { count, size, gap, above, fill, outline } = TIMER_PIPS;
    const g = this.pips.clear();
    const tile = this.room.tileSize;
    const { switches, orbs } = this.room.objects;
    const anchors = [
      ...switches
        .filter((s) => s.timerMs)
        .map((s) => ({ flag: s.flag, x: s.x + tile / 2, y: s.y })),
      ...orbs.filter((o) => o.timerMs).map((o) => ({ flag: o.flag, x: o.x, y: o.y - ORB_HEIGHT })),
    ];
    const row = count * size + (count - 1) * gap;
    for (const { flag, x, y } of anchors) {
      const timer = this.timers.get(flag);
      if (!timer) continue;
      const lit = pipsLeft(timer, count);
      const left = Math.round(x - row / 2);
      const top = y - above - size;
      for (let i = 0; i < lit; i++) {
        const px = left + i * (size + gap);
        g.fillStyle(outline).fillRect(px - 1, top - 1, size + 2, size + 2);
        g.fillStyle(fill).fillRect(px, top, size, size);
      }
    }
  }

  private blockAgainst({ feet, body, direction }: Pusher): Block | undefined {
    return this.blocks.find(
      (b) => !b.locked && isAgainst(feet, body, direction, b.rect, PUSH_REACH),
    );
  }

  private addBlock({ x, y }: Point, look: BlockLook, locked: boolean, loose: boolean): void {
    const { texture, tiles } = BLOCK_LOOKS[look];
    const size = this.room.tileSize * tiles;
    const rect = { x, y, width: size, height: size };
    const image = this.scene.add
      .image(x, y, texture)
      .setOrigin(0)
      .setDepth(y + size);
    const blocker = this.addBlocker(rect);
    this.blocks.push({ rect, image, blocker, sliding: false, locked, loose });
  }

  private addGate({ flag, look, staysOpenFlag, x, y, width, height }: GateSpot): void {
    const rect = { x, y, width, height };
    const def: GateLookDef = GATE_LOOKS[look];
    const image = this.gateImage(rect, def, def.texture).setDepth(y + height);
    const blocker = this.addBlocker(rect);
    this.gates.push({ flag, staysOpenFlag, open: false, rect, image, blocker, look: def });
  }

  private addBlocker({ x, y, width, height }: Rect): Phaser.GameObjects.Zone {
    const zone = this.scene.add.zone(x + width / 2, y + height / 2, width, height);
    this.scene.physics.add.existing(zone, true);
    this.solids.push(zone);
    return zone;
  }

  private slide(block: Block, target: Rect): void {
    this.leanMs = 0;
    block.sliding = true;
    block.rect = target;
    this.scene.tweens.add({
      targets: block.image,
      x: target.x,
      y: target.y,
      duration: PUSH_SLIDE_MS,
      onUpdate: () => this.followImage(block),
      onComplete: () => {
        this.followImage(block);
        block.sliding = false;
      },
    });
  }

  /**
   * Slides a block out over a pit, then it shrinks and drops out of sight. It stops being
   * solid (and in the way of anything) as soon as it starts to go.
   */
  private fall(block: Block, target: Rect): void {
    this.leanMs = 0;
    this.blocks = this.blocks.filter((b) => b !== block);
    (block.blocker.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    const { image } = block;
    // Shrink about its middle, under everyone standing at the pit's edge.
    image.setOrigin(0.5).setPosition(image.x + target.width / 2, image.y + target.height / 2);
    image.setDepth(target.y);
    this.scene.tweens.chain({
      targets: image,
      tweens: [
        {
          x: target.x + target.width / 2,
          y: target.y + target.height / 2,
          duration: PUSH_SLIDE_MS,
        },
        {
          scale: 0,
          alpha: 0,
          y: target.y + target.height / 2 + BLOCK_FALL_DROP,
          duration: BLOCK_FALL_MS,
          ease: 'Quad.easeIn',
        },
      ],
      onComplete: () => image.destroy(),
    });
  }

  /** Moves the solid body (and Y-sort depth) along with the sliding picture. */
  private followImage({ image, blocker }: Block): void {
    blocker.setPosition(image.x + blocker.width / 2, image.y + blocker.height / 2);
    (blocker.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    image.setDepth(image.y + blocker.height);
  }
}
