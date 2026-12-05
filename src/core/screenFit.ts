/**
 * The biggest zoom that keeps every game pixel a whole number of *device* pixels.
 * Phones have 2–3 device pixels per CSS pixel, so snapping in device pixels lets the
 * game fill far more of the screen than snapping in CSS pixels, and stays just as crisp.
 * Returns a CSS zoom (may be fractional) for Phaser's ScaleManager.
 */
export function crispZoom(
  viewWidth: number,
  viewHeight: number,
  devicePixelRatio: number,
  gameWidth: number,
  gameHeight: number,
): number {
  const dpr = devicePixelRatio > 0 ? devicePixelRatio : 1;
  const deviceScale = Math.floor(
    Math.min((viewWidth * dpr) / gameWidth, (viewHeight * dpr) / gameHeight),
  );
  return Math.max(deviceScale, 1) / dpr;
}
