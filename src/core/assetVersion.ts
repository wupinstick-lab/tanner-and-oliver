/**
 * GitHub Pages lets browsers keep a file for 10 minutes. The code's file name changes with
 * every build but the maps' and pictures' don't, so just after a deploy the new code could run
 * with old maps. Asking for each file with the build's id makes it a new address every time.
 */

/** This build's id: the commit when GitHub builds it, else the time (set in vite.config.ts). */
export const BUILD_ID = import.meta.env.VITE_BUILD_ID as string;

export function withVersion(url: string, version: string): string {
  // Already in memory, not fetched from the site.
  if (/^(data|blob):/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}`;
}
