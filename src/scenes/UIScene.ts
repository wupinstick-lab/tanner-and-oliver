import * as Phaser from 'phaser';
import { HP_PER_HEART } from '../data/constants';
import { events, getState } from '../core/GameContext';
import { SharpText } from '../ui/SharpText';
import { UI_CREAM, UI_NAVY } from '../ui/textStyles';
import { HEART_TEXTURES, HUD } from '../data/hud';
import { ITEMS, type ItemDef } from '../data/items';
import { equippedItem } from '../core/GameState';
import { TouchControls } from '../ui/TouchControls';
import { TOUCH_PAUSE_RESERVED_WIDTH } from '../data/touch';
import { Controls } from '../core/Controls';
import { DialogueBox } from '../ui/DialogueBox';
import { TreasureBanner } from '../ui/TreasureBanner';
import { HintBanner } from '../ui/HintBanner';
import { dungeonOf, isMapKey } from '../data/maps';
import { keysHeld } from '../systems/keys';
import { fireflyCount, showsFireflyCount } from '../systems/fireflies';
import { FIREFLY_GOAL } from '../data/fireflies';

const BOY_NAMES = { tanner: 'Tanner', oliver: 'Oliver' } as const;

/**
 * HUD drawn over the World scene: hearts, coins, small keys (in a dungeon), the active
 * boy's name, the dialogue box, the "You got ...!" banner, control hints and touch controls.
 */
export class UIScene extends Phaser.Scene {
  /** Hearts, coins and small keys in one row on a navy plate; rebuilt when they change. */
  private stats!: Phaser.GameObjects.Container;
  /** The Item button's item (picked on the Pause screen) in a small framed box. */
  private itemBox!: Phaser.GameObjects.Container;
  private itemIcon!: Phaser.GameObjects.Image;
  /** How many are left of an item used up a piece at a time (bombs), left of the box. */
  private itemCount!: SharpText;
  /** The leader's name on its plate, its right edge at x 0. */
  private namePlate!: Phaser.GameObjects.Container;
  private hudVisible = true;
  private dialogueBox!: DialogueBox;
  private hintBanner!: HintBanner;

  constructor() {
    super('UI');
  }

  create(): void {
    this.hudVisible = true;
    this.stats = this.add.container(HUD.margin, HUD.margin);
    this.namePlate = this.add.container(this.scale.width - HUD.margin, HUD.margin);
    this.itemBox = this.makeItemBox();

    const offs = [
      events.on('stats_changed', () => this.refresh()),
      events.on('boy_swapped', () => this.refresh()),
      events.on('room_entered', () => this.refresh()),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
    this.refresh();
    this.dialogueBox = new DialogueBox(this, new Controls(this));
    new TreasureBanner(this);
    this.hintBanner = new HintBanner(this);
    new TouchControls(this, (visible) => this.placeName(visible));
  }

  override update(_time: number, delta: number): void {
    // Hearts, coins and the leader's name belong to the world, not to cutscenes.
    this.showHud(this.scene.isActive('World'));
    this.dialogueBox.update(delta);
    this.hintBanner.update();
  }

  private showHud(visible: boolean): void {
    if (this.hudVisible === visible) return;
    this.hudVisible = visible;
    this.stats.setVisible(visible);
    this.namePlate.setVisible(visible);
    this.itemBox.setVisible(visible && this.showsItem());
  }

  /**
   * Shows the Item button's item in the box, with how many are left if it's used up a piece
   * at a time (greyed out when none are); false when there is none (or no picture yet).
   */
  private showsItem(): boolean {
    const state = getState();
    const id = equippedItem(state);
    const item: ItemDef | undefined = id === undefined ? undefined : ITEMS[id];
    if (item?.icon === undefined) return false;
    this.itemIcon.setTexture(item.icon);
    const left = item.count ? (state.counters[item.count.counter] ?? 0) : undefined;
    this.itemCount.setText(left === undefined ? '' : `${left}`);
    this.itemIcon.setAlpha(left === 0 ? HUD.emptyItemAlpha : 1);
    return true;
  }

  /** A navy box with a cream border, like the dialogue box, round the item's icon. */
  private makeItemBox(): Phaser.GameObjects.Container {
    const size = HUD.itemBoxSize;
    const frame = this.add
      .graphics()
      .fillStyle(UI_NAVY, 1)
      .fillRect(0, 0, size, size)
      .lineStyle(1, UI_CREAM, 1)
      .strokeRect(0.5, 0.5, size - 1, size - 1);
    // Its picture is set by showsItem.
    this.itemIcon = this.add.image(size / 2, size / 2, '__DEFAULT');
    this.itemCount = new SharpText(this, -HUD.iconGap, size / 2, '').setOrigin(1, 0.5);
    return this.add
      .container(
        this.scale.width - HUD.margin - size,
        HUD.margin + HUD.plateHeight + HUD.itemBoxGap,
        [frame, this.itemIcon, this.itemCount],
      )
      .setVisible(false);
  }

  /** The touch pause button sits in the top-right corner, so the name moves left of it. */
  private placeName(touchVisible: boolean): void {
    const reserved = touchVisible ? TOUCH_PAUSE_RESERVED_WIDTH : 0;
    this.namePlate.setX(this.scale.width - HUD.margin - reserved);
    this.itemBox.setX(this.scale.width - HUD.margin - reserved - HUD.itemBoxSize);
  }

  private refresh(): void {
    const state = getState();
    const dungeon = isMapKey(state.room) ? dungeonOf(state.room) : undefined;
    this.drawStats(
      state.hp,
      state.maxHp,
      state.coins,
      dungeon ? keysHeld(state, dungeon) : undefined,
      showsFireflyCount(state) ? fireflyCount(state) : undefined,
    );
    this.drawName(BOY_NAMES[state.activeBoy]);
    this.itemBox.setVisible(this.hudVisible && this.showsItem());
  }

  /**
   * `keys` is undefined outside a dungeon, and `fireflies` outside Quest 2's firefly hunt,
   * where they aren't shown.
   */
  private drawStats(
    hp: number,
    maxHp: number,
    coins: number,
    keys: number | undefined,
    fireflies: number | undefined,
  ): void {
    this.stats.removeAll(true);
    const middle = HUD.plateHeight / 2;
    const parts: Phaser.GameObjects.GameObject[] = [];
    let x: number = HUD.padding;
    const hearts = Math.ceil(maxHp / HP_PER_HEART);
    for (let i = 0; i < hearts; i++) {
      const filled = hp - i * HP_PER_HEART;
      const look = filled >= HP_PER_HEART ? 'full' : filled > 0 ? 'half' : 'empty';
      parts.push(this.add.image(x, middle, HEART_TEXTURES[look]).setOrigin(0, 0.5));
      x += HUD.heartSpacing;
    }
    const addCount = (
      { icon, width, frame }: { icon: string; width: number; frame?: string },
      count: string,
    ) => {
      x += HUD.groupGap;
      parts.push(this.add.image(x, middle, icon, frame).setOrigin(0, 0.5));
      x += width + HUD.iconGap;
      const text = new SharpText(this, x, middle, count).setOrigin(0, 0.5);
      parts.push(text);
      x += text.width;
    };
    addCount(HUD.coin, `${coins}`);
    if (keys !== undefined) addCount(HUD.key, `${keys}`);
    if (fireflies !== undefined) addCount(HUD.firefly, `${fireflies}/${FIREFLY_GOAL}`);
    this.stats.add([this.makePlate(0, x + HUD.padding), ...parts]);
  }

  private drawName(name: string): void {
    this.namePlate.removeAll(true);
    const text = new SharpText(this, -HUD.padding, HUD.plateHeight / 2, name).setOrigin(1, 0.5);
    const width = text.width + 2 * HUD.padding;
    this.namePlate.add([this.makePlate(-width, width), text]);
  }

  private makePlate(x: number, width: number): Phaser.GameObjects.Rectangle {
    return this.add.rectangle(x, 0, width, HUD.plateHeight, UI_NAVY, HUD.plateAlpha).setOrigin(0);
  }
}
