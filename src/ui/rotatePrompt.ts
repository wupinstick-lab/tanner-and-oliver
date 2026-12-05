import type * as Phaser from 'phaser';

/** Phones and tablets only; a narrow desktop window should never see the prompt. */
const TOUCH_QUERY = '(pointer: coarse)';

/**
 * Shows the "Turn your phone sideways" screen (#rotate in index.html) on touch devices
 * held upright, and pauses the game loop behind it so nothing happens unseen.
 */
export function watchOrientation(game: Phaser.Game): void {
  const overlay = document.getElementById('rotate');
  if (!overlay || typeof window.matchMedia !== 'function') return;
  const touchQuery = window.matchMedia(TOUCH_QUERY);
  let pausedByUs = false;

  const update = (): void => {
    const portrait = window.innerHeight > window.innerWidth;
    const show = touchQuery.matches && portrait;
    overlay.classList.toggle('show', show);
    if (show && !game.isPaused) {
      game.pause();
      pausedByUs = true;
    } else if (!show && pausedByUs) {
      game.resume();
      pausedByUs = false;
    }
  };

  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);
  update();
}
