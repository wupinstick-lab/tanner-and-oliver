import { describe, expect, it } from 'vitest';
import { RAIL_PIECES } from '../src/data/carts';
import { bumperSpots, pieceFor, railTiles, runsAcross, type Side } from '../src/systems/railTiles';
import type { Network } from '../src/systems/rails';

const T = 16;
const at = (c: number, r: number) => ({ x: c * T + 8, y: r * T + 8 });
const sides = (...list: Side[]): Set<Side> => new Set(list);

describe('rail pieces', () => {
  it('picks straights, corners and the ends of a run by the sides the rails leave by', () => {
    expect(pieceFor(sides('e', 'w'))).toBe('h');
    expect(pieceFor(sides('n', 's'))).toBe('v');
    expect(pieceFor(sides('s', 'w'))).toBe('w_s');
    expect(pieceFor(sides('n', 'e'))).toBe('e_n');
    // A run leaving east starts at its west end.
    expect(pieceFor(sides('e'))).toBe('end_w');
    expect(pieceFor(sides('n'))).toBe('end_s');
  });

  it('curves a junction towards its trunk, or both ways when the trunk is the odd side', () => {
    // Trunk from the north, going on south, a branch off east: a straight with a curve n-e.
    expect(pieceFor(sides('n', 's', 'e'), 'n')).toBe('v_e_n');
    // Trunk from the east, branches north and south: two curves out of the east side.
    expect(pieceFor(sides('n', 's', 'e'), 'e')).toBe('y_e');
    expect(pieceFor(sides('e', 'w', 's'))).toBe('y_s');
    expect(pieceFor(sides('n', 'e', 's', 'w'))).toBe('cross');
  });

  it('has a picture for every piece', () => {
    for (const texture of Object.values(RAIL_PIECES)) expect(texture).toMatch(/^rail-[a-z-]+$/);
  });

  it('lays a loop with a branch: corners, straights, the junction and the far end', () => {
    // A trunk down column 2 from row 1 to row 3, then two branches from the junction at
    // (2, 3): one on south to row 5, one east and round a corner north to (5, 1).
    const net: Network = {
      rails: [
        { name: 'trunk', path: [at(2, 1), at(2, 3)] },
        { name: 'south', path: [at(2, 3), at(2, 5)] },
        { name: 'east', path: [at(2, 3), at(5, 3), at(5, 1)] },
      ],
      points: [{ name: 'p', ...at(2, 3), rails: ['trunk', 'south', 'east'], set: 'south' }],
    };
    const byTile = new Map(
      railTiles(net, T).map((t) => [`${(t.x - 8) / T},${(t.y - 8) / T}`, t.piece]),
    );
    expect(Object.fromEntries(byTile)).toEqual({
      '2,1': 'end_n',
      '2,2': 'v',
      '2,3': 'v_e_n',
      '2,4': 'v',
      '2,5': 'end_s',
      '3,3': 'h',
      '4,3': 'h',
      '5,3': 'w_n',
      '5,2': 'v',
      '5,1': 'end_n',
    });
  });

  it("shows a cart's side on rails running across and on corners, its end on north-south ones", () => {
    expect(runsAcross('h')).toBe(true);
    expect(runsAcross('w_s')).toBe(true);
    expect(runsAcross('v')).toBe(false);
    expect(runsAcross('end_n')).toBe(false);
  });
});

describe('rail bumpers', () => {
  const run = (from: [number, number], to: [number, number]): Network => ({
    rails: [{ name: 'a', path: [at(...from), at(...to)] }],
    points: [],
  });
  const open = () => true;

  it('stands one past each end of a run, on the tile beyond, facing back along it', () => {
    const spots = bumperSpots(railTiles(run([2, 3], [6, 3]), T), T, open);
    expect(spots.map((s) => [s.way, s.area.x / T, s.area.y / T]).sort()).toEqual([
      ['e', 7, 3],
      ['w', 1, 3],
    ]);
    const down = bumperSpots(railTiles(run([4, 2], [4, 5]), T), T, open);
    expect(down.map((s) => [s.way, s.area.y / T]).sort()).toEqual([
      ['n', 1],
      ['s', 6],
    ]);
  });

  it('leaves out an end that runs into a wall or onto another rail', () => {
    const wallEast = (p: { x: number; y: number }) => p.x < 7 * T;
    const spots = bumperSpots(railTiles(run([2, 3], [6, 3]), T), T, wallEast);
    expect(spots.map((s) => s.way)).toEqual(['w']);
    const twoRuns: Network = {
      rails: [
        { name: 'a', path: [at(2, 3), at(4, 3)] },
        { name: 'b', path: [at(5, 3), at(7, 3)] },
      ],
      points: [],
    };
    const ways = bumperSpots(railTiles(twoRuns, T), T, open).map((s) => s.way);
    expect(ways.sort()).toEqual(['e', 'w']);
  });
});
