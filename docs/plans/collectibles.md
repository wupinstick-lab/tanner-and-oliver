# Plan: hidden collectibles (proposed 2026-12-17)

Two collectibles: **Gloomlings** (easy to medium finds, cosmetic reward) and **Heart Pieces**
(harder finds, 4 pieces = +1 heart). Heart pieces are built since 2026-12-28 (the
code, art and `test-heart`; none placed yet), Gloomlings are not. Placements are proposals, to be
checked against `docs/plans/overworld.md` and STORY.md gating before any map is edited.

## Rules

- Never hide a collectible behind a gate the story hasn't opened. Item gating rules in STORY.md win.
- Optional areas use only sword, shield and boomerang, except the cove's bomb secret.
- One flag per collectible, listed in `FLAGS` (like chests). Loading already drops unknown flags.
- Gloomlings are the easy finds. A heart piece should feel like a reward for solving something.
- Claude Code must not hand-edit `.tmj` files. Placements are made in Tiled.

## Gloomlings

Tiny, shy blobs of Gloom (the purple Gloom slime recolour is the starting art). They are not
enemies. They seed the trilogy finale, where the boys befriend the Gloom.

- Flag: `gloomling_<map>_<name>`. Count = number of Gloomling flags set.
- Pickup: new `gloomling` kind in `src/data/pickups.ts` (hold-up banner "You found a Gloomling! (7/20)").
- Pause screen shows "Gloomlings 7/20".
- Hints: pickup shine when the leader is near, a soft giggle sound a few tiles away,
  and NPC clues (Pip's telescope, the farmer).
- Reward: the shopkeeper trades a silly hat at 4, 8, 12, 16 and 20 Gloomlings
  (hats come from ART.md's equipment idea; they need baked sheets or a small layer system).
  At the festival ending the Gloomlings show up in the crowd.

### Target: 20 for this game

| Area | Count | Hiding ideas |
|------|-------|--------------|
| `treehouse-yard` | 1 | Behind Tanner's boulder (teaches the idea early) |
| `pinebrook-village` | 2 | In a pot Tanner lifts; behind the fountain |
| `farm-fields` | 1 | In the crops, found by following the giggle |
| `whispering-woods` | 2 | Across water (boomerang); in a hollow stump |
| Thornroot Hollow (D1) | 3 | Boomerang orb nook; behind a vine wall; under a rolling-log lane (Oliver dashes) |
| `lighthouse-hill` | 1 | Cliff ledge reached by dash |
| `pebble-cove` | 2 | Tide pool; behind the rowboat |
| `morty-lookout` | 1 | Beside the telescope |
| `firefly-meadow` | 2 | Only visible by lantern glow |
| `glimmer-lake` | 1 | Small island |
| `mines-trail` (dark) | 1 | Faint glow only the lantern shows |
| Gloomstone Mines (D2) | 3 | Torch-puzzle chest (`needs_torches`); crystal nook; gap crossing |

Dungeon 3 and the Foggy areas get more later, for a higher total in the sequels.

## Heart Pieces

- Pickup: new `heartPiece` kind. Each has its own flag `heart_piece_<map>_<name>`.
- Banner: "Piece of Heart (2/4)!". The piece count = number of heart-piece flags set,
  so nothing extra is saved.
- When the count reaches a multiple of 4, call the existing `addHeartContainer`
  (adds a heart and fills them all) and play a sparkle.
- Pause screen shows a heart with the quarters filled.
- Start with **8 pieces (2 hearts)**, on top of the dungeon heart containers.
  4 more can come with Dungeon 3 and the Foggy areas.
- Balance: with 3 dungeon containers plus 2 from pieces, check boss numbers in `src/data/bosses.ts`.

### The first 8

| # | Where | How | Needs |
|---|-------|-----|-------|
| 1 | `pebble-cove` | Built: in the sea cave behind the cracked rock | bombs, `d1_cleared` |
| 2 | `farm-fields` | "Race you!" timed dash course against a villager | dash |
| 3 | `pinebrook-village` | Baker's snack-delivery favor (Tanner's snack joke) | none |
| 4 | `whispering-woods` | Piece on an island, boomerang grabs it | boomerang |
| 5 | Thornroot Hollow (D1) | Hidden side room behind a vine wall and an orb | sword, boomerang |
| 6 | `morty-lookout` | Built: on the rock off the cliff (boulder, then dash the planks) | `d1_cleared` |
| 7 | Gloomstone Mines (D2) | Torch puzzle reveals a chest | lantern |
| 8 | `glimmer-lake` | Island reached by dash across gaps | dash, `d1_cleared` |

## Build order (one session each)

1. Code: `heartPiece` and `gloomling` pickups, flags, counters, Pause screen, tests
   (counter logic, 4th piece adds a heart, save round trip). Test map with one of each.
2. Art: heart piece (and its quarter-heart icons), Gloomling sprite (idle, hop away, found),
   shine. Check each against ART.md ramps.
3. Hats: shopkeeper trade and the first hat (decide how worn hats are drawn).
4. Place the collectibles one map at a time in Tiled, as each map is built.

## Open questions

- Which item does Dungeon 2 give (bombs for gate C?) and Dungeon 3? Needed to finish piece placement.
- Hat system: bake into sheets or add a layer system.
- Is "Gloomling" the final name?
