import type { Rect } from './combat';
import type { Point } from './dash';
import { pathLength, pointAt, type Network, type Rail } from './rails';

/** A side of a tile the rails leave it by. */
export type Side = 'n' | 'e' | 's' | 'w';

/**
 * The rail picture for a tile (RAIL_PIECES in src/data/carts.ts), named by the sides its
 * rails leave by: straights, the ends of a run, corners, a straight with a branch curving off
 * it, the two curves out of one side, and a crossing.
 */
export type RailPiece =
  | 'h'
  | 'v'
  | 'end_w'
  | 'end_e'
  | 'end_n'
  | 'end_s'
  | Corner
  | `h_${Corner}`
  | `v_${Corner}`
  | 'y_n'
  | 'y_e'
  | 'y_s'
  | 'y_w'
  | 'cross';
type Corner = 'w_s' | 'e_s' | 'w_n' | 'e_n';

export interface RailTile {
  x: number;
  y: number;
  piece: RailPiece;
}

const OPPOSITE: Record<Side, Side> = { n: 's', e: 'w', s: 'n', w: 'e' };

const key = (p: Point): string => `${p.x},${p.y}`;

/** The way from one rail node to the next, a tile away. */
function sideTowards(from: Point, to: Point): Side {
  if (to.x > from.x) return 'e';
  if (to.x < from.x) return 'w';
  return to.y > from.y ? 's' : 'n';
}

/** A rail's nodes, a tile apart, from its start. */
function nodesOf(rail: Rail, tile: number): Point[] {
  const length = pathLength(rail.path);
  const nodes: Point[] = [];
  for (let s = 0; s <= length; s += tile) nodes.push(pointAt(rail.path, s));
  return nodes;
}

function corner(a: Side, b: Side): Corner {
  const ew = a === 'e' || a === 'w' ? a : b;
  const ns = ew === a ? b : a;
  return `${ew}_${ns}` as Corner;
}

/**
 * The picture for a tile whose rails leave by `sides`. Where three meet, `trunk` (the side
 * the points' trunk comes in by) says which way the branch curves: off the straight towards
 * the trunk, or, when the trunk is the odd side out, both ways out of it.
 */
export function pieceFor(sides: ReadonlySet<Side>, trunk?: Side): RailPiece {
  const has = (s: Side): boolean => sides.has(s);
  const across = has('e') && has('w');
  const down = has('n') && has('s');
  if (sides.size >= 4 || (across && down)) return 'cross';
  if (sides.size === 3) {
    const odd = (['n', 'e', 's', 'w'] as const).find((s) => has(s) && !has(OPPOSITE[s]))!;
    if (trunk && trunk !== odd) return `${across ? 'h' : 'v'}_${corner(odd, trunk)}`;
    return `y_${odd}`;
  }
  if (across) return 'h';
  if (down) return 'v';
  const [a, b] = [...sides] as [Side, Side | undefined];
  if (b) return corner(a, b);
  // A run's end is named for where it lies: rails leaving east start at its west end.
  return `end_${OPPOSITE[a]}` as RailPiece;
}

/** Every tile the rails cross, with the picture to draw there (at the tile's middle). */
export function railTiles(net: Network, tile: number): RailTile[] {
  const sides = new Map<string, { at: Point; sides: Set<Side> }>();
  const add = (at: Point, side: Side): void => {
    const entry = sides.get(key(at)) ?? { at, sides: new Set<Side>() };
    entry.sides.add(side);
    sides.set(key(at), entry);
  };
  for (const rail of net.rails) {
    const nodes = nodesOf(rail, tile);
    if (nodes.length === 1) add(nodes[0]!, 'e');
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1]!;
      const b = nodes[i]!;
      add(a, sideTowards(a, b));
      add(b, sideTowards(b, a));
    }
  }
  const trunks = new Map<string, Side>();
  for (const points of net.points) {
    const trunk = net.rails.find((r) => r.name === points.rails[0]);
    if (!trunk) continue;
    const nodes = nodesOf(trunk, tile);
    const at = nodes.findIndex((p) => p.x === points.x && p.y === points.y);
    const next = nodes[at === 0 ? 1 : at - 1];
    if (at >= 0 && next) trunks.set(key(points), sideTowards(points, next));
  }
  return [...sides.entries()].map(([k, { at, sides: s }]) => ({
    x: at.x,
    y: at.y,
    piece: pieceFor(s, trunks.get(k)),
  }));
}

/** Whether a cart standing on this tile shows its side (rails running east-west). */
export function runsAcross(piece: RailPiece | undefined): boolean {
  return piece === undefined || !(piece === 'v' || piece === 'end_n' || piece === 'end_s');
}

/** A bumper at the end of a run: which way the run ends, its last tile's middle, and the
 * tile past the end it stands on. */
export interface BumperSpot {
  way: Side;
  x: number;
  y: number;
  area: Rect;
}

const STEP: Record<Side, Point> = {
  n: { x: 0, y: -1 },
  e: { x: 1, y: 0 },
  s: { x: 0, y: 1 },
  w: { x: -1, y: 0 },
};

/**
 * Where bumpers go: past every end of a run whose next tile is open floor (`isOpen`, given
 * that tile's middle) with no rail on it. A run ending against a wall needs none.
 */
export function bumperSpots(
  tiles: readonly RailTile[],
  tile: number,
  isOpen: (p: Point) => boolean,
): BumperSpot[] {
  const out: BumperSpot[] = [];
  const railed = new Set(tiles.map(key));
  for (const { x, y, piece } of tiles) {
    if (!piece.startsWith('end_')) continue;
    const way = piece.slice(4) as Side;
    const past = { x: x + STEP[way].x * tile, y: y + STEP[way].y * tile };
    if (!isOpen(past) || railed.has(key(past))) continue;
    const area = { x: past.x - tile / 2, y: past.y - tile / 2, width: tile, height: tile };
    out.push({ way, x, y, area });
  }
  return out;
}
