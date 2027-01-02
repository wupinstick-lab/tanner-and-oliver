import * as Phaser from 'phaser';
import { CHARACTER_FRAME_SIZE } from '../data/constants';
import { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import { setFlag } from '../core/GameState';
import { facingFromVelocity, type Facing } from '../components/movement';
import {
  CUTSCENES,
  type CutsceneActor,
  type CutsceneDef,
  type CutsceneId,
  type CutsceneNext,
  type CutsceneStep,
} from '../data/cutscenes';
import {
  BEAM,
  CAPTION_FADE_MS,
  FOG,
  FOG_LIFT_STAGGER,
  HOP,
  LIGHTNING,
  RAIN,
  SKIP_ARM_MS,
  SKIP_FADE_MS,
} from '../data/cutscenes/effects';
import {
  EVENING_ALPHA,
  EVENING_COLOR,
  GLOW_ALPHA,
  GLOW_COLORS,
  NIGHT_ALPHA,
} from '../data/lighting';
import { MAPS } from '../data/maps';
import { CHARACTER_SPRITES, animationKey, type CharacterSprite } from '../data/sprites';
import { Darkness, type LightSource } from '../entities/Darkness';
import { Fireworks } from '../entities/Fireworks';
import { CutsceneRunner } from '../systems/cutscene';
import { beamCone, beamPastTower } from '../systems/lighthouseBeam';
import { parseRoom, type Room, type Spawn, type TiledMap } from '../systems/rooms';
import { SharpText } from '../ui/SharpText';
import { UI_NAVY } from '../ui/textStyles';
import type { WorldSceneData } from './WorldScene';

/** Passed to scene.start('Cutscene', ...). */
export interface CutsceneSceneData {
  id: CutsceneId;
}

/** Layers bottom to top. Actors Y-sort by their feet between Decor and Above. */
const GROUND_DEPTH = -2;
const DECOR_DEPTH = -1;
const ABOVE_DEPTH = 10_000;
const DARK_DEPTH = ABOVE_DEPTH + 1;
const GLOW_DEPTH = ABOVE_DEPTH + 2;
/** Just under the fog, so the fog drifts in front of it. */
const BEAM_DEPTH = ABOVE_DEPTH + 2.5;
/** Over the lanterns and the dark: they're up in the sky. */
const FIREWORK_DEPTH = ABOVE_DEPTH + 2.7;
const FOG_DEPTH = ABOVE_DEPTH + 3;
const RAIN_DEPTH = ABOVE_DEPTH + 4;
const FLASH_DEPTH = ABOVE_DEPTH + 5;
const CURTAIN_DEPTH = ABOVE_DEPTH + 6;
const CAPTION_DEPTH = ABOVE_DEPTH + 7;
const SKIP_DEPTH = ABOVE_DEPTH + 8;
const RAIN_TEXTURE = 'raindrop';
const FOG_TEXTURE = 'gloom-fog';
const SKIP_MARGIN = 4;

interface Actor {
  def: CutsceneActor;
  object: Phaser.GameObjects.Sprite;
  art?: CharacterSprite;
  facing: Facing;
  follows?: { actor: string; x: number; y: number };
}

interface FogPuff {
  image: Phaser.GameObjects.Image;
  /** Rolling in (tweened) until settled; then it drifts slowly. */
  settled: boolean;
}

/**
 * Plays a scripted cutscene from src/data/cutscenes on its own Tiled map: actors move
 * between the map's spawn points, talk through the dialogue box (UI scene), and weather
 * and light effects come and go. Skippable with Pause or the Skip button. When it ends
 * the game goes on in the World scene.
 */
export class CutsceneScene extends Phaser.Scene {
  private def!: CutsceneDef;
  private runner!: CutsceneRunner;
  private room!: Room;
  private controls!: Controls;
  private actors = new Map<string, Actor>();
  private lightsOn = new Map<string, boolean>();
  private darkness?: Darkness;
  /** How much of the night there is (1 = as it began), eased by `night` steps. */
  private night = { amount: 1 };
  private beam?: Phaser.GameObjects.Graphics;
  private fireworks!: Fireworks;
  private rain: Phaser.GameObjects.Image[] = [];
  private fog: FogPuff[] = [];
  private fogOverlay!: Phaser.GameObjects.Rectangle;
  private flash!: Phaser.GameObjects.Rectangle;
  private curtain!: Phaser.GameObjects.Rectangle;
  private caption!: SharpText;
  private elapsedMs = 0;
  private ending = false;

  constructor() {
    super('Cutscene');
  }

  create(data: CutsceneSceneData): void {
    this.def = CUTSCENES[data.id];
    this.runner = new CutsceneRunner(this.def.steps);
    this.controls = new Controls(this);
    this.actors = new Map();
    this.rain = [];
    this.fog = [];
    this.elapsedMs = 0;
    this.ending = false;
    this.night = { amount: 1 };
    this.beam = undefined;
    this.lightsOn = new Map(this.def.lights.map((l) => [l.id, l.on]));

    this.room = this.buildMap();
    const { widthPx, heightPx } = this.room;
    this.cameras.main.setBounds(0, 0, widthPx, heightPx);
    const start = this.spawn(this.def.camera);
    this.cameras.main.centerOn(start.x, start.y);
    for (const actor of this.def.actors) this.addActor(actor);
    if (this.def.night) {
      this.darkness = new Darkness(this, DARK_DEPTH, GLOW_DEPTH, NIGHT_ALPHA);
    } else if (this.def.evening) {
      this.darkness = new Darkness(this, DARK_DEPTH, GLOW_DEPTH, EVENING_ALPHA, EVENING_COLOR);
    } else {
      this.darkness = undefined;
    }
    this.fireworks = new Fireworks(this, FIREWORK_DEPTH);
    if (this.def.rain) this.startRain();
    this.createOverlays();
    if (this.def.foggy) this.startFoggy();
    this.createSkipButton();

    const offs = [events.on('dialogue_finished', () => this.runner.talkFinished())];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
    // The dialogue box lives in the UI scene; its HUD hides itself outside the World.
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.update(0, 0);
  }

  override update(_time: number, delta: number): void {
    this.elapsedMs += delta;
    if (this.controls.justPressed('pause') && this.elapsedMs >= SKIP_ARM_MS) this.skip();
    this.controls.clearPresses();
    if (modes.current === 'Cutscene' && !this.ending) {
      for (const step of this.runner.update(delta)) this.run(step);
      if (this.runner.finished) this.end();
    }
    this.moveFollowers();
    this.updateRain(delta);
    this.updateFog(delta);
    this.fireworks.update(delta);
    this.updateLights(delta);
  }

  /** Draws the map's tile layers; the cutscene only reads spawn points from its objects. */
  private buildMap(): Room {
    const key = this.def.map;
    const entry = this.cache.tilemap.get(key) as { data: TiledMap } | undefined;
    if (!entry) throw new Error(`Map ${key} is not loaded`);
    const map = this.make.tilemap({ key });
    const tilesets = MAPS[key].tilesets.map((name) => {
      const tileset = map.addTilesetImage(name, name);
      if (!tileset) throw new Error(`Tileset ${name} in map ${key} is not loaded`);
      return tileset;
    });
    const layers: [string, number][] = [
      ['Ground', GROUND_DEPTH],
      ['Decor', DECOR_DEPTH],
      ['Above', ABOVE_DEPTH],
    ];
    for (const [name, depth] of layers) map.createLayer(name, tilesets)?.setDepth(depth);
    return parseRoom(key, entry.data);
  }

  private spawn(name: string): Spawn {
    const spawn = this.room.objects.spawns.find((s) => s.name === name);
    if (!spawn) throw new Error(`Cutscene map ${this.def.map} has no spawn "${name}"`);
    return spawn;
  }

  private addActor(def: CutsceneActor): void {
    const at = this.spawn(def.at);
    const facing = def.facing ?? at.facing;
    let object: Phaser.GameObjects.Sprite;
    let art: CharacterSprite | undefined;
    if ('character' in def.look) {
      art = CHARACTER_SPRITES[def.look.character];
      object = this.add.sprite(at.x, at.y, art.idle);
      object.setOrigin(0.5, art.feetY / CHARACTER_FRAME_SIZE);
      object.play(animationKey(art.idle, facing));
    } else {
      object = this.add.sprite(at.x, at.y, def.look.texture).setOrigin(0.5, 1);
    }
    object.setVisible(!def.hidden);
    const actor: Actor = { def, object, art, facing, follows: def.follows };
    this.actors.set(def.id, actor);
    this.sortActor(actor);
  }

  private actor(id: string): Actor {
    const actor = this.actors.get(id);
    if (!actor) throw new Error(`Cutscene has no actor "${id}"`);
    return actor;
  }

  private sortActor({ object, def }: Actor): void {
    object.setDepth(object.y + (def.depthOffset ?? 0));
  }

  private run(step: CutsceneStep): void {
    switch (step.kind) {
      case 'wait':
        return;
      case 'fade-in':
      case 'fade-out':
        this.tweens.add({
          targets: this.curtain,
          alpha: step.kind === 'fade-in' ? 0 : 1,
          duration: step.ms,
        });
        return;
      case 'flash':
        this.lightning(step.ms);
        return;
      case 'move':
        this.moveActor(this.actor(step.actor), this.spawn(step.to), step.ms);
        return;
      case 'play': {
        const actor = this.actor(step.actor);
        actor.object.play(animationKey(step.sheet, actor.facing));
        return;
      }
      case 'face': {
        const actor = this.actor(step.actor);
        actor.facing = step.facing;
        if (actor.art) actor.object.play(animationKey(actor.art.idle, step.facing));
        return;
      }
      case 'show':
      case 'hide':
        this.actor(step.actor).object.setVisible(step.kind === 'show');
        return;
      case 'attach':
        this.actor(step.actor).follows = { actor: step.to, x: step.x, y: step.y };
        return;
      case 'light':
        this.lightsOn.set(step.light, step.on);
        return;
      case 'say':
        if (!modes.transition('Dialogue')) {
          this.runner.talkFinished();
          return;
        }
        events.emit('dialogue_started', { dialogueId: step.dialogueId, returnTo: 'Cutscene' });
        return;
      case 'pan': {
        const to = this.spawn(step.to);
        this.cameras.main.pan(to.x, to.y, step.ms, 'Sine.easeInOut', true);
        return;
      }
      case 'fog':
        this.rollInFog(step.ms);
        return;
      case 'fog-lift':
        this.liftFog(step.ms);
        return;
      case 'night':
        this.tweens.add({ targets: this.night, amount: step.amount, duration: step.ms });
        return;
      case 'beam':
        this.turnBeam(step);
        return;
      case 'firework': {
        const from = this.spawn(step.from);
        const to = { x: from.x + (step.drift ?? 0), y: from.y - step.rise };
        this.fireworks.launch(step.firework, from, to);
        return;
      }
      case 'hop':
        this.hop(step.actors, step.ms);
        return;
      case 'caption':
        this.showCaption(step.text, step.ms);
        return;
    }
  }

  /** Glides to the spot on its walk (or float) animation, then stands idle facing on. */
  private moveActor(actor: Actor, to: Spawn, ms: number): void {
    const { object, art } = actor;
    actor.facing = facingFromVelocity(to.x - object.x, to.y - object.y, actor.facing);
    if (art?.walk) object.play(animationKey(art.walk, actor.facing));
    this.tweens.add({
      targets: object,
      x: to.x,
      y: to.y,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.sortActor(actor),
      onComplete: () => {
        if (art) object.play(animationKey(art.idle, actor.facing));
      },
    });
  }

  /** Jumps for joy, each a little out of step with the last. */
  private hop(actors: readonly string[], ms: number): void {
    actors.forEach((id, i) => {
      const { object } = this.actor(id);
      const delay = (i * HOP.stagger) % HOP.ms;
      this.tweens.add({
        targets: object,
        y: object.y - HOP.height,
        duration: HOP.ms / 2,
        ease: 'Quad.easeOut',
        yoyo: true,
        delay,
        repeat: Math.max(0, Math.floor((ms - delay) / HOP.ms) - 1),
      });
    });
  }

  /** Riders (the cloud under Morty, the stones in his hands) keep their place on him. */
  private moveFollowers(): void {
    for (const actor of this.actors.values()) {
      if (!actor.follows) continue;
      const host = this.actor(actor.follows.actor).object;
      actor.object.setPosition(host.x + actor.follows.x, host.y + actor.follows.y);
      actor.object.setDepth(host.depth + (actor.def.depthOffset ?? 0));
    }
  }

  private createOverlays(): void {
    const { width, height } = this.scale;
    const screen = (color: number, depth: number) =>
      this.add
        .rectangle(0, 0, width, height, color)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(depth)
        .setAlpha(0);
    this.fogOverlay = screen(FOG.overlayColor, FOG_DEPTH);
    this.flash = screen(LIGHTNING.color, FLASH_DEPTH);
    // Starts closed: the first step fades it open. Navy, never pure black (docs/ART.md).
    this.curtain = screen(UI_NAVY, CURTAIN_DEPTH).setAlpha(1);
    this.caption = new SharpText(this, width / 2, height / 2, '')
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(CAPTION_DEPTH)
      .setAlpha(0);
  }

  /** "Skip >>" in the top-right corner: tap it, or press Pause (Esc/Enter). */
  private createSkipButton(): void {
    const label = new SharpText(this, this.scale.width - SKIP_MARGIN, SKIP_MARGIN, 'Skip >>')
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(SKIP_DEPTH)
      .setAlpha(0.7)
      .setInteractive({ useHandCursor: true });
    label.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (this.elapsedMs >= SKIP_ARM_MS) this.skip();
    });
  }

  private lightning(ms: number): void {
    this.flash.setAlpha(LIGHTNING.alpha);
    this.tweens.add({ targets: this.flash, alpha: 0, duration: ms, ease: 'Quad.easeOut' });
    this.cameras.main.shake(ms, LIGHTNING.shakeIntensity);
  }

  private startRain(): void {
    if (!this.textures.exists(RAIN_TEXTURE)) {
      const g = this.add.graphics().fillStyle(0xffffff, 1).fillRect(0, 0, 1, RAIN.length);
      g.generateTexture(RAIN_TEXTURE, 1, RAIN.length);
      g.destroy();
    }
    const { width, height } = this.scale;
    for (let i = 0; i < RAIN.drops; i++) {
      this.rain.push(
        this.add
          .image(Math.random() * width, Math.random() * height, RAIN_TEXTURE)
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(RAIN_DEPTH)
          .setTint(RAIN.color)
          .setAlpha(RAIN.alpha),
      );
    }
  }

  private updateRain(delta: number): void {
    const { width, height } = this.scale;
    const s = delta / 1000;
    for (const drop of this.rain) {
      let x = drop.x + RAIN.driftSpeed * s;
      let y = drop.y + RAIN.fallSpeed * s;
      if (y > height) {
        y -= height + RAIN.length;
        x = Math.random() * width;
      }
      if (x < 0) x += width;
      drop.setPosition(x, y);
    }
  }

  /** Puffs roll in from the right and spread over the screen, and the air turns purple. */
  private rollInFog(ms: number): void {
    const { width, height } = this.scale;
    this.tweens.add({ targets: this.fogOverlay, alpha: FOG.overlayAlpha, duration: ms });
    for (let i = 0; i < FOG.puffs; i++) {
      const puff = this.addPuff(width + 30 + i * 12, height, false);
      this.tweens.add({
        targets: puff.image,
        x: this.puffPlace(i),
        duration: ms * (0.6 + 0.4 * Math.random()),
        ease: 'Sine.easeOut',
        onComplete: () => (puff.settled = true),
      });
    }
  }

  private addPuff(x: number, height: number, settled: boolean): FogPuff {
    const image = this.add
      .image(x, height * (0.25 + 0.65 * Math.random()), FOG_TEXTURE)
      .setScrollFactor(0)
      .setDepth(FOG_DEPTH)
      .setAlpha(FOG.puffAlpha);
    const puff: FogPuff = { image, settled };
    this.fog.push(puff);
    return puff;
  }

  /** Where the puffs hang once they're in: spread over the screen, not quite evenly. */
  private puffPlace(i: number): number {
    return ((i + 0.5) * this.scale.width) / FOG.puffs + (Math.random() - 0.5) * 20;
  }

  /** The fog has been here all along. */
  private startFoggy(): void {
    this.fogOverlay.setAlpha(FOG.overlayAlpha);
    for (let i = 0; i < FOG.puffs; i++) this.addPuff(this.puffPlace(i), this.scale.height, true);
  }

  /** The puffs blow off to the left, one after another, and the air clears. */
  private liftFog(ms: number): void {
    this.tweens.add({ targets: this.fogOverlay, alpha: 0, duration: ms });
    for (const puff of this.fog) {
      puff.settled = false;
      const delay = ms * FOG_LIFT_STAGGER * Math.random();
      this.tweens.add({
        targets: puff.image,
        x: -puff.image.width,
        alpha: 0,
        delay,
        duration: ms - delay,
        ease: 'Quad.easeIn',
      });
    }
  }

  /** Sweeps the lighthouse beam round; it stays on, where it stopped. */
  private turnBeam({ from, to, ms, sparesTower }: Extract<CutsceneStep, { kind: 'beam' }>): void {
    const at = this.spawn(this.def.beamAt ?? '');
    this.beam ??= this.add
      .graphics({ x: at.x, y: at.y - BEAM.lampHeight })
      .setDepth(BEAM_DEPTH)
      .setBlendMode(Phaser.BlendModes.ADD);
    const beam = this.beam;
    const turn = { heading: from };
    const draw = () => this.drawBeam(beam, turn.heading, sparesTower === true);
    this.tweens.add({ targets: turn, heading: to, duration: ms, onUpdate: draw });
    draw();
  }

  private drawBeam(beam: Phaser.GameObjects.Graphics, heading: number, spares: boolean): void {
    const strength = spares ? beamPastTower(heading) : 1;
    beam.clear();
    if (strength === 0) return;
    for (const cone of BEAM.cones) {
      const [a, b] = beamCone(heading, cone);
      beam.fillStyle(BEAM.color, cone.alpha * strength).fillTriangle(0, 0, a.x, a.y, b.x, b.y);
    }
  }

  private updateFog(delta: number): void {
    const width = this.scale.width;
    for (const puff of this.fog) {
      if (!puff.settled) continue;
      const x = puff.image.x - (FOG.driftSpeed * delta) / 1000;
      // Off the left edge, it comes back in on the right.
      puff.image.setX(x < -puff.image.width / 2 ? width + puff.image.width / 2 : x);
    }
  }

  private updateLights(delta: number): void {
    if (!this.darkness) return;
    const lights: LightSource[] = [];
    for (const light of this.def.lights) {
      if (!this.lightsOn.get(light.id)) continue;
      const at = light.actor ? this.actor(light.actor).object : this.spawn(light.at ?? '');
      lights.push({
        id: light.id,
        kind: light.kind,
        x: at.x,
        y: at.y - (light.height ?? 0),
        glow: { color: GLOW_COLORS[light.glow], alpha: GLOW_ALPHA },
      });
    }
    lights.push(...this.fireworks.lights());
    if (this.def.evening) {
      for (const [i, { x, y, size, color }] of this.room.objects.glows.entries()) {
        const glow = { color: GLOW_COLORS[color], alpha: GLOW_ALPHA };
        lights.push({ id: `glow-${i}`, kind: `glow-${size}`, x, y, glow });
      }
    }
    this.darkness.update(delta, lights, this.night.amount);
  }

  private showCaption(text: string, ms: number): void {
    this.caption.setText(text);
    this.tweens.add({
      targets: this.caption,
      alpha: 1,
      duration: CAPTION_FADE_MS,
      yoyo: true,
      hold: Math.max(0, ms - CAPTION_FADE_MS * 2),
    });
  }

  /** Closes any open conversation, closes the curtain quickly and goes on to the game. */
  private skip(): void {
    if (this.ending) return;
    if (modes.current === 'Dialogue') events.emit('dialogue_cancelled', undefined);
    this.runner.skip();
    this.ending = true;
    this.tweens.add({
      targets: this.curtain,
      alpha: 1,
      duration: SKIP_FADE_MS,
      onComplete: () => this.goOn(),
    });
  }

  private end(): void {
    this.ending = true;
    this.goOn();
  }

  /** On to the next cutscene, or the world fades in where the boys are, then play begins. */
  private goOn(): void {
    if (this.def.setsFlag) {
      setFlag(getState(), this.def.setsFlag);
      saves.save(getState());
    }
    const next: CutsceneNext | undefined = this.def.then;
    if (next && 'cutscene' in next) {
      this.scene.restart({ id: next.cutscene } satisfies CutsceneSceneData);
      return;
    }
    modes.transition('Transition');
    // The world saves once the boys have arrived, so the room and position always match.
    if (next) getState().room = next.room;
    const arrival: WorldSceneData = next ? { arriveAt: next.spawn } : { fadeIn: true };
    this.scene.start('World', arrival);
  }
}
