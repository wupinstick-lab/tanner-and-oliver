import * as Phaser from 'phaser';
import {
  BOY_BODY_HEIGHT,
  BOY_BODY_WIDTH,
  CHARACTER_FRAME_SIZE,
  FOLLOW_DISTANCE,
  NPC_BODY_HEIGHT,
  NPC_BODY_WIDTH,
  OLIVER_SPEED,
  SHADOW_ALPHA,
  TANNER_SPEED,
  TEST_ROOM_HEIGHT_TILES,
  TEST_ROOM_WIDTH_TILES,
  TILE_SIZE,
} from '../data/constants';
import { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import { swapBoy, type BoyId } from '../core/GameState';
import {
  facingFromInput,
  facingFromVelocity,
  velocityFromInput,
  type Facing,
} from '../components/movement';
import { CHARACTER_SPRITES, animationKey, type CharacterSprite } from '../data/sprites';
import {
  EMPTY_TILE,
  TEST_ROOM_NPCS,
  TEST_ROOM_TILESETS,
  buildTestRoomLayers,
  resolveStartPosition,
  type RoomObject,
} from '../data/testRoom';

const SPEEDS: Record<BoyId, number> = { tanner: TANNER_SPEED, oliver: OLIVER_SPEED };

/**
 * Characters Y-sort with depth = feet y (0 to room height). Ground and Decor draw below
 * all of them; Above (roof, treetops) draws over all of them.
 */
const GROUND_DEPTH = -2;
const DECOR_DEPTH = -1;
const ABOVE_DEPTH = 10_000;

interface Boy {
  id: BoyId;
  art: CharacterSprite;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Image;
  facing: Facing;
}

/**
 * The overworld. For now: one screen of Pinebrook Village built in code from real tiles
 * (rooms will come from Tiled maps later), both boys, Grandpa Bramble, swapping, and pausing.
 */
export class WorldScene extends Phaser.Scene {
  private controls!: Controls;
  private boys!: Record<BoyId, Boy>;

  constructor() {
    super('World');
  }

  create(): void {
    this.controls = new Controls(this);
    const { solid, collision } = this.buildTestRoom();
    const npcBlockers = TEST_ROOM_NPCS.map((npc) => this.createNpc(npc));

    const state = getState();
    const { x, y } = resolveStartPosition(state.position, collision, TILE_SIZE);
    const followerX = x - FOLLOW_DISTANCE;
    const tannerLeads = state.activeBoy === 'tanner';
    this.boys = {
      tanner: this.createBoy('tanner', tannerLeads ? x : followerX, y),
      oliver: this.createBoy('oliver', tannerLeads ? followerX : x, y),
    };
    for (const boy of Object.values(this.boys)) {
      this.physics.add.collider(boy.sprite, solid);
      for (const blocker of npcBlockers) this.physics.add.collider(boy.sprite, blocker);
    }

    const roomW = TEST_ROOM_WIDTH_TILES * TILE_SIZE;
    const roomH = TEST_ROOM_HEIGHT_TILES * TILE_SIZE;
    this.physics.world.setBounds(0, 0, roomW, roomH);
    this.cameras.main.setBounds(0, 0, roomW, roomH);
    this.cameras.main.startFollow(this.leader.sprite, true);

    this.scene.launch('UI');
    events.emit('room_entered', { room: state.room });
  }

  override update(): void {
    if (!modes.acceptsGameplayInput) {
      this.controls.clearPresses();
      return;
    }

    if (this.controls.justPressed('pause')) {
      this.pauseGame();
      return;
    }
    if (this.controls.justPressed('swap')) this.swap();

    this.moveLeader();
    this.moveFollower();
    for (const boy of Object.values(this.boys)) {
      this.animateBoy(boy);
      this.syncDepthAndShadow(boy);
    }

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

  /**
   * Builds the room's tile layers (CLAUDE.md order: Ground, Decor, Collision, Above).
   * Returns the invisible Collision layer for physics and its raw data for spawn checks.
   */
  private buildTestRoom(): { solid: Phaser.Tilemaps.TilemapLayer; collision: number[][] } {
    const layers = buildTestRoomLayers();
    const map = this.make.tilemap({
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
      width: TEST_ROOM_WIDTH_TILES,
      height: TEST_ROOM_HEIGHT_TILES,
    });
    const tilesets = TEST_ROOM_TILESETS.map(({ key, firstIndex }) => {
      const tileset = map.addTilesetImage(key, key, TILE_SIZE, TILE_SIZE, 0, 0, firstIndex);
      if (!tileset) throw new Error(`Tileset ${key} is not loaded`);
      return tileset;
    });

    const makeLayer = (name: string, data: number[][], depth: number) => {
      const layer = map.createBlankLayer(name, tilesets);
      if (!layer) throw new Error(`Could not create layer ${name}`);
      layer.putTilesAt(data, 0, 0).setDepth(depth);
      return layer;
    };
    makeLayer('Ground', layers.ground, GROUND_DEPTH);
    makeLayer('Decor', layers.decor, DECOR_DEPTH);
    const solid = makeLayer('Collision', layers.collision, DECOR_DEPTH).setVisible(false);
    solid.setCollisionByExclusion([EMPTY_TILE]);
    makeLayer('Above', layers.above, ABOVE_DEPTH);
    return { solid, collision: layers.collision };
  }

  /** Puts the sprite's feet at (x, y) so depth = y gives correct Y-sorting. */
  private placeAtFeet(sprite: Phaser.GameObjects.Sprite, art: CharacterSprite): void {
    sprite.setOrigin(0.5, art.feetY / CHARACTER_FRAME_SIZE);
  }

  private createBoy(id: BoyId, x: number, y: number): Boy {
    const art: CharacterSprite = CHARACTER_SPRITES[id];
    const shadow = this.add.image(x, y, 'shadow').setAlpha(SHADOW_ALPHA);
    const sprite = this.physics.add.sprite(x, y, art.idle);
    this.placeAtFeet(sprite, art);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    body.setOffset((CHARACTER_FRAME_SIZE - BOY_BODY_WIDTH) / 2, art.feetY - BOY_BODY_HEIGHT);
    body.setCollideWorldBounds(true);
    const boy: Boy = { id, art, sprite, shadow, facing: 'down' };
    this.animateBoy(boy);
    return boy;
  }

  /** A character who stands still on its idle animation and blocks the boys. */
  private createNpc(npc: RoomObject): Phaser.GameObjects.Zone {
    const art: CharacterSprite = CHARACTER_SPRITES[npc.id];
    this.add
      .image(npc.x, npc.y - 1, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(npc.y - 0.5);
    const sprite = this.add.sprite(npc.x, npc.y, art.idle).setDepth(npc.y);
    this.placeAtFeet(sprite, art);
    sprite.play(animationKey(art.idle, npc.facing));

    const blocker = this.add.zone(
      npc.x,
      npc.y - NPC_BODY_HEIGHT / 2,
      NPC_BODY_WIDTH,
      NPC_BODY_HEIGHT,
    );
    this.physics.add.existing(blocker, true);
    return blocker;
  }

  private moveLeader(): void {
    const boy = this.leader;
    const input = this.controls.direction();
    const v = velocityFromInput(input, SPEEDS[boy.id]);
    boy.sprite.setVelocity(v.x, v.y);
    boy.facing = facingFromInput(input, boy.facing);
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
    const speed = SPEEDS[this.leader.id];
    boy.sprite.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    boy.facing = facingFromVelocity(dx, dy, boy.facing);
  }

  /** Walk while moving, idle (breathing) while standing, facing the right way. */
  private animateBoy(boy: Boy): void {
    const body = boy.sprite.body as Phaser.Physics.Arcade.Body;
    const moving = body.velocity.x !== 0 || body.velocity.y !== 0;
    const sheet = moving && boy.art.walk ? boy.art.walk : boy.art.idle;
    boy.sprite.play(animationKey(sheet, boy.facing), true);
  }

  private syncDepthAndShadow(boy: Boy): void {
    boy.sprite.setDepth(boy.sprite.y);
    boy.shadow.setPosition(boy.sprite.x, boy.sprite.y - 1).setDepth(boy.sprite.y - 0.5);
  }

  private swap(): void {
    this.leader.sprite.setVelocity(0, 0);
    const active = swapBoy(getState());
    this.cameras.main.startFollow(this.leader.sprite, true);
    events.emit('boy_swapped', { active });
  }

  private pauseGame(): void {
    if (!modes.transition('Paused')) return;
    for (const boy of Object.values(this.boys)) {
      boy.sprite.setVelocity(0, 0);
      this.animateBoy(boy);
    }
    saves.save(getState());
    this.scene.launch('Pause');
    this.scene.pause();
  }
}
