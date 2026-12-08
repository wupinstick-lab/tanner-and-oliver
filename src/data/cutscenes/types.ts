import type { Facing } from '../../components/movement';
import type { DialogueId } from '../dialogue';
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

export interface CutsceneDef {
  /** Drawn from its Tiled map; only spawn points are read from its Objects layer. */
  map: MapKey;
  /** The spawn point the camera starts centred on (a map can be bigger than a screen). */
  camera: string;
  /** Darkened like a night outdoors, lit by the cutscene's lights. */
  night?: boolean;
  rain?: boolean;
  actors: readonly CutsceneActor[];
  lights: readonly CutsceneLight[];
  steps: readonly CutsceneStep[];
}
