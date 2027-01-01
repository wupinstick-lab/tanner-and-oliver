import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../src/data/constants';

/**
 * The Tiled tilesets (.tsj) of the palette-snapped Super Retro World picks the maps use
 * (assets-source/tilesets/srw/build.py). Maps embed them, so a broken tileset would only
 * show up later in Tiled; these checks catch it now.
 */
interface TiledProperty {
  name: string;
  type: string;
  value: unknown;
}
interface TiledTileset {
  type: string;
  name: string;
  image: string;
  imagewidth: number;
  imageheight: number;
  tilewidth: number;
  tileheight: number;
  columns: number;
  tilecount: number;
  margin: number;
  spacing: number;
  tiles?: {
    id: number;
    properties?: TiledProperty[];
    animation?: { tileid: number; duration: number }[];
  }[];
  wangsets?: {
    name: string;
    type: 'corner' | 'edge' | 'mixed';
    colors: { name: string }[];
    wangtiles: { tileid: number; wangid: number[] }[];
  }[];
}

const tsjFiles = import.meta.glob<string>('../public/assets/tilesets/*.tsj', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const pngFiles = import.meta.glob<string>('../public/assets/tilesets/*.png', {
  query: '?inline',
  import: 'default',
  eager: true,
});

const baseName = (path: string): string => path.replace(/^.*\//, '').replace(/\.\w+$/, '');
const tilesets = Object.fromEntries(
  Object.entries(tsjFiles).map(([path, text]) => [
    baseName(path),
    JSON.parse(text) as TiledTileset,
  ]),
);
const names = Object.keys(tilesets);

/** Width and height from a PNG data URL's IHDR chunk. */
function pngSize(dataUrl: string): { width: number; height: number } {
  const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]!).slice(0, 24), (c) => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

const pngOf = (name: string): string | undefined =>
  Object.entries(pngFiles).find(([path]) => baseName(path) === name)?.[1];

/** The palette-snapped picks: `solid` / `above` marks and corner terrain sets. */
const PICKS = [
  'tiles-exterior',
  'tiles-market',
  'tiles-ranch',
  'tiles-outdoors',
  'tiles-shrine',
  'tiles-home',
  'tiles-thornroot',
  'tiles-gloomstone',
  'tiles-tower',
];
const PICK_MARKS = ['solid', 'above'];

describe('tilesets', () => {
  it('has exactly the palette-snapped picks', () => {
    expect([...names].sort()).toEqual([...PICKS].sort());
  });

  it.each(names)('%s matches its picture and the 16px grid', (name) => {
    const ts = tilesets[name]!;
    expect(ts.type).toBe('tileset');
    expect(ts.name).toBe(name);
    expect(ts.image).toBe(`${name}.png`);
    expect([ts.tilewidth, ts.tileheight, ts.margin, ts.spacing]).toEqual([
      TILE_SIZE,
      TILE_SIZE,
      0,
      0,
    ]);
    const png = pngOf(name);
    expect(png).toBeDefined();
    expect(pngSize(png!)).toEqual({ width: ts.imagewidth, height: ts.imageheight });
    expect(ts.columns * TILE_SIZE).toBe(ts.imagewidth);
    expect(ts.tilecount).toBe(ts.columns * (ts.imageheight / TILE_SIZE));
  });

  it.each(names)('%s only points at tiles it has', (name) => {
    const ts = tilesets[name]!;
    const inRange = (id: number): boolean => Number.isInteger(id) && id >= 0 && id < ts.tilecount;
    for (const tile of ts.tiles ?? []) {
      expect(inRange(tile.id)).toBe(true);
      for (const p of tile.properties ?? []) expect(p.type).toBe('bool');
      for (const frame of tile.animation ?? []) {
        expect(inRange(frame.tileid)).toBe(true);
        expect(frame.duration).toBeGreaterThan(0);
      }
    }
    for (const ws of ts.wangsets ?? []) {
      expect(ws.wangtiles.length).toBeGreaterThan(0);
      for (const wt of ws.wangtiles) {
        expect(inRange(wt.tileid)).toBe(true);
        expect(wt.wangid).toHaveLength(8);
        for (const [i, c] of wt.wangid.entries()) {
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(ws.colors.length);
          // Corner sets only use the corner slots (odd indices).
          if (ws.type === 'corner' && i % 2 === 0) expect(c).toBe(0);
        }
      }
    }
  });

  it.each(PICKS)('%s marks tiles only with true solid or above', (name) => {
    for (const tile of tilesets[name]!.tiles ?? []) {
      for (const p of tile.properties ?? []) {
        expect(PICK_MARKS).toContain(p.name);
        expect(p.value).toBe(true);
      }
    }
  });

  it.each(PICKS)('%s has every corner tile of each terrain pair it joins', (name) => {
    for (const ws of tilesets[name]!.wangsets ?? []) {
      expect(ws.type).toBe('corner');
      const pairs = new Map<string, Set<string>>();
      for (const { wangid } of ws.wangtiles) {
        const corners = [wangid[1], wangid[3], wangid[5], wangid[7]] as number[];
        const kinds = [...new Set(corners)].sort();
        if (kinds.length !== 2) continue;
        const key = kinds.join('/');
        if (!pairs.has(key)) pairs.set(key, new Set());
        pairs.get(key)!.add(corners.join());
      }
      // Each pair has 14 mixed tiles; the 2 plain ones are shared with other pairs.
      expect(pairs.size).toBeGreaterThan(0);
      for (const mixes of pairs.values()) expect(mixes.size).toBe(14);
    }
  });

  it('animates the water', () => {
    const animated = (tilesets['tiles-outdoors']!.tiles ?? []).filter((t) => t.animation);
    expect(animated.length).toBeGreaterThan(0);
    for (const t of animated) expect(t.animation!.length).toBe(4);
  });
});
