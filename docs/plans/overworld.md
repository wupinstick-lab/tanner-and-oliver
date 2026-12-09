# Plan: the world layout (overworld)

Agreed on 2026-12-08. This fixes where every outdoor area sits, which edges join, the name of
every door and spawn between areas, and the gate on each crossing. Each area built later only
needs the doors and spawns listed here. Picture: `overworld-plan.png` next to this file.

The world is **separate area maps joined by edge doors** (as the game works today), not one
big scrolling map. The user's sketch `overworld.tmj` (repo root, placeholder tiles) is the
source of the layout; this plan keeps its order and puts in the real map sizes.

## Areas

Positions are in tiles from the world's top-left corner (the ocean row is above them all).
Each map is a whole number of screens (CLAUDE.md map sizes). Matching edge doors line up in
world space, so walking out of one map puts the boys at the same spot in the next.

| Map | Size (screens) | World tile x, y | Exists? | Notes |
|-----|----------------|-----------------|---------|-------|
| `foggy-pass` | 2x1 | 180, 0 | new | **Dark** (`dark: true`). Gloom fog. Cloud Tower door at the top. |
| `whispering-woods` | 2x2 | 52, 11 | yes | Hero's Shrine inside; Thornroot Hollow door at the top right. |
| `lighthouse-hill` | 2x2 | 92, 11 | new | On the coast: Pip's lighthouse and the crashed boat. Right against the woods, so it stands over the village's north-east corner (STORY.md: "on a hill above the village"). |
| `foggy-peak` | 2x2 | 180, 11 | new | Rocky trail, bomb boulders. |
| `treehouse-yard` | 2x1 | 0, 33 | yes | Prologue tutorial; ladder up to the treehouse. |
| `pinebrook-village` | 3x2 | 40, 33 | yes | The hub. |
| `firefly-meadow` | 2x2 | 100, 33 | new | Quest 2 fireflies. |
| `glimmer-lake` | 2x2 | 140, 33 | new | The lake and its long bridge east. |
| `mines-trail` | 2x2 | 180, 33 | new | **Dark** (`dark: true`). Gloomstone Mines entrance. |

The ocean runs along the top of the world (no map: it is the coast in the top row of
`lighthouse-hill` and the maps beside it).

`lighthouse-hill` was moved from x 100 to 92 on 2026-12-08 (no map existed yet), so the
lighthouse is right above the village. Its south edge borders both the village (x 92-99)
and Firefly Meadow (x 100-131). The village side is the hill's cliff face, with no crossing:
the only way up is still from the meadow, behind the `d1_cleared` fog. The prologue storm
cutscene shows this corner of the world: the village's north-east houses, the cliff and
the lighthouse on the coast.

## Crossings between areas

Both sides of a crossing are `door` strips along the map edge with a `spawn` of the same name
just inside, named for the edge they sit on (`north-edge`, `south-edge`, `east-edge`,
`west-edge`). If a map ever needs two crossings on one edge, add a word: `east-edge-north`.

| From map / door | To map / spawn | Gate on the way | Opens with |
|-----------------|----------------|-----------------|------------|
| `treehouse-yard` / `east-edge` | `pinebrook-village` / `west-edge` | — | (exists) |
| `pinebrook-village` / `north-edge` | `whispering-woods` / `south-edge` | — | (exists) |
| `pinebrook-village` / `east-edge` | `firefly-meadow` / `west-edge` | Gloom fog wall on the village side | `d1_cleared` |
| `firefly-meadow` / `north-edge` | `lighthouse-hill` / `south-edge` | — | — |
| `firefly-meadow` / `east-edge` | `glimmer-lake` / `west-edge` | — | — |
| `glimmer-lake` / `east-edge` | `mines-trail` / `west-edge` | `mines-trail` is dark | `has_lantern` |
| `mines-trail` / `north-edge` | `foggy-peak` / `south-edge` | Bomb boulders, and a Gloom fog wall | `has_bombs` and `d2_cleared` |
| `foggy-peak` / `north-edge` | `foggy-pass` / `south-edge` | `foggy-pass` is dark | `has_lantern` |

Every crossing also has its way back (the same pair the other way round), as
`tests/maps.test.ts` requires.

## Doors into buildings and dungeons

In the outdoor map, the door and the spawn the boys come back to share one name,
`<place>-door` (as `grandpa-door` and `shrine-door` already do). Inside, the first room's door
out and its arrival spawn are both `entrance`. Dungeons start in a room called
`<dungeon>-gate`.

| Outdoor map | Door and spawn | Leads to (map / spawn) | Needs |
|-------------|----------------|------------------------|-------|
| `treehouse-yard` | `ladder` (spawn `treehouse-ladder`) | `treehouse` / `ladder` | (exists; the one old exception) |
| `pinebrook-village` | `grandpa-door` | `grandpa-house` / `entrance` | (exists) |
| `pinebrook-village` | `bakery-door` | `bakery` / `entrance` | later; inspect-only today |
| `pinebrook-village` | `shop-door` | `shop` / `entrance` | later; inspect-only today |
| `whispering-woods` | `shrine-door` | `heros-shrine` / `entrance` | (exists) Shrine Key |
| `whispering-woods` | `hollow-door` | `thornroot-gate` / `entrance` (D1) | Vine wall: sword |
| `lighthouse-hill` | `lighthouse-door` | `lighthouse` / `entrance` | — |
| `mines-trail` | `mines-door` | `gloomstone-gate` / `entrance` (D2) | (the trail is dark: lantern) |
| `foggy-pass` | `tower-door` | `tower-gate` / `entrance` (D3) | (route: bombs, `d2_cleared`, lantern) |

Dungeon exits: after each boss a way out leads back to the same outdoor spawn
(`hollow-door`, `mines-door`, `tower-door`).

## Gating check (docs/STORY.md)

- **Order:** woods and shrine → Dungeon 1 → the fog east of the village lifts → Firefly
  Meadow and the lighthouse (Lantern) → Glimmer Lake → dark mines trail → Dungeon 2 (Bombs)
  → Foggy Peak → dark Foggy Pass → Cloud Tower (Dungeon 3).
- **No dungeon without the Sword and Shield:** Thornroot's vine wall needs the sword, and the
  shield comes with it from the shrine pedestal. The other dungeons lie beyond `d1_cleared`.
- **No dark area without the Lantern:** `mines-trail` and `foggy-pass` are dark maps, so the
  game's dark-room rule turns the boys back without it.
- **Dungeon 2 needs `d1_cleared` and `has_lantern`:** the village fog and the dark trail.
- **Dungeon 3 needs `d2_cleared`, `has_bombs` and `has_lantern`:** the bombs are found inside
  Dungeon 2 before its boss, so the boulders alone are not enough; the fog wall on Foggy
  Peak lifts only with `d2_cleared`. Then the dark pass needs the lantern.

## What this changes in the existing maps (later, targeted edits)

- `pinebrook-village`: a new `east-edge` door and spawn at the east end of the main road
  (the "Lighthouse Hill" sign is already there and says the path is closed by fog), and the
  fog wall `gate` with flag `d1_cleared`.
- `whispering-woods`: the `hollow-door` door, spawn and vine wall (already in the Dungeon 1
  plan, which now uses these names).
- Nothing is renamed, so saves and `src/data/maps.ts` stay as they are.

## Still to make

- A `fog` look for gates (Gloom fog wall); no art yet (`gloom-fog.png` exists for the
  cutscene and could be the start).
- Bomb boulders: the bombs mechanic does not exist yet (Dungeon 2).
- Tiles for the new areas: the Exterior, Nature Dungeon and other Super Retro World packs
  (palette-snapped by `build.py`, as for Pinebrook and the yard); options to be shown before
  use.
- **World map screen (later):** the Super Retro World overworld pack
  (`docs/catalog/overworld.md`) is world-map scale (a whole house or forest in one tile), too
  small for the play areas. Decided: use it later for an in-game world map screen that shows
  this layout and where the boys are.
