/** Hit points of anything that can be hurt. The boys' shared HP lives in GameState instead. */
export interface Health {
  hp: number;
  maxHp: number;
}

export function createHealth(maxHp: number): Health {
  return { hp: maxHp, maxHp };
}

/** Takes damage without going below zero. Works on GameState too, which has an `hp` field. */
export function applyDamage(target: { hp: number }, amount: number): void {
  target.hp = Math.max(0, target.hp - amount);
}

export function isDefeated(target: { hp: number }): boolean {
  return target.hp <= 0;
}

/** A countdown during which hits are ignored (CLAUDE.md: invulnerability after damage). */
export interface Invulnerability {
  remainingMs: number;
}

export function createInvulnerability(): Invulnerability {
  return { remainingMs: 0 };
}

export function startInvulnerability(inv: Invulnerability, durationMs: number): void {
  inv.remainingMs = durationMs;
}

export function tickInvulnerability(inv: Invulnerability, deltaMs: number): void {
  inv.remainingMs = Math.max(0, inv.remainingMs - deltaMs);
}

export function isInvulnerable(inv: Invulnerability): boolean {
  return inv.remainingMs > 0;
}

/** Sprite flicker while invulnerable: visible and hidden in turns of `intervalMs`. */
export function flickerVisible(inv: Invulnerability, intervalMs: number): boolean {
  if (!isInvulnerable(inv)) return true;
  return Math.floor(inv.remainingMs / intervalMs) % 2 === 0;
}
