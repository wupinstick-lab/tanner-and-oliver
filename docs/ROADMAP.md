# ROADMAP.md — Tanner & Oliver: Into the Gloom Build Plan

Work top to bottom. Each numbered step is **one Code tab session**. Tick the box when
it's done. Prompts in quotes are ready to paste into the Code tab.

## After every session
- [ ] Play it in the browser (`npm run dev`)
- [ ] Ask Claude Code to commit: "Commit this with a short message."
- [ ] Update "Current status" in CLAUDE.md: "Update Current status in CLAUDE.md."
- [ ] Start a **new** session for the next step

---

## Known bugs (fix one per session; tick when fixed and play-tested)
Found while playing. Fix these before moving on to Dungeon 2 (step 17).
- [x] **Shrine Key and Croak Key stay in the inventory after use** (found in a Dungeon 1
  playthrough, 2026-12-18). Both still show on the Pause screen's Items list after they have
  opened their lock. Expected: each key disappears from the inventory (and the Pause list) the
  moment it opens its lock.
  - Shrine Key: opens the shrine `lock` in Whispering Woods (flag `shrine_unlocked`). Croak
    Key: opens room 7's north big door in `thornroot-snappers` (flag
    `door_thornroot_snappers_north`).
  - Items are owned by flag (`ITEMS` in `src/data/items.ts`: `has_shrine_key`,
    `has_croak_key`). Grandpa's and the farmer's dialogue variants read `has_shrine_key`, and
    the 3 to 4 save migration sets it. So don't just clear those flags. Likely fix: once the
    lock's own flag is set, stop listing the key (Pause screen and anything else that lists
    items) and keep `has_*` set. That also cleans up old saves with no migration; check that
    first. If a migration turns out to be needed, tell me before changing the save format.
  - Done when: opening the shrine removes the Shrine Key from the Pause list, opening the big
    door removes the Croak Key, a reload keeps it that way, a save from before the fix shows
    no leftover keys, Grandpa and the farmer still say the right lines, and lint and tests
    pass (add a test for the rule).
  - **Fixed** (2026-12-18, branch `fix/used-keys`): an item's `usedUpBy` in ITEMS names the
    flag of the lock it opens, and `listedItems` (`src/core/GameState.ts`) leaves it off the
    Pause list once that flag is set. `has_*` flags and the inventory are unchanged, so no
    save migration. Checked with a test save, then play-tested (2026-12-26).

---

## Phase 0 — Setup (one time)
- [x] Claude Pro + Claude desktop app (Code tab)
- [x] Git for Windows
- [x] Claude Code CLI installed (`%USERPROFILE%\.local\bin\claude.exe`)
- [x] PixelLab MCP connected to the project (`mcp list` shows ✓ Connected)
- [x] Regenerate PixelLab API key and re-add it (old one was shared in a screenshot)
- [x] Node.js LTS installed (nodejs.org), then restart the Claude app
- [x] Tiled map editor installed (mapeditor.org)
- [x] GitHub repo created (can be empty)
- [x] Project folder `C:\Users\wupin\Games\tanner-and-oliver` contains:
      `CLAUDE.md`, `docs/STORY.md`, `docs/ART.md`, `docs/ROADMAP.md`, `assets-source/`

---

## Phase 1 — Characters (PixelLab)
Make each character's base sprite first, approve it, then the animations.
Save everything under `assets-source/<character>/<animation>/` as PNG.

| Character | Size | Base | Armed version | Animations |
|-----------|------|------|---------------|------------|
| Tanner | 32x32 frame | [x] | [x] | [x] |
| Oliver | 32x32 frame | [x] | [x] | [x] |
| Morty Muks | 32x32 | [x] | — | [x] |
| Grandpa Bramble | 32x32 | [x] | — | [x] |
| Pip | 32x32 | [x] | — | [x] |
| Villagers (baker, farmer, shopkeeper) | 32x32 | [x] | — | [x] |
| Chicken | 16–32 | [x] | — | [x] |
| Slime (green) | 16x16 | [x] | — | [x] |
| Gloom slime (recolour) | 16x16 | [x] | — | [x] |
| Thorn snapper | 16x16 | [x] | — | [x] |
| Puffshroom | 16x16 | [x] | — | [x] |
| Dusk bat | 16x16 | [x] | — | [x] |
| Rock beetle | 16x16 | [x] | — | [x] |
| Crystal bat | 16x16 | [x] | — | [x] |
| Fog wisp | 16x16 | [x] | — | [x] |
| Storm puff | 24x24 | [x] | — | [x] |
| Bosses (King Croakwart, Rocktopus, Gloom Knight) | 32–96 | [ ] | — | [ ] |

Done extras: Morty's magic bolt and reflected bolt (16x16, 4 frames) with 32x32 glow
sprites; Morty's poof (pack smoke recoloured) and defeated (hand-edited).
Villager and Morty animations: idle 4 / walk 6 / talk 4 (villagers); Morty float-idle,
float, cast-spell, hurt, poof, summon-gloom, grumpy-stomp; south only: defeated, happy.

Slime done (idle 4 / move 4 / hurt 2, south only) plus a Gloom slime recolour.
Thorn snapper done (turtle; S/E/N + mirrored W: idle 4 / walk 6 / snap 4 / hide 3 / hurt 2;
south only: flipped 4 / flip back 3; in the game since Dungeon 1 step 10, the hurt frames
aren't used: it's only hurt lying on its back).
Puffshroom done (south only: idle 4 / walk 7 / hurt 5 / puff 7) and its spore cloud (5 frames,
hand-painted, dithered); in the game since Dungeon 1 step 10.
Chicken done (16x16 white hen; S/E/N + mirrored W: idle 4 / walk 4 / run 4; south only:
caught 2 / cough up the key 4) plus a brown hen recolour (Wood ramp).
Enemies: the roster, behaviour and areas are in the Enemies section of docs/STORY.md. Check
the packs first (Super Retro, Redshrike; recolour outlines to ART.md), otherwise make
them in PixelLab.

Boys' animations: unarmed idle 4 / walk 6; armed idle 4 / walk 6 / sword 5 /
shield block 2 / hurt 2 / item throw 3 / Tanner push 4 or Oliver dash 3;
south only: item get 1 / swap spin 4. Directions: S, E, N, mirror E → W.

Tip: generate the walk first and check it before spending credits on the rest.

---

## Phase 2 — Asset packs
Download, **Extract All** into `assets-source/packs/<pack-name>/`, keep license files.
**Main tile source since December 2026: the Super Retro packs** (World, Ranch, Odyssey;
see Phase 4.5 and `docs/asset-catalog.md`). The packs below are fallbacks.
- [x] Zelda-like tilesets and sprites — ArMM1998 (OpenGameArt) → fallback; only a few
  leftover tiles in use (test rooms, Pinebrook's fountain and hen coop)
- [x] Ninja Adventure — Pixel-boy (itch.io) → retired; nothing from it is in the game now
- [x] 16x16 DungeonTileset II — 0x72 (itch.io) → dungeon props, tower
- [x] PVFX Foundry — nerijs (itch.io) → magic and boss effects
- [x] RPG Audio — Kenney (kenney.nl) → sound effects
- [x] RPG enemies (updated) — Redshrike (OpenGameArt, CC-BY 3.0) → slimes, mushroom
  enemies, flame skulls (gloom wisps), armoured knight; recolour outlines to ART.md
- [x] Top down dungeon tileset — Buch (OpenGameArt, CC-BY 3.0) → was for Dungeon 3
  Cloud Tower; not used (2026-12-31: the tower uses the Dungeon pack kit)
- [x] Public Pixel Font — GGBotNet (CC0) → dialogue and HUD text (8px grid); replaced by
      Jersey 15 (Google Fonts, OFL) for all text on 2026-12-17
- CC-BY packs need their authors named in the game credits (see LICENSES.md).
- Avoid the free versions of Mystic Woods and Sprout Lands (no redistribution).

---

## Phase 3 — Foundation
### 1. Project setup
- [x] "Set up the project described in CLAUDE.md: Vite, TypeScript, Phaser 4, Vitest,
  ESLint, the GitHub Pages workflow, and a .gitignore that excludes assets-source/,
  node_modules/ and dist/. Show me the plan first."
- Done when: `npm run dev` opens a blank game in the browser and `npm test` passes.

### 2. Import art
- [x] "Look through assets-source/. Turn the character animations into sprite sheets in
  public/assets/sprites/ using the naming rules in docs/ART.md. Pick the tiles from the
  packs that fit ART.md and copy them to public/assets/tilesets/. List every pack's
  license in public/assets/LICENSES.md. Show me the plan first."
- Done when: sprite sheets and tilesets are in `public/assets/` with correct names.

### 3. First test room
- [x] "Build a small test room in Pinebrook Village: grass, a path, a few trees and a
  house. Tanner walks around with his walk and idle animations in 4 directions, collides
  with trees and the house, and the camera follows him."
- Done when: Tanner walks smoothly, faces the right way and can't walk through things.

### 4. First deploy
- [x] "Connect this project to my GitHub repo [repo URL], push it, and set up GitHub
  Pages so the game is playable at a link. Tell me any settings I need to change on
  GitHub."
- On GitHub: Settings → Pages → Source: **GitHub Actions**.
- Done when: the game loads from the GitHub Pages link on PC and phone.

---

## Phase 4 — Core systems (one per session)
- [x] 5. **Swap and follow:** "Add swapping between Tanner and Oliver with one button.
  The other boy follows the leader. Oliver moves a bit faster."
- [x] 6. **Touch controls:** "Add on-screen touch controls for phones and tablets:
  a joystick, an attack button, an item button and a swap button."
- [x] 7. **Combat:** "Add the sword attack with hitboxes, one slime enemy that wanders and
  chases, knockback, invulnerability flicker, and the hearts HUD. Enemies poof into
  sparkles when defeated."
- [x] 8. **Dialogue:** "Add the dialogue box from ART.md with speaker portraits. Grandpa
  Bramble stands in the village and says a few lines when the player presses interact."
- [x] 9. **Rooms:** "Load maps from Tiled (.tmj) and add room transitions through doors and
  path edges with a fade, using spawn points."
- [x] 10. **Items, flags, save:** "Add the inventory, world flags and save/load in
  localStorage as described in CLAUDE.md, with a version field. Add a chest that gives
  an item and stays opened after reloading."
- [x] 11. **Character abilities:** "Add Tanner pushing heavy blocks and Oliver's dash,
  each with a small test puzzle."
- [x] 12. **Darkness and lantern:** "Add dark rooms: blocked without the lantern, and a
  light circle around the active boy with it. Torches add light."

---

## Phase 4.5 — Asset switch
- [x] Download the Super Retro World packs and unzip each into assets-source/super-retro-world/
- [x] Catalog the new packs (docs/asset-catalog.md, docs/asset-needs.md)
- [x] Import the Exterior and Nature Dungeon tiles (convert autotiles, set cliff collision,
  update LICENSES.md). Done twice: whole sheets in pack colours (PR #30, never used by a map,
  dropped when the old tilesets were retired) and palette-snapped picks for Pinebrook
  (`tiles-exterior`, `tiles-market`, `tiles-ranch`), the approach every map now uses
- [x] Rebuild Pinebrook with the new tiles and test it on my phone (same objects, doors and
  layout; Grandpa lives in a log cabin; approved and tested on a phone, merged in PR #33)
- [x] Convert the other maps, then retire the old tilesets and clean up LICENSES.md
  - Every map is converted: treehouse, treehouse yard, Whispering Woods, the Hero's Shrine
    rooms, Grandpa's house and the prologue storm (relaid to match the world plan: sea to
    the north, Lighthouse Hill over the village's north-east corner).
  - Old tilesets retired and LICENSES.md tidied. Kept: `tiles-overworld` (the village's
    fountain and hen coop, and the test rooms), `tiles-trees` and `tiles-cave` (test rooms
    only; they can go with the test rooms once Quest 2 moves the lantern to Pip).

---

## Phase 4.6 — World layout v2 (docs/plans/overworld.md, handoff in docs/plans/overworld-handoff.md)
One session each, in this order. Maps are changed in Tiled (Claude Code gives the steps).
- [x] Session 1: docs to the v2 layout (overworld.md, CLAUDE.md, STORY.md, TRILOGY.md,
  this file, ART.md "Making maps look 3D")
- [x] Session 2: overworld.md points at `overworld-v2.png`; `overworld-plan.png` deleted (no
  script made it). The first sketch, `assets-source/maps/overworld.tmj` (local only), is
  not read by the game or the tests, so it was left as it was
- [x] Session 3: `treehouse-yard` rebuilt as 1x2 (20x22), same tutorial order, drafted by
  `assets-source/maps/treehouse-yard-1x2.py`; `tests/world.test.ts` puts it at x 20 until
  Session 4
- [x] Session 4: the village's `north-edge` moved to map x 4-7 (a new short path) and the
  woods' `south-edge` to x 24-27 (the trail jogs east), by targeted edits
  (`assets-source/maps/world-v2-doors.py`); the layout is data in `src/data/world.ts` and
  `tests/world.test.ts` checks it at the v2 positions
- [x] Build `farm-fields` (1x2) with its `south-edge` and `west-edge`; add the village's
  `north-edge-farm` and the woods' `east-edge`; move the chicken chase there from the
  village (the trigger keeps its flag, so saves from partway through Quest 1 finish it)

---

## Phase 4.7 — Outdoor style (docs/plans/overworld-style.md; rules in ART.md "Outdoor areas")
Every outdoor map redrawn after the Super Retro World samples (look C, "terraced"). Each map
gets a preview picture to approve first; its doors, objects and puzzles stay where they are.
- [x] Style rules and plan
- [x] New tiles at the end of `tiles-outdoors`: `Woods` terrains (path, forest floor), shaded
  ground, sprouts, earth terrace with straight ends and stairs, boulders without grass
- [ ] Light rays: a map property and an overlay drawn by the game
- [ ] Whispering Woods
- [ ] Treehouse yard
- [ ] Pinebrook Village
- [ ] Farm fields

New areas (Firefly Meadow, Lighthouse Hill and the rest) are built in this style from the start.

---

## Assets to replace and to make (keep this up to date)
The full list, grouped by the step that first needs each asset, is
`docs/plans/assets-todo.md`. Every session that adds, replaces or finishes art updates it.
Rules (CLAUDE.md): read ART.md first, search every Super Retro World pack before drawing or
using PixelLab, record the pick in `docs/asset-needs.md`, snap picks with `build.py`.

**To replace** (in the game now as code placeholders or old stand-ins):
- Coin, heart drop, drop shadow, touch button icons.
- Dialogue portraits: 16x16 face crops now; ART.md wants 32x32 or 48x48 portraits.
- The boys' sword swing shows only 5-8 px of blade: redo the frames or add a slash effect.
- Pinebrook's fountain and hen coop (old `tiles-overworld`, the last old tiles on a real map).
- The test rooms' gaps (drawn in code).
- The test rooms and their old sheets (`tiles-overworld`, `tiles-trees`, `tiles-cave`):
  delete them once Quest 2 moves the lantern to Pip.
- Particles (sparkle, leaf) are tinted code patterns: fine for now, revisit in step 23.

**To make** (new, by step; details in `docs/plans/assets-todo.md`):
- Step 15, Dungeon 1: a soft glow on a lit orb. Done: King Croakwart, his shockwave ring
  (drawn in code), the heart container (Exterior pack), the Glow Stone icon and the HUD's
  key icon.
- Step 16, Quest 2: done (meadow and hill tiles, blue dusk, firefly). Moved on: Pip's
  lighthouse interior (step 20); a better lantern is on the polish list.
- Step 17, Dungeon 2: mine tiles (no pack match), mine cart, cracked wall and bombable
  boulder, bombs and explosion. Done and in the game: bombs (icon, lit bomb, explosion), rock beetle (and its broken
  shell), crystal and dusk bats, Gloom slime and the small one, Rocktopus (PixelLab Custom
  characters, `assets-source/rocktopus/`: body, three rock plates, tentacle, pebble and ink).
- Step 18, Foggy Pass and Foggy Peak: trail tiles (the cliffs are done: slate and earth kits in
  `tiles-outdoors`), fog wisp, drifting fog.
- Step 19, Dungeon 3: done (the tower's tiles, gates, statue, crystal, cloud floor, storm puff,
  Gloom Knight, portrait and pantry: `tiles-tower` inside and `tiles-cloud-tower` outside).
- Step 20, Ending: festival decorations, fireworks, the pirate ship and compass piece, credits.
- Steps 21-23, Polish: title art and logo, pause menu, HUD item box, music, sound effects,
  ambient flower and grass sway, additive glow sprites.

---

## Phase 5 — The story (follow docs/STORY.md)
Make maps in Tiled (or ask Claude Code to draft them), then ask Claude Code to build
each part. Check the gating rules in STORY.md every time. Where each outdoor area sits, and
the names of every door, spawn and gate between areas, are fixed in `docs/plans/overworld.md`.
- [x] 13. Prologue: storm cutscene, treehouse, tutorial
- [x] 14. Quest 1: runaway chicken, Shrine Key, Hero's Shrine, sword and shield
- [x] 15. Dungeon 1: Thornroot Hollow + boomerang + King Croakwart (build order in docs/plans/dungeon-1.md §8)
  - [x] Steps 1 to 12b: features, rooms 1 to 5, and walls with thickness (earth slab caps)
  - [x] Step 12c: restyle rooms 1 to 5 in the Dungeon pack's sample-room kit, warm brown
    (ART.md "Dungeon rooms"; plan in docs/plans/dungeon-style.md), with the chained door
  - [x] Woods entrance: an animated thorn bush (PixelLab, `thorn-bush` sheet) blocks the
    Thornroot Hollow archway until the sword cuts it, and the archway's missing middle
    tiles are back (PRs #76, #77)
  - [x] Step 13, room 7 (Snapper Hall), and the hub's north door to it
  - [x] Step 13, room 6 (Lily Island), and room 7's west door and east key door
  - [x] Step 13, room 8 (Bramble Bridge, the Croak Key), and room 7's east door
  - [x] Step 14: King Croakwart (brain, drawing, test room) and room 9 (his pond)
  - [x] Steps 15 and 16: the ending (defeat scene, Glow Stone 1, heart container, the
    exit tunnel to the woods, Grandpa's new lines) and docs
  - [x] A full playthrough from the woods, on PC and on a phone
- [x] 16. Quest 2: Firefly Meadow, Pip, the Lantern (build order in docs/plans/quest-2.md §6)
  - [x] Build step 1: Gloom fog walls
  - [x] Build step 2: `firefly-meadow`, `lighthouse-hill` (with Pip) and the village's `east-edge`
  - [x] Build step 3: fireflies, the HUD count and the meadow's blue dusk
  - [x] Build step 4: Pip gives the jar and the lantern; the lantern leaves the test room
  - [x] Build step 5: the storm cutscene's scenery is built from the real maps (no rowboat)
  - [x] Build step 6: docs
  - [x] A full playthrough from the end of Dungeon 1, on PC and on a phone
- [x] 17. Dungeon 2: Gloomstone Mines + bombs + Rocktopus (finished 2026-12-21)
  - Maps: `glimmer-lake` (2x2) and the dark `mines-trail` (2x2, with `mines-door`)
  - Plan: `docs/plans/dungeon-2.md` (approved 2026-12-18; build order in §8)
  - [x] Build step 1: pick the Item button's item on the Pause screen (save version 6)
  - [x] Build step 2: bombs, cracked walls and boulders, bomb drops (`test-bombs`; art in code)
  - [x] Build step 3: crumbling floor (`test-crumble`; art in code)
  - [x] Build step 4: mine carts, rails, points and levers (`test-carts`; art in code)
  - [x] Build step 5: enemies: Gloom slime split, rock beetle, crystal and dusk bats
    (`test-enemies-2`, `test-enemies-2-dark`)
  - [x] Build step 6: art. Done: `tiles-gloomstone` (mine wall sections and the kit in
    Stone), crystal cluster looks (`test-crystals`), rails, cart and lever (pack art), pegs for
    gates inside a room (painted; mines and Thornroot colours), bombs (icon, lit
    bomb and explosion, PixelLab draft repainted). Crumbling floor done (PixelLab, on the mine slab); cracked wall done (the `broken`
    wall section, cracked look `mine_wall`, `test-cracked`); timber and rail bumpers done
    (PixelLab; timber tiles in `tiles-gloomstone`, bumpers drawn past each rail end)
  - [x] Build step 7: getting there: `glimmer-lake` and the dark `mines-trail` imported
    (`import-d2-trail.py`), the meadow's fog out, the trail's boulders and north fog, dusk bats
    at the lake. `mines-door` comes with room 1 (step 8)
  - [x] Build step 8: rooms 1 to 5 (`gloomstone-gate`, `-junction`, `-carts`, `-crumble`,
    `-depot`; drafted by `gloomstone-srw.py`), to the bombs
  - [x] Build step 9: rooms 6 to 10 (`gloomstone-storeroom`, `-beetles`, `-gallery`,
    `-switchback`, `-shaft`), to the Tentacle Key
  - [x] Build step 10: Rocktopus (brain, PixelLab art, `test-boss-2`)
  - [x] Build step 11: room 11 (`gloomstone-cave`), the shared boss ending, Glow Stone 2, the
    heart container, the tunnel out, Grandpa's and Pip's lines
  - [x] Build step 12: docs, then a full playthrough from the lantern (checklist in
    `docs/plans/dungeon-2.md` §8), played through on PC 2026-12-21
- [x] 18. Foggy Pass and Foggy Peak (finished 2026-12-26)
  - Plan: `docs/plans/foggy.md` (approved 2026-12-21; build order in §6)
  - Maps: `foggy-pass` (2x1, bomb boulders and fog wall on its south crossing) and the dark
    `foggy-peak` (2x1, with `tower-door`)
  - [x] Build step 1: both maps in (`import-foggy.py`), the trail's fog lifts with `d2_cleared`,
    the tower door is a sign until step 19 (a door since 2027-01-01), arrival lines
  - [x] Build step 2: fog wisp (`test-wisp`; placeholder art drawn in code)
  - [x] Build step 3: mist on the pass (look B, Gloom haze)
  - [x] Build step 4: art (the wisp, a PixelLab mist swirl; the drifting fog, pack clouds in Gloom purple at 2x)
  - [x] Build step 5: enemies placed, the peak's fog door, lines
  - [x] Build step 6: docs
  - [x] A full playthrough from the end of Dungeon 2, on PC and on a phone (checklist in
    `docs/plans/foggy.md` §6)
- [ ] 19. Dungeon 3: Morty's Cloud Tower, Gloom Knight, Morty Muks (3 phases)
  - Plan: `docs/plans/dungeon-3.md` (approved 2026-12-31; build order in §8)
  - [x] Build step 1: the shield, magic bolts, bolt statues, storm crystals (`test-shield`)
  - [x] Build step 2: storm puff (`test-enemies-3`)
  - [x] Build step 3: cloud floor, relightable torches, the Gloom coming and going (`test-cloud`)
    - [ ] Try blocking on a phone: is turning to face a bolt with the joystick fair?
  - [x] Build step 4: art
    - [x] The tower's look (A, "Gloom purple", grey edge cloud on the roof only) and `tiles-tower`
    - [x] Gates, pegs, violet chained doors, bolt statue, storm crystal (`test-shield`)
    - [x] Storm puff (look B, "bolt tail") and cloud floor
  - [x] Build step 5: the peak's door, rooms 1 to 6 and the pantry (`tower-srw.py`), played
    through on PC 2027-01-01
    - [ ] Try them on a phone (blocking, the cloud dashes, the crossfire's timer)
  - [x] Build step 6: the Gloom Knight
    - [x] How he fights (`test-boss-3`)
    - [x] His art: look B, "horns and plume" (PixelLab)
  - [x] Build step 7: rooms 7 to 10, the dark floor and the landing over it
    (`tower-dark-srw.py`), played through on PC by script 2027-01-01
    - [ ] Try them on a phone (pulling the bookcase, the knight in his own hall)
  - [x] Build step 8: rooms 11 to 13, the storm works, the hat attic (Hat Key) and Morty's room
    (`tower-works-srw.py`), played through on PC by script 2027-01-01
    - [ ] Try them on a phone (the cloud dash and the bounced bolt in the works)
  - [x] Build step 9: Morty Muks, how he fights (`test-boss-4`), and the `heart` pickup
    - [ ] Try him on a phone (the dark third most of all: torches and slimes)
  - [x] Build step 10: the roof (`tower-roof`), his ending, Glow Stone 3, Grandpa's and Pip's
    lines, played through on PC by script 2027-01-01
  - [ ] Build step 11: play the whole tower through on PC and on a phone
- [ ] 19b. Optional areas (after step 17, so the cove's bomb secret works): `pebble-cove`
  (1x2: Grandpa's rowboat, crabs, tide-pool puzzle, `sea-cave-door`) and `morty-lookout`
  (1x2: telescope, unsent invitations)
  - [x] Build step 1: both maps in (`import-cove-lookout.py`), the hill's bridge open, arrival
    lines, the rowboat, telescope and book to look at
  - [x] The beach between the cove and Firefly Meadow is open all the way along
    (`cove-meadow-beach.py`)
  - [x] Plan for the rest: `docs/plans/coast.md` (approved 2026-12-28 with the recommended answers)
  - [x] Plan step 1: crabs and gull (`critter` objects), the message in a bottle
  - [x] Plan step 2: heart pieces (pickup, count, banner, Pause screen; `test-heart`)
  - [x] Plan step 3: the cove's tide-pool puzzle (sandbars, driftwood, orb, rope bridge, 30 coins)
  - [x] Plan step 4: the lookout's puzzle (boulder, plate, pegs, rotten planks, first heart piece)
  - [x] Plan step 5: the sea cave behind the cracked rock (`sea-cave`: bombs, second heart piece)
  - [x] Plan step 6: a playthrough on PC (2026-12-31, with a team that had bombs)
  - [ ] Plan step 6: a playthrough on a phone (dashes over the water and the planks with touch)
- [ ] 20. Ending: festival cutscene and credits
  - [ ] Plan: `docs/plans/ending.md` (approved 2027-01-01)
  - [x] Plan step 1: Pip takes the stones and the lamp is lit (cutscene `lamp_lit`)
  - [x] Plan step 2: the festival map and everybody's lines (look C, lantern night)
  - [x] Plan step 3: fireworks and the boys' argument
  - [ ] Plan step 4: credits
  - [ ] Plan step 5: after the credits (ship, compass piece)
  - [ ] Plan step 6: the valley afterwards
  - [ ] Plan step 7: a playthrough of the ending on PC and a phone

Prompt pattern: "Build [part] following docs/STORY.md and docs/ART.md. Show me the plan
first, then build it in small steps."

---

## Phase 6 — Polish
- [ ] 21. Title screen and pause menu. Game name is decided: "Tanner & Oliver: Into the Gloom"
  (trilogy titles in docs/STORY.md and docs/TRILOGY.md). Title screen art is in; the pause menu is left
- [ ] 22. Music and sound effects
- [ ] 23. Effects pass: glow, particles, hit flash, screen shake (see ART.md)
- [ ] 24. Playtest with the kids; write down everything that's confusing or too hard
- [ ] 25. Fix the playtest list, one item per session
- [ ] 26. Final deploy and share the link

Later ideas (not scheduled yet):
- Big Bomb Bag: an optional, hidden item quest after Dungeon 2 whose reward holds 20 bombs
  instead of 10 (row in STORY.md's items table). The bag size is already its own counter,
  `bomb_max` (`BOMB_MAX_COUNTER` in `src/data/bombs.ts`), so the reward only raises it.
