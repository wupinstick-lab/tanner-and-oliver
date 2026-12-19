import type { Facing } from '../components/movement';
import type { Point } from './dash';

/**
 * Rails, points and where a cart goes (docs/plans/dungeon-2.md 2.4). A rail is a named
 * path of straight, axis-aligned runs through tile middles. A cart stands on a rail node
 * (a tile middle) and moves a whole tile at a time, so it always stops squarely on a tile.
 */
export interface Rail {
  name: string;
  path: Point[];
}

/**
 * Where rails branch. `rails` lists the trunk first, then the branches; `set` is the branch
 * the points start on. A cart coming in on the trunk goes on along the set branch; coming
 * back along the set branch it goes on along the trunk; on any other branch the points are
 * against it and it stops at the junction.
 */
export interface RailPoints {
  name: string;
  x: number;
  y: number;
  rails: string[];
  set: string;
}

export interface Network {
  rails: readonly Rail[];
  points: readonly RailPoints[];
}

/** Which branch each set of points is on now (by name); missing = its starting `set`. */
export type PointsSettings = ReadonlyMap<string, string>;

/** A place on the network: a rail and how far along its path (px). */
export interface RailPos {
  rail: string;
  s: number;
}

/** One tile's move: where the cart gets to, and which way it is then going along that rail. */
export interface Move {
  pos: RailPos;
  dir: 1 | -1;
}

/** The path's straight runs, each from one corner to the next. */
function runs(path: readonly Point[]): [Point, Point][] {
  const out: [Point, Point][] = [];
  let prev: Point | undefined;
  for (const p of path) {
    if (prev) out.push([prev, p]);
    prev = p;
  }
  return out;
}

const runLength = ([a, b]: [Point, Point]) => Math.abs(b.x - a.x) + Math.abs(b.y - a.y);

export function pathLength(path: readonly Point[]): number {
  return runs(path).reduce((sum, run) => sum + runLength(run), 0);
}

/** The path's first and last points. */
function endsOf(path: readonly Point[]): [Point, Point] {
  const first = path[0];
  const last = path[path.length - 1];
  if (!first || !last) throw new Error('a rail with no points');
  return [first, last];
}

/** The point `s` px along the path (clamped to its ends). */
export function pointAt(path: readonly Point[], s: number): Point {
  let left = Math.max(0, s);
  for (const run of runs(path)) {
    const [a, b] = run;
    const length = runLength(run);
    if (left <= length) {
      const t = length === 0 ? 0 : left / length;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    left -= length;
  }
  return { ...endsOf(path)[1] };
}

/** The way from one point to the next one a tile away (they share an axis). */
export function facingFrom(from: Point, to: Point): Facing {
  if (to.x > from.x) return 'right';
  if (to.x < from.x) return 'left';
  return to.y > from.y ? 'down' : 'up';
}

export function railNamed(net: Network, name: string): Rail {
  const rail = net.rails.find((r) => r.name === name);
  if (!rail) throw new Error(`no rail named "${name}"`);
  return rail;
}

export function positionOf(net: Network, pos: RailPos): Point {
  return pointAt(railNamed(net, pos.rail).path, pos.s);
}

/** Where the cart standing at `at` (a rail node) is on the network. */
export function locate(net: Network, at: Point, tile: number): RailPos | undefined {
  for (const rail of net.rails) {
    const length = pathLength(rail.path);
    for (let s = 0; s <= length; s += tile) {
      const p = pointAt(rail.path, s);
      if (p.x === at.x && p.y === at.y) return { rail: rail.name, s };
    }
  }
  return undefined;
}

/** The points standing at this spot, if any. */
export function pointsAt(net: Network, at: Point): RailPoints | undefined {
  return net.points.find((p) => p.x === at.x && p.y === at.y);
}

/** The branch these points are set to now. */
export function setBranch(points: RailPoints, settings: PointsSettings): string {
  return settings.get(points.name) ?? points.set;
}

/** A lever throws the points over to their next branch (round to the first after the last). */
export function flipped(points: RailPoints, settings: PointsSettings): string {
  const branches = points.rails.slice(1);
  const at = branches.indexOf(setBranch(points, settings));
  return branches[(at + 1) % branches.length] ?? points.set;
}

/**
 * A cart that keeps going `dir` from `pos`: one tile on along its rail, or across a rail
 * end onto the rail joined there. Undefined at a buffer (the rail just ends) or where the
 * points are against it.
 */
export function rollOn(
  net: Network,
  settings: PointsSettings,
  pos: RailPos,
  dir: 1 | -1,
  tile: number,
): Move | undefined {
  const rail = railNamed(net, pos.rail);
  const s = pos.s + dir * tile;
  if (s >= 0 && s <= pathLength(rail.path)) return { pos: { rail: rail.name, s }, dir };
  const here = pointAt(rail.path, pos.s);
  const next = crossing(net, settings, here, rail.name);
  return next === undefined ? undefined : enter(net, next, here, tile);
}

/**
 * Tanner pushes the cart standing at `pos` toward `facing`: its first tile's move, or
 * undefined if no rail leads that way. At the points the cart may set off along the trunk
 * or the set branch, whichever rail it came in on.
 */
export function pushMove(
  net: Network,
  settings: PointsSettings,
  pos: RailPos,
  facing: Facing,
  tile: number,
): Move | undefined {
  const here = positionOf(net, pos);
  const options: Move[] = [];
  for (const dir of [1, -1] as const) {
    const move = rollOn(net, settings, pos, dir, tile);
    if (move) options.push(move);
  }
  const points = pointsAt(net, here);
  if (points) {
    for (const name of [trunkOf(points), setBranch(points, settings)]) {
      if (name !== pos.rail) options.push(enter(net, name, here, tile));
    }
  }
  return options.find((move) => facingFrom(here, positionOf(net, move.pos)) === facing);
}

/** The rail a cart arriving at a rail end on `from` goes on along, if any. */
function crossing(
  net: Network,
  settings: PointsSettings,
  at: Point,
  from: string,
): string | undefined {
  const points = pointsAt(net, at);
  if (points) {
    const trunk = trunkOf(points);
    const set = setBranch(points, settings);
    if (from === trunk) return set;
    if (from === set) return trunk;
    return undefined;
  }
  const others = net.rails.filter((r) => r.name !== from && endAt(r, at) !== undefined);
  return others.length === 1 ? others[0]?.name : undefined;
}

/** The trunk is listed first (`railProblem` checks there is one). */
function trunkOf(points: RailPoints): string {
  return points.rails[0] ?? '';
}

/** One tile onto `name` from its end at `at`. */
function enter(net: Network, name: string, at: Point, tile: number): Move {
  const rail = railNamed(net, name);
  const start = endAt(rail, at) ?? 0;
  const dir = start === 0 ? 1 : -1;
  return { pos: { rail: name, s: start + dir * tile }, dir };
}

/** 0 or the rail's length if one of its ends is at `at`. */
function endAt(rail: Rail, at: Point): number | undefined {
  const [first, last] = endsOf(rail.path);
  if (first.x === at.x && first.y === at.y) return 0;
  if (last.x === at.x && last.y === at.y) return pathLength(rail.path);
  return undefined;
}

/**
 * What's wrong with a room's rails, points, carts and levers, or undefined if nothing. Rails
 * run straight across or down through tile middles; points stand where their rails end;
 * carts stand on rail nodes; levers name existing points.
 */
export function railProblem(
  net: Network,
  carts: readonly Point[],
  levers: readonly { points: string }[],
  tile: number,
): string | undefined {
  const names = new Set<string>();
  const middle = (n: number) => ((n % tile) + tile) % tile === tile / 2;
  for (const { name, path } of net.rails) {
    if (!name) return 'a rail needs a name';
    if (names.has(name)) return `two rails are named "${name}"`;
    names.add(name);
    if (path.length < 2) return `rail "${name}" needs at least two points`;
    if (path.some((p) => !middle(p.x) || !middle(p.y)))
      return `rail "${name}" must run through tile middles`;
    if (runs(path).some(([a, b]) => a.x !== b.x && a.y !== b.y))
      return `rail "${name}" must run straight`;
  }
  for (const points of net.points) {
    const [trunk, ...branches] = points.rails;
    if (!trunk || branches.length === 0)
      return `points "${points.name}" need a trunk and at least one branch`;
    if (!branches.includes(points.set)) return `points "${points.name}" set a rail they don't join`;
    for (const name of points.rails) {
      const rail = net.rails.find((r) => r.name === name);
      if (!rail) return `points "${points.name}" join an unknown rail "${name}"`;
      if (endAt(rail, points) === undefined)
        return `rail "${name}" must end at points "${points.name}"`;
    }
  }
  for (const cart of carts) {
    if (!locate(net, cart, tile)) return 'a cart must stand on a rail, in the middle of a tile';
  }
  for (const lever of levers) {
    if (!net.points.some((p) => p.name === lever.points))
      return `a lever flips unknown points "${lever.points}"`;
  }
  return undefined;
}
