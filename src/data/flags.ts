/** Every persistent world flag from docs/STORY.md. Add new flags here, never ad hoc. */
export const FLAGS = [
  'prologue_done',
  'has_shrine_key',
  'has_sword',
  'has_shield',
  'has_boomerang',
  'd1_cleared',
  'glowstone_1',
  'has_lantern',
  'has_bombs',
  'd2_cleared',
  'glowstone_2',
  'd3_cleared',
  'glowstone_3',
  'game_complete',
  // Chests stay open once opened: one flag per chest, named chest_<map>_<what>.
  'chest_test_room_key',
  'chest_test_room_coins',
  'chest_test_puzzle_coins',
  'chest_test_push_coins',
  'chest_test_dark_coins',
  // Puzzles stay solved: one flag per puzzle, named puzzle_<map>_<what>.
  'puzzle_test_push_gate',
  'puzzle_treehouse_yard_boulder',
  // Triggers happen once: one flag per trigger, named trigger_<map>_<what>.
  'trigger_treehouse_morning',
  'trigger_treehouse_yard_boulder',
  'trigger_treehouse_yard_creek',
  // Torches stay lit: one flag per torch, named torch_<map>_<torch name in Tiled>.
  'torch_test_dark_a',
  'torch_test_dark_b',
  'torch_test_dark_c',
] as const;

export type FlagName = (typeof FLAGS)[number];

export function isFlagName(value: string): value is FlagName {
  return (FLAGS as readonly string[]).includes(value);
}
