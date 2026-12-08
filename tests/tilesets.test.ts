import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../src/data/constants';

/**
 * The Tiled tilesets (.tsj) made by the Super Retro World import
 * (assets-source/tilesets/srw/build.py): each describes the PNG next to it, its `solid` and
 * `above` tile marks and its terrain sets, which the map drafts and Tiled's terrain brush use.
 */
interface WangSet {
  type: string;
  colors: { name: string }[];
  wangtiles: { tileid: number; wangid: number[] }[];
}
interface TilesetFile {
  name: string;
  image: string;
  imagewidth: number;
  imageheight: number;
  tilewidth: number;
  tileheight: number;
  columns: number;
  tilecount: number;
  tiles?: { id: number; properties: { name: string; type: string; value: unknown }[] }[];
  wangsets?: WangSet[];
}

const tilesets = Object.entries(
  import.meta.glob<string>('../public/assets/tilesets/*.tsj', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
).map(([path, text]) => ({ file: path.replace(/^.*\//, ''), ts: JSON.parse(text) as TilesetFile }));

const images = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../public/assets/tilesets/*.png', {
      query: '?inline',
      import: 'default',
      eager: true,
    }),
  ).map(([path, url]) => [path.replace(/^.*\//, ''), url]),
);

/** Width and height from a PNG data URL (the IHDR chunk starts at byte 16). */
function pngSize(dataUrl: string): { width: number; height: number } {
  const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]!), (c) => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

const MARKS = ['solid', 'above'];

describe('Tiled tilesets', () => {
  it('finds the imported tilesets', () => {
    expect(tilesets.map((t) => t.file).sort()).toEqual(
      expect.arrayContaining(['tiles-exterior.tsj', 'tiles-market.tsj', 'tiles-ranch.tsj']),
    );
  });

  for (const { file, ts } of tilesets) {
    describe(file, () => {
      it('is named after its file and points at the PNG next to it', () => {
        expect(`${ts.name}.tsj`).toBe(file);
        expect(ts.image).toBe(`${ts.name}.png`);
        expect(images[ts.image]).toBeDefined();
      });

      it('describes its PNG exactly, in whole tiles', () => {
        expect(ts.tilewidth).toBe(TILE_SIZE);
        expect(ts.tileheight).toBe(TILE_SIZE);
        const { width, height } = pngSize(images[ts.image]!);
        expect([ts.imagewidth, ts.imageheight]).toEqual([width, height]);
        expect(width).toBe(ts.columns * TILE_SIZE);
        expect(height % TILE_SIZE).toBe(0);
        expect(ts.tilecount).toBe(ts.columns * (height / TILE_SIZE));
      });

      it('marks only real tiles, with true bools named solid or above', () => {
        for (const tile of ts.tiles ?? []) {
          expect(tile.id).toBeGreaterThanOrEqual(0);
          expect(tile.id).toBeLessThan(ts.tilecount);
          for (const p of tile.properties) {
            expect(MARKS).toContain(p.name);
            expect(p).toMatchObject({ type: 'bool', value: true });
          }
        }
      });

      it('has terrain sets whose every terrain pair has all 16 corner tiles', () => {
        for (const set of ts.wangsets ?? []) {
          expect(set.type).toBe('corner');
          const pairs = new Map<string, Set<string>>();
          for (const { tileid, wangid } of set.wangtiles) {
            expect(tileid).toBeLessThan(ts.tilecount);
            // Corner sets use the odd places (top-right, bottom-right, bottom-left, top-left).
            expect([wangid[0], wangid[2], wangid[4], wangid[6]]).toEqual([0, 0, 0, 0]);
            const corners = [wangid[1], wangid[3], wangid[5], wangid[7]] as number[];
            for (const c of corners) expect(c).toBeLessThanOrEqual(set.colors.length);
            const kinds = [...new Set(corners)].sort();
            if (kinds.length !== 2) continue;
            const key = kinds.join('/');
            if (!pairs.has(key)) pairs.set(key, new Set());
            pairs.get(key)!.add(corners.join());
          }
          // Each pair has 14 mixed tiles; the 2 plain ones are shared with other pairs.
          for (const mixes of pairs.values()) expect(mixes.size).toBe(14);
        }
      });
    });
  }
});
