# Outdoor style: the Super Retro World sample screenshots (plan, 2026-12-13)

The user compared our outdoor maps with the sample screenshots in
`SuperRetroOdyssey_ExteriorPack_week4/package/screenshots` and wants every outdoor area to
look like them, the way Thornroot Hollow was restyled from the Dungeon pack's sample rooms
(`docs/plans/dungeon-style.md`). Outdoor template shots: 1, 5, 12, 22, 35 and 3 (snow,
desert, lava, oriental and interior shots are left out). Screenshot 1 is the Nature Dungeon
pack's own sample and is built wholly from that pack.

Mock-ups (local, `assets-source/maps/`): `woods-style-options.png`, drawn by
`woods-style-options.py`: Whispering Woods' north-east screen (the Thornroot archway and the
path down to the east-west trail) as A "sunny glade", B "deep woods", C "terraced" and C2
(C with a one-tile ledge). **Picked: C** (the archway on an earth terrace, 2-tile face,
stairs, gold rays). The rules are in ART.md "Outdoor areas"; the search notes are in
`docs/asset-needs.md` ("Outdoor restyle").

## 1. The pieces (pack, sheet, cell; cells 16 to a row unless noted)

| What | Where | Notes |
|------|-------|-------|
| Grass fill | Nature Dungeon MZ `tileset_B` 121 | replaces the Exterior grass in restyled maps |
| Grass with sprouts, tiny flowers | `tileset_B` 137-143 | about one tile in six |
| Dirt path, tufted grass edge | Nature Dungeon MZ `autotile_A2` block 0 | corner terrain over grass (`a2_terrain`) |
| Forest floor (dark grass) | `autotile_A2` block 2 | corner terrain over grass (`a2_terrain`) |
| Trees, archway, boulders, mushrooms, ferns, stumps, roots, logs | `tiles-outdoors` (made) | boulders, mushrooms and ferns need copies without their grass |
| Earth terrace | `tiles-outdoors` earth cliff kit (Odyssey C, style 1) | copies with the kit's flat grass cleared; two corner tiles fixed |
| Light rays | Ranch `assets/weathers/rays/ray_01`, `ray_02` (gold, blue, red, white; 320x240) | an overlay drawn by the game, not tiles |

Other matches kept for later areas: Nature Dungeon `tileset_B` 20-87 (brown boulder ledge),
176-243 (pond with a dirt bank and foam rim; Glimmer Lake), `tileset_C` autumn, blue and pink
trees (Firefly Meadow, Foggy Peak if wanted).

## 2. Build steps

Each step ends with `npm run lint` and `npm test`, and each map step with a look in the game
on desktop and phone.

1. **Docs.** ART.md "Outdoor areas" (done) and this plan (done). Then: a "Phase 4.7 —
   Outdoor style" checklist in ROADMAP.md with the steps below, a line in CLAUDE.md's
   status, and `docs/plans/assets-todo.md` listing what gets replaced.
2. **`build.py`: new options.** (done 2026-12-15, with step 3)
   - `clear_edge`: make a piece's background colours see-through by a flood fill from the
     tile's edge up to the outline (what the mock-up's `clear_grass` does), so moss and
     leaves inside the outline keep their greens.
   - Shaded copies: a piece made from other tiles one ramp step darker inside a shadow
     region (foot, side, corner), for the shadows in `Ground` (ART.md: Tiled can't darken
     what's under a tile).
3. **New pieces at the end of `tiles-outdoors`** (append-only; old tile ids don't move).
   Done 2026-12-15 (`outdoor_style` in `build.py`), tried out in
   `assets-source/maps/woods-tiles-check.py`, which shows how a map script uses them. What
   came out different from the list below: the fill (121) is the same flat green as the old
   grass, so old and new ground join without a seam; mushrooms, ferns and logs never had
   grass of their own, so only the boulders got copies; the terrace ends are plain middle
   face tiles with a dark edge (no mirroring); and the shadow lies inside the face's bottom
   row, so every `Woods` tile has an `under a face` copy at the same place in its 4x4, plus
   `beside a face` tiles (grass, floor) for the column east of the end:
   - `woods grass` (121) and `grass sprouts` (137-143);
   - a `Woods` corner terrain set with Grass, Path (A2 block 0) and Floor (A2 block 2),
     each over the grass. Path and Floor never touch (ART.md keeps a light gap round paths),
     so no Path/Floor transition tiles are needed;
   - `earth terrace`: the earth kit's rim, face, ends and stairs with its flat grass
     cleared (`clear` of the one fill colour), so the ground shows round the rock;
   - `earth terrace ends`: the face's bottom tile and the corner face tile fixed for both
     ends (the kit's own end tile is rounded for a free-standing block and leaves a bite
     under the corner tile; see `face_end_tile` and `corner_face_tile` in the mock-up
     script). Hand-made by a script in `assets-source/objects/terrace-ends/` (west end
     mirrored), added like the big lily pad;
   - shaded ground for the cliff foot: grass, floor and path (middle and its two side
     edges) in foot, side and corner shadow;
   - boulders, mushrooms and ferns with `clear_edge`.
   `tests/tilesets.test.ts` keeps checking the sheet; refresh each map's copy of the
   tileset (`refresh-tileset.py`) before it is redrawn.
4. **Light rays (code, its own change).** A map property `rays` (`gold`, `white`, `blue`,
   `red`); absent means none. A screen-fixed overlay drawn over the `Above` layer and under
   the HUD and dialogue, drifting slowly. Images in `public/assets/sprites/`, credits in
   LICENSES.md (Ranch). The pure part (which overlay a map gets; none while dark, at night
   or in a cutscene that says so) in `src/systems/`, numbers in `src/data/`. See question 1.
5. **Whispering Woods.** `assets-source/maps/whispering-woods-style.py`, like
   `thornroot-srw.py`: keeps Objects as they are, redraws Ground, Decor and Above with the
   new pieces (paths where they run now, tree walls along the edges, forest floor, the
   archway on its terrace as in look C), and fills Collision from the tiles' marks. A preview
   PNG first, for the user's OK, before it writes the map. `maps.test.ts` and
   `world.test.ts` must pass (doors and edge crossings don't move).
6. **Treehouse yard**, 7. **Pinebrook Village**, 8. **Farm fields**, the same way, one at a
   time, each with a preview first. In the village the cobble roads, houses, the farm corner,
   the fountain and every object stay where they are; the grass, the trees round the edges,
   the forest floor and any terrace change.
9. **New areas** (Lighthouse Hill, Firefly Meadow, Glimmer Lake and the rest) are built in
   this style from the start; slate terraces on Lighthouse Hill, the coast, Foggy Pass and Foggy Peak
   (the slate kit needs the same grass clearing and end fix then).

## 3. Questions for the user (before the step that needs them)

1. Light rays (step 4): the pack's rays are a soft alpha gradient. ART.md's lantern light
   never uses blur (8 brightness steps with an ordered dither). Keep the rays soft as in the
   pack, or step them with the same dither? Recommended: dither, to match the lantern.
2. Where each map's terraces go (steps 5 to 8): shown on each map's preview.

## 4. Later

- A lower, smoother 1-tile earth bank like the beach sample (`docs/polish.md`).
- Slate terrace clearing and end fix, when Lighthouse Hill is built.
