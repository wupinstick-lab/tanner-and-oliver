import { describe, expect, it } from 'vitest';
import { CutsceneRunner } from '../src/systems/cutscene';
import { CUTSCENES, type CutsceneStep } from '../src/data/cutscenes';
import { CUTSCENE_TEXTURES } from '../src/data/cutscenes/effects';
import { ITEMS, type ItemDef } from '../src/data/items';
import { DIALOGUES } from '../src/data/dialogue';
import { CHARACTER_SPRITES, SPRITE_SHEETS } from '../src/data/sprites';
import { MAPS } from '../src/data/maps';
import { parseRoom, type TiledMap } from '../src/systems/rooms';

const files = import.meta.glob<string>('../public/assets/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const mapJson = (key: string) =>
  JSON.parse(files[`../public/assets/maps/${key}.tmj`] ?? 'null') as TiledMap;

const kinds = (steps: CutsceneStep[]) => steps.map((s) => s.kind);

describe('CutsceneRunner', () => {
  it('starts each step once the one before has had its time', () => {
    const runner = new CutsceneRunner([
      { kind: 'fade-in', ms: 100 },
      { kind: 'wait', ms: 50 },
      { kind: 'hide', actor: 'a' },
    ]);
    expect(kinds(runner.update(0))).toEqual(['fade-in']);
    expect(runner.update(99)).toEqual([]);
    expect(kinds(runner.update(1))).toEqual(['wait']);
    expect(kinds(runner.update(50))).toEqual(['hide']);
    expect(runner.finished).toBe(true);
  });

  it('carries time over a long frame so steps never drift', () => {
    const runner = new CutsceneRunner([
      { kind: 'wait', ms: 30 },
      { kind: 'wait', ms: 30 },
      { kind: 'show', actor: 'a' },
    ]);
    expect(kinds(runner.update(70))).toEqual(['wait', 'wait', 'show']);
  });

  it('starts async steps alongside the next one', () => {
    const runner = new CutsceneRunner([
      { kind: 'fog', ms: 1000, async: true },
      { kind: 'wait', ms: 10 },
    ]);
    expect(kinds(runner.update(0))).toEqual(['fog', 'wait']);
    runner.update(10);
    expect(runner.finished).toBe(true);
  });

  it('lets a camera pan finish before the next step', () => {
    const runner = new CutsceneRunner([
      { kind: 'pan', to: 'hill', ms: 300 },
      { kind: 'show', actor: 'a' },
    ]);
    expect(kinds(runner.update(0))).toEqual(['pan']);
    expect(runner.update(299)).toEqual([]);
    expect(kinds(runner.update(1))).toEqual(['show']);
  });

  it('waits for a conversation to be read before going on', () => {
    const runner = new CutsceneRunner([
      { kind: 'say', dialogueId: 'prologue_storm_gloat' },
      { kind: 'show', actor: 'a' },
    ]);
    expect(kinds(runner.update(0))).toEqual(['say']);
    expect(runner.update(5000)).toEqual([]);
    expect(runner.finished).toBe(false);
    runner.talkFinished();
    expect(kinds(runner.update(16))).toEqual(['show']);
    expect(runner.finished).toBe(true);
  });

  it('jumps to the end when skipped, even mid-conversation', () => {
    const runner = new CutsceneRunner([
      { kind: 'say', dialogueId: 'prologue_storm_gloat' },
      { kind: 'wait', ms: 1000 },
    ]);
    runner.update(0);
    runner.skip();
    expect(runner.finished).toBe(true);
    expect(runner.update(16)).toEqual([]);
  });
});

describe('cutscene data', () => {
  const sheets = new Set(SPRITE_SHEETS.map((s) => s.key));
  const icons = Object.values(ITEMS as Record<string, ItemDef>).map((i) => i.icon);
  const textures = [...CUTSCENE_TEXTURES, ...icons];

  for (const [id, def] of Object.entries(CUTSCENES)) {
    it(`${id} only names things that exist`, () => {
      expect(MAPS[def.map]).toBeDefined();
      const room = parseRoom(def.map, mapJson(def.map));
      const spawns = room.objects.spawns.map((s) => s.name);
      const actors = def.actors.map((a) => a.id);
      const lights = def.lights.map((l) => l.id);
      expect(spawns, 'camera').toContain(def.camera);
      for (const actor of def.actors) {
        expect(spawns, `${actor.id} at`).toContain(actor.at);
        if ('character' in actor.look)
          expect(CHARACTER_SPRITES).toHaveProperty(actor.look.character);
        else expect(textures).toContain(actor.look.texture);
        if (actor.follows) expect(actors).toContain(actor.follows.actor);
      }
      for (const light of def.lights) {
        if (light.actor) expect(actors).toContain(light.actor);
        else expect(spawns).toContain(light.at);
      }
      for (const step of def.steps) {
        if ('actor' in step) expect(actors, step.kind).toContain(step.actor);
        if (step.kind === 'move' || step.kind === 'pan') expect(spawns).toContain(step.to);
        if (step.kind === 'firework') expect(spawns).toContain(step.from);
        if (step.kind === 'hop') for (const who of step.actors) expect(actors).toContain(who);
        if (step.kind === 'attach') expect(actors).toContain(step.to);
        if (step.kind === 'play') expect(sheets).toContain(step.sheet);
        if (step.kind === 'light') expect(lights).toContain(step.light);
        if (step.kind === 'beam') expect(spawns).toContain(def.beamAt);
        if (step.kind === 'say') expect(DIALOGUES).toHaveProperty(step.dialogueId);
      }
    });
  }
});
