import type { GlowColor, GlowSize } from './lighting';

/**
 * Crystals: glowing clusters placed in Tiled as `crystal` points (the middle of the base),
 * with an optional `look` (default `crystal`). Each look glows its own colour unless the
 * object's `glow` (and `glow_size`) says otherwise.
 *
 * Art: `crystal` is a PixelLab Pixen draft (24x24) snapped to ART.md colours by
 * assets-source/objects/crystal/clean.py. The mine clusters (32x32) are PixelLab object-tool
 * candidates in the ART.md palette, cut by assets-source/objects/mine-crystals/cut.py.
 */
export interface CrystalLookDef {
  texture: string;
  /** Pixel row in the picture where the rock meets the ground (the object's point). */
  groundY: number;
  /** The solid part the boys bump into, standing on the ground point (px); none = walk over it. */
  body?: { width: number; height: number };
  /** Where the glow sits, above the ground point: the middle of the crystals (px). */
  glowHeight: number;
  glow: GlowColor;
  glowSize: GlowSize;
}

const BIG_CLUSTER_BODY = { width: 20, height: 8 };
const SMALL_CLUSTER_BODY = { width: 10, height: 6 };

export const CRYSTAL_LOOKS = {
  crystal: {
    texture: 'crystal',
    groundY: 21,
    body: { width: 14, height: 6 },
    glowHeight: 12,
    glow: 'crystal',
    glowSize: 'small',
  },
  // Big clusters on a rock base, about two tiles wide.
  cyan_cluster: {
    texture: 'crystal-cyan-cluster',
    groundY: 28,
    body: BIG_CLUSTER_BODY,
    glowHeight: 14,
    glow: 'crystal',
    glowSize: 'medium',
  },
  cyan_cluster_2: {
    texture: 'crystal-cyan-cluster-2',
    groundY: 26,
    body: BIG_CLUSTER_BODY,
    glowHeight: 12,
    glow: 'crystal',
    glowSize: 'medium',
  },
  violet_cluster: {
    texture: 'crystal-violet-cluster',
    groundY: 26,
    body: BIG_CLUSTER_BODY,
    glowHeight: 11,
    glow: 'violet',
    glowSize: 'medium',
  },
  violet_cluster_2: {
    texture: 'crystal-violet-cluster-2',
    groundY: 26,
    body: BIG_CLUSTER_BODY,
    glowHeight: 12,
    glow: 'violet',
    glowSize: 'medium',
  },
  mixed_cluster: {
    texture: 'crystal-mixed-cluster',
    groundY: 27,
    body: BIG_CLUSTER_BODY,
    glowHeight: 12,
    glow: 'crystal',
    glowSize: 'medium',
  },
  mixed_cluster_2: {
    texture: 'crystal-mixed-cluster-2',
    groundY: 27,
    body: BIG_CLUSTER_BODY,
    glowHeight: 12,
    glow: 'violet',
    glowSize: 'medium',
  },
  // Small clusters on a rock base, about a tile wide.
  cyan_small: {
    texture: 'crystal-cyan-small',
    groundY: 21,
    body: SMALL_CLUSTER_BODY,
    glowHeight: 6,
    glow: 'crystal',
    glowSize: 'small',
  },
  violet_small: {
    texture: 'crystal-violet-small',
    groundY: 21,
    body: SMALL_CLUSTER_BODY,
    glowHeight: 6,
    glow: 'violet',
    glowSize: 'small',
  },
  // Sprigs growing out of the floor and tiny ones: decoration the boys walk over.
  cyan_sprigs: {
    texture: 'crystal-cyan-sprigs',
    groundY: 24,
    glowHeight: 6,
    glow: 'crystal',
    glowSize: 'small',
  },
  violet_sprigs: {
    texture: 'crystal-violet-sprigs',
    groundY: 24,
    glowHeight: 4,
    glow: 'violet',
    glowSize: 'small',
  },
  cyan_tiny: {
    texture: 'crystal-cyan-tiny',
    groundY: 19,
    glowHeight: 4,
    glow: 'crystal',
    glowSize: 'small',
  },
  violet_tiny: {
    texture: 'crystal-violet-tiny',
    groundY: 19,
    glowHeight: 4,
    glow: 'violet',
    glowSize: 'small',
  },
} as const satisfies Record<string, CrystalLookDef>;

export type CrystalLook = keyof typeof CRYSTAL_LOOKS;
export const DEFAULT_CRYSTAL_LOOK: CrystalLook = 'crystal';

/** Every crystal picture, for loading. */
export const CRYSTAL_TEXTURES: readonly string[] = Object.values(CRYSTAL_LOOKS).map(
  (look) => look.texture,
);
