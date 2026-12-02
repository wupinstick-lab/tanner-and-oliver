import * as Phaser from 'phaser';
import {
  BOY_BODY_HEIGHT,
  BOY_BODY_WIDTH,
  FOLLOW_DISTANCE,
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
import { facingFromInput, velocityFromInput, type Facing } from '../components/movement';

const SPEEDS: Record<BoyId, number> = { tanner: TANNER_SPEED, oliver: OLIVER_SPEED };

interface Boy {
  id: BoyId;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Image;
  facing: Facing;
}

/**
 * The overworld. For now: a placeholder walled room built in code (real rooms
 * will come from Tiled maps), both boys, swapping, and pausing.
 */
export class WorldScene extends Phaser.Scene {
  private controls!: Controls;
  private boys!: Record<BoyId, Boy>;

  constructor() {
    super('World');
  }

  create(): void {
    this.controls = new Controls(this);
    const walls = this.buildTestRoom();

    const state = getState();
    const { x, y } = state.position;
    const followerX = x - FOLLOW_DISTANCE;
    const tannerLeads = state.activeBoy === 'tanner';
    this.boys = {
      tanner: this.createBoy('tanner', tannerLeads ? x : followerX, y),
      oliver: this.createBoy('oliver', tannerLeads ? followerX : x, y),
    };
    for (const boy of Object.values(this.boys)) this.physics.add.collider(boy.sprite, walls);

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
    for (const boy of Object.values(this.boys)) this.syncDepthAndShadow(boy);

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

  private buildTestRoom(): Phaser.Physics.Arcade.StaticGroup {
    const walls = this.physics.add.staticGroup();
    for (let ty = 0; ty < TEST_ROOM_HEIGHT_TILES; ty++) {
      for (let tx = 0; tx < TEST_ROOM_WIDTH_TILES; tx++) {
        const px = tx * TILE_SIZE;
        const py = ty * TILE_SIZE;
        const edge =
          tx === 0 ||
          ty === 0 ||
          tx === TEST_ROOM_WIDTH_TILES - 1 ||
          ty === TEST_ROOM_HEIGHT_TILES - 1;
        if (edge) {
          walls.create(px, py, 'tile-wall').setOrigin(0).refreshBody();
        } else {
          // Mix grass variants so the floor doesn't look like a grid (docs/ART.md).
          const variant = (tx * 7 + ty * 13) % 3 === 0 ? 'tile-grass-b' : 'tile-grass-a';
          this.add.image(px, py, variant).setOrigin(0).setDepth(-1);
        }
      }
    }
    return walls;
  }

  private createBoy(id: BoyId, x: number, y: number): Boy {
    const shadow = this.add.image(x, y, 'shadow').setAlpha(SHADOW_ALPHA);
    // Origin at the feet so depth = y gives correct Y-sorting.
    const sprite = this.physics.add.sprite(x, y, `boy-${id}`).setOrigin(0.5, 1);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(BOY_BODY_WIDTH, BOY_BODY_HEIGHT);
    body.setOffset((sprite.width - BOY_BODY_WIDTH) / 2, sprite.height - BOY_BODY_HEIGHT);
    body.setCollideWorldBounds(true);
    return { id, sprite, shadow, facing: 'down' };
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
    for (const boy of Object.values(this.boys)) boy.sprite.setVelocity(0, 0);
    saves.save(getState());
    this.scene.launch('Pause');
    this.scene.pause();
  }
}
