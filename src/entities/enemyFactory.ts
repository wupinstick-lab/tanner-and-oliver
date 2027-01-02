import type * as Phaser from 'phaser';
import type { EnemyDef } from '../data/enemies';
import type { Enemy } from './Enemy';
import { KingCroakwart } from './KingCroakwart';
import { Bat } from './Bat';
import { FogWisp } from './FogWisp';
import { GloomKnight } from './GloomKnight';
import { MortyMuks } from './MortyMuks';
import { Puffshroom } from './Puffshroom';
import { RockBeetle } from './RockBeetle';
import { Rocktopus } from './Rocktopus';
import { Slime } from './Slime';
import { StormPuff } from './StormPuff';
import { ThornSnapper } from './ThornSnapper';

/**
 * Builds the enemy for a def, standing with its feet at (x, y). One class per brain; the
 * switch narrows the def to that brain's numbers, and the type check fails if a brain has none.
 */
export function createEnemy(scene: Phaser.Scene, def: EnemyDef, x: number, y: number): Enemy {
  switch (def.brain) {
    case 'hopper':
      return new Slime(scene, def, x, y);
    case 'snapper':
      return new ThornSnapper(scene, def, x, y);
    case 'waddler':
      return new Puffshroom(scene, def, x, y);
    case 'croakwart':
      return new KingCroakwart(scene, def, x, y);
    case 'charger':
      return new RockBeetle(scene, def, x, y);
    case 'swooper':
      return new Bat(scene, def, x, y);
    case 'rocktopus':
      return new Rocktopus(scene, def, x, y);
    case 'drifter':
      return new FogWisp(scene, def, x, y);
    case 'zapper':
      return new StormPuff(scene, def, x, y);
    case 'gloom_knight':
      return new GloomKnight(scene, def, x, y);
    case 'wizard':
      return new MortyMuks(scene, def, x, y);
  }
}
