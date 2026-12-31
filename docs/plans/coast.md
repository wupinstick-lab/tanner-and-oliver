# Plan: the rest of ROADMAP step 19b, Pebble Cove and Morty's lookout

Crabs and a gull, the message in a bottle, a puzzle in each area, and the sea cave with its
heart piece. **Status: approved** on 2026-12-28, with every recommendation in §8. Both maps
are in (merged earlier); of the build order in §7, steps 1 (critters and the bottle),
2 (heart pieces), 3 (the tide-pool puzzle), 4 (the lookout) and 5 (the sea cave) are built.

Sources: `docs/STORY.md` (optional areas, gating rules, sequel seeds), `docs/TRILOGY.md`,
`docs/plans/overworld-v2.md` (the first ideas), `docs/plans/collectibles.md` (heart pieces),
both maps as merged, and the code as of `acfa242`.

---

## 1. How it plays

**Pebble Cove**, any time after Dungeon 1:

1. Red crabs scuttle sideways about the sand and a white gull sits on the dock. Both are
   harmless. The gull flaps off when the boys come close, and comes back later.
2. A bottle lies on the beach with half a message in it.
3. Past the end of the dock is a sandbar, and past that a second one with a chest on it. The
   **tide-pool puzzle** gets the boys there: Oliver dashes, Tanner shoves the driftwood, and the
   boomerang lowers a rope bridge.
4. On the west beach a rocky outcrop has a big crack in it. After Dungeon 2 a
   bomb opens it: a small **sea cave** with a piece of heart.

**Morty's lookout**, any time after Dungeon 1:

5. Through the telescope the boys spot something shiny on a rock just off the cliff.
6. Tanner pushes a boulder onto a plate, which drops the pegs in front of an old plank walk.
   The planks are rotten: walk on them and they fall. Oliver dashes over to a **piece of
   heart**.
7. After that the telescope only shows the sea, and the ship.

## 2. The tide-pool puzzle (cove)

North of the dock, all of it in what is now open sea:

```
      cols 8        12 13 14 15   17
row  2         o                         o  orb on a rock in the sea
row  5                         S  C  S   C  chest
row  6      R  R  D  R  R      S  S  S   D  driftwood      R  rock
row  7      S  S  S  S  S  =  =  S  S      S  sand   =  rope bridge
row  8      S  S  S  S  S
row  9      ~  ~  ~  ~                   ~  water Oliver dashes (2 tiles)
row 10      ~  ~  ~  ~
row 11      the end of the dock
```

(The orb and the driftwood are both in col 10.)

1. **Oliver** dashes the two tiles of water from the dock. Tanner turns up beside him, as after
   every dash.
2. **Tanner** clears the driftwood out of the only gap in the rocks: he pulls it back, then
   pushes it aside.
3. **Either boy** throws the boomerang north through the gap. It lights the orb for good, and
   the rope bridge drops.
4. The chest is on the second sandbar.

- The rocks stop a throw from anywhere else. From the dock the orb is out of range.
- Nobody can get stuck. The driftwood is loose, so it is back in place when the map reloads, and
  Oliver can always dash home.
- The painted sea rock at col 9, row 6 becomes one of the rocks round the gap.

## 3. The lookout puzzle

```
      cols 11 12 13 14
row  0      S  S  S  S      S  the rock, with the heart piece on it
row  1      S  S  S  S
row  2         =  =         =  the rock's lip, planks nailed on (they stay)
row  3         p  p         p  rotten planks, which fall
row  4         p  p
row  5         |  |         |  pegs, down once the plate is held
row  6      the cliff top                   plate at col 14
row  8               B      B  boulder, col 13
```

1. The boulder goes right once, then up twice: three pushes onto the plate. The pegs sink for
   good.
2. Oliver dashes the planks. It is no longer than the crumbling floor in the mines, so it asks
   for nothing new.
3. If the planks fall, the hole is two tiles, so he can dash back.

The boomerang can't fetch the heart piece (`wedged`): thrown from the pegs it reaches the rock,
which would skip the dash. The dusk bat moved from beside the boulder to the east side.

**Checked:** I ran both layouts against the maps' real collision. Neither reward can be reached
before its puzzle is solved, and both can be reached after. The dash lengths and the boomerang's
range come from the game's own numbers. The build adds these as map tests, including every way
the driftwood can be pushed.

## 4. The sea cave

- **Where:** neither cliff in the cove has a front the boys can stand below. So a slate
  rock with a grassy top (look B, `assets-source/maps/sea-cave-options.png`) stands on the **west
  beach**, cols 0-3, rows 9-12, with the mouth at cols 1-2. The small stones there made way, and
  one slime moved to the dock.
- **The way in:** a `cracked` wall over the mouth (flag `wall_pebble_cove_cave`). Behind it is the
  door `sea-cave-door`, the name in the world plan.
- **Inside:** `sea-cave`, one screen, lit, no enemies: a slate grotto with cyan crystals, two
  crabs, and a rock pool with flat stones out to the heart piece on a rock in the middle. It is a reward, not another test.
- Before Dungeon 2, looking at the crack gives a hint: "it needs a really big BOOM". Once the
  boys have bombs the line changes.

## 5. What the game needs

| Piece | Work |
|-------|------|
| Crabs and gull | **New, small.** A Tiled `critter` rectangle (the area it keeps to) with a `kind`. Crabs reuse the chicken's wander and flee rules, sideways only. The gull has a perch and flies off and back. They have no hitbox and nothing hurts them. |
| Bottle | An `inspect`, like the rowboat. No new code. |
| Dash over water | `gap` objects with `drawn` false. Works now. A missed dash puts Oliver back; I'll add a small splash. |
| Driftwood | A new `block` look. |
| Rope bridge | A new `gate` look: pegs already lie flat and can be walked on once open, so the bridge is "up" and "down" pictures. |
| Boomerang over the sea | `flyover` rectangles, as at Thornroot's pond. Works now. |
| Rotten planks | Crumbling floor with a new `look`, showing sea below instead of a dark pit. |
| Cave mouth | A new `cracked` look. |
| Heart pieces | **New.** See below. |

**Heart pieces** follow `collectibles.md`: a `heart-piece` pickup, each with a flag
`heart_piece_<map>_<name>`. The count is the number of flags set, so nothing extra is saved and
**the save version doesn't change**. Every fourth one calls `addHeartContainer`. The banner says
"Piece of Heart (1/4)", and the Pause screen shows a heart filled by quarters.

New flags: `heart_piece_sea_cave_pool`, `heart_piece_morty_lookout_rock`,
`puzzle_pebble_cove_bridge`, `puzzle_morty_lookout_plate`, `chest_pebble_cove_coins`,
`wall_pebble_cove_cave`.

## 6. Art

You see mock-ups before any of it goes in.

| Asset | Source |
|-------|--------|
| Crab | Exterior pack, `tileset_4` cell 44 (one picture). A second frame is painted by hand for the scuttle; its purple legs are snapped to our colours. |
| Gull | Ranch pack, `bird_01`: sitting, and four flying frames. White, so it already looks like a gull. |
| Cave mouth in grey rock | Our slate cliff (`tiles-outdoors`, Odyssey pack) for the rock, with the Dungeon pack's cave mouth (`tileset_1` cell 59) made two tiles wide. The crack is painted. |
| Cave inside | Walls from the same slate; the floor, shore and sea are the cove's own tiles; the mines' cyan crystals |
| Rope bridge | Hand-painted (look A, `assets-source/maps/cove-sandbars-options.png`); the packs only have rope fences and plank bridges |
| Rotten planks | Dungeon and Gigantic Tree packs (plank bridges) |
| Driftwood, bottle | Our stump, sun-bleached (look B); the bottle from the Exterior or Market pack |
| Heart piece | Ranch pack `icons/heart_04` (your pick), in our colours |
| Its quarters, on the Pause screen | Ninja Adventure's heart that fills by quarters (`Ui/Receptacle/Heart.png`), in our colours; no Super Retro pack has quarters |
| Sandbars | The cove's own beach tiles |

## 7. Build order

Each step is its own pull request, with lint and tests run and the game checked.

1. **Critters and the bottle.** (Built.) Crabs, gull, bottle lines. The cove feels alive straight away.
2. **Heart pieces.** (Built.) The pickup, count, banner and Pause screen, with a test map. Nothing placed.
3. **Tide-pool puzzle.** (Built.) Driftwood and rope bridge looks, the sandbars, the chest.
4. **Lookout puzzle.** (Built.) Plank look, the rock, the plate and pegs, the first heart piece, and the
   telescope's new line.
5. **Sea cave.** (Built.) The outcrop, the cave mouth, the `sea-cave` room, the second heart piece.
6. **Docs, then your playthrough** on PC and on a phone: once after Dungeon 1, and again with
   bombs for the cave.

Map changes are targeted edits by script, never a rewrite, and you can tidy them in Tiled after.

**Gates (STORY.md):** everything but the cave needs only the sword, shield and boomerang, which
the team always has after Dungeon 1. The cave needs bombs, the one exception STORY.md allows.
Neither area is needed for the story. (The open
beach down to Firefly Meadow was added on 2026-12-26; it skips no gate.)

**Left out on purpose:** Gloomlings (their own plan), Pip's lighthouse beam at night, a flicker
for the campfire and candle (polish), and the festival itself (step 20).

## 8. Questions (answered 2026-12-28: all as recommended)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | A heart needs four pieces, and this step only places two. The other six in `collectibles.md` aren't built. Is that all right? | **Yes, build heart pieces now.** The first two wait at 2/4 until more are placed. The other choice is a whole heart container in the cave and coins at the lookout, which pays off at once but drops the heart piece STORY.md promises. |
| Q2 | What is in the chest on the second sandbar? | **30 coins.** The cove's heart piece is in the cave, and two in one small area is a lot. The catch: there is no shop yet, and none on the roadmap, so coins buy nothing for now. |
| Q3 | May I add the rock outcrop to your west beach, and sandbars to the sea? | **Yes, by script, from a mock-up you approve first.** Or you paint them in Tiled and I add the objects. |
| Q4 | STORY.md also lists "a few Gloom puffs near the telescope". No such enemy exists. | **Leave them out** and correct STORY.md. The bat and slimes are enough for an optional spot. |
| Q5 | What does the bottle say? | **A torn note about a compass:** "...broke it in pieces so neither of us... the sea keeps... -S." It hints at Game 2 without giving the name away. |
