import * as Phaser from 'phaser';
import {
  BOY_BODY_HEIGHT,
  BOY_BODY_WIDTH,
  CHARACTER_FRAME_SIZE,
  FOLLOW_DISTANCE,
  INVULNERABLE_MS,
  NPC_BODY_HEIGHT,
  NPC_BODY_WIDTH,
  OLIVER_SPEED,
  SHADOW_ALPHA,
  TANNER_SPEED,
} from '../data/constants';
import {
  BOY_BODY_CENTER_Y,
  BOY_COMBAT,
  BOY_HURTBOX,
  BOY_KNOCKBACK_SPEED,
  CLINK,
  CLINK_PUSH_SPEED,
  DEFEAT_FADE_MS,
  FLICKER_INTERVAL_MS,
  KNOCKBACK_MS,
  POOF,
  SPLASH,
  SCREEN_SHAKE_INTENSITY,
  SCREEN_SHAKE_MS,
  SWING_MS,
  SWORD_ACTIVE_FROM_MS,
  SWORD_ACTIVE_TO_MS,
  SWORD_REACH,
  SWORD_WIDTH,
} from '../data/combat';
import {
  DASH_BOY,
  DASH_COOLDOWN_MS,
  DASH_DUST,
  DASH_DUST_EVERY_MS,
  DASH_MS,
  DASH_SPEED,
  GAP_COLORS,
  GAP_WALL_HEIGHT,
} from '../data/dash';
import { crossesGap, dashVelocity, landingSpot, type Point } from '../systems/dash';
import { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import {
  addHeartContainer,
  addItem,
  equippedItem,
  hasFlag,
  missingItems,
  setFlag,
  swapBoy,
  type BoyId,
} from '../core/GameState';
import {
  facingFromInput,
  facingFromVelocity,
  velocityFromInput,
  type Facing,
} from '../components/movement';
import {
  applyDamage,
  createInvulnerability,
  flickerVisible,
  isDefeated,
  isInvulnerable,
  startInvulnerability,
  tickInvulnerability,
} from '../components/health';
import {
  bladeTargets,
  boxAtFeet,
  harmfulTouch,
  knockbackVelocity,
  middleOf,
  rectsOverlap,
  reviveTeam,
  swordHitbox,
  type Rect,
} from '../systems/combat';
import {
  CHARACTER_SPRITES,
  animationKey,
  type ArmedSprites,
  type CharacterId,
  type CharacterSprite,
} from '../data/sprites';
import { ENEMIES, type EnemyDef, type HopperDef } from '../data/enemies';
import { splitSpots } from '../systems/slimeBrain';
import { CROAK_SLIME_DROP, CROAK_SLIME_SPREAD, type BossDefeat } from '../data/bosses';
import { Rocktopus } from '../entities/Rocktopus';
import { PICKUPS, type PickupDef, type PickupId } from '../data/pickups';
import { isBoss, type Boss, type Enemy, type HitOutcome, type HitSource } from '../entities/Enemy';
import type { GameEvents } from '../core/EventBus';
import { createEnemy } from '../entities/enemyFactory';
import { Drop } from '../entities/Drop';
import { DROPS, LOOT_TABLES, type LootTable } from '../data/loot';
import { collectDrop, rollLoot } from '../systems/loot';
import { Chicken } from '../entities/Chicken';
import { Critters } from '../entities/Critters';
import { Fireflies, type Firefly } from '../entities/Fireflies';
import { heartPieceMessage, heldUpTexture, takeHeartPiece } from '../systems/heartPieces';
import { HEART_PIECE_MIDDLE_UP, PIECES_PER_HEART } from '../data/heartPieces';
import { canCatchFireflies, putInJar } from '../systems/fireflies';
import { FIREFLY_ALL_DIALOGUE, FIREFLY_FIRST_DIALOGUE } from '../data/fireflies';
import { LockedDoor } from '../entities/LockedDoor';
import { Pedestal } from '../entities/Pedestal';
import { ClearGates } from '../entities/ClearGates';
import { FogWalls } from '../entities/FogWalls';
import { fogStands } from '../systems/fogWalls';
import { CHICKEN_CAUGHT_DIALOGUE, CHICKEN_SWALLOWED } from '../data/chicken';
import { ITEMS, type ItemDef, type ItemId } from '../data/items';
import { PushPuzzle, type Lean, type Pusher } from '../entities/PushPuzzle';
import { Liftables, type Broken, type LyingLiftable } from '../entities/Liftables';
import { throwKnockback } from '../systems/lifting';
import { Vines } from '../entities/Vines';
import { Bombs, type LitBomb } from '../entities/Bombs';
import { Breakables } from '../entities/Breakables';
import type { CutsceneId } from '../data/cutscenes';
import type { CutsceneSceneData } from './CutsceneScene';
import { CLOUD_WISPS, CRUMBLE_LOOKS, type CrumbleLookDef } from '../data/crumble';
import { CrumbleFloor } from '../entities/CrumbleFloor';
import { MineCarts, type Cart } from '../entities/MineCarts';
import { CART_BOY_DAMAGE, CART_DAMAGE, CART_KNOCKBACK_SPEED } from '../data/carts';
import {
  BOMB_BOY_DAMAGE,
  BOMB_DAMAGE,
  BOMB_KNOCKBACK_SPEED,
  BOMB_MIDDLE_HEIGHT,
  BOMB_SHAKE_INTENSITY,
  BOMB_SHAKE_MS,
  EXPLOSION,
} from '../data/bombs';
import {
  addBombs,
  bombCount,
  bombMax,
  bombPress,
  bombSpot,
  inBlast,
  useBomb,
} from '../systems/bombs';
import { Orbs } from '../entities/Orbs';
import { RollingLogs } from '../entities/RollingLogs';
import { SporeClouds } from '../entities/SporeClouds';
import { SPORE_SLOW } from '../data/spores';
import { Boomerang } from '../entities/Boomerang';
import {
  BOOMERANG_DEPTH,
  BOOMERANG_HEIGHT,
  BOOMERANG_ITEM,
  STUN_MS,
  THROW_MS,
} from '../data/boomerang';
import { throwDirection } from '../systems/boomerang';
import { Bolts, type Bolt } from '../entities/Bolts';
import { BoltStatues } from '../entities/BoltStatues';
import {
  BLOCK_MS,
  BLOCK_NUDGE_MS,
  BLOCK_NUDGE_SPEED,
  BOLT_BOY_DAMAGE,
  BOLT_DAMAGE,
  BOLT_HEIGHT,
  BOLT_KNOCKBACK_SPEED,
  BOLT_STEP_PX,
  BOUNCE_REACH,
  SHIELD_HALF_ANGLE,
} from '../data/bolts';
import { clearShot } from '../systems/bolts';
import { FACING_STEP, blocksBolt, bounceDirection, isInFront, isShieldUp } from '../systems/shield';
import { LOG_DAMAGE } from '../data/logs';
import {
  CARRY_SPEED_FACTOR,
  LIFT_BOY,
  LIFT_MS,
  LIFTABLE_LOOKS,
  LIFTABLE_POOF_HEIGHT,
  THROW_DAMAGE,
  THROW_KNOCKBACK_SPEED,
  type LiftableLookDef,
} from '../data/liftables';
import { TorchPuzzle, type Torch } from '../entities/TorchPuzzle';
import { Darkness, type LightSource } from '../entities/Darkness';
import { Glows } from '../entities/Glows';
import {
  BAT_SEEN_FADE_PX,
  DUSK_ALPHA,
  DUSK_COLOR,
  EVENING_ALPHA,
  EVENING_COLOR,
  MIST_ALPHA,
  MIST_COLOR,
  GLOW_ALPHA,
  GLOW_COLORS,
  LANTERN_GLOW_ALPHA,
  LANTERN_HEIGHT,
  LIGHT_KINDS,
  type LightKind,
} from '../data/lighting';
import { seenInLight } from '../systems/lighting';
import { Bat } from '../entities/Bat';
import { FogWisp } from '../entities/FogWisp';
import { GloomKnight } from '../entities/GloomKnight';
import { MortyMuks } from '../entities/MortyMuks';
import { MistPuffs } from '../entities/MistPuffs';
import { inBoyLight, type LightCircle } from '../systems/wispBrain';
import { TORCH_BUBBLE_HEIGHT } from '../data/torches';
import { CRYSTAL_LOOKS, type CrystalLook } from '../data/crystals';
import {
  ENTRY_BLOCKED_DIALOGUE,
  boysGiveLight,
  entryBlock,
  type EntryBlock,
} from '../systems/darkness';
import { allTorchesLit } from '../systems/torches';
import { tickGloom } from '../systems/gloom';
import { torchesToBlow } from '../systems/mortyBrain';
import { ORB_GLOW_HEIGHT, PUSH_BOY, PUSH_SLIDE_MS } from '../data/blocks';
import { isPulling, pushDirection } from '../systems/blocks';
import {
  NPC_TALK_HEIGHT,
  NPC_TALK_WIDTH,
  TALK_BUBBLE_BOB,
  TALK_BUBBLE_OFFSET_Y,
  TALK_REACH,
  TALK_WIDTH,
} from '../data/dialogueBox';
import type { DialogueId } from '../data/dialogue';
import { FOG_WALL } from '../data/fog';
import type { SpeakerId } from '../data/speakers';
import { frontTarget, oppositeFacing, talkTarget, type TalkShape } from '../systems/interaction';
import { CHEST_SIZES, ITEM_GET_ICON_OFFSET_Y, ITEM_GET_MS, type ChestLook } from '../data/chests';
import { gotMessage, isChestOpen, openChest, treasureIcon } from '../systems/chests';
import {
  DOOR_BACK_OFF_MS,
  DOOR_BACK_OFF_PX,
  MAPS,
  ROOM_FADE_MS,
  START_MAP,
  dungeonOf,
  type MapKey,
} from '../data/maps';
import type { DungeonId } from '../data/dungeons';
import type { FlagName } from '../data/flags';
import { addSmallKey, isPickupThere, useOpener } from '../systems/keys';
import {
  clearSpotAhead,
  arrivalAlong,
  clearStart,
  doorAt,
  parseRoom,
  placeAlong,
  resolveStart,
  isWalkable,
  spotBehind,
  spotShows,
  triggerAt,
  type ChestSpot,
  type Door,
  type GapSpot,
  type GustSpot,
  type InspectSpot,
  type OrbSpot,
  type LeverSpot,
  type NpcSpot,
  type PickupSpot,
  type Room,
  type TiledMap,
  type TriggerSpot,
} from '../systems/rooms';
import type { HintId } from '../data/hints';

const SPEEDS: Record<BoyId, number> = { tanner: TANNER_SPEED, oliver: OLIVER_SPEED };
const SWORD = { reach: SWORD_REACH, width: SWORD_WIDTH, bodyCenterY: BOY_BODY_CENTER_Y };
const TALK: TalkShape = {
  front: { reach: TALK_REACH, width: TALK_WIDTH, bodyCenterY: BOY_BODY_CENTER_Y },
  npcWidth: NPC_TALK_WIDTH,
  npcHeight: NPC_TALK_HEIGHT,
};

/**
 * Characters Y-sort with depth = feet y (0 to room height). Ground and Decor draw below
 * all of them; Above (roof, treetops) draws over all of them.
 */
const GROUND_DEPTH = -2;
const DECOR_DEPTH = -1;
/** Crumbling floor: over the pits it leaves (drawn at DECOR_DEPTH + 0.5), under the boys. */
const CRUMBLE_DEPTH = DECOR_DEPTH + 0.6;
/** Rails drawn in code: on the floor, under pits and crumbling floor. */
const RAIL_DEPTH = DECOR_DEPTH + 0.4;
const ABOVE_DEPTH = 10_000;
/** A dark room's overlay covers everything, roofs and treetops too; glows shine over it. */
const DARK_DEPTH = ABOVE_DEPTH + 0.5;
const GLOW_DEPTH = ABOVE_DEPTH + 0.6;
/** The mist's drifting puffs lie over the haze, under the glows. */
const MIST_PUFF_DEPTH = DARK_DEPTH + 0.05;
/** Fireflies glow over the dusk and the dark, so they stay bright. */
const FIREFLY_DEPTH = GLOW_DEPTH + 0.1;
/** Space between the top of a chest and the "!" bubble over it (px). */
const CHEST_BUBBLE_GAP = 2;
/** Tiled leaves empty cells as index -1 in Phaser's layer data. */
const EMPTY_TILE = -1;
/** A knock back's last push still shows this many frames after its time is up. */
const KNOCK_TAIL_FRAMES = 2;

/** Passed to scene.restart() when the boys walk through a door, or by a cutscene. */
export interface WorldSceneData {
  /** Spawn point in the new room (state.room) to arrive at. */
  arriveAt?: string;
  /** Through a `keepsPlace` door: how far along it the leader walked in (px). */
  arriveAlong?: number;
  /** Fade in from black, then play (after a cutscene, in the Transition state). */
  fadeIn?: boolean;
}

interface Boy {
  id: BoyId;
  art: CharacterSprite;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Image;
  facing: Facing;
  /** Time left in the current sword swing; 0 when not swinging. */
  swingMs: number;
  /** Time left in the boomerang throw; he stands still meanwhile. */
  throwMs: number;
  /** Time left holding the shield up after a block; he can walk and act meanwhile. */
  blockMs: number;
  /** Time left being pushed back after getting hurt; input is ignored meanwhile. */
  knockbackMs: number;
  /** Time left in the current dash; 0 when not dashing. */
  dashMs: number;
  dashCooldownMs: number;
  /** Where the dash began: back here after coming down in a gap. */
  dashFrom: Point;
}

/** A character standing in the room. Feet at (x, y), like the boys. */
interface Npc {
  id: CharacterId;
  x: number;
  y: number;
  art: CharacterSprite;
  sprite: Phaser.GameObjects.Sprite;
  facing: Facing;
  dialogueId?: DialogueId;
}

interface Pickup {
  id: PickupId;
  /** Set once it's taken (a small key lying in the room). */
  flag?: FlagName;
  /** Where it lies, so one with `respawnMs` can come back. */
  spot: PickupSpot;
  image: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
  /** Plays the shine now and then; stopped when the pickup is taken. */
  shine?: Phaser.Time.TimerEvent;
}

/** A chest in the room, drawn standing on its ground point. */
interface Chest {
  spot: ChestSpot;
  look: ChestLook;
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  blocker: Phaser.GameObjects.Zone;
  /** Waiting for its torches to be lit: not shown, not solid, can't be opened. */
  hidden: boolean;
}

/** Something the "!" bubble can float over: a point and how tall the thing is. */
interface BubbleSpot {
  x: number;
  y: number;
  height: number;
}

/**
 * The world: one room at a time, loaded from its Tiled map (state.room), with both boys,
 * the room's NPCs, enemies and pickups, swapping, pausing, and doors to other rooms. Going
 * through a door fades out and restarts this scene in the new room.
 */
export class WorldScene extends Phaser.Scene {
  private controls!: Controls;
  private boys!: Record<BoyId, Boy>;
  private enemies: Enemy[] = [];
  /** Solid things standing in the room (torches, orbs, pots...), which also stop a pushed block. */
  private standing: Phaser.GameObjects.GameObject[] = [];
  /** What enemies bump into: the walls, blockers and gaps (kept for slimes a boss croaks up). */
  private enemyWalls: Phaser.Types.Physics.Arcade.ArcadeColliderType[] = [];
  /** Pits stop walking enemies; flying ones (bats) pass over. */
  private enemyPits: Phaser.Types.Physics.Arcade.ArcadeColliderType[] = [];
  private pickups: Pickup[] = [];
  /** Hearts and coins left by beaten enemies. */
  private drops: Drop[] = [];
  private npcs: Npc[] = [];
  private chests: Chest[] = [];
  private chickens: Chicken[] = [];
  private critters!: Critters;
  private fireflies!: Fireflies;
  private locks: LockedDoor[] = [];
  private pedestals: Pedestal[] = [];
  private clearGates!: ClearGates;
  private fogWalls!: FogWalls;
  private mistPuffs?: MistPuffs;
  /** The "!" shown over an NPC the leader can talk to. */
  private talkBubble!: Phaser.GameObjects.Image;
  /** Game frame in which the last conversation closed. */
  private talkEndedFrame = -1;
  /** Hearts are shared, so the short invulnerability after a hit is shared too. */
  private teamInvulnerability = createInvulnerability();
  /** Enemies already hit by the current swing; one swing hits each enemy once. */
  private hitThisSwing = new Set<Enemy>();
  private room!: Room;
  /** The dungeon this room belongs to (its small keys), if any. */
  private get dungeon(): DungeonId | undefined {
    return dungeonOf(this.room.key);
  }
  private puzzle!: PushPuzzle;
  private torches!: TorchPuzzle;
  /** Only in dark, dusk, mist and gloom rooms. */
  private darkness?: Darkness;
  /** How far the Gloom has closed in on a gloom room (0 lit, 1 dark). */
  private gloom = 0;
  /** The gusts the leader is standing in: each blows once as he steps in. */
  private inGusts = new Set<GustSpot>();
  /** The map's `glow` objects in any other room, which has no darkness to light up. */
  private litRoomGlows?: Glows;
  /** What Tanner is doing with a block, for his push or pull animation. */
  private lean: Lean | undefined;
  /** Time left stepping back with a block he is pulling; input is ignored meanwhile. */
  private pullMs = 0;
  private liftables!: Liftables;
  private bombs!: Bombs;
  private breakables!: Breakables;
  private crumble!: CrumbleFloor;
  private carts!: MineCarts;
  /** Levers already flipped by this swing (each is flipped once a swing). */
  private leversThisSwing = new Set<LeverSpot>();
  /** Pits left where crumbling floor fell; gone when the room loads again. */
  private fallenPits: GapSpot[] = [];
  /** Where the leader last stood clear of crumbling floor: back here if it drops him. */
  private crumbleSafe: Point = { x: 0, y: 0 };
  private vines!: Vines;
  private orbs!: Orbs;
  private logs!: RollingLogs;
  private spores!: SporeClouds;
  private boomerang!: Boomerang;
  private bolts!: Bolts;
  private boltStatues!: BoltStatues;
  /** Storm crystals this swing has already clinked off. */
  private clinkedThisSwing = new Set<OrbSpot>();
  /** What the boomerang has hit this flight (each enemy and orb only once). */
  private struck = new Set<object>();
  /** Drops and pickups riding back on the boomerang: left alone until it's caught. */
  private fetching = new Set<object>();
  /** Time left raising a rock or pot over his head; input is ignored meanwhile. */
  private liftMs = 0;
  /** Rocktopus's ink is on the leader: the lantern light is small for this long. */
  private inkedMs = 0;
  /** Control hints a trigger shows once its conversation is over. */
  private hintsAfterTalk: HintId[] = [];
  /**
   * Doors stay shut until the leader stands outside every door, so arriving on (or next
   * to) a doorway never bounces the boys straight back.
   */
  private doorsArmed = false;
  /** Frames in which a knock back may still have moved the leader (see `checkDoors`). */
  private knockedFrames = 0;

  constructor() {
    super('World');
  }

  create(data: WorldSceneData = {}): void {
    this.controls = new Controls(this);
    this.enemies = [];
    this.pickups = [];
    this.drops = [];
    this.npcs = [];
    this.chests = [];
    this.chickens = [];
    this.locks = [];
    this.pedestals = [];
    this.teamInvulnerability = createInvulnerability();
    this.hitThisSwing.clear();
    this.doorsArmed = false;
    this.knockedFrames = 0;
    this.lean = undefined;
    this.pullMs = 0;
    this.liftMs = 0;
    this.inkedMs = 0;
    this.fallenPits = [];
    this.hintsAfterTalk = [];

    const state = getState();
    const start = resolveStart(
      state.room,
      state.position,
      (key) => this.loadRoom(key),
      START_MAP,
      data.arriveAt,
    );
    if (data.arriveAt !== undefined && data.arriveAlong !== undefined) {
      Object.assign(start, arrivalAlong(start.room, data.arriveAt, start, data.arriveAlong));
    }
    this.room = start.room;
    state.room = start.room.key;
    state.position = { x: start.x, y: start.y };

    const solid = this.buildRoom();
    const objects = this.room.objects;
    // Boys and enemies walk around NPCs and chests.
    const blockers = [
      ...objects.npcs.map((npc) => this.createNpc(npc)),
      ...objects.chests.map((chest) => this.createChest(chest)),
      ...objects.crystals.flatMap((crystal) => this.createCrystal(crystal) ?? []),
    ];
    this.puzzle = new PushPuzzle(this, this.room, state);
    blockers.push(...this.puzzle.solids);
    this.orbs = new Orbs(this, objects.orbs);
    this.logs = new RollingLogs(this, objects.logs);
    this.spores = new SporeClouds(this);
    this.boomerang = new Boomerang(this);
    this.bolts = new Bolts(this);
    this.boltStatues = new BoltStatues(this, objects.boltStatues, state);
    blockers.push(...this.boltStatues.solids);
    this.struck = new Set();
    this.fetching = new Set();
    blockers.push(...this.orbs.solids);
    this.liftables = new Liftables(this, objects.liftables);
    blockers.push(...this.liftables.solids);
    this.vines = new Vines(this, objects.vines, this.room.tileSize, state);
    blockers.push(...this.vines.solids);
    this.bombs = new Bombs(this);
    this.breakables = new Breakables(
      this,
      objects.cracked,
      objects.boulders,
      this.room.tileSize,
      state,
    );
    blockers.push(...this.breakables.solids);
    this.crumble = new CrumbleFloor(this, objects.crumbles, this.room.tileSize, CRUMBLE_DEPTH);
    this.carts = new MineCarts(this, this.room, RAIL_DEPTH);
    blockers.push(...this.carts.solids);
    this.gloom = 0;
    this.inGusts = new Set();
    this.torches = new TorchPuzzle(this, this.room, state);
    blockers.push(...this.torches.solids);
    this.locks = objects.locks.map((spot) => new LockedDoor(this, spot, state));
    blockers.push(...this.locks.flatMap((lock) => lock.solids));
    this.pedestals = objects.pedestals.map((spot) => new Pedestal(this, spot, state));
    blockers.push(...this.pedestals.map((pedestal) => pedestal.blocker));
    // Some enemies only turn up later in the story (e.g. once the boys have a sword).
    const has = (flag: FlagName) => hasFlag(state, flag);
    const enemySpots = objects.enemies.filter((spot) => spotShows(spot, has));
    this.clearGates = new ClearGates(this, objects.clearGates, enemySpots.length > 0, state);
    blockers.push(...this.clearGates.solids);
    this.fogWalls = new FogWalls(
      this,
      objects.fogWalls.filter((wall) => fogStands(wall, has, enemySpots.length > 0)),
    );
    blockers.push(...this.fogWalls.solids);
    const pushed = new Set<unknown>(this.puzzle.solids);
    this.standing = blockers.filter((thing) => !pushed.has(thing));
    this.talkBubble = this.add
      .image(0, 0, 'talk-bubble')
      .setOrigin(0.5, 1)
      .setDepth(ABOVE_DEPTH + 1)
      .setVisible(false);
    this.talkEndedFrame = -1;
    const offs = [
      events.on('dialogue_speaking', ({ speaker }) => this.showSpeaking(speaker)),
      events.on('spores_released', (at) => this.spores.puff(at)),
      events.on('boss_croaked', (at) => this.croakSlimes(at)),
      events.on('boss_rock_landed', (at) => this.rockLanded(at)),
      events.on('boss_blew_out', ({ count }) => this.blowOutForBoss(count)),
      events.on('boss_called_slime', (at) => this.callSlime(at)),
      events.on('boss_says', ({ dialogueId }) => this.sayInFight(dialogueId)),
      events.on('boss_inked', ({ ms }) => (this.inkedMs = ms)),
      events.on('dialogue_finished', ({ gave, cutscene }) => {
        this.talkEndedFrame = this.game.loop.frame;
        if (cutscene) this.startCutscene(cutscene);
        else if (gave) this.holdUpGift(gave);
        else this.showHintsAfterTalk();
      }),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));

    // Blocks reset when a room loads, so one may now be where the boys would appear.
    // Nor on crumbling floor: it would drop him with nowhere safe to put him back.
    const covered = (bx: number, by: number) =>
      this.spotCovered(bx, by) ||
      this.crumble.touches(boxAtFeet(bx, by, BOY_BODY_WIDTH, BOY_BODY_HEIGHT));
    const throughDoor = data.arriveAt !== undefined;
    const { x, y, facing } = clearStart(this.room, start, throughDoor, covered);
    state.position = { x, y };
    const behind = spotBehind(
      this.room,
      x,
      y,
      facing,
      FOLLOW_DISTANCE,
      (bx, by) =>
        covered(bx, by) ||
        this.chests.some(({ spot, look }) =>
          rectsOverlap(boxAtFeet(spot.x, spot.y, look.bodyWidth, look.bodyHeight), {
            x: bx,
            y: by,
            width: 1,
            height: 1,
          }),
        ),
    );
    const tannerLeads = state.activeBoy === 'tanner';
    const [tannerAt, oliverAt] = tannerLeads ? [{ x, y }, behind] : [behind, { x, y }];
    this.boys = {
      tanner: this.createBoy('tanner', tannerAt.x, tannerAt.y, facing),
      oliver: this.createBoy('oliver', oliverAt.x, oliverAt.y, facing),
    };
    this.crumbleSafe = { x, y };
    const gaps = objects.gaps.map((gap) => this.createGap(gap));
    for (const boy of Object.values(this.boys)) {
      this.physics.add.collider(boy.sprite, solid);
      for (const blocker of blockers) this.physics.add.collider(boy.sprite, blocker);
      // A dashing boy sails over gaps.
      for (const gap of gaps) {
        this.physics.add.collider(boy.sprite, gap, undefined, () => boy.dashMs <= 0);
      }
    }

    this.enemyWalls = [solid, ...blockers];
    this.enemyPits = [...gaps];
    for (const spot of enemySpots) this.addEnemy(ENEMIES[spot.enemyId], spot.x, spot.y);
    const calm = missingItems(state, [CHICKEN_SWALLOWED]).length === 0;
    for (const area of objects.chickens) {
      const chicken = new Chicken(this, area, calm);
      this.physics.add.collider(chicken.sprite, solid);
      for (const blocker of blockers) this.physics.add.collider(chicken.sprite, blocker);
      this.chickens.push(chicken);
    }
    this.critters = new Critters(this, objects.critters, this.room, ABOVE_DEPTH);
    const free = objects.fireflies.filter((spot) => !hasFlag(state, spot.flag));
    this.fireflies = new Fireflies(this, free, FIREFLY_DEPTH);
    for (const spot of objects.pickups) {
      if (this.pickupThere(spot)) this.createPickup(spot);
    }

    const goesDark = this.room.dark || this.room.gloom;
    this.darkness = goesDark
      ? new Darkness(this, DARK_DEPTH, GLOW_DEPTH)
      : this.room.dusk
        ? new Darkness(this, DARK_DEPTH, GLOW_DEPTH, DUSK_ALPHA, DUSK_COLOR)
        : this.room.mist
          ? new Darkness(this, DARK_DEPTH, GLOW_DEPTH, MIST_ALPHA, MIST_COLOR)
          : this.room.evening
            ? new Darkness(this, DARK_DEPTH, GLOW_DEPTH, EVENING_ALPHA, EVENING_COLOR)
            : undefined;
    this.litRoomGlows = this.darkness ? undefined : new Glows(this, GLOW_DEPTH);
    this.mistPuffs = this.room.mist
      ? new MistPuffs(this, this.room.widthPx, this.room.heightPx, MIST_PUFF_DEPTH)
      : undefined;
    this.updateDarkness(0);

    const { widthPx, heightPx } = this.room;
    this.physics.world.setBounds(0, 0, widthPx, heightPx);
    this.cameras.main.setBounds(0, 0, widthPx, heightPx);
    this.cameras.main.startFollow(this.leader.sprite, true);

    // The HUD keeps running through room changes; launching it again would restart it.
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    if (data.arriveAt !== undefined || data.fadeIn) this.fadeInArrival();
    events.emit('room_entered', { room: state.room });
    // Saving on arrival means a reload never loses more than the current room.
    saves.save(state);
  }

  override update(_time: number, delta: number): void {
    // Lights keep flickering and fog drifting while the boys talk or change rooms.
    this.updateDarkness(delta);
    this.fogWalls.update(delta);
    this.mistPuffs?.update(delta);
    if (!modes.acceptsGameplayInput) {
      this.controls.clearPresses();
      return;
    }
    // Phaser updates the UI scene before this one, so the press that just closed the
    // dialogue box is still waiting here; drop it so it doesn't start the talk again.
    if (this.game.loop.frame === this.talkEndedFrame) this.controls.justPressed('interact');

    if (this.controls.justPressed('pause')) {
      this.pauseGame();
      return;
    }
    const leader = this.leader;
    // Counted down before `busy`, so the frame a pull ends he still has hold of the block.
    this.pullMs = Math.max(0, this.pullMs - delta);
    this.liftMs = Math.max(0, this.liftMs - delta);
    leader.throwMs = Math.max(0, leader.throwMs - delta);
    const busy =
      leader.swingMs > 0 ||
      leader.throwMs > 0 ||
      leader.knockbackMs > 0 ||
      leader.dashMs > 0 ||
      this.pullMs > 0 ||
      this.liftMs > 0;
    const carrying = this.carrying;
    // Carrying, Attack or Interact throws; both presses are used up so neither swings next.
    if (carrying) {
      const attack = this.controls.justPressed('attack');
      const interact = this.controls.justPressed('interact');
      if ((attack || interact) && !busy) this.throwCarried();
      // A bomb he pulled out with the Item button goes the same way: thrown or set down.
      else if (this.bombs.carrying && this.controls.justPressed('item') && !busy) this.useBombs();
    }
    if (this.controls.justPressed('dash') && !busy && !carrying) this.startDash();
    const occupied = busy || carrying;
    if (this.controls.justPressed('swap') && !occupied) this.swap();
    if (this.controls.justPressed('attack') && !occupied && this.hasSword) this.startSwing();
    if (this.controls.justPressed('item') && !occupied) this.useItem();
    const talkTo = occupied ? undefined : this.talkableNpc();
    const look = occupied || talkTo ? undefined : this.inspectable();
    const chest = occupied || talkTo || look ? undefined : this.openableChest();
    const torch = occupied || talkTo || look || chest ? undefined : this.lightableTorch();
    const lock = occupied || talkTo || look || chest || torch ? undefined : this.facedLock();
    const pedestal =
      occupied || talkTo || look || chest || torch || lock ? undefined : this.facedPedestal();
    const bomb =
      occupied || talkTo || look || chest || torch || lock || pedestal
        ? undefined
        : this.bombInFront();
    const liftable =
      occupied || talkTo || look || chest || torch || lock || pedestal || bomb
        ? undefined
        : this.liftableInFront();
    if (this.controls.justPressed('interact')) {
      if (talkTo) {
        this.startTalk(talkTo);
        return;
      }
      if (look) {
        this.startInspect(look);
        return;
      }
      if (chest) {
        this.openChestInFront(chest);
        return;
      }
      if (torch) this.lightTorchInFront(torch);
      if (lock) {
        this.tryLock(lock);
        return;
      }
      if (pedestal) {
        this.takeFromPedestal(pedestal);
        return;
      }
      if (bomb) this.liftBomb(bomb);
      else if (liftable) this.startLift(liftable);
    }

    this.tickTimers(delta);
    const gripping = this.isGripping(occupied);
    // Gripping a block he stands still facing it; pulling moves him with the block; lifting
    // he stands still.
    if (gripping || this.pullMs > 0 || this.liftMs > 0 || leader.throwMs > 0) {
      leader.sprite.setVelocity(0, 0);
    } else this.moveLeader();
    if (this.liftMs <= 0) this.liftables.carryAt(leader.sprite);
    this.bombs.carryAt(leader.sprite);
    this.moveFollower();
    this.updatePuzzle(delta, occupied, gripping);
    this.checkCartHits();
    this.updateTimers(delta);
    this.checkSwordHits();
    this.updateThrows(delta);
    this.updateBombs(delta);
    this.updateCrumble(delta);
    this.updateGusts();
    this.lightEnemies();
    for (const enemy of this.enemies) enemy.update(delta, this.leader.sprite, this.enemies);
    this.logs.update(delta);
    this.spores.update(delta);
    this.updateBoomerang(delta);
    this.updateBolts(delta, occupied || gripping);
    this.checkEnemyTouch();
    for (const chicken of this.chickens) chicken.update(delta, this.leader.sprite);
    this.critters.update(delta, this.leader.sprite);
    if (this.checkChickenCatch()) return;
    this.fireflies.update(delta, this.leader.sprite);
    if (this.checkFireflyTouch()) return;
    this.checkPickups();
    this.updateDrops(delta);
    for (const boy of Object.values(this.boys)) {
      this.animateBoy(boy);
      this.syncDepthAndShadow(boy);
    }
    this.leader.sprite.setVisible(flickerVisible(this.teamInvulnerability, FLICKER_INTERVAL_MS));
    this.updateTalkBubble(
      talkTo ??
        (look && this.inspectBubbleSpot(look)) ??
        (chest && this.chestBubbleSpot(chest)) ??
        (torch && this.torchBubbleSpot(torch)) ??
        lock?.bubbleSpot ??
        pedestal?.bubbleSpot ??
        (bomb && this.bombs.bubbleSpot(bomb)) ??
        (liftable && this.liftables.bubbleSpot(liftable)),
    );
    if (this.checkDoors() || this.checkTriggers()) return;

    // Mid-dash he may be over a gap, which is no place to load a save into.
    if (this.leader.dashMs <= 0) this.rememberPosition();
  }

  private rememberPosition(): void {
    const state = getState();
    state.position.x = Math.round(this.leader.sprite.x);
    state.position.y = Math.round(this.leader.sprite.y);
  }

  private get leader(): Boy {
    return this.boys[getState().activeBoy];
  }

  private get follower(): Boy {
    return this.boys[getState().activeBoy === 'tanner' ? 'oliver' : 'tanner'];
  }

  private get hasSword(): boolean {
    return hasFlag(getState(), 'has_sword');
  }

  /** Reads and checks a map that PreloadScene loaded into the tilemap cache. */
  private loadRoom(key: MapKey): Room {
    const entry = this.cache.tilemap.get(key) as { data: TiledMap } | undefined;
    if (!entry) throw new Error(`Map ${key} is not loaded`);
    return parseRoom(key, entry.data);
  }

  /**
   * Builds the current room's tile layers from its Tiled map (CLAUDE.md order: Ground,
   * Decor, Collision, Above). Returns the invisible Collision layer for physics.
   */
  private buildRoom(): Phaser.Tilemaps.TilemapLayer {
    const key = this.room.key;
    const map = this.make.tilemap({ key });
    const tilesets = MAPS[key].tilesets.map((name) => {
      const tileset = map.addTilesetImage(name, name);
      if (!tileset) throw new Error(`Tileset ${name} in map ${key} is not loaded`);
      return tileset;
    });

    const makeLayer = (name: string, depth: number) => {
      // gpu is off (the default), so this is a plain TilemapLayer, which collisions need.
      const layer = map.createLayer(name, tilesets);
      if (!(layer instanceof Phaser.Tilemaps.TilemapLayer)) {
        throw new Error(`Map ${key} has no layer ${name}`);
      }
      return layer.setDepth(depth);
    };
    makeLayer('Ground', GROUND_DEPTH);
    makeLayer('Decor', DECOR_DEPTH);
    const solid = makeLayer('Collision', DECOR_DEPTH).setVisible(false);
    solid.setCollisionByExclusion([EMPTY_TILE]);
    makeLayer('Above', ABOVE_DEPTH);
    return solid;
  }

  /** Puts the sprite's feet at (x, y) so depth = y gives correct Y-sorting. */
  private placeAtFeet(sprite: Phaser.GameObjects.Sprite, art: CharacterSprite): void {
    sprite.setOrigin(0.5, art.feetY / CHARACTER_FRAME_SIZE);
  }

  private createBoy(id: BoyId, x: number, y: number, facing: Facing): Boy {
    const art: CharacterSprite = CHARACTER_SPRITES[id];
    const shadow = this.add.image(x, y, 'shadow').setAlpha(SHADOW_ALPHA);
    const sprite = this.physics.add.sprite(x, y, art.idle);
    this.placeAtFeet(sprite, art);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    body.setOffset((CHARACTER_FRAME_SIZE - BOY_BODY_WIDTH) / 2, art.feetY - BOY_BODY_HEIGHT);
    body.setCollideWorldBounds(true);
    const boy: Boy = {
      id,
      art,
      sprite,
      shadow,
      facing,
      swingMs: 0,
      throwMs: 0,
      blockMs: 0,
      knockbackMs: 0,
      dashMs: 0,
      dashCooldownMs: 0,
      dashFrom: { x, y },
    };
    this.animateBoy(boy);
    this.syncDepthAndShadow(boy);
    return boy;
  }

  /** A character who stands still on its idle animation and blocks the boys. */
  private createNpc(npc: NpcSpot): Phaser.GameObjects.Zone {
    const art: CharacterSprite = CHARACTER_SPRITES[npc.character];
    this.add
      .image(npc.x, npc.y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(npc.y - 0.5);
    const sprite = this.add.sprite(npc.x, npc.y, art.idle).setDepth(npc.y);
    this.placeAtFeet(sprite, art);
    sprite.play(animationKey(art.idle, npc.facing));
    this.npcs.push({
      id: npc.character,
      x: npc.x,
      y: npc.y,
      art,
      sprite,
      facing: npc.facing,
      dialogueId: npc.dialogueId,
    });

    const blocker = this.add.zone(
      npc.x,
      npc.y - NPC_BODY_HEIGHT / 2,
      NPC_BODY_WIDTH,
      NPC_BODY_HEIGHT,
    );
    this.physics.add.existing(blocker, true);
    return blocker;
  }

  /** Whether a pickup spot is in the room now: not taken yet, and its `needs_flag` set. */
  private pickupThere(spot: PickupSpot): boolean {
    if (this.pickups.some((pickup) => pickup.spot === spot)) return false;
    const state = getState();
    const def: PickupDef = PICKUPS[spot.pickupId];
    const shows = spotShows(spot, (flag) => hasFlag(state, flag));
    if (def.bombs) return shows && hasFlag(state, 'has_bombs');
    if (def.heals) return shows;
    return isPickupThere(state, def.items, spot.flag) && shows;
  }

  /**
   * Something lying on the ground, drawn at its centre with a shadow where it touches the
   * ground. Y-sorted by that ground point, and shines now and then if it has a shine.
   */
  private createPickup(spot: PickupSpot): void {
    const { pickupId: id, flag, x, y } = spot;
    const def = PICKUPS[id];
    const groundY = y + def.groundY;
    const shadow = this.add
      .image(x, groundY, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(groundY - 0.5);
    const image = this.add.sprite(x, y, def.icon).setDepth(groundY);
    const pickup: Pickup = { id, flag, spot, image, shadow };
    if ('shine' in def) {
      const shineKey = animationKey(def.shine.sheet, 'down');
      // After a shine, show the still picture again until the next one.
      image.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => image.setTexture(def.icon));
      pickup.shine = this.time.addEvent({
        delay: def.shine.everyMs,
        loop: true,
        callback: () => image.play(shineKey),
      });
    }
    this.pickups.push(pickup);
  }

  /** A chest standing on its ground point, shown open if its flag is already set. */
  private createChest(spot: ChestSpot): Phaser.GameObjects.Zone {
    const look: ChestLook = CHEST_SIZES[spot.size];
    const { x, y } = spot;
    const shadow = this.add
      .image(x, y - 1, 'shadow')
      .setScale(look.shadowScale)
      .setAlpha(SHADOW_ALPHA)
      .setDepth(y - 0.5);
    const texture = isChestOpen(getState(), spot) ? look.open : look.closed;
    const image = this.add.image(x, y, texture).setDepth(y);
    // The ground row sits on the map point; pictures differ in height, so use this one's.
    image.setOrigin(0.5, look.groundY / image.height);
    const blocker = this.add.zone(x, y - look.bodyHeight / 2, look.bodyWidth, look.bodyHeight);
    this.physics.add.existing(blocker, true);
    const chest: Chest = { spot, look, image, shadow, blocker, hidden: false };
    this.chests.push(chest);
    if (!allTorchesLit(getState(), spot.needsTorches)) this.setChestHidden(chest, true);
    return blocker;
  }

  /**
   * A crystal cluster standing on its ground point, lit by its glow; solid unless its look
   * is floor sprigs (then there's no blocker).
   */
  private createCrystal({
    look,
    x,
    y,
  }: Point & { look: CrystalLook }): Phaser.GameObjects.Zone | undefined {
    const def = CRYSTAL_LOOKS[look];
    const image = this.add.image(x, y, def.texture).setDepth(y);
    image.setOrigin(0.5, def.groundY / image.height);
    if (!('body' in def)) return undefined;
    const blocker = this.add.zone(x, y - def.body.height / 2, def.body.width, def.body.height);
    this.physics.add.existing(blocker, true);
    return blocker;
  }

  private setChestHidden(chest: Chest, hidden: boolean): void {
    chest.hidden = hidden;
    chest.image.setVisible(!hidden);
    chest.shadow.setVisible(!hidden);
    (chest.blocker.body as Phaser.Physics.Arcade.StaticBody).enable = !hidden;
  }

  /** Chests waiting for torches appear with a sparkle once all their torches are lit. */
  private revealChests(): void {
    const state = getState();
    for (const chest of this.chests) {
      if (!chest.hidden || !allTorchesLit(state, chest.spot.needsTorches)) continue;
      this.setChestHidden(chest, false);
      this.poof(chest.spot.x, chest.spot.y - chest.look.height / 2);
    }
  }

  private moveLeader(): void {
    const boy = this.leader;
    // Keeps the velocity set when the knockback or dash started.
    if (boy.knockbackMs > 0 || boy.dashMs > 0) return;
    if (boy.swingMs > 0) {
      boy.sprite.setVelocity(0, 0);
      return;
    }
    // A blocked bolt nudges him back; he keeps facing it, so the next one is blocked too.
    if (boy.blockMs > BLOCK_MS - BLOCK_NUDGE_MS) {
      const { x, y } = FACING_STEP[boy.facing];
      boy.sprite.setVelocity(-x * BLOCK_NUDGE_SPEED, -y * BLOCK_NUDGE_SPEED);
      return;
    }
    const input = this.controls.direction();
    const carrying = this.carrying;
    const slow = (carrying ? CARRY_SPEED_FACTOR : 1) * this.sporeSlow(boy);
    const v = velocityFromInput(input, SPEEDS[boy.id] * slow);
    boy.sprite.setVelocity(v.x, v.y);
    if (v.x !== 0 || v.y !== 0) events.emit('ability_used', { ability: 'move' });
    boy.facing = facingFromInput(input, boy.facing);
  }

  /** Inside a puffshroom's spore cloud a boy walks slowly (a dash still gets him out). */
  private sporeSlow(boy: Boy): number {
    return this.spores.slows(boy.sprite) ? SPORE_SLOW : 1;
  }

  private moveFollower(): void {
    const boy = this.follower;
    const target = this.leader.sprite;
    const dx = target.x - boy.sprite.x;
    const dy = target.y - boy.sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= FOLLOW_DISTANCE) {
      boy.sprite.setVelocity(0, 0);
      return;
    }
    const speed = SPEEDS[this.leader.id] * this.sporeSlow(boy);
    boy.sprite.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    boy.facing = facingFromVelocity(dx, dy, boy.facing);
  }

  /** Tanner holds Interact right up against a block he faces: he grips it. */
  private isGripping(occupied: boolean): boolean {
    const boy = this.leader;
    if (boy.id !== PUSH_BOY || occupied || !this.controls.isDown('interact')) return false;
    return this.puzzle.canGrip(this.pusherFrom(boy.facing));
  }

  private pusherFrom(direction: Facing): Pusher {
    return {
      feet: this.leader.sprite,
      body: { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT },
      direction,
    };
  }

  private updatePuzzle(delta: number, occupied: boolean, gripping: boolean): void {
    const boy = this.leader;
    const input = this.controls.direction();
    let pusher: Pusher | undefined;
    if (gripping) {
      pusher = { ...this.pusherFrom(boy.facing), grip: { heaving: isPulling(boy.facing, input) } };
    } else {
      const direction = pushDirection(input);
      const canPush = boy.id === PUSH_BOY && !occupied && boy.swingMs <= 0;
      pusher = canPush && direction ? this.pusherFrom(direction) : undefined;
    }
    // Pulling, he moves out of the block's way, so the boys don't count as in the way.
    const step = this.puzzle.update(delta, pusher, () => this.takenSpots(!gripping));
    const carts = this.carts.update(delta, pusher?.grip ? undefined : pusher, (box) =>
      this.cartCanEnter(box),
    );
    for (const cart of carts.stopped) this.cartStopped(cart);
    this.lean = step.lean ?? (carts.pushing ? 'push' : undefined);
    if (step.stepBack) this.stepBack(step.stepBack);
    if (step.fell) {
      const { at, inMs } = step.fell;
      this.time.delayedCall(inMs, () => this.fallIn(at));
    }

    const state = getState();
    const { solved, opened } = this.puzzle.solve(state, this.carts.resting);
    if (!solved) return;
    for (const { x, y } of opened) this.poof(x, y);
    saves.save(state);
  }

  /**
   * A cart may roll into this tile: floor, no pit and nothing solid (blocks, closed gates,
   * boulders, vines, torches, fog). Other carts and levers are MineCarts' own business.
   */
  private cartCanEnter(box: Rect): boolean {
    const inner = { x: box.x + 2, y: box.y + 2, width: box.width - 4, height: box.height - 4 };
    return (
      isWalkable(this.room, box.x + box.width / 2, box.y + box.height / 2) &&
      !this.pits.some((pit) => rectsOverlap(pit, inner)) &&
      !this.puzzle.covers(inner) &&
      !this.breakables.covers(inner) &&
      !this.vines.covers(inner) &&
      !this.torches.covers(inner) &&
      !this.clearGates.covers(inner) &&
      !this.fogWalls.covers(inner)
    );
  }

  /** A cart that comes to a stop on a timed switch knocks it on: its gates open for a while. */
  private cartStopped(cart: Cart): void {
    const at = this.carts.pointOf(cart);
    const size = this.room.tileSize;
    for (const s of this.room.objects.switches) {
      if (s.timerMs === undefined) continue;
      const on = at.x >= s.x && at.x < s.x + size && at.y >= s.y && at.y < s.y + size;
      if (on) this.puzzle.openFor(s.flag, s.timerMs);
    }
  }

  /** A rolling cart runs over enemies (each once a roll) and the leader, unless he's dashing. */
  private checkCartHits(): void {
    for (const { cart, box } of this.carts.rolling) {
      const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      for (const enemy of this.enemies) {
        if (enemy.defeated || enemy.passesThrough || cart.hit.has(enemy)) continue;
        if (!rectsOverlap(box, enemy.hurtbox)) continue;
        cart.hit.add(enemy);
        const knockback = knockbackVelocity(middle, enemy.feet, CART_KNOCKBACK_SPEED);
        this.damageEnemy(enemy, { damage: CART_DAMAGE, knockback });
      }
      const leader = this.leader;
      if (isInvulnerable(this.teamInvulnerability) || leader.dashMs > 0) continue;
      if (rectsOverlap(box, this.hurtboxOf(leader))) this.hurtLeader(CART_BOY_DAMAGE, middle);
    }
  }

  /** Tanner steps back with the block he pulls, sliding along with it. */
  private stepBack(offset: Point): void {
    const sprite = this.leader.sprite;
    this.pullMs = PUSH_SLIDE_MS;
    this.tweens.add({
      targets: sprite,
      x: sprite.x + offset.x,
      y: sprite.y + offset.y,
      duration: PUSH_SLIDE_MS,
    });
  }

  /**
   * Where a block mustn't slide: people, enemies, chests, pickups and doorways (PushPuzzle
   * deals with gaps, since a loose block may be pushed into one).
   * `withBoys` false leaves the boys out (a pulled block slides to where Tanner stands).
   */
  private takenSpots(withBoys = true): Rect[] {
    const { doors, npcs, chests } = this.room.objects;
    const boys = withBoys ? Object.values(this.boys) : [];
    return [
      ...doors,
      ...this.fogWalls.spots,
      ...this.standingSpots(),
      ...boys.map((boy) => boxAtFeet(boy.sprite.x, boy.sprite.y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT)),
      ...this.enemies.map((enemy) => enemy.hurtbox),
      ...npcs.map((npc) => boxAtFeet(npc.x, npc.y, NPC_BODY_WIDTH, NPC_BODY_HEIGHT)),
      ...chests.map((chest) => {
        const look = CHEST_SIZES[chest.size];
        return boxAtFeet(chest.x, chest.y, look.bodyWidth, look.bodyHeight);
      }),
      ...this.pickups.map(({ image }) => image.getBounds()),
      ...this.carts.resting,
      ...this.carts.rolling.map(({ box }) => box),
    ];
  }

  /** Where the room's solid things stand now; a broken or lifted one has no body left. */
  private standingSpots(): Rect[] {
    return this.standing.flatMap((thing) => {
      const body = thing.body as Phaser.Physics.Arcade.StaticBody | null | undefined;
      if (!body?.enable) return [];
      return [{ x: body.x, y: body.y, width: body.width, height: body.height }];
    });
  }

  private tickTimers(delta: number): void {
    tickInvulnerability(this.teamInvulnerability, delta);
    for (const boy of Object.values(this.boys)) {
      boy.swingMs = Math.max(0, boy.swingMs - delta);
      boy.blockMs = Math.max(0, boy.blockMs - delta);
      boy.knockbackMs = Math.max(0, boy.knockbackMs - delta);
      boy.dashCooldownMs = Math.max(0, boy.dashCooldownMs - delta);
      if (boy.dashMs > 0) this.tickDash(boy, delta);
    }
  }

  private startDash(): void {
    const boy = this.leader;
    if (boy.id !== DASH_BOY || boy.dashCooldownMs > 0) return;
    const input = this.controls.direction();
    boy.facing = facingFromInput(input, boy.facing);
    const v = dashVelocity(input, boy.facing, DASH_SPEED);
    boy.sprite.setVelocity(v.x, v.y);
    boy.dashFrom = { x: boy.sprite.x, y: boy.sprite.y };
    boy.dashMs = DASH_MS;
    boy.dashCooldownMs = DASH_MS + DASH_COOLDOWN_MS;
    events.emit('ability_used', { ability: 'dash' });
    const sheet = (this.hasSword ? boy.art.armed?.dash : undefined) ?? boy.art.dash;
    if (sheet) boy.sprite.play(animationKey(sheet, boy.facing));
    this.dust(boy.sprite.x, boy.sprite.y);
  }

  private tickDash(boy: Boy, delta: number): void {
    const before = Math.ceil(boy.dashMs / DASH_DUST_EVERY_MS);
    boy.dashMs = Math.max(0, boy.dashMs - delta);
    if (boy.dashMs <= 0) this.endDash(boy);
    else if (Math.ceil(boy.dashMs / DASH_DUST_EVERY_MS) < before) {
      this.dust(boy.sprite.x, boy.sprite.y);
    }
  }

  /** Lands the dash. Coming down in a gap puts the boy back where he took off, unhurt. */
  private endDash(boy: Boy): void {
    boy.dashMs = 0;
    boy.sprite.setVelocity(0, 0);
    const body = { width: BOY_BODY_WIDTH, height: BOY_BODY_HEIGHT };
    const landed = landingSpot(boy.sprite, body, this.pits);
    if (!landed) {
      const { x, y } = boy.sprite;
      if (this.overWater({ x, y: y - 1 })) this.burst(x, y, SPLASH);
      else this.dust(x, y);
      boy.sprite.setPosition(boy.dashFrom.x, boy.dashFrom.y);
      this.dust(boy.dashFrom.x, boy.dashFrom.y);
      return;
    }
    boy.sprite.setPosition(landed.x, landed.y);
    this.bringFollowerOver();
  }

  /** Every pit in the room: the map's own and those left by crumbling floor. */
  private get pits(): GapSpot[] {
    return [...this.room.objects.gaps, ...this.fallenPits];
  }

  /**
   * Crumbling floor: the leader's feet (not mid-dash) and lying bombs crack it; tiles that
   * fall become pits, taking bombs and drops on them along; a boy left over a hole drops
   * through.
   */
  private updateCrumble(delta: number): void {
    const leader = this.leader;
    const feet = boxAtFeet(leader.sprite.x, leader.sprite.y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    if (leader.dashMs <= 0) {
      this.crumble.press(feet);
      if (!this.crumble.touches(feet))
        this.crumbleSafe = { x: leader.sprite.x, y: leader.sprite.y };
    }
    for (const bomb of this.bombs.lying()) {
      this.crumble.press({ x: bomb.x - 1, y: bomb.y - 1, width: 2, height: 2 });
    }
    for (const tile of this.crumble.update(delta)) {
      this.openPit(tile, CRUMBLE_LOOKS[tile.look]);
      const middle = { x: tile.x + tile.width / 2, y: tile.y + tile.height / 2 };
      const look: CrumbleLookDef = CRUMBLE_LOOKS[tile.look];
      if (look.sky) this.burst(middle.x, middle.y, CLOUD_WISPS);
      else if (this.overWater(middle)) this.burst(middle.x, middle.y, SPLASH);
      this.bombs.sinkIn(tile);
      // A heart or coin lying there goes down with the floor.
      const over = (d: Drop) => rectsOverlap(tile, { x: d.x - 1, y: d.y - 1, width: 2, height: 2 });
      for (const drop of this.drops.filter(over)) {
        if (!this.fetching.has(drop)) this.removeDrop(drop);
      }
    }
    if (leader.dashMs <= 0 && this.crumble.fallsThrough(leader.sprite, BOY_BODY_HEIGHT)) {
      this.dropThroughFloor();
    } else if (this.crumble.fallsThrough(this.follower.sprite, BOY_BODY_HEIGHT)) {
      this.placeFollowerBehind();
    }
  }

  /**
   * A fallen tile turns into a pit, and walking stops at it as at any other. It's drawn,
   * unless the map shows the water or the sky under it.
   */
  private openPit({ x, y, width, height }: Rect, { water, sky }: CrumbleLookDef): void {
    const pit: GapSpot = { x, y, width, height, drawn: !water && !sky, ...(water && { water }) };
    this.fallenPits.push(pit);
    const zone = this.createGap(pit);
    for (const boy of Object.values(this.boys)) {
      this.physics.add.collider(boy.sprite, zone, undefined, () => boy.dashMs <= 0);
    }
    this.enemyPits.push(zone);
    for (const enemy of this.enemies) {
      if (!enemy.flies) this.physics.add.collider(enemy.sprite, zone);
    }
  }

  /** The floor went from under him: back where he stepped onto it, unhurt, like a dash. */
  private dropThroughFloor(): void {
    const leader = this.leader;
    const { x, y } = leader.sprite;
    if (this.overWater({ x, y: y - 1 })) this.burst(x, y, SPLASH);
    else this.dust(x, y);
    leader.sprite.setVelocity(0, 0);
    leader.sprite.setPosition(this.crumbleSafe.x, this.crumbleSafe.y);
    this.dust(this.crumbleSafe.x, this.crumbleSafe.y);
    this.placeFollowerBehind();
  }

  /** The other boy can't dash, so he reappears beside the leader instead of being stranded. */
  private bringFollowerOver(): void {
    // Crumbling floor counts too: he'd only break it and drop through.
    const across = [...this.pits, ...this.room.objects.crumbles];
    if (!crossesGap(this.follower.sprite, this.leader.sprite, across)) return;
    this.placeFollowerBehind();
  }

  /** Puts the follower back behind the leader, clear of pits, with a puff at each end. */
  private placeFollowerBehind(): void {
    const gaps = [...this.pits, ...this.room.objects.crumbles];
    const leader = this.leader;
    const follower = this.follower;
    const { x, y } = leader.sprite;
    const spot = spotBehind(this.room, x, y, leader.facing, FOLLOW_DISTANCE, (bx, by) =>
      gaps.some((gap) => rectsOverlap(boxAtFeet(bx, by, BOY_BODY_WIDTH, BOY_BODY_HEIGHT), gap)),
    );
    this.poof(follower.sprite.x, follower.sprite.y - BOY_BODY_CENTER_Y);
    follower.sprite.setPosition(spot.x, spot.y);
    follower.facing = leader.facing;
    this.poof(spot.x, spot.y - BOY_BODY_CENTER_Y);
  }

  /**
   * An invisible blocker over a pit. The pit is drawn here (placeholder art) unless the
   * map's own tiles already show it, like a creek under a broken bridge.
   */
  private createGap({ x, y, width, height, drawn }: GapSpot): Phaser.GameObjects.Zone {
    if (drawn) this.drawPit({ x, y, width, height });
    const blocker = this.add.zone(x + width / 2, y + height / 2, width, height);
    this.physics.add.existing(blocker, true);
    return blocker;
  }

  private drawPit({ x, y, width, height }: Rect): void {
    this.add
      .graphics()
      .setDepth(DECOR_DEPTH + 0.5)
      .fillStyle(GAP_COLORS.lip)
      .fillRect(x - 1, y, width + 2, height)
      .fillStyle(GAP_COLORS.pit)
      .fillRect(x, y, width, height)
      .fillStyle(GAP_COLORS.wall)
      .fillRect(x, y, width, Math.min(GAP_WALL_HEIGHT, height));
  }

  private startSwing(): void {
    const boy = this.leader;
    const armed = boy.art.armed;
    if (!armed) return;
    boy.swingMs = SWING_MS;
    this.hitThisSwing.clear();
    this.leversThisSwing.clear();
    this.clinkedThisSwing.clear();
    boy.sprite.setVelocity(0, 0);
    boy.sprite.play(animationKey(armed.swing, boy.facing));
    events.emit('ability_used', { ability: 'attack' });
  }

  /** The blade only hurts in the middle of the swing; each enemy is hit once per swing. */
  private checkSwordHits(): void {
    const boy = this.leader;
    const elapsed = SWING_MS - boy.swingMs;
    if (boy.swingMs <= 0 || elapsed < SWORD_ACTIVE_FROM_MS || elapsed > SWORD_ACTIVE_TO_MS) return;
    const blade = swordHitbox(boy.sprite.x, boy.sprite.y, boy.facing, SWORD);
    for (const enemy of bladeTargets(this.enemies, blade, this.hitThisSwing)) {
      this.hitThisSwing.add(enemy);
      this.hitEnemy(boy, enemy);
    }
    for (const broken of this.liftables.smash(blade)) this.shatter(broken);
    const state = getState();
    // A flagged vine (e.g. the woods entrance) is gone for good: save straight away.
    if (this.vines.cut(blade, state).flagged) saves.save(state);
    for (const orb of this.orbs.hitBy(blade)) {
      if (!orb.needsBolt) this.switchOrb(orb);
      else if (!this.clinkedThisSwing.has(orb)) {
        this.clinkedThisSwing.add(orb);
        this.burst(orb.x, orb.y - ORB_GLOW_HEIGHT, CLINK);
      }
    }
    for (const lever of this.carts.hitBy(blade)) {
      if (this.leversThisSwing.has(lever)) continue;
      this.leversThisSwing.add(lever);
      this.carts.flip(lever);
    }
  }

  /** A hit orb opens its gates for a while, or for good (then it stays lit and saves). */
  private switchOrb({ flag, timerMs, x, y }: OrbSpot): void {
    const state = getState();
    if (timerMs !== undefined) {
      this.puzzle.openFor(flag, timerMs);
      return;
    }
    if (hasFlag(state, flag)) return;
    for (const spot of this.puzzle.openForGood(flag, state)) this.poof(spot.x, spot.y);
    this.poof(x, y - ORB_GLOW_HEIGHT);
    saves.save(state);
  }

  /** Timed switches under the boys' feet, timers counting down, timed gates shutting. */
  private updateTimers(delta: number): void {
    const state = getState();
    const boys = Object.values(this.boys).map((boy) => boy.sprite);
    const bodies = boys.map(({ x, y }) => boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT));
    this.puzzle.tickTimers(delta, boys, bodies, state);
    this.orbs.show((flag) => this.puzzle.isOn(flag, state));
    this.carts.tickLevers(delta);
  }

  private hitEnemy(boy: Boy, enemy: Enemy): void {
    const combat = BOY_COMBAT[boy.id];
    const knockback = knockbackVelocity(boy.sprite, enemy.feet, combat.knockbackSpeed);
    if (combat.shakesScreen) this.cameras.main.shake(SCREEN_SHAKE_MS, SCREEN_SHAKE_INTENSITY);
    if (this.damageEnemy(enemy, { damage: combat.damage, knockback }) === 'blocked') {
      this.clink(boy, enemy);
    }
  }

  /** The blow bounced off a shell: sparks fly and the boy is pushed back (no harm done). */
  private clink(boy: Boy, enemy: Enemy): void {
    const { x, y } = boy.sprite;
    this.burst((x + enemy.feet.x) / 2, (y + enemy.feet.y) / 2 - BOY_BODY_CENTER_Y, CLINK);
    boy.swingMs = 0;
    boy.knockbackMs = KNOCKBACK_MS;
    const push = knockbackVelocity(enemy.feet, boy.sprite, CLINK_PUSH_SPEED);
    boy.sprite.setVelocity(push.x, push.y);
  }

  private addEnemy(def: EnemyDef, x: number, y: number): Enemy {
    const enemy = createEnemy(this, def, x, y);
    const { copies = [] } = enemy;
    const walls = enemy.flies ? this.enemyWalls : [...this.enemyWalls, ...this.enemyPits];
    for (const wall of walls) this.physics.add.collider(enemy.sprite, wall);
    enemy.setGround?.((x, y) => isWalkable(this.room, x, y));
    enemy.setGun?.({
      sees: (from) => this.boltReaches(from),
      fire: (from, dir, part = enemy) => this.bolts.fire(from, dir, { enemy: part }),
    });
    if (enemy instanceof Rocktopus) enemy.setHoles(this.room.objects.tentacleHoles);
    this.enemies.push(enemy, ...copies);
    return enemy;
  }

  /** Morty blows out the torches: all of them, or those furthest from the leader. */
  private blowOutForBoss(count?: number): void {
    const torches = this.room.objects.relightTorches;
    const chosen = torchesToBlow(torches, this.leader.sprite, count);
    this.blowOutTorches(chosen.map((torch) => torch.name));
  }

  /** A small Gloom slime creeps into Morty's dark. */
  private callSlime({ x, y }: Point): void {
    if (!isWalkable(this.room, x, y)) return;
    this.addEnemy(ENEMIES.gloom_slime_small, x, y);
    this.poof(x, y - CROAK_SLIME_DROP);
  }

  /** King Croakwart croaked: slimes pop out on open floor either side of him. */
  private croakSlimes({ x, y, count }: GameEvents['boss_croaked']): void {
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spot = { x: x + side * CROAK_SLIME_SPREAD, y: y + CROAK_SLIME_DROP };
      if (!isWalkable(this.room, spot.x, spot.y)) continue;
      this.addEnemy(ENEMIES.slime, spot.x, spot.y);
      this.poof(spot.x, spot.y - CROAK_SLIME_DROP);
    }
  }

  /** One of Rocktopus's rocks broke: a rock with a bomb in it leaves the bomb (a drop). */
  private rockLanded({ x, y, bomb }: GameEvents['boss_rock_landed']): void {
    if (bomb && isWalkable(this.room, x, y)) {
      this.drops.push(new Drop(this, 'bomb', x, y - DROPS.bomb.groundY));
    }
  }

  /** A blow lands; a beaten enemy poofs and may leave a drop. */
  private damageEnemy(enemy: Enemy, source: HitSource): HitOutcome | undefined {
    if (!this.enemies.includes(enemy)) return undefined;
    const outcome = enemy.takeHit(source);
    if (outcome === 'hurt' && enemy.def.brain === 'hopper' && enemy.def.split) {
      this.splitSlime(enemy, enemy.def.split);
      return outcome;
    }
    if (outcome !== 'defeated') return outcome;
    if (isBoss(enemy)) {
      this.beatBoss(enemy);
      return outcome;
    }
    this.poof(enemy.feet.x, enemy.feet.y - enemy.def.hurtbox.height / 2);
    enemy.destroy();
    this.dropLoot(enemy);
    this.enemies = this.enemies.filter((e) => e !== enemy);
    events.emit('enemy_died', { enemyId: enemy.def.id });
    if (this.enemies.length === 0) this.openClearGates();
    return outcome;
  }

  /**
   * A Gloom slime hurt but not beaten pops into small slimes either side of where it stood
   * (only on open floor; none is lost if there's no room, it just doesn't appear).
   */
  private splitSlime(enemy: Enemy, split: NonNullable<HopperDef['split']>): void {
    const at = enemy.feet;
    this.poof(at.x, at.y - enemy.def.hurtbox.height / 2);
    enemy.destroy();
    this.enemies = this.enemies.filter((e) => e !== enemy);
    for (const spot of splitSpots(at, split.count, split.spread)) {
      const free = isWalkable(this.room, spot.x, spot.y);
      this.addEnemy(ENEMIES[split.into], free ? spot.x : at.x, free ? spot.y : at.y);
    }
  }

  /** A beaten enemy may leave a heart or a coin where it stood. */
  private dropLoot(enemy: Enemy): void {
    this.dropFrom(LOOT_TABLES[enemy.def.loot], enemy.feet);
  }

  private dropFrom(table: LootTable, { x, y }: Point): void {
    const state = getState();
    const team = { hasBombs: hasFlag(state, 'has_bombs'), bombsLeft: bombCount(state) };
    const kind = rollLoot(table, Math.random, team);
    if (kind === null) return;
    this.drops.push(new Drop(this, kind, x, y - DROPS[kind].groundY));
  }

  /** The rock or pot in front of Tanner, if he's the one leading. */
  private liftableInFront(): LyingLiftable | undefined {
    const { id, sprite, facing } = this.leader;
    if (id !== LIFT_BOY) return undefined;
    return this.liftables.inFront(sprite.x, sprite.y, facing, TALK.front);
  }

  private startLift(lying: LyingLiftable): void {
    const boy = this.leader;
    boy.sprite.setVelocity(0, 0);
    this.liftMs = LIFT_MS;
    this.liftables.lift(lying, boy.sprite, LIFT_MS);
    this.fireflies.revealUnder(lying.spot);
    if (boy.art.lift) boy.sprite.play(animationKey(boy.art.lift, boy.facing));
    events.emit('ability_used', { ability: 'interact' });
  }

  /** True while Tanner holds a rock, a pot or a lit bomb over his head. */
  private get carrying(): boolean {
    return this.liftables.carrying !== undefined || this.bombs.carrying;
  }

  /** Throws what he carries ahead; it flies over pits but walls, blocks and gates stop it. */
  private throwCarried(): void {
    const { sprite, facing } = this.leader;
    const canFly = (p: Point) => this.throwCanPass(p);
    if (this.bombs.carrying) this.bombs.throwCarried(sprite, facing, canFly);
    else this.liftables.throwCarried(sprite, facing, canFly);
    events.emit('ability_used', { ability: 'attack' });
  }

  /** A thrown thing passes over this ground point: no wall, block, gate, vine or fog there. */
  private throwCanPass({ x, y }: Point): boolean {
    const spot = { x: x - 1, y: y - 2, width: 2, height: 2 };
    return (
      isWalkable(this.room, x, y - 1) &&
      !this.puzzle.covers(spot) &&
      !this.vines.covers(spot) &&
      !this.breakables.covers(spot) &&
      !this.carts.covers(spot) &&
      !this.fogWalls.covers(spot)
    );
  }

  /** Thrown things hurt whatever they hit, and break where they stop. */
  private updateThrows(delta: number): void {
    const touchable = this.enemies.filter((enemy) => !enemy.passesThrough);
    const { hits, broken } = this.liftables.update(delta, touchable);
    for (const { target, facing } of hits) {
      const knockback = throwKnockback(facing, THROW_KNOCKBACK_SPEED);
      this.damageEnemy(target, { damage: THROW_DAMAGE, knockback });
    }
    for (const b of broken) {
      // A pot or rock crashing down on crumbling floor breaks it, as a boy's weight does.
      this.crumble.press({ x: b.x - 1, y: b.y - 1, width: 2, height: 2 });
      this.shatter(b);
    }
  }

  /** A broken rock or pot puffs to dust; a pot may leave a heart or a coin. */
  private shatter({ look, x, y }: Broken): void {
    const def: LiftableLookDef = LIFTABLE_LOOKS[look];
    this.poof(x, y - LIFTABLE_POOF_HEIGHT);
    if (def.loot) this.dropFrom(LOOT_TABLES[def.loot], { x, y });
  }

  /** Drops age (and vanish in the end); the leader picks one up by walking over it. */
  private updateDrops(delta: number): void {
    const body = this.hurtboxOf(this.leader);
    for (const drop of [...this.drops]) {
      if (this.fetching.has(drop)) continue;
      drop.update(delta);
      const taken = rectsOverlap(body, drop.area);
      if (taken) this.takeDrop(drop);
      else if (drop.expired) this.removeDrop(drop);
    }
  }

  private takeDrop(drop: Drop): void {
    collectDrop(getState(), drop.kind);
    events.emit('stats_changed', undefined);
    this.poof(drop.x, drop.y);
    this.removeDrop(drop);
  }

  private removeDrop(drop: Drop): void {
    drop.destroy();
    this.drops = this.drops.filter((d) => d !== drop);
    this.fetching.delete(drop);
  }

  /** The last enemy is beaten: the room's clear gates open and its clear fog lifts, for good. */
  private openClearGates(): void {
    const state = getState();
    const opened = this.clearGates.openAll(state, this.room.tileSize);
    const lifted = this.fogWalls.lift(state);
    if (opened.length === 0 && lifted.length === 0) return;
    for (const { x, y } of opened) this.poof(x, y);
    saves.save(state);
    const says = lifted.find((wall) => wall.dialogueId)?.dialogueId;
    if (says) this.time.delayedCall(FOG_WALL.liftMs, () => this.sayInFight(says));
  }

  /** Lines in or after a fight (the fog lifting from a door), if nothing else is on. */
  private sayInFight(dialogueId: DialogueId): void {
    if (!modes.transition('Dialogue')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    events.emit('dialogue_started', { dialogueId });
  }

  /** Only the leader can be hurt; the follower walks through enemies like a Zelda companion. */
  private checkEnemyTouch(): void {
    // A dash dodges attacks (docs/STORY.md).
    if (isInvulnerable(this.teamInvulnerability) || this.leader.dashMs > 0) return;
    const boy = this.leader;
    const body = this.hurtboxOf(boy);
    const enemy = harmfulTouch(this.enemies, body);
    if (enemy) {
      this.hurtLeader(enemy.def.contactDamage, enemy.feet);
      return;
    }
    // A boss's tongue or landing ring.
    for (const reacher of this.enemies) {
      const reach = reacher.defeated ? undefined : reacher.reach?.(body);
      if (reach) {
        this.hurtLeader(reach.damage, reach.from);
        return;
      }
    }
    // A rolling log hurts like a slime and knocks him away from its middle.
    const log = this.logs.touching(body);
    if (log) {
      this.hurtLeader(LOG_DAMAGE, { x: log.x + log.width / 2, y: log.y + log.height / 2 });
    }
  }

  private hurtLeader(damage: number, from: { x: number; y: number }): void {
    const boy = this.leader;
    const state = getState();
    applyDamage(state, damage);
    events.emit('boy_hurt', { boy: boy.id, damage });
    events.emit('stats_changed', undefined);

    startInvulnerability(this.teamInvulnerability, INVULNERABLE_MS);
    boy.swingMs = 0;
    // A hit makes him let go of what he's lifting or carrying; it breaks at his feet.
    this.liftMs = 0;
    const dropped = this.liftables.dropCarried(boy.sprite);
    if (dropped) this.shatter(dropped);
    this.bombs.dropCarried(boy.sprite);
    boy.knockbackMs = KNOCKBACK_MS;
    const push = knockbackVelocity(from, boy.sprite, BOY_KNOCKBACK_SPEED);
    boy.sprite.setVelocity(push.x, push.y);
    if (this.hasSword && boy.art.armed) {
      boy.sprite.play(animationKey(boy.art.armed.hurt, boy.facing));
    }
    if (isDefeated(state)) this.startDefeat();
  }

  /** Out of hearts: fade out, refill the hearts, put the boys back at the start, fade in. */
  private startDefeat(): void {
    if (!modes.transition('Transition')) return;
    for (const boy of Object.values(this.boys)) boy.sprite.setVelocity(0, 0);
    for (const enemy of this.enemies) enemy.stop();
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const state = getState();
      const spawn = this.room.defaultSpawn;
      const covered = (bx: number, by: number) => this.spotCovered(bx, by);
      const { x, y } = clearSpotAhead(this.room, spawn.x, spawn.y, spawn.facing ?? 'down', covered);
      reviveTeam(state, { x, y });
      this.bolts.clear();
      this.leader.sprite.setPosition(x, y);
      // Beside the leader (to his left), unless that's under a shut gate or a block.
      const beside = spotBehind(this.room, x, y, 'right', FOLLOW_DISTANCE, covered);
      this.follower.sprite.setPosition(beside.x, beside.y);
      for (const boy of Object.values(this.boys)) {
        boy.swingMs = 0;
        boy.knockbackMs = 0;
        boy.sprite.setVisible(true);
        this.animateBoy(boy);
        this.syncDepthAndShadow(boy);
      }
      startInvulnerability(this.teamInvulnerability, INVULNERABLE_MS);
      events.emit('stats_changed', undefined);
      camera.fadeIn(DEFEAT_FADE_MS);
      modes.transition('Playing');
    });
    camera.fadeOut(DEFEAT_FADE_MS);
  }

  /**
   * Starts a room change when the leader walks into a door. Being knocked back into one
   * doesn't count: a slime next to a doorway shouldn't throw the boys out of the room.
   */
  private checkDoors(): boolean {
    const { x, y } = this.leader.sprite;
    // Feet pressed against the map's far edge are on its last pixel, still in an edge door.
    const { widthPx, heightPx, objects } = this.room;
    const door = doorAt(objects.doors, Math.min(x, widthPx - 1), Math.min(y, heightPx - 1));
    // The knock's last push moves him after its time is up, and shows a frame later still.
    if (this.leader.knockbackMs > 0) this.knockedFrames = KNOCK_TAIL_FRAMES + 1;
    if (this.knockedFrames > 0) {
      this.knockedFrames--;
      if (door) this.doorsArmed = false;
    }
    if (!this.doorsArmed) {
      this.doorsArmed = door === undefined;
      return false;
    }
    if (!door) return false;
    const block = entryBlock(this.loadRoom(door.targetMap), getState());
    if (block) this.refuseDoor(block);
    else this.goThroughDoor(door);
    return true;
  }

  /**
   * The boys won't go in (docs/STORY.md dark-area rule): the leader backs out of the
   * doorway, still facing it, and says why.
   */
  private refuseDoor(block: EntryBlock): void {
    if (!modes.transition('Dialogue')) return;
    this.doorsArmed = false;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const boy = this.leader;
    const { x, y } = boy.sprite;
    const to = spotBehind(this.room, x, y, boy.facing, DOOR_BACK_OFF_PX);
    const walk = (this.hasSword ? boy.art.armed?.walk : undefined) ?? boy.art.walk;
    if (walk) boy.sprite.play(animationKey(walk, boy.facing));
    this.tweens.add({
      targets: boy.sprite,
      x: to.x,
      y: to.y,
      duration: DOOR_BACK_OFF_MS,
      onUpdate: () => this.syncDepthAndShadow(boy),
      onComplete: () => {
        this.rememberPosition();
        this.animateBoy(boy);
      },
    });
    events.emit('dialogue_started', { dialogueId: ENTRY_BLOCKED_DIALOGUE[block] });
  }

  /**
   * Transition: freeze, fade out, then restart this scene in the target room at the
   * target spawn. The UI scene keeps running. The new scene fades in (fadeInArrival).
   */
  private goThroughDoor(door: Door): void {
    if (!modes.transition('Transition')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const { x, y } = this.leader.sprite;
    const arriveAlong = door.keepsPlace ? placeAlong(door, x, y) : undefined;
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      getState().room = door.targetMap;
      this.scene.restart({ arriveAt: door.targetSpawn, arriveAlong } satisfies WorldSceneData);
    });
    camera.fadeOut(ROOM_FADE_MS);
  }

  /** Fades out into a cutscene, which comes back here to where the boys are standing. */
  private startCutscene(id: CutsceneId): void {
    if (!modes.transition('Transition')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      modes.transition('Cutscene');
      this.scene.start('Cutscene', { id } satisfies CutsceneSceneData);
    });
    camera.fadeOut(ROOM_FADE_MS);
  }

  private fadeInArrival(): void {
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => modes.transition('Playing'));
    camera.fadeIn(ROOM_FADE_MS);
  }

  private checkPickups(): void {
    const body = this.hurtboxOf(this.leader);
    for (const pickup of [...this.pickups]) {
      if (this.fetching.has(pickup)) continue;
      if (rectsOverlap(body, this.pickupArea(pickup))) this.takePickup(pickup);
    }
  }

  /** The square round a pickup's middle that the leader walks into to take it. */
  private pickupArea({ id, image }: Pickup): Rect {
    const { size } = PICKUPS[id];
    return { x: image.x - size / 2, y: image.y - size / 2, width: size, height: size };
  }

  private takePickup(pickup: Pickup): void {
    const { x, y } = pickup.image;
    const def: PickupDef = PICKUPS[pickup.id];
    const { items } = def;
    const state = getState();
    // A full bag leaves bombs lying for later.
    if (def.bombs && bombCount(state) >= bombMax(state)) {
      this.fetching.delete(pickup);
      return;
    }
    if (def.heals && state.hp >= state.maxHp) {
      this.fetching.delete(pickup);
      return;
    }
    if (def.bombs) addBombs(state, def.bombs);
    if (def.heals) state.hp = Math.min(state.maxHp, state.hp + def.heals);
    for (const item of missingItems(state, items)) {
      addItem(state, item);
      events.emit('item_collected', { id: item });
    }
    // Before the flag is set below: a piece counts by its flag.
    const pieces = def.heartPiece && pickup.flag ? takeHeartPiece(state, pickup.flag) : undefined;
    if (pickup.flag) setFlag(state, pickup.flag);
    if (def.smallKey && this.dungeon) addSmallKey(state, this.dungeon);
    if (def.heartContainer) addHeartContainer(state);
    events.emit('stats_changed', undefined);
    saves.save(state);
    this.poof(x, y);
    pickup.shine?.remove();
    pickup.image.destroy();
    pickup.shadow.destroy();
    this.pickups = this.pickups.filter((p) => p !== pickup);
    this.fetching.delete(pickup);
    const { respawnMs } = pickup.spot;
    if (respawnMs !== undefined) {
      this.time.delayedCall(respawnMs, () => {
        if (this.pickupThere(pickup.spot)) this.createPickup(pickup.spot);
      });
    }
    if (def.holdUp) this.holdUpFound(gotMessage(def.name), def.icon);
    if (pieces) this.holdUpHeartPiece(pieces);
  }

  /** An item someone handed over in a conversation: held up with its banner, like a chest's. */
  private holdUpGift(id: ItemId): void {
    if (!modes.transition('Cutscene')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const item: ItemDef = ITEMS[id];
    events.emit('treasure_got', { message: gotMessage(item.name) });
    this.holdUpTreasure(item.icon, undefined, item.hint ? [item.hint] : []);
  }

  /** A treasure lying about: held up with its banner, like a chest's. */
  private holdUpFound(message: string, icon: string): void {
    if (!modes.transition('Cutscene')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    events.emit('treasure_got', { message });
    this.holdUpTreasure(icon);
  }

  /** The piece, held up; the fourth is held up as the whole heart it makes, sparkling. */
  private holdUpHeartPiece(filled: number): void {
    this.holdUpFound(heartPieceMessage(filled), heldUpTexture(filled));
    if (filled < PIECES_PER_HEART) return;
    const { x, y } = this.leader.sprite;
    this.poof(x, y - ITEM_GET_ICON_OFFSET_Y - HEART_PIECE_MIDDLE_UP);
  }

  /**
   * A boss is beaten (King Croakwart, dungeon-1.md §4.4; Rocktopus, dungeon-2.md §4.4): what
   * it called up poofs, it sits down hard and coughs up its Glow Stone, says its bit, flops
   * into its water, and the way out opens with the heart container. The Gloom Knight
   * (dungeon-3.md §4.2) has no stone: he falls apart, says sorry, and his fog drifts off.
   */
  private beatBoss(boss: Boss): void {
    this.enemies = this.enemies.filter((e) => e !== boss);
    events.emit('enemy_died', { enemyId: boss.def.id });
    modes.transition('Cutscene');
    this.freezeAction();
    this.talkBubble.setVisible(false);
    for (const slime of this.enemies) {
      if (!slime.defeated) this.poof(slime.feet.x, slime.feet.y - slime.def.hurtbox.height / 2);
      slime.destroy();
    }
    this.enemies = [];
    const stone = this.room.objects.pickups.find((p) => p.pickupId === boss.defeat.coughs);
    boss.sulk((mouth) => {
      const said = () => this.bossSays(boss, stone);
      if (stone) this.throwOut(stone, mouth, boss.defeat, said);
      else said();
    });
  }

  /** Its lines, then it flops into its water and the room opens up. */
  private bossSays(boss: Boss, coughed: PickupSpot | undefined): void {
    const { dialogueId, flopMs, sinkMs } = boss.defeat;
    const off = events.on('dialogue_finished', (done) => {
      if (done.dialogueId !== dialogueId) return;
      off();
      const leave = () => {
        boss.flop((at) => this.poof(at.x, at.y));
        this.time.delayedCall(flopMs + sinkMs, () => this.bossGone(boss, coughed));
      };
      // Morty hands his stone over himself.
      if (done.gave) this.holdUpFromBoss(done.gave, leave);
      else leave();
    });
    if (modes.transition('Dialogue')) {
      events.emit('dialogue_started', { dialogueId, returnTo: 'Cutscene' });
    }
  }

  /** What a beaten boss hands over is held up before it leaves; the scene isn't over yet. */
  private holdUpFromBoss(id: ItemId, then: () => void): void {
    const item: ItemDef = ITEMS[id];
    events.emit('treasure_got', { message: gotMessage(item.name) });
    this.holdUpTreasure(item.icon, undefined, [], then);
  }

  /** The boss has left: the ways out open and what it leaves behind appears. */
  private bossGone(boss: Boss, coughed: PickupSpot | undefined): void {
    boss.destroy();
    this.openClearGates();
    for (const spot of this.room.objects.pickups) {
      if (spot === coughed || !this.pickupThere(spot)) continue;
      this.createPickup(spot);
      this.poof(spot.x, spot.y);
    }
    modes.transition('Playing');
  }

  /** A coughed-up pickup arcs from `from` onto its spot, then lies there to be taken. */
  private throwOut(
    spot: PickupSpot,
    from: Point,
    { stoneFlightMs, stoneArc }: BossDefeat,
    landed: () => void,
  ): void {
    const flying = this.add
      .image(from.x, from.y, PICKUPS[spot.pickupId].icon)
      .setDepth(ABOVE_DEPTH - 1);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: stoneFlightMs,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        const height = 4 * stoneArc * t * (1 - t);
        flying.setPosition(
          Math.round(from.x + (spot.x - from.x) * t),
          Math.round(from.y + (spot.y - from.y) * t - height),
        );
      },
      onComplete: () => {
        flying.destroy();
        this.createPickup(spot);
        this.poof(spot.x, spot.y);
        landed();
      },
    });
  }

  /** Item button: uses the item picked for it on the Pause screen. */
  private useItem(): void {
    const item = equippedItem(getState());
    if (item === BOOMERANG_ITEM) this.throwBoomerang();
    else if (item === 'bombs') this.useBombs();
  }

  /** Item button with bombs: Tanner pulls one out, then throws it or sets it down. */
  private useBombs(): void {
    const { up, down, left, right } = this.controls.direction();
    const press = bombPress(
      this.leader.id === LIFT_BOY,
      this.bombs.carrying,
      up || down || left || right,
    );
    if (press === 'throw') this.throwCarried();
    else if (press === 'putDown') this.putDownBomb();
    else if (press === 'lift') this.pullOutBomb();
    else this.setBomb();
  }

  /** Tanner lights one and lifts it straight onto his head. */
  private pullOutBomb(): void {
    const state = getState();
    if (!this.bombs.canSet || !useBomb(state)) return;
    this.liftBomb(this.bombs.set(this.leader.sprite), 'item');
    events.emit('stats_changed', undefined);
  }

  /** Standing still, he sets the one he holds down a step ahead (at his feet by a wall). */
  private putDownBomb(): void {
    const { sprite, facing } = this.leader;
    this.bombs.dropCarried(bombSpot(sprite, facing, (p) => this.bombFits(p)));
    events.emit('ability_used', { ability: 'item' });
  }

  /** Lights a bomb and sets it down a step ahead (or at his feet against a wall). */
  private setBomb(): void {
    const state = getState();
    if (!this.bombs.canSet || !useBomb(state)) return;
    const { sprite, facing } = this.leader;
    this.bombs.set(bombSpot(sprite, facing, (p) => this.bombFits(p)));
    events.emit('stats_changed', undefined);
    events.emit('ability_used', { ability: 'item' });
  }

  /** A bomb can be set down on this ground point: open floor, no pit, water or solid thing. */
  private bombFits(p: Point): boolean {
    // Chests, pots, NPCs and the like are static bodies.
    const solid = this.physics.overlapRect(p.x - 1, p.y - 2, 2, 2, false, true).length > 0;
    return !solid && this.throwCanPass(p) && !this.bombSinks(p);
  }

  /** A bomb coming down here drops into a pit or water. */
  private bombSinks({ x, y }: Point): boolean {
    const spot = { x: x - 1, y: y - 1, width: 2, height: 2 };
    if (this.enemies.some((e) => !e.defeated && e.catchesThrow?.({ x, y }))) return false;
    return [...this.pits, ...this.room.objects.flyovers].some((area) => rectsOverlap(area, spot));
  }

  /** The lit bomb in front of Tanner, if he's the one leading. */
  private bombInFront(): LitBomb | undefined {
    const { id, sprite, facing } = this.leader;
    if (id !== LIFT_BOY) return undefined;
    return this.bombs.inFront(sprite.x, sprite.y, facing, TALK.front);
  }

  /** Tanner picks a lit bomb up, as he lifts a pot; its fuse keeps burning. */
  private liftBomb(bomb: LitBomb, ability: 'interact' | 'item' = 'interact'): void {
    const boy = this.leader;
    boy.sprite.setVelocity(0, 0);
    this.liftMs = LIFT_MS;
    this.bombs.lift(bomb, boy.sprite, LIFT_MS);
    if (boy.art.lift) boy.sprite.play(animationKey(boy.art.lift, boy.facing));
    events.emit('ability_used', { ability });
  }

  /** Fuses burn; the ones that run out blow up. */
  private updateBombs(delta: number): void {
    for (const at of this.bombs.update(delta, (p) => this.bombSinks(p))) this.explode(at);
  }

  /**
   * A bomb goes off: it hurts enemies and the leader near it, breaks pots, rocks, cracked
   * walls and boulders, and sets off other bombs.
   */
  private explode(at: Point): void {
    const middle = { x: at.x, y: at.y - BOMB_MIDDLE_HEIGHT };
    const reaches = (box: Rect) => inBlast(middle, box);
    this.bang(middle);
    for (const enemy of [...this.enemies]) {
      if (enemy.defeated) continue;
      if (enemy.blastAt) {
        enemy.blastAt(reaches);
        continue;
      }
      if (!reaches(enemy.hurtbox)) continue;
      const knockback = knockbackVelocity(middle, enemy.feet, BOMB_KNOCKBACK_SPEED);
      this.damageEnemy(enemy, { damage: BOMB_DAMAGE, knockback, blast: true });
    }
    const leader = this.leader;
    const safe = isInvulnerable(this.teamInvulnerability) || leader.dashMs > 0;
    if (!safe && reaches(this.hurtboxOf(leader))) this.hurtLeader(BOMB_BOY_DAMAGE, middle);
    for (const broken of this.liftables.blast(reaches)) this.shatter(broken);
    const state = getState();
    if (this.breakables.blast(middle, state).flagged) saves.save(state);
    this.bombs.setOff((bomb) => reaches({ x: bomb.x - 1, y: bomb.y - 2, width: 2, height: 2 }));
  }

  /** The fireball and smoke of a bang, and a small shake. */
  private bang(middle: Point): void {
    this.cameras.main.shake(BOMB_SHAKE_MS, BOMB_SHAKE_INTENSITY);
    const blast = this.add
      .image(middle.x, middle.y, EXPLOSION.texture, 'explode-0')
      .setDepth(ABOVE_DEPTH - 1);
    let frame = 0;
    this.time.addEvent({
      delay: EXPLOSION.frameMs,
      repeat: EXPLOSION.frames - 1,
      callback: () => {
        frame += 1;
        if (frame < EXPLOSION.frames) blast.setFrame(`explode-${frame}`);
        else blast.destroy();
      },
    });
  }

  /** Throws the boomerang the way he holds, or faces. One at a time; he stands still for it. */
  private throwBoomerang(): void {
    const boy = this.leader;
    if (this.boomerang.flying) return;
    const dir = throwDirection(velocityFromInput(this.controls.direction(), 1), boy.facing);
    boy.throwMs = THROW_MS;
    boy.sprite.setVelocity(0, 0);
    const armed = boy.art.armed;
    if (armed) boy.sprite.play(animationKey(armed.throw, boy.facing));
    const { x, y } = boy.sprite;
    this.struck.clear();
    this.boomerang.throw({ x, y: y - BOOMERANG_HEIGHT }, dir, boy.id);
    events.emit('ability_used', { ability: 'item' });
  }

  /**
   * The boomerang flies on: walls turn it back (it passes over pits and `flyover` water),
   * enemies it touches are stunned and orbs switched on (then it turns back), and hearts,
   * coins and keys ride back on it to whoever threw it.
   */
  private updateBoomerang(delta: number): void {
    const thrower = this.boomerang.thrower;
    if (!thrower) return;
    const { x, y } = this.boys[thrower].sprite;
    const caught = this.boomerang.update(delta, { x, y: y - BOOMERANG_HEIGHT });
    if (caught) {
      for (const thing of caught) thing.collect();
      return;
    }
    const at = this.boomerang.position;
    const hit = this.boomerang.hitbox;
    if (!at || !hit) return;
    if (this.boomerang.goingOut && !this.boomerangCanPass(at)) this.boomerang.turnBack();
    for (const enemy of this.enemies) {
      if (enemy.defeated || enemy.passesThrough || this.struck.has(enemy)) continue;
      if (!rectsOverlap(enemy.hurtbox, hit)) continue;
      this.struck.add(enemy);
      enemy.stun(STUN_MS);
      this.boomerang.turnBack();
    }
    for (const orb of this.orbs.hitBy(hit)) {
      if (this.struck.has(orb)) continue;
      this.struck.add(orb);
      if (orb.needsBolt) this.burst(orb.x, orb.y - ORB_GLOW_HEIGHT, CLINK);
      else this.switchOrb(orb);
      this.boomerang.turnBack();
    }
    for (const lever of this.carts.hitBy(hit)) {
      if (this.struck.has(lever)) continue;
      this.struck.add(lever);
      this.carts.flip(lever);
      this.boomerang.turnBack();
    }
    this.fetchWith(hit);
  }

  /** Statues fire, bolts fly on, and the leader's shield bounces those he faces. */
  private updateBolts(delta: number, handsFull: boolean): void {
    this.boltStatues.update(
      delta,
      this.middleOf(this.leader),
      (from) => this.boltReaches(from),
      (from, dir, statue) => this.bolts.fire(from, dir, { statue }),
    );
    this.bolts.update(delta, (bolt, hitbox) => {
      if (this.boltHits(bolt, hitbox, handsFull)) return true;
      if (this.boltCanPass(bolt)) return false;
      this.burst(bolt.x, bolt.y, CLINK);
      return true;
    });
  }

  /** What a bolt meets on its way. True if that puts it out. */
  private boltHits(bolt: Bolt, hitbox: Rect, handsFull: boolean): boolean {
    if (!bolt.bounced && this.boltReachesLeader(bolt, hitbox, handsFull)) return true;
    if (bolt.bounced && this.boltHitsEnemy(bolt, hitbox)) return true;
    const orb = this.orbs.hitBy(hitbox)[0];
    if (orb) {
      if (bolt.bounced) this.switchOrb(orb);
      this.burst(bolt.x, bolt.y, CLINK);
      return true;
    }
    const statue = this.boltStatues.hitBy(hitbox);
    if (!statue) return false;
    const own = 'statue' in bolt.shooter && bolt.shooter.statue === statue;
    // It only just left the statue that fired it.
    if (own && !bolt.bounced) return false;
    this.burst(bolt.x, bolt.y, CLINK);
    const { flag } = statue.spot;
    if (own && flag && !statue.asleep) {
      const state = getState();
      this.boltStatues.putToSleep(statue);
      this.poof(bolt.x, bolt.y);
      for (const spot of this.puzzle.openForGood(flag, state)) this.poof(spot.x, spot.y);
      saves.save(state);
    }
    return true;
  }

  /**
   * A bolt at the leader: his shield sends it off if he faces it with his hands free, and
   * otherwise it hurts. Dashing or flickering, he lets it by. True if it went out on him.
   */
  private boltReachesLeader(bolt: Bolt, hitbox: Rect, handsFull: boolean): boolean {
    const boy = this.leader;
    if (boy.dashMs > 0 || !rectsOverlap(hitbox, this.hurtboxOf(boy))) return false;
    if (this.shieldUp(handsFull) && blocksBolt(boy.facing, bolt.dir, SHIELD_HALF_ANGLE)) {
      this.blockBolt(boy, bolt);
      return false;
    }
    if (isInvulnerable(this.teamInvulnerability)) return false;
    this.hurtLeader(BOLT_BOY_DAMAGE, {
      x: boy.sprite.x - bolt.dir.x,
      y: boy.sprite.y - bolt.dir.y,
    });
    return true;
  }

  /** The leader's shield is up whenever his hands are free (docs/plans/dungeon-3.md 2.1). */
  private shieldUp(handsFull: boolean): boolean {
    const boy = this.leader;
    return isShieldUp({
      hasShield: hasFlag(getState(), 'has_shield'),
      swinging: boy.swingMs > 0,
      dashing: boy.dashMs > 0,
      throwing: boy.throwMs > 0,
      lifting: this.liftMs > 0,
      carrying: this.carrying,
      gripping: handsFull || this.pullMs > 0,
      knockedBack: boy.knockbackMs > 0,
    });
  }

  private blockBolt(boy: Boy, bolt: Bolt): void {
    this.burst(bolt.x, bolt.y, CLINK);
    const middle = this.middleOf(boy);
    const enemy = 'enemy' in bolt.shooter ? bolt.shooter.enemy : undefined;
    const back = enemy && !enemy.defeated ? middleOf(enemy.hurtbox) : undefined;
    const dir = bounceDirection(boy.facing, middle, back, SHIELD_HALF_ANGLE);
    const returns =
      back !== undefined &&
      isInFront(boy.facing, { x: back.x - middle.x, y: back.y - middle.y }, SHIELD_HALF_ANGLE);
    const from = { x: middle.x + dir.x * BOUNCE_REACH, y: middle.y + dir.y * BOUNCE_REACH };
    this.bolts.bounce(bolt, from, dir, returns ? enemy : undefined);
    boy.blockMs = BLOCK_MS;
    events.emit('ability_used', { ability: 'block' });
    const sheet = boy.art.armed?.block;
    if (sheet) boy.sprite.play(animationKey(sheet, boy.facing));
  }

  private boltHitsEnemy(bolt: Bolt, hitbox: Rect): boolean {
    const enemy = this.enemies.find(
      (e) => !e.defeated && !e.passesThrough && rectsOverlap(hitbox, e.hurtbox),
    );
    if (!enemy) return false;
    const knockback = {
      x: bolt.dir.x * BOLT_KNOCKBACK_SPEED,
      y: bolt.dir.y * BOLT_KNOCKBACK_SPEED,
    };
    this.damageEnemy(enemy, { damage: BOLT_DAMAGE, knockback, bolt: true });
    this.burst(bolt.x, bolt.y, CLINK);
    return true;
  }

  /** Whether nothing stands between a point and the leader that would stop a bolt. */
  private boltReaches(from: Point): boolean {
    const to = this.middleOf(this.leader);
    return clearShot(from, to, BOLT_STEP_PX, (p) => this.boltCanPass(p));
  }

  /** What stops a thrown pot stops a bolt, and so does a clear gate; it flies over pits. */
  private boltCanPass({ x, y }: Point): boolean {
    const ground = { x, y: y + BOLT_HEIGHT };
    return (
      this.throwCanPass(ground) &&
      !this.clearGates.covers({ x: x - 1, y: ground.y - 2, width: 2, height: 2 })
    );
  }

  private middleOf(boy: Boy): Point {
    return { x: boy.sprite.x, y: boy.sprite.y - BOY_BODY_CENTER_Y };
  }

  /** Hearts, coins, pickups (keys) and high fireflies the boomerang touches ride back with it. */
  private fetchWith(hit: Rect): void {
    if (canCatchFireflies(getState())) {
      for (const fly of this.fireflies.hitByBoomerang(hit)) {
        this.fireflies.carry(fly, { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 });
        this.boomerang.fetched.push({
          follow: (at) => this.fireflies.carry(fly, at),
          collect: () => this.catchFirefly(fly),
        });
      }
    }
    for (const drop of this.drops) {
      if (this.fetching.has(drop) || !rectsOverlap(drop.area, hit)) continue;
      this.fetching.add(drop);
      this.boomerang.fetched.push({
        follow: ({ x, y }) => drop.carryTo(x, y),
        collect: () => this.takeDrop(drop),
      });
    }
    for (const pickup of this.pickups) {
      if (pickup.spot.wedged || this.fetching.has(pickup)) continue;
      if (!rectsOverlap(this.pickupArea(pickup), hit)) continue;
      this.fetching.add(pickup);
      pickup.shadow.setVisible(false);
      this.boomerang.fetched.push({
        follow: ({ x, y }) => pickup.image.setPosition(x, y).setDepth(BOOMERANG_DEPTH + 1),
        collect: () => this.takePickup(pickup),
      });
    }
  }

  /** Walls, blocks, gates, vines and fog stop the boomerang; pits and flyover water don't. */
  private boomerangCanPass(at: Point): boolean {
    const ground = { x: at.x, y: at.y + BOOMERANG_HEIGHT };
    const spot = { x: ground.x - 1, y: ground.y - 1, width: 2, height: 2 };
    const low = this.room.objects.flyovers.some((area) => rectsOverlap(area, spot));
    return (
      (low || isWalkable(this.room, ground.x, ground.y)) &&
      !this.puzzle.covers(spot) &&
      !this.vines.covers(spot) &&
      !this.breakables.covers(spot) &&
      !this.carts.covers(spot) &&
      !this.fogWalls.covers(spot)
    );
  }

  /**
   * True if a boy standing here would be inside a block, a torch, a shut clear gate or fog, so
   * nobody gets placed there (e.g. a spawn in a doorway the clear gate has shut).
   */
  private spotCovered(x: number, y: number): boolean {
    const body = boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    return (
      this.puzzle.covers(body) ||
      this.torches.covers(body) ||
      this.clearGates.covers(body) ||
      this.breakables.covers(body) ||
      this.carts.covers(body) ||
      this.fogWalls.covers(body)
    );
  }

  private hurtboxOf(boy: Boy): Rect {
    return boxAtFeet(boy.sprite.x, boy.sprite.y, BOY_HURTBOX.width, BOY_HURTBOX.height);
  }

  /** A burst of soft sparkles (ART.md: enemies pop into sparkles, never anything gory). */
  private poof(x: number, y: number): void {
    this.burst(x, y, POOF);
  }

  /** Something has gone down a pit: a splash if it's water, a puff if not. */
  private fallIn({ x, y }: Point): void {
    this.burst(x, y, this.overWater({ x, y }) ? SPLASH : POOF);
  }

  private overWater({ x, y }: Point): boolean {
    const spot = { x: x - 1, y: y - 1, width: 2, height: 2 };
    return this.pits.some((gap) => gap.water && rectsOverlap(gap, spot));
  }

  /** A one-off burst of sparkles (a poof, a splash, a clink off a shell). */
  private burst(
    x: number,
    y: number,
    spec: typeof POOF | typeof SPLASH | typeof CLINK | typeof CLOUD_WISPS,
  ): void {
    const emitter = this.add.particles(x, y, 'sparkle', {
      speed: { min: spec.speedMin, max: spec.speedMax },
      lifespan: spec.lifespanMs,
      alpha: { start: 1, end: 0 },
      tint: [...spec.tints],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });
    emitter.setDepth(ABOVE_DEPTH - 1);
    emitter.explode(spec.count);
    this.time.delayedCall(spec.lifespanMs, () => emitter.destroy());
  }

  /** A little cloud of dust at a dashing boy's feet. */
  private dust(x: number, y: number): void {
    const emitter = this.add.particles(x, y - 1, 'sparkle', {
      speed: { min: DASH_DUST.speedMin, max: DASH_DUST.speedMax },
      lifespan: DASH_DUST.lifespanMs,
      alpha: { start: 0.8, end: 0 },
      tint: [...DASH_DUST.tints],
      emitting: false,
    });
    emitter.setDepth(y - 0.5);
    emitter.explode(DASH_DUST.count);
    this.time.delayedCall(DASH_DUST.lifespanMs, () => emitter.destroy());
  }

  /**
   * Walk while moving, idle (breathing) while standing, facing the right way. With the
   * sword the boys use their armed sheets. A swing or a hurt reaction plays to its end.
   */
  private animateBoy(boy: Boy): void {
    if (boy.swingMs > 0 || boy.throwMs > 0 || boy.knockbackMs > 0 || boy.dashMs > 0) return;
    const armed = this.hasSword ? boy.art.armed : undefined;
    const idle = armed?.idle ?? boy.art.idle;
    const walk = armed?.walk ?? boy.art.walk;
    const body = boy.sprite.body as Phaser.Physics.Arcade.Body;
    const moving = body.velocity.x !== 0 || body.velocity.y !== 0;
    if (this.animateCarry(boy, moving)) return;
    if (boy.blockMs > 0 && armed) {
      const key = animationKey(armed.block, boy.facing);
      // Started again only if he turns, so its last frame is held.
      if (boy.sprite.anims.currentAnim?.key !== key) boy.sprite.play(key);
      return;
    }
    const sheet = this.leanSheet(armed, boy) ?? (moving && walk ? walk : idle);
    boy.sprite.play(animationKey(sheet, boy.facing), true);
  }

  /**
   * Lifting (the animation startLift began plays out), then walking with it overhead or
   * standing still on the carry's first frame. False when he isn't holding anything.
   */
  private animateCarry(boy: Boy, moving: boolean): boolean {
    if (this.liftMs <= 0 && !this.carrying) return false;
    if (boy !== this.leader || !boy.art.carry) return false;
    if (this.liftMs > 0) return true;
    const key = animationKey(boy.art.carry, boy.facing);
    if (moving) {
      boy.sprite.play(key, true);
      return true;
    }
    const first = this.anims.get(key)?.frames[0];
    boy.sprite.anims.stop();
    if (first) boy.sprite.setTexture(first.textureKey, first.textureFrame);
    return true;
  }

  /**
   * Pushing, gripping or pulling a block (only ever the leader); gripping without the
   * sword falls back to push. Called while the boys are still being made, so it checks the
   * lean before asking who leads.
   */
  private leanSheet(armed: ArmedSprites | undefined, boy: Boy): string | undefined {
    if (this.pullMs <= 0 && this.lean === undefined) return undefined;
    if (boy !== this.leader) return undefined;
    const push = armed?.push ?? boy.art.push;
    if (this.pullMs > 0 || this.lean === 'grip' || this.lean === 'pull') return armed?.pull ?? push;
    return this.lean === 'push' ? push : undefined;
  }

  private syncDepthAndShadow(boy: Boy): void {
    boy.sprite.setDepth(boy.sprite.y);
    boy.shadow.setPosition(boy.sprite.x, boy.sprite.y - 1).setDepth(boy.sprite.y - 0.5);
  }

  private swap(): void {
    this.leader.sprite.setVelocity(0, 0);
    this.leader.sprite.setVisible(true);
    const active = swapBoy(getState());
    this.cameras.main.startFollow(this.leader.sprite, true);
    events.emit('boy_swapped', { active });
    events.emit('ability_used', { ability: 'swap' });
  }

  private pauseGame(): void {
    if (!modes.transition('Paused')) return;
    this.freezeAction();
    saves.save(getState());
    this.scene.launch('Pause');
    this.scene.pause();
  }

  /** Stops the boys and enemies where they are (for pausing, talking and room changes). */
  private freezeAction(): void {
    this.lean = undefined;
    // Finish a dash first, so nobody is left hanging over a gap.
    if (this.leader.dashMs > 0) {
      this.endDash(this.leader);
      this.rememberPosition();
    }
    for (const boy of Object.values(this.boys)) {
      boy.sprite.setVelocity(0, 0);
      boy.swingMs = 0;
      boy.blockMs = 0;
      boy.knockbackMs = 0;
      boy.sprite.setVisible(true);
      this.animateBoy(boy);
    }
    for (const enemy of this.enemies) enemy.stop();
    for (const chicken of this.chickens) chicken.stop();
    this.critters.stop();
  }

  /** The unlit torch the leader is facing up close, if the team has the lantern. */
  private lightableTorch(): Torch | undefined {
    const { sprite, facing } = this.leader;
    return this.torches.lightableInFront(sprite, facing, TALK.front, getState());
  }

  private torchBubbleSpot(torch: Torch): BubbleSpot {
    return { x: torch.spot.x, y: torch.spot.y, height: TORCH_BUBBLE_HEIGHT };
  }

  /** A gust blows its torches out as the leader steps into it, and again the next time. */
  private updateGusts(): void {
    const { x, y } = this.leader.sprite;
    const feet = boxAtFeet(x, y, BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    for (const gust of this.room.objects.gusts) {
      if (!rectsOverlap(feet, gust)) this.inGusts.delete(gust);
      else if (!this.inGusts.has(gust)) {
        this.inGusts.add(gust);
        this.blowOutTorches(gust.torches);
      }
    }
  }

  private blowOutTorches(names: readonly string[]): void {
    for (const torch of this.torches.blowOut(names)) {
      const flame = this.torches.flameOf(torch);
      this.burst(flame.x, flame.y, CLOUD_WISPS);
    }
  }

  /**
   * The lantern lights the torch: for good, which may open gates and reveal chests, or until
   * something blows it out again.
   */
  private lightTorchInFront(torch: Torch): void {
    const state = getState();
    const opened = this.torches.light(torch, state);
    if (!opened) return;
    events.emit('ability_used', { ability: 'interact' });
    const flame = this.torches.flameOf(torch);
    this.poof(flame.x, flame.y);
    for (const { x, y } of opened) this.poof(x, y);
    if (!torch.flag) return;
    this.revealChests();
    events.emit('torch_lit', { flag: torch.flag });
    saves.save(state);
  }

  /**
   * Every light in a dark room: the lantern around the boys, lit torches and glows. A lit room
   * only draws the glows its map asks for.
   */
  private updateDarkness(delta: number): void {
    this.inkedMs = Math.max(0, this.inkedMs - delta);
    if (!this.darkness) {
      this.litRoomGlows?.update(delta, this.mapGlows());
      return;
    }
    if (this.room.gloom) {
      this.gloom = tickGloom(this.gloom, this.torches.allRelit, delta);
      // Lit, it's like any lit room, but for its torches.
      if (this.gloom === 0) {
        for (const enemy of this.enemies) if (enemy instanceof Bat) enemy.setSeen(1);
        this.darkness.update(delta, [...this.torches.lights(), ...this.mapGlows()], 0);
        return;
      }
    }
    const amount = this.room.gloom ? this.gloom : 1;
    const darkRoom = this.room.dark || this.room.gloom;
    const state = getState();
    const lights: LightSource[] = [];
    // At dusk the boys can see without the lantern, so it gives no light there. In the mist it
    // clears a circle (where blows land on a fog wisp), with no warm glow: it's daytime.
    if ((darkRoom || this.room.mist) && boysGiveLight(state)) {
      const lantern = darkRoom
        ? { color: GLOW_COLORS.firefly, alpha: LANTERN_GLOW_ALPHA * amount }
        : undefined;
      const at = (boy: Boy) => ({ x: boy.sprite.x, y: boy.sprite.y - LANTERN_HEIGHT });
      const kind = this.inkedMs > 0 ? 'inked' : 'leader';
      lights.push({ id: 'leader', kind, ...at(this.leader), glow: lantern });
      lights.push({ id: 'follower', kind: 'follower', ...at(this.follower) });
    }
    lights.push(...this.torches.lights());
    lights.push(...this.fireflies.lights());
    lights.push(...this.glowingBats(lights, 1 - amount));
    lights.push(...this.glowingWisps());
    lights.push(...this.bolts.lights());
    lights.push(...this.mapGlows());
    this.darkness.update(delta, lights, amount);
  }

  /** The room's `glow` objects (and crystals) as lights. */
  private mapGlows(): LightSource[] {
    return this.room.objects.glows.map((glow, i) => ({
      id: `glow-${i}`,
      kind: `glow-${glow.size}` as const,
      x: glow.x,
      y: glow.y,
      glow: { color: GLOW_COLORS[glow.color], alpha: GLOW_ALPHA },
    }));
  }

  /**
   * Crystal bats in the dark show only where the boys' light reaches, fading out beyond it,
   * with a small glow from their gems that doesn't light the floor. `daylight` (0–1) is how much
   * of them shows anyway, while the Gloom is still closing in.
   */
  private glowingBats(lights: readonly LightSource[], daylight: number): LightSource[] {
    const boyLights = lights.filter((l) => l.kind === 'leader' || l.kind === 'follower');
    const glows: LightSource[] = [];
    for (const [i, enemy] of this.enemies.entries()) {
      if (!(enemy instanceof Bat) || !enemy.def.glow) continue;
      const { x, y, width, height } = enemy.hurtbox;
      const middle = { x: x + width / 2, y: y + height / 2 };
      const seen = Math.max(
        daylight,
        ...boyLights.map((l) =>
          seenInLight(
            Math.hypot(l.x - middle.x, l.y - middle.y),
            LIGHT_KINDS[l.kind].radius,
            BAT_SEEN_FADE_PX,
          ),
        ),
      );
      enemy.setSeen(seen);
      if (seen <= 0) continue;
      glows.push({
        id: `bat-${i}`,
        kind: 'glow-small',
        ...middle,
        glow: { color: GLOW_COLORS[enemy.def.glow], alpha: GLOW_ALPHA * seen },
        glowOnly: true,
      });
    }
    return glows;
  }

  /**
   * The faint violet light of fog wisps (and the Gloom Knight's fog, and Morty) in the dark, seen even
   * outside the boys' light. In his armour the knight lights himself up, so his sword going up
   * is always seen.
   */
  private glowingWisps(): LightSource[] {
    const glows: LightSource[] = [];
    for (const [i, enemy] of this.enemies.entries()) {
      const isWisp = enemy instanceof FogWisp || enemy instanceof GloomKnight;
      if (!(isWisp || enemy instanceof MortyMuks)) continue;
      if (enemy.glowAmount <= 0) continue;
      const lightsItself = enemy instanceof GloomKnight && enemy.inArmour;
      const { x, y, width, height } = enemy.hurtbox;
      glows.push({
        id: `wisp-${i}`,
        kind: lightsItself ? 'glow-large' : 'glow-small',
        x: x + width / 2,
        y: y + height / 2,
        glow: { color: GLOW_COLORS[enemy.def.glow], alpha: GLOW_ALPHA * enemy.glowAmount },
        glowOnly: !lightsItself,
      });
    }
    return glows;
  }

  /**
   * The boys' lantern light, wherever they are (it lights a dark room, and clears the pass's
   * mist): whatever it falls on, a fog wisp can be hit.
   */
  private lanternCircles(): LightCircle[] {
    if (!boysGiveLight(getState())) return [];
    const circle = (boy: Boy, kind: LightKind) => ({
      x: boy.sprite.x,
      y: boy.sprite.y - LANTERN_HEIGHT,
      radius: LIGHT_KINDS[kind].radius,
    });
    return [
      circle(this.leader, this.inkedMs > 0 ? 'inked' : 'leader'),
      circle(this.follower, 'follower'),
    ];
  }

  /** Tells each enemy that cares whether the lantern light is on it, or the torches all burn. */
  private lightEnemies(): void {
    const circles = this.lanternCircles();
    for (const enemy of this.enemies) {
      enemy.setTorchesLit?.(this.torches.allRelit);
      if (!enemy.setLit) continue;
      const { x, y, width, height } = enemy.hurtbox;
      enemy.setLit(inBoyLight({ x: x + width / 2, y: y + height / 2 }, circles));
    }
  }

  /** The NPC with something to say that the leader is facing up close, if any. */
  private talkableNpc(): Npc | undefined {
    const { sprite, facing } = this.leader;
    const talkers = this.npcs.filter((npc) => npc.dialogueId !== undefined);
    return talkTarget(sprite.x, sprite.y, facing, talkers, TALK);
  }

  private updateTalkBubble(over: Npc | BubbleSpot | undefined): void {
    this.talkBubble.setVisible(over !== undefined);
    if (!over) return;
    const height = 'height' in over ? over.height : TALK_BUBBLE_OFFSET_Y;
    // Bob by a whole pixel at a time so the bubble stays crisp.
    const bob = Math.floor(this.time.now / TALK_BUBBLE_BOB.ms) % 2;
    this.talkBubble.setPosition(over.x, over.y - height - bob * TALK_BUBBLE_BOB.px);
  }

  /** The closed chest the leader is facing up close, if any. */
  private openableChest(): Chest | undefined {
    const { sprite, facing } = this.leader;
    const state = getState();
    const closed = this.chests.filter((c) => !c.hidden && !isChestOpen(state, c.spot));
    const atFeet = closed.map((chest) => ({ x: chest.spot.x, y: chest.spot.y, chest }));
    const found = frontTarget(sprite.x, sprite.y, facing, atFeet, TALK.front, ({ chest }) => ({
      width: chest.look.openWidth,
      height: chest.look.openHeight,
    }));
    return found?.chest;
  }

  private chestBubbleSpot(chest: Chest): BubbleSpot {
    return { x: chest.spot.x, y: chest.spot.y, height: chest.look.height + CHEST_BUBBLE_GAP };
  }

  /**
   * Cutscene: the lid opens with a sparkle, the treasure goes into the shared inventory
   * (saved straight away), and the leader turns round and holds it up over his head while
   * the HUD says what it is. Then play goes on.
   */
  private openChestInFront(chest: Chest): void {
    if (!modes.transition('Cutscene')) return;
    events.emit('ability_used', { ability: 'interact' });
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const state = getState();
    if (!openChest(state, chest.spot, this.dungeon)) {
      modes.transition('Playing');
      return;
    }
    chest.image.setTexture(chest.look.open);
    this.poof(chest.spot.x, chest.spot.y - chest.look.height / 2);
    const { contents } = chest.spot;
    if (contents.kind === 'item') events.emit('item_collected', { id: contents.item });
    events.emit('stats_changed', undefined);
    events.emit('chest_opened', { contents });
    saves.save(state);
    const item = contents.kind === 'item' ? ITEMS[contents.item] : undefined;
    const hints = item && 'hint' in item ? [item.hint] : [];
    this.holdUpTreasure(treasureIcon(contents), undefined, hints);
  }

  /** Then says `thenDialogue`, if given, before play goes on. */
  private holdUpTreasure(
    icon: string | undefined,
    thenDialogue?: DialogueId,
    thenHints: HintId[] = [],
    then?: () => void,
  ): void {
    const boy = this.leader;
    boy.facing = 'down';
    if (boy.art.itemHold) boy.sprite.play(animationKey(boy.art.itemHold, 'down'));
    const { x, y } = boy.sprite;
    const held = icon
      ? this.add
          .image(x, y - ITEM_GET_ICON_OFFSET_Y, icon)
          .setOrigin(0.5, 1)
          .setDepth(ABOVE_DEPTH - 1)
      : undefined;
    this.time.delayedCall(ITEM_GET_MS, () => {
      held?.destroy();
      this.animateBoy(boy);
      if (then) {
        then();
        return;
      }
      if (thenDialogue && modes.transition('Dialogue')) {
        events.emit('dialogue_started', { dialogueId: thenDialogue });
        return;
      }
      modes.transition('Playing');
      if (thenHints.length > 0) events.emit('hints_requested', { hints: thenHints });
    });
  }

  /**
   * With Pip's jar, the leader catches a rock firefly by walking into it, and a dashing Oliver
   * catches a fast one. Returns true if the catch started a conversation.
   */
  private checkFireflyTouch(): boolean {
    if (!canCatchFireflies(getState())) return false;
    const boy = this.leader;
    const body = this.hurtboxOf(boy);
    const fly =
      this.fireflies.touchedBy(body, 'touch') ??
      (boy.id === DASH_BOY && boy.dashMs > 0 ? this.fireflies.touchedBy(body, 'dash') : undefined);
    return fly ? this.catchFirefly(fly) : false;
  }

  /**
   * Into the jar: a puff of sparkles, its flag set and saved, the HUD count goes up. The boys
   * say something after the first and the last. Returns true if they did.
   */
  private catchFirefly(fly: Firefly): boolean {
    const state = getState();
    this.poof(fly.sprite.x, fly.sprite.y);
    this.fireflies.remove(fly);
    const jar = putInJar(state, fly.spot.flag);
    events.emit('stats_changed', undefined);
    saves.save(state);
    const says = jar.all ? FIREFLY_ALL_DIALOGUE : jar.first ? FIREFLY_FIRST_DIALOGUE : undefined;
    if (!says || !modes.transition('Dialogue')) return false;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    events.emit('dialogue_started', { dialogueId: says });
    return true;
  }

  /** A dashing Oliver who runs into the runaway chicken catches it. Returns true if he did. */
  private checkChickenCatch(): boolean {
    const boy = this.leader;
    if (boy.id !== DASH_BOY || boy.dashMs <= 0) return false;
    const body = this.hurtboxOf(boy);
    const chicken = this.chickens.find((c) => c.catchable && rectsOverlap(body, c.catchBox));
    if (!chicken) return false;
    this.catchChicken(chicken);
    return true;
  }

  /**
   * Cutscene: the chicken flaps, coughs up what it swallowed (into the inventory, saved),
   * and the leader holds it up before the boys say their bit.
   */
  private catchChicken(chicken: Chicken): void {
    if (!modes.transition('Cutscene')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    chicken.catchBy(() => {
      const state = getState();
      const item: ItemDef = ITEMS[CHICKEN_SWALLOWED];
      addItem(state, CHICKEN_SWALLOWED);
      events.emit('item_collected', { id: CHICKEN_SWALLOWED });
      events.emit('stats_changed', undefined);
      events.emit('treasure_got', { message: gotMessage(item.name) });
      saves.save(state);
      this.poof(chicken.feet.x, chicken.feet.y - CHARACTER_FRAME_SIZE / 4);
      this.holdUpTreasure(item.icon, CHICKEN_CAUGHT_DIALOGUE);
    });
  }

  /** The locked door the leader is facing up close, if any. */
  private facedLock(): LockedDoor | undefined {
    const { sprite, facing } = this.leader;
    const state = getState();
    return this.locks.find((lock) => lock.facedBy(sprite, facing, TALK.front, state));
  }

  /**
   * Without its item or a small key the boys say why it won't open; with it, it swings open
   * for good (using up the key).
   */
  private tryLock(lock: LockedDoor): void {
    const state = getState();
    const { opener, dialogueId, openedDialogueId } = lock.spot;
    if (!modes.transition('Dialogue')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    events.emit('ability_used', { ability: 'interact' });
    if (!useOpener(state, opener, this.dungeon)) {
      events.emit('dialogue_started', { dialogueId });
      return;
    }
    lock.unlock(state);
    events.emit('stats_changed', undefined);
    const { x, y, height } = lock.bubbleSpot;
    this.poof(x, y - height / 2);
    saves.save(state);
    if (openedDialogueId) events.emit('dialogue_started', { dialogueId: openedDialogueId });
    else modes.transition('Playing');
  }

  /** The pedestal the leader is facing up close while it still holds something, if any. */
  private facedPedestal(): Pedestal | undefined {
    const { sprite, facing } = this.leader;
    const state = getState();
    return this.pedestals.find((pedestal) => pedestal.facedBy(sprite, facing, TALK.front, state));
  }

  /** Cutscene: the leader takes what's on the pedestal and holds it up, like a chest's treasure. */
  private takeFromPedestal(pedestal: Pedestal): void {
    if (!modes.transition('Cutscene')) return;
    events.emit('ability_used', { ability: 'interact' });
    this.freezeAction();
    this.talkBubble.setVisible(false);
    const state = getState();
    const def = PICKUPS[pedestal.spot.pickupId];
    for (const item of missingItems(state, def.items)) {
      addItem(state, item);
      events.emit('item_collected', { id: item });
    }
    events.emit('stats_changed', undefined);
    events.emit('treasure_got', { message: gotMessage(def.name) });
    pedestal.empty();
    this.poof(pedestal.spot.x, pedestal.spot.y - pedestal.bubbleSpot.height / 2);
    saves.save(state);
    this.holdUpTreasure(def.icon, pedestal.spot.dialogueId);
  }

  /** Grandpa turns to face the boy, and the dialogue box takes over (Dialogue state). */
  private startTalk(npc: Npc): void {
    if (!npc.dialogueId || !modes.transition('Dialogue')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    npc.facing = oppositeFacing(this.leader.facing);
    npc.sprite.play(animationKey(npc.art.idle, npc.facing));
    events.emit('dialogue_started', { dialogueId: npc.dialogueId });
    events.emit('ability_used', { ability: 'interact' });
  }

  /** The thing to look at (a sign, a telescope) that the leader is facing up close, if any. */
  private inspectable(): InspectSpot | undefined {
    const { sprite, facing } = this.leader;
    // Placed by the middle of its bottom edge, like a chest.
    const state = getState();
    const shown = this.room.objects.inspects.filter((spot) =>
      spotShows(spot, (flag) => hasFlag(state, flag)),
    );
    const atFeet = shown.map((spot) => ({
      x: spot.x + spot.width / 2,
      y: spot.y + spot.height,
      spot,
    }));
    const found = frontTarget(sprite.x, sprite.y, facing, atFeet, TALK.front, ({ spot }) => spot);
    return found?.spot;
  }

  private inspectBubbleSpot(spot: InspectSpot): BubbleSpot {
    return { x: spot.x + spot.width / 2, y: spot.y + spot.height, height: spot.height };
  }

  /** The leading boy looks at something and says (or reads) what it is. */
  private startInspect(spot: InspectSpot): void {
    if (!modes.transition('Dialogue')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    events.emit('dialogue_started', { dialogueId: spot.dialogueId });
    events.emit('ability_used', { ability: 'interact' });
  }

  /**
   * The first time the leader steps into a trigger, its flag is set (and saved) and it
   * plays its conversation, then shows its control hints. Returns true if one started.
   */
  private checkTriggers(): boolean {
    const state = getState();
    const { x, y } = this.leader.sprite;
    const trigger = triggerAt(this.room.objects.triggers, x, y, (flag) => hasFlag(state, flag));
    if (!trigger) return false;
    setFlag(state, trigger.flag);
    this.rememberPosition();
    saves.save(state);
    return this.runTrigger(trigger);
  }

  private runTrigger({ dialogueId, hints }: TriggerSpot): boolean {
    if (!dialogueId) {
      if (hints.length > 0) events.emit('hints_requested', { hints });
      return false;
    }
    if (!modes.transition('Dialogue')) return false;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    this.hintsAfterTalk = hints;
    events.emit('dialogue_started', { dialogueId });
    return true;
  }

  private showHintsAfterTalk(): void {
    if (this.hintsAfterTalk.length === 0) return;
    events.emit('hints_requested', { hints: this.hintsAfterTalk });
    this.hintsAfterTalk = [];
  }

  /** The speaking NPC plays their talk animation while their line types out. */
  private showSpeaking(speaker: SpeakerId | null): void {
    for (const npc of this.npcs) {
      const sheet = npc.id === speaker && npc.art.talk ? npc.art.talk : npc.art.idle;
      npc.sprite.play(animationKey(sheet, npc.facing), true);
    }
  }
}
