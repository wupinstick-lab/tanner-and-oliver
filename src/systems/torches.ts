import type { FlagName } from '../data/flags';
import { hasFlag, setFlag, type GameState } from '../core/GameState';

/**
 * A torch's world flag, from its map and its Tiled name: torch `a` in `test-dark` is
 * `torch_test_dark_a`. The flag must be listed in FLAGS.
 */
export function torchFlagName(mapKey: string, torchName: string): string {
  return `torch_${mapKey.replaceAll('-', '_')}_${torchName}`;
}

/** Reads a Tiled `needs_torches` list ("a, b,c") into torch names. */
export function parseTorchList(text: string): string[] {
  return text
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '');
}

/** The lantern is what lights torches. Owning it is enough: nobody has to hold it. */
export function canLightTorches(state: GameState): boolean {
  return hasFlag(state, 'has_lantern');
}

export function isTorchLit(state: GameState, flag: FlagName): boolean {
  return hasFlag(state, flag);
}

/** True when every torch in the list is lit (an empty list counts as lit). */
export function allTorchesLit(state: GameState, flags: readonly FlagName[]): boolean {
  return flags.every((flag) => isTorchLit(state, flag));
}

/** Lights a torch for good. Returns false (and changes nothing) without the lantern or if it was lit. */
export function lightTorch(state: GameState, flag: FlagName): boolean {
  if (!canLightTorches(state) || isTorchLit(state, flag)) return false;
  setFlag(state, flag);
  return true;
}
