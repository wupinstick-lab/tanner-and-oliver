import { describe, expect, it } from 'vitest';
import { createNewGameState, hasFlag, setFlag, type GameState } from '../src/core/GameState';
import { DIALOGUES, DIALOGUE_VARIANTS } from '../src/data/dialogue';
import type { DialogueId } from '../src/data/dialogue';
import { finishConversation, resolveDialogue } from '../src/systems/dialogue';
import { FIREFLY_FLAGS, canCatchFireflies, putInJar } from '../src/systems/fireflies';

/** What talking to someone says, and does, in this state. */
function talk(state: GameState, id: DialogueId) {
  const said = resolveDialogue(id, DIALOGUE_VARIANTS, (flag) => hasFlag(state, flag));
  return { said, gave: finishConversation(state, DIALOGUES[said]) };
}

describe('Quest 2: Pip and the lantern', () => {
  it('runs from the jar to the lantern, start to end', () => {
    const state = createNewGameState();
    setFlag(state, 'd1_cleared');
    expect(canCatchFireflies(state)).toBe(false);

    expect(talk(state, 'pip').said).toBe('pip');
    expect(canCatchFireflies(state)).toBe(true);
    expect(talk(state, 'pip').said).toBe('pip_waiting');

    for (const flag of FIREFLY_FLAGS.slice(0, -1)) putInJar(state, flag);
    expect(talk(state, 'pip').said).toBe('pip_waiting');
    putInJar(state, FIREFLY_FLAGS.at(-1)!);

    expect(talk(state, 'pip')).toEqual({ said: 'pip_lantern', gave: 'lantern' });
    expect(hasFlag(state, 'has_lantern')).toBe(true);
    expect(talk(state, 'pip')).toEqual({ said: 'pip_after', gave: undefined });
  });

  it('has Grandpa send the boys to Pip, then on to the mines once they have the lantern', () => {
    const state = createNewGameState();
    setFlag(state, 'd1_cleared');
    expect(talk(state, 'grandpa').said).toBe('grandpa_after_d1');
    setFlag(state, 'has_lantern');
    expect(talk(state, 'grandpa').said).toBe('grandpa_after_lantern');
  });
});
