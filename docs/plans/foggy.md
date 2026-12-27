# Plan: ROADMAP step 18, Foggy Pass and Foggy Peak

The climb from the mines trail to Morty's Cloud Tower. **Status: approved** on
2026-12-21, with the recommended answers in §7. **Built:** step 1 (the maps), step 2 (the fog wisp), step 3 (the mist), step 4 (the art), step 5 (enemies, fog door, lines), 2026-12-23, and step 6 (docs and the playthrough), 2026-12-26. **Finished.**

Sources: `docs/STORY.md` (Dungeon 3 "Getting there", the enemy roster, gating rules),
`docs/plans/overworld.md` (crossings C and D, `tower-door`), `docs/ART.md`, the two maps
finished in Tiled outside the repo (`offline-world/maps/foggy-pass.tmj` and
`foggy-peak.tmj`, 2026-12-16) and the code as of `cc0254d`.

---

## 1. How it plays

1. After Dungeon 2, Grandpa and Pip send the boys to Foggy Pass (already in the game).
2. On the dark mines trail, the fog over the north stairs has lifted (`d2_cleared`). Three
   boulders still block the stairs. The boys bomb them, which they could already do.
3. **Foggy Pass** (2x1, not dark): a short rocky trail winding north between slate cliffs.
   A thin mist hangs over it, and the lantern clears a circle in it (Q1). On the way the boys
   meet Gloom slimes, a rock beetle and their first fog wisps.
4. **Foggy Peak** (2x1, dark): the boys come out on a cliff-top plateau over the sea. Morty's
   tower stands in the middle, its windows glowing like eyes. Fog wisps drift round it, and
   Gloom fog fills the tower doorway. Once the plateau's wisps are beaten, the fog lifts from
   the door (Q2).
5. The tower door is shut until Dungeon 3 is built (step 19). For now, looking at it gives a
   funny line.

## 2. What exists and what's missing

| Piece | State |
|-------|-------|
| `foggy-pass`, `foggy-peak` (40x11 each) | Painted in Tiled outside the repo, with Collision, doors, spawns and three plain slimes each. The peak is `dark` and has a gold `glow` on the tower's windows. Not in the game. |
| `tiles-pass`, `tiles-peak` | New sheets, outside the repo only. The maps also use `tiles-exterior`, `tiles-ranch`, `tiles-outdoors`, `tiles-village-coast`, `tiles-slope-cliff` and the pines (`lots of trees`, which becomes `tiles-pines`, as in the earlier imports). |
| World layout | Both maps are already in `src/data/world.ts` with their crossings. The doors line up: pass `south-edge` map x 24-26 = trail x 4-6 (world 164-166); pass `north-edge` = peak `south-edge`, map x 16-18 (world 156-158). |
| Mines trail north stairs | Three flagged boulders, then a fog wall with no flag and a `pass-fog` look-at line. The `north-edge` door and spawn were left out (`import-d2-trail.py`). |
| Gloom slime, rock beetle, dark rooms, fog walls, clear gates, `seenInLight` | Working. Reuse them. |
| Fog wisp | Nothing. STORY.md: 16x16, "fades in and out of the fog; drifts toward the boys", "can only be hit while the lantern light is on it". |
| Drifting fog | `gloom-fog.png` (the cutscene's fog). Pack ideas in `docs/asset-needs.md`: the overworld pack's clouds and shadows. |
| `tower-gate` (Dungeon 3's first room) | No map yet (step 19). |

**Seen in the maps (no fix needed):**
- The pass's waterfall ledge (west) and the dirt strip in the north-east are walled off.
  They're scenery the boys can't reach, which is fine.
- On the peak the tower door is only three tiles from the arrival spot, so without Q2 the
  wisps could simply be walked past.

## 3. Engine work

- **Fog wisp (new enemy, brain `drifter`).** `systems/wispBrain.ts` (pure),
  `entities/FogWisp.ts`, numbers in `ENEMIES`.
  - It drifts slowly toward the leader in a gentle wave, and flies over pits like the bats.
  - It fades in and out on a slow cycle. While faded it can't hurt or be hurt.
  - Blows and the boomerang pass through it unless **one of the boys' lights is on it**. That
    means the lantern circle in a dark map, or the mist's clear circle on the pass. In the light
    it turns solid and bright: then any blow lands (2 HP, so one Tanner hit or two Oliver
    hits) and the boomerang stuns it. Torches and glows don't count. The point is to teach the
    lantern.
  - Touching it costs half a heart, the same as a slime. Bomb blasts always land.
  - In the dark, a faint violet glow shows where it is even outside the light
    (`LightSource.glowOnly`, as the crystal bat's gem does), so a young player sees it coming.
  - Loot table `wisp` (heart or coin).
  - Test map: `test-wisp.tmj` (dark, no door).
- **Mist (a map's `mist` property, only `foggy-pass`).** It uses the Darkness overlay like
  `dusk`, but a pale lilac grey, and the boys' light **does** clear a circle in it, unlike in
  dusk. Over that, a few big soft fog sprites drift slowly across the screen. Numbers go in
  `src/data/lighting.ts` and `src/data/fog.ts`. I'll show you a picture with two or three
  strengths before it goes in, as was done for the dusk.
- **A clear gate that looks like fog (small).** A `gate` with `clear` and `look` `fog`: shut
  while the room's enemies are about, and once they're beaten it fades away like a story fog
  wall and its flag keeps it open. It's needed for Q2.

New flags: `peak_fog_cleared` and the trigger flags. **The save version doesn't change.**

## 4. Story gates (STORY.md)

- The pass needs `d2_cleared` (the trail's fog) and bombs (the boulders). Bombs come inside
  Dungeon 2 before its boss, so `d2_cleared` means the team has them.
- The peak is dark, so without the lantern the boys turn back at the crossing. They always
  have it by then.
- The sword, shield, boomerang, bombs and lantern are all certain here. Nothing asks for more.
- `tower-door` leads nowhere until step 19, so the door is a look-at spot on a solid tile,
  like `lighthouse-door`. In step 19 it becomes a real door to `tower-gate` / `entrance`.
- `morty-lookout` touches the peak's and the pass's west edges, but those edges have no door,
  as the world plan says.

## 5. Dialogue to write

Short and funny, in a new `src/data/dialogue/foggy.ts`:

- The trail: the fog has gone from the stairs (the `pass-fog` line goes, or changes to "the
  boulders are still there").
- The boys arriving on the pass: it's foggy, as Pip said ("thick as soup").
- Their first fog wisp: "my sword went right through it!", then a nudge toward the lantern.
  It's a one-time trigger.
- Arriving on the peak: the first look at the tower ("it has a HAT").
- The fog lifting from the door.
- The tower door until step 19: a sign, something like "NO VISITORS. ESPECIALLY KIDS. -M.M."
- Grandpa and Pip have nothing new until the tower.

## 6. Build order

Each step is its own PR, with `npm run lint` and `npm test` run and the game checked.

1. **Maps in.** Write `assets-source/maps/import-foggy.py` (like `import-d2-trail.py`) to:
   - copy the two maps, dropping the guide picture layer;
   - copy `tiles-pass` and `tiles-peak` and rename the pines sheet;
   - turn `tower-door` into an `inspect`;
   - change the plain slimes to Gloom slimes.

   Targeted edits to the mines trail: put the `north-edge` door and spawn back, give its fog
   the flag `d2_cleared`, and change the `pass-fog` line. Add both maps to `maps.ts`; routes
   are checked by `maps.test.ts` and `world.test.ts`. Add arrival lines and the tower sign.
   The wisps aren't in yet.
   **Done 2026-12-22** (`assets-source/maps/import-foggy.py`). Lines in
   `src/data/dialogue/foggy.ts`. An `inspect` now takes `until_flag`, so the trail's fog line
   goes with the fog. The slimes nearest each south door moved back, since one knocked the
   leader straight back through the door.
2. **Fog wisp**: brain, entity and `test-wisp`. Tests cover the fade cycle, "only hit in the
   light", stun, touch, and the blast. Placeholder art at first (a tinted soft blob).
   **Done 2026-12-22**: brain `drifter` (`systems/wispBrain.ts`, `entities/FogWisp.ts`,
   `fog_wisp` in ENEMIES, loot `fog_wisp`). Enemies may have `passesThrough` (the sword, thrown
   things, carts and the boomerang skip it) and `setLit` (WorldScene tells it each frame whether
   the boys' lantern circles are on it, in any map, so the pass's mist only has to draw them).
   The placeholder is a little Gloom ghost in `placeholderArt.ts` (`fog-wisp`). Test map
   `test-wisp.tmj` (dark, no door; `assets-source/maps/test-wisp.py`).
3. **Mist on the pass**: the overlay, the drifting fog and the lantern circle. You pick from a
   picture first.
   **Done 2026-12-22**: look B, "Gloom haze" (ART.md's `#3c2a5a`, at 50%), picked from
   `assets-source/objects/mist/mist-options.png` (`options.py` there). A map with the bool
   property `mist` (only `foggy-pass`) gets the Darkness overlay in that colour; with the
   lantern the boys' circles are cleared out of it (no warm glow: it's daytime). Puffs drift
   east over it (`entities/MistPuffs.ts`, `systems/mist.ts`, `MIST_PUFFS` in `data/fog.ts`):
   the fog wall's puff at 2x, flat Gloom lilac `#8a6ac0`, see-through, wrapping round.
4. **Art**. Search the packs first and write the picks in `docs/asset-needs.md`: the
   Dungeon pack's flame ghost (`mz-characters` 59) recoloured to Gloom purple, or a PixelLab
   Custom character if it doesn't hold up. Needed: drift and fade frames, hurt, and a poof.
   Also the drifting fog sprites. I'll show you mock-ups before anything goes in.
   **Wisp done 2026-12-22**: the pack ghosts were turned down (ghosts don't fit the game). Three
   PixelLab Custom characters (moth, curl, swirl; `assets-source/objects/fog-wisp/pixellab-options.png`);
   look C, the mist swirl, was picked. One 8-frame drift loop (it blinks once) is the whole sheet,
   `fog-wisp-drift` (`assets-source/fog-wisp/pack.py`): fade, hurt flash and poof are already done in
   code. **Fog done 2026-12-22**: look C (`fog-options.png`), the Overworld pack's four clouds
   recoloured to Gloom purple up to lilac grey, drawn at 2x at 55% (`mist-clouds`, cut by
   `assets-source/objects/fog-wisp/cut-clouds.py`); the puffs take the four in turn.
5. **Enemies placed, the peak's fog door and the lines.** Pass: two Gloom slimes, a rock
   beetle and two wisps. Peak: two Gloom slimes and three wisps behind the clear fog door.
   Also the "first wisp" trigger.
   **Done 2026-12-23** (`assets-source/maps/foggy-enemies.py`). A fog `gate` may now take
   bool `clear` (needs a `flag`) and a `dialogue_id`: it stands only while the room's enemies
   are about (none out: it isn't there), and when the last one is beaten it sets its flag,
   stops blocking, fades over `FOG_WALL.liftMs` and then says its lines (`FogWalls.lift`,
   WorldScene `openClearGates`). The peak's `tower-fog` covers the three path tiles in front
   of the door (flag `peak_fog_cleared`, lines `peak_fog_lifted`). The pass's third slime is
   now a rock beetle; the `first-wisp` trigger (`trigger_foggy_pass_wisp`, lines `first_wisp`)
   spans the only way west, just before the two wisps. `maps.test.ts` checks the counts, the
   fog door and the trigger.
6. **Docs, then your playthrough** from the end of Dungeon 2, on PC and on a phone.
   **Done 2026-12-26**, docs and playthrough. The checklist, in play order:
   - The mines trail: the fog over the north stairs is gone, and so is its line. Bomb the three
     boulders, then go up the stairs.
   - Foggy Pass: the arrival lines; the lantern clears a circle in the mist. Is the mist too
     thick, or too thin? The Gloom slimes and the rock beetle.
   - The first wisps: their lines come just before you meet them. Is it clear that they can
     only be hit in the lantern light, and not while faded? Try the sword, the boomerang and a
     bomb.
   - Foggy Peak (dark): the arrival lines, the first look at the tower. Beat all five enemies
     (three wisps, two Gloom slimes): the fog in front of the door fades and the boys say so.
   - The tower door: its sign. It stays locked until Dungeon 3.
   - Go back down and up again: the boulders and the tower's fog stay gone, and no lines
     repeat. Save and reload on both maps.
   - The Pause screen: no Shrine Key, Croak Key or Tentacle Key left in the list (ROADMAP
     "Known bugs").
   - On a phone: hitting wisps with touch controls, and whether the mist slows the game down.

Left for later, on purpose: the inside of the tower and opening `tower-door` (step 19),
`pebble-cove` and `morty-lookout` (step 19b), and the storm puff and Gloom Knight (step 19).

## 7. Questions (all decided as recommended, 2026-12-21)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | The pass isn't dark, but STORY.md puts fog wisps there, and they can only be hit in lantern light. How should the lantern matter on the pass? | **A thin mist over the pass that the lantern clears a circle in** (§3). The wisps work the same as on the peak, and the pass looks foggy, as its name says. The other choice is to keep wisps on the peak only and give the pass slimes and beetles. |
| Q2 | The tower door is three tiles from where the boys arrive on the peak. Should something stand in the way? | **Yes: Gloom fog fills the doorway until the plateau's wisps are beaten** (a clear gate that looks like fog). Then the wisp lesson can't be skipped. It isn't really needed before step 19, but it's ready for it. |
| Q3 | How tough is a fog wisp? | **2 HP and half a heart on touch**, like a Gloom slime. It's slow but floats over pits. While faded it's harmless, so a careful player can wait for it. |
| Q4 | Do the lit torches or glows (the tower's windows) count as light for hitting a wisp? | **No, only the boys' own light.** The lesson is "the lantern beats wisps". |
| Q5 | The pass's walled-off waterfall ledge: add a way in (a bomb-able crack and a chest)? | **No, leave the map as you painted it.** A secret there can come with the polish steps. |
