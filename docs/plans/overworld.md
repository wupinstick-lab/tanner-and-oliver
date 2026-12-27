# Plan: the world layout (overworld)

Agreed on 2026-12-10 (v2; replaces the 2026-12-08 layout). This fixes where every outdoor area
sits, which edges join, the name of every door and spawn between areas, and the gate on each
crossing. Each area built later only needs the doors and spawns listed here. Picture:
`overworld-v2.png` next to this file (a schematic made from the Super Retro World overworld
pack: white circles are open crossings, red circles A to D are gated ones, green squares are
doors into buildings and dungeons, a solid outline is a map that exists, a dashed one a map
to build). It draws `north-edge-farm` as optional; it is decided now, so build it. The
proposal and its decisions are in `overworld-v2.md`.

The world is **separate area maps joined by edge doors** (as the game works today), not one
big scrolling map. Each map is a whole number of screens (1 screen = 20x11 tiles, 16x16 px
tiles), and every map sits on whole-screen positions.

## What changed from the 2026-12-08 plan

1. `treehouse-yard` becomes **1x2 screens** (20x22 tiles), standing upright west of the
   village. The existing map is 2x1 (40x11) and must be rebuilt.
2. Three new areas: `farm-fields` (where the runaway-chicken chase of Quest 1 moves to),
   and the optional `pebble-cove` and `morty-lookout`.
3. `whispering-woods` moves to the far left of the top row (x 52 → 0); it stays 2x2.
4. `lighthouse-hill` moves from x 92 to x 60 and now sits over the village's whole right
   screen.
5. Pinebrook Village gets a second north door, `north-edge-farm`, straight to the farm fields.
6. Grandpa's old rowboat lies in Pebble Cove (the prologue storm cutscene's jetty boat moves
   there).
7. Unchanged: the order of play, every gate, every flag, every door name inside buildings and
   dungeons.

## Areas

Positions are in tiles from the world's top-left corner. The ocean runs along the top (no
map: it is the coast in the top row of the maps beside it). Matching edge doors line up in
world space, so walking out of one map puts the boys at the same spot in the next.

| Map | Size (screens) | World tile x, y | Exists? | Notes |
|-----|----------------|-----------------|---------|-------|
| `foggy-peak` | 2x1 | 140, 11 | yes | **Dark** (`dark: true`). Gloom fog. Cloud Tower door at the top. |
| `whispering-woods` | 2x2 | 0, 11 | yes | Hero's Shrine and Thornroot Hollow doors. Needs a new `east-edge` door; its `south-edge` must sit in its right half. |
| `farm-fields` | 1x2 | 40, 11 | yes | The farmer's land; its road runs east onto Lighthouse Hill's farm corner. The farmer's land and the runaway-chicken chase (Quest 1, Oliver's dash). A few slimes. |
| `lighthouse-hill` | 2x2 | 60, 11 | yes | Pip's lighthouse on the north coast, above the village. |
| `pebble-cove` | 1x2 | 100, 11 | yes | Optional. Grandpa's old rowboat (TRILOGY seed). Open beach down to Firefly Meadow. |
| `morty-lookout` | 1x2 | 120, 11 | yes | Optional dead end. Morty's old spying post. |
| `foggy-pass` | 2x1 | 140, 22 | yes | Rocky trail, bomb boulders. Was 2x2; on 2026-12-15 it became 2x1 and Foggy Peak moved down a screen with it. The names Foggy Pass and Foggy Peak were switched on 2026-12-16 (the peak is now the top map, with the tower); the picture and `overworld-v2.md` still have the old names. |
| `treehouse-yard` | 1x2 | 0, 33 | yes, rebuild | Prologue tutorial; ladder up to the treehouse. Was 2x1. |
| `pinebrook-village` | 3x2 | 20, 33 | yes | The hub. |
| `firefly-meadow` | 2x2 | 80, 33 | yes | Quest 2 fireflies. |
| `glimmer-lake` | 2x2 | 120, 33 | yes | The lake. |
| `mines-trail` | 2x2 | 160, 33 | yes | **Dark** (`dark: true`). Gloomstone Mines entrance. |

The whole world is 200x55 tiles (10x5 screens, about 3200x880 px). Its top row of screens
(y 0-11) is open sea with no map.

Maps that touch along an edge (world x ranges): woods over yard (0-20) and village (20-40);
farm over village (40-60); lighthouse hill over village (60-80) and meadow (80-100); cove over
meadow (100-120); lookout over lake (120-140); pass over lake (140-160) and mines trail
(160-180); peak exactly over pass (140-180). Side by side: woods | farm | hill | cove | lookout
| peak and pass (one above the other) along the top row; yard | village | meadow | lake | mines trail along the bottom row.

## Crossings between areas

Both sides of a crossing are `door` strips along the map edge with a `spawn` of the same name
just inside, named for the edge they sit on (`north-edge`, `south-edge`, `east-edge`,
`west-edge`). A map with two crossings on one edge adds a word (`north-edge-farm`). Existing
names stay as they are.

| From map / door | To map / spawn | World span of the crossing | Gate on the way | Opens with |
|-----------------|----------------|----------------------------|-----------------|------------|
| `treehouse-yard` / `east-edge` | `pinebrook-village` / `west-edge` | x 20, y 33-55 | — | (exists; yard rebuilt) |
| `pinebrook-village` / `north-edge` | `whispering-woods` / `south-edge` | y 33, x 20-40 | — | (exists; must move) |
| `pinebrook-village` / `north-edge-farm` | `farm-fields` / `south-edge` | y 33, x 40-60 | — | — |
| `whispering-woods` / `east-edge` | `farm-fields` / `west-edge` | x 40, y 11-33 | — | — |
| `farm-fields` / `east-edge` | `lighthouse-hill` / `west-edge` | x 60, y 11-33 (road at rows 16-17) | — | — (the hill's farm corner is walled off from the lighthouse by cliffs and fence) |
| `pinebrook-village` / `east-edge` | `firefly-meadow` / `west-edge` | x 80, y 33-55 | **A:** Gloom fog wall on the village side | `d1_cleared` |
| `firefly-meadow` / `north-edge` | `lighthouse-hill` / `south-edge` | y 33, x 80-100 | — | — |
| `firefly-meadow` / `east-edge` | `glimmer-lake` / `west-edge` | x 120, y 33-55 | — | — |
| `glimmer-lake` / `east-edge` | `mines-trail` / `west-edge` | x 160, y 33-55 | **B:** `mines-trail` is dark | `has_lantern` |
| `mines-trail` / `north-edge` | `foggy-pass` / `south-edge` | y 33, x 160-180 | **C:** bomb boulders and a Gloom fog wall | `has_bombs` and `d2_cleared` |
| `foggy-pass` / `north-edge` | `foggy-peak` / `south-edge` | y 22, x 140-180 | **D:** `foggy-peak` is dark | `has_lantern` |
| `lighthouse-hill` / `east-edge` | `pebble-cove` / `west-edge` | x 100, y 11-33 | — | — |
| `firefly-meadow` / `north-edge-cove` | `pebble-cove` / `south-edge` | y 33, x 100-118 (the whole beach; `keeps_place` doors) | — | — |
| `pebble-cove` / `east-edge` | `morty-lookout` / `west-edge` | x 120, y 11-33 | — | — |

The door itself only needs to cover the path where it crosses; the span is the stretch of
edge the two maps share, and the door must lie inside it on both sides. Every crossing also
has its way back (the same pair the other way round), as `tests/maps.test.ts` requires.

**No door on these touching edges** (cliffs or coast), so no gate can be skipped: woods /
yard; lighthouse hill / village (the hill's cliff face, as
before); cove / lake; lookout / lake and meadow; lookout / foggy peak and foggy pass; pass / lake; mines trail /
anything but the lake and the pass. `morty-lookout` is a dead end: the only
way out is back the way the boys came. The farm road (`farm-fields` / `east-edge`) only reaches
the hill's farm corner, which cliffs and fence wall off from the rest of the hill.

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
| `whispering-woods` | `hollow-door` | `thornroot-gate` / `entrance` (D1) | (exists) Vine wall: sword |
| `lighthouse-hill` | `lighthouse-door` | `lighthouse` / `entrance` | — |
| `pebble-cove` | `sea-cave-door` | `sea-cave` / `entrance` | optional, later: cracked wall, bombs |
| `mines-trail` | `mines-door` | `gloomstone-gate` / `entrance` (D2) | (the trail is dark: lantern) |
| `foggy-peak` | `tower-door` | `tower-gate` / `entrance` (D3) | (route: bombs, `d2_cleared`, lantern) |

Dungeon exits: after each boss a way out leads back to the same outdoor spawn
(`hollow-door`, `mines-door`, `tower-door`).

## Gating check (docs/STORY.md)

- **Order:** farm fields (chicken, Shrine Key) → woods and shrine → Dungeon 1 → the fog east
  of the village lifts (A) → Firefly Meadow and Lighthouse Hill (Pip, Lantern) → Glimmer Lake
  → dark mines trail (B) → Dungeon 2 (Bombs) → Foggy Pass (C) → dark Foggy Peak (D) → Cloud
  Tower (Dungeon 3).
- **The farm fields need nothing:** both ways in (village `north-edge-farm`, woods
  `east-edge`) are open from the start, so Quest 1 can always be finished.
- **No dungeon without the Sword and Shield:** Thornroot's vine wall needs the sword, and the
  shield comes with it from the shrine pedestal. The other dungeons lie beyond `d1_cleared`.
- **Lighthouse Hill, the cove and the lookout** can only be reached through Firefly Meadow, so
  they all need `d1_cleared`. The farm road reaches only the hill's walled-off farm corner
  (barn and crops), not Pip, the lighthouse or the way down to the meadow.
- **No dark area without the Lantern:** `mines-trail` and `foggy-peak` are dark maps, so the
  game's dark-room rule turns the boys back without it.
- **Dungeon 2 needs `d1_cleared` and `has_lantern`:** the village fog and the dark trail.
- **Dungeon 3 needs `d2_cleared`, `has_bombs` and `has_lantern`:** the bombs are found inside
  Dungeon 2 before its boss, so the boulders alone are not enough; the fog wall on Foggy
  Pass lifts only with `d2_cleared`. Then the dark peak needs the lantern.
- **Optional areas** (cove, lookout) are solvable with the sword, shield and boomerang only,
  except one bomb secret in the cove (a reason to come back after Dungeon 2).

## What this changes in the existing maps (later, targeted edits)

- `treehouse-yard`: done. Rebuilt from 40x11 to 20x22 tiles, keeping the tutorial order
  (boulder, then creek gap, then exit). The treehouse is bottom left and the path climbs
  north; its `east-edge` door meets the village's `west-edge`. Coastal redraw (2026-12-15): the
  yard keeps Tanner's boulder; the creek, its broken bridge and the `prologue_done` trigger are
  now at the west end of the village.
- Coastal redraw: the yard, village, woods and farm fields were repainted as one coast (brown
  earth cliffs, beaches, sea). Doors keep their names and targets. The Thornroot Hollow door is
  now an overgrown stone entrance in the woods (`tiles-buildings`; door and steps at cols 36-37).
- `pinebrook-village`:
  - done: its `north-edge` door is at map x 4-7 (a short path north, west of Grandpa's
    cabin), meeting the woods' right half;
  - done: the `north-edge-farm` door and spawn are on the old north road (map x 30-33),
    and its sign now points to the farm;
  - done: the `east-edge` door and spawn at the east end of the main road, and the fog wall
    `gate` with flag `d1_cleared` (the "Lighthouse Hill" sign changes its words once it's gone);
  - done (Dungeon 2 build step 7): `glimmer-lake` and `mines-trail` are in the game and the
    meadow's east-edge fog is gone. `lighthouse-door` can only be looked at;
  - done (step 19b, build step 1): `pebble-cove` and `morty-lookout` are in the game, and the
    fog on the hill's east bridge is gone;
  - done (step 18): `foggy-pass` and `foggy-peak` are in the game. The trail's north fog lifts
    with `d2_cleared`, and its `north-edge` door leads to the pass. Until `tower-gate` is in
    (step 19), the peak's `tower-door` can only be looked at (its spawn is there);
  - done: the chicken chase moved out to `farm-fields` (the `chicken` area, and the farm
    gate trigger and hints as one trigger over the meadow, same flag). The farmer stays by
    her empty pen and sends the boys up the north road.
- `whispering-woods`: done: its `south-edge` door is at map x 24-27 (the trail jogs east to
  a new gap in the tree line). Done too: an `east-edge` door and spawn to the farm
  fields at rows 8-10, the main path running on through the tree border.
- `prologue-storm` (cutscene map): the rowboat and its jetty move out of the cove below the
  lighthouse; the boat now lies in Pebble Cove.
- Nothing is renamed, so saves stay as they are (`src/data/maps.ts` gained `farm-fields`).
- These positions and crossings are data in `src/data/world.ts`; `tests/world.test.ts`
  checks the layout and the doors of every map that exists. Change both together.

## Still to make

- Done: the `fog` look for gates (Gloom fog wall), made of the cutscene's `gloom-fog.png`.
- Done: bomb boulders (`boulder` objects, on the mines trail).
- Tiles for the new areas: the Exterior, Nature Dungeon and other Super Retro World packs
  (palette-snapped by `build.py`, as for Pinebrook and the yard); options to be shown before
  use.
- **World map screen (later):** the Super Retro World overworld pack
  (`docs/catalog/overworld.md`) is world-map scale (a whole house or forest in one tile), too
  small for the play areas. Decided: use it later for an in-game world map screen that shows
  this layout and where the boys are.
