import { CRUMBLE_LOOKS, DEFAULT_CRUMBLE_LOOK, type CrumbleLook } from '../data/crumble';
import type { CrumbleSpot } from './crumble';
import type { Facing } from '../components/movement';
import type { Rect } from './combat';
import type { Point } from './dash';
import { CHARACTER_SPRITES, type CharacterId } from '../data/sprites';
import { DIALOGUES, type DialogueId } from '../data/dialogue';
import { ENEMIES, type EnemyId } from '../data/enemies';
import { PICKUPS, type PickupDef, type PickupId } from '../data/pickups';
import {
  DEFAULT_CHEST_SIZE,
  isChestSize,
  type ChestContents,
  type ChestSize,
} from '../data/chests';
import { BOY_BODY_HEIGHT, BOY_BODY_WIDTH } from '../data/constants';
import { isFlagName, type FlagName } from '../data/flags';
import { isItemId } from '../data/items';
import { MAPS, dungeonOf, isMapKey, type MapKey } from '../data/maps';
import { GLOW_COLORS, GLOW_SIZES, type GlowColor, type GlowSize } from '../data/lighting';
import { CRYSTAL_LOOKS, DEFAULT_CRYSTAL_LOOK, type CrystalLook } from '../data/crystals';
import { parseTorchList, torchFlagName } from './torches';
import {
  BLOCK_LOOKS,
  DEFAULT_BLOCK_LOOK,
  DEFAULT_GATE_LOOK,
  GATE_LOOKS,
  type BlockLook,
  type GateLook,
} from '../data/blocks';
import { isHintId, type HintId } from '../data/hints';
import { LIFTABLE_LOOKS, type LiftableLook } from '../data/liftables';
import { isTileAligned, tileAtBase } from './vines';
import type { BoltStatueSpot } from './bolts';
import { railProblem, type Rail, type RailPoints } from './rails';
import { DEFAULT_VINE_LOOK, VINE_LOOKS, type VineLook } from '../data/vines';
import { isUpDown, type LogLane } from './logs';
import { LOG_LENGTH } from '../data/logs';
import {
  CRACKED_LOOKS,
  DEFAULT_CRACKED_LOOK,
  type CrackedLook,
  type CrackedLookDef,
} from '../data/bombs';
import type { FogWallSpot } from './fogWalls';
import { FOG_LOOK } from '../data/fog';
import { FIREFLY_KINDS, type FireflyKind } from '../data/fireflies';
import { isFireflyFlag } from './fireflies';
import { isHeartPieceFlag } from './heartPieces';
import { CRITTER_KINDS, type CritterKind } from '../data/critters';
import { KEY_DOOR_DIALOGUE, LOCK_LOOKS, type LockLook } from '../data/locks';
import type { LockOpener } from './keys';

/** The parts of a Tiled JSON map (.tmj) the game reads. */
export interface TiledProperty {
  name: string;
  type?: string;
  value: unknown;
}

export interface TiledObject {
  id: number;
  name: string;
  /** Tiled 1.9 wrote the object's class as `class`; 1.10+ writes `type`. */
  type?: string;
  class?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  point?: boolean;
  /** A polyline's points, relative to the object's x and y (rails). */
  polyline?: { x: number; y: number }[];
  properties?: TiledProperty[];
}

export interface TiledLayer {
  name: string;
  type: string;
  width?: number;
  height?: number;
  /** Tile layers: global tile ids row by row, 0 = empty. */
  data?: number[];
  objects?: TiledObject[];
}

export interface TiledMap {
  /** Map properties (Map > Map Properties in Tiled), e.g. `dark`. */
  properties?: TiledProperty[];
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
}

/** Layer names, bottom to top (CLAUDE.md map conventions). */
export const MAP_LAYERS = ['Ground', 'Decor', 'Collision', 'Objects', 'Above'] as const;

const FACINGS: readonly Facing[] = ['up', 'down', 'left', 'right'];
const DEFAULT_FACING: Facing = 'down';

/**
 * Positions are in px. Spawns, NPCs and enemies are placed by their feet, pickups by their
 * centre, chests by the middle of their bottom edge.
 */
export interface Spawn {
  name: string;
  x: number;
  y: number;
  facing: Facing;
}

export interface Door {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  targetMap: MapKey;
  targetSpawn: string;
  /**
   * A wide open edge (Tiled `keeps_place`): the boys come out at the same spot along the
   * door named like the target spawn, instead of all at the spawn itself.
   */
  keepsPlace?: true;
}

export interface NpcSpot {
  character: CharacterId;
  dialogueId?: DialogueId;
  facing: Facing;
  x: number;
  y: number;
}

export interface EnemySpot {
  enemyId: EnemyId;
  /** Only there once this flag is set (e.g. slimes come out once the boys have a sword). */
  needsFlag?: FlagName;
  /** Gone for good once this flag is set (a boss, once his dungeon is cleared). */
  untilFlag?: FlagName;
  x: number;
  y: number;
}

export interface PickupSpot {
  pickupId: PickupId;
  /** Set once it's picked up, so it's gone for good (a small key lying in a room). */
  flag?: FlagName;
  /** Only there once this flag is set (a boss's reward, once he's beaten). */
  needsFlag?: FlagName;
  /** Comes back this long after it's taken, while the boys are still in the room. */
  respawnMs?: number;
  /** Stuck fast: the boys can take it, but the boomerang can't fetch it. */
  wedged?: true;
  x: number;
  y: number;
}

/** Whether a spot with `needs_flag` / `until_flag` is in the room for these flags. */
export function spotShows(
  { needsFlag, untilFlag }: { needsFlag?: FlagName; untilFlag?: FlagName },
  has: (flag: FlagName) => boolean,
): boolean {
  return (
    (needsFlag === undefined || has(needsFlag)) && (untilFlag === undefined || !has(untilFlag))
  );
}

/**
 * A chest. Its flag is set once it's opened, so it stays open (and empty) for good. With
 * torches listed it stays hidden until all of them are lit.
 */
export interface ChestSpot {
  flag: FlagName;
  needsTorches: FlagName[];
  size: ChestSize;
  contents: ChestContents;
  x: number;
  y: number;
}

/**
 * A floor switch (one tile). Blocks on every switch of a flag set that flag. A `hidden`
 * switch isn't drawn: it just marks where a boulder stays once pushed out of the way.
 */
export interface SwitchSpot {
  flag: FlagName;
  hidden: boolean;
  /**
   * A timed switch: either boy stepping on it opens its gates for this long (its flag is
   * never set). Blocks don't press it.
   */
  timerMs?: number;
  x: number;
  y: number;
}

/** A rail (a mine cart's path). `drawn` false when the map's own tiles show the rails. */
export interface RailSpot extends Rail {
  drawn: boolean;
}

/** A lever by the rails: a hit flips its points, back again after `timerMs` if it has one. */
export interface LeverSpot {
  points: string;
  timerMs?: number;
  x: number;
  y: number;
}

/**
 * A glow-bulb orb on a pedestal (placed by the middle of its base), switched on by a hit.
 * Without `timerMs` it sets its flag for good; with it, its gates open for that long.
 */
export interface OrbSpot {
  flag: FlagName;
  timerMs?: number;
  /** A storm crystal: only a bolt bounced off the shield lights it (docs/plans/dungeon-3.md 2.2). */
  needsBolt?: true;
  /** Drawn as a lever, which swings over when it's hit (an orb without this is a glow bulb). */
  look?: 'lever';
  x: number;
  y: number;
}

/** A heavy block (its look says how many tiles across). With a `flag`, it starts on that switch once solved. */
export interface BlockSpot {
  flag?: FlagName;
  look: BlockLook;
  x: number;
  y: number;
}

/** A rock or pot Tanner can lift and throw, placed by the middle of its base. */
export interface LiftableSpot {
  look: LiftableLook;
  x: number;
  y: number;
}

/**
 * A vine wall: one or more tiles, each cut by one sword hit. Cut vines grow back when the
 * room is entered again, unless the vine has a flag (set once every tile is cut).
 */
export interface VineSpot extends Rect {
  flag?: FlagName;
  look: VineLook;
}

/**
 * A wall a bomb blast breaks (Tiled `cracked`, tile-aligned): once it does, its flag is set
 * and it's gone for good.
 */
export interface CrackedSpot extends Rect {
  flag: FlagName;
  look: CrackedLook;
}

/**
 * A boulder a bomb blast breaks (Tiled `boulder`, at the middle of its base). With a flag
 * it stays broken; without one it's back when the room loads.
 */
export interface BoulderSpot {
  flag?: FlagName;
  x: number;
  y: number;
}

/** A pit the boys can't walk over but Oliver can dash across. */
export interface GapSpot extends Rect {
  /** False when the map's own tiles show the gap (e.g. a creek), so no pit is drawn. */
  drawn: boolean;
  /** Water: whatever comes down in it makes a splash. */
  water?: true;
}

/**
 * An area that does something once, the first time the leader steps in: says a
 * conversation and/or shows control hints. Its flag is set straight away so it never
 * happens again.
 */
export interface TriggerSpot extends Rect {
  flag: FlagName;
  dialogueId?: DialogueId;
  hints: HintId[];
  /** Waits until this flag is set before it can happen. */
  needsFlag?: FlagName;
}

/** Something drawn on the tiles that the boys can look at with Interact (a sign, a telescope). */
export interface InspectSpot extends Rect {
  dialogueId: DialogueId;
  /** Gone once this flag is set (a line about fog that has since lifted). */
  untilFlag?: FlagName;
}

/** A crab's strip of sand (it keeps to the middle row of it), or a gull's perch. */
export type CritterSpot = { kind: 'crab'; area: Rect } | { kind: 'gull'; x: number; y: number };

/** A barrier that is gone once its flag is set. */
export interface GateSpot extends Rect {
  flag: FlagName;
  look: GateLook;
  /** Once this flag is set (e.g. the chest behind a timed gate), the gate stays open. */
  staysOpenFlag?: FlagName;
}

/**
 * A barrier that shuts while the room's enemies are about and opens for good (its flag)
 * once they are all beaten. With no enemies in the room it isn't there at all.
 */
export interface ClearGateSpot extends Rect {
  flag: FlagName;
  look: GateLook;
}

/**
 * A locked door, opened for good (its flag) by Interact once the team owns its item, or
 * with one of the dungeon's small keys (Tiled `key: small`), which it uses up.
 */
export interface LockSpot {
  look: LockLook;
  flag: FlagName;
  opener: LockOpener;
  /** Said when the boys try it without the item or a key. */
  dialogueId: DialogueId;
  /** Said once it swings open. */
  openedDialogueId?: DialogueId;
  /** The middle of the picture's bottom edge, where it stands on the ground. */
  x: number;
  y: number;
}

/** A pedestal holding a pickup's items until the boys take them with Interact. */
export interface PedestalSpot {
  pickupId: PickupId;
  /** Said after the boys hold up what they took. */
  dialogueId?: DialogueId;
  x: number;
  y: number;
}

/** A barrier that is gone once every torch it lists is lit. */
export interface TorchGateSpot extends Rect {
  torches: FlagName[];
  look: GateLook;
}

/** A torch, placed by the middle of its base. Its name in Tiled is its id within the room. */
export interface TorchSpot {
  name: string;
  /** Set once it's lit: torch_<map>_<name>. */
  flag: FlagName;
  x: number;
  y: number;
}

/**
 * A torch that can go out: it burns when the room loads, a gust (or Morty) blows it out, and the
 * lantern lights it again. Nothing is saved.
 */
export interface RelightTorchSpot {
  name: string;
  x: number;
  y: number;
}

/** A gust of wind: the leader stepping into it blows out these relightable torches, by name. */
export interface GustSpot extends Rect {
  torches: string[];
}

/**
 * A Quest 2 firefly. A `fast` one roams `area` (a Tiled rectangle) and starts in its middle;
 * a `rock` one hides under the rock at its point; a `high` one hovers over its point.
 */
export interface FireflySpot {
  kind: FireflyKind;
  /** Set once it's in the jar: firefly_<map>_<what>. */
  flag: FlagName;
  x: number;
  y: number;
  area?: Rect;
}

/** A small coloured light on any object with a `glow` property (a point, or a shape's middle). */
export interface GlowSpot {
  color: GlowColor;
  size: GlowSize;
  x: number;
  y: number;
}

export interface RoomObjects {
  spawns: Spawn[];
  doors: Door[];
  npcs: NpcSpot[];
  enemies: EnemySpot[];
  pickups: PickupSpot[];
  chests: ChestSpot[];
  /** Pits that stop walking but can be dashed over. */
  gaps: GapSpot[];
  blocks: BlockSpot[];
  switches: SwitchSpot[];
  orbs: OrbSpot[];
  boltStatues: BoltStatueSpot[];
  gates: GateSpot[];
  clearGates: ClearGateSpot[];
  /** Walls of Gloom fog: gone once their flag is set, if they have one. */
  fogWalls: FogWallSpot[];
  torches: TorchSpot[];
  relightTorches: RelightTorchSpot[];
  gusts: GustSpot[];
  torchGates: TorchGateSpot[];
  glows: GlowSpot[];
  /** Crystal clusters, placed by the middle of their base. Their glows are in `glows`. */
  crystals: { look: CrystalLook; x: number; y: number }[];
  /** Rocks and pots Tanner lifts; they come back each time the room is loaded. */
  liftables: LiftableSpot[];
  vines: VineSpot[];
  /** Walls and boulders a bomb blast breaks. */
  cracked: CrackedSpot[];
  boulders: BoulderSpot[];
  /** Floor that cracks and falls into a pit once the leader steps on it. */
  crumbles: CrumbleSpot[];
  /** Mine carts (their tile middles, on a rail), the rails, the points and the levers. */
  carts: { x: number; y: number }[];
  rails: RailSpot[];
  railPoints: RailPoints[];
  levers: LeverSpot[];
  /** Lanes rolling logs cross again and again. */
  logs: LogLane[];
  /**
   * Solid ground low enough to fly over (water): the boomerang passes over it, where a
   * wall would turn it back.
   */
  flyovers: Rect[];
  /** Floor holes a boss's tentacles come up through (Rocktopus), by their middle. */
  tentacleHoles: Point[];
  triggers: TriggerSpot[];
  inspects: InspectSpot[];
  /** Harmless animals: crabs and gulls (src/data/critters.ts). */
  critters: CritterSpot[];
  /** Areas a runaway chicken roams (docs/STORY.md Quest 1). */
  chickens: Rect[];
  fireflies: FireflySpot[];
  locks: LockSpot[];
  pedestals: PedestalSpot[];
}

/** A map read and checked, ready for the World scene. */
export interface Room {
  key: MapKey;
  tileSize: number;
  widthPx: number;
  heightPx: number;
  /** Collision layer by [row][column]; 0 = walkable. */
  collision: number[][];
  /** docs/STORY.md: dark rooms need the Lantern to enter, and are lit only by it and torches. */
  dark: boolean;
  /**
   * Evening outdoors (Firefly Meadow): a light blue shade over the map, which fireflies and
   * other glows light up. Unlike `dark`, it needs no lantern.
   */
  dusk: boolean;
  /**
   * Gloom haze outdoors (Foggy Pass): a purple-grey shade over the map that the boys' lantern
   * clears a circle in, so it shows where blows can land on a fog wisp.
   */
  mist: boolean;
  /** A festival night: a deep blue shade that the map's glows light up. Needs no lantern. */
  evening: boolean;
  /**
   * A lit room with relightable torches: the Gloom comes in while any of them is out, and lifts
   * once they all burn again. Like a dark room, it needs the Lantern.
   */
  gloom: boolean;
  objects: RoomObjects;
  defaultSpawn: Spawn;
}

function fail(where: string, message: string): never {
  throw new Error(`${where}: ${message}`);
}

function findLayer(map: TiledMap, name: string, mapName: string): TiledLayer {
  return map.layers.find((l) => l.name === name) ?? fail(mapName, `missing layer ${name}`);
}

/** Reads one object's string property, checking it against the allowed values when given. */
function stringProp<T extends string>(
  obj: TiledObject,
  name: string,
  where: string,
  allowed?: (value: string) => value is T,
): T | undefined {
  const value = obj.properties?.find((p) => p.name === name)?.value;
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') fail(where, `${name} must be text`);
  if (allowed && !allowed(value)) fail(where, `unknown ${name} "${value}"`);
  return value as T;
}

/** Reads one object's bool property, if it has one. */
function boolProp(obj: TiledObject, name: string, where: string): boolean | undefined {
  const value = obj.properties?.find((p) => p.name === name)?.value;
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') fail(where, `${name} must be a bool`);
  return value;
}

/** Reads one object's whole-number property (above 0), if it has one. */
function countProp(obj: TiledObject, name: string, where: string): number | undefined {
  const value = obj.properties?.find((p) => p.name === name)?.value;
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    fail(where, `${name} must be a whole number above 0`);
  }
  return value;
}

function requiredProp<T extends string>(
  obj: TiledObject,
  name: string,
  where: string,
  allowed?: (value: string) => value is T,
): T {
  return stringProp(obj, name, where, allowed) ?? fail(where, `needs a ${name} property`);
}

const isFacing = (v: string): v is Facing => (FACINGS as readonly string[]).includes(v);
const isCharacter = (v: string): v is CharacterId => Object.hasOwn(CHARACTER_SPRITES, v);
const isDialogue = (v: string): v is DialogueId => Object.hasOwn(DIALOGUES, v);
const isEnemy = (v: string): v is EnemyId => Object.hasOwn(ENEMIES, v);
const isPickup = (v: string): v is PickupId => Object.hasOwn(PICKUPS, v);
const isGlowColor = (v: string): v is GlowColor => Object.hasOwn(GLOW_COLORS, v);
const isGlowSize = (v: string): v is GlowSize => (GLOW_SIZES as readonly string[]).includes(v);
const isBlockLook = (v: string): v is BlockLook => Object.hasOwn(BLOCK_LOOKS, v);
const isLiftableLook = (v: string): v is LiftableLook => Object.hasOwn(LIFTABLE_LOOKS, v);
const isGateLook = (v: string): v is GateLook => Object.hasOwn(GATE_LOOKS, v);
const isLockLook = (v: string): v is LockLook => Object.hasOwn(LOCK_LOOKS, v);
const isVineLook = (v: string): v is VineLook => Object.hasOwn(VINE_LOOKS, v);
const isCrumbleLook = (v: string): v is CrumbleLook => Object.hasOwn(CRUMBLE_LOOKS, v);
const isCrackedLook = (v: string): v is CrackedLook => Object.hasOwn(CRACKED_LOOKS, v);
const isCrystalLook = (v: string): v is CrystalLook => Object.hasOwn(CRYSTAL_LOOKS, v);

/** The area moved to whole pixels (Tiled drags objects to fractions of one). */
function roundRect({ x, y, width, height }: Rect): Rect {
  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
  };
}

/** A rectangle object's area; points and zero-sized shapes are a mistake in the map. */
function isFireflyKind(value: string): value is FireflyKind {
  return (FIREFLY_KINDS as readonly string[]).includes(value);
}

function isCritterKind(value: string): value is CritterKind {
  return (CRITTER_KINDS as readonly string[]).includes(value);
}

function rectOf(obj: TiledObject, where: string): Rect {
  const { x, y, width = 0, height = 0 } = obj;
  if (obj.point || width <= 0 || height <= 0)
    fail(where, `a ${obj.type || obj.class} must be a rectangle`);
  return { x, y, width, height };
}

/** A comma-separated list of hint ids ("swap_to_tanner, push"). */
function hintList(obj: TiledObject, where: string): HintId[] {
  const list = stringProp(obj, 'hints', where);
  if (list === undefined) return [];
  return list
    .split(',')
    .map((h) => h.trim())
    .filter((h) => h !== '')
    .map((h) => (isHintId(h) ? h : fail(where, `unknown hint "${h}"`)));
}

/** A shape's middle, or the point itself. */
function middleOf(obj: TiledObject): { x: number; y: number } {
  return { x: obj.x + (obj.width ?? 0) / 2, y: obj.y + (obj.height ?? 0) / 2 };
}

/** An object's `glow`, if it has one. */
function glowOf(obj: TiledObject, where: string): GlowSpot | undefined {
  const color = stringProp(obj, 'glow', where, isGlowColor);
  if (!color) return undefined;
  const size = stringProp(obj, 'glow_size', where, isGlowSize) ?? 'small';
  return { color, size, ...middleOf(obj) };
}

/** A statue fires along its `direction`, or `aims` at the leader: one or the other. */
function boltStatueOf(obj: TiledObject, where: string): BoltStatueSpot {
  const lane = stringProp(obj, 'direction', where, isFacing);
  const aims = boolProp(obj, 'aims', where) ?? false;
  if ((lane !== undefined) === aims)
    fail(where, 'a bolt_statue needs a direction or aims, not both');
  return {
    aim: lane ?? 'leader',
    intervalMs: countProp(obj, 'interval_ms', where) ?? fail(where, 'needs interval_ms'),
    offsetMs: countProp(obj, 'offset_ms', where),
    flag: stringProp(obj, 'flag', where, isFlagName),
    x: obj.x,
    y: obj.y,
  };
}

/** A chest holds an `item_id` or some `coins`, never both. */
function chestContents(obj: TiledObject, where: string): ChestContents {
  const item = stringProp(obj, 'item_id', where, isItemId);
  const coins = countProp(obj, 'coins', where);
  const smallKey = boolProp(obj, 'small_key', where) ?? false;
  if ([item, coins, smallKey || undefined].filter((v) => v).length > 1) {
    fail(where, 'a chest holds one of item_id, coins or small_key');
  }
  if (item) return { kind: 'item', item };
  if (coins) return { kind: 'coins', amount: coins };
  if (smallKey) return { kind: 'small_key' };
  return fail(where, 'a chest needs an item_id, coins or small_key property');
}

/**
 * What opens a `lock`: its `item_id`, or `key` `small` (one of the dungeon's small keys). A
 * key door says `key_door_locked` unless it names its own `dialogue_id`.
 */
function lockOpener(
  obj: TiledObject,
  where: string,
): { opener: LockOpener; dialogueId: DialogueId } {
  const item = stringProp(obj, 'item_id', where, isItemId);
  const key = stringProp(obj, 'key', where, (v): v is 'small' => v === 'small');
  if (item && key) fail(where, 'a lock opens with an item_id or a key, not both');
  const dialogueId = stringProp(obj, 'dialogue_id', where, isDialogue);
  if (key) return { opener: { kind: 'small_key' }, dialogueId: dialogueId ?? KEY_DOOR_DIALOGUE };
  if (!item) return fail(where, 'a lock needs an item_id or key small');
  return {
    opener: { kind: 'item', item },
    dialogueId: dialogueId ?? fail(where, 'needs dialogue_id'),
  };
}

/** What sort of thing opens a gate, so one flag never mixes two sorts. */
/** The one other look an orb has. */
function isLeverLook(look: string): look is 'lever' {
  return look === 'lever';
}

function openerKind(opener: SwitchSpot | OrbSpot): string {
  if ('hidden' in opener) return 'switch';
  return opener.needsBolt ? 'storm crystal' : 'orb';
}

/**
 * Turns a map's Objects layer into typed spawns, doors, NPCs, enemies, pickups, chests,
 * gaps, blocks, switches, gates, torches, glows, triggers and things to look at. Throws
 * with the map and object named if a value is missing or unknown, so a typo in Tiled
 * shows up straight away instead of as an empty room.
 */
export function parseRoomObjects(map: TiledMap, mapName: string): RoomObjects {
  const layer = findLayer(map, 'Objects', mapName);
  const out: RoomObjects = {
    spawns: [],
    doors: [],
    npcs: [],
    enemies: [],
    pickups: [],
    chests: [],
    gaps: [],
    blocks: [],
    switches: [],
    orbs: [],
    boltStatues: [],
    gates: [],
    clearGates: [],
    fogWalls: [],
    torches: [],
    relightTorches: [],
    gusts: [],
    torchGates: [],
    glows: [],
    crystals: [],
    liftables: [],
    vines: [],
    cracked: [],
    boulders: [],
    crumbles: [],
    carts: [],
    rails: [],
    railPoints: [],
    levers: [],
    logs: [],
    flyovers: [],
    tentacleHoles: [],
    triggers: [],
    inspects: [],
    critters: [],
    chickens: [],
    fireflies: [],
    locks: [],
    pedestals: [],
  };
  // `needs_torches` may name a torch placed later in the layer, so they're checked at the end.
  const torchNeeds: { names: string[]; where: string; flags: FlagName[] }[] = [];
  /** The flags of the torches an object lists, filled in once every torch is read. */
  const needsTorches = (obj: TiledObject, where: string): FlagName[] | undefined => {
    const list = stringProp(obj, 'needs_torches', where);
    if (list === undefined) return undefined;
    const names = parseTorchList(list);
    if (names.length === 0) fail(where, 'needs_torches lists no torches');
    const flags: FlagName[] = [];
    torchNeeds.push({ names, where, flags });
    return flags;
  };
  for (const obj of layer.objects ?? []) {
    const kind = obj.type || obj.class || '';
    const where = `${mapName} object ${obj.id} "${obj.name}"`;
    const { x, y } = obj;
    // Torches and crystals place their own light.
    const glow = kind === 'torch' || kind === 'crystal' ? undefined : glowOf(obj, where);
    if (glow) out.glows.push(glow);
    switch (kind) {
      case 'spawn':
        if (!obj.name) fail(where, 'a spawn needs a name');
        out.spawns.push({ name: obj.name, x, y, facing: facingOf(obj, where) });
        break;
      case 'door': {
        const width = obj.width ?? 0;
        const height = obj.height ?? 0;
        if (obj.point || width <= 0 || height <= 0) fail(where, 'a door must be a rectangle');
        out.doors.push({
          name: obj.name,
          x,
          y,
          width,
          height,
          targetMap: requiredProp(obj, 'target_map', where, isMapKey),
          targetSpawn: requiredProp(obj, 'target_spawn', where),
          ...(boolProp(obj, 'keeps_place', where) ? { keepsPlace: true as const } : {}),
        });
        break;
      }
      case 'gap':
        out.gaps.push({
          ...rectOf(obj, where),
          drawn: boolProp(obj, 'drawn', where) ?? true,
          ...(boolProp(obj, 'water', where) ? { water: true as const } : {}),
        });
        break;
      case 'block':
        out.blocks.push({
          flag: stringProp(obj, 'flag', where, isFlagName),
          look: stringProp(obj, 'look', where, isBlockLook) ?? DEFAULT_BLOCK_LOOK,
          x,
          y,
        });
        break;
      case 'switch': {
        const hidden = boolProp(obj, 'hidden', where) ?? false;
        const timerMs = countProp(obj, 'timer_ms', where);
        if (hidden && timerMs) fail(where, 'a timed switch has to be seen, so it cannot be hidden');
        out.switches.push({
          flag: requiredProp(obj, 'flag', where, isFlagName),
          hidden,
          timerMs,
          x,
          y,
        });
        break;
      }
      case 'orb':
        out.orbs.push({
          flag: requiredProp(obj, 'flag', where, isFlagName),
          timerMs: countProp(obj, 'timer_ms', where),
          ...(boolProp(obj, 'needs_bolt', where) ? { needsBolt: true as const } : {}),
          ...(stringProp(obj, 'look', where, isLeverLook) ? { look: 'lever' as const } : {}),
          x,
          y,
        });
        break;
      case 'bolt_statue':
        out.boltStatues.push(boltStatueOf(obj, where));
        break;
      case 'trigger': {
        const dialogueId = stringProp(obj, 'dialogue_id', where, isDialogue);
        const hints = hintList(obj, where);
        if (!dialogueId && hints.length === 0 && obj.name === '') {
          // A trigger may only set its flag (e.g. prologue_done), but say so with a name.
          fail(where, 'a trigger with no dialogue_id or hints needs a name saying what it marks');
        }
        out.triggers.push({
          ...rectOf(obj, where),
          flag: requiredProp(obj, 'flag', where, isFlagName),
          dialogueId,
          hints,
          needsFlag: stringProp(obj, 'needs_flag', where, isFlagName),
        });
        break;
      }
      case 'inspect':
        out.inspects.push({
          ...rectOf(obj, where),
          dialogueId: requiredProp(obj, 'dialogue_id', where, isDialogue),
          untilFlag: stringProp(obj, 'until_flag', where, isFlagName),
        });
        break;
      case 'gate': {
        const { width = 0, height = 0 } = obj;
        if (obj.point || width <= 0 || height <= 0) fail(where, 'a gate must be a rectangle');
        const flag = stringProp(obj, 'flag', where, isFlagName);
        const torches = needsTorches(obj, where);
        if (flag && torches) fail(where, 'a gate opens by a flag or by needs_torches, not both');
        // Only a flag's gate sinks and rises, so only it can be pegs.
        const plainLook = (): GateLook => {
          const look = stringProp(obj, 'look', where, isGateLook) ?? DEFAULT_GATE_LOOK;
          if ('pegs' in GATE_LOOKS[look]) fail(where, 'a clear or torch gate cannot be pegs');
          return look;
        };
        const clear = boolProp(obj, 'clear', where);
        if (stringProp(obj, 'look', where) === FOG_LOOK) {
          if (torches || stringProp(obj, 'stays_open_flag', where)) {
            fail(where, 'a fog gate only takes a flag (or none: then it never opens)');
          }
          if (clear && !flag) fail(where, 'a clear fog gate needs a flag (set once it lifts)');
          const dialogueId = stringProp(obj, 'dialogue_id', where, isDialogue);
          if (dialogueId && !clear) fail(where, 'only a clear fog gate says lines as it lifts');
          out.fogWalls.push({
            flag,
            x,
            y,
            width,
            height,
            ...(clear ? { clear } : {}),
            ...(dialogueId ? { dialogueId } : {}),
          });
        } else if (clear) {
          if (!flag) fail(where, 'a clear gate needs a flag (set once its room is cleared)');
          out.clearGates.push({ flag, look: plainLook(), x, y, width, height });
        } else if (flag) {
          const look = stringProp(obj, 'look', where, isGateLook) ?? DEFAULT_GATE_LOOK;
          const staysOpenFlag = stringProp(obj, 'stays_open_flag', where, isFlagName);
          out.gates.push({ flag, look, staysOpenFlag, x, y, width, height });
        } else if (torches) {
          out.torchGates.push({ torches, look: plainLook(), x, y, width, height });
        } else fail(where, 'a gate needs a flag or a needs_torches property');
        break;
      }
      case 'torch': {
        if (!obj.name) fail(where, 'a torch needs a name (its id in the room)');
        if (boolProp(obj, 'relight', where)) {
          out.relightTorches.push({ name: obj.name, x, y });
          break;
        }
        const flag = torchFlagName(mapName, obj.name);
        if (!isFlagName(flag)) fail(where, `add the flag "${flag}" to FLAGS`);
        out.torches.push({ name: obj.name, flag, x, y });
        break;
      }
      case 'gust': {
        const torches = parseTorchList(stringProp(obj, 'torches', where) ?? '');
        out.gusts.push({ ...rectOf(obj, where), torches });
        break;
      }
      case 'crystal': {
        // Glows its look's colour unless told otherwise, from the middle of the crystals.
        const look = stringProp(obj, 'look', where, isCrystalLook) ?? DEFAULT_CRYSTAL_LOOK;
        const def = CRYSTAL_LOOKS[look];
        const color = stringProp(obj, 'glow', where, isGlowColor) ?? def.glow;
        const size = stringProp(obj, 'glow_size', where, isGlowSize) ?? def.glowSize;
        out.crystals.push({ look, x, y });
        out.glows.push({ color, size, x, y: y - def.glowHeight });
        break;
      }
      case 'liftable':
        out.liftables.push({ look: requiredProp(obj, 'look', where, isLiftableLook), x, y });
        break;
      case 'vine': {
        const look = stringProp(obj, 'look', where, isVineLook) ?? DEFAULT_VINE_LOOK;
        const placed = obj.point ? tileAtBase(x, y, map.tilewidth) : rectOf(obj, where);
        // A tile-by-tile vine is cut a tile at a time, so it must sit on the grid. One drawn
        // whole (a bush) is cut all at once and may sit anywhere, e.g. centred in an archway
        // whose opening is off the grid; it's rounded to whole pixels so it stays crisp.
        const whole = VINE_LOOKS[look].kind === 'whole';
        const area = whole ? roundRect(placed) : placed;
        if (!whole && !isTileAligned(area, map.tilewidth)) {
          fail(where, 'a vine must line up with the tiles');
        }
        out.vines.push({ ...area, flag: stringProp(obj, 'flag', where, isFlagName), look });
        break;
      }
      case 'cracked': {
        const area = rectOf(obj, where);
        if (!isTileAligned(area, map.tilewidth))
          fail(where, 'a cracked wall must line up with the tiles');
        const look = stringProp(obj, 'look', where, isCrackedLook) ?? DEFAULT_CRACKED_LOOK;
        const def: CrackedLookDef = CRACKED_LOOKS[look];
        if (def.kind === 'whole' && (area.width !== def.width || area.height !== def.height)) {
          fail(where, `a ${look} cracked wall must be ${def.width}x${def.height}`);
        }
        out.cracked.push({ ...area, flag: requiredProp(obj, 'flag', where, isFlagName), look });
        break;
      }
      case 'rail': {
        if (!obj.polyline) fail(where, 'a rail must be a polyline');
        out.rails.push({
          name: obj.name,
          path: obj.polyline.map((p) => ({
            x: Math.round(obj.x + p.x),
            y: Math.round(obj.y + p.y),
          })),
          drawn: boolProp(obj, 'drawn', where) ?? true,
        });
        break;
      }
      case 'cart':
        out.carts.push({ x, y });
        break;
      case 'points': {
        const rails = requiredProp(obj, 'rails', where)
          .split(',')
          .map((r) => r.trim());
        out.railPoints.push({ name: obj.name, x, y, rails, set: requiredProp(obj, 'set', where) });
        break;
      }
      case 'lever':
        out.levers.push({
          points: requiredProp(obj, 'points', where),
          timerMs: countProp(obj, 'timer_ms', where),
          x,
          y,
        });
        break;
      case 'crumble': {
        const area = rectOf(obj, where);
        if (!isTileAligned(area, map.tilewidth))
          fail(where, 'a crumbling floor must line up with the tiles');
        const look = stringProp(obj, 'look', where, isCrumbleLook) ?? DEFAULT_CRUMBLE_LOOK;
        out.crumbles.push({ ...area, look });
        break;
      }
      case 'boulder':
        out.boulders.push({ flag: stringProp(obj, 'flag', where, isFlagName), x, y });
        break;
      case 'flyover':
        out.flyovers.push(rectOf(obj, where));
        break;
      case 'tentacle_hole':
        if (!obj.point) fail(where, 'a tentacle hole is a point');
        out.tentacleHoles.push({ x, y });
        break;
      case 'log': {
        const lane = rectOf(obj, where);
        const direction = requiredProp(obj, 'direction', where, isFacing);
        const across = isUpDown(direction) ? lane.width : lane.height;
        if (across !== LOG_LENGTH) fail(where, `a log lane must be ${LOG_LENGTH} px across`);
        out.logs.push({
          ...lane,
          direction,
          intervalMs: countProp(obj, 'interval_ms', where) ?? fail(where, 'needs interval_ms'),
          offsetMs: countProp(obj, 'offset_ms', where) ?? 0,
        });
        break;
      }
      case 'glow':
        // A light with nothing else to it, e.g. something glowing drawn on the tiles.
        if (!glow) fail(where, 'a glow object needs a glow property');
        break;
      case 'npc':
        out.npcs.push({
          character: requiredProp(obj, 'character', where, isCharacter),
          dialogueId: stringProp(obj, 'dialogue_id', where, isDialogue),
          facing: facingOf(obj, where),
          x,
          y,
        });
        break;
      case 'enemy':
        out.enemies.push({
          enemyId: requiredProp(obj, 'enemy_id', where, isEnemy),
          needsFlag: stringProp(obj, 'needs_flag', where, isFlagName),
          untilFlag: stringProp(obj, 'until_flag', where, isFlagName),
          x,
          y,
        });
        break;
      case 'critter': {
        const kind = requiredProp(obj, 'kind', where, isCritterKind);
        if (kind === 'crab') out.critters.push({ kind, area: rectOf(obj, where) });
        else if (obj.point) out.critters.push({ kind, x, y });
        else fail(where, 'a gull must be a point (its perch)');
        break;
      }
      case 'chicken':
        out.chickens.push(rectOf(obj, where));
        break;
      case 'firefly': {
        const kind = requiredProp(obj, 'kind', where, isFireflyKind);
        const flag = requiredProp(obj, 'flag', where, isFireflyFlag);
        if ((kind === 'fast') === Boolean(obj.point)) {
          fail(
            where,
            kind === 'fast' ? 'a fast firefly is a rectangle' : 'this firefly is a point',
          );
        }
        if (kind !== 'fast') {
          out.fireflies.push({ kind, flag, x, y });
          break;
        }
        const area = rectOf(obj, where);
        const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 };
        out.fireflies.push({ kind, flag, ...middle, area });
        break;
      }
      case 'lock':
        out.locks.push({
          look: requiredProp(obj, 'look', where, isLockLook),
          flag: requiredProp(obj, 'flag', where, isFlagName),
          ...lockOpener(obj, where),
          openedDialogueId: stringProp(obj, 'opened_dialogue_id', where, isDialogue),
          x,
          y,
        });
        break;
      case 'pedestal':
        out.pedestals.push({
          pickupId: requiredProp(obj, 'pickup_id', where, isPickup),
          dialogueId: stringProp(obj, 'dialogue_id', where, isDialogue),
          x,
          y,
        });
        break;
      case 'pickup': {
        const pickupId = requiredProp(obj, 'pickup_id', where, isPickup);
        const flag = stringProp(obj, 'flag', where, isFlagName);
        const def: PickupDef = PICKUPS[pickupId];
        if ((def.smallKey || def.heartContainer) && !flag) {
          fail(where, `a ${pickupId} lying about needs a flag, so it is only picked up once`);
        }
        if (def.heartPiece && !(flag && isHeartPieceFlag(flag))) {
          fail(where, 'a piece of heart needs a heart_piece_... flag, which is how it is counted');
        }
        const needsFlag = stringProp(obj, 'needs_flag', where, isFlagName);
        const respawnMs = countProp(obj, 'respawn_ms', where);
        if (respawnMs !== undefined && flag) {
          fail(where, 'a pickup with a flag is taken for good, so it cannot have respawn_ms');
        }
        out.pickups.push({
          pickupId,
          flag,
          needsFlag,
          ...(respawnMs !== undefined && { respawnMs }),
          ...(boolProp(obj, 'wedged', where) && { wedged: true as const }),
          x,
          y,
        });
        break;
      }
      case 'chest':
        out.chests.push({
          flag: requiredProp(obj, 'flag', where, isFlagName),
          needsTorches: needsTorches(obj, where) ?? [],
          size: stringProp(obj, 'size', where, isChestSize) ?? DEFAULT_CHEST_SIZE,
          contents: chestContents(obj, where),
          x,
          y,
        });
        break;
      default:
        fail(where, `unknown object type "${kind}"`);
    }
  }
  for (const need of torchNeeds) {
    for (const name of need.names) {
      if (out.relightTorches.some((t) => t.name === name))
        fail(need.where, `torch "${name}" can go out again, so nothing can need it lit`);
      const torch = out.torches.find((t) => t.name === name);
      if (!torch) fail(need.where, `needs_torches names a torch "${name}" that isn't in the room`);
      need.flags.push(torch.flag);
    }
  }
  const relightable = out.relightTorches.map((t) => t.name);
  if (out.gusts.length > 0 && relightable.length === 0)
    fail(mapName, 'a gust needs a torch with relight to blow out');
  for (const gust of out.gusts) {
    const stray = gust.torches.find((name) => !relightable.includes(name));
    if (stray) fail(mapName, `a gust names "${stray}", which isn't a torch with relight here`);
    // None listed: it blows them all out.
    if (gust.torches.length === 0) gust.torches = relightable;
  }
  const torchNames = [...out.torches.map((t) => t.name), ...relightable];
  const twin = torchNames.find((n, i) => torchNames.indexOf(n) !== i);
  if (twin) fail(mapName, `two torches are called "${twin}"`);
  const statueFlags = out.boltStatues.flatMap((s) => s.flag ?? []);
  const sameStatue = statueFlags.find((f, i) => statueFlags.indexOf(f) !== i);
  if (sameStatue) fail(mapName, `two statues use the flag "${sameStatue}"`);
  const openers = [...out.switches, ...out.orbs];
  const shared = openers.find((o) => statueFlags.includes(o.flag));
  if (shared) fail(mapName, `"${shared.flag}" is a statue's flag, so no switch or orb can use it`);
  const unopenable = out.gates.find(
    (g) => !openers.some((s) => s.flag === g.flag) && !statueFlags.includes(g.flag),
  );
  if (unopenable)
    fail(mapName, `no switch, orb or statue opens the gate with flag "${unopenable.flag}"`);
  // One flag is one kind of puzzle: blocks on switches, a timed switch or an orb.
  for (const flag of new Set(openers.map((o) => o.flag))) {
    const kinds = new Set(
      openers
        .filter((o) => o.flag === flag)
        .map((o) => `${openerKind(o)} ${o.timerMs ?? 'for good'}`),
    );
    if (kinds.size > 1) fail(mapName, `the switches and orbs of "${flag}" must all work alike`);
  }
  const names = out.spawns.map((s) => s.name);
  const duplicate = names.find((n, i) => names.indexOf(n) !== i);
  if (duplicate) fail(mapName, `two spawns are called "${duplicate}"`);
  const triggerFlags = out.triggers.map((t) => t.flag);
  const sameTrigger = triggerFlags.find((f, i) => triggerFlags.indexOf(f) !== i);
  if (sameTrigger) fail(mapName, `two triggers use the flag "${sameTrigger}"`);
  const flags = out.chests.map((c) => c.flag);
  const sameChest = flags.find((f, i) => flags.indexOf(f) !== i);
  if (sameChest) fail(mapName, `two chests use the flag "${sameChest}"`);
  const network = { rails: out.rails, points: out.railPoints };
  const railTrouble = railProblem(network, out.carts, out.levers, map.tilewidth);
  if (railTrouble) fail(mapName, railTrouble);
  return out;
}

function facingOf(obj: TiledObject, where: string): Facing {
  return stringProp(obj, 'facing', where, isFacing) ?? DEFAULT_FACING;
}

/** The Collision layer as rows of tile ids (0 = walkable). */
export function collisionGrid(map: TiledMap, mapName: string): number[][] {
  const data = findLayer(map, 'Collision', mapName).data ?? fail(mapName, 'Collision has no tiles');
  if (data.length !== map.width * map.height) fail(mapName, 'Collision is the wrong size');
  return Array.from({ length: map.height }, (_, row) =>
    data.slice(row * map.width, (row + 1) * map.width),
  );
}

/** The map's `dark` property (a bool in Tiled); maps without it are lit. */
export function isDarkMap(map: TiledMap, mapName: string): boolean {
  return mapFlag(map, mapName, 'dark');
}

/** A bool map property (Map > Map Properties in Tiled); false when the map hasn't got it. */
function mapFlag(
  map: TiledMap,
  mapName: string,
  name: 'dark' | 'dusk' | 'mist' | 'evening',
): boolean {
  const value = map.properties?.find((p) => p.name === name)?.value;
  if (value === undefined) return false;
  if (typeof value !== 'boolean') fail(mapName, `the ${name} property must be a bool`);
  return value;
}

/** True if the room has a small key to find or a door one opens. */
export function usesSmallKeys(objects: RoomObjects): boolean {
  return (
    objects.chests.some((c) => c.contents.kind === 'small_key') ||
    objects.pickups.some((p) => 'smallKey' in PICKUPS[p.pickupId]) ||
    objects.locks.some((l) => l.opener.kind === 'small_key')
  );
}

/** Reads and checks a whole map. */
export function parseRoom(key: MapKey, map: TiledMap): Room {
  if (map.tilewidth !== map.tileheight) fail(key, 'tiles must be square');
  const objects = parseRoomObjects(map, key);
  if (!dungeonOf(key) && usesSmallKeys(objects)) {
    fail(key, 'small keys and key doors only work in a dungeon map (a dungeon in MAPS)');
  }
  const spawnName = MAPS[key].defaultSpawn;
  const defaultSpawn =
    objects.spawns.find((s) => s.name === spawnName) ??
    fail(key, `default spawn "${spawnName}" is missing`);
  const dark = isDarkMap(map, key);
  const dusk = mapFlag(map, key, 'dusk');
  const mist = mapFlag(map, key, 'mist');
  const evening = mapFlag(map, key, 'evening');
  const canRelight = objects.relightTorches.length > 0;
  if (canRelight && (dusk || mist || evening))
    fail(key, 'torches with relight need a lit or a dark room');
  return {
    key,
    tileSize: map.tilewidth,
    widthPx: map.width * map.tilewidth,
    heightPx: map.height * map.tileheight,
    collision: collisionGrid(map, key),
    dark,
    dusk,
    mist,
    evening,
    gloom: canRelight && !dark,
    objects,
    defaultSpawn,
  };
}

/** True if a feet position (px) is inside the room and not on a solid tile. */
export function isWalkable(
  room: Pick<Room, 'collision' | 'tileSize'>,
  x: number,
  y: number,
): boolean {
  const tile = room.collision[Math.floor(y / room.tileSize)]?.[Math.floor(x / room.tileSize)];
  return tile === 0;
}

/** The door whose rectangle the leader's feet are in, if any. */
export function doorAt(doors: readonly Door[], x: number, y: number): Door | undefined {
  return doors.find((d) => x >= d.x && x < d.x + d.width && y >= d.y && y < d.y + d.height);
}

/** How far along a door (px from its left or top end) a boy walked into it. */
export function placeAlong(door: Door, x: number, y: number): number {
  return door.width > door.height ? x - door.x : y - door.y;
}

/** Looks for free ground this many px further along each time. */
const ALONG_STEP = 4;

/**
 * Where the boys come out of a `keepsPlace` door: as far along it as they went in, level
 * with its spawn. If something solid is there, the nearest free spot along the door; with
 * none (or no door named like the spawn), the spawn.
 */
export function arrivalAlong(
  room: Pick<Room, 'collision' | 'tileSize' | 'objects'>,
  spawnName: string,
  spawn: { x: number; y: number },
  along: number,
): { x: number; y: number } {
  const door = room.objects.doors.find((d) => d.name === spawnName);
  if (!door) return { x: spawn.x, y: spawn.y };
  const alongX = door.width > door.height;
  const length = alongX ? door.width : door.height;
  const fits = ({ x, y }: { x: number; y: number }) =>
    [x - BOY_BODY_WIDTH / 2, x + BOY_BODY_WIDTH / 2 - 1].every((cx) =>
      [y - BOY_BODY_HEIGHT, y - 1].every((cy) => isWalkable(room, cx, cy)),
    );
  for (let off = 0; off <= length; off += ALONG_STEP) {
    for (const at of [along - off, along + off]) {
      if (at < 0 || at > length) continue;
      const spot = alongX ? { x: door.x + at, y: spawn.y } : { x: spawn.x, y: door.y + at };
      if (fits(spot)) return spot;
    }
  }
  return { x: spawn.x, y: spawn.y };
}

/**
 * The first trigger the leader's feet are in that hasn't happened yet (and whose
 * `needs_flag`, if any, is set), if any.
 */
export function triggerAt(
  triggers: readonly TriggerSpot[],
  x: number,
  y: number,
  has: (flag: FlagName) => boolean,
): TriggerSpot | undefined {
  return triggers.find(
    (t) =>
      !has(t.flag) &&
      (t.needsFlag === undefined || has(t.needsFlag)) &&
      x >= t.x &&
      x < t.x + t.width &&
      y >= t.y &&
      y < t.y + t.height,
  );
}

export interface StartPosition {
  room: Room;
  x: number;
  y: number;
  /** Set when a spawn point was used; a saved position keeps the scene's own facing. */
  facing?: Facing;
}

/**
 * A loose block (no `flag`) is always back in its place when the room loads, so it may cut
 * off a spot the boys reached by moving it. Such rooms are always started from the entrance.
 */
function hasLooseBlock(room: Room): boolean {
  const { blocks, carts } = room.objects;
  // Carts are back on their rails too.
  return carts.length > 0 || blocks.some((block) => block.flag === undefined);
}

/**
 * Where the boys appear. Coming through a door: that door's target spawn. Loading a save:
 * the saved position if it's still walkable (a map edit may have put a wall there) and
 * the room has no loose block, otherwise the room's default spawn. A save naming a room that
 * no longer exists starts on the start map.
 */
export function resolveStart(
  savedRoom: string,
  savedPosition: { x: number; y: number },
  getRoom: (key: MapKey) => Room,
  startMap: MapKey,
  arrivalSpawn?: string,
): StartPosition {
  const atSpawn = (room: Room, spawn: Spawn): StartPosition => ({
    room,
    x: spawn.x,
    y: spawn.y,
    facing: spawn.facing,
  });
  if (!isMapKey(savedRoom)) {
    const room = getRoom(startMap);
    return atSpawn(room, room.defaultSpawn);
  }
  const room = getRoom(savedRoom);
  const spawn = arrivalSpawn && room.objects.spawns.find((s) => s.name === arrivalSpawn);
  if (spawn) return atSpawn(room, spawn);
  if (!hasLooseBlock(room) && isWalkable(room, savedPosition.x, savedPosition.y)) {
    return { room, x: savedPosition.x, y: savedPosition.y };
  }
  return atSpawn(room, room.defaultSpawn);
}

const FACING_STEP: Record<Facing, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/**
 * Where the follower stands on arrival: a step behind the leader, or on the leader's spot
 * if that would be inside a wall, outside the room, or somewhere `isBlocked` says no
 * (e.g. inside a chest).
 */
/**
 * The spot itself if it's free, else the first free spot a whole tile at a time ahead of it
 * (in `facing`), so a spawn under a shut gate puts the boys inside the room, not outside.
 * Gives up after `maxTiles` and returns the spot unchanged.
 */
export function clearSpotAhead(
  room: Pick<Room, 'collision' | 'tileSize'>,
  x: number,
  y: number,
  facing: Facing,
  isBlocked: (x: number, y: number) => boolean,
  maxTiles = 3,
): { x: number; y: number } {
  const step = FACING_STEP[facing];
  for (let i = 0; i <= maxTiles; i++) {
    const spot = { x: x + step.x * room.tileSize * i, y: y + step.y * room.tileSize * i };
    if (i > 0 && !isWalkable(room, spot.x, spot.y)) break;
    if (!isBlocked(spot.x, spot.y)) return spot;
  }
  return { x, y };
}

/**
 * Where the leader really stands, as blocks go back and gates shut when a room loads and may
 * now cover his spot. Through a door he steps ahead until he's clear, so he still comes out
 * at that door; a covered save (or a door with no room ahead) uses the default spawn.
 */
export function clearStart(
  room: Pick<Room, 'collision' | 'tileSize' | 'defaultSpawn'>,
  start: { x: number; y: number; facing?: Facing },
  throughDoor: boolean,
  isBlocked: (x: number, y: number) => boolean,
): { x: number; y: number; facing: Facing } {
  const facing = start.facing ?? 'down';
  if (!isBlocked(start.x, start.y)) return { x: start.x, y: start.y, facing };
  if (throughDoor) {
    const ahead = clearSpotAhead(room, start.x, start.y, facing, isBlocked);
    if (!isBlocked(ahead.x, ahead.y)) return { ...ahead, facing };
  }
  const spawn = room.defaultSpawn;
  const spawnFacing = spawn.facing ?? 'down';
  return {
    ...clearSpotAhead(room, spawn.x, spawn.y, spawnFacing, isBlocked),
    facing: spawnFacing,
  };
}

export function spotBehind(
  room: Pick<Room, 'collision' | 'tileSize'>,
  x: number,
  y: number,
  facing: Facing,
  distance: number,
  isBlocked: (x: number, y: number) => boolean = () => false,
): { x: number; y: number } {
  const step = FACING_STEP[facing];
  const behind = { x: x - step.x * distance, y: y - step.y * distance };
  const free = isWalkable(room, behind.x, behind.y) && !isBlocked(behind.x, behind.y);
  return free ? behind : { x, y };
}
