import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
import { BOOMERANG_DEPTH } from '../data/boomerang';
import { DROPS, type DropKind } from '../data/loot';
import type { Rect } from '../systems/combat';
import { dropExpired, dropVisible } from '../systems/loot';

/**
 * A heart or coin left by a beaten enemy. It lies still, blinks near the end of its time
 * and then vanishes; the timing rules are in src/systems/loot.ts.
 */
export class Drop {
  private readonly image: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private ageMs = 0;

  constructor(
    scene: Phaser.Scene,
    readonly kind: DropKind,
    private x_: number,
    private y_: number,
  ) {
    const { x, y } = this;
    const def = DROPS[kind];
    const groundY = y + def.groundY;
    this.shadow = scene.add
      .image(x, groundY, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(groundY - 0.5);
    this.image = scene.add.image(x, y, def.icon).setDepth(groundY);
  }

  get x(): number {
    return this.x_;
  }

  get y(): number {
    return this.y_;
  }

  /** Carried by the boomerang: it rides in the air, without its shadow. */
  carryTo(x: number, y: number): void {
    this.x_ = x;
    this.y_ = y;
    this.image
      .setPosition(x, y)
      .setVisible(true)
      .setDepth(BOOMERANG_DEPTH + 1);
    this.shadow.setVisible(false);
  }

  /** The area the leader walks into to pick it up. */
  get area(): Rect {
    const { size } = DROPS[this.kind];
    return { x: this.x - size / 2, y: this.y - size / 2, width: size, height: size };
  }

  get expired(): boolean {
    return dropExpired(this.ageMs);
  }

  update(deltaMs: number): void {
    this.ageMs += deltaMs;
    const visible = dropVisible(this.ageMs);
    this.image.setVisible(visible);
    this.shadow.setVisible(visible);
  }

  destroy(): void {
    this.image.destroy();
    this.shadow.destroy();
  }
}
