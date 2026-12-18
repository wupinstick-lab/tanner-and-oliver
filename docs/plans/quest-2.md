# Plan: ROADMAP step 16, Quest 2: The Firefly Lantern

Firefly Meadow, Lighthouse Hill, Pip, the Lantern. **Status: approved** on
2026-12-16, with the recommended answers in §7. **Built** (2026-12-17): steps 1 (fog gates),
2 (the maps), 3 (fireflies and dusk), 4 (Pip and the lantern), 5 (the storm scenery) and the
docs of step 6. **Done** (2026-12-18): the playthrough from the end of Dungeon 1, on PC and
on a phone.

Sources: `docs/STORY.md` (Quest 2, gating rules), `docs/plans/overworld.md` (doors and gates),
`docs/ART.md`, the maps finished in Tiled outside the repo (`firefly-meadow`,
`lighthouse-hill`) and the code as of `478cb68`.

---

## 1. How it plays

1. Back in the village after Dungeon 1, Grandpa sends the boys to Pip (already in the game).
   The Gloom fog at the village's east end has lifted (`d1_cleared`).
2. They cross Firefly Meadow and see fireflies, but have nothing to keep them in. The stairs
   lead up to Lighthouse Hill.
3. Pip, outside the lighthouse, has a lantern with no light. He gives them a jar and asks for
   5 fireflies (`quest2_started`).
4. In the meadow, in any order:

| Firefly (name in the map) | How it's caught | Who |
|---------------------------|-----------------|-----|
| `firefly-fast-1`, `firefly-fast-2` | Flies off when a boy comes near, faster than walking. Only a dash catches it, like the chicken. | Oliver |
| `firefly-rock-1`, `firefly-rock-2` | Hides under a rock. Lift the rock, then walk into the firefly. A third rock hides nothing. | Tanner |
| `firefly-high` | Hovers out of reach. The boomerang brings it back gently. | Either |

5. The HUD counts them (a firefly and "3/5"). After the fifth the boys say to go back to Pip.
6. Pip fills the lantern and cheers, and the leader holds it up: "You got the Lantern!"
   (`has_lantern`). Pip and Grandpa then point the boys to the mines.

## 2. What exists and what's missing

| Piece | State |
|-------|-------|
| `firefly-meadow`, `lighthouse-hill` (40x22 each) | Painted, with doors, slimes, rocks, fireflies, Pip and Collision. Not in the game. |
| Village `east-edge` door, spawn and `fog-wall` gate | In the outside copy of the village only. The road in the game's copy is already open to the edge. |
| Pip's sprites (nervous idle, walk, talk, cheer, hold lantern) | In `public/assets/sprites`, not listed in `sprites.ts` or `speakers.ts` |
| Lantern item, icon, dark rooms, torches | Working. The lantern still lies in `test-room`. |
| Dash catch, lifting, boomerang fetching | Working (chicken, pots, drops): reuse |
| Firefly art | Ranch pack `sprites-extra` 115, 4 frames, 16x16; glow recoloured to `#f8f08a` |
| Fog wall art | `gloom-fog.png` from the cutscene is the start |

**Doors to maps that aren't in the game yet.** The game refuses a door with no map behind it:

| Door | Leads to | Until then |
|------|----------|------------|
| meadow `east-edge` | `glimmer-lake` (step 17) | Fog wall across the path, and a line when looked at |
| hill `east-edge` | `pebble-cove` (step 19b) | The same, at the bridge |
| hill `lighthouse-door` | `lighthouse` (no map or art) | Door to look at: Pip is tidying up inside (Q2) |

## 3. Engine work

- **Fog gates (small).** A gate look `fog`. With a `flag` it's a story gate: open once the
  flag is set, with no switch or orb needed (today the map reader refuses that). With no flag
  it stays shut, for the two unfinished crossings. It drifts gently and stops the boomerang,
  like any gate. Files: `data/fog.ts`, `systems/fogWalls.ts`, `systems/rooms.ts`, a small
  `entities/FogWalls.ts`.
- **Fireflies (new).** A Tiled `firefly` object with `kind` `fast` (rectangle: the area it
  roams), `rock` (point on a liftable rock) or `high` (point), and a `flag`. Pure rules in
  `systems/fireflies.ts`, reusing the chicken's `fleeVelocity`; drawing in
  `entities/Fireflies.ts`; numbers in `data/fireflies.ts`.
  - Visible from the start, catchable only with `quest2_started`.
  - Each has its own flag (`firefly_meadow_fast_1`...) and saves when caught. The count is
    worked out from the flags, so the two can't disagree. STORY.md's `fireflies_caught`
    (count) is reworded to match.
  - The fifth also sets `fireflies_all_caught`, which Pip's lines look for.
  - The boomerang passes through fast ones, so they stay Oliver's job.
  - A rock lifted but its firefly not caught: both are back when the map loads.
- **A conversation that gives an item (small).** `Conversation` takes an optional
  `givesItem`. When it ends, the item is held up with the banner, as the chicken's key is.
- **HUD.** The firefly count, shown only between `quest2_started` and `has_lantern`.

New flags: `quest2_started`, `fireflies_all_caught`, the five firefly flags and the trigger
flags. Old saves load as they are, so **the save version doesn't change**.

## 4. Story gates (STORY.md)

- The meadow and hill need `d1_cleared`: the village fog wall is the only way in.
- The sword, shield and boomerang are all certain by then, and no bombs or lantern are needed.
- The lantern comes only from Pip. The test room's pickup goes (no door leads there today).
- `mines-trail` isn't in the game until step 17, so having the lantern opens nothing early.

## 5. Dialogue to write

Short and funny, in `src/data/dialogue/quest2.ts`:

- Pip: asks for fireflies; waiting; fills the lantern; afterwards.
- The boys: first sight of the meadow, first catch, all five caught, the two fog walls, the
  lighthouse door.
- Grandpa after the lantern. The village's hill sign once the fog has gone (it says "Path
  closed: too foggy" now).

## 6. Build order

Each step is its own PR, with `npm run lint` and `npm test` run and the game checked.

1. **Fog gates**, with tests and a look at the fog in a test map. **Done 2026-12-16:**
   `data/fog.ts`, `systems/fogWalls.ts`, `entities/FogWalls.ts`, `test-fog.tmj`. The flag is
   read when the map loads, so the fog has simply gone when the boys come back.
2. **Maps in.** Meadow and hill through an importer based on `import-coastal.py`; new sheets
   `tiles-meadow` and `tiles-hill`; fireflies left out until step 3. The village gets its
   three objects by a targeted edit, because its game copy has changed since. Pip stands on
   the hill with first lines. Routes are checked by `maps.test.ts` and `world.test.ts`.
   **Done 2026-12-16** (`assets-source/maps/import-quest2.py`). The meadow's lake fog runs down
   the whole east edge, as the grass there is open. Pip's lines (`pip` in `quest2.ts`) are
   only for now: the fireflies are "hiding", so nothing is asked for that can't be done yet.
   For step 3, the firefly objects are still in the outside copy of the meadow:
   fast 1 at x 3, y 4.5, 7x2.5 tiles; fast 2 at 21, 10.5, 9x2.5; rock 1 at 28.5, 3; rock 2 at
   31.5, 16; high at 18.5, 11.5.
3. **Fireflies**, all three kinds, with the HUD count. Tests: fleeing, catching by kind, the
   count, and that every firefly can be reached.
   **Fireflies done 2026-12-17** (put in the meadow by `assets-source/maps/meadow-fireflies.py`).
   The Ranch pack's firefly read as a ring once recoloured, so it's a hand-painted 8x8 pulsing
   dot (`assets-source/objects/firefly/paint.py`). A rock one can be caught once it has risen
   out from under its rock. Until step 4 gives the jar (`quest2_started`) nothing can be
   caught. The dusk light is look B, "blue dusk" (teal blue `#1c345a` at 38%), picked from
   `assets-source/objects/firefly/dusk-options.png`: a map with the bool property `dusk` gets
   the dark-room overlay in that colour, and the fireflies cut small lights in it.
4. **Pip and the lantern**: the quest from start to end, all lines, the lantern out of
   `test-room`. **Done 2026-12-17** (`assets-source/maps/quest2-pip-lantern.py`). Pip
   doesn't play his cheer or hold-lantern animations yet; the leader holds the lantern up.
5. **Storm cutscene**: take out the rowboat and jetty (the boat lies in Pebble Cove).
   **Done 2026-12-17**, and more: the whole scenery now comes from the real maps
   (`assets-source/maps/storm/build_storm.py` copies the farm fields, Lighthouse Hill, the
   village and Firefly Meadow in at their world places), so the storm shows the real village
   square and lighthouse.
6. **Docs, then your playthrough** from the end of Dungeon 1, on PC and on a phone.
   Docs **done 2026-12-17**; playthrough **done 2026-12-18**.

Left for later, on purpose: Pip's cheer and hold-lantern animations (unused sheets), a better
lantern icon with an unlit version (`docs/polish.md`), the lighthouse inside (step 20, Q2) and
dusk bats (step 17, Q4).

Not in this plan: the lake, mines trail, cove and lookout; deleting the test rooms. (The
storm cutscene was redone after all, in step 5.) The old `tiles-overworld` sheet has to stay for
now, since the hill uses 6 of its tiles and the village uses some too.

## 7. Questions (all decided as recommended, 2026-12-16)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | Can fireflies be caught before the boys meet Pip? | **No.** They need Pip's jar. The boys pass through the meadow first, so they see what they'll come back for. |
| Q2 | Build the inside of the lighthouse now? | **No.** The quest doesn't need it, and it has no art. Make it for the ending (step 20), when the Glow Stones go back. |
| Q3 | Evening light in the meadow? ART.md asks for dusk; the map is painted in daylight. | **Yes, a light dusk tint** drawn by the game over the meadow, so fireflies glow. Add it in step 3 and show you a picture first. |
| Q4 | Dusk bats? STORY.md lists them here, but no pack has one and the maps have only slimes. | **Later, with Glimmer Lake (step 17).** New art plus a new enemy would hold up the quest. |
| Q5 | Fog walls at the two unfinished crossings? | **Yes.** The lake's goes in step 17, the cove's in step 19b. |
