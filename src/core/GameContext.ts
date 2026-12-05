import { EventBus, type GameEvents } from './EventBus';
import { createNewGameState, type GameState } from './GameState';
import { GameStateMachine } from './GameStateMachine';
import { SaveSystem } from './SaveSystem';
import { TouchInput } from './TouchInput';

/** Shared runtime objects that every scene uses. */
export const events = new EventBus<GameEvents>();
export const modes = new GameStateMachine('Title');
export const saves = new SaveSystem();
export const touch = new TouchInput();

modes.onChange((from, to) => events.emit('mode_changed', { from, to }));

let state: GameState = createNewGameState();

export function getState(): GameState {
  return state;
}

export function setState(next: GameState): void {
  state = next;
  events.emit('stats_changed', undefined);
}
