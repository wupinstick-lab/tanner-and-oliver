import type * as Phaser from 'phaser';
import {
  BURST_LIGHT_ALPHA,
  FIREWORKS_SHOW,
  ROCKET_MS,
  type FireworkDef,
  type FireworkId,
} from '../data/fireworks';
import {
  burstLight,
  fireworkMs,
  rocketSparks,
  sparksAt,
  type Point,
  type Spark,
} from '../systems/fireworks';
import type { LightSource } from './Darkness';

interface Flying {
  id: string;
  def: FireworkDef;
  from: Point;
  to: Point;
  age: number;
}

/** Fireworks in the air: draws them all afresh each frame (src/systems/fireworks.ts). */
export class Fireworks {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private flying: Flying[] = [];
  private launched = 0;

  constructor(scene: Phaser.Scene, depth: number) {
    this.graphics = scene.add.graphics().setDepth(depth);
  }

  /** Sends a rocket up from one place, to burst at another (px in the map). */
  launch(firework: FireworkId, from: Point, to: Point): void {
    const id = `firework-${this.launched++}`;
    this.flying.push({ id, def: FIREWORKS_SHOW[firework], from, to, age: 0 });
  }

  update(delta: number): void {
    for (const firework of this.flying) firework.age += delta;
    this.flying = this.flying.filter(({ def, age }) => age < fireworkMs(def));
    this.graphics.clear();
    for (const { def, from, to, age } of this.flying) {
      for (const spark of rocketSparks(from, to, age, def.far)) this.draw(spark, 0, 0);
      for (const spark of sparksAt(def, age - ROCKET_MS)) this.draw(spark, to.x, to.y);
    }
  }

  /** What the bursts throw on the ground, for the Darkness. */
  lights(): LightSource[] {
    const lights: LightSource[] = [];
    for (const { id, def, to, age } of this.flying) {
      const strength = burstLight(def, age - ROCKET_MS);
      if (strength === 0) continue;
      const glow = { color: def.light, alpha: BURST_LIGHT_ALPHA * strength };
      // Only the colour, no hole in the dark: that would vanish all at once when it's over.
      lights.push({ id, kind: 'firework', x: to.x, y: to.y, glow, glowOnly: true });
    }
    return lights;
  }

  private draw({ x, y, size, color }: Spark, dx: number, dy: number): void {
    const half = Math.floor(size / 2);
    this.graphics.fillStyle(color, 1).fillRect(dx + x - half, dy + y - half, size, size);
  }
}
