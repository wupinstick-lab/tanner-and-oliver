import type * as Phaser from 'phaser';
import { getState, modes } from '../core/GameContext';
import type { CutsceneNext } from '../data/cutscenes';
import type { CutsceneSceneData } from './CutsceneScene';
import type { WorldSceneData } from './WorldScene';

/**
 * From a cutscene or the credits on to what follows: another cutscene, the credits, or the
 * world, which fades in and hands the boys back to the player.
 */
export function goToNext(scene: Phaser.Scene, next: CutsceneNext | undefined): void {
  if (next && 'cutscene' in next) {
    scene.scene.start('Cutscene', { id: next.cutscene } satisfies CutsceneSceneData);
    return;
  }
  if (next && 'credits' in next) {
    scene.scene.start('Credits');
    return;
  }
  modes.transition('Transition');
  // The world saves once the boys have arrived, so the room and position always match.
  if (next) getState().room = next.room;
  const arrival: WorldSceneData = next ? { arriveAt: next.spawn } : { fadeIn: true };
  scene.scene.start('World', arrival);
}
