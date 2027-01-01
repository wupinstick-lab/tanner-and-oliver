/**
 * The dungeons (docs/STORY.md). A map belongs to one through its `dungeon` in MAPS; small
 * keys are counted per dungeon and only open that dungeon's doors.
 */
export const DUNGEONS = {
  thornroot: { name: 'Thornroot Hollow' },
  gloomstone: { name: 'Gloomstone Mines' },
  tower: { name: "Morty's Cloud Tower" },
} as const satisfies Record<string, { name: string }>;

export type DungeonId = keyof typeof DUNGEONS;

/** A small key: not an item, a count per dungeon (`GameState.counters`). */
export const SMALL_KEY_NAME = 'Small Key';
export const SMALL_KEY_ICON = 'item-small-key';
