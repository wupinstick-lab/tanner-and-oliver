# Plan: ROADMAP step 17, Dungeon 2: Gloomstone Mines

Bombs, Rocktopus, Glow Stone 2. **Status: finished** on 2026-12-21 (approved 2026-12-18, with the recommended answers in §9).
Done: build step 1 (the Item button's item, picked on the Pause screen; save version 6) and
build step 2 (bombs, cracked walls and boulders, `test-bombs`; placeholder art in code) and
build step 3 (crumbling floor, `test-crumble`; placeholder art in code) and build step 4
(mine carts, rails, points and levers, `test-carts`; placeholder art in code) and build step 5
(Gloom slime split, rock beetle, crystal and dusk bats, `test-enemies-2` and the dark
`test-enemies-2-dark`) and steps 7 to 11 (Glimmer Lake and the trail, rooms 1 to 11,
Rocktopus and the ending). Step 6 (art) is done, bombs included, and step 12 (played through on PC, 2026-12-21).

Sources: `docs/STORY.md` (Dungeon 2, enemy roster, gating rules), `docs/ART.md` (Gloomstone
Mines mood: dark and sparkly, Stone ramp, crystal cyan `#5ce0e8` and violet `#a070e0` glow;
"Dungeon rooms"), `docs/plans/overworld.md` (`glimmer-lake`, `mines-trail`, `mines-door`,
crossing C), `docs/plans/dungeon-1.md` (what Dungeon 1 already built), `docs/asset-needs.md`,
the maps finished in Tiled outside the repo (`glimmer-lake`, `mines-trail`) and the code as of
`5e3ea11`.

---

## 1. Rooms

Eleven maps: ten 20x11 rooms and a one-screen boss room, all `dark` (the lantern lights them),
fixed camera, dungeon `gloomstone` in `DUNGEONS`. Map keys start with `gloomstone-`.

```
                           [11 Rocktopus Cave]  boss
                                   |  big door (Tentacle Key)
 [8 Crystal Gallery]  —  [7 Beetle Den]  —key 2—  [9 Switchback]  —  [10 Lift Shaft]
                                   |  cracked wall (bombs)
 [3 Cart Yard]        —  [2 Junction]          —  [4 Crumble Walk]
      |  key 1                     |
 [5 Ore Depot]           [1 Mine Gate]  —cracked wall—  [6 Storeroom] (optional)
                                   |
                     mines-trail (`mines-door`)
```

Route: 1 → 2 → 4 (Key 1) → 2 → 3 → 5 (**Bombs**) → 3 → 2 → bomb north → 7 → 8 (Key 2) → 7 →
9 → 10 (**Tentacle Key**) → 9 → 7 → 11 (boss) → out to `mines-door`. Room 6 any time after
the bombs.

| # | Map | What happens | Needs | Reward |
|---|-----|--------------|-------|--------|
| 1 | `gloomstone-gate` | Entrance hall. A gate between two unlit torches: light both (the lantern, as in `test-dark`). 2 Gloom slimes (they split). A cracked wall in the east wall, seen now, opened later. Banter on entering. | Lantern | — |
| 2 | `gloomstone-junction` | Crossroads round a crystal cluster. West and east open. North: a big cracked wall and a sign ("Danger! Loose rock. Do NOT go boom."). Pots. | Bombs (north) | Small coin chest |
| 4 | `gloomstone-crumble` | A ledge path over a chasm. A stretch of **crumbling floor**: walking on it, it cracks and falls; **Oliver dashes** across. Crystal bats, only seen in lantern light. | Oliver | **Small Key 1** |
| 3 | `gloomstone-carts` | Teaches carts. A cart on a rail loop: **Tanner pushes** it and it rolls to the end of the rail. Rolled onto the plate by the south door, it opens the gate to the key door. A Gloom slime. | Tanner, Key 1 | — |
| 5 | `gloomstone-depot` | **Combo:** Tanner pushes a cart down a long rail; it hits a bumper switch at the far end, which opens a timed gate. Swap, and Oliver dashes through before it shuts. Big chest; the gate stays open once it's opened. | Tanner + Oliver | **Bombs** (big chest). Hint: `item` |
| 7 | `gloomstone-beetles` | Rock beetles (teach bombs: the sword clinks off their shell, a bomb cracks it). A clear gate shuts the room until they're beaten. Boulders block the west door: bomb them. East: small-key door. North: the big door. | Bombs | — |
| 8 | `gloomstone-gallery` | Four torches round a dark crystal hall, crystal bats. Lighting all four opens the gate to the chest. One torch sits behind a cracked wall; one on a ledge across a pit, its way round blocked by a boulder Tanner pushes. | Lantern, Bombs, Tanner | **Small Key 2** |
| 9 | `gloomstone-switchback` | Rail points. A cart, three rails out of a junction, a plate at the end of the right one. **Levers** (sword or boomerang) flip the points, but spring back after a few seconds: Oliver flips them, then Tanner pushes the cart before they reset (or the boomerang flips one from where Tanner stands). | Tanner + Oliver | — |
| 10 | `gloomstone-shaft` | Everything at once. A boulder sits on the rail: bomb it. Tanner pushes the cart onto a plate that opens a timed gate beyond a crumbling floor; Oliver dashes over both. A Gloom slime and a beetle. | All of it | **Tentacle Key** (big chest) |
| 11 | `gloomstone-cave` | Rocktopus's crystal cave (§4.4). After the fight: Glow Stone 2, a heart container, and a mine tunnel back out to `mines-door` (one way). | Tentacle Key, Bombs | **Glow Stone 2**, +1 heart |
| 6 | `gloomstone-storeroom` | Optional, behind room 1's cracked wall: old miners' storeroom, pots and a big chest. | Bombs | 30 coins (or a heart piece later, see Q8) |

Every room uses at least one boy's ability. Rooms 5, 9 and 10 need both, as STORY.md asks.
The bombs are found in the middle (room 5) and are needed for 2, 6, 7, 8, 10 and the boss.
The boomerang still matters (crystal bats, levers, the beetles' charge).

Gating check (STORY.md): the mines are reached only through the dark `mines-trail` (lantern)
beyond Firefly Meadow (`d1_cleared`), and the sword and shield come before both. Inside,
nothing needs an item the boys don't have by then. The bombs come before every cracked wall
and boulder on the main route, and before the boss. Getting stuck without bombs is handled
by Q3.

---

## 2. Engine features

"Extends" means it builds on code that's already there; "new" means a new system.

### 2.1 Choosing the item (new, small)

With the boomerang and the bombs the Item button needs a choice. Recommended (Q1): the Pause
screen's item list is where you pick it (keys, arrows or a tap), and the HUD box under the
leader's name shows the picked item (with the bomb count). The input map doesn't change. The
pick is saved in `GameState` (a new field, so save version 6 with a migration that picks the
boomerang if owned). New items picked automatically when first got.

### 2.2 Bombs (new)

- Item button: the leader sets a lit bomb down in front of him (one tile ahead, or at his
  feet against a wall). It blinks faster and faster for `BOMB_FUSE_MS` (about 2 s), then
  explodes: a round blast of `BOMB_RADIUS` (about 20 px) with a small screen shake.
- **Tanner can lift a lit bomb and throw it** (the lifting rules, `systems/lifting.ts`): it
  flies over pits and water, so bombs reach places nobody can walk to. If the fuse runs out
  in his hands it goes off over his head.
- The blast: hurts enemies (2 damage, knockback), the boys (half a heart and knockback, Q2),
  breaks pots, cracked walls and boulders, cracks beetle shells and Rocktopus's plates.
  Explodes other bombs it touches.
- Count: `GameState.counters.bombs`, at most `bomb_max` (10 to start). The HUD shows it
  beside the bomb in the item box. 0 bombs: the button does nothing and the box greys out.
  Counters are already saved, so no new field for the count.
- New Tiled objects:
  - `cracked` (tile-aligned rectangle, `flag` `wall_<map>_<what>`, optional `look`): a wall
    or doorway that a blast opens for good. Usually covers a doorway, like a lock. Look
    `mine_wall`: the `broken` mine wall section (48x32, 3x2 tiles) in place of a north wall
    section, with the opening drawn behind it in the map (`test-cracked`).
  - `boulder` (point, optional `flag` `boulder_<map>_<what>`): a solid rock a blast breaks.
    With a flag it stays gone; without one it's back when the room loads.
- Drops: `bomb` added to the loot tables, only once the team has `has_bombs`.
- Files: `systems/bombs.ts` (pure: fuse, blast reach, what it hits), `entities/Bombs.ts`,
  `entities/Breakables.ts` (cracked walls, boulders), `src/data/bombs.ts`.
- Test map: `test-bombs.tmj` (no door).

### 2.3 Crumbling floor (new, small)

- Tiled `crumble` rectangle (tile-aligned). Each tile cracks when the leader's feet touch it
  and falls after `CRUMBLE_MS` (0.15 s, a short shake first; at 0.35 s both boys could
  simply walk across, since a boy's middle is over a tile for only about 0.2 s), leaving a pit: a `gap`
  until the room loads again. Walking across, he falls into the hole: back where he stepped
  on, unhurt (today's gap rule). A dash doesn't touch the floor, so Oliver crosses; after the
  dash Tanner reappears beside him (today's rule). Only the leader breaks tiles.
- A thrown pot or bomb landing on one breaks it too. A cart can't go on one.
- Files: `systems/crumble.ts`, `entities/CrumbleFloor.ts`, numbers in `src/data/crumble.ts`.
- Test map: `test-crumble.tmj`.

### 2.4 Mine carts, rails, points and levers (new)

- The rails are tiles in Decor (drawn), plus a Tiled `rail` polyline object (straight,
  axis-aligned segments) that is the cart's real path.
- `cart` point on a rail: solid, heavy. **Only Tanner pushes it**; one push sends it rolling
  along the rail at `CART_SPEED` until the rail ends (a bumper) or something solid is in the
  way (a boulder, a gate, a block). It stops on its plate: a `switch` under a cart counts as
  covered, like a block. A rolling cart knocks back and hurts enemies (and the boys: half a
  heart). Carts are back in place when the room loads (as built: always; a switch a cart
  solved keeps its flag, so its gates stay open anyway).
- `points` point where rails branch: `rails` "a,b,c" (names of the rail objects it can join,
  the trunk first) and `set` (the branch it starts on). As built: from the trunk a cart takes
  the set branch, from the set branch it takes the trunk, and on any other branch it stops at
  the junction (from there it can be pushed along the trunk or the set branch). A `lever` point (`points` = which one it flips, optional
  `timer_ms`) is hit with the sword or the boomerang; with a timer the points spring back
  after `timer_ms` (pips over the lever, like timed switches).
- As built, there's no `bumper` property: a cart coming to a stop on a timed switch knocks it
  on once (its gates open for `timer_ms`, room 5's puzzle); a cart standing on an untimed
  switch holds it like a block.
- No riding carts in this plan (Q4).
- Files: `systems/rails.ts` (pure: path along the rails, points, where the cart stops),
  `entities/MineCarts.ts`, `src/data/carts.ts`.
- Test map: `test-carts.tmj`.

### 2.5 Dungeon map and compass (new, Q6)

Dungeon 1 left these for Dungeon 2 (dungeon-1.md Q3). If yes: a small chest item each
(`map_gloomstone`, `compass_gloomstone` as flags), and a page on the Pause screen showing the
dungeon's rooms as boxes (visited ones filled, the map shows all; the compass marks chests and
the boss). Room positions come from a `grid` in `DUNGEONS`. It's one more chest in rooms 2
and 8.

### 2.6 What's reused (no change)

Dark rooms and the lantern circle, torches and `needs_torches` gates and chests, crystals and
`glow`, timed switches and orbs, push blocks, lifting and throwing, pits and dash, small keys
and key doors (`keys_gloomstone`), big doors, clear gates, boss gates, `needs_flag` /
`until_flag`, heart containers and held-up pickups.

---

## 3. The bombs in the HUD and the shop

- HUD: the item box shows the picked item; with bombs, the count beside it.
- Shop: STORY.md's shopkeeper sells bomb refills. The shop has no inside yet, so refills come
  from pots and drops for now (Q3).

---

## 4. Enemies and boss

### 4.1 Gloom slime (art made, `assets-source/slime-gloom/`)

The slime's `hopper` brain with its own numbers: faster, 2 HP. The first time it's hurt and
not beaten it splits into two small Gloom slimes (1 HP each). Tanner's heavy hit (2 damage)
beats it in one, so no split. Needs a small Gloom slime (8x8 body): new art.

### 4.2 Rock beetle (new art) — teaches the bombs

New brain `charger`: wanders; when the leader is in line with it (same row or column, in
sight) it scrapes its feet, then charges straight until it hits something. Bonking a wall makes
it dizzy for `dizzyMs`: then the sword hurts it. The sword clinks off its shell otherwise
(`blocked`, like the snapper). A bomb blast cracks the shell off for good: then any hit works.
The boomerang stuns it. 3 HP.

### 4.3 Crystal bat (new art), and the dusk bat (new art) — one brain

New brain `swooper`: hangs asleep until a boy comes near, then swoops at him in a wavy line,
flies off and comes again. 1 HP; the boomerang knocks it down, the sword finishes it. The
crystal bat is only drawn where the lantern light reaches (faded out beyond it), with a small
cyan glow so you can just see it coming. The dusk bat (Glimmer Lake and Firefly Meadow at
dusk, STORY.md) uses the same brain and is always seen (Q7).

### 4.4 Rocktopus (boss, new art)

A grumpy rock octopus in a crystal pool at the top of the cave, armoured in three rock
plates. Fight in three phases, like King Croakwart's (pure brain `systems/rocktopusBrain.ts`,
numbers in `src/data/bosses.ts`, small gold health bar at the top):

1. **Slam:** two tentacles rise from holes in the floor (a crack and a shadow warn first) and
   slam where the leader stands. It sits in the pool, so the boys can't walk to it: **Tanner
   throws a bomb** onto it, or a bomb set beside a tentacle hole goes off as it comes up.
   Each blast knocks off a plate. With all three off it flops onto the shore, dizzy: sword
   hits (Tanner 2, Oliver 1) until it slides back and the plates grow back.
2. **Rocks:** as phase 1, plus it throws rocks that break into pebbles where they land, and
   one tentacle sweeps the floor (Oliver's dash dodges it). Some rocks hide a bomb (refill).
3. **Ink:** grumpy and faster, it squirts ink that shrinks the lantern circle for a few
   seconds (the lantern matters in the fight).

Beaten: it sulks, coughs up Glow Stone 2, sinks; the gates open and the heart container
appears (the Dungeon 1 ending, reused). Pots by the walls always hold a bomb so the fight
can't run dry. Art: 64x64 frames like Croakwart (PixelLab Custom character), plus tentacle
and rock sprites. Test map: `test-boss-2.tmj` (no door).

---

## 5. Getting there

- **Glimmer Lake** (`glimmer-lake`, 2x2) and **the mines trail** (`mines-trail`, 2x2, dark)
  are painted, with doors and slimes, outside the repo. Import them with a script like
  `import-quest2.py` (drops the guide picture layer, brings in `tiles-lake` and `tiles-trail`).
  Edit them in `public/assets/maps` from then on.
- Firefly Meadow's `lake-fog` gate and its inspect come out, so `east-edge` leads to the lake.
- The lake's `east-edge` leads to the dark trail: without the lantern the boys back out (the
  dark-room rule). They have it by then anyway.
- `mines-door` leads to `gloomstone-gate` / `entrance`; the boss room's tunnel leads back to
  `mines-door`.
- The trail's `north-edge` (to `foggy-pass`, step 18): crossing C wants bomb boulders and a
  fog wall (`d2_cleared`). `foggy-pass` isn't in the game, so until step 18 the fog wall has
  no flag (never opens) and the door object stays out; the boulders go in now (with flags) so
  the bombs can be tried outside.
- Dusk bats at the lake (Q7).
- Done (build step 7, `assets-source/maps/import-d2-trail.py`): both maps imported, the
  meadow's fog out and its `east-edge` in, three flagged boulders on the foot of the trail's
  stairs north (one bomb breaks all three), the north fog with no flag and an inspect
  (`trail_pass_fog`, the meadow's old fog line), two dusk bats on the lake's east shore.
  `mines-door` (door and spawn) is left out until `gloomstone-gate` is built (step 8).

---

## 6. Flags, items, dialogue, save, tests

### Flags (added to `FLAGS`)

- Story: `has_bombs`, `has_tentacle_key`, `d2_cleared`, `glowstone_2`, `heart_container_d2`.
- Per object, named as in Dungeon 1: `chest_gloomstone_<room>_<what>`,
  `puzzle_gloomstone_<room>_<what>`, `torch_gloomstone-<room>_<name>`,
  `door_gloomstone_<room>_<what>`, `wall_gloomstone_<room>_<what>`, `boulder_mines_trail_<n>`.
- Optional: `has_map_gloomstone`, `has_compass_gloomstone` (Q6).

### Items

`bombs` (icon, hint `item`), `tentacle_key` (`usedUpBy` the big door's flag), `glow_stone_2`.
Optional `dungeon_map`, `compass`.

### Dialogue (`src/data/dialogue/dungeon2.ts`)

Arrival banter in rooms 1, 4, 7 and 11 (Tanner hungry for "rock candy", Oliver racing the
cart), the sign in room 2, the bomb hint after the chest, the beetle lesson the first time a
blow clinks, Rocktopus's intro and defeat lines (speaker `rocktopus`, a 32x32 crop), and new
variants: Grandpa and Pip after `d2_cleared` (pointing to Foggy Pass).

### Save

- Bomb count and `bomb_max` in `counters`, keys in `keys_gloomstone`: no new field.
- The picked item (Q1) is a new field: **save version 6**, a 5 → 6 migration that picks the
  boomerang for teams that own it. Old saves keep working.

### Tests (Vitest)

- `systems/bombs.ts`: fuse timing, blast reach, what a blast breaks, nothing when out of bombs.
- `systems/crumble.ts`: a tile falls after `CRUMBLE_MS`, a dash breaks nothing.
- `systems/rails.ts`: a cart's stopping point along rails and through points; levers spring
  back.
- Brains: Gloom slime split, beetle charge and bonk, swooper, Rocktopus phases.
- `maps.test.ts`: the dungeon's keys match its key doors; every cracked wall and boulder on the
  route comes after the bombs chest; room 5's cart reaches its bumper; doors both ways.
- Migration 5 → 6.

---

## 7. Art

Rules (CLAUDE.md, ART.md): search every pack first (`docs/asset-catalog.md`), record picks in
`docs/asset-needs.md`, snap with `build.py`, PixelLab only when no pack fits.

### Tiles: a new snapped sheet, `tiles-gloomstone`

ART.md "Dungeon rooms": the Dungeon pack's sample-room kit, as in Thornroot, but in the **Stone
ramp**, with crystal cyan and violet glows. Three mock-ups of one room to pick from, like
Thornroot's (Q5):

- **A, "blue-grey mine":** the kit in Stone, timber props (Wood) holding up the north wall,
  rails on the floor, cyan crystals.
- **B, "crystal cavern":** the kit in Stone with rough cave walls (Nature Dungeon rock) and
  big violet and cyan crystal clusters.
- **C, "old workings":** darker Stone, more timber (beams across the walls, plank floors in
  places), lanterns on hooks.

Pieces from the packs (from `docs/asset-needs.md`): rails (Ranch `sprites-extra` 132-146),
mine carts (Dungeon `mz-characters` 47-51, four ways), crystals with glow loops (Dungeon
`mz-characters` 19-26, Nature Dungeon 8-14), boulders (Nature Dungeon `tileset_D` 134-183),
rubble floor and holes (Dungeon `tileset_1`, `godot_autotiles`). No pack match, so made:
crumbling floor (PixelLab cracks on the kit's slab, whole and cracking), cracked wall
(the `broken` PixelLab mine wall section in `tiles-gloomstone`), rail bumper, lever and points.

Made (2026-12-18): `tiles-gloomstone` (`build.py` `gloomstone()`). The mock-ups showed the
kit's own brick in Stone looked flat, so the north wall's two brick rows are new: nine 48x32
wall sections (three tiles by two) from PixelLab's object tool, drawn in the ART.md palette
(plain, lightly cracked, one cyan crystal, two cyan crystals, one violet crystal, broken (the
bomb wall's look), timber brace, iron hook, barred grate), cut to the grid and lined up by
`assets-source/dungeon-2-walls/grid/try.py` and `pack.py`. The rest is the kit in Stone, as
in Thornroot: floor slabs and their shadows, the walkway, side rims, south band and pit.
Crystal clusters stand in front of the wall as `crystal` objects with a `look` (12 picked
from PixelLab object-tool candidates, cut by `assets-source/objects/mine-crystals/cut.py`):
big cyan, violet and mixed clusters (two each, solid), small cyan and violet ones (solid), and
floor sprigs and tiny ones the boys walk over. `test-crystals` (a dark room of
`tiles-gloomstone`) shows them all. Rails and cart: the Ranch pack's rails (the Dungeon
pack's are the same pixels) with corners bent from its straight, and the Nature Dungeon cart,
drawn by the game from the rail objects (no rail tiles in Tiled), and the Nature Dungeon's
cyan lever (`!switches.png`), and pegs that wall off part of a room (gate look `pegs_mine`, sinking
into the floor to open; `assets-source/objects/peg/paint.py`). The crumbling floor is in (PixelLab cracks on the mine slab, `cut-crumble.py`). Timber (PixelLab `mine timber` tiles in
`tiles-gloomstone`) and rail bumpers (PixelLab, drawn by the game past every rail end with open
floor beyond) are in. Still to add: boulders. The cracked wall is in: the `broken` wall section as cracked
look `mine_wall` (`cut-cracked-wall.py`, `test-cracked`).

### Objects and sprites

| Asset | Source |
|-------|--------|
| Bomb icon, lit bomb (blinking fuse), explosion | PixelLab (no pack match); explosion maybe code particles plus a few frames |
| Small Gloom slime | Hand-painted from the Gloom slime, or PixelLab |
| Rock beetle (walk 4 ways, charge, dizzy, shell cracked) | PixelLab Custom character |
| Crystal bat, dusk bat (fly, swoop) | PixelLab Custom character, one design in two palettes |
| Rocktopus (idle, slam, dizzy, hurt, defeated, ink), tentacle, thrown rock | PixelLab Custom character, 64x64 like Croakwart |
| Glow Stone 2 on the ground (cyan crystal, glow loop) | `assets-source/objects/glow-stones/crystals.py`, as for stone 1 |
| Tentacle Key icon, the big door's gem colour | Hand-painted / `cut.py` for the chained door (gem in cyan) |
| Map and compass icons (if Q6) | PixelLab |

---

## 8. Build order

Engine pieces first, each with a test map, then art, then rooms, as in Dungeon 1. Each step is
one branch and PR.

1. Item choice on the Pause screen, HUD item box with a count (Q1), save version 6.
2. Bombs: lit bomb, blast, cracked walls and boulders, throwing a lit bomb, bomb drops.
   `test-bombs`. (Bomb art came in step 6.)
3. Crumbling floor. `test-crumble`.
4. Mine carts, rails, points and levers. `test-carts`.
5. Enemies: Gloom slime split, rock beetle, crystal and dusk bats. `test-enemies-2`.
6. Art: the three tile mock-ups (Q5), then `tiles-gloomstone`; bombs and the enemy sprites.
7. (Done) Getting there: import `glimmer-lake` and `mines-trail`, the meadow's fog out, the trail's
   boulders and north fog, dusk bats.
8. (Done) Rooms 1 to 5 (to the bombs). Drafted by `assets-source/maps/gloomstone-srw.py`,
   which also put the trail's `mines-door` in. As built: room 3's cart rolls west and down
   onto the plate by the key door; room 5's cart lane runs along the north wall behind a row
   of timber frames, and the cart fills its mouth, so only the cart reaches the timed plate,
   and the pegs round the bombs chest have two tiles of crumbling floor in front (Oliver's
   dash). Each rail starts a tile behind its cart, so no bumper stands where Tanner pushes
   from. Room 1's cracked east wall waits for room 6, and room 2's cracked north wall has an
   alcove behind it and no door until room 7 (both step 9). The key door reuses Thornroot's
   green-gem `chain_door_s`.
9. (Done) Rooms 6 to 10 (to the Tentacle Key), drafted by the same script, which also cut
   the doors through rooms 1 and 2's cracked walls. As built: room 6's cracked wall is in room
   1's north wall, not its east wall (the only cracked-wall picture is a north-wall section);
   room 8's ledge torch is reached down a one-tile path along the pit's west side, and Tanner
   pushes the boulder in it west into the corner; room 9's timed lever stands on an island in
   the pit, so the boomerang, thrown straight up from the tile Tanner pushes from, is the way
   to flip it, and Oliver's dash over a pit is what gets the boys to the cart (no lever race);
   room 10's cart stands in the mouth of a lane behind timber frames, like room 5, with the
   boulder on the tile Tanner pushes from. Room 7's big door has no door behind it until
   room 11. The Tentacle Key icon is hand-painted; the doors reuse Thornroot's green gems.
10. (Done) Rocktopus: brain, art, `test-boss-2`. As built: 12 HP, the rock phase at 8 and the
    ink phase at 4. Tentacles come up from Tiled `tentacle_hole` points (the two nearest the
    leader); each hole opens wider before one comes, then it rises, wiggles, slams flat across
    its hole and sinks. A bomb landing on him or blowing beside a rising or standing tentacle
    knocks off a plate (only the rock cap; the face never changes). With all three off he flops
    to the shore, dizzy (stars drawn in code), and sword hits land; then he slides back and the
    plates grow again. Thrown rocks break into pebbles, every third leaving a bomb; the sweep
    is the flat slam frame sliding along a row, starting on the side away from the leader;
    ink shrinks the lantern circle for 4 s. A thrown bomb coming down on him doesn't sink in
    the pool. His ending is step 11.
11. (Done) Room 11 and the ending (Glow Stone 2, heart container, tunnel out, Grandpa's and
    Pip's lines), drafted by `assets-source/maps/gloomstone-cave.py`, which also put the door
    under room 7's big door. As built: the pool is the kit's pit under the north wall, four
    tentacle holes in front of it, pots in the four corners; the tunnel out is a three-tile
    alcove in the north wall (east of the pool) to the trail's `mines-door`, one way; it and
    the way back are clear gates with the flag `d2_cleared`. Beaten, he sits dizzy, slumps
    (his `defeated` frames), coughs up Glow Stone 2 (the cyan crystal, from `crystals.py 2`),
    says `rocktopus_defeated`, slides back into his pool and sinks: King Croakwart's ending,
    shared through the `Boss` shape (`entities/Enemy.ts`, `BossDefeat` in `bosses.ts`).
    Arrival lines `gloomstone_cave` are his intro; Grandpa and Pip point to Foggy Pass.
12. Docs (CLAUDE.md, ROADMAP, assets-todo: done), then a playthrough from the lantern on PC
    and a phone. Checklist, in play order:
    - Firefly Meadow's east edge to Glimmer Lake (dusk bats), on to the dark trail and in at
      `mines-door`.
    - Room 1: light both torches; the Gloom slimes split. Room 2: the sign; bombs later.
    - Room 3: push the cart onto the plate (Tanner). Room 4: dash the crumbling ledge (Oliver)
      for Small Key 1; crystal bats show only in the lantern light. Room 3's key door.
    - Room 5: the cart onto the timed plate, then through the pegs before they rise: Bombs
      (the `bombs` hint; the Item button and the Pause screen pick).
    - Back to room 1 (storeroom, 30 coins) and room 2 (bomb the wall up to room 7).
    - Room 7: beetles (sword clinks, bombs crack them), the clear gate, bomb the west boulders.
    - Room 8: four torches (one behind a cracked wall, one down the boulder path) for Small
      Key 2. Room 7's key door east.
    - Room 9: dash to the cart, flip the points (boomerang from where Tanner pushes), push.
    - Room 10: bomb the boulder, the cart onto the timed plate, over the crumbling floor:
      the Tentacle Key. Back to room 7's big door.
    - Room 11: Rocktopus (all three phases, the ink dimming the lantern, rocks leaving bombs),
      his ending, Glow Stone 2, the heart container, the tunnel out to the trail.
    - Grandpa and Pip's new lines. A save and reload partway through and in the cave.
    - On a phone: the timed puzzles (rooms 5, 9, 10) and the boss with touch controls.

---

## 9. Open questions (your call)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | How do you pick between the boomerang and the bombs? Pause screen pick, or Item button cycles (e.g. hold Item)? | **Pause screen pick**, Zelda-style; the HUD box shows it. No change to the input map. Needs save version 6. |
| Q2 | Do bombs hurt the boys? | **Yes, half a heart** and knockback, like a slime: it's what makes bombs feel like bombs. |
| Q3 | Running out of bombs: how do you get more? | **Pots and drops** once `has_bombs`, and in Dungeon 2 a pot always gives a bomb when the team has none, so no room can get stuck. Shop refills later when the shop has an inside. |
| Q4 | Riding mine carts (STORY.md says "Oliver rides switches before they reset")? | **No riding.** I read it as Oliver racing to the levers before the points spring back (room 9). Riding is a big system for one dungeon. |
| Q5 | Tiles: draw the three mock-ups (A blue-grey mine, B crystal cavern, C old workings) for you to pick? | **Yes**, like Thornroot. |
| Q6 | Dungeon map and compass (left for Dungeon 2)? | **Yes, map only** (Pause page, rooms as boxes); skip the compass, 11 rooms is small. Or skip both to finish sooner. |
| Q7 | Dusk bats at Glimmer Lake and the meadow now? | **Yes**, same brain as the crystal bat, a second palette. |
| Q8 | Room 6's reward: coins, or the first heart piece (collectibles.md)? | **Coins now**; swap in a heart piece when collectibles are built. |
| Q9 | Big key name? | **Tentacle Key** (octopus-shaped, cyan gem). Or Pickaxe Key, Crystal Key. |
| Q10 | Rooms: I draft them (`assets-source/maps/*.py`, targeted edits) and you touch up in Tiled, as in Dungeon 1? | **Yes.** |
