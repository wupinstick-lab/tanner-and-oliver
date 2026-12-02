export const GAME_MODES = [
  'Title',
  'Playing',
  'Paused',
  'Dialogue',
  'Inventory',
  'Cutscene',
  'Transition',
  'GameOver',
] as const;

export type GameMode = (typeof GAME_MODES)[number];

/** Which modes each mode may move to. Anything else is a bug and is rejected. */
const TRANSITIONS: Record<GameMode, readonly GameMode[]> = {
  Title: ['Playing', 'Cutscene'],
  Playing: ['Paused', 'Dialogue', 'Inventory', 'Cutscene', 'Transition', 'GameOver'],
  Paused: ['Playing', 'Title'],
  Dialogue: ['Playing', 'Cutscene'],
  Inventory: ['Playing'],
  Cutscene: ['Playing', 'Dialogue', 'Transition', 'Title'],
  Transition: ['Playing', 'Cutscene'],
  GameOver: ['Title', 'Playing'],
};

export type ModeListener = (from: GameMode, to: GameMode) => void;

export class GameStateMachine {
  private mode: GameMode;
  private listeners = new Set<ModeListener>();

  constructor(initial: GameMode = 'Title') {
    this.mode = initial;
  }

  get current(): GameMode {
    return this.mode;
  }

  canTransition(to: GameMode): boolean {
    return TRANSITIONS[this.mode].includes(to);
  }

  /** Returns false (and stays put) if the move isn't allowed. */
  transition(to: GameMode): boolean {
    if (!this.canTransition(to)) return false;
    const from = this.mode;
    this.mode = to;
    for (const listener of this.listeners) listener(from, to);
    return true;
  }

  onChange(listener: ModeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Input routing: the boys only respond to gameplay input while Playing. */
  get acceptsGameplayInput(): boolean {
    return this.mode === 'Playing';
  }
}
