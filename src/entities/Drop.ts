import * as Phaser from 'phaser';
import { SHADOW_ALPHA } from '../data/constants';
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
    readonly x: number,
    readonly y: number,
  ) {
    const def = DROPS[kind];
    const groundY = y + def.groundY;
    this.shadow = scene.add
      .image(x, groundY, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(groundY - 0.5);
    this.image = scene.add.image(x, y, def.icon).setDepth(groundY);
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
