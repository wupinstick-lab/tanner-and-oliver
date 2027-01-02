import { describe, expect, it } from 'vitest';
import { addItem, createNewGameState, listedItems, setFlag } from '../src/core/GameState';
import {
  CUTSCENES,
  type CutsceneDef,
  type CutsceneId,
  type CutsceneNext,
} from '../src/data/cutscenes';
import { AFTER_CREDITS } from '../src/data/credits';
import { BEAM } from '../src/data/cutscenes/effects';
import { DIALOGUES, DIALOGUE_VARIANTS } from '../src/data/dialogue';
import { resolveDialogue } from '../src/systems/dialogue';
import { beamCone, beamPastTower, headingGap } from '../src/systems/lighthouseBeam';

const pip = (...flags: string[]) =>
  resolveDialogue('pip', DIALOGUE_VARIANTS, (flag) => flags.includes(flag));

describe('bringing the Glow Stones to Pip', () => {
  it('starts the lamp scene only with all three', () => {
    expect(pip('d2_cleared', 'glowstone_1', 'glowstone_2')).toBe('pip_after_d2');
    expect(pip('d3_cleared', 'glowstone_3', 'glowstone_1', 'glowstone_2')).toBe('pip_all_stones');
    expect(DIALOGUES.pip_all_stones).toMatchObject({ startsCutscene: 'lamp_lit' });
  });

  it('names the stones left behind, and starts nothing', () => {
    const missing = {
      pip_needs_stone_1: pip('d3_cleared', 'glowstone_3', 'glowstone_2'),
      pip_needs_stone_2: pip('d3_cleared', 'glowstone_3', 'glowstone_1'),
      pip_needs_both_stones: pip('d3_cleared', 'glowstone_3'),
    };
    for (const [id, said] of Object.entries(missing)) {
      expect(said).toBe(id);
      expect(DIALOGUES[said]).not.toHaveProperty('startsCutscene');
    }
  });

  it('never plays the scene twice, and takes the stones off the Pause list', () => {
    expect(CUTSCENES.lamp_lit.setsFlag).toBe('lamp_lit');
    expect(pip('d3_cleared', 'glowstone_1', 'glowstone_2', 'lamp_lit')).toBe('pip_festival');
    expect(pip('d3_cleared', 'lamp_lit', 'game_complete')).toBe('pip_after_lamp');
    const state = createNewGameState();
    for (const id of ['glow_stone_1', 'glow_stone_2', 'glow_stone_3'] as const) addItem(state, id);
    expect(listedItems(state)).toHaveLength(3);
    setFlag(state, 'lamp_lit');
    expect(listedItems(state)).toHaveLength(0);
    expect(state.inventory).toHaveLength(3);
  });
});

describe('the way to the festival and back', () => {
  const next = (id: CutsceneId): CutsceneNext | undefined => {
    const def: CutsceneDef = CUTSCENES[id];
    return def.then;
  };

  it('leads from the lamp, by way of the words, into the festival', () => {
    expect(next('lamp_lit')).toEqual({ cutscene: 'one_week_later' });
    expect(next('one_week_later')).toEqual({ room: 'pinebrook-festival', spawn: 'arrive' });
  });

  it('lets Pip take the boys there again until the game is finished', () => {
    expect(DIALOGUES.pip_festival).toMatchObject({ startsCutscene: 'one_week_later' });
    expect(DIALOGUES.pip_after_lamp).not.toHaveProperty('startsCutscene');
  });

  it("ends the evening through Morty's talk, by way of the credits, in the village", () => {
    expect(DIALOGUES.festival_morty).toMatchObject({ startsCutscene: 'fireworks' });
    expect(next('fireworks')).toEqual({ credits: true });
    expect(AFTER_CREDITS).toEqual({ room: 'pinebrook-village', spawn: 'grandpa-door' });
  });
});

describe('the lighthouse beam', () => {
  it('measures headings the short way round, past a full turn too', () => {
    expect(headingGap(350, 10)).toBe(20);
    expect(headingGap(0, 1090)).toBe(10);
    expect(headingGap(0, 180)).toBe(180);
  });

  it('opens out either side of its heading, squashed up and down', () => {
    const [up, down] = beamCone(0, { length: 100, halfAngle: 10 });
    expect(up.x).toBeCloseTo(down.x);
    expect(up.y).toBeCloseTo(-down.y);
    const [left, right] = beamCone(90, { length: 100, halfAngle: 0 });
    expect(left.y).toBeCloseTo(100 * BEAM.squash);
    expect(right.x).toBeCloseTo(0);
  });

  it("goes dark at Morty's window on every turn, and is full elsewhere", () => {
    for (const turn of [0, 360, 720]) {
      expect(beamPastTower(turn)).toBe(0);
      expect(beamPastTower(turn + 22)).toBeGreaterThan(0);
      expect(beamPastTower(turn + 22)).toBeLessThan(1);
      expect(beamPastTower(turn + 90)).toBe(1);
    }
  });
});
