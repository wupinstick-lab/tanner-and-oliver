# CLAUDE.md — Tanner & Oliver: Into the Gloom

A 2D top-down adventure game in the style of classic Zelda / Stardew Valley:
tile-based overworld, rooms/areas connected by transitions, real-time
movement and combat, NPCs with dialogue, inventory, and save/load.

---

## Game overview

Best friends Tanner and Oliver (both 9, both playable, swap with one button) set out
to recover three Glow Stones stolen by the grumpy wizard Morty Muks. They find a
sword and shield, then a lantern for dark areas, and clear three dungeons.
Tanner is strong (pushes blocks, heavy hits); Oliver is fast (dash, timed puzzles).
Tone: funny and kid-friendly.

Full story, characters, areas, items, quest order and world flags: see `docs/STORY.md`.
Read it before writing dialogue, quests, NPCs, items or new areas. Item gating rules
in STORY.md must never be broken.

---

## Stack

- Engine/framework: Phaser 4 (browser game, WebGL)
- Language: TypeScript (strict mode)
- Build tool: Vite
- Physics: Phaser Arcade Physics
- Map editor: Tiled, exported as JSON (.tmj) into `/public/assets/maps`
- Tests: Vitest (for game logic that doesn't need the renderer)
- Hosting: GitHub Pages, deployed by GitHub Actions on push to `main`
- Target resolution: 320x180 internal, scaled with integer scaling, `pixelArt: true`
- Tile size: 16x16 px
- Target framerate: 60 FPS; use `delta` for all movement and timers

## Commands

- Install: `npm install`
- Run game (dev server): `npm run dev`
- Run tests: `npm test`
- Type-check + lint: `npm run lint` (runs `tsc --noEmit` and ESLint)
- Build: `npm run build` (output in `/dist`)
- Preview production build: `npm run preview`

After every change, run `npm run lint` and `npm test` before saying it's done.
Use Phaser 4 APIs. If unsure whether an API changed from Phaser 3, check the docs
instead of guessing.

## Deployment (GitHub Pages)

- `vite.config.ts` sets `base: '/tanner-and-oliver/'` so asset paths work on Pages.
- Load all assets with relative paths from `/public/assets`, never absolute `/assets/...`.
- Files loaded in PreloadScene get `?v=<build id>` (`src/core/assetVersion.ts`), so a new build
  never runs with maps or art the browser kept from an old one.
- `.github/workflows/deploy.yml` builds and publishes `/dist`. Don't edit it unless asked.
- The game must work in desktop browsers and on phones/tablets (touch controls).

---

## Project structure

```
/public/assets
  /sprites /tilesets /audio /fonts /maps   (Tiled .tmj files go in /maps)
/src
  main.ts      Phaser game config
  /scenes      Boot, Preload, Title, World, UI (HUD runs as a parallel scene), Pause
  /core        state machine, room manager, save system, event bus
  /entities    player, enemies, NPCs, projectiles, pickups
  /components  reusable behaviour: health, hitbox, hurtbox, movement, interactable
  /systems     combat, inventory, dialogue, quests, day/night, audio
  /ui          HUD, menus, dialogue box, inventory screen
  /data        JSON/TS data: items, enemies, dialogue, quests, loot tables
/tests
```

Put new code where it belongs in this structure. Don't create new top-level folders without asking.

---

## Architecture rules

- **Data-driven content.** Items, enemies, dialogue, quests and shop stock live in `/data`,
  not hard-coded. Adding an item should not require touching logic code.
- **Composition over inheritance.** Entities are built from components (Health, Hitbox,
  Movement, Interactable). Keep inheritance at most 2 levels deep.
- **Game state machine.** Top-level states: `Title, Playing, Paused, Dialogue, Inventory,
Cutscene, Transition, GameOver`. Input is routed by the current state only — e.g. the
  player cannot move or attack during `Dialogue` or `Transition`.
- **Events/signals for decoupling.** Systems talk through an event bus/signals
  (`item_collected`, `enemy_died`, `room_entered`, `dialogue_finished`), not direct references
  across systems.
- **One source of truth for player state.** HP, inventory, gold, flags, position and
  quest progress live in a single `GameState`/`PlayerData` object that the save system serialises.
- **World flags.** Persistent world changes (chest opened, boss beaten, door unlocked) are
  stored as named flags in `GameState.flags`, never as booleans scattered on objects.

## Gameplay conventions

- Movement: 8-directional, velocity-based, normalised diagonals (no faster diagonal movement).
- Facing: 4 directions (up/down/left/right) for sprites and interaction checks.
- Collision: tile collisions from the map's collision layer; entities use separate
  **hitbox** (deals damage) and **hurtbox** (receives damage) shapes.
- Damage: on hit → apply knockback, then 0.5–1.0s invulnerability (`INVULNERABLE_MS` in `src/data/constants.ts`) with sprite flicker.
- Y-sorting: draw entities sorted by their feet (bottom Y) so they overlap correctly.
- Room transitions: player enters a trigger → state `Transition` → fade/scroll → load the
  next room → place player at the matching spawn point → state `Playing`.
- Interaction: one "interact" button; checks the tile/entity in front of the player's facing.
- Camera: follows player, clamped to room bounds, pixel-snapped (no sub-pixel jitter).

## Art style

- Detailed 16-bit pixel art like A Link to the Past / Blossom Tales, with soft cozy
  colors and gentle glow effects inspired by Minishoot' Adventures.
- 16x16 tiles; characters about 16x24 inside 32x32 frames; light from top-left.
- Sprite sheets: one row per direction (down, left, right, up), PNG + JSON.
- Use only the palette and techniques in `docs/ART.md`. Read it before adding or
  changing any art, effects or UI.
- **Before making or choosing any art** (tiles, objects, enemies, effects), search every
  Super Retro World pack via `docs/asset-catalog.md` and its pages in `docs/catalog/`.
  Record the best match (or "no match") in `docs/asset-needs.md`. Snap chosen pieces with
  `assets-source/tilesets/srw/build.py`; only draw or use PixelLab when no pack fits.
- Never scale or rotate sprites by non-integer amounts; keep `pixelArt: true` and
  `roundPixels: true`.

## Map conventions

- **Before creating or resizing any map, read `docs/plans/overworld.md`.** It fixes where
  every area sits in the world, its map key, and the names of its doors, spawns and gates.
  Build the map to match it (edge crossings must line up with the neighbouring maps). The
  same layout is data in `src/data/world.ts` (`WORLD_AREAS`, `WORLD_CROSSINGS`), checked by
  `tests/world.test.ts`; change both together.
- Layers (bottom → top): `Ground`, `Decor`, `Collision`, `Objects`, `Above` (drawn over player).
- Spawn points, doors, chests, NPCs and triggers are placed as objects in the `Objects`
  layer with properties (`target_map`, `target_spawn`, `flag`, `item_id`, `dialogue_id`).
- Never edit map files by hand-rewriting the whole file. Make targeted changes or ask me
  to do it in the editor.

### Map sizes

- One screen = 20x11 tiles (320x176 px at 16x16 tiles).
- Keep every map a whole number of screens wide and tall.
- Dungeon rooms: 1 screen (20x11), fixed camera.
- Interiors (houses, shops, caves): 1 screen or smaller.
- Pinebrook Village: 3x2 screens (60x22 tiles).
- Overworld areas: 2x2 screens (40x22 tiles), except the treehouse yard, farm fields,
  Pebble Cove and Morty's lookout (1x2, 20x22) and Foggy Pass and Foggy Peak (2x1, 40x11).
- The whole world is 10x5 screens (200x55 tiles); positions in `docs/plans/overworld.md`.
- Boss rooms: 1–1.5 screens.
- Dungeon sizes: about 8, 12 and 15 rooms (dungeons 1, 2 and 3).

## Save system

- Save format: JSON in `localStorage` (key `tanner-and-oliver-save`) with a `version` field.
- Wrap all `localStorage` reads/writes in try/catch; the game must still run if storage fails.
- If you change what's saved, bump `version` and add a migration so old saves still load.
- Never break existing save files without telling me first.

---

## Code style

- TypeScript strict mode; no `any` unless unavoidable (and commented why).
- Prettier + ESLint formatting.
- Names: `PascalCase` classes/scenes, `camelCase` variables and functions,
  `UPPER_SNAKE` constants, `kebab-case` asset file names.
- Keep pure game logic (damage, inventory, quests, save data) out of Phaser classes
  so it can be unit-tested with Vitest.
- No magic numbers: speeds, damage, timers and sizes go in constants or `/data`.
- Small functions; one job each. Comment _why_, not _what_.
- Frame-rate independence: multiply movement/timers by delta time.

## Do NOT

- Do not rewrite or reorganise working systems unless I ask.
- Do not rename files, classes, signals, or data keys without listing every reference you'll update.
- Do not add new libraries/plugins without asking.
- Do not delete or regenerate assets, maps, or save files.
- Do not change the input map, resolution, or tile size.
- Do not leave debug prints, test hacks, or commented-out code behind.
- Do not claim something works unless you ran it or its tests.

## How to work in this repo

1. Before coding, read the relevant files and state a short plan (files to touch, approach).
2. Keep changes small and focused on the request. One feature per change.
3. After changing code: run the tests, then summarise what changed and how to test it in-game.
4. If something is ambiguous or would touch more than ~3 files, ask first.
5. If you find a bug unrelated to the task, mention it — don't fix it silently.
6. If you notice something cosmetic that works but looks off (an object that should be moved or swapped, odd spacing, a rough placeholder), don't fix it now. Add one line to docs/polish.md under Open and mention it in your summary. Puzzle pieces, collision and anything that blocks play are not cosmetic; fix those as part of the task.

---

## Current status

### Asset switch

We are switching from the old tilesets to the Super Retro World packs (Exterior and Nature
Dungeon first). The tiles are imported and Pinebrook is rebuilt and approved, so the freeze on
new maps, art and roadmap steps 15 to 19 and 23 is lifted. Build new maps with the Super Retro
World tiles; the old maps are still to be converted (ROADMAP Phase 4.5, last step), one at a
time in play order. Done: the treehouse yard (drafted by `assets-source/maps/treehouse-yard-srw.py`
the same way as Pinebrook; objects and the `tiles-treehouse` art kept). It uses a fourth snapped
sheet, `tiles-outdoors` (also made by `build.py`, so Pinebrook's tile ids did not move): a Grass /
Water corner terrain (deep water, 4-frame Tiled animation, water tiles `solid`), a `Hedge` corner
terrain laid over grass in Decor (colour 0 = no hedge; hedge tiles `solid`), the two ends of a
plank bridge (Dungeon pack; the east end is the west end mirrored, so its shadow falls left),
lily pads (Dungeon pack), and a stump, upright log, fallen log and bushes (Nature Dungeon pack).
`build.py` pieces can now be `flip`ped, and terrain sets can be animated, overlays or solid.
Whispering Woods is converted too (`assets-source/maps/whispering-woods-srw.py`, objects kept,
including the invisible collision round the back of the shrine): a thick tree border (rows two
tiles apart, so crowns in Above lie over the next row's trunks in Decor, never over another
crown), trees, logs, mushrooms and ferns inside. Its south trail is now as wide as the
village's north road; for world plan v2 it jogs east to a gap at map x 23-27, meeting the
village's new north path (`assets-source/maps/world-v2-doors.py`). The north trail stops under one border
tree, the one to take out for the Thornroot Hollow gap (Dungeon 1). New `tiles-outdoors`
pieces (appended, the yard's ids did not move): three green trees, a stump and log pile, a
log stack, roots, a hollow log and mossy boulders (Nature Dungeon), and mushrooms, glowing
mushrooms, ferns and bushes (Dungeon pack). Pack survey for the woods: the Ranch and Odyssey
trees and rocks only repeat these in colours further from ART.md; the Gigantic Tree roots
and vines, the Nature Dungeon hollow-tree archway and the Ranch light-ray overlays are kept
in mind for Thornroot Hollow and the effects pass. `tests/world.test.ts` checks the layout in
`src/data/world.ts` (from `docs/plans/overworld.md`): sizes, whole screens, no overlaps,
every crossing at least a screen of shared edge, doors lining up both ways, and no edge door
the plan doesn't list.
The Hero's Shrine rooms are in the dungeon style (ART.md "Dungeon rooms") since 2026-12-27:
look A, "white temple", with a few moss patches, picked from
`assets-source/maps/heros-shrine-kit-options.png` and drawn by `heros-shrine-kit.py` there
(edit the two maps in Tiled from now on). Same objects and puzzle. Their sheet `tiles-shrine`
has the Dungeon pack's sample-room kit at its end: walls in Stone, floor and statues a step
lighter (`build.py` pieces can be `recolour`ed after snapping), a pit (`drawn` false), light
niches, brazier columns with blue flames, praying statues by the pedestal, a blue rug and moss.
The older pieces before them (floor terrain, brick face, doorways, pillar, rune plates) are not
used by a map any more. The niches and flames shine through `glow` objects (`crystal`, the new
`glow_size` `large`): a room that isn't dark, dusk or misty draws its `glow` objects with
`entities/Glows.ts` alone (which Darkness uses for its glows too), with no darkness over it.
The treehouse is converted too (`assets-source/maps/treehouse-srw.py`; Objects and Collision
layers kept, plus the potted tree made solid): look B, "green walls", picked from three
mock-ups (`assets-source/maps/treehouse-srw-options.png`). Its own snapped sheet, `tiles-home`
(`build.py`, Interior pack): the room frame (the pack's cross-shaped outline, its white middle
made see-through), green wall panel top and bottom plus a plain fill, timber posts, plank floor,
a ladder going down (Dungeon pack), red rug, window, framed notice (the club rules), apple
crate (the snacks), red and blue cushions (walkable) and a potted tree. `build.py` pieces can
now `clear` pack colours and repeat one `flat` pixel row down a tile.
Grandpa's house is converted too (`assets-source/maps/grandpa-house-srw.py`; Objects kept,
Collision drawn afresh from the tiles' marks): look A, "log walls", picked from three mock-ups
(`assets-source/maps/grandpa-house-srw-options.png`, pieces from four packs). Its pieces were
added to `tiles-home` (the treehouse's tile ids did not move): log walls like his cabin outside
(Exterior pack), a green rug, the lit stone fireplace (Interior pack, cut with `shift`, since it
sits half a tile off the pack's grid), a bed, nightstand, bookshelf, potted plant, stove and
door mat (Exterior pack), a grandfather clock, armchair and cupboard (Interior pack). No map
uses `tiles-interior` any more. Some furniture is to be moved about later in Tiled.
The prologue storm is converted too, so every map is (`assets-source/maps/prologue-storm-srw.py`;
look A, "slate headland", picked from three mock-ups, `assets-source/maps/prologue-storm-srw-options.png`).
It was laid out afresh to agree with STORY.md, TRILOGY.md and the 2026-12-08 world plan
(`lighthouse-hill` at world x 92, over the village's north-east corner; the village side is
cliff, no crossing). World plan v2 moves the hill to x 60 (over the village's right screen)
and the rowboat to Pebble Cove. Since Quest 2 build step 5 the storm's map is no longer drawn
by hand: `assets-source/maps/storm/build_storm.py` copies the real farm fields, Lighthouse Hill,
village and Firefly Meadow into it where they sit in the world (60x44, world x 40-100, y 11-55),
merges their tilesets and places the cutscene's marks (the lamp is found from the lighthouse's
tiles); rerun it after changing those maps. `tiles-rowboat` is only used by Pebble Cove
now. What follows describes the old hand-drawn map. Top to bottom: the open
sea (the lighthouse beam sweeps it in the post-credits scene), the lighthouse on the high
coast with Grandpa's old rowboat tied to a jetty in a cove, the hill's dark slate rock face
cut by the path, Firefly Meadow, and two Pinebrook red houses on the village road. New
`tiles-outdoors` piece (appended, old ids did not move): `slate cliff` (Odyssey Exterior
"cliff style 2", a grassy rim over two rows of boulders). The Objects layer is kept; only the
lamp, Morty's spot beside it and the four window lights (each house's window and door glass)
moved. The map no longer uses `tiles-overworld`, `tiles-trees` or `tiles-cliff`.
Cliffs for ART.md "Making maps look 3D" (slate and earth, both picked from
`assets-source/maps/cliffs-srw-options.png`): two Super Retro Odyssey cliff kits appended to
`tiles-outdoors` (edges, faced and plain sides, corners, the earth front face, stairs, a low
bank over water, and copies of the face's bottom row and east side with the grass beside
them in shadow), plus hand-made `grass shadows` (the flat grass one ramp step darker:
foot, side, corner). How to paint with them: ART.md. `build.py` pieces can now be `shade`d
and a cell can be a list of layers, each snapped to its own ramps (grey stairs in an earth
face). Maps embed their tilesets, so `assets-source/maps/refresh-tileset.py` brings a map's
copy up to date (renumbering the tilesets after it); done for the treehouse yard, Whispering
Woods and the farm fields.
Old tilesets retired (Phase 4.5 done): `tiles-cliff`, `tiles-house-red`, `tiles-interior`,
`tiles-objects`, `tiles-water-ripple-anim` and `sprites/item-sword.png` are deleted, as are the
whole-sheet imports (see below). Three old sheets remain: `tiles-overworld` (Pinebrook's
fountain and hen coop, and the test rooms), `tiles-trees` and `tiles-cave` (test rooms only;
they can go with the test rooms, now that the lantern comes from Pip). LICENSES.md lists
only what is shipped, with a row for the Super Retro Odyssey pack (the slate cliff).

Source packs live in `assets-source/super-retro-world/` and are never committed. The packs
are catalogued (ROADMAP Phase 4.5, step 2): `docs/asset-catalog.md` (index, totals, duplicates,
skip list, book-two list, licence flags), one page per pack in `docs/catalog/`, contact sheets
in `assets-source/catalog/<pack>/`, and `docs/asset-needs.md` (each need: what we use today vs
the best pack match). Licence: the author confirmed the collection terms cover every pack (even
those with a fragment or no licence file): use and modify in the game, never resell or
redistribute the assets, and credit the authors (Gif, Noiracide, Romi) in the game credits.

Step 3 was done twice, by two sessions; the palette-snapped picks are the ones kept. Palette-snapped picks: `tiles-exterior`, `tiles-market` and
`tiles-ranch` in `public/assets/tilesets/`, each a PNG plus a Tiled tileset (`.tsj`) next to it.
Used by Pinebrook Village (step 4, done: approved and tested on a phone, PR #33): its tile layers
were drafted by `assets-source/maps/pinebrook-village-srw.py`, which kept the Objects layer
exactly as it was, put the houses on the same door tiles and filled Collision and Above from
the tiles' marks. The fountain and hen coop are still the old `tiles-overworld` tiles (no
match in the new packs), so the village still loads that sheet. Edit the village in Tiled
now; its embedded tilesets carry the terrains and marks. Made by `assets-source/tilesets/srw/build.py`
(local, like the other art scripts): it takes only the picked pieces, snaps every colour to the ART.md ramps (a piece can be limited to some
ramps: ground terrains, houses and the Ranch fence are), packs them into 16-column sheets and
writes preview PNGs and a colour report next to itself. Pieces are append-only, because maps
store tile ids. The `.tsj` files carry: a `Ground` corner terrain set (Grass, Dirt road, Cobble,
from the packs' 16-tile Godot autotiles, read via `free_template_ground.png`) for Tiled's
terrain brush; and tile properties `solid` (belongs in the Collision layer: walls, cliff faces,
trunks, fences, houses except the door tile) and `above` (belongs in the Above layer: tree
crowns, the stall roof, lamp tops). The game itself still only reads the map layers.
From the Nature Dungeon pack it has only the log cabin (Grandpa's house, at the end of
`tiles-exterior`).

Whole-sheet import (PR #30, dropped): the Exterior and Nature Dungeon sheets in pack colours
(`tiles-exterior-0..5`, `-terrain`, `-walls`, `-water`, `tiles-nature-*`) were never used by
a map and are deleted (whole unused pack sheets in the public repo come close to
redistributing the packs, which the licence forbids). Their script,
`assets-source/import/srw_import.py`, is still there locally; snap picks with `build.py`
instead. Phaser 4's WebGL tilemap layers play Tiled tile animations by themselves (the water
in `tiles-outdoors`). `tests/tilesets.test.ts` checks the picks' `.tsj` files.

Build plan and step-by-step checklist: `docs/ROADMAP.md`. Its "Assets to replace and to
make" section (details in `docs/plans/assets-todo.md`) lists placeholder art still in the
game and art still to make; update it whenever art is added, replaced or finished. Tick off steps there as
they're done, and keep this section in sync with it.

- Done: project setup (Vite, TypeScript, ESLint/Prettier, Vitest, Pages deploy);
  320x180 canvas, integer-scaled in device pixels; game state machine, event bus,
  GameState, save system with migrations; Title → World (+ UI HUD) → Pause scenes;
  test room (now a Tiled map, see Rooms); 8-way movement for both boys, follower boy, swap
  (Q/Tab), Y-sorting, camera follow; save on pause; first deploy (ROADMAP step 4): live at
  https://wupinstick-lab.github.io/tanner-and-oliver/ and loads on PC and phone.
- Touch controls (ROADMAP step 6, merged in PR #5 and deployed): `src/ui/TouchControls.ts`
  (run by UIScene) feeds the shared `TouchInput` (`src/core/TouchInput.ts`, read by
  `Controls`), so touch and keys trigger the same actions. Floating joystick on the left
  half, Attack/Interact/Item/Swap buttons and a top-right Pause button; layout in
  `src/data/touch.ts`, icons in `placeholderArt.ts`. Shown on touch-first devices or after
  any touch; hidden after any key press and outside Playing/Dialogue. Scaling snaps to whole
  *device* pixels (`src/core/screenFit.ts`), and touch devices held upright get a "Turn your
  phone sideways" screen (`src/ui/rotatePrompt.ts`).
- Combat (ROADMAP step 7, merged in PR #8): sword swing for the leader with a 14x14 hitbox in
  front (`systems/combat.ts`, numbers in `src/data/combat.ts`); Tanner hits for 2 with more
  knockback and a tiny screen shake, Oliver for 1. Attacking needs `has_sword`; with it the
  boys use their armed sheets. Slime enemy (`src/data/enemies.ts`, `src/entities/Slime.ts`,
  brain in `systems/slimeBrain.ts`): hops, chases the leader, white hit flash, knockback,
  sparkle poof on defeat (`enemy_died`). Touching a slime costs half a heart, knocks the
  leader back and gives `INVULNERABLE_MS` of flicker (only the leader can be hurt;
  `boy_hurt` event). Enemies share one shape (Dungeon 1 step 1): `src/entities/Enemy.ts`
  (`feet`, `hurtbox`, `canHurt`, `defeated`, `update`, `takeHit({ damage, knockback })`,
  `stop`, `destroy`); each `EnemyDef` has a `brain` (`ENEMY_BRAINS`; only `hopper` = `Slime`
  so far) and `entities/enemyFactory.ts` (`createEnemy`) picks the class, so WorldScene only
  knows `Enemy`. Touch and blade checks are pure (`harmfulTouch`, `bladeTargets` in
  `systems/combat.ts`). Drops (Dungeon 1 step 2): each `EnemyDef` names a `loot` table
  (`src/data/loot.ts`: chance of a heart or a coin, the rest is nothing; slime 20% / 30%).
  A beaten enemy may leave one where it stood (`entities/Drop.ts`); the leader walks over it
  to take it (heart = 1 heart, never past the maximum; coin = 1). Drops last
  `DROP_LIFETIME_MS`, blink for the last `DROP_BLINK_MS` and go with the room; not saved
  on pickup. Pure logic in `systems/loot.ts` (`rollLoot`, `collectDrop`, blink timing).
  The heart is an outlined 8x8 placeholder (`drop-heart` in `placeholderArt.ts`). At 0 hearts the team fades out and is revived at the spawn (placeholder
  until a Game Over screen). The test room has 2 slimes and the sword-and-shield pickup.
- Dialogue (ROADMAP step 8, merged in PR #13): conversations in `src/data/dialogue/` keyed by `dialogue_id`
  (lines have a `speaker` + `text`, or `byBoy` for the leading boy's own reply; optional
  `setsFlag` at the end). Pure logic in `systems/dialogue.ts` (`DialogueRunner`: typing,
  Interact reveals the line then advances; `wrapText`) and `systems/interaction.ts`
  (`talkTarget` box in front of the leader). `src/ui/DialogueBox.ts` (run by UIScene): navy
  box with cream border at the bottom, name tab, 32x32 portrait, bouncing "more" arrow (font: see
  Text below). Layout and speeds in `src/data/dialogueBox.ts`.
  Portraits are 16x16 face crops of the south idle frame at 2x (`src/data/speakers.ts`; swap
  in real art with `{ texture }`). World shows a "!" bubble over a talkable NPC the leader
  faces; Interact switches to `Dialogue` (boys and slimes freeze), the NPC turns to face the
  boy and plays its talk animation while its line types (`dialogue_started`,
  `dialogue_speaking`, `dialogue_finished` events). During Dialogue only the touch Interact
  button shows and a tap anywhere advances. Grandpa says `grandpa_intro` (no flag yet).
  Note: Phaser updates scenes top-down, so UIScene runs before WorldScene each frame.
- Input map: `src/data/input.ts` (WASD/arrows move, J/Space attack, K/E interact,
  L item (no effect until items exist), Q/Tab swap, Shift dash, Esc/Enter pause).
- Rooms (ROADMAP step 9): maps are Tiled `.tmj` files in `public/assets/maps/` (tilesets
  embedded, relative image paths), listed in `src/data/maps.ts` (tilesets per map, default
  spawn, `START_MAP`). Edit them in Tiled (installed at `C:\Program Files\Tiled`); never
  rewrite a map file by hand. Three maps, 20x11 each: `test-room` (the old code-built test
  room tile for tile: grass variants, autotiled path, the pack's house (brown roof; ART.md
  wants red, flagged), 4 trees, flowers, Grandpa, 2 slimes, the sword-and-shield), `test-room-east` (the
  path continues east; 1 slime) and `grandpa-house` (interior from `tiles-interior.png`, now `tiles-home`,
  entered through the house door). Objects layer types: `spawn` (name, optional `facing`),
  `door` (rectangle, `target_map` + `target_spawn`; a path edge is a thin door strip along the
  edge), `npc` (`character`, `dialogue_id`, `facing`), `enemy` (`enemy_id`), `pickup`
  (`pickup_id`). Pure logic in `systems/rooms.ts` (parse and check objects, `doorAt`,
  `resolveStart`, `spotBehind`). WorldScene builds the room from the map; walking into a door
  → `Transition`, freeze, fade out, `scene.restart({ arriveAt })` in the new room (UIScene
  keeps running), leader at the spawn facing its way, follower behind, fade in → `Playing`.
  Doors stay shut until the leader stands outside every door, and being knocked back into
  one doesn't count. A saved position that isn't walkable falls back to the room's default
  spawn, and so does any saved position in a room with a loose block (no `flag`): the block is
  back in its place after a reload and could cut the boys off (`resolveStart`). An unknown saved room starts at `START_MAP`. Defeat revives at the current room's
  default spawn. `tests/maps.test.ts` checks the real map files (whole screens, five
  layers, door targets exist, every door has a way back).
- Tanner/Oliver use real unarmed walk + idle sheets. Sheets/animations are listed in
  `src/data/sprites.ts`.
- Placeholder art in `src/data/placeholderArt.ts` is kept (boy and tile textures unused) until
  the real sprites are confirmed; the drop shadow still uses it.
- Character art (PixelLab, 32x32 frames, `#2a1e2e` outlines) is done and saved in
  `assets-source/<character>/<animation>/<direction>/frame_NNN.png` (west mirrored from east):
  Tanner and Oliver (unarmed + armed sets), Grandpa Bramble, Pip, baker, farmer,
  shopkeeper, Morty Muks (9 animations), plus Morty's 16x16 magic bolt, reflected bolt
  and their 32x32 additive glow sprites. Slime (PixelLab Custom character, south only,
  16x16 body in 32x32 frames, feet at row 25): idle 4 / move 4 / hurt 2 in
  `assets-source/slime/`, and a Gloom slime recolour (purples) in `assets-source/slime-gloom/`
  (not in the game yet). Thorn snapper (turtle, PixelLab Custom character, feet at row 24) in
  `assets-source/thorn-snapper/`: S/E/N/W idle 4 / walk 6 / snap 4 / hide 3 / hurt 2, south
  only flipped 4 / flip-back 3 (in the game since Dungeon 1 step 10; old plant design in `old/`). Runaway
  chicken (16x16 white hen, PixelLab Custom character, feet at row 25, feathers use the new
  "White feathers" ramp in ART.md) in `assets-source/chicken/`: S/E/N/W idle 4 / walk 4 /
  run 4, south only caught 2 / cough-key 4; brown hen recolour (Wood ramp) in
  `assets-source/chicken-brown/` (both in the game since Quest 1; the brown hens only idle).
- Art import done (ROADMAP step 2): 55 character sprite sheets in `public/assets/sprites/`
  (`<character>-<animation>.png` + Phaser atlas JSON, rows down/left/right/up, frames named
  `<animation>-<dir>-<n>`; `breathing-idle` became `idle`); tilesets in `public/assets/tilesets/`
  (ArMM1998 overworld/interior/cave/objects, Ninja Adventure water ripple). Since then:
  one-row `slime-{idle,move,hurt}` sheets. The interior, objects and water ripple sheets and
  the old `item-sword.png` were retired (deleted) with the asset switch.
- Pickups: things lying in a room are listed in `src/data/pickups.ts` (items given, picture,
  touch size, ground point for the shadow, optional shine). One pickup can give several
  items; it shows while any of them is missing and gives only the missing ones. The Hero's
  Gear `sword-and-shield` (PixelLab Pixen, 24x24, colour-matched to Tanner's armed sprite)
  gives `sword` + `shield` and plays a 4-frame shine (`item-sword-and-shield-shine`) every
  2.5 s. It lies on the Hero's Shrine pedestal (Quest 1). Source art, the 32x32
  shrine pedestal (with and without the item) and all drafts are in
  `assets-source/items/sword-and-shield/`.
- Items, flags, save (ROADMAP step 10): chests are Tiled `chest` objects (point at the middle
  of the chest's bottom edge) with `flag` (listed in `FLAGS`, one per chest, named
  `chest_<map>_<what>`), `item_id` or `coins` (int), and `size` `small` (default, 16x16, iron)
  or `big` (32x32, gold, for key items). Looks and sizes in `src/data/chests.ts`, rules in
  `systems/chests.ts` (`openChest` sets the flag and gives the contents once). Chests are
  solid; the "!" bubble shows over a closed chest the leader faces, Interact opens it:
  `Cutscene`, lid opens with sparkles, the leader faces the viewer in his `item-hold` frame
  with the treasure over his head, and `src/ui/TreasureBanner.ts` shows "You got the ...!"
  for `ITEM_GET_MS` (`chest_opened` event), then `Playing`. Chests with their flag set are
  drawn open. The game now saves on entering a room, on picking something up and on opening
  a chest (as well as on pause). Loading drops item ids and flag names the build doesn't
  know. Save version 2: the 1 → 2 migration gives the shield to old saves that have the
  sword without it (from before the Hero's Gear pickup). The Pause screen lists the team's items
  (picture + name). Test room: a big chest with 20 coins bottom-left and a small chest with
  10 coins on the path (the Shrine Key, icon `item-shrine-key`, comes from the chicken). Chest and key art
  (PixelLab Pixen, snapped to ART.md ramps incl. the new Gold ramp) and drafts are in
  `assets-source/items/chests/` and `assets-source/items/shrine-key/`. The coin is a code
  placeholder in `placeholderArt.ts`. Sword and shield icons (`item-hero-sword`,
  `item-hero-shield`, PixelLab edits of the Hero's Gear) replace the old Ninja Adventure
  `item-sword.png` (since deleted).
- `assets-source/` is git-ignored (local only; packs are 166 MB). Downloaded packs are in
  `assets-source/packs/`; see `public/assets/LICENSES.md`. Six are CC0; Redshrike's RPG
  enemies and Buch's dungeon tileset are CC-BY 3.0 and must be credited in the game credits.
- Dash (ROADMAP step 11, first half): only Oliver, Shift or a touch button shown while he
  leads; about 64 px, with dust, and slimes can't hurt him meanwhile. Numbers in
  `src/data/dash.ts`, logic in `systems/dash.ts`. Tiled `gap` rectangles block walking but
  not dashing; coming down in one puts him back where he took off, unhurt. After a crossing
  Tanner reappears beside him. Gaps are drawn in code (placeholder). Test puzzle:
  `test-puzzle.tmj`, through the top edge of `test-room-east`, with a coin chest.
- Block pushing (ROADMAP step 11, second half): only Tanner; hold one direction against a
  block and it slides a tile. Tiled `block` (optional `flag`), `switch` (`flag`) and `gate`
  (`flag`) objects, tile-aligned; covering every switch of a flag sets it and opens its
  gates for good (flags named `puzzle_<map>_<what>`). Unsolved blocks reset on re-entry.
  Pits (`gap`) stop blocks, but a block with no `flag` pushed wholly over one slides off the
  edge, shrinks and drops out of sight (`fallsInto`, `BLOCK_FALL_MS`); it's back when the room
  loads. Puzzle blocks (with a `flag`) still stop at the edge.
  `systems/blocks.ts`, `entities/PushPuzzle.ts`, numbers in `src/data/blocks.ts`. The stone
  block (`block.png`) is hand-painted in the Stone ramp by `assets-source/objects/block/paint.py`
  (bevelled top, tall front face); two sets of PixelLab pro candidates are kept there too. Test puzzle: `test-push.tmj`, through the left edge of `test-puzzle`.
- Block pulling (Dungeon 1 build step 3): only Tanner. Holding Interact right up against a
  block he faces, he grips it (stands still, `tanner-pull-armed` frames); holding the opposite
  direction too pulls it one tile toward him while he steps back with it, and keeps pulling
  while held. Needs free floor for the block and for him behind (`canPull`, `pulledTo`,
  `pullStep`, `isPulling` in `systems/blocks.ts`; `PushPuzzle.update` returns the lean and
  the step back, WorldScene tweens him). Block look `stump` (`stump.png`, the stump tile cut
  from `tiles-outdoors` by `assets-source/objects/stump/cut.py`). Pull frames: PixelLab v3 on
  the armed Tanner character, east kept with its tunic fixed, south and north redone,
  west mirrored (`assets-source/tanner/pull-armed/clean.py`, drafts there). Test map:
  `test-pull.tmj` (no door leads there; drafted by `assets-source/maps/test-pull.py`): a free
  stump and one stuck in a corner to pull out and push onto the switch.
- Lifting and throwing (Dungeon 1 build step 4): only Tanner. Tiled `liftable` point (middle
  of its base) with `look` `pot` or `rock` (`LIFTABLE_LOOKS` in `src/data/liftables.ts`,
  numbers there too); solid. The "!" shows over one he faces; Interact lifts it
  (`tanner-lift`, he stands still for `LIFT_MS` while it rises onto his head), then he walks
  with it at `CARRY_SPEED_FACTOR` (`tanner-carry`; the unarmed sheets: he puts the sword and
  shield away). Carrying, he can't swing, dash, swap, push or talk; Attack or Interact throws
  it 3 tiles ahead in an arc (walls, blocks and gates stop it; it flies over pits). It breaks
  where it lands or on the first enemy it touches (2 damage, knockback along the throw).
  Getting hurt while lifting or carrying makes him drop it: it breaks at his feet.
  Either boy's sword smashes pots where they lie. A broken pot may drop loot (`pot` table in
  `src/data/loot.ts`). Not saved: they're all back when the room loads. Pure logic in
  `systems/lifting.ts` (`landingPoint`, `flightPoint`, `thrownHit`...), drawing in
  `entities/Liftables.ts`. Art: the Dungeon pack's clay pot (whole and broken) and small rock,
  appended to `tiles-thornroot` and cut out by `assets-source/objects/liftables/cut.py`,
  which recolours the pots from Wood to Mushroom (terracotta) so they stand out on the dungeon
  floor (`pot-colour-options.png` there, look A).
  Test map: `test-lift.tmj` (no door; `assets-source/maps/test-lift.py`).
- Vine walls (Dungeon 1 build step 5): Tiled `vine` point (the tile it sits at the base of)
  or tile-aligned rectangle (a vine per tile), optional `flag` (`vine_<map>_<what>`, in
  FLAGS). Solid; either boy's sword cuts every vine tile the blade touches, with a leaf burst
  (`LEAF_BURST` in `src/data/vines.ts`, the white `leaf` pattern in `placeholderArt.ts`
  tinted with Foliage colours). Cut vines grow back when the room loads; a flagged vine's
  flag is set and saved once all its tiles are cut, and it isn't drawn again. Thrown things
  stop at vines. A vine's optional `look` (`VINE_LOOKS` in `src/data/vines.ts`) is `bramble`
  (default, the tile above on every tile) or `thorn_bush`: one 32x32 bush rustling on the
  bottom middle of the area (`thorn-bush` sheet, 4 frames, PixelLab Pixen draft and
  `animate_image`, snapped by `assets-source/objects/thorn-bush/clean.py` and `pack.py`),
  and one hit anywhere on it cuts the lot. `door_roots` works the same way (crossed roots
  filling a 32x32 doorway, `assets-source/objects/door-vines/pack.py`; on the ruins'
  doorway in the woods, the Thornroot Hollow gate). A bush may sit off the tile grid (rounded to
  whole pixels; one solid block over its area); a bramble must line up with the tiles. The woods' Thornroot Hollow gap uses it
  (`assets-source/maps/woods-thorn-bush.py`); `woods-archway-mouth.py` put back the archway's
  missing middle tiles (lip, moss, dark mouth) and moved the bush and the `hollow-door` strip
  down into its mouth; the bush and door were then centred on the mouth's opening in Tiled. Pure logic in `systems/vines.ts`, drawing in `entities/Vines.ts`. Art
  (`sprites/vine.png`): look B, "bramble knot", picked from three mock-ups built from
  `tiles-thornroot` pieces (`assets-source/objects/vine/mockups.py`), tidied by `finish.py`. Test map: `test-vine.tmj` (no door;
  `assets-source/maps/test-vine.py`).
- Timed switches and orbs (Dungeon 1 build step 6): a `switch` with `timer_ms` (int) is a
  timed switch (orange plate): either boy's feet hold it pressed and its gates open; once he
  steps off they stay open for `timer_ms` while a row of Gold pips over it ticks down, then
  shut, but only once nobody stands in the gateway. Its flag names the gates and is never
  set; blocks don't press it. A Tiled `orb` point (middle of its base; `flag`, optional
  `timer_ms`) is a solid glow-bulb orb on a pedestal, lit while on: a sword hit sets its flag
  for good (gates open, puff, save), or with `timer_ms` opens its gates for that long (pips
  over it). A `gate` takes `stays_open_flag`: once that flag is set (the chest behind it), it
  stays open. A flag's switches and orbs must all work alike. Pure logic in
  `systems/switchTimers.ts`; gates and pips in `entities/PushPuzzle.ts` (`openFor`,
  `openForGood`, `tickTimers`), orbs in `entities/Orbs.ts`; numbers and textures in
  `src/data/blocks.ts`. Art: the Nature Dungeon orb on its pedestal (off = dull Stone) and
  orange pressure plate, appended to `tiles-thornroot`, cut out by
  `assets-source/objects/orb/cut.py`. Test map: `test-timed.tmj` (no door;
  `assets-source/maps/test-timed.py`).
- Rolling logs (Dungeon 1 build step 7): a Tiled `log` rectangle is a lane, 32 px across,
  with `direction` (which way they roll), `interval_ms` and optional `offset_ms` (int). Logs
  roll along it again and again at `LOG_SPEED`, sliding out from under its start edge and
  away under its end (cropped to the lane), lying across it. Not solid: touching a trunk
  costs the leader half a heart with knockback, like a slime; a dash passes unhurt, and
  walking across a lane always gets hit. Pure timing in `systems/logs.ts`, drawing in
  `entities/RollingLogs.ts`, numbers in `src/data/logs.ts`. Art: the `log-roll` atlas
  (4 frames per direction), painted by `assets-source/objects/log/paint.py` (no pack has a
  rolling log). Test map: `test-logs.tmj` (no door; `assets-source/maps/test-logs.py`).
- Small keys and doors (Dungeon 1 build step 8): a map belongs to a dungeon through its
  `dungeon` in MAPS (`DUNGEONS` in `src/data/dungeons.ts`); small keys are a count per
  dungeon in `GameState.counters` (`keys_<dungeon>`, so the save version is unchanged). A
  `chest` with bool `small_key` holds one; a `pickup` `small-key` lying about needs a `flag`
  (any pickup may take one: it's there until the flag is set). A `lock` takes `key` `small`
  instead of `item_id` (its `dialogue_id` defaults to `key_door_locked`): Interact uses a
  key and opens it for good. `LOCK_LOOKS` `key_door_n/s/e/w` (32x32, 32x16, 16x32) and
  `big_door` (48x32) fill a gap in a wall and are gone once open (`open` is optional). The
  Croak Key is an item (`croak_key`, `has_croak_key`) opening the `big_door` lock
  (`big_door_locked`). The HUD shows the key icon and count after the coins only in dungeon rooms. A room
  with keys or key doors outside a dungeon is refused; `maps.test.ts` checks each dungeon
  has as many keys as key doors. Pure logic in `systems/keys.ts`; lines in
  `src/data/dialogue/dungeon1.ts`. Art: look C "root-bound planks" (picked from
  `assets-source/objects/key-door/key-door-options.png`), doors and key icons hand-painted
  by `finish.py` there. Test map: `test-keys.tmj` (no door; the first map built from
  `tiles-thornroot`, `assets-source/maps/test-keys.py`).
- Boomerang (Dungeon 1 build step 9): the Item button (L, touch Item) throws it once the team
  has `has_boomerang`, not while busy or carrying; one flies at a time. It goes out
  `BOOMERANG_RANGE` the way he holds (8-way) or faces, then back to whoever threw it (even
  after a swap); he plays `<boy>-throw-armed` and stands still meanwhile. Walls, blocks,
  gates and vines turn it back; it flies over pits and Tiled `flyover` rectangles (water).
  It stuns enemies (`Enemy.stun`: slimes freeze, blink and can't hurt for `STUN_MS`),
  switches orbs on (then turns back), and drops and pickups it touches ride back and are
  collected on the catch. An item's `hint` in ITEMS shows after it's held up (`item`
  hint). The HUD shows the boomerang in a small box under the leader's name. Pure flight in
  `systems/boomerang.ts`, drawing in `entities/Boomerang.ts`, numbers in
  `src/data/boomerang.ts`; the spin atlas comes from `assets-source/items/boomerang/clean.py`.
  Test map: `test-boomerang.tmj` (no door; `assets-source/maps/test-boomerang.py`, built
  from the same room as `test-keys.py`).
- Thorn snapper and puffshroom (Dungeon 1 build step 10): two new enemy brains in
  `ENEMIES`. `Enemy.takeHit` now returns a `HitOutcome` (`hurt`, `defeated` or `blocked`).
  The thorn snapper (`snapper`, `entities/ThornSnapper.ts`, `systems/snapperBrain.ts`) stands
  still until the leader comes near, plods after him (four ways) and snaps (a short lunge) up
  close. Every blow clinks off its shell (`blocked`: it hides for `hideMs`, sparks fly and
  the boy is pushed back, `CLINK` and `CLINK_PUSH_SPEED` in `src/data/combat.ts`) until the
  boomerang flips it (its `stun` flips it for `flipMs`, harmless); on its back blows hurt,
  then it gets up (`flip-back`). 2 HP: one Tanner hit or two Oliver hits. The puffshroom
  (`waddler`, `entities/Puffshroom.ts`, reuses the slime's chase rules) waddles slowly; a hit
  makes it flinch, then squash and puff a spore cloud (`spores_released` event). Clouds
  (`entities/SporeClouds.ts`, `systems/spores.ts`, numbers in `src/data/spores.ts`) last
  `SPORE_CLOUD_MS`; a boy whose feet are inside walks at `SPORE_SLOW`, a dash isn't slowed.
  Clouds go with the room. Sheets packed by `assets-source/sheets.py` (snapper) and
  `assets-source/puffshroom/pack.py` (puffshroom and cloud). Test map: `test-enemies.tmj`
  (no door; `assets-source/maps/test-enemies.py`).
- Darkness and lantern (ROADMAP step 12): a map with the bool property `dark` is dark. Without
  `has_lantern` the leader backs out of the doorway and says `dark_room_blocked` (a `byBoy`
  line, `src/data/dialogue/dark-room.ts`); rule in `systems/darkness.ts` (`entryBlock`, room
  `dark` read by `parseRoom`). The lantern is never held or equipped: owning it is enough.
  In a dark room `entities/Darkness.ts` fills a screen-sized DynamicTexture with navy-purple
  each frame and erases lights out of it: a big circle on the leader (warm firefly tint), a
  smaller dimmer one on the follower, lit torches and `glow` objects. Light pictures are made
  once at load (`registerLightTextures`): 8 brightness steps blended by an ordered dither
  (a smooth fade with crisp pixels, no blur), one per flicker size (radius ±1 px, picked every ~140 ms); numbers and glow colours in
  `src/data/lighting.ts`, pure logic in `systems/lighting.ts`. Tiled `torch` points (the
  middle of the base; the Name is the torch's id) are solid stone braziers; with the lantern
  the "!" shows and Interact lights one for good (flag `torch_<map>_<name>`, must be in FLAGS;
  `torch_lit` event; saves). A `gate` with `needs_torches` ("a,b,c") instead of `flag` opens
  once they're all lit; a `chest` with `needs_torches` stays hidden until then. Any object
  with `glow` (`firefly`, `crystal`, `violet`, `gold`, `torch`; optional `glow_size`
  `small`/`medium`/`large`) gives a small coloured light; a bare `glow` object is just a light. A
  `crystal` point (middle of the base) is a crystal cluster with a `look` (`CRYSTAL_LOOKS`
  in `src/data/crystals.ts`: where its base sits, its solid part if any, its glow colour and
  size). The default look `crystal` is a solid 24x24 cluster that glows crystal cyan unless
  its `glow` says otherwise. The mine looks (since Dungeon 2 build step 6, 32x32, cut by
  `assets-source/objects/mine-crystals/cut.py` from PixelLab object-tool candidates): big
  `cyan_cluster`, `violet_cluster`, `mixed_cluster` (and `_2` of each; glow `medium`), solid
  `cyan_small`/`violet_small`, and `cyan_sprigs`, `violet_sprigs`, `cyan_tiny`, `violet_tiny`,
  which the boys walk over (no blocker). Test map: `test-crystals.tmj` (dark, no door, the
  first map of `tiles-gloomstone`; `assets-source/maps/test-crystals.py`). Default art is a PixelLab Pixen
  draft snapped to the Water ramp + `#5ce0e8`, Stone ramp and cool outline by
  `assets-source/objects/crystal/clean.py`; drafts and the hand-painted 16x16 alternative
  are in `assets-source/objects/crystal/`).
  `systems/torches.ts`, `entities/TorchPuzzle.ts`, `src/data/torches.ts`. Torch art
  (`torch-unlit.png`, 4-frame `torch-lit` sheet) and the lantern icon `item-lantern` are
  hand-painted in ART.md colours (`assets-source/objects/torch/paint.py`; lantern from a
  PixelLab Pixen draft, drafts in `assets-source/items/lantern/`). Test: `test-dark.tmj` (cave tiles) through the
  test room's west edge: 3 torches, a torch gate and a coin chest behind it, a crystal.
- Prologue (ROADMAP step 13): a new game plays the storm cutscene, then starts in the
  treehouse (`START_MAP`). Cutscenes are data in `src/data/cutscenes/` (actors, lights and
  steps: move, play, say, fog, flash, caption...), run by the pure `CutsceneRunner`
  (`systems/cutscene.ts`) in `scenes/CutsceneScene.ts` on a `cutscene: true` map
  (spawns are actor marks; a cutscene's `camera` spawn is where the camera starts, and a
  `pan` step glides it to another). `prologue-storm.tmj` is 3x4 screens built from the real
  maps (see the asset switch notes): the storm opens on the village square (lit bakery and shop
  windows), pans up to the lighthouse on Lighthouse Hill and, once Morty has flown off east toward
  his Cloud Tower, back down to the village as the fog rolls in. Night is the Darkness overlay at
  `NIGHT_ALPHA`; rain, lightning (small shake) and fog are drawn in code
  (`src/data/cutscenes/effects.ts`). Pause or a tap skips. DialogueBox returns to the
  mode it came from (`returnTo`). New Tiled objects: `trigger` (rect, `flag`, optional
  `dialogue_id` and `hints`; fires once and saves) and `inspect` (rect, `dialogue_id`;
  "!" + Interact). `block` takes `look` (`stone`/`boulder`, `BLOCK_LOOKS`) and `switch`
  takes bool `hidden` (marks where a boulder stays; a puzzle needn't have a gate). Control
  hints: `src/data/hints.ts`, `systems/hints.ts` (`HintQueue`), `ui/HintBanner.ts` (keys or
  touch icon; cleared by the `ability_used` event). Maps: `treehouse` (morning talk,
  window/rules/snacks), `treehouse-yard` (1x2, 20x22, since world plan v2; redrafted by
  `assets-source/maps/treehouse-yard-1x2.py` from a saved copy of the 2x1 map, every object
  kept and moved: the treehouse bottom left, a boulder in a hedge gap for Tanner, the path
  north to a broken bridge `gap` over the creek for Oliver, `prologue_done` trigger, east
  edge at rows 6-8 to Pinebrook Village). The treehouse (9x9 tiles since
  2026-12-15, one column over the west edge, put in by
  `assets-source/maps/treehouse-yard-big-tree.py`),
  the lighthouse (3x8) and the rowboat (3x3) are their own tilesets, `tiles-treehouse`,
  `tiles-lighthouse` and `tiles-rowboat` (PixelLab Pixen, snapped to ART.md ramps by
  `assets-source/objects/<name>/clean.py`). Raised ground used `tiles-cliff` (hand-painted
  by `assets-source/objects/cliff/paint.py`; retired with the asset switch, the slate cliff
  in `tiles-outdoors` replaces it). Map specs that drew these maps are in
  `assets-source/maps/` (edit the maps in Tiled now). Title: Continue / New game, and New
  game asks before erasing the save (`systems/titleMenu.ts`, `src/data/title.ts`). Save
  version 3: the 2 → 3 migration gives `prologue_done` to older saves. Art: the Glow Stones
  are the Dungeon pack's crystals, one colour per dungeon (green Thornroot, cyan Mines,
  violet Cloud Tower; picked from `assets-source/objects/glow-stones/pack-candidates/`), made
  by `assets-source/objects/glow-stones/crystals.py`: the small gems grouped in the lighthouse
  lamp (`glow-stones.png`), the tall glowing crystal on the ground (`glow-stone-1` with its
  9-frame `glow-stone-1-glow` loop, played as the pickup's shine) and a small-gem icon for the
  Pause screen (`item-glow-stone`). The old gold PixelLab stone (`clean.py`) is kept there;
  Morty's cloud, gloom fog and the boulder are hand-painted (`assets-source/objects/`).
- Quest 1 (ROADMAP step 14): the treehouse yard's east edge leads to `pinebrook-village`
  (60x22; rebuilt with the Super Retro World tiles in Phase 4.5 step 4, see the asset switch
  section; the old `tiles-house-red` is deleted), north to `whispering-woods` (40x22) and the Hero's Shrine (`heros-shrine` trial room,
  `heros-shrine-altar`). The test rooms can no longer be reached (no doors lead to them;
  the lantern comes only from Pip now). Story: arrival trigger, Grandpa starts the quest
  (`quest1_started`); conversations can have flag variants (`DIALOGUE_VARIANTS`,
  `resolveDialogue`: Grandpa and the farmer change their lines as the quest moves on). Farm
  gate trigger + hints (since world plan v2 one trigger over the farm fields' meadow, so it
  fires from either way in; the farmer stands by her hen pen beside the village's farm road
  and sends the boys up the north road); the runaway chicken (Tiled `chicken` rect = the area it roams,
  in `farm-fields` since v2,
  `entities/Chicken.ts`, brain in `systems/chickenBrain.ts`, numbers in `src/data/chicken.ts`)
  flees the leader, is faster than walking and only a dashing Oliver catches it: cutscene,
  it coughs up the Shrine Key (`treasure_got` banner, held up, then `chicken_caught`). Woods:
  Tanner pushes the 2x2 huge stone (`block` look `shrine_stone`; `BLOCK_LOOKS` now has
  `tiles`) two tiles left onto a hidden switch; the shrine is a Tiled `lock` point
  (`look` shrine in `src/data/locks.ts`, `flag`, `item_id`, `dialogue_id`, optional
  `opened_dialogue_id`; `entities/LockedDoor.ts`): solid, its doorway too until Interact with
  the item opens it for good. Trial room: Oliver dashes the pit, Tanner pushes a block onto
  the switch to open the gate to the altar. That gate is the pack's barred arch door (gate
  `look` `barred_door`, `GATE_LOOKS` in `src/data/blocks.ts`; `bars` is the default) drawn
  over the open arch tiles, which sit in Decor over the wall. Gates that wall off part of a
  room (not a doorway) are pegs, look `pegs_mine` or `pegs_thornroot` (one shape in each
  dungeon's colours, painted by `assets-source/objects/peg/paint.py` after the user's examples
  there): raised while shut, they sink flat into the floor to open (half sunk for
  `PEG_SINK_MS` on the way) and stay drawn there, so the boys walk over them; a timed gate's
  pegs rise again. On the `test-carts` nook and timed gates and Thornroot's log-room chest gate
  and bridge gate (`assets-source/maps/peg-gates.py`). Clear gates take a `look` too (not pegs): the shrine's way out is `portcullis` (Nature Dungeon pack, pale stone, `assets-source/objects/portcullis/cut.py`, for north and south doorways). Doorway gates in Thornroot and the mines (clear, torch and flag gates) are `portcullis_thornroot` and `portcullis_mine`, with `_e`/`_w` painted side views (16x32) in side doorways (`dungeons.py` there; `show.py` draws every gate in its room; looks set by `assets-source/maps/dungeon-gate-looks.py`); the two gates standing on open floor before a key door are pegs. Only the test rooms still use `bars`, the default. A Tiled `pedestal` point (`pickup_id`, optional
  `dialogue_id`; `entities/Pedestal.ts`, `src/data/pedestal.ts`) holds the Sword and Shield:
  Interact takes it like a chest's treasure. On the way back 3 slimes appear (`enemy` with
  `needs_flag` has_sword; triggers take `needs_flag` too) and a `gate` with bool `clear`
  (`entities/ClearGates.ts`) shuts the way out until the room's enemies are beaten (its flag
  keeps it open). The woods get slimes once the boys have the sword. `attack` hint after the
  ambush. Villagers: farmer, baker, shopkeeper (names are job titles until STORY.md names
  them), two brown hens. The shrine is now the author's animated one (2026-12-17): lock look
  `shrine` has `animated`, its closed and open pictures are the 9-frame loops `hero-shrine-locked`
  and `hero-shrine-open` (76x87, windows glowing; `assets-source/buildings/shrine_open.py` and
  `shrine_sheets.py`); the old PixelLab `shrine-closed`/`shrine-open` stills are deleted (sources
  kept in `assets-source/objects/shrine/`).
  Art: huge stone, switch (PixelLab, snapped by
  `assets-source/objects/shrine/clean.py`), hand-painted gate; chicken sheets packed by
  `assets-source/sheets.py`. Map drafts in `assets-source/maps/*.py`. Save version 4: the
  3 → 4 migration moves saves in a test room to the village and marks Quest 1 done (Shrine
  Key and the shrine flags) for teams that already have the sword.
- World layout (v2, agreed 2026-12-10): `docs/plans/overworld.md` fixes where every outdoor
  area sits (separate maps joined by edge doors, on whole-screen positions in a 10x5-screen
  world), each area's map key, and the names of every door, spawn and gate between them
  (kebab-case: `<dir>-edge` crossings, `<place>-door` outside, `entrance` inside, dungeons
  start in `<dungeon>-gate`). Build new areas to match it. Every outdoor area is in the game. The yard is rebuilt 1x2, and the village's
  `north-edge` (map x 4-7, a short path west of Grandpa's cabin) and the woods' `south-edge`
  (map x 24-27) meet at world x 24-27 (`assets-source/maps/world-v2-doors.py`, targeted
  edits). `farm-fields` is built (1x2, drafted by
  `assets-source/maps/farm-fields-srw.py`: a fenced crop plot, a well and barrels in the top
  screen, the chicken's open meadow in the bottom one, two slimes once the boys have the
  sword). It joins the village's old north road (`north-edge-farm`, map x 30-33) and the
  woods' main path, which now runs on east to an `east-edge` door at rows 8-10
  (`assets-source/maps/farm-fields-doors.py`, targeted edits with the shared
  `mapedit.py`). The village's woods sign moved to its new woods path; the sign by the
  old north road now points to the farm. World plan v2's area work is done. Village layout since PR #73
  (`assets-source/maps/village-farm-swap.py`, `village-farm-garden.py`, `village-cobble-roads.py`,
  from the user's sketch): the farm corner sits beside the farm road (the hen pen, open at the
  top so it seems to run on into the farm fields, the coop, the crop garden and the well), with
  the farmer in front and the two brown hens inside; the fountain and both benches are in the
  south field, the shop house and market stall across the road from the farm corner; every road
  is cobble except the dirt farm road. Edit the village in Tiled from here. The overworld pack is kept for
  an in-game world map screen later.
- Thornroot Hollow rooms 1 to 5 (Dungeon 1 build step 12): `thornroot-gate` (entrance hall,
  vine wall, slimes, pots), `-hub` (crossroads; the north gate to room 7 opens from an orb on
  a ledge ringed by pits too wide to dash: boomerang only), `-stumps` (one stump pushed, one
  pulled out of its corner; both switches open the gate before the key door south), `-logs`
  (two log lanes, timed switch, the boomerang's big chest behind a gate that stays open) and
  `-grotto` (rocks to lift, puffshrooms behind a clear gate, a pit to dash, Small Key 1).
  All in dungeon `thornroot`, drafted by `assets-source/maps/thornroot-srw.py` (tiles-thornroot
  plus tiles-outdoors; side-door spawns are two tiles in so the follower lands clear of a
  doorway gate). The woods' north trail now ends in the mossy hollow-tree archway (whole
  since PR #77) with the `hollow-door` door in its mouth, the animated thorn bush plugging
  it (a flagged `thorn_bush` vine, PR #76) and a banter trigger. `maps.test.ts` checks the rooms'
  key, gates, the hub's ledge and both stump routes. Walls with thickness (step 12b): look B
  "earth slab" (picked from `assets-source/maps/thornroot-walls-options.png`), the Nature
  Dungeon A2 raised slab in Path appended to `tiles-thornroot` as 47 blob tiles (`a2_blob` in
  `build.py`) with earth contact-shadow tiles; every room edge is a one-tile cap with a lit lip
  (south caps in Above) and the bark face sits under the north cap. Objects and Collision kept.
  Restyled (step 12c, 2026-12-12; ART.md "Dungeon rooms" rewritten, plan
  `docs/plans/dungeon-style.md`): every dungeon is built from the Dungeon pack's sample-room
  kit (legacy `atlas_x16.png`, 48 cells a row; `build.py` pieces take `cols=48`), Thornroot in
  Wood: the `kit` pieces appended to `tiles-thornroot` (slab floor in three values, cracked and
  split, with contact shadows; a north wall of walkway, brick under coping and brick on a
  ledge, with an alcove and a grate; side rims; the south band in Above; a pit with the
  floor's brick edge; wall grass; small moss). `thornroot-srw.py` redrew rooms 1 to 5 with
  them (Objects and Collision unchanged). The kit's chained door is two new lock
  looks, `chain_door_n` (32x32) and `chain_door_s` (32x16, room 3's key door), cut by
  `assets-source/objects/chain-door/cut.py`; east and west ones are made when a room needs one.
  The earth slab and bark tiles stay in the sheet (ids never move) but no room uses them.
- Thornroot Hollow room 7 (Dungeon 1 build step 13, first room): `thornroot-snappers`, look A
  "open hall" (`assets-source/maps/thornroot-snappers-srw.py`): three thorn snappers, two kit
  statues (`kit statue`, appended to `tiles-thornroot`) by the gold-chained big door (lock look
  `chain_door_big`), pots, clear gates on the south and west doorways, `thornroot_snappers`
  arrival lines. The hub's north door now leads there. Its east doorway, behind the small-key
  door `chain_door_e` (Small Key 2), leads to room 8; its north door, behind the big door, to room 9. `cut.py` in
  `assets-source/objects/chain-door/` also writes the east and big chained doors. The old
  `big_door` look is only used by `test-keys` now.
- Thornroot Hollow room 6: `thornroot-island`, look A "bushes"
  (`assets-source/maps/thornroot-island-srw.py`; room 7's doors to it by
  `thornroot-snappers-doors.py`): a pond (tiles-outdoors water, `flyover`) with Small Key 2 on
  a grass island, a bush ring that turns the boomerang back except down a wooden jetty, a
  stump on the jetty for Tanner to pull off, two slimes, `thornroot_island` lines. No orb
  shortcut (one door, no long way round). `maps.test.ts` checks the throw spots and the pull.
- Thornroot Hollow room 8: `thornroot-bridge`, look A "plank bridge"
  (`assets-source/maps/thornroot-bridge-srw.py`; room 7's east door by
  `thornroot-snappers-east-door.py`): brambles, a slime and a puffshroom, then a pit with a
  broken bridge (`kit planks`, appended to `tiles-thornroot`). Tanner pushes the stump off the
  near stub into the pit, the boomerang hits a timed orb on a post in the pit, Oliver dashes through the
  gate it opens. The big chest holds the Croak Key and keeps the gate open.
- King Croakwart and room 9 (Dungeon 1 build step 14): his fight's rules are a pure brain
  (`systems/croakwartBrain.ts`, numbers in `src/data/bosses.ts`): hop phase (three hops at the
  leader, a landing shadow, a ring shockwave, then his throat puffs), tongue phase (onto his big
  pad: tongue, croak out slimes, tongue, puff), grumpy phase (faster). Only the boomerang on his
  puffed throat makes him dizzy, and only then does the sword hurt him. `entities/KingCroakwart.ts`
  draws him (64x64 sheets packed by `assets-source/king-croakwart/pack.py`; small gold health bar
  at the top); enemies may have `reach` (his tongue, the ring) and he asks for slimes with
  `boss_croaked`. `test-boss.tmj` (no door) to fight him alone. Room 9, `thornroot-pond`, look A
  "shore" (`assets-source/maps/thornroot-pond-srw.py`; room 7's north door by
  `thornroot-snappers-north-door.py`): grass, the pond round the north and sides, his
  hand-painted `big lily pad` (tiles-outdoors, walkable), the exit tunnel and the way back
  shut by clear gates (`d1_cleared`) until he's beaten, so his hops can't knock the boys out.
- Dungeon 1 ending (build step 15): beaten, he reels, sits down hard and coughs Glow Stone 1
  (item `glow_stone_1`, flag `glowstone_1`; the green crystal, glowing) onto the grass, says `croakwart_defeated` (speaker
  `croakwart`, a 32x32 crop of his idle frame), flops into the pond and sinks
  (`KingCroakwart.sulk`, `flop`; numbers in `CROAKWART_DEFEAT`; scene in WorldScene
  `beatBoss`), then the clear gates open and the heart container appears. A `pickup` may
  have `needs_flag` (both rewards: d1_cleared) and an `enemy` `until_flag` (him: gone once
  cleared), via `spotShows` in `systems/rooms.ts`. Pickups may be `holdUp` (held up with a
  "You got" banner) or `heartContainer` (needs a `flag`; `addHeartContainer` adds a heart
  and fills them all; art from the Exterior pack, `assets-source/objects/heart-container/cut.py`).
  The tunnel's `north-door` leads out to the woods' `hollow-door`, one way (the only door
  `maps.test.ts` lets go without a way back). Grandpa's `grandpa_after_d1` sends the boys to
  Pip. The full playthrough on PC and phone is done.
- Outdoor style (ROADMAP Phase 4.7, in progress; rules in ART.md "Outdoor areas", plan
  `docs/plans/overworld-style.md`): the tiles are made, at the end of `tiles-outdoors`
  (`outdoor_style` in `build.py`): a `Woods` corner terrain set (Grass, Path, Forest floor;
  path and floor never touch), each tile again `under a face` (in a terrace's shadow) at the
  same place in its 4x4, `beside a face` tiles, grass sprouts, the `earth terrace` with its
  ends and stairs (no grass of their own) and boulders without grass.
  `assets-source/maps/woods-tiles-check.py` shows how to use them. No map uses them yet:
  refresh a map's copy (`refresh-tileset.py`) when it is redrawn. Next there: light rays,
  then Whispering Woods, the yard, the village and the farm fields.
- Coastal redraw (2026-12-15): the user repaints every outdoor map in Tiled outside the repo
  (`Games/NEW tiled map/offline-world`). In the game: Whispering Woods, the treehouse yard,
  Pinebrook and the farm fields, brought in by `assets-source/maps/import-coastal.py` (drops the
  guide picture layer); **edit these four in `public/assets/maps` from now on**. Where older notes
  here differ, this wins: the Thornroot Hollow door is an overgrown stone entrance (2026-12-17: from `tiles-buildings`, packed by
  `assets-source/buildings/pack.py`, put in by `assets-source/maps/woods-thornroot-entrance.py`) gated by `door_roots`;
  Grandpa's cabin in Pinebrook is from `tiles-buildings` too (`village-bramble-cabin.py`; door at col 19, row 6),
  and so is the bakery the user placed east of it (cols 26-31, rows 1-6; its door is an `inspect`, the building solid);
  the shop (cols 40-45, rows 1-6, its door the `shop-door` inspect) and the fishing cottage (cols 22-27,
  rows 8-13, no door) are too, placed by the user in Tiled; both solid (`village-shop-cottage-walls.py`) except the cottage's chimney top over the road
  (`village-cottage-road.py`);
  the sheet also has the Hero's Shrine (cols 0-6, rows 25-30, double door on cols 2-3; not on a map yet);
  Oliver's broken bridge, the `creek` and `prologue-done` triggers are at the village's west end
  (the yard keeps Tanner's boulder); the farm has no slimes. Save version 5: the 4 → 5
  migration wakes saves left in these four maps at the map's default spawn. New sheets: `tiles-pines` (drawn by
  the user), `tiles-slope-cliff`, `tiles-village-coast` (beach, animated sea and waterfall),
  `tiles-ruins`, `tiles-farm`.
- Fog walls (Quest 2 build step 1): a Tiled `gate` with `look` `fog` is a wall of drifting Gloom
  fog. With a `flag` it's gone once the story has set it (read when the map loads; no switch or
  orb needed); with none it never opens (the map behind it isn't in the game yet). It stops the
  boys, blocks, the boomerang and thrown things. Pure logic in `systems/fogWalls.ts`, drawing in
  `entities/FogWalls.ts`, numbers in `src/data/fog.ts`. Test map: `test-fog.tmj` (no door;
  `assets-source/maps/test-fog.py`).
- Quest 2 maps (build step 2): `firefly-meadow` and `lighthouse-hill` are in the game, brought in by
  `assets-source/maps/import-quest2.py`, behind the village's new `east-edge` (fog until
  `d1_cleared`); edit them in `public/assets/maps` from now on. The hill's `east-edge` bridge leads
  to Pebble Cove (step 19b); `lighthouse-door` is only an `inspect` on a solid tile until there is
  an inside. Pip (`pip-nervous-idle`, `pip-talk`) stands on the hill;
  the farm fields' `east-edge` road (rows 16-17) leads to the hill's `west-edge`, onto a farm corner
  (barn, crops) that cliffs and fence wall off from the rest of the hill (`farm-hill-road.py`); Quest 2's
  lines are in `src/data/dialogue/quest2.ts`. New sheets: `tiles-meadow`, `tiles-hill`.
- Fireflies (Quest 2 build step 3): Tiled `firefly` objects with `kind` and `flag`
  (`firefly_<map>_<what>`, in FLAGS): `fast` (rectangle it roams; flees the leader like the
  chicken, only a dashing Oliver catches it), `rock` (point on a liftable rock; lifting the rock
  lets it out, and once it has risen a touch catches it) and `high` (point it hovers 26 px over;
  the boomerang fetches it). None can be caught before `quest2_started` (Pip's jar, step 4).
  Each catch sets its flag and saves; the count comes from the flags, and the fifth sets
  `fireflies_all_caught`. Lines after the first and the last (`firefly_first`,
  `fireflies_all`). The HUD shows a firefly and "3/5" from the jar until `has_lantern`. Pure
  rules in `systems/fireflies.ts`, drawing and moving in `entities/Fireflies.ts` (they give
  small firefly-yellow lights in dark rooms), numbers in `src/data/fireflies.ts`. Art: an 8x8
  pulsing dot (`sprites/firefly`, `assets-source/objects/firefly/paint.py`). The five are in
  `firefly-meadow` (`assets-source/maps/meadow-fireflies.py`). Dusk: a map with the bool
  property `dusk` (only `firefly-meadow`) gets the Darkness overlay in a light teal blue
  (`DUSK_COLOR`, `DUSK_ALPHA` in `src/data/lighting.ts`; look B, picked from
  `assets-source/objects/firefly/dusk-options.png`); fireflies and glows light it up, the
  lantern doesn't (that's for `dark` maps).
- Pip and the lantern (Quest 2 build step 4): the boys' first look at the meadow (trigger
  `meadow-arrive` across its west end); Pip's lines change with the quest (`pip`,
  `pip_waiting`, `pip_lantern`, `pip_after` in `DIALOGUE_VARIANTS`): he gives the jar
  (`quest2_started`), waits, then fills the lantern and hands it over. A `Conversation` may
  have `givesItem`: when it ends the item is added (`finishConversation` returns it) and the
  leader holds it up with the "You got" banner (`dialogue_finished` carries `gave`). Grandpa
  says `grandpa_after_lantern` once the boys have it. Map edits by
  `assets-source/maps/quest2-pip-lantern.py`; `tests/quest2.test.ts` runs the quest through.
- Dungeon 2 (ROADMAP step 17, finished 2026-12-21; plan `docs/plans/dungeon-2.md`, approved with the
  recommended answers). Build step 1, the Item button's item: items with `usable` in ITEMS
  (boomerang, bombs) can go on the Item button. `GameState.equipped` holds the pick
  (`equippedItem`, `equipItem`, `cycleEquipped`, `usableItems`); a newly found usable item is
  picked at once. On the Pause screen left/right or a tap on an item moves a cream frame
  onto it (saved at once); a tap elsewhere resumes. The HUD's item box shows the pick (hidden
  for an item with no icon). Save version 6: the 5 → 6 migration (`equipBoomerang`) picks the
  boomerang for teams that own it.
  Build step 2, bombs: an item's `count` in ITEMS names its counter and how many it comes with
  (`addItem` fills it); the HUD shows the count left of the item box and dims the icon at 0.
  Bombs are `GameState.counters.bombs`, at most `bomb_max` (`BOMB_START_MAX`, 10). With bombs
  picked the Item button (`bombPress` in `systems/bombs.ts`): with Oliver leading it sets a lit
  bomb a step ahead (at his feet against a wall; never in a pit, water or a solid thing); with
  Tanner leading it lights one in his hands and lifts it onto his head, and pressed again throws
  it while a direction is held, or sets it down ahead standing still. At most `MAX_LIT_BOMBS`. It blinks faster and faster for
  `BOMB_FUSE_MS`, then blows: a `BOMB_RADIUS` circle with a flash, sparks and a small shake. The
  blast hurts enemies (`BOMB_DAMAGE`, knockback) and the leader (half a heart, unless dashing or
  flickering), breaks lying pots and rocks, cracked walls and boulders, and sets off other lit
  bombs. Tanner also lifts a lying lit bomb (Interact, like a pot); Attack or Interact throws a
  carried one 3 tiles; one landing over a
  pit or water shrinks away and fizzles; one still in his hands blows over his head, and getting
  hurt drops it. New Tiled objects: `cracked` (tile-aligned rectangle, `flag` `wall_<map>_<what>`,
  cracked stone over a wall or doorway, gone for good once blasted) and `boulder` (point,
  optional `flag` `boulder_<map>_<what>`; unflagged ones are back when the room loads); both
  solid and stop the boomerang and thrown things. Drops: `bomb` (2 bombs) in the pot table, only
  once the team has `has_bombs`, and a table with a bomb chance always gives one while the bag
  is empty (`rollLoot` takes a `LootContext`). The `bombs` hint shows after the chest. Pure
  logic in `systems/bombs.ts`, drawing in `entities/Bombs.ts` and `entities/Breakables.ts`,
  numbers in `src/data/bombs.ts`. Bomb art (build step 6, from a PixelLab draft, option A
  "classic", repainted lighter in Stone; `assets-source/items/bomb/`: `paint.py`, `lit.py`,
  `explosion.py`): the `item-bombs` icon (also the drop), the `bomb-lit` atlas (`lit-0..3`, the
  fuse spark at `BOMB_SPARK_FPS`, and `flash-0..3`, hot, on the blink; `bombFrame`) and the
  48x48 `bomb-explosion` atlas (8 frames, `EXPLOSION`), with a small shake. Still drawn in code
  in `placeholderArt.ts`: `cracked-wall` (the `stone` look) and `rubble`; the boulder reuses
  `block-boulder`.
  Test map: `test-bombs.tmj` (no door; `assets-source/maps/test-bombs.py`). A `cracked` takes a
  `look` (`CRACKED_LOOKS` in `src/data/bombs.ts`): `stone` (default, the placeholder on every
  tile) or `mine_wall` (build step 6): the `broken` mine wall section as one 48x32 picture
  (`cracked-mine-wall`, cut by `assets-source/objects/mine-props/cut-cracked-wall.py`) over a
  3x2-tile area set into a Gloomstone north wall in place of a section. The map draws what lies
  behind it (an alcove or passage) with no Collision there, so the blast shows it. Test map:
  `test-cracked.tmj` (lit mine room, no door; `assets-source/maps/test-cracked.py`).
  Build step 3, crumbling floor: a Tiled `crumble` rectangle (tile-aligned) is floor that
  cracks under the leader's feet (not mid-dash), a lying bomb or a thrown pot or rock landing
  on it, shakes for `CRUMBLE_MS` (0.15 s, so neither boy can outwalk it) and drops away into a
  pit until the room loads again. A bomb or drop on it goes down with it. A boy whose middle is
  over a fallen tile drops through: the leader is put back where he last stood clear of the
  floor, unhurt, the follower behind him. Oliver dashes across it; after a dash Tanner pops
  over when crumbling floor or a pit lies between them (only the leader breaks tiles). Pure
  logic in `systems/crumble.ts`, drawing in `entities/CrumbleFloor.ts`, numbers in
  `src/data/crumble.ts`; WorldScene keeps the fallen pits (`pits` = the map's gaps plus
  those). Art (build step 6): `crumble-floor` (a crack network that joins across tiles) and
  `crumble-floor-cracked` (broken into chunks, while it shakes), PixelLab object-tool cracks made
  with the mine floor slabs as style, laid on the kit's mid slab by
  `assets-source/objects/mine-props/cut-crumble.py`. Test map: `test-crumble.tmj` (no door; `assets-source/maps/test-crumble.py`).
  Build step 4, mine carts: a Tiled `rail` is a named polyline through tile middles (straight
  runs, any corners; bool `drawn` false when the map's tiles show the rails, else they're drawn
  in code). A `cart` point stands on a rail node; only Tanner pushes one (lean against it like
  a block), and it rolls a tile at a time at `CART_SPEED` until a rail ends, the points are
  against it, or the next tile isn't free (walls, pits, blocks, closed gates, boulders, vines,
  torches, fog, other carts, levers). `points` (point at a junction where its rails end; `rails`
  "trunk,branch,...", `set` the starting branch): from the trunk a cart takes the set branch,
  from the set branch the trunk, on another branch it stops at the junction. A `lever` (point,
  middle of its base; `points`, optional `timer_ms`) is flipped by a sword hit or the
  boomerang to the next branch; a timed one throws them back after `timer_ms` (pips over it).
  A cart standing on an untimed switch holds it like a block; one stopping on a timed switch
  knocks it on once. A rolling cart runs over enemies (`CART_DAMAGE`, once each a roll) and the
  leader (half a heart, unless dashing or flickering). Carts are always back in place when the
  room loads, so a room with carts always starts from its entrance (`resolveStart`). Pure
  logic in `systems/rails.ts` (`rollOn`, `pushMove`, `railProblem` checks the layout when the
  map loads), drawing in `entities/MineCarts.ts`, numbers in `src/data/carts.ts`. Rail and
  cart art (build step 6): rails are drawn one 16x16 picture a tile, picked from the sides the
  rails leave it by (`systems/railTiles.ts`: straights, ends, corners, a straight with a branch
  curving off towards the points' trunk, two curves out of one side, a crossing; `RAIL_PIECES`),
  so no rail tiles are painted in Tiled. The Ranch pack's rails, corners bent from its straight,
  and the Nature Dungeon cart (end on rolling north-south, side on east-west), snapped and cut
  by `assets-source/objects/mine-rails/cut.py` (`try.py` there shows them in a mine room). The
  lever is the Nature Dungeon's cyan one from `!switches.png` (`cut-lever.py` there): leaning
  left at home, right once flipped, upright for `LEVER_SWING_MS` on the way over.
  Test map: `test-carts.tmj` (no door; `assets-source/maps/test-carts.py`). Bumpers (build
  step 6, look C, PixelLab): past every end of a drawn rail whose next tile is open floor with
  no rail on it, a wooden buffer block stands on that tile, solid (`bumperSpots` in
  `systems/railTiles.ts`; `RAIL_BUMPERS` in `src/data/carts.ts`): side-on at east and west
  ends with its iron face to the cart, end-on at north ends (face to us) and south ends (its
  back). A run ending against a wall gets none. Cut by
  `assets-source/objects/mine-props/cut-props.py`.
  Build step 5, enemies (`ENEMY_BRAINS` gains `charger` and `swooper`): the Gloom slime
  (`gloom_slime`) is a `hopper` with its own numbers (faster, 2 HP) and a `split`: the first
  blow that hurts it without beating it pops it into two `gloom_slime_small` (1 HP), so
  Tanner's 2-damage hit beats it whole (`splitSpots` in `systems/slimeBrain.ts`, WorldScene
  `splitSlime`). The rock beetle (`rock_beetle`, `entities/RockBeetle.ts`,
  `systems/beetleBrain.ts`, 3 HP) wanders; when the leader is in its row or column, within
  `chargeRange` and with no wall tile between (`lineUp`, `clearLine`; Enemy `setGround` gives
  it the room's walkable test), it scrapes and charges straight until the physics body is
  blocked or touching on that side, then is dizzy for `dizzyMs`. Blows clink off its shell
  (`blocked`) unless it's dizzy; a bomb's blast (`HitSource.blast`) always lands and breaks
  the shell for good (it switches to the `rock-beetle-broken-*` sheets), after which any blow
  lands. The boomerang stuns it. The bats (`crystal_bat`, `dusk_bat`, `entities/Bat.ts`,
  `systems/batBrain.ts`, 1 HP) sleep until the leader comes within `wakeRadius`, then swoop at
  him in a wavy line, fly off and come again; they fly a little off the ground, over pits
  (Enemy `flies`: WorldScene keeps pits apart from walls for enemy colliders). The boomerang
  knocks one to the ground, harmless, for the stun; any blow beats it. In a dark room a
  crystal bat shows only in the boys' light, fading out `BAT_SEEN_FADE_PX` beyond it
  (`seenInLight` in `systems/lighting.ts`), with a small cyan glow that lights no floor
  (`LightSource.glowOnly`); the dusk bat is always seen. Loot tables `gloom_slime`,
  `gloom_slime_small`, `rock_beetle` (may drop bombs) and `bat`. Test maps (no door;
  `assets-source/maps/test-enemies-2.py`): `test-enemies-2` (bombs and boomerang chests, two
  Gloom slimes, two beetles, both bats, a pit) and the dark `test-enemies-2-dark` (three
  crystal bats).
- Dungeon 2 build step 7, getting there: `glimmer-lake` and the dark `mines-trail` are in the
  game (`assets-source/maps/import-d2-trail.py`; edit them in `public/assets/maps` from now on;
  new sheets `tiles-lake`, `tiles-trail`). Firefly Meadow's `east-edge` leads to the lake (its
  fog is gone). The trail's stairs north are blocked by three `boulder`s (flags
  `boulder_mines_trail_1..3`) and a fog wall (flag `d2_cleared`, with an inspect,
  `trail_pass_fog`); behind them the `north-edge` door leads to Foggy Pass. Two dusk bats on
  the lake's east shore.
- Gloomstone Mines rooms 1 to 5 (Dungeon 2 build step 8): `gloomstone-gate` (torch gate north,
  two Gloom slimes, arrival lines), `-junction` (crossroads; north a cracked `mine_wall` with
  the warning scratched on it, an alcove behind it until room 7; pots, coin chest), `-carts`
  (Tanner pushes the cart west and down onto the plate that opens the gate before the key door
  south), `-crumble` (a ledge over a chasm, three tiles of crumbling floor for Oliver's dash,
  crystal bats, Small Key 1) and `-depot` (the cart lane behind timber frames, its mouth filled
  by the cart, so only the cart reaches the timed plate; the pegs round the bombs chest open
  for 5 s behind two tiles of crumbling floor; the chest keeps them down). All dark, dungeon
  `gloomstone` in DUNGEONS, one sheet (`tiles-gloomstone`), drafted by
  `assets-source/maps/gloomstone-srw.py` (which also put the trail's `mines-door` in). A rail
  starts a tile behind its cart, so no bumper stands where Tanner pushes from. Lines in
  `src/data/dialogue/dungeon2.ts`. Edit the rooms in Tiled from now on.
- Gloomstone Mines rooms 6 to 10 (Dungeon 2 build step 9, same script): `-storeroom` (optional,
  through a cracked wall in room 1's north wall; crates, pots, a big chest of 30 coins),
  `-beetles` (up through room 2's cracked wall; three rock beetles behind a clear gate, two
  flagged boulders in the west door, the small-key door east and the big door north, opened
  with the Tentacle Key, no door behind it until room 11), `-gallery` (four torches open
  Small Key 2's alcove: one behind a cracked wall, one on a ledge down a one-tile path whose
  boulder (a `block`, look `boulder`) Tanner pushes west into the corner; the pit is five
  tiles across elsewhere), `-switchback` (Oliver dashes a pit to the cart; the points start on
  a dead end, and their timed lever stands on an island, so Tanner throws the boomerang
  straight up from where he pushes, then pushes before they spring back; the right branch
  ends on the plate that opens the east door) and `-shaft` (a flagged boulder on the tile
  Tanner pushes the cart from; the cart's lane runs behind timber frames to a timed plate
  that drops the pegs round the Tentacle Key's big chest, behind crumbling floor). Item
  `tentacle_key` (`has_tentacle_key`, used up by `door_gloomstone_beetles_north`), icon
  hand-painted by `assets-source/items/tentacle-key/paint.py`. Doors through a cracked wall are
  a three-tile alcove cut into the north wall, the door strip along its top.
  Timers lengthened for touch play (issue #137): the switchback's lever holds the points for
  6 s, the shaft's plate drops its pegs for 5.5 s; `maps.test.ts` keeps each window at least
  twice the fastest run through it.
- Rocktopus (Dungeon 2 build step 10): a boss in a crystal pool (`ENEMY_BRAINS` `rocktopus`,
  `entities/Rocktopus.ts`, pure brain `systems/rocktopusBrain.ts`, numbers `ROCKTOPUS` in
  `src/data/bosses.ts`). 12 HP; phases slam, rocks (from 8 HP: thrown rocks that break into
  pebbles, every third leaving a bomb, and a tentacle sweep along a row that a dash gets
  through) and ink (from 4 HP: faster; ink on the leader shrinks the lantern light to the
  `inked` light kind for `darkMs`). Tentacles come up from Tiled `tentacle_hole` points (the
  two nearest the leader). He can't be hurt by touch or sword until beached: a bomb landing
  on him or blowing beside a rising or standing tentacle knocks off one of three rock plates
  (Enemy `blastAt`, which WorldScene's explode calls instead of damage; `catchesThrow` keeps a
  bomb thrown onto him from sinking in the pool). With all three off he flops onto the shore,
  dizzy, and blows land; then he slides back and they grow again. Events `boss_rock_landed`
  (a bomb drop) and `boss_inked`. Art: PixelLab Custom characters, look B "sleepy grump with
  the crystal crown" (`assets-source/rocktopus/`: `plates.py`, `frames.py`, `pack.py`,
  `effects/paint.py`, the tentacle in `tentacle/`); rise, sink and sweep are drawn in code.
  Test map: `test-boss-2.tmj` (no door; `assets-source/maps/test-boss-2.py`, from the
  Gloomstone room kit).
- Gloomstone Mines room 11 and the ending (Dungeon 2 build step 11): `gloomstone-cave`
  (`assets-source/maps/gloomstone-cave.py`, which also put the door under room 7's big door):
  Rocktopus in his pool (the kit's pit), four `tentacle_hole`s, pots in the corners, a 5-bomb
  pickup by each side wall (`bombs-5`: a `PickupDef` with `bombs`, only there once the team has
  bombs, left lying while the bag is full; a pickup's `respawn_ms` brings it back that long
  after it's taken; `assets-source/maps/cave-bombs.py`, picture by
  `assets-source/items/bomb/pickup5.py`), and clear
  gates (`d2_cleared`) on the way back and on the mine tunnel out, a north-wall alcove to the
  trail's `mines-door` (one way, like Thornroot's tunnel). A beaten boss's scene is shared:
  WorldScene `beatBoss` takes any `Boss` (`entities/Enemy.ts`: `defeat`, `sulk`, `flop`;
  `BossDefeat` in `src/data/bosses.ts`: what it coughs up, its lines, timings). Rocktopus sits
  dizzy, slumps, coughs up Glow Stone 2 (item `glow_stone_2`, flag `glowstone_2`; the cyan
  crystal and icon from `assets-source/objects/glow-stones/crystals.py 2`), says
  `rocktopus_defeated`, slides back and sinks; then the gates open and the heart container
  (`heart_container_d2`) appears. Speaker `rocktopus` (a 32x32 crop of his face). Arrival lines
  `gloomstone_cave`; Grandpa (`grandpa_after_d2`) and Pip (`pip_after_d2`) send the boys to
  Foggy Pass. `maps.test.ts` checks the cave.
- Foggy Pass and Foggy Peak (ROADMAP step 18, finished 2026-12-26; plan
  `docs/plans/foggy.md`, approved 2026-12-21). Build step 1: `foggy-pass` and the dark `foggy-peak` are in the game
  (`assets-source/maps/import-foggy.py`; edit them in `public/assets/maps` from now on; new
  sheets `tiles-pass`, `tiles-peak`). The mines trail's `north-edge` leads to the pass once
  `d2_cleared` lifts its fog (the boulders still need bombs); an `inspect` may take
  `until_flag`, so the trail's fog line goes with it. The peak's `tower-door` leads
  into Dungeon 3's `tower-gate` (step 19). Gloom slimes on
  both, arrival lines in `src/data/dialogue/foggy.ts`. Build step 2, the fog wisp (`drifter`
  brain, `fog_wisp`; `systems/wispBrain.ts`, `entities/FogWisp.ts`): fades in and out
  (`shownMs`, `fadeMs`, `fadedMs`; faded it can't hurt or be hurt) and drifts after the leader
  over pits. An Enemy may have `passesThrough` (sword, thrown things, carts and the boomerang
  skip it) and `setLit`: WorldScene tells it each frame whether the boys' lantern circles
  (`lanternCircles`, any map, once the team has the lantern) are on it; only then do blows
  land. A blast lands whenever it's shown. In the dark it gives a faint violet glow
  (`glowingWisps`). Art (build step 4): a PixelLab Custom character, look C "mist swirl" (a swirl of
  Gloom mist round two gold eyes), its 8-frame `fog-wisp-drift` loop (it blinks once) packed by
  `assets-source/fog-wisp/pack.py`; south only, like the bats. Test map `test-wisp`
  (dark, no door). Build step 3, the mist: a map with the bool property `mist` (only
  `foggy-pass`) gets the Darkness overlay in ART.md's Gloom `#3c2a5a` (`MIST_COLOR`,
  `MIST_ALPHA`; look B, picked from `assets-source/objects/mist/mist-options.png`), and the
  lantern clears the boys' circles in it (no warm glow). Clouds drift east over it, wrapping
  round (`entities/MistPuffs.ts`, `systems/mist.ts`, `MIST_PUFFS` in `src/data/fog.ts`): the
  Overworld pack's four clouds in Gloom purple at 2x (`mist-clouds`, look C, cut by
  `assets-source/objects/fog-wisp/cut-clouds.py`). Build step 4 (art) is done.
  Build step 5 (`assets-source/maps/foggy-enemies.py`): the pass has two Gloom slimes, a rock
  beetle and two wisps, with a `first-wisp` trigger (`first_wisp` lines) across the only way
  west; the peak has two Gloom slimes and three wisps. A fog `gate` with bool `clear` (and a
  `flag`, optional `dialogue_id`) is a clear gate made of fog: up only while the room's enemies
  are out, then it lifts for good, fades (`FOG_WALL.liftMs`) and says its lines
  (`FogWalls.lift`). The peak's `tower-fog` in front of the tower door uses it
  (`peak_fog_cleared`, `peak_fog_lifted`).
  Played through (checklist in `docs/plans/foggy.md` §6). Next: step 19, Dungeon 3: plan
  `docs/plans/dungeon-3.md`, approved 2026-12-31 with the recommended answers.
- Dungeon 3 (ROADMAP step 19, in progress; plan `docs/plans/dungeon-3.md`). Build step 1, the
  shield: no button, it's up whenever the leader's hands are free (`isShieldUp`) and stops magic
  bolts that come from within `SHIELD_HALF_ANGLE` of the way he faces (`shield-raise-armed` frames,
  sparks, a small nudge back); nothing else, so older areas are unchanged. A bounced bolt goes
  back at the enemy that fired it if that's in front of him, otherwise straight ahead the way he
  faces, which is always so for a statue's (`bounceDirection`): that's how one is aimed. From the
  side or behind a bolt costs half a heart; a dash or the flicker lets it by. Bolts fly at
  `BOLT_SPEED` over pits and fizzle on what stops a thrown pot, clear gates, orbs and statues;
  bounced, they hurt enemies (`BOLT_DAMAGE`). Tiled `bolt_statue` point (middle of its base;
  `interval_ms`, optional `offset_ms`): solid, fires along its `direction` or, with bool `aims`,
  at the leader while it can see him, with a glow at its muzzle for `STATUE_WARN_MS` first. With a
  `flag` (its own; no switch or orb may share it) its own bolt sent back puts it to sleep for good
  and opens that flag's gates. A storm crystal is an `orb` with bool `needs_bolt`: only a bounced
  bolt lights it, the sword and boomerang clink off. Pure logic in `systems/shield.ts` and
  `systems/bolts.ts`, drawing in `entities/Bolts.ts` and `entities/BoltStatues.ts`, numbers in
  `src/data/bolts.ts`. Test map:
  `test-shield.tmj` (no door; `assets-source/maps/test-shield.py`). Build step 2, the
  storm puff (`zapper` brain, `storm_puff`, 2 HP; `systems/zapperBrain.ts`, `entities/StormPuff.ts`):
  hovers within `roamRadius` of where it was placed, so it may be placed over a pit, keeping its
  distance; every `zapEveryMs`, if it sees the leader within `noticeRadius`, it holds still, swells
  up for `warnMs` and fires a magic bolt. Enemies that shoot get a `BoltGun` from WorldScene
  (`Enemy.setGun`: `sees`, `fire`) and share the statues' shot clock (`tickShot`). A bolt bounced at
  the enemy that fired it follows it (`Bolt.homesOn`), so a good block never misses. A hit or the
  boomerang's stun makes it swell up again from the start. Test map: `test-enemies-3.tmj` (no door;
  `assets-source/maps/test-enemies-3.py`). Build step 3: cloud floor is the `crumble` look `cloud`
  (`sky` in `CRUMBLE_LOOKS`: a fallen tile goes in `CLOUD_WISPS` and shows the map's sky, not a
  pit; same rules and timing). A `torch` with bool `relight` has no flag and saves nothing: it
  burns when the room loads, can be blown out (`TorchPuzzle.blowOut`) and lit again with the
  lantern; nothing may list it in `needs_torches`. A lit room with such torches is a `gloom` room
  (`Room.gloom`, worked out from its torches): the darkness closes in while any is out and lifts
  once all burn (`tickGloom` in `systems/gloom.ts`, `GLOOM_FALL_MS`, `GLOOM_LIFT_MS`), and like a
  dark room it can't be entered without the lantern. A Tiled `gust` rectangle (optional `torches`
  "a,b", else all) blows them out each time the leader steps in. Test map: `test-cloud.tmj` (no door; `assets-source/maps/test-cloud.py`). Build step 4,
  the art. The tower's look is A, "Gloom purple", with look C's grey edge cloud on the
  roof only (`assets-source/maps/tower-options.png`; the white cloud is floor to walk on).
  `tiles-tower` is made (`build.py` `tower()`): the Dungeon pack kit in Stone turned purple
  (`TOWER_FLOOR`, `TOWER_WALL`), a rug, stairs (one row, repeats down) and a brazier column, plus
  windows, a star brick, night sky, sky clouds and the `Edge cloud` corner terrain drawn by
  `assets-source/objects/tower/make.py`. `assets-source/maps/tower-tiles.py` laid `test-cloud` with
  it, and draws a hall and a roof to look at (`tower-tiles-check.png`). The
  tower's own things are in too (`assets-source/objects/tower/objects.py`): gate looks
  `portcullis_tower` (`_e`, `_w`) and `pegs_tower`, lock looks `chain_door_violet_n`, `_e` and
  `_big`, the bolt statue (the Fire Dungeon pack's gargoyle: violet eyes, white before a shot,
  darker asleep) and the storm crystal (the Market pack's gem on a stand, gold once lit).
  `test-shield` is laid with the tower tiles and shows them. The storm puff is a PixelLab Custom
  character, look B "bolt tail" (`assets-source/storm-puff/pack.py`: hover, charge, when it lights
  up white and gold and swells, and hurt; south only). Cloud floor is a seamless PixelLab texture
  (`assets-source/objects/tower/cloud.py`) drawn as an `edged` crumble look: each tile's frame is
  picked by its open sides (`edgesOf` in `systems/crumble.ts`), again whenever one falls, so a
  hole gets puffy edges too. Step 4 is done. Build step 5, floors 1 and 2: the peak's
  `tower-door` leads into `tower-gate` (great hall, Morty's portrait, the small-key door east, the
  back stairs in fog until `tower_knight_beaten`), then `-gallery` (the shield's lesson: a lane
  statue sent its own bolt sinks the pegs, an aiming one's bolt goes to the storm crystal; Small
  Key 1), `-puffs` (two storm puffs over a hole, clear gate), `-terrace` (outside; a cloud dash to
  coins, the small-key door, the cracked wall to `-pantry` and its piece of heart), `-cloudwalk`
  (stone islands, cloud between, an orb for the boomerang, Small Key 2) and `-crossfire`. There a
  block plugs the one-tile neck over the sky, so only Tanner gets through, and it shields him
  from the statues; the timed storm crystal sinks the pegs over a gap Oliver dashes, and a
  trigger past them (`trigger_tower_crossfire_over`, the gate's `stays_open_flag`) keeps them down
  so the way back from room 7 is never shut. Its stairs up lead to room 7. All lit,
  one sheet, dungeon `tower`, drafted by `assets-source/maps/tower-srw.py`; edit the rooms in
  Tiled from now on. New: cracked look `tower_wall`, the `shield` hint (done by blocking), the
  portrait and pantry furniture at the end of `tiles-tower`, lines in
  `src/data/dialogue/dungeon3.ts`. `maps.test.ts` also tries every dash, so no puzzle can be
  skipped that way. Build step 6, the Gloom Knight (`gloom_knight`, 10 HP; pure brain
  `systems/gloomKnightBrain.ts`, `entities/GloomKnight.ts`, numbers `GLOOM_KNIGHT` in
  `src/data/bosses.ts`): in his armour he walks after the leader and brings his sword down on a
  shaded strip of floor; blows clink off except while it's stuck (2 s) or a bomb has him
  staggering. Every 2 HP he loses, his helmet pops off and the fog pours out: it slips away
  first, then drifts after the boys and can only be hit in the lantern light (`setLit`,
  `passesThrough`; the boomerang holds it, a blast always lands), then goes back in and he's
  faster. He's a `Boss` with no stone (`BossDefeat.coughs` is optional): he falls in a heap, the
  helmet rolls over and says `gloom_knight_defeated` (speaker `gloom-knight`), the fog drifts off.
  `entities/BossBar.ts` is the health bar (the two older bosses still draw their own). In the
  dark he lights himself. Test map: `test-boss-3.tmj` (dark, no door;
  `assets-source/maps/test-boss-3.py`). His art is look B, "horns and plume": two PixelLab
  characters, the armour (walk and swing in four directions, 64x56 frames, feet on row 52) and the
  fog (a drift loop, 40x40), packed by `assets-source/gloom-knight/pack.py`, which also cuts the
  helmet, empty suit and heap. His sword is always its own picture (hand-painted, `paint.py`
  there), so it can stay stuck in the floor. Step 6 is done.
  Build step 7, rooms 7 to 10 (`assets-source/maps/tower-dark-srw.py`, which imports
  `tower-srw.py`; edit the rooms in Tiled from now on): `tower-dark` (up crossfire's stairs, two
  fog wisps, two torches open the gate west, the small-key door north), `-library` (four torches
  open Small Key 3's alcove: two in plain sight, one behind a cracked `tower_wall`, one in a nook
  behind a loose bookcase, block look `bookcase`, 2x2, that only comes out by pulling it two tiles),
  `-knight` (the Gloom Knight, `until_flag` and two clear gates on `tower_knight_beaten`, which
  also lifts the fog off the great hall's back stairs) and the lit `-landing` (safe; the back
  stairs down to the hall, and the violet big door with nothing behind it until step 8). Rooms 7
  to 9 are dark. Item `hat_key` (`has_hat_key`) opens the landing's big door.
  Two rules changed in WorldScene for every room: a pushed or pulled block is stopped by anything
  solid standing there (`standingSpots`: torches, orbs, statues, pots), not only walls, and a
  knock back onto a door never counts as walking through it, its last push included
  (`KNOCK_TAIL_FRAMES`).
  Build step 8, rooms 11 to 13 (`assets-source/maps/tower-works-srw.py`, which imports
  `tower-dark-srw.py`; edit the rooms in Tiled from now on): `tower-works` (through the landing's
  new west doorway; right to left: a flagged boulder to bomb out of a lane, so Tanner can push the
  block onto the plate; a lever over the sky for the boomerang; three tiles of cloud for Oliver's
  dash; an aiming statue's bolt bounced up onto the storm crystal opens the gate west),
  `-attic` (hats everywhere; two storm puffs, a fog wisp and a Gloom slime hold the clear fog in
  front of the Hat Key's big chest) and `-bedroom` (behind the landing's big door, no enemies: his
  poster, curtains, bed and one cup are `inspect`s that show why he did it; its stairs to the roof
  are fogged until step 10). An `orb` may take `look` `lever`: the same rules, drawn as the mines'
  lever. Art at the end of `tiles-tower`: the storm machine (PixelLab), hats, poster and blackout
  curtains (`assets-source/objects/tower/make.py`), and furniture from the packs.
  Build step 9, Morty Muks (`morty_muks`, 15 HP; pure brain `systems/mortyBrain.ts`,
  `entities/MortyMuks.ts`, numbers `MORTY` in `src/data/bosses.ts`), a third of his health each:
  bolts (one, two, then a fan of three; only a bounced one knocks him down, dizzy, and only then
  does the sword hurt him), copies (a ring of four who fire in a mixed-up turn; only he has a
  shadow; the boomerang or a bounced bolt pops a copy or brings him down, a sword pops one but a
  bolt comes back; Oliver points out the shadow after two rings) and the Gloom (he blows out every
  `relight` torch; nothing hurts him in the dark, at most two small Gloom slimes creep in; all lit
  again he's dazzled, and getting up he blows out two). No blow takes him past the next third. His
  copies are enemies of their own (`Enemy.copies`), `HitSource.bolt` marks a bounced bolt, and he
  talks to the room through `boss_blew_out`, `boss_called_slime` and `boss_says`. The `heart`
  pickup (`heals` in PICKUPS) lies there at full health like the bombs; give it `respawn_ms`.
  Test map: `test-boss-4.tmj` (no door; `assets-source/maps/test-boss-4.py`).
  Build step 10, the roof and his ending: `tower-roof` (room 14, `assets-source/maps/tower-roof-srw.py`;
  edit it in Tiled from now on), up the bedroom's stairs (the fog there is gone). No walls: grey
  edge cloud laps over the floor. Clear fog (`d3_cleared`) shuts the stairs and, at the north
  edge, Morty's parked storm cloud (`parked cloud`, the end of `tiles-tower`, in Above), whose
  `cloud` door is the one-way way down to the peak. Beaten, he sits in a heap and says
  `morty_defeated`, which sets `d3_cleared` and gives `glow_stone_3` (an item only, never a
  pickup): when a beaten boss's lines give an item, `bossSays` has the leader hold it up first.
  Then he cheers up (`morty-happy`) and poofs away. Grandpa (`grandpa_after_d3`)
  sends the boys to Pip, who takes the stones (the ending, below).
  Next: step 11, the playthroughs of the whole tower on PC and a phone.
- The ending (ROADMAP step 20, in progress; plan `docs/plans/ending.md`, approved 2027-01-01 with the
  recommended answers). Build step 1, the lamp: with `d3_cleared` and all three Glow Stones Pip's talk
  starts the cutscene `lamp_lit` (a `Conversation` may have `startsCutscene`; the game comes back to
  where the boys stood); with one left behind in its dungeon he says which (`DIALOGUE_VARIANTS`' `when`
  may be a list: all must be set). The scene plays on the storm's map (marks `lamp-*` in
  `build_storm.py`), starts `foggy`, and has three new steps: `fog-lift`, `night` (how much dark is
  left) and `beam` (the lighthouse beam turning, `BEAM` in `src/data/cutscenes/effects.ts`,
  `systems/lighthouseBeam.ts`; `sparesTower` keeps it dark towards Morty's tower, due east). A
  cutscene's `setsFlag` (`lamp_lit`) is set and saved when it ends or is skipped, and takes the
  stones off the Pause list (`usedUpBy`). Lines in `src/data/dialogue/ending.ts`. Build step 2,
  the festival: a `CutsceneDef`'s `then` says what follows (another cutscene, or a room and spawn;
  none = back where the boys stood). `lamp_lit` leads to `one_week_later` (the caption), which
  brings the boys into `pinebrook-festival` (40x22, no doors, no enemies), look C "lantern night"
  with look B's supper table, from `assets-source/maps/festival-options.png`. Drafted from the real
  village's columns 15-54 by `assets-source/maps/festival-srw.py` (edit it in Tiled from now on; its
  own sheet `tiles-festival` joins the strings of lanterns to what they hang over). A map with the
  bool property `evening` gets a deep blue Darkness (`EVENING_COLOR`, `EVENING_ALPHA`) lit by its
  `glow` objects (new colours `pink`, `green`); a cutscene with `evening` lights its map the same
  way. Everybody has a line (`festival_*`); Morty stands at the east edge in the hat from his attic
  (character and speaker `morty-festival`, recoloured by `assets-source/objects/festival/hat.py`),
  and his talk starts the cutscene `fireworks`. Until `game_complete` is set Pip takes the boys to
  the festival again (`pip_festival`). Build step 3, the fireworks: a cutscene step `firework` sends
  a rocket up from a spawn and bursts it `rise` px above (`FIREWORKS_SHOW` in
  `src/data/fireworks.ts`: balls, rings, the fizzle, and the finale, a giant chicken drawn from rows
  of letters). Every spark is worked out from its age alone (`systems/fireworks.ts`), drawn by
  `entities/Fireworks.ts` over the dark, and its colour falls on the ground (light kind `firework`);
  no full-screen flashes. `hop` makes actors jump for joy, and `night` above 1 darkens the ground
  while rockets fly. Then the boys' argument, `game_complete` and "The End". Build step 4, the
  credits (`scenes/CreditsScene.ts`, a `then` of `{ credits: true }`): the words in
  `src/data/credits.ts` climb a night sky over Pinebrook (pictures by
  `assets-source/objects/credits/paint.py`), with small far-off fireworks (`far_*`), the boys
  walking along the bottom and the chicken running past; holding Interact or a finger hurries
  them, Pause or "Skip" ends them. Pure layout and climb in `systems/credits.ts`. Whoever
  LICENSES.md names for something we ship must be in there (`tests/credits.test.ts`).
  `scenes/storyNext.ts` (`goToNext`) moves on from a cutscene or the credits; for now the boys are
  back in the village after them. Next: step 5, the post-credits scene.
- Pebble Cove and Morty's lookout (ROADMAP step 19b, build step 1 done): `pebble-cove` and
  `morty-lookout` (20x22 each, optional, a dead end) are in the game, brought in by
  `assets-source/maps/import-cove-lookout.py`; edit them in `public/assets/maps` from now on. New
  sheets `tiles-cove`, `tiles-lookout`; `tiles-rowboat` is used by the cove. Over Lighthouse
  Hill's east bridge, or straight up the beach from Firefly Meadow (`cove-meadow-beach.py`: 18
  tiles wide; a `door` with bool `keeps_place` brings the boys out at the same spot along the
  edge, `arrivalAlong` in `systems/rooms.ts`), no gate of their own (the way there needs `d1_cleared`). Arrival lines, and
  `inspect`s on the rowboat ("B + S", Grandpa and Old Squall), the telescope (the far-off ship)
  and the book of unsent invitations: `src/data/dialogue/coast.ts`. Three slimes in the cove; two
  slimes and a dusk bat at the lookout. The rest follows `docs/plans/coast.md`
  (approved 2026-12-28 with the recommended answers). Its build step 1 is done: Tiled `critter`
  objects with a `kind`, harmless and untouchable: `crab` (rectangle, the open strip of sand it
  scuttles along, sideways only) and `gull` (point, its perch; it flaps off out to sea when the
  leader comes near and comes back once he's gone). Pure logic in `systems/critterBrain.ts`,
  drawing in `entities/Critters.ts`, numbers in `src/data/critters.ts`, art by
  `assets-source/objects/critters/make.py` (also the bottle, `tiles-cove` tile 44). The cove has
  three crabs, a gull on the dock and the bottle (`cove_bottle`, an `inspect`), placed by
  `assets-source/maps/cove-critters.py`. Step 2 is done: the `heart-piece` pickup
  (`heartPiece` in PICKUPS) needs a flag named `heart_piece_<map>_<name>` (in FLAGS; exactly one
  spot each); the count comes from the flags (`systems/heartPieces.ts`, `src/data/heartPieces.ts`,
  save version unchanged). Taking one holds it up with "Piece of Heart!
  (2/4)"; the fourth is held up as a whole heart, calls `addHeartContainer` and sparkles. The Pause screen shows the heart and
  "Pieces of Heart: 2/4" top-left once one is found. Art: the piece is the Ranch pack's
  `heart_04` (the user's pick), the Pause heart Ninja Adventure's quarters, both recoloured (`assets-source/objects/heart-piece/cut.py`). Test map: `test-heart.tmj` (no door;
  `assets-source/maps/test-heart.py`). The first is on the lookout's rock (step 4).
  Step 3 is done, the tide-pool puzzle in the cove (`assets-source/maps/cove-sandbars.py`): Oliver
  dashes from the dock to a sandbar, Tanner pulls the bleached stump (block look `driftwood`) out
  of the gap in a row of rocks, a boomerang through the gap lights an orb out at sea, and the rope
  bridge (gate look `rope_bridge`: like pegs, but one bigger `picture`, with its own `sinkMs`)
  drops to a second sandbar and its chest (30 coins). A `gap` with bool `water` splashes
  (`SPLASH`) instead of puffing. Art: `assets-source/objects/rope-bridge/paint.py`.
  `maps.test.ts` tries every place the stump can go.
  Step 4 is done, the lookout's puzzle (`assets-source/maps/lookout-puzzle.py`, look B): Tanner
  pushes the boulder right once and up twice onto the plate, the pegs (`pegs_thornroot`) sink, and
  Oliver dashes the rotten planks to the red rock and its piece of heart. A `crumble` takes a
  `look` (`CRUMBLE_LOOKS` in `src/data/crumble.ts`): `floor` (default) or `planks` (a sheet laid
  over the area; over the sea, so a fallen tile splashes and shows the map's water, not a pit).
  A `pickup` with bool `wedged` can't be fetched by the boomerang (it would skip the dash). A save
  made on crumbling floor starts at the default spawn. The telescope spots the piece until it's
  taken, then only the ship (`lookout_telescope_ship`). Art: `assets-source/objects/lookout-rock/
  make.py` (the rock is `tiles-lookout` 144-159).
  Step 5 is done, the sea cave (`assets-source/maps/sea-cave.py`, look B): a slate rock on the
  cove's west beach whose front is a `cracked` with look `slate_rock` (32x32, over the open mouth
  in `tiles-cove` 48-63; an `inspect`, `cove_crack`, hints at bombs until it's gone). The
  `sea-cave-door` leads to `sea-cave`, a lit one-screen grotto: crystals, two crabs, flat stones
  over a pool to the second piece of heart (`heart_piece_sea_cave_pool`), no enemies. Its walls
  are their own sheet, `tiles-sea-cave` (`assets-source/objects/sea-cave/make.py`); edit the room
  in Tiled from now on. Step 6: played through on PC
  (2026-12-31); the phone playthrough is left.
- Dungeon 2 is finished (played through on PC, 2026-12-21; plan in `docs/plans/dungeon-2.md`).
  Build step 6: art. `tiles-gloomstone` is made (`build.py` `gloomstone()`; only `test-crystals` uses it so far): the Dungeon pack kit in Stone as in Thornroot, but the north wall's two brick rows are nine 48x32 PixelLab wall sections (plain, cracked, cyan and violet crystals, broken, timber brace, iron hook, grate; `assets-source/dungeon-2-walls/grid/`). `build.py` ramps `gloom` and `cyan` are only for pieces that name them. The crystal clusters are in (`crystal` looks, see Darkness and lantern). Pegs for in-room gates are in (see Quest 1 below). The rails and cart are in (see Build step 4 below). Crumbling floor in (see Build step 3). The bomb-able mine wall is in (cracked look `mine_wall`, see Build step 2). Timber and rail bumpers in (PixelLab; timber as `mine timber` tiles at the end of `tiles-gloomstone`: a support frame, a banded post, a log bundle, a crate and a barrel, tops in Above, bases solid; `test-cracked` shows them and all four bumpers). Bombs done too (see Build step 2), and the enemy sprites. Quest 2 is finished (played through on PC and a phone, 2026-12-18; plan in `docs/plans/quest-2.md`). Dungeon 1 is finished. Its plan is in `docs/plans/dungeon-1.md` (rooms,
  features, build order); its tiles are built ahead of the rooms: `tiles-thornroot` (look A,
  "bark hollow", picked from `assets-source/maps/thornroot-srw-options.png`; `build.py`: Gigantic
  Tree bark walls and leafy roof ring, Dungeon pack earth floor and moss, and a `Pit` corner
  terrain made from the Nature Dungeon A2 autotile by `a2_terrain`, drawn in Decor, not solid,
  since `gap` objects block) and two hollow-tree archways appended to `tiles-outdoors` (the
  woods' dungeon door and the boss room's exit tunnel); the asset to-do list is `docs/plans/assets-todo.md`. ART.md now
  has a Mushroom ramp and King Croakwart's colours. King Croakwart art is done and approved (not in
  the game yet): `assets-source/king-croakwart/` (base pose `base-south.png`, 64x64 frames,
  feet at row 62; idle 4, crouch 4, throat-puff 8, tongue 6, dizzy 4, hurt 4, defeated 8,
  each in `<animation>/drafts/snapped_N.png`, frame 0 = the base pose; hand-painted tongue
  segment and tip in `tongue/`). Landing reuses crouch backwards; the hop is done in code.
  Boomerang art is the user's own: three hand-drawn 16x16 frames in
  `assets-source/items/boomerang/mine/`, snapped to the Water ramp and the general outline by
  `preview.py` there, which writes `item-boomerang.png` (16x16 icon, the bend top-left) and
  `boomerang-spin.png` (128x16, 8 frames turning clockwise, made only by mirroring and quarter
  turns, with an atlas JSON; `BOOMERANG_FRAMES`, 24 fps) and a comparison board. No glow. The old PixelLab wood boomerang and `clean.py` are kept beside it.
  Later: a Zelda-style scroll at path edges instead of the fade. Tiles still
  needed: ambient flower animation. Every planned enemy so far is drawn. Dungeon 2's
  enemies are drawn and in the game since build step 5 (PixelLab Custom characters, in ART.md
  colours; sheets packed by `assets-source/pack-d2-enemies.py`):
  the rock beetle (`assets-source/rock-beetle/`: walk, scrape, hurt in four directions (west
  = east mirrored), dizzy, and a shell-broken state with its own set, `broken-*`; `clean.py`),
  the crystal bat (`assets-source/bat/`: fly, fold, wake = fold reversed, sleep, hurt, south
  only; `clean.py` also writes the brown dusk bat, `dusk-*`) and the small Gloom slime
  (hand-painted by `assets-source/slime-gloom-small/paint.py`).
- Known bugs: none open. Used keys: an item's `usedUpBy` (ITEMS) is the flag of the lock it
  opens; once set, `listedItems` leaves the key off the Pause list (it stays owned, `has_*`
  kept). Touch controls are tested and working on a real phone. Art note:
  the boys' sword-swing frames show only 5–8 px of blade, so the swing looks small.
- HUD: hearts (11x10, painted by `assets-source/ui/hearts/paint.py`), coin and key counts in one
  row on a navy plate, the leader's name on its own plate; layout in `src/data/hud.ts`. It ends
  above the hint bar.
- Text: every word on screen is white Jersey 15, drawn by `ui/SharpText.ts` (use it instead of
  `this.add.text`) on `ui/TextLayer.ts`, a canvas over the game canvas in device pixels, so the
  font's pixels are half a game pixel. It always shows over the whole game, so only use it for
  text nothing has to cover. Sizes and the letter-width table are in `src/data/font.ts`; size
  boxes and wrap rows with `textWidth` (`systems/textWidth.ts`). A new letter in dialogue must be
  in the table (`dialogueData.test.ts` checks).
- Title screen: the author's painting with the logo (`sprites/title-art.jpg`) is an `<img>` in
  `index.html` behind the game canvas, at full resolution and filling the window
  (`src/ui/titleArt.ts` hides it when a game starts; it is the loading screen too). The canvas is
  `transparent` for this. The menu is drawn in TitleScene; layout in `src/data/title.ts`. The logo
  alone is kept in `assets-source/title/logo.webp` (not used yet).
- Polish list: cosmetic fixes to do later go in `docs/polish.md` (the art note above is there too).
