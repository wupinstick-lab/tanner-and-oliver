import { addHeartContainer, hasFlag, setFlag, type GameState } from '../core/GameState';
import { FLAGS, type FlagName } from '../data/flags';
import { HEART_PIECE_ICON, HEART_PIECE_TEXTURES, PIECES_PER_HEART } from '../data/heartPieces';

/** Every piece's flag: they're named heart_piece_<map>_<name>. */
export const HEART_PIECE_FLAGS: readonly FlagName[] = FLAGS.filter((f) =>
  f.startsWith('heart_piece_'),
);

export function isHeartPieceFlag(flag: string): flag is FlagName {
  return (HEART_PIECE_FLAGS as readonly string[]).includes(flag);
}

/** How many the team has found, worked out from their flags so the two can never disagree. */
export function heartPieceCount(state: GameState): number {
  return HEART_PIECE_FLAGS.filter((flag) => hasFlag(state, flag)).length;
}

/** Pieces of the heart being filled now: 0 to 3, back to 0 once a heart is made. */
export function piecesInHeart(state: GameState): number {
  return heartPieceCount(state) % PIECES_PER_HEART;
}

/**
 * Takes the piece with this flag. Returns how full it makes the heart (1 to 4); the fourth
 * gives one more heart and fills them all. A piece already taken does nothing.
 */
export function takeHeartPiece(state: GameState, flag: FlagName): number | undefined {
  if (hasFlag(state, flag)) return undefined;
  setFlag(state, flag);
  const filled = piecesInHeart(state) || PIECES_PER_HEART;
  if (filled === PIECES_PER_HEART) addHeartContainer(state);
  return filled;
}

/** The banner while a piece is held up. */
export function heartPieceMessage(filled: number): string {
  const count = `Piece of Heart! (${filled}/${PIECES_PER_HEART})`;
  return filled === PIECES_PER_HEART ? `${count} You got a new heart!` : count;
}

/** What the boy holds up: the piece itself, or the whole heart the fourth one makes. */
export function heldUpTexture(filled: number): string {
  return filled === PIECES_PER_HEART ? heartPieceTexture(filled) : HEART_PIECE_ICON;
}

/** The Pause screen's heart, filled as far as the team has got. */
export function heartPieceTexture(filled: number): string {
  return HEART_PIECE_TEXTURES[filled] ?? HEART_PIECE_TEXTURES[0];
}
