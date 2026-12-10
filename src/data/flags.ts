/** Every persistent world flag from docs/STORY.md. Add new flags here, never ad hoc. */
export const FLAGS = [
  'prologue_done',
  // Quest 1: Grandpa has asked the boys to find the Shrine Key.
  'quest1_started',
  // The Hero's Shrine door, unlocked with the Shrine Key.
  'shrine_unlocked',
  'has_shrine_key',
  'has_sword',
  'has_shield',
  'has_boomerang',
  'has_croak_key',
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
  'chest_test_pull_coins',
  'chest_test_dark_coins',
  'chest_test_timed_coins',
  'chest_test_logs_coins',
  'chest_test_keys_key',
  'chest_test_keys_croak_key',
  'pickup_test_keys_key',
  'door_test_keys_north',
  'door_test_keys_east',
  'door_test_keys_big',
  'chest_test_boomerang_boomerang',
  'chest_test_boomerang_coins',
  'chest_test_enemies_boomerang',
  'puzzle_test_boomerang_orb',
  'pickup_test_boomerang_key',
  // Puzzles stay solved: one flag per puzzle, named puzzle_<map>_<what>.
  'puzzle_test_push_gate',
  'puzzle_test_pull_gate',
  // Orbs and timed switches name their gates by a puzzle flag too; a timed one is never set.
  'puzzle_test_timed_orb',
  'puzzle_test_timed_gate',
  'puzzle_test_timed_quick',
  'puzzle_treehouse_yard_boulder',
  'puzzle_whispering_woods_shrine_stone',
  'puzzle_heros_shrine_trial',
  // Flagged vines stay cut: one flag per vine, named vine_<map>_<what>.
  'vine_test_vine_gap',
  // Room-clear gates stay open: one flag per gate, named gate_<map>_<what>.
  'gate_heros_shrine_slimes',
  // Triggers happen once: one flag per trigger, named trigger_<map>_<what>.
  'trigger_treehouse_morning',
  'trigger_treehouse_yard_boulder',
  'trigger_treehouse_yard_creek',
  'trigger_pinebrook_arrive',
  'trigger_pinebrook_farm',
  'trigger_whispering_woods_stone',
  'trigger_heros_shrine_trial',
  'trigger_heros_shrine_slimes',
  'trigger_heros_shrine_altar',
  // Torches stay lit: one flag per torch, named torch_<map>_<torch name in Tiled>.
  'torch_test_dark_a',
  'torch_test_dark_b',
  'torch_test_dark_c',
] as const;

export type FlagName = (typeof FLAGS)[number];

export function isFlagName(value: string): value is FlagName {
  return (FLAGS as readonly string[]).includes(value);
}
