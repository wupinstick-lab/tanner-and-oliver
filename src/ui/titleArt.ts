/** The element in index.html that holds the title painting, behind the game canvas. */
const TITLE_ART_ID = 'title-art';

/**
 * Shows or hides the title painting. It is a page element rather than a Phaser image so it
 * keeps its full resolution and fills the whole window; the game canvas is transparent and
 * draws the menu over it. It shows from page load, so it is the loading screen too.
 */
export function showTitleArt(show: boolean): void {
  document.getElementById(TITLE_ART_ID)?.classList.toggle('hidden', !show);
}
