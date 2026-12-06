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
  TEST_ROOM_HEIGHT_TILES,
  TEST_ROOM_WIDTH_TILES,
  TILE_SIZE,
} from '../data/constants';
import {
  BOY_BODY_CENTER_Y,
  BOY_COMBAT,
  BOY_HURTBOX,
  BOY_KNOCKBACK_SPEED,
  DEFEAT_FADE_MS,
  FLICKER_INTERVAL_MS,
  KNOCKBACK_MS,
  PICKUP_SIZE,
  POOF,
  SCREEN_SHAKE_INTENSITY,
  SCREEN_SHAKE_MS,
  SWING_MS,
  SWORD_ACTIVE_FROM_MS,
  SWORD_ACTIVE_TO_MS,
  SWORD_REACH,
  SWORD_WIDTH,
} from '../data/combat';
import { Controls } from '../core/Controls';
import { events, getState, modes, saves } from '../core/GameContext';
import { addItem, hasFlag, swapBoy, type BoyId } from '../core/GameState';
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
  boxAtFeet,
  knockbackVelocity,
  rectsOverlap,
  reviveTeam,
  swordHitbox,
  type Rect,
} from '../systems/combat';
import {
  CHARACTER_SPRITES,
  animationKey,
  type CharacterId,
  type CharacterSprite,
} from '../data/sprites';
import { ENEMIES } from '../data/enemies';
import { ITEMS, type ItemId } from '../data/items';
import { Slime } from '../entities/Slime';
import {
  NPC_TALK_HEIGHT,
  NPC_TALK_WIDTH,
  TALK_BUBBLE_BOB,
  TALK_BUBBLE_OFFSET_Y,
  TALK_REACH,
  TALK_WIDTH,
} from '../data/dialogueBox';
import type { DialogueId } from '../data/dialogue';
import type { SpeakerId } from '../data/speakers';
import { oppositeFacing, talkTarget, type TalkShape } from '../systems/interaction';
import {
  EMPTY_TILE,
  TEST_ROOM_ENEMIES,
  TEST_ROOM_NPCS,
  TEST_ROOM_PICKUPS,
  TEST_ROOM_SPAWN,
  TEST_ROOM_TILESETS,
  buildTestRoomLayers,
  resolveStartPosition,
  type RoomObject,
} from '../data/testRoom';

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
const ABOVE_DEPTH = 10_000;

interface Boy {
  id: BoyId;
  art: CharacterSprite;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Image;
  facing: Facing;
  /** Time left in the current sword swing; 0 when not swinging. */
  swingMs: number;
  /** Time left being pushed back after getting hurt; input is ignored meanwhile. */
  knockbackMs: number;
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
  item: ItemId;
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
}

/**
 * The overworld. For now: one screen of Pinebrook Village built in code from real tiles
 * (rooms will come from Tiled maps later), both boys, Grandpa Bramble, slimes to fight,
 * the sword lying on the ground, swapping, and pausing.
 */
export class WorldScene extends Phaser.Scene {
  private controls!: Controls;
  private boys!: Record<BoyId, Boy>;
  private slimes: Slime[] = [];
  private pickups: Pickup[] = [];
  private npcs: Npc[] = [];
  /** The "!" shown over an NPC the leader can talk to. */
  private talkBubble!: Phaser.GameObjects.Image;
  /** Game frame in which the last conversation closed. */
  private talkEndedFrame = -1;
  /** Hearts are shared, so the short invulnerability after a hit is shared too. */
  private teamInvulnerability = createInvulnerability();
  /** Slimes already hit by the current swing; one swing hits each slime once. */
  private hitThisSwing = new Set<Slime>();

  constructor() {
    super('World');
  }

  create(): void {
    this.controls = new Controls(this);
    this.slimes = [];
    this.pickups = [];
    this.npcs = [];
    this.teamInvulnerability = createInvulnerability();
    this.hitThisSwing.clear();
    const { solid, collision } = this.buildTestRoom();
    const npcBlockers = TEST_ROOM_NPCS.map((npc) => this.createNpc(npc));
    this.talkBubble = this.add
      .image(0, 0, 'talk-bubble')
      .setOrigin(0.5, 1)
      .setDepth(ABOVE_DEPTH + 1)
      .setVisible(false);
    this.talkEndedFrame = -1;
    const offs = [
      events.on('dialogue_speaking', ({ speaker }) => this.showSpeaking(speaker)),
      events.on('dialogue_finished', () => (this.talkEndedFrame = this.game.loop.frame)),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));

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

    for (const spot of TEST_ROOM_ENEMIES) {
      const slime = new Slime(this, ENEMIES[spot.enemy], spot.x, spot.y);
      this.physics.add.collider(slime.sprite, solid);
      for (const blocker of npcBlockers) this.physics.add.collider(slime.sprite, blocker);
      this.slimes.push(slime);
    }
    for (const spot of TEST_ROOM_PICKUPS) {
      if (!state.inventory.includes(spot.item)) this.createPickup(spot.item, spot.x, spot.y);
    }

    const roomW = TEST_ROOM_WIDTH_TILES * TILE_SIZE;
    const roomH = TEST_ROOM_HEIGHT_TILES * TILE_SIZE;
    this.physics.world.setBounds(0, 0, roomW, roomH);
    this.cameras.main.setBounds(0, 0, roomW, roomH);
    this.cameras.main.startFollow(this.leader.sprite, true);

    this.scene.launch('UI');
    events.emit('room_entered', { room: state.room });
  }

  override update(_time: number, delta: number): void {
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
    const busy = leader.swingMs > 0 || leader.knockbackMs > 0;
    if (this.controls.justPressed('swap') && !busy) this.swap();
    if (this.controls.justPressed('attack') && !busy && this.hasSword) this.startSwing();
    const talkTo = busy ? undefined : this.talkableNpc();
    if (this.controls.justPressed('interact') && talkTo) {
      this.startTalk(talkTo);
      return;
    }

    this.tickTimers(delta);
    this.moveLeader();
    this.moveFollower();
    this.checkSwordHits();
    for (const slime of this.slimes) slime.update(delta, this.leader.sprite);
    this.checkSlimeTouch();
    this.checkPickups();
    for (const boy of Object.values(this.boys)) {
      this.animateBoy(boy);
      this.syncDepthAndShadow(boy);
    }
    this.leader.sprite.setVisible(flickerVisible(this.teamInvulnerability, FLICKER_INTERVAL_MS));
    this.updateTalkBubble(talkTo);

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
    const boy: Boy = { id, art, sprite, shadow, facing: 'down', swingMs: 0, knockbackMs: 0 };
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
    this.npcs.push({
      id: npc.id,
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

  /** An item lying on the ground, drawn at its centre with a shadow under it. */
  private createPickup(item: ItemId, x: number, y: number): void {
    const def = ITEMS[item];
    if (!('icon' in def)) throw new Error(`Item ${item} has no icon to show on the ground`);
    const shadow = this.add
      .image(x, y + PICKUP_SIZE / 2, 'shadow')
      .setAlpha(SHADOW_ALPHA)
      .setDepth(y - 0.5);
    const image = this.add.image(x, y, def.icon).setDepth(y);
    this.pickups.push({ item, image, shadow });
  }

  private moveLeader(): void {
    const boy = this.leader;
    if (boy.knockbackMs > 0) return; // keeps the knockback velocity set when hurt
    if (boy.swingMs > 0) {
      boy.sprite.setVelocity(0, 0);
      return;
    }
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

  private tickTimers(delta: number): void {
    tickInvulnerability(this.teamInvulnerability, delta);
    for (const boy of Object.values(this.boys)) {
      boy.swingMs = Math.max(0, boy.swingMs - delta);
      boy.knockbackMs = Math.max(0, boy.knockbackMs - delta);
    }
  }

  private startSwing(): void {
    const boy = this.leader;
    const armed = boy.art.armed;
    if (!armed) return;
    boy.swingMs = SWING_MS;
    this.hitThisSwing.clear();
    boy.sprite.setVelocity(0, 0);
    boy.sprite.play(animationKey(armed.swing, boy.facing));
  }

  /** The blade only hurts in the middle of the swing; each slime is hit once per swing. */
  private checkSwordHits(): void {
    const boy = this.leader;
    const elapsed = SWING_MS - boy.swingMs;
    if (boy.swingMs <= 0 || elapsed < SWORD_ACTIVE_FROM_MS || elapsed > SWORD_ACTIVE_TO_MS) return;
    const blade = swordHitbox(boy.sprite.x, boy.sprite.y, boy.facing, SWORD);
    for (const slime of [...this.slimes]) {
      if (this.hitThisSwing.has(slime) || !rectsOverlap(blade, slime.hurtbox)) continue;
      this.hitThisSwing.add(slime);
      this.hitSlime(boy, slime);
    }
  }

  private hitSlime(boy: Boy, slime: Slime): void {
    const combat = BOY_COMBAT[boy.id];
    const push = knockbackVelocity(boy.sprite, slime.feet, combat.knockbackSpeed);
    const defeated = slime.hit(combat.damage, push);
    if (combat.shakesScreen) this.cameras.main.shake(SCREEN_SHAKE_MS, SCREEN_SHAKE_INTENSITY);
    if (!defeated) return;
    this.poof(slime.feet.x, slime.feet.y - slime.def.hurtbox.height / 2);
    slime.destroy();
    this.slimes = this.slimes.filter((s) => s !== slime);
    events.emit('enemy_died', { enemyId: slime.def.id });
  }

  /** Only the leader can be hurt; the follower walks through slimes like a Zelda companion. */
  private checkSlimeTouch(): void {
    if (isInvulnerable(this.teamInvulnerability)) return;
    const boy = this.leader;
    const body = this.hurtboxOf(boy);
    const slime = this.slimes.find((s) => s.canHurt && rectsOverlap(body, s.hurtbox));
    if (slime) this.hurtLeader(slime.def.contactDamage, slime.feet);
  }

  private hurtLeader(damage: number, from: { x: number; y: number }): void {
    const boy = this.leader;
    const state = getState();
    applyDamage(state, damage);
    events.emit('boy_hurt', { boy: boy.id, damage });
    events.emit('stats_changed', undefined);

    startInvulnerability(this.teamInvulnerability, INVULNERABLE_MS);
    boy.swingMs = 0;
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
    for (const slime of this.slimes) slime.stop();
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const state = getState();
      reviveTeam(state, TEST_ROOM_SPAWN);
      this.leader.sprite.setPosition(state.position.x, state.position.y);
      this.follower.sprite.setPosition(state.position.x - FOLLOW_DISTANCE, state.position.y);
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

  private checkPickups(): void {
    const body = this.hurtboxOf(this.leader);
    for (const pickup of [...this.pickups]) {
      const { x, y } = pickup.image;
      const area = {
        x: x - PICKUP_SIZE / 2,
        y: y - PICKUP_SIZE / 2,
        width: PICKUP_SIZE,
        height: PICKUP_SIZE,
      };
      if (!rectsOverlap(body, area)) continue;
      if (addItem(getState(), pickup.item)) {
        events.emit('item_collected', { id: pickup.item });
        events.emit('stats_changed', undefined);
      }
      this.poof(x, y);
      pickup.image.destroy();
      pickup.shadow.destroy();
      this.pickups = this.pickups.filter((p) => p !== pickup);
    }
  }

  private hurtboxOf(boy: Boy): Rect {
    return boxAtFeet(boy.sprite.x, boy.sprite.y, BOY_HURTBOX.width, BOY_HURTBOX.height);
  }

  /** A burst of soft sparkles (ART.md: enemies pop into sparkles, never anything gory). */
  private poof(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'sparkle', {
      speed: { min: POOF.speedMin, max: POOF.speedMax },
      lifespan: POOF.lifespanMs,
      alpha: { start: 1, end: 0 },
      tint: [...POOF.tints],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });
    emitter.setDepth(ABOVE_DEPTH - 1);
    emitter.explode(POOF.count);
    this.time.delayedCall(POOF.lifespanMs, () => emitter.destroy());
  }

  /**
   * Walk while moving, idle (breathing) while standing, facing the right way. With the
   * sword the boys use their armed sheets. A swing or a hurt reaction plays to its end.
   */
  private animateBoy(boy: Boy): void {
    if (boy.swingMs > 0 || boy.knockbackMs > 0) return;
    const armed = this.hasSword ? boy.art.armed : undefined;
    const idle = armed?.idle ?? boy.art.idle;
    const walk = armed?.walk ?? boy.art.walk;
    const body = boy.sprite.body as Phaser.Physics.Arcade.Body;
    const moving = body.velocity.x !== 0 || body.velocity.y !== 0;
    const sheet = moving && walk ? walk : idle;
    boy.sprite.play(animationKey(sheet, boy.facing), true);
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
  }

  private pauseGame(): void {
    if (!modes.transition('Paused')) return;
    this.freezeAction();
    saves.save(getState());
    this.scene.launch('Pause');
    this.scene.pause();
  }

  /** Stops the boys and slimes where they are (for pausing and talking). */
  private freezeAction(): void {
    for (const boy of Object.values(this.boys)) {
      boy.sprite.setVelocity(0, 0);
      boy.swingMs = 0;
      boy.knockbackMs = 0;
      boy.sprite.setVisible(true);
      this.animateBoy(boy);
    }
    for (const slime of this.slimes) slime.stop();
  }

  /** The NPC with something to say that the leader is facing up close, if any. */
  private talkableNpc(): Npc | undefined {
    const { sprite, facing } = this.leader;
    const talkers = this.npcs.filter((npc) => npc.dialogueId !== undefined);
    return talkTarget(sprite.x, sprite.y, facing, talkers, TALK);
  }

  private updateTalkBubble(npc: Npc | undefined): void {
    this.talkBubble.setVisible(npc !== undefined);
    if (!npc) return;
    // Bob by a whole pixel at a time so the bubble stays crisp.
    const bob = Math.floor(this.time.now / TALK_BUBBLE_BOB.ms) % 2;
    this.talkBubble.setPosition(npc.x, npc.y - TALK_BUBBLE_OFFSET_Y - bob * TALK_BUBBLE_BOB.px);
  }

  /** Grandpa turns to face the boy, and the dialogue box takes over (Dialogue state). */
  private startTalk(npc: Npc): void {
    if (!npc.dialogueId || !modes.transition('Dialogue')) return;
    this.freezeAction();
    this.talkBubble.setVisible(false);
    npc.facing = oppositeFacing(this.leader.facing);
    npc.sprite.play(animationKey(npc.art.idle, npc.facing));
    events.emit('dialogue_started', { dialogueId: npc.dialogueId });
  }

  /** The speaking NPC plays their talk animation while their line types out. */
  private showSpeaking(speaker: SpeakerId | null): void {
    for (const npc of this.npcs) {
      const sheet = npc.id === speaker && npc.art.talk ? npc.art.talk : npc.art.idle;
      npc.sprite.play(animationKey(sheet, npc.facing), true);
    }
  }
}
