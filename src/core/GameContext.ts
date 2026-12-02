import { EventBus, type GameEvents } from './EventBus';
import { createNewGameState, type GameState } from './GameState';
import { GameStateMachine } from './GameStateMachine';
import { SaveSystem } from './SaveSystem';

/** Shared runtime objects that every scene uses. */
export const events = new EventBus<GameEvents>();
export const modes = new GameStateMachine('Title');
export const saves = new SaveSystem();

modes.onChange((from, to) => events.emit('mode_changed', { from, to }));

let state: GameState = createNewGameState();

export function getState(): GameState {
  return state;
}

export function setState(next: GameState): void {
  state = next;
  events.emit('stats_changed', undefined);
}
