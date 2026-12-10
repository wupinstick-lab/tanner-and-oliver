# Plan v2: the world layout (proposed 2026-12-10)

**Applied on 2026-12-10:** `docs/plans/overworld.md` now holds this layout and is the source
of truth. Decisions: the three names are kept, the yard is rebuilt as 1x2, the village gets
`north-edge-farm`, the chicken chase moves to the farm fields, and the rowboat moves to
Pebble Cove. This file is kept as the record of the proposal.

Proposed replacement for `docs/plans/overworld.md` (repo, agreed 2026-12-08). Nothing here is
applied to the repo yet. Same rules as before: **separate area maps joined by edge doors**,
every map a whole number of screens (1 screen = 20x11 tiles, 16x16 px tiles), matching edge
doors line up in world space.

Picture: `docs/plans/overworld-v2.png` (schematic made from the Super Retro World overworld pack).

## What changed from the 2026-12-08 plan

1. `treehouse-yard` becomes **1x2 screens** (20x22 tiles), standing upright west of the village.
   The existing map is 2x1 (40x11) and must be rebuilt.
2. Three new optional areas: `farm-fields`, `pebble-cove`, `morty-lookout` (working names).
3. `whispering-woods` moves to the far left of the top row (it stays 2x2 and is not edited).
4. `lighthouse-hill` stays 2x2 and now sits over a full screen of the village's right side.
5. Everything is on whole-screen positions (no more fractional x like 52 or 92).
6. Unchanged: the order of play, every gate, every flag, every door name inside buildings and
   dungeons.

## Areas

Positions are in tiles from the world's top-left corner. The ocean runs along the top
(no map; it is the coast in the top row of the maps beside it).

| Map | Size (screens) | World tile x, y | Exists? | Notes |
|-----|----------------|-----------------|---------|-------|
| `foggy-pass` | 2x1 | 140, 0 | new | **Dark**. Cloud Tower door. |
| `whispering-woods` | 2x2 | 0, 11 | yes | Hero's Shrine door, Thornroot Hollow door. Not edited. |
| `farm-fields` | 1x2 | 40, 11 | new | Optional dead end. Farmer, runaway chicken chase (Quest 1). |
| `lighthouse-hill` | 2x2 | 60, 11 | new | Pip's lighthouse. On the north coast, above the village. |
| `pebble-cove` | 1x2 | 100, 11 | new | Optional dead end. Old rowboat (TRILOGY seed). |
| `morty-lookout` | 1x2 | 120, 11 | new | Optional dead end. Morty's spying post. |
| `foggy-peak` | 2x2 | 140, 11 | new | Rocky trail, bomb boulders. |
| `treehouse-yard` | 1x2 | 0, 33 | yes, rebuild | Prologue tutorial; ladder to the treehouse. Was 2x1. |
| `pinebrook-village` | 3x2 | 20, 33 | yes | The hub. |
| `firefly-meadow` | 2x2 | 80, 33 | new | Quest 2 fireflies. |
| `glimmer-lake` | 2x2 | 120, 33 | new | The lake. |
| `mines-trail` | 2x2 | 160, 33 | new | **Dark**. Gloomstone Mines entrance. |

The whole world is 200x55 tiles (10x5 screens, about 3200x880 px). Pieces that overlap:
woods over yard (x 0-20) and village (x 20-40); farm over village (x 40-60); lighthouse hill
over village (x 60-80) and meadow (x 80-100); cove over meadow (x 100-120); lookout over lake
(x 120-140); peak over lake (x 140-160) and mines trail (x 160-180); pass exactly over peak.

## Crossings between areas

Both sides of a crossing are `door` strips along the map edge with a `spawn` of the same name
just inside, named for the edge (`north-edge`, `south-edge`, `east-edge`, `west-edge`). A map
with two crossings on one edge adds a word (`north-edge-farm`). Existing names stay as they are.

| From map / door | To map / spawn | Gate | Opens with |
|-----------------|----------------|------|------------|
| `treehouse-yard` / `east-edge` | `pinebrook-village` / `west-edge` | none (exists; yard rebuilt) | |
| `pinebrook-village` / `north-edge` | `whispering-woods` / `south-edge` | none (exists; door must sit in world x 20-40) | |
| `whispering-woods` / `east-edge` | `farm-fields` / `west-edge` | none (new) | |
| `pinebrook-village` / `north-edge-farm` | `farm-fields` / `south-edge` | none. **Optional** | |
| `pinebrook-village` / `east-edge` | `firefly-meadow` / `west-edge` | **A:** Gloom fog wall | `d1_cleared` |
| `firefly-meadow` / `north-edge` | `lighthouse-hill` / `south-edge` | none (world x 80-100) | |
| `firefly-meadow` / `east-edge` | `glimmer-lake` / `west-edge` | none | |
| `glimmer-lake` / `east-edge` | `mines-trail` / `west-edge` | **B:** `mines-trail` is dark | `has_lantern` |
| `mines-trail` / `north-edge` | `foggy-peak` / `south-edge` | **C:** bomb boulders + fog wall (world x 160-180) | `has_bombs` and `d2_cleared` |
| `foggy-peak` / `north-edge` | `foggy-pass` / `south-edge` | **D:** `foggy-pass` is dark | `has_lantern` |
| `lighthouse-hill` / `east-edge` | `pebble-cove` / `west-edge` | none (new) | |
| `pebble-cove` / `east-edge` | `morty-lookout` / `west-edge` | none (new) | |

Every crossing also needs its way back (`tests/maps.test.ts` requires it).

**No door on these touching edges** (cliffs or coast), so no gate can be skipped:
farm fields / lighthouse hill; lighthouse hill / village (cliff, as before); cove and lookout /
lake; lookout / foggy peak; woods / yard; mines trail / village-side edges; peak / lake.
`farm-fields`, `pebble-cove` and `morty-lookout` are dead ends: the only way out is back.

## Doors into buildings and dungeons

Unchanged from the 2026-12-08 plan (`grandpa-door`, `bakery-door`, `shop-door`, `shrine-door`,
`hollow-door` to Thornroot Hollow, `lighthouse-door`, `mines-door`, `tower-door`), plus
optional later: `pebble-cove` / `sea-cave-door` to a tiny cave (bombs, heart piece).

## Gating check (docs/STORY.md)

- Order: woods and shrine, Dungeon 1, fog east of the village lifts (A), Firefly Meadow and
  Lighthouse Hill (Pip, Lantern), Glimmer Lake, dark mines trail (B), Dungeon 2 (Bombs),
  Foggy Peak (C), dark Foggy Pass (D), Cloud Tower.
- Lighthouse Hill, the cove and the lookout can only be reached through Firefly Meadow, so they
  all need `d1_cleared`.
- No dungeon without Sword and Shield; no dark area without the Lantern; Dungeon 2 needs
  `d1_cleared` and `has_lantern`; Dungeon 3 needs `d2_cleared`, `has_bombs`, `has_lantern`.
  None of this changes.
- New optional areas must be solvable with the sword, shield and boomerang, except one
  bomb secret in the cove.

## New area notes

### Farm fields (optional, safe-ish)
- The farmer's land. Good home for the runaway-chicken chase (Quest 1, Oliver's dash).
  Farmer NPC. Pinebrook Village stays the only safe zone, so a few slimes are fine here.
- Not in STORY.md yet: confirm before building.

### Pebble Cove (optional, calm)
- Old rowboat on a small dock that Grandpa won't talk about (TRILOGY.md seed). Inspect-only;
  carved initials hint at Grandpa and his pirate friend.
- Harmless crabs and a seagull (a wink at Game 2). They never attack.
- Message in a bottle: half-readable compass note, lore only.
- Tide-pool puzzle with sword, shield and boomerang only (Oliver dashes a rock path, Tanner
  pushes driftwood, boomerang hits a far switch to lower a rope bridge).
- Cracked wall hiding a small sea cave with a heart piece. Needs bombs, so it is a reason to
  return after Dungeon 2.
- Enemies: slimes and dusk bats (evening), same table as Lighthouse Hill.
- Pip's lighthouse beam sweeps the water at night (sets up the post-credits ship).

### Morty's lookout (optional, story flavour)
- Morty's old spying post: a shabby camp with a telescope aimed at Pinebrook and the festival
  grounds.
- A pile of unsent festival invitations in Morty's grumpy handwriting (pays off at the ending).
- One chair, one cup, a candle; Gloom fog seeping in at the edges (the Gloom feeds on
  loneliness, per TRILOGY.md).
- Small puzzle with sword, shield and boomerang only (Tanner pushes a block onto a switch,
  Oliver dashes a crumbling plank). Reward: a heart piece or coins.
- Enemies: dusk bats and slimes, a few gloom puffs near the telescope.
- Optional Game 2 seed: on a clear evening the telescope shows a faint pirate-ship shape far
  out at sea. No gameplay.

## Still to decide

- Names of the three new areas.
- Keep the 1x2 yard rebuild, or stay 2x1 (then the layout needs the earlier arrangement).
- Whether the optional village door to the farm fields is wanted.
- Whether the farm fields are where the chicken chase happens (STORY.md is silent).
- How `overworld-plan.png` was made (it needs redrawing for this layout; the new picture
  `overworld-v2.png` can replace it). Done: no script made it; it is deleted and
  `overworld-v2.png` replaces it.
