import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import {
  BLOCK_LOOKS,
  GATE_LOOKS,
  SWITCH_DOWN,
  SWITCH_UP,
  PUSH_DELAY_MS,
  PUSH_REACH,
  PUSH_SLIDE_MS,
  type BlockLook,
} from '../data/blocks';
import { events } from '../core/GameContext';
import type { FlagName } from '../data/flags';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import { allPressed, canSlideTo, isAgainst, pushedTo } from '../systems/blocks';
import { rectsOverlap, type Rect } from '../systems/combat';
import type { BodySize, Point } from '../systems/dash';
import type { GateSpot, Room } from '../systems/rooms';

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
}

interface Gate {
  flag: FlagName;
  rect: Rect;
  image: Phaser.GameObjects.TileSprite;
  blocker: Phaser.GameObjects.Zone;
}

export interface Pusher {
  feet: Point;
  body: BodySize;
  /** The straight direction he is pushing in. */
  direction: Facing;
}

/**
 * A room's blocks, floor switches and gates. Covering every switch of a flag sets the flag,
 * which opens its gates for good. Unsolved blocks go back when the room is loaded again.
 */
export class PushPuzzle {
  /** Everything the boys and slimes bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private blocks: Block[] = [];
  private gates: Gate[] = [];
  private switchImages: { flag: FlagName; image: Phaser.GameObjects.Image }[] = [];
  private leanMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly room: Room,
    state: GameState,
  ) {
    const { switches, blocks, gates } = room.objects;
    for (const { flag, hidden, x, y } of switches) {
      // A hidden switch only marks where a boulder stays; there's nothing to see.
      if (hidden) continue;
      const image = scene.add
        .image(x, y, hasFlag(state, flag) ? SWITCH_DOWN : SWITCH_UP)
        .setOrigin(0)
        .setDepth(SWITCH_DEPTH);
      this.switchImages.push({ flag, image });
    }
    // Solved puzzles start with their blocks already on the switches.
    const filled = new Set<object>();
    for (const spot of blocks) {
      const solved = spot.flag !== undefined && hasFlag(state, spot.flag);
      const home = solved
        ? switches.find((s) => s.flag === spot.flag && !filled.has(s))
        : undefined;
      if (home) filled.add(home);
      this.addBlock(home ?? spot, spot.look, home !== undefined);
    }
    for (const gate of gates) {
      if (!hasFlag(state, gate.flag)) this.addGate(gate);
    }
  }

  /**
   * Call every frame with the boy leaning on things, if any. `occupied` is whatever a block
   * mustn't slide into besides walls, blocks and gates. Returns true while he is pushing.
   */
  update(delta: number, pusher: Pusher | undefined, occupied: () => Rect[]): boolean {
    if (this.blocks.some((b) => b.sliding)) return pusher !== undefined;
    const block =
      pusher &&
      this.blocks.find(
        (b) =>
          !b.locked && isAgainst(pusher.feet, pusher.body, pusher.direction, b.rect, PUSH_REACH),
      );
    if (!pusher || !block) {
      this.leanMs = 0;
      return false;
    }
    this.leanMs += delta;
    if (this.leanMs >= PUSH_DELAY_MS) {
      const target = pushedTo(block.rect, pusher.direction, this.room.tileSize);
      const taken = [
        ...occupied(),
        ...this.blocks.filter((b) => b !== block).map((b) => b.rect),
        ...this.gates.map((g) => g.rect),
      ];
      if (canSlideTo(target, this.room, taken)) this.slide(block, target);
    }
    return true;
  }

  /**
   * Sets the flag of any puzzle that has just been solved. Returns whether one was, and
   * where its gates were (a puzzle may have no gate, like a boulder pushed out of the way).
   */
  solve(state: GameState): { solved: boolean; opened: Point[] } {
    const opened: Point[] = [];
    let solved = false;
    const still = this.blocks.filter((b) => !b.sliding).map((b) => b.rect);
    const { switches } = this.room.objects;
    for (const flag of new Set(switches.map((s) => s.flag))) {
      const mine = switches.filter((s) => s.flag === flag);
      if (hasFlag(state, flag) || !allPressed(mine, still)) continue;
      setFlag(state, flag);
      solved = true;
      for (const s of this.switchImages) if (s.flag === flag) s.image.setTexture(SWITCH_DOWN);
      for (const block of this.blocks) {
        if (mine.some((s) => s.x === block.rect.x && s.y === block.rect.y)) block.locked = true;
      }
      for (const gate of this.gates.filter((g) => g.flag === flag)) {
        const { x, y, width, height } = gate.rect;
        for (let dy = 0; dy < height; dy += this.room.tileSize) {
          opened.push({ x: x + width / 2, y: y + dy + this.room.tileSize / 2 });
        }
        gate.image.destroy();
        gate.blocker.destroy();
      }
      this.gates = this.gates.filter((g) => g.flag !== flag);
    }
    return { solved, opened };
  }

  /** True if a block or closed gate overlaps the area. */
  covers(area: Rect): boolean {
    return [...this.blocks, ...this.gates].some(({ rect }) => rectsOverlap(rect, area));
  }

  private addBlock({ x, y }: Point, look: BlockLook, locked: boolean): void {
    const { texture, tiles } = BLOCK_LOOKS[look];
    const size = this.room.tileSize * tiles;
    const rect = { x, y, width: size, height: size };
    const image = this.scene.add
      .image(x, y, texture)
      .setOrigin(0)
      .setDepth(y + size);
    const blocker = this.addBlocker(rect);
    this.blocks.push({ rect, image, blocker, sliding: false, locked });
  }

  private addGate({ flag, look, x, y, width, height }: GateSpot): void {
    const rect = { x, y, width, height };
    const image = this.scene.add
      .tileSprite(x, y, width, height, GATE_LOOKS[look])
      .setOrigin(0)
      .setDepth(y + height);
    this.gates.push({ flag, rect, image, blocker: this.addBlocker(rect) });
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
    events.emit('ability_used', { ability: 'push' });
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

  /** Moves the solid body (and Y-sort depth) along with the sliding picture. */
  private followImage({ image, blocker }: Block): void {
    blocker.setPosition(image.x + blocker.width / 2, image.y + blocker.height / 2);
    (blocker.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    image.setDepth(image.y + blocker.height);
  }
}
