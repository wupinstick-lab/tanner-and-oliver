import type { CutsceneId } from '.';
import type { Facing } from '../../components/movement';
import type { DialogueId } from '../dialogue';
import type { FireworkId } from '../fireworks';
import type { FlagName } from '../flags';
import type { GlowColor, LightKind } from '../lighting';
import type { MapKey } from '../maps';
import type { CharacterId } from '../sprites';

/**
 * One thing that happens in a cutscene. Steps run one after another; a step marked
 * `async` starts and the next one begins straight away (e.g. fog rolling in while Morty
 * flies off). `say` waits until the player has read the whole conversation.
 */
export type CutsceneStep =
  | { kind: 'wait'; ms: number }
  | { kind: 'fade-in' | 'fade-out'; ms: number }
  /** Lightning: the screen flashes and shakes. */
  | { kind: 'flash'; ms: number; async?: boolean }
  /** Moves an actor to a spawn point in the map, playing its walk animation. */
  | { kind: 'move'; actor: string; to: string; ms: number; async?: boolean }
  /** Plays one of the actor's sheets (a sprite sheet key) facing its current way. */
  | { kind: 'play'; actor: string; sheet: string }
  | { kind: 'face'; actor: string; facing: Facing }
  | { kind: 'show' | 'hide'; actor: string }
  /** From now on the actor is carried along by another (Morty takes the Glow Stones). */
  | { kind: 'attach'; actor: string; to: string; x: number; y: number }
  | { kind: 'light'; light: string; on: boolean }
  | { kind: 'say'; dialogueId: DialogueId }
  /** The camera glides until it is centred on a spawn point (as far as the map allows). */
  | { kind: 'pan'; to: string; ms: number; async?: boolean }
  /** Gloom fog drifts in across the screen and stays. */
  | { kind: 'fog'; ms: number; async?: boolean }
  /** The Gloom fog blows away again, faster and faster. */
  | { kind: 'fog-lift'; ms: number; async?: boolean }
  /** How dark it is from now on: 0 is day, 1 as it began, more while fireworks fly. */
  | { kind: 'night'; amount: number; ms: number; async?: boolean }
  /**
   * The lighthouse beam turns from one heading to another (degrees: 0 east, 90 towards us,
   * 270 out to sea; past 360 to go round again) and stays on. With `sparesTower` it dims
   * while it points at Morty's tower.
   */
  | { kind: 'beam'; from: number; to: number; ms: number; sparesTower?: boolean; async?: boolean }
  /**
   * Morty sends a rocket up from a spawn point; it bursts `rise` px above and `drift` px to the
   * side of it. `ms` is only how long the next step waits.
   */
  | {
      kind: 'firework';
      firework: FireworkId;
      from: string;
      rise: number;
      drift?: number;
      ms: number;
      async?: boolean;
    }
  /** They all jump for joy, again and again until the time is up. */
  | { kind: 'hop'; actors: readonly string[]; ms: number; async?: boolean }
  /** White words on a dark screen (after a fade-out), e.g. "The next morning...". */
  | { kind: 'caption'; text: string; ms: number };

/** Someone or something on stage, standing on a spawn point of the cutscene's map. */
export interface CutsceneActor {
  id: string;
  /** A character (uses its idle/walk sheets and feet row) or a still picture. */
  look: { character: CharacterId } | { texture: string };
  at: string;
  facing?: Facing;
  hidden?: boolean;
  /** Rides along with another actor, this far from its feet (px). */
  follows?: { actor: string; x: number; y: number };
  /** Drawn just behind (-) or in front of (+) where its feet would sort it. */
  depthOffset?: number;
}

/** A light in a night scene, on an actor (it moves with it) or a spawn point. */
export interface CutsceneLight {
  id: string;
  kind: LightKind;
  glow: GlowColor;
  actor?: string;
  at?: string;
  /** Raise the light above the point it's attached to (px). */
  height?: number;
  on: boolean;
}

/** Where the game goes when a cutscene ends or is skipped. */
export type CutsceneNext =
  | { cutscene: CutsceneId }
  | { credits: true }
  /** The boys arrive at a spawn point of another room. */
  | { room: MapKey; spawn: string };

export interface CutsceneDef {
  /** Drawn from its Tiled map; only spawn points are read from its Objects layer. */
  map: MapKey;
  /** The spawn point the camera starts centred on (a map can be bigger than a screen). */
  camera: string;
  /** Darkened like a night outdoors, lit by the cutscene's lights. */
  night?: boolean;
  /** A festival night: the map's own `glow` objects light it up, with the cutscene's lights. */
  evening?: boolean;
  rain?: boolean;
  /** The Gloom fog is already there when it opens. */
  foggy?: boolean;
  /** Where the lighthouse beam shines from: a spawn point. Needed by `beam` steps. */
  beamAt?: string;
  /** World flag set, and saved, when the cutscene ends or is skipped. */
  setsFlag?: FlagName;
  /** Without it, the boys are back where they stood when it started. */
  then?: CutsceneNext;
  actors: readonly CutsceneActor[];
  lights: readonly CutsceneLight[];
  steps: readonly CutsceneStep[];
}
