import * as Phaser from 'phaser';
import type { Facing } from '../components/movement';
import { GATE_LOOKS } from '../data/blocks';
import { SHADOW_ALPHA } from '../data/constants';
import { GLOW_ALPHA, GLOW_COLORS } from '../data/lighting';
import {
  TORCH_BODY_HEIGHT,
  TORCH_BODY_WIDTH,
  TORCH_FLAME_HEIGHT,
  TORCH_GROUND_Y,
  TORCH_LIT,
  TORCH_REACH_HEIGHT,
  TORCH_REACH_WIDTH,
  TORCH_UNLIT,
} from '../data/torches';
import { animationKey } from '../data/sprites';
import type { GameState } from '../core/GameState';
import type { FlagName } from '../data/flags';
import { boxAtFeet, rectsOverlap, type Rect, type SwordShape } from '../systems/combat';
import type { Point } from '../systems/dash';
import { frontTarget } from '../systems/interaction';
import type { RelightTorchSpot, Room, TorchGateSpot } from '../systems/rooms';
import { allTorchesLit, canLightTorches, isTorchLit, lightTorch } from '../systems/torches';
import type { LightSource } from './Darkness';

/** Height of the torch picture (px), for placing it on its ground point. */
const TORCH_FRAME_HEIGHT = 32;

export interface Torch {
  spot: RelightTorchSpot;
  /** Its world flag; a torch without one can be blown out and lit again, and isn't saved. */
  flag?: FlagName;
  lit: boolean;
  sprite: Phaser.GameObjects.Sprite;
}

interface TorchGate {
  spot: TorchGateSpot;
  image: Phaser.GameObjects.TileSprite;
  blocker: Phaser.GameObjects.Zone;
}

/**
 * A room's torches and the gates they open. The lantern lights a torch for good (its world
 * flag); a gate is gone once every torch it lists is lit. Relightable torches start lit, can be
 * blown out, and open nothing.
 */
export class TorchPuzzle {
  /** Everything the boys and slimes bump into. */
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private torches: Torch[] = [];
  private gates: TorchGate[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    room: Room,
    state: GameState,
  ) {
    for (const spot of room.objects.torches)
      this.addTorch(spot, isTorchLit(state, spot.flag), spot.flag);
    for (const spot of room.objects.relightTorches) this.addTorch(spot, true);
    for (const spot of room.objects.torchGates) {
      if (!allTorchesLit(state, spot.torches)) this.addGate(spot);
    }
  }

  /** The unlit torch the boy is facing up close, if the team has the lantern to light it. */
  lightableInFront(
    feet: Point,
    facing: Facing,
    front: SwordShape,
    state: GameState,
  ): Torch | undefined {
    if (!canLightTorches(state)) return undefined;
    const unlit = this.torches
      .filter((t) => !t.lit)
      .map((torch) => ({ x: torch.spot.x, y: torch.spot.y, torch }));
    const size = { width: TORCH_REACH_WIDTH, height: TORCH_REACH_HEIGHT };
    return frontTarget(feet.x, feet.y, facing, unlit, front, () => size)?.torch;
  }

  /**
   * Lights a torch and opens any gate that now has all its torches. Returns where the
   * opened gates were (for sparkles), or undefined if nothing happened.
   */
  light(torch: Torch, state: GameState): Point[] | undefined {
    if (torch.lit || !canLightTorches(state)) return undefined;
    if (torch.flag) lightTorch(state, torch.flag);
    torch.lit = true;
    torch.sprite.play(animationKey(TORCH_LIT, 'down'));
    const opened: Point[] = [];
    for (const gate of this.gates.filter((g) => allTorchesLit(state, g.spot.torches))) {
      const { x, y, width, height } = gate.spot;
      opened.push({ x: x + width / 2, y: y + height / 2 });
      gate.image.destroy();
      gate.blocker.destroy();
    }
    this.gates = this.gates.filter((g) => !allTorchesLit(state, g.spot.torches));
    return opened;
  }

  /** Blows out the relightable torches with these names. Returns the ones that were burning. */
  blowOut(names: readonly string[]): Torch[] {
    const out = this.torches.filter((t) => !t.flag && t.lit && names.includes(t.spot.name));
    for (const torch of out) {
      torch.lit = false;
      torch.sprite.stop().setTexture(TORCH_UNLIT);
    }
    return out;
  }

  /** True while every relightable torch burns (so the Gloom stays away). */
  get allRelit(): boolean {
    return this.torches.every((t) => t.flag !== undefined || t.lit);
  }

  /** Where a torch's flame is: sparkles and light come from here. */
  flameOf(torch: Torch): Point {
    return { x: torch.spot.x, y: torch.spot.y - TORCH_FLAME_HEIGHT };
  }

  /** The light of every lit torch, with a warm glow. */
  lights(): LightSource[] {
    return this.torches
      .filter((t) => t.lit)
      .map((torch) => ({
        id: `torch-${torch.spot.name}`,
        kind: 'torch',
        ...this.flameOf(torch),
        glow: { color: GLOW_COLORS.torch, alpha: GLOW_ALPHA },
      }));
  }

  /** True if a torch or a closed gate overlaps the area. */
  covers(area: Rect): boolean {
    const torches = this.torches.map(({ spot }) => this.bodyOf(spot));
    return [...torches, ...this.gates.map((g) => g.spot)].some((r) => rectsOverlap(r, area));
  }

  private bodyOf({ x, y }: Point): Rect {
    return boxAtFeet(x, y, TORCH_BODY_WIDTH, TORCH_BODY_HEIGHT);
  }

  private addTorch(spot: RelightTorchSpot, lit: boolean, flag?: FlagName): void {
    const { x, y } = spot;
    this.scene.add
      .image(x, y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(y - 0.5);
    const sprite = this.scene.add
      .sprite(x, y, TORCH_UNLIT)
      .setOrigin(0.5, TORCH_GROUND_Y / TORCH_FRAME_HEIGHT)
      .setDepth(y);
    if (lit) sprite.play(animationKey(TORCH_LIT, 'down'));
    this.torches.push({ spot, flag, lit, sprite });
    this.addBlocker(this.bodyOf(spot));
  }

  private addGate(spot: TorchGateSpot): void {
    const { x, y, width, height, look } = spot;
    const image = this.scene.add
      .tileSprite(x, y, width, height, GATE_LOOKS[look].texture)
      .setOrigin(0)
      .setDepth(y + height);
    this.gates.push({ spot, image, blocker: this.addBlocker(spot) });
  }

  private addBlocker({ x, y, width, height }: Rect): Phaser.GameObjects.Zone {
    const zone = this.scene.add.zone(x + width / 2, y + height / 2, width, height);
    this.scene.physics.add.existing(zone, true);
    this.solids.push(zone);
    return zone;
  }
}
