/** Things a beaten enemy or a broken pot can leave behind. */
export type DropKind = 'heart' | 'coin' | 'bomb';

/**
 * Chance (0..1) of each drop; whatever is left over is the chance of nothing. Bombs only drop
 * once the team has them (see `rollLoot`).
 */
export type LootTable = Readonly<Partial<Record<DropKind, number>>>;

/** Loot tables by id; enemies name theirs in src/data/enemies.ts (`loot`). */
export const LOOT_TABLES = {
  slime: { heart: 0.2, coin: 0.3 },
  thorn_snapper: { heart: 0.3, coin: 0.4 },
  puffshroom: { heart: 0.2, coin: 0.3 },
  gloom_slime: { heart: 0.15, coin: 0.3 },
  gloom_slime_small: { heart: 0.1, coin: 0.2 },
  rock_beetle: { heart: 0.25, coin: 0.35, bomb: 0.2 },
  bat: { heart: 0.15, coin: 0.3 },
  fog_wisp: { heart: 0.2, coin: 0.3 },
  storm_puff: { heart: 0.25, coin: 0.3 },
  /** King Croakwart leaves nothing lying about: his Glow Stone is the defeat scene's. */
  none: { heart: 0, coin: 0 },
  pot: { heart: 0.15, coin: 0.25, bomb: 0.15 },
} as const satisfies Record<string, LootTable>;

export type LootId = keyof typeof LOOT_TABLES;

export interface DropDef {
  /** Texture key, drawn centred on the drop's point. */
  icon: string;
  /** Square area around the centre that the leader walks into to pick it up (px). */
  size: number;
  /** Distance from the centre down to where it touches the ground, for its shadow (px). */
  groundY: number;
  /** Half-hearts given back (heart), coins added (coin) or bombs put in the bag (bomb). */
  amount: number;
}

export const DROPS = {
  heart: { icon: 'drop-heart', size: 12, groundY: 4, amount: 2 },
  coin: { icon: 'coin', size: 12, groundY: 4, amount: 1 },
  bomb: { icon: 'item-bombs', size: 12, groundY: 8, amount: 2 },
} as const satisfies Record<DropKind, DropDef>;

/** How long a drop lies on the ground before it vanishes. */
export const DROP_LIFETIME_MS = 10000;
/** It blinks for this long at the end, as a warning. */
export const DROP_BLINK_MS = 3000;
/** Time the drop spends shown, then hidden, while blinking. */
export const DROP_BLINK_INTERVAL_MS = 120;
