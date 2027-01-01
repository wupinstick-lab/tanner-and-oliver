/** Crumbling floor (Dungeon 2, docs/plans/dungeon-2.md 2.3): numbers and textures. */

/**
 * How long a tile holds once a boy's feet touch it. A boy's middle stays over a tile for
 * only about 19 px after his body first touches it (0.19 s at Oliver's walking speed), so
 * this must be shorter or he'd outwalk the crumble and never need the dash.
 */
export const CRUMBLE_MS = 150;
/** How far (px) a cracking tile jiggles side to side, and how often it switches side. */
export const CRUMBLE_SHAKE_PX = 1;
export const CRUMBLE_SHAKE_EVERY_MS = 40;
/** How long a fallen tile takes to shrink away into the pit below. */
export const CRUMBLE_DROP_MS = 220;

/** How a crumbling floor looks: whole, and cracking under a foot. */
export interface CrumbleLookDef {
  texture: string;
  cracked: string;
  /**
   * When it isn't one picture for every tile: a sheet this many tiles across and down, laid
   * over the area from its top left. Each frame is a tile plus `above` px over it.
   */
  sheet?: { across: number; down: number; above: number };
  /**
   * When its edges are drawn where no more of it joins on: a sheet of this many tiles across
   * and down that repeat, once for each set of open sides (`edgesOf` in systems/crumble.ts).
   */
  edged?: { across: number; down: number };
  /** Over water: the map shows the sea where it fell, and falling in splashes. */
  water?: true;
  /** Over the sky: the map shows it where the tile was, which goes in a puff of wisps. */
  sky?: true;
}

export const CRUMBLE_LOOKS = {
  /** PixelLab cracks on the mine floor slab (assets-source/objects/mine-props/cut-crumble.py). */
  floor: { texture: 'crumble-floor', cracked: 'crumble-floor-cracked' },
  /** Rotten planks over the sea at Morty's lookout (assets-source/objects/lookout-rock/make.py). */
  planks: {
    texture: 'rotten-planks',
    cracked: 'rotten-planks-cracked',
    sheet: { across: 2, down: 2, above: 10 },
    water: true,
  },
  /** Cloud, in Morty's Cloud Tower (assets-source/objects/tower/cloud.py). */
  cloud: {
    texture: 'cloud-floor',
    cracked: 'cloud-floor-cracked',
    edged: { across: 2, down: 2 },
    sky: true,
  },
} as const satisfies Record<string, CrumbleLookDef>;

/** The wisps a tile of cloud leaves as it goes, or a boy who drops through one. */
export const CLOUD_WISPS = {
  count: 12,
  speedMin: 12,
  speedMax: 42,
  lifespanMs: 450,
  /** Cloud white and the two lightest of ART.md's Stone ramp. */
  tints: [0xeef0ff, 0xdcdcec, 0xb0b0c8],
} as const;

export type CrumbleLook = keyof typeof CRUMBLE_LOOKS;
export const DEFAULT_CRUMBLE_LOOK: CrumbleLook = 'floor';
