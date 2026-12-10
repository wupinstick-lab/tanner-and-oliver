# Handoff: apply the new world layout (for Claude Code at home)

Source of truth: `docs/plans/overworld-v2.md` (picture: `docs/plans/overworld-v2.png`).
Nothing else in the repo has been changed yet.

Repo rules to keep (from CLAUDE.md): show a short plan first, one feature per session, never
hand-rewrite a map file (edit in Tiled or ask me), don't rename files, doors or data keys
without listing every reference, run `npm run lint` and `npm test` before saying it is done,
and update "Current status" in CLAUDE.md at the end of each session.

Note: CLAUDE.md "Current status" and `docs/plans/overworld.md` describe the 2026-12-08 layout
(for example `lighthouse-hill` at world x 92, and `tests/world.test.ts` places maps from that
plan). v2 changes positions, so Session 1 and Session 4 must update both.

## Decisions to confirm first (answer before session 1)

1. Names: `farm-fields`, `pebble-cove`, `morty-lookout` OK?
2. Rebuild `treehouse-yard` as 1x2 (20x22)? If no, the layout in v2 does not hold and needs
   the earlier arrangement.
3. Optional village door to the farm fields (`north-edge-farm`): yes or no?
4. Farm fields host the chicken chase: yes or no?

## Session 1: docs only (no code, no maps)

Prompt:

> Read docs/plans/overworld-v2.md, docs/plans/overworld.md, docs/STORY.md, docs/TRILOGY.md,
> docs/ROADMAP.md and CLAUDE.md. Show me a short plan first. Then, docs only: (1) rewrite
> docs/plans/overworld.md to the v2 layout (new positions, new areas, crossings, notes);
> (2) update the map-size and Rooms/Next text in CLAUDE.md (yard 1x2, new maps listed as
> planned, world is 10x5 screens); (3) update the world map table and the enemies-by-area
> table in docs/STORY.md for the three new areas, and say Lighthouse Hill and Firefly Meadow
> are separate maps; (4) add the rowboat seed (Pebble Cove) and telescope seed (Morty's
> lookout) to docs/TRILOGY.md; (5) add build steps for the new maps to docs/ROADMAP.md,
> placed next to the story step that needs each one; (6) add the "Making maps look 3D"
> section from the end of docs/plans/overworld-handoff.md to docs/ART.md. Don't touch code
> or maps.

## Session 2: the picture

A finished v2 world-map picture is already in the repo: `docs/plans/overworld-v2.png`
(made in claude.ai from the Super Retro overworld pack). Point `docs/plans/overworld.md` at
it and retire `overworld-plan.png`. If the old picture came from a script, update or remove
the script. Also update the sketch `overworld.tmj` in the repo root if it is still used.

The picture is a schematic: open crossings are white circles, gated crossings are red circles
lettered A to D, doors are green squares, solid outline = map exists, dashed = map to build.
Licence: the collection terms already cover every pack (use in the game, never redistribute,
credit the authors), so the picture is fine in the repo.

## Session 3: rebuild `treehouse-yard` (only if decision 2 is yes)

Prompt:

> Plan first. The prologue yard must go from 40x11 to 20x22 tiles (1 screen wide, 2 tall).
> List every object it has now (ladder door and spawn, boulder, boulder-rest switch,
> broken-bridge gap, the boulder / creek / prologue-done triggers, east-edge door and spawn)
> and propose where each goes in the new shape, keeping the same tutorial order (boulder,
> then creek gap, then exit). Its east-edge door must run along the whole east edge so it
> meets the village's west edge. Do not edit the .tmj by hand: give me the exact steps for
> Tiled (Map > Resize Map, then moving objects) and I will do them. Afterwards update any
> code or tests that assume the old size, then run lint and tests.

## Session 4: check existing doors against the new layout

Prompt:

> Plan first. Using docs/plans/overworld-v2.md, check these existing maps against the new
> world positions and tell me what has to move: pinebrook-village north-edge door (must sit
> in world x 20-40, i.e. the left screen of the village's north edge, and lead to the woods'
> right half), the village east-edge (needs the fog wall gate for d1_cleared later),
> whispering-woods south-edge door, and the woods' new east-edge door to farm-fields. Report
> only; don't edit maps. Then update the world positions used by tests/world.test.ts to match
> the plan (every crossing lines up in world space, matching edges overlap by at least one
> screen, and no unlisted pair of touching maps has a door). Follow the data-driven rule in
> CLAUDE.md.

## Session 5 onwards: back to the roadmap

Continue with the ROADMAP steps in order, then the story steps. Build each new area when its
story step needs it: `farm-fields` with Quest 1 (chicken), `firefly-meadow` and
`lighthouse-hill` with Quest 2, `pebble-cove` and `morty-lookout` last (optional). Tiles for
new areas come from the Super Retro World packs (options shown before use).

## Making a map in Tiled (for me, at home)

Each area is its own map; the game does not use one giant map.

1. File > New > New Map. Orthogonal, 16 x 16 tiles, fixed size in tiles: screens wide x 20,
   screens tall x 11 (Farm fields 1x2 = 20 x 22).
2. Copy the layer setup from an existing map such as `pinebrook-village.tmj` (use the same
   layer names so the game code finds them).
3. Add the same tilesets the other maps use, so the asset paths match.
4. Name doors and spawns by the edge-door rules (`east-edge`, `north-edge-farm`, and so on).
5. Save as .tmj in `public/assets/maps/`.
6. Optional: File > New > New World and add each map at its tile position from
   `overworld-v2.md` to check that the edges meet. The game does not need the .world file.

Build one map per session. Start with `treehouse-yard` (it has to be rebuilt as 1x2), then
the others when the story needs them. Claude Code must not hand-edit the .tmj files.

## Making maps look 3D (art guidance)

Goal: a 3/4 top-down look with depth, not flat. Use the pack's cliff and mountain autotiles.

- Cliff faces: a raised area is a light top plus a darker 1 to 2 tile wall on its south side.
- One light direction (from the top left): shade south and east sides darker on cliffs,
  trees and buildings alike.
- Shadows: a semi-transparent shadow layer under trees and buildings and along cliff bases.
- Stacked heights: terraces (lowland, hills, mountains) joined by stairs and ramps.
- Overlap: tree tops and roof edges hang over the tile above them, on a layer drawn over
  the player.
- Water depth: shore rims, and a darker edge where water meets cliffs.
- Break up big flat grass with tufts, paths, rocks and flowers.

The repo's layers, bottom to top, are `Ground`, `Decor`, `Collision`, `Objects`, `Above`
(drawn over the player). Put cliff walls and shadows in `Decor`, solid walls also in
`Collision`, and tree crowns and roof edges in `Above`. Start with Lighthouse Hill and Foggy
Peak, the most vertical areas.

## Do not forget

- The three new areas are dead ends with no door on their cliff edges, so gate C (bombs and
  `d2_cleared`) and gate A (`d1_cleared`) cannot be skipped.
- Optional puzzles use only sword, shield and boomerang, except the cove's bomb secret.
- The Super Retro overworld pack is for the future in-game world map screen, not the play areas.
