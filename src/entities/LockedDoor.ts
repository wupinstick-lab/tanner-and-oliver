import * as Phaser from 'phaser';
import { LOCK_LOOKS, type LockLookDef } from '../data/locks';
import { hasFlag, setFlag, type GameState } from '../core/GameState';
import type { Facing } from '../components/movement';
import { frontTarget } from '../systems/interaction';
import type { SwordShape } from '../systems/combat';
import type { LockSpot } from '../systems/rooms';
import type { Point } from '../systems/dash';
import { animationKey } from '../data/sprites';

/**
 * A building or wall gap with a locked door (Tiled `lock`): drawn closed until its flag is
 * set, then open (or gone, for a door with no open picture). The building is solid; its
 * doorway is too until the door is unlocked, after which the boys can walk in to the
 * room's `door` object inside it.
 */
export class LockedDoor {
  readonly solids: Phaser.GameObjects.Zone[] = [];
  private readonly look: LockLookDef;
  private readonly image: Phaser.GameObjects.Sprite;
  private readonly doorway: Phaser.GameObjects.Zone;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly spot: LockSpot,
    state: GameState,
  ) {
    this.look = LOCK_LOOKS[spot.look];
    const { x, y } = spot;
    const open = hasFlag(state, spot.flag);
    this.image = scene.add.sprite(x, y, this.look.closed).setOrigin(0.5, 1).setDepth(y);
    if (this.look.animated) this.image.play(animationKey(this.look.closed, 'down'));
    const { bodyWidth, bodyHeight, doorwayWidth } = this.look;
    const sideWidth = (bodyWidth - doorwayWidth) / 2;
    const top = y - bodyHeight / 2;
    if (sideWidth > 0) {
      this.addSolid(x - bodyWidth / 2 + sideWidth / 2, top, sideWidth, bodyHeight);
      this.addSolid(x + bodyWidth / 2 - sideWidth / 2, top, sideWidth, bodyHeight);
    }
    this.doorway = this.addSolid(x, top, doorwayWidth, bodyHeight);
    if (open) this.showOpen();
  }

  isOpen(state: GameState): boolean {
    return hasFlag(state, this.spot.flag);
  }

  /** True if the leader stands right in front of the shut doorway, facing it. */
  facedBy(feet: Point, facing: Facing, front: SwordShape, state: GameState): boolean {
    if (this.isOpen(state)) return false;
    const target = [{ x: this.spot.x, y: this.spot.y }];
    const size = { width: this.look.tryWidth, height: this.look.tryHeight };
    return frontTarget(feet.x, feet.y, facing, target, front, () => size) !== undefined;
  }

  get bubbleSpot(): { x: number; y: number; height: number } {
    return { x: this.spot.x, y: this.spot.y, height: this.look.bubbleHeight };
  }

  /** Opens it for good (sets its flag) and swings the doors open. */
  unlock(state: GameState): void {
    setFlag(state, this.spot.flag);
    this.showOpen();
  }

  private showOpen(): void {
    if (this.look.open && this.look.animated) this.playOpen(this.look.open);
    else if (this.look.open) this.image.setTexture(this.look.open);
    else this.image.setVisible(false);
    (this.doorway.body as Phaser.Physics.Arcade.StaticBody).enable = false;
  }

  /** Swaps to the open loop at the same point in it, so the glow carries on unbroken. */
  private playOpen(open: string): void {
    const { currentAnim, currentFrame } = this.image.anims;
    const at = currentAnim && currentFrame ? currentAnim.frames.indexOf(currentFrame) : 0;
    this.image.play({ key: animationKey(open, 'down'), startFrame: Math.max(at, 0) });
  }

  private addSolid(cx: number, cy: number, width: number, height: number): Phaser.GameObjects.Zone {
    const zone = this.scene.add.zone(cx, cy, width, height);
    this.scene.physics.add.existing(zone, true);
    this.solids.push(zone);
    return zone;
  }
}
