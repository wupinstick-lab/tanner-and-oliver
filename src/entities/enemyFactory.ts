import type * as Phaser from 'phaser';
import type { EnemyDef } from '../data/enemies';
import type { Enemy } from './Enemy';
import { Slime } from './Slime';

/**
 * Builds the enemy for a def, standing with its feet at (x, y). One class per brain; the
 * switch narrows the def to that brain's numbers, and the type check fails if a brain has none.
 */
export function createEnemy(scene: Phaser.Scene, def: EnemyDef, x: number, y: number): Enemy {
  switch (def.brain) {
    case 'hopper':
      return new Slime(scene, def, x, y);
  }
}
