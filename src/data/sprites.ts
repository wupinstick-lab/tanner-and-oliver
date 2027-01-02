import type { Facing } from '../components/movement';
import { BOY_HURT_FPS, SWING_FPS } from './combat';
import { GLOW_STONE_GLOW_FPS, PICKUP_SHINE_FPS } from './pickups';
import { DASH_FPS } from './dash';
import { PUSH_FPS } from './blocks';
import { LIFT_FPS } from './liftables';
import { TORCH_FPS, TORCH_LIT } from './torches';
import { FIREFLY_FPS, FIREFLY_SHEET } from './fireflies';
import { LOG_FPS, LOG_TEXTURE } from './logs';
import { DOOR_ROOTS_FPS, DOOR_ROOTS_SHEET, THORN_BUSH_FPS, THORN_BUSH_SHEET } from './vines';
import { BLOCK_FPS } from './bolts';
import { BOOMERANG_FPS, BOOMERANG_FRAMES, BOOMERANG_TEXTURE, THROW_FPS } from './boomerang';
import { SPORE_FRAMES, SPORE_TEXTURE } from './spores';
import { CHICKEN_FEET_Y, CHICKEN_FPS, CHICKEN_SHEETS } from './chicken';
import { CRAB_SHEETS, CRITTER_FPS, GULL_SHEETS } from './critters';
import { SHRINE_FPS, SHRINE_FRAMES, SHRINE_SHEETS } from './locks';

/** Row order of every 4-direction sheet in public/assets/sprites (docs/ART.md). */
export const SHEET_DIRECTIONS: readonly Facing[] = ['down', 'left', 'right', 'up'];

/**
 * One sprite sheet: `<key>.png` + `<key>.json` in public/assets/sprites. Its atlas frames
 * are named `<animation>-<direction>-<n>`; we make one animation per direction,
 * keyed `<key>-<direction>` (e.g. `tanner-walk-down`).
 */
export interface SpriteSheetDef {
  key: string;
  animation: string;
  frames: number;
  fps: number;
  /** Rows in the sheet; defaults to all four. Enemies that only face the viewer have 'down'. */
  directions?: readonly Facing[];
  /** Plays once and stops on the last frame (attacks, hurt) instead of looping. */
  once?: boolean;
}

const WALK_FPS = 10;
const IDLE_FPS = 5;
const TALK_FPS = 8;
const SLIME_IDLE_FPS = 6;
const SLIME_MOVE_FPS = 10;
const SLIME_HURT_FPS = 8;
const SNAPPER_FPS = { idle: 5, walk: 8, snap: 14, hide: 12, flipped: 6, flipBack: 8 } as const;
const PUFFSHROOM_FPS = { idle: 5, walk: 8, hurt: 14, puff: 14 } as const;
const BEETLE_FPS = { idle: 1, walk: 12, scrape: 12, hurt: 14, dizzy: 8 } as const;
const WISP_DRIFT_FPS = 8;
/** Charging lasts a little less than the puff's `warnMs`, so it holds at its brightest. */
const STORM_PUFF_FPS = { hover: 7, charge: 9, hurt: 12 } as const;
const GLOOM_KNIGHT_FPS = { walk: 8, raise: 10, chop: 16, stuck: 4, pull: 8, fog: 8 } as const;
const BAT_FPS = { fly: 10, wake: 10, sleep: 1, hurt: 12 } as const;
const CROAKWART_FPS = {
  idle: 5,
  crouch: 10,
  land: 12,
  puff: 12,
  tongue: 10,
  dizzy: 6,
  hurt: 16,
  defeated: 8,
} as const;
const FACES_VIEWER: readonly Facing[] = ['down'];
const FACES_SIDEWAYS: readonly Facing[] = ['left', 'right'];

/** The sword-and-shield sheets each boy uses once he has the sword. */
function armedSheets(boy: string): SpriteSheetDef[] {
  return [
    { key: `${boy}-idle-armed`, animation: 'idle-armed', frames: 4, fps: IDLE_FPS },
    { key: `${boy}-walk-armed`, animation: 'walk-armed', frames: 6, fps: WALK_FPS },
    {
      key: `${boy}-sword-swing-armed`,
      animation: 'sword-swing-armed',
      frames: 5,
      fps: SWING_FPS,
      once: true,
    },
    { key: `${boy}-hurt-armed`, animation: 'hurt-armed', frames: 2, fps: BOY_HURT_FPS, once: true },
    {
      key: `${boy}-throw-armed`,
      animation: 'throw-armed',
      frames: 3,
      fps: THROW_FPS,
      once: true,
    },
    {
      key: `${boy}-shield-raise-armed`,
      animation: 'shield-raise-armed',
      frames: 2,
      fps: BLOCK_FPS,
      once: true,
    },
  ];
}

/** A villager's standing and talking sheets. */
function villagerSheets(who: string): SpriteSheetDef[] {
  return [
    { key: `${who}-idle`, animation: 'idle', frames: 4, fps: IDLE_FPS },
    { key: `${who}-talk`, animation: 'talk', frames: 4, fps: TALK_FPS },
  ];
}

/** One still frame, facing the viewer: the boy holds a treasure up over his head. */
function itemHoldSheet(boy: string): SpriteSheetDef {
  return {
    key: `${boy}-item-hold`,
    animation: 'item-hold',
    frames: 1,
    fps: 1,
    directions: FACES_VIEWER,
    once: true,
  };
}

export const SPRITE_SHEETS: readonly SpriteSheetDef[] = [
  { key: 'tanner-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
  { key: 'tanner-walk', animation: 'walk', frames: 6, fps: WALK_FPS },
  ...armedSheets('tanner'),
  { key: 'tanner-push', animation: 'push', frames: 4, fps: PUSH_FPS },
  { key: 'tanner-push-armed', animation: 'push-armed', frames: 4, fps: PUSH_FPS },
  { key: 'tanner-pull-armed', animation: 'pull-armed', frames: 4, fps: PUSH_FPS },
  // Lifting and carrying: he puts the sword and shield away to use both hands.
  { key: 'tanner-lift', animation: 'lift', frames: 4, fps: LIFT_FPS, once: true },
  { key: 'tanner-carry', animation: 'carry', frames: 6, fps: WALK_FPS },
  itemHoldSheet('tanner'),
  { key: 'oliver-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
  { key: 'oliver-walk', animation: 'walk', frames: 6, fps: WALK_FPS },
  ...armedSheets('oliver'),
  { key: 'oliver-dash', animation: 'dash', frames: 3, fps: DASH_FPS, once: true },
  { key: 'oliver-dash-armed', animation: 'dash-armed', frames: 3, fps: DASH_FPS, once: true },
  itemHoldSheet('oliver'),
  { key: 'grandpa-bramble-idle', animation: 'idle', frames: 4, fps: IDLE_FPS },
  { key: 'grandpa-bramble-talk', animation: 'talk', frames: 4, fps: TALK_FPS },
  ...villagerSheets('farmer'),
  ...villagerSheets('baker'),
  ...villagerSheets('shopkeeper'),
  // Pip stands about nervously rather than calmly.
  { key: 'pip-nervous-idle', animation: 'nervous-idle', frames: 4, fps: IDLE_FPS },
  { key: 'pip-talk', animation: 'talk', frames: 4, fps: TALK_FPS },
  // The farmer's runaway chicken (Quest 1) and the calm brown hens in the coop.
  { key: CHICKEN_SHEETS.idle, animation: 'idle', frames: 4, fps: CHICKEN_FPS.idle },
  { key: CHICKEN_SHEETS.walk, animation: 'walk', frames: 4, fps: CHICKEN_FPS.walk },
  { key: CHICKEN_SHEETS.run, animation: 'run', frames: 4, fps: CHICKEN_FPS.run },
  {
    key: CHICKEN_SHEETS.caught,
    animation: 'caught',
    frames: 2,
    fps: CHICKEN_FPS.caught,
    directions: FACES_VIEWER,
  },
  {
    key: CHICKEN_SHEETS.coughKey,
    animation: 'cough-key',
    frames: 4,
    fps: CHICKEN_FPS.coughKey,
    directions: FACES_VIEWER,
    once: true,
  },
  // Pebble Cove's crabs and gull (assets-source/objects/critters/make.py).
  {
    key: CRAB_SHEETS.idle,
    animation: 'idle',
    frames: 2,
    fps: CRITTER_FPS.crabIdle,
    directions: FACES_VIEWER,
  },
  {
    key: CRAB_SHEETS.scuttle,
    animation: 'scuttle',
    frames: 4,
    fps: CRITTER_FPS.crabScuttle,
    directions: FACES_VIEWER,
  },
  {
    key: GULL_SHEETS.idle,
    animation: 'idle',
    frames: 1,
    fps: CRITTER_FPS.gullIdle,
    directions: FACES_SIDEWAYS,
  },
  {
    key: GULL_SHEETS.fly,
    animation: 'fly',
    frames: 4,
    fps: CRITTER_FPS.gullFly,
    directions: FACES_SIDEWAYS,
  },
  // Morty in the hat he saved for the festival (assets-source/objects/festival/hat.py).
  { key: 'morty-festival-float-idle', animation: 'float-idle', frames: 4, fps: IDLE_FPS },
  { key: 'morty-festival-float', animation: 'float', frames: 6, fps: WALK_FPS },
  {
    key: 'morty-festival-cast-spell',
    animation: 'cast-spell',
    frames: 5,
    fps: TALK_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  {
    key: 'morty-festival-happy',
    animation: 'happy',
    frames: 3,
    fps: IDLE_FPS,
    directions: FACES_VIEWER,
  },
  { key: 'chicken-brown-idle', animation: 'idle', frames: 4, fps: CHICKEN_FPS.idle },
  {
    key: 'slime-idle',
    animation: 'idle',
    frames: 4,
    fps: SLIME_IDLE_FPS,
    directions: FACES_VIEWER,
  },
  {
    key: 'slime-move',
    animation: 'move',
    frames: 4,
    fps: SLIME_MOVE_FPS,
    directions: FACES_VIEWER,
  },
  {
    key: 'slime-hurt',
    animation: 'hurt',
    frames: 2,
    fps: SLIME_HURT_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  // The thorn snapper (Dungeon 1): four ways, except lying on its back and getting up.
  { key: 'thorn-snapper-idle', animation: 'idle', frames: 4, fps: SNAPPER_FPS.idle },
  { key: 'thorn-snapper-walk', animation: 'walk', frames: 6, fps: SNAPPER_FPS.walk },
  { key: 'thorn-snapper-snap', animation: 'snap', frames: 4, fps: SNAPPER_FPS.snap, once: true },
  { key: 'thorn-snapper-hide', animation: 'hide', frames: 3, fps: SNAPPER_FPS.hide, once: true },
  {
    key: 'thorn-snapper-flipped',
    animation: 'flipped',
    frames: 4,
    fps: SNAPPER_FPS.flipped,
    directions: FACES_VIEWER,
  },
  {
    key: 'thorn-snapper-flip-back',
    animation: 'flip-back',
    frames: 3,
    fps: SNAPPER_FPS.flipBack,
    directions: FACES_VIEWER,
    once: true,
  },
  // The puffshroom (Dungeon 1) and its spore cloud (assets-source/puffshroom/pack.py); the
  // cloud's frames are picked by its age (systems/spores.ts), not played as an animation.
  ...(
    [
      ['idle', 4, PUFFSHROOM_FPS.idle, false],
      ['walk', 7, PUFFSHROOM_FPS.walk, false],
      ['hurt', 5, PUFFSHROOM_FPS.hurt, true],
      ['puff', 7, PUFFSHROOM_FPS.puff, true],
    ] as const
  ).map(([animation, frames, fps, once]) => ({
    key: `puffshroom-${animation}`,
    animation,
    frames,
    fps,
    directions: FACES_VIEWER,
    once,
  })),
  // Dungeon 2 (assets-source/pack-d2-enemies.py): the Gloom slime and the small one it splits
  // into, the rock beetle (four ways but dizzy; again with its shell broken) and the bats.
  ...['gloom-slime', 'gloom-slime-small'].flatMap((who) =>
    (
      [
        ['idle', 4, SLIME_IDLE_FPS, false],
        ['move', 4, SLIME_MOVE_FPS, false],
        ['hurt', 2, SLIME_HURT_FPS, true],
      ] as const
    ).map(([animation, frames, fps, once]) => ({
      key: `${who}-${animation}`,
      animation,
      frames,
      fps,
      directions: FACES_VIEWER,
      once,
    })),
  ),
  ...['rock-beetle', 'rock-beetle-broken'].flatMap((who) =>
    (
      [
        ['idle', 1, BEETLE_FPS.idle, false, undefined],
        ['walk', 6, BEETLE_FPS.walk, false, undefined],
        ['scrape', 4, BEETLE_FPS.scrape, false, undefined],
        ['hurt', 4, BEETLE_FPS.hurt, true, undefined],
        ['dizzy', 6, BEETLE_FPS.dizzy, false, FACES_VIEWER],
      ] as const
    ).map(([animation, frames, fps, once, directions]) => ({
      key: `${who}-${animation}`,
      animation,
      frames,
      fps,
      once,
      ...(directions ? { directions } : {}),
    })),
  ),
  ...['crystal-bat', 'dusk-bat'].flatMap((who) =>
    (
      [
        ['fly', 4, BAT_FPS.fly, false],
        ['wake', 5, BAT_FPS.wake, true],
        ['sleep', 1, BAT_FPS.sleep, false],
        ['hurt', 4, BAT_FPS.hurt, true],
      ] as const
    ).map(([animation, frames, fps, once]) => ({
      key: `${who}-${animation}`,
      animation,
      frames,
      fps,
      directions: FACES_VIEWER,
      once,
    })),
  ),
  // The fog wisp (assets-source/fog-wisp/pack.py): one swirling drift loop that blinks.
  {
    key: 'fog-wisp-drift',
    animation: 'drift',
    frames: 8,
    fps: WISP_DRIFT_FPS,
    directions: FACES_VIEWER,
  },
  // The storm puff (assets-source/storm-puff/pack.py), facing the viewer only.
  ...(
    [
      ['hover', 8, STORM_PUFF_FPS.hover, false],
      ['charge', 6, STORM_PUFF_FPS.charge, true],
      ['hurt', 4, STORM_PUFF_FPS.hurt, true],
    ] as const
  ).map(([animation, frames, fps, once]) => ({
    key: `storm-puff-${animation}`,
    animation,
    frames,
    fps,
    directions: FACES_VIEWER,
    once,
  })),
  {
    key: SPORE_TEXTURE,
    animation: 'cloud',
    frames: SPORE_FRAMES,
    fps: 1,
    directions: FACES_VIEWER,
  },
  {
    key: 'item-sword-and-shield-shine',
    animation: 'shine',
    frames: 4,
    fps: PICKUP_SHINE_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  // Glow Stones 1 and 2 lying on the ground (assets-source/objects/glow-stones/crystals.py).
  {
    key: 'glow-stone-1-glow',
    animation: 'glow',
    frames: 9,
    fps: GLOW_STONE_GLOW_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  {
    key: 'glow-stone-2-glow',
    animation: 'glow',
    frames: 9,
    fps: GLOW_STONE_GLOW_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  { key: TORCH_LIT, animation: 'lit', frames: 4, fps: TORCH_FPS, directions: FACES_VIEWER },
  { key: FIREFLY_SHEET, animation: 'glow', frames: 4, fps: FIREFLY_FPS, directions: FACES_VIEWER },
  // The Hero's Shrine's windows glowing, locked and open (assets-source/buildings/shrine_sheets.py).
  ...Object.values(SHRINE_SHEETS).map((key): SpriteSheetDef => ({
    key,
    animation: 'glow',
    frames: SHRINE_FRAMES,
    fps: SHRINE_FPS,
    directions: FACES_VIEWER,
  })),
  // The thorn bush rustling (assets-source/objects/thorn-bush/pack.py).
  {
    key: THORN_BUSH_SHEET,
    animation: 'sway',
    frames: 4,
    fps: THORN_BUSH_FPS,
    directions: FACES_VIEWER,
  },
  // Crossed roots over a dungeon doorway, ivy rustling (assets-source/objects/door-vines/pack.py).
  {
    key: DOOR_ROOTS_SHEET,
    animation: 'sway',
    frames: 4,
    fps: DOOR_ROOTS_FPS,
    directions: FACES_VIEWER,
  },
  // A rolling log, one strip per way it rolls (assets-source/objects/log/paint.py).
  { key: LOG_TEXTURE, animation: 'roll', frames: 4, fps: LOG_FPS },
  // The boomerang spinning in flight (assets-source/items/boomerang/mine/preview.py).
  {
    key: BOOMERANG_TEXTURE,
    animation: 'spin',
    frames: BOOMERANG_FRAMES,
    fps: BOOMERANG_FPS,
    directions: FACES_VIEWER,
  },
  // King Croakwart, 64x64 frames (assets-source/king-croakwart/pack.py).
  ...(
    [
      ['idle', 4, CROAKWART_FPS.idle, false],
      ['crouch', 4, CROAKWART_FPS.crouch, true],
      ['land', 4, CROAKWART_FPS.land, true],
      ['puff', 5, CROAKWART_FPS.puff, true],
      ['deflate', 3, CROAKWART_FPS.puff, true],
      ['tongue', 6, CROAKWART_FPS.tongue, true],
      ['dizzy', 4, CROAKWART_FPS.dizzy, false],
      ['hurt', 4, CROAKWART_FPS.hurt, true],
      ['defeated', 8, CROAKWART_FPS.defeated, true],
    ] as const
  ).map(([animation, frames, fps, once]) => ({
    key: `croakwart-${animation}`,
    animation,
    frames,
    fps,
    directions: FACES_VIEWER,
    once,
  })),
  // The Gloom Knight, 64x56 frames, and his fog, 40x40 (assets-source/gloom-knight/pack.py).
  ...(
    [
      ['idle', 1, 1, false],
      ['walk', 6, GLOOM_KNIGHT_FPS.walk, false],
      ['raise', 4, GLOOM_KNIGHT_FPS.raise, true],
      ['chop', 2, GLOOM_KNIGHT_FPS.chop, true],
      ['stuck', 2, GLOOM_KNIGHT_FPS.stuck, false],
      ['pull', 3, GLOOM_KNIGHT_FPS.pull, true],
    ] as const
  ).map(([animation, frames, fps, once]) => ({
    key: `gloom-knight-${animation}`,
    animation,
    frames,
    fps,
    once,
  })),
  {
    key: 'gloom-knight-fog',
    animation: 'fog',
    frames: 8,
    fps: GLOOM_KNIGHT_FPS.fog,
    directions: FACES_VIEWER,
  },
  // Rocktopus: 80x64 body frames, 68x68 tentacle frames (assets-source/rocktopus/pack.py).
  ...(
    [
      ['rocktopus-idle', 'idle', 1, 1, false],
      ['rocktopus-hurt', 'hurt', 4, 16, true],
      ['rocktopus-dizzy', 'dizzy', 2, 3, false],
      ['rocktopus-defeated', 'defeated', 8, 8, true],
      ['rocktopus-tentacle-wiggle', 'wiggle', 6, 8, false],
      ['rocktopus-tentacle-slam', 'slam', 6, 20, true],
      ['dizzy-stars', 'spin', 4, 8, false],
    ] as const
  ).map(([key, animation, frames, fps, once]) => ({
    key,
    animation,
    frames,
    fps,
    directions: FACES_VIEWER,
    once,
  })),
  // Morty Muks (the Prologue's storm cutscene and his boss fight).
  { key: 'morty-float-idle', animation: 'float-idle', frames: 4, fps: IDLE_FPS },
  { key: 'morty-float', animation: 'float', frames: 6, fps: WALK_FPS },
  { key: 'morty-cast-spell', animation: 'cast-spell', frames: 5, fps: TALK_FPS, once: true },
  { key: 'morty-grumpy-stomp', animation: 'grumpy-stomp', frames: 4, fps: TALK_FPS },
  { key: 'morty-summon-gloom', animation: 'summon-gloom', frames: 5, fps: TALK_FPS, once: true },
  { key: 'morty-hurt', animation: 'hurt', frames: 2, fps: IDLE_FPS },
  { key: 'morty-poof', animation: 'poof', frames: 4, fps: TALK_FPS, once: true },
  {
    key: 'morty-defeated',
    animation: 'defeated',
    frames: 3,
    fps: IDLE_FPS,
    directions: FACES_VIEWER,
    once: true,
  },
  {
    key: 'morty-happy',
    animation: 'happy',
    frames: 3,
    fps: IDLE_FPS,
    directions: FACES_VIEWER,
  },
];

/** Sheets a boy switches to once he has the sword (`has_sword`). */
export interface ArmedSprites {
  idle: string;
  walk: string;
  swing: string;
  hurt: string;
  /** Throwing the boomerang. */
  throw: string;
  /** Blocking a magic bolt. */
  block: string;
  dash?: string;
  push?: string;
  /** Gripping and pulling a block (Dungeon 1, where the boys always have the sword). */
  pull?: string;
}

export interface CharacterSprite {
  idle: string;
  walk?: string;
  /** Plays while this character's dialogue line is typing out. */
  talk?: string;
  /** Only the boy who can dash has this. */
  dash?: string;
  /** Only the boy who can push blocks has this. */
  push?: string;
  /** Only the boy who lifts rocks and pots: raising it, then walking with it overhead. */
  lift?: string;
  carry?: string;
  armed?: ArmedSprites;
  /** Holding a treasure up (faces the viewer only). */
  itemHold?: string;
  /** Pixel row inside the 32x32 frame where the feet touch the ground (used as the origin). */
  feetY: number;
}

function armed(boy: string): ArmedSprites {
  return {
    idle: `${boy}-idle-armed`,
    walk: `${boy}-walk-armed`,
    swing: `${boy}-sword-swing-armed`,
    hurt: `${boy}-hurt-armed`,
    throw: `${boy}-throw-armed`,
    block: `${boy}-shield-raise-armed`,
  };
}

export const CHARACTER_SPRITES = {
  tanner: {
    idle: 'tanner-idle',
    walk: 'tanner-walk',
    armed: { ...armed('tanner'), push: 'tanner-push-armed', pull: 'tanner-pull-armed' },
    push: 'tanner-push',
    lift: 'tanner-lift',
    carry: 'tanner-carry',
    itemHold: 'tanner-item-hold',
    feetY: 27,
  },
  oliver: {
    idle: 'oliver-idle',
    walk: 'oliver-walk',
    armed: { ...armed('oliver'), dash: 'oliver-dash-armed' },
    dash: 'oliver-dash',
    itemHold: 'oliver-item-hold',
    feetY: 27,
  },
  // Grandpa is taller than the boys (hat and walking stick), so his feet sit lower.
  'grandpa-bramble': { idle: 'grandpa-bramble-idle', talk: 'grandpa-bramble-talk', feetY: 30 },
  farmer: { idle: 'farmer-idle', talk: 'farmer-talk', feetY: 31 },
  baker: { idle: 'baker-idle', talk: 'baker-talk', feetY: 31 },
  shopkeeper: { idle: 'shopkeeper-idle', talk: 'shopkeeper-talk', feetY: 30 },
  pip: { idle: 'pip-nervous-idle', talk: 'pip-talk', feetY: 31 },
  // A calm hen pecking in the coop; she only stands about.
  /** The farmer's runaway chicken, standing still for once (the festival). */
  chicken: { idle: CHICKEN_SHEETS.idle, feetY: CHICKEN_FEET_Y },
  'chicken-brown': { idle: 'chicken-brown-idle', feetY: CHICKEN_FEET_Y },
  // Morty's huge hat fills the frame; he floats, so his "feet" are the bottom of his cape.
  morty: { idle: 'morty-float-idle', walk: 'morty-float', feetY: 31 },
  'morty-festival': {
    idle: 'morty-festival-float-idle',
    walk: 'morty-festival-float',
    feetY: 31,
  },
} as const satisfies Record<string, CharacterSprite>;

export type CharacterId = keyof typeof CHARACTER_SPRITES;

export function animationKey(sheet: string, facing: Facing): string {
  return `${sheet}-${facing}`;
}
