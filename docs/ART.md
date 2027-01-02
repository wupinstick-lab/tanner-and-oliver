# ART.md — Art Style Guide

## Target look

Detailed 16-bit pixel art in the spirit of **A Link to the Past** and **Blossom Tales**:
richly shaded tiles, chunky readable characters, lots of small environmental detail.
Mood and effects borrow from **Minishoot' Adventures**: soft, bright, cozy colors,
very clear enemies and projectiles, and gentle glowing light effects.

One-line summary: _SNES-quality pixel art, cozy storybook colors, modern glow and polish._

---

## Technical rules (must always hold)

- Internal resolution 320x180; integer scaling only; Phaser `pixelArt: true`.
- Tiles: **16x16**. Characters: drawn about **16x24** inside **32x32 frames**
  (extra space for sword swings and effects). Bosses: 32x32 up to 96x96.
- No rotation or scaling of sprites by non-integer amounts (it breaks the pixels).
  Exceptions: particles and glow effects.
- Positions are rounded to whole pixels when drawn (camera `roundPixels: true`).
- All art is PNG with transparent backgrounds. No anti-aliased/blurry edges.
- Perspective: top-down 3/4 view. You see the tops **and** front faces of walls,
  houses, cliffs, rocks and characters.
- Light comes from the **top-left**. Highlights on top-left edges, shadow on bottom-right.

## Pixel art techniques (what makes it look detailed)

- **Shade ramps:** every material uses 4–5 shades (dark → base → light → highlight),
  not 1–2 flat colors.
- **Hue shifting:** shadows shift toward blue/purple, highlights toward yellow.
  Never shade by just adding black or white.
- **Outlines:** dark _colored_ outlines (deep brown, navy, dark green), not pure black.
  Characters get a full outline; ground tiles don't.
- **Drop shadows:** soft dark oval under every character, enemy, tree and pot.
- **Tile variety:** 3–4 variants of each common tile (grass, path, floor) placed
  randomly so the ground never looks like a repeating grid.
- **Edge/transition tiles:** grass-to-path, grass-to-water and cliff edges use proper
  autotile sets, never hard square seams.
- **Small details:** flowers, pebbles, grass tufts, cracks, moss, fences, signs, pots,
  barrels, little animals. Every screen should have something to look at.
- **Ambient animation:** water shimmer (4 frames), swaying flowers and grass,
  flickering torches, drifting leaves or fireflies.

## Dungeon rooms

Every dungeon is built from one kit, the Dungeon pack's sample dungeon rooms
(`dungeon-pack-full_version/legacy/legacy_tiles/atlas_x16.png`), snapped by `build.py` to
that dungeon's ramps: Thornroot Hollow (D1) in Wood, with iron in Stone; the Gloomstone Mines
(D2) in Stone; the Hero's Shrine in Stone with its floor and statues a step lighter (into White
feathers), a blue rug and blue flames; Morty's Cloud Tower (D3) in Gloom purple, the
walls a step darker than the floor, with cloud-white trim, gold stars, gold-framed windows on the
night (`#1e1a36`) and purple rugs (grey edge cloud on the roof only: the white cloud is floor to
walk on). A room is a box seen from 3/4 view: a bright floor sunk
between darker walls, with near-black beyond. A one-screen room (20x11) keeps 3 rows for
the north wall and 1 tile for each other side. Reference mock-up:
`assets-source/maps/thornroot-hub-brown.png`; plan and tile ids: `docs/plans/dungeon-style.md`.

- **Value order:** the floor is the brightest large area, the wall brick a step or two
  darker, everything outside the room near-black. The only bright parts of a wall are thin
  lines: coping, ledges, rims, pillar tops. Never a full tile of light, textured cap.
- **Floor:** big slab tiles in three values (light, mid, dark), with cracked and split ones
  now and then. Mostly mid; light round lights and in the middle of the room, dark now and
  then along the walls. Never one flat colour over a whole room.
- **North wall, top to bottom:** a dark walkway (the top of the wall, seen from above),
  brick under a light coping strip, brick over a light ledge where it meets the floor.
  Break it up every few tiles with an alcove, a grate, a wall torch or hanging vines.
  Doorways: a door or gate in the two brick rows, and the passage beyond it in the walkway
  row, between light rims.
- **East and west walls:** a thin light raised rim along the floor's edge, dark beyond.
- **South wall:** a light band over a strip of brick, in `Above` so the boys walk behind it
  in a south doorway.
- **Pits and ledges:** a lit edge on top and a short brick face down into the dark (the
  kit's platform edge).
- **Doors:** the kit's chained double door (32x32) in north walls; the chain's gem colour
  says what opens it (decided per dungeon). The kit has no side or top views: east, west
  and south versions are made from the kit's own pieces when a room needs one.
- **Moss and plants:** small moss patches and single sprigs on the floor, grass at the foot
  of the north wall (no big patches). Other plant life to suit the dungeon.
- **Contact shadow:** a dark band on the floor along the foot of the north wall and the
  west rim (light from the top-left). Pillars, blocks and other raised things cast a short
  shadow down and to the right.
- **Light:** soft glows round fires, crystals and glowing things, and darker corners.

## Outdoor areas

Every outdoor area follows the Super Retro World sample screenshots
(`SuperRetroOdyssey_ExteriorPack_week4/package/screenshots`, mainly 1, 5, 12, 22 and 35; the
model is screenshot 1, the Nature Dungeon pack's own sample), snapped by `build.py` to the
ramps above. Picked look: C, "terraced" (2026-12-13), from
`assets-source/maps/woods-style-options.png`; plan and tile ids:
`docs/plans/overworld-style.md`. A screen is never a flat sheet of one green: it has a lit
middle where the boys walk, darker ground under the trees round it, and at least one change
of height.

- **Grass:** the Nature Dungeon grass fill, with a tile of sprouts or tiny flowers now and
  then (about one in six), never in rows.
- **Forest floor:** dark grass in soft blobs round the trunks of trees and clumps (a tufted
  light edge, no straight sides). Clearings, paths and the spots where the boys stop stay
  light.
- **Paths:** dirt with a tufted grass edge, lumpy rather than ruled: bulge it out a tile
  here and there, round its corners, let it widen where paths meet. Cobble stays for the
  village roads.
- **Tree walls:** the edges of an area are dense trees, not single trees spaced out. Rows
  two tiles apart, so each crown (in `Above`) lies over the trunks of the row behind it (in
  `Decor`), never over another crown in the same layer; stagger the rows sideways. Single
  trees only inside clearings.
- **Terraces:** most screens have a raised area: the earth cliff kit (`tiles-outdoors`), a
  grass rim row the boys can walk on and two rows of rock face, with stairs (two tiles wide
  on a main path) up through it. The cliff tiles don't bring their own grass: the area's
  grass shows through round the rock, so there are no seams. Where a terrace ends inside a
  screen, its end column runs straight down to the ground; there is no rock line up its side
  above the rim (the top just meets the grass beside it). Slate (grey) is for Lighthouse
  Hill, the coast, Foggy Pass and Foggy Peak.
- **Shadows:** one band along the foot of each face and down beside its end, meeting in one
  corner. It is the ground there one ramp step darker (grass, dirt and dark grass alike),
  with a wavy edge and a checkered fringe (see "Making maps look 3D"). Tiled can't darken
  what's under a tile, so these are shaded copies of the ground tiles, in `Ground`; keep
  the ground along a cliff foot plain (no sprouts) so the set stays small.
- **Details:** mossy boulders, mushrooms, ferns, stumps, roots and fallen logs in the
  clearings and along the tree walls, a few per screen, sitting on the ground (their tiles
  carry no grass of their own).
- **Light rays:** soft diagonal light from the top-left, over the whole screen (the Ranch
  pack's ray overlays, drawn by the game, not by tiles): gold in the woods and the green
  areas, none in dark areas, at night or in the Gloom. Each area may pick its colour.

## Making maps look 3D (outdoor areas)

Outdoor maps get the same 3/4 depth as dungeon rooms, never a flat sheet of grass. Use the
Super Retro World packs' cliff and mountain autotiles (snapped by `build.py`).

- **Cliff faces:** a raised area is a light top plus a darker wall 1 to 2 tiles tall on its
  south side.
- **One light direction** (top-left): south and east sides are darker on cliffs, trees and
  buildings alike.
- **Shadows:** shadow tiles under trees and buildings and along the foot of cliffs, drawn in
  the ramps' darker shades (hue-shifted, not a black overlay). Maps keep exactly the five
  layers, so there is no separate shadow layer: the flat `grass shadows` go in `Decor` over
  plain grass; in restyled areas the shadows are shaded copies of the ground tiles, in
  `Ground` (see "Outdoor areas").
- **Stacked heights:** terraces (lowland, hills, mountains) joined by stairs and ramps.
- **Overlap:** tree crowns and roof edges hang over the tile above them, in `Above`.
- **Water depth:** shore rims, and a darker edge where water meets a cliff.
- **Break up big flat grass** with tufts, paths, rocks and flowers.

Layers: cliff walls and shadows in `Decor`; solid walls also in `Collision`; tree crowns and
roof edges in `Above`. Lighthouse Hill, Foggy Pass and Foggy Peak are the most vertical areas: start the
look there.

### Painting a raised area in Tiled (the cliff kits in `tiles-outdoors`)

Two kits, the same shapes in two rocks: **slate** (grey; hills, peak, coast, like the
prologue) and **earth** (brown; low ledges in the green areas). Stamp them in `Decor` over
grass; the pieces are named in the tileset preview (`assets-source/tilesets/srw/tiles-outdoors-preview.png`).
Tiles marked `solid` go in `Collision` too.

1. **Top:** the plateau is plain grass (Ground). Put the north edge (`cliff edges`, top row)
   along its top, the faced west and east sides down its sides (second row; or the plain
   grass-rim sides, third row, for a low mound).
2. **Front face (south side):** three rows: the rim (walkable; the boys can stand on it),
   then two rows of rock (solid). Slate: the `slate cliff` piece; earth: `earth cliff face`.
   Its corners are the bottom two rows of `cliff edges` plus the face's end tiles.
3. **Shadows (light from the top-left):** swap the face's bottom row for `cliff foot in
   shadow` and the east side for `cliff east in shadow`; then `grass shadows` on the
   lowland: `foot` along the row under the face, `side` down the column east of the cliff,
   `corner` where they meet. The same side strip works east of a house.
4. **Stairs:** `cliff stairs` replaces the two rock rows where a path goes up (the steps
   are walkable, the rails solid).
5. **Higher terraces:** stand another plateau on top of the first. There are no inside
   corners, so an L-shape is two plateaus side by side or one on the other.
6. **Water:** `bank over water` is a low grass edge (no face) with its rock lip over the
   water terrain.

A map only has the tiles its own copy of the tileset had when it was made. After
`build.py` adds pieces, refresh a map's copy with
`python assets-source/maps/refresh-tileset.py tiles-outdoors <map key>` before editing it
in Tiled.

## Effects (Minishoot-inspired polish)

- **Glow:** light sources (lantern, torches, crystals, Glow Stones, fireflies) use
  additive-blend glow sprites; soft and subtle, never neon.
- **Lantern light:** in dark areas, a darkness overlay with a soft circle of light
  around the active boy; torches add their own light circles. Settings (numbers live in
  `src/data/lighting.ts`):
  - Darkness: `#1e1a36` (between the dialogue navy and gloom purple) at 90% opacity,
    never pure black, so the room's shapes stay faintly visible.
  - Light falloff: 8 brightness steps blended with a 4x4 ordered (Bayer) dither. It fades
    smoothly but every pixel stays crisp. Never use a blur or a scaled-up soft sprite.
  - Light sizes (radius): leading boy 44 px, follower 24 px at 70% strength, torch 36 px,
    small glow 10 px, medium glow 18 px, large glow 34 px.
  - A lit room has no darkness, but its `glow` objects still shine (the Hero's Shrine's blue
    flames and niches).
  - Flicker: each light's radius changes by at most 1 px, picked every ~140 ms (standing
    still is the most likely pick). Lights flicker out of step with each other.
  - Colour: lights cut holes in the darkness; colour comes from a soft additive glow on
    top: torches `#e06a3a`, crystals `#5ce0e8` (or violet `#a070e0`), fireflies `#f8f08a`,
    gold `#f0c850`, at 35% opacity. The lantern adds a faint `#f8f08a` tint (12%).
- **Crystals:** Water ramp (`#1f3f7a` `#2f64b0` `#4a90d9`), crystal cyan `#5ce0e8`,
  highlight `#c8ecff`, rock in the Stone ramp, cool outline `#1c2a3e`.
- **Hit feedback:** white flash on hit (2 frames), small knockback, tiny screen shake
  for heavy hits (Tanner) and bosses only. Cutscenes may also shake a little with thunder.
- **Defeat:** enemies pop into sparkles/puffs, never anything gory.
- **Particles:** dust puffs on Oliver's dash, sparkles on item pickup, leaves when
  cutting bushes.
- **Projectiles:** bright, high-contrast and round so they're always easy to see.

---

## Color palette

### Core ramps (dark → light)

| Material        | Colors                                            |
| --------------- | ------------------------------------------------- |
| Grass           | `#2d5a27` `#3f7d34` `#5aa845` `#86c95a` `#b8e07a` |
| Path / dirt     | `#6b4a2f` `#9a6f45` `#c49a63` `#e0c08a` `#f2dcae` |
| Water           | `#1f3f7a` `#2f64b0` `#4a90d9` `#7cc0f0` `#c8ecff` |
| Stone           | `#3a3a4f` `#5a5a72` `#8282a0` `#b0b0c8` `#dcdcec` |
| Wood            | `#4a2c1a` `#6e4428` `#946038` `#b8804e` `#d8a870` |
| Roof red        | `#5c1f24` `#8e2f33` `#c0453f` `#e0705a`           |
| Foliage (trees) | `#1f3d2a` `#2e5e38` `#46874a` `#6cb062` `#9ed482` |
| Skin            | `#7a4a32` `#b8764e` `#e8a878` `#f8d0a8`           |
| White feathers  | `#8282a0` `#b0b0c8` `#dcdcec` `#f8f2e4`           |
| Gold (trim)     | `#6a3c2a` `#a8642a` `#d89a32` `#f0c850` `#fff0a0` |
| Mushroom        | `#5c1f24` `#a83a2a` `#e06a3a` `#f0a070` `#f8d8b0` |
| Flower pink     | `#8e3a5e` `#c85a8a` `#f090b8` `#f8c8dc`           |
| Outline         | `#2a1e2e` (general), `#1c2a3e` (cool areas)       |

### Area moods

| Area                             | Mood              | Key colors                                                         |
| -------------------------------- | ----------------- | ------------------------------------------------------------------ |
| Pinebrook Village                | Warm, sunny, cozy | Grass + path ramps, red roofs, flowers in pink/yellow/white        |
| Whispering Woods / Hero's Shrine | Shady, magical    | Deeper greens, dappled light spots, mossy stone                    |
| Thornroot Hollow (D1)            | Earthy, overgrown | Browns, moss green, orange-red mushrooms `#e06a3a`                 |
| Firefly Meadow                   | Evening, soft     | Teal-blue grass at dusk, firefly glow `#f8f08a`                    |
| Gloomstone Mines (D2)            | Dark, sparkly     | Stone ramp, crystal cyan `#5ce0e8` and violet `#a070e0` glow       |
| Foggy Peak / Cloud Tower (D3)    | Stormy, magical   | Gloom purple `#3c2a5a` `#5a3e8a` `#8a6ac0`, cloud white `#eef0ff`  |
| The Gloom (everywhere)           | Creeping fog      | Purple-gray overlay `#3c2a5a` at low opacity, drifting fog sprites |
| Night (Prologue storm)           | Dark, rainy       | Darkness `#1e1a36` at 70% (lighter than caves), rain `#7cc0f0`     |
| Evening (Harvest Festival)       | Festive, cozy     | Darkness `#1e1e46` at 56%, lit by strings of coloured lanterns     |

---

## Characters

| Character           | Look                                                                     | Colors                                                                                   |
| ------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| **Tanner**          | Sturdy build, messy light brown hair, big grin                           | Hair `#a8784a` / `#c89a68` (light brown), blue tunic `#3f7fd1`, brown pants, brown boots |
| **Oliver**          | Slimmer, spiky dark brown hair, sneakers, scarf that trails when dashing | Hair `#3a2418` / `#5a3a26` (dark brown), red tunic `#c0453f`, gray pants, white sneakers |
| **Grandpa Bramble** | Long white beard, walking stick, old adventurer's hat                    | Green and brown                                                                          |
| **Pip**             | Tall, thin, round glasses, rain hat                                      | Yellow raincoat                                                                          |
| **Morty Muks**      | Short, round, huge hat and cape, grumpy eyebrows                         | Gloom purple, silver trim                                                                |
| **King Croakwart**  | Giant grumpy toad (Dungeon 1 boss), warty back, tiny crown, throat sac   | Grass ramp body, cream belly and throat sac (Path `#e0c08a` `#f2dcae`), Gold crown       |

### Animations (per playable character)

| Animation                       | Frames | Directions |
| ------------------------------- | ------ | ---------- |
| Idle (blink/breathe)            | 2–4    | 4          |
| Walk                            | 6      | 4          |
| Sword attack                    | 4      | 4          |
| Shield block                    | 1      | 4          |
| Hurt                            | 2      | 4          |
| Item use (boomerang/bomb throw) | 3      | 4          |
| Tanner: push/lift               | 4      | 4          |
| Oliver: dash                    | 3      | 4          |
| Item get (holds item up)        | 1      | down only  |
| Swap (spin + sparkle)           | 4      | down only  |

Enemies: at least idle/move (2–4 frames) and hurt (1–2 frames). Bosses get full sets.

---

## UI

- Hearts, coin counter, item slots and the active character's name at the top.
- HUD hearts are brighter than the world so they stand out: red `#f02030` (light `#ff8078`,
  shade `#b81830`) with a pure white `#ffffff` rim. Only the HUD hearts use these.
- Dialogue box at the bottom: dark navy `#1c1c2b`, cream border `#e8d7b0`,
  speaker portrait on the left (32x32 or 48x48, more detailed than the sprite).
- Font: Jersey 15 (Google Fonts) in white `#ffffff`, for every word on screen. It is the one
  pixel art with finer pixels than the game's: half a game pixel each, drawn sharp on a layer
  over the game canvas. Normal text at 1x, headings at 2x, no other sizes. Borders and frames
  stay cream. Text must stay readable on phones.
- Menus use the same navy and cream; small wood or stone frame details are fine.
- The title painting (`sprites/title-art.jpg`, the author's) is the one picture that isn't pixel
  art: it shows at full resolution behind the game canvas, with the pixel-font menu over it.

---

## Assets and files

- Starting assets: the **Super Retro** packs are the main tile source: Super Retro World
  (Exterior, Market, Nature Dungeon, Dungeon, Interior, Gigantic Tree and others), Super
  Retro Ranch and Super Retro Odyssey. Search them first (`docs/asset-catalog.md`), snap
  every pick to the palette in this file with `assets-source/tilesets/srw/build.py`, and
  never commit the packs or whole pack sheets (the license forbids distributing the assets).
  Characters, bosses and key items are made in PixelLab. The older packs (ArMM1998, Ninja
  Adventure, 0x72, PVFX Foundry, Redshrike, Buch) are fallbacks for what Super Retro lacks.
  Credit Gif, Noiracide and Romi in the game credits. Check every pack's license before
  using it; record it in `/public/assets/LICENSES.md`.
- Custom sprites (Tanner, Oliver, bosses) are drawn in Aseprite (or Piskel)
  and exported as PNG sprite sheets plus JSON.
- Sprite sheet layout: one row per direction in the order **down, left, right, up**.
- File names: `kebab-case`, `<thing>-<action>.png`, e.g. `tanner-walk.png`,
  `slime-hurt.png`, `tiles-village.png`.
- Every new asset must match this palette and the techniques above. If something
  doesn't fit the style, flag it instead of adding it.

## PixelLab: creatures use the Custom character type

Any creature that isn't a person (Humanoid) or a bear/cat/dog/horse/lion (Quadruped) is
made as a **Custom** character: slimes, mushrooms, turtles, toads, bats, clouds. This is
how the slime and the Puffshroom were made.

- Draw a first image (e.g. a Pixen draft), pick it and snap it to this palette, then turn
  it into a Custom character from that image. On the website: Character Type → Custom. In
  the MCP tools: `create_character_pro_flash` with `template_id: "custom"` and the image as
  `first_frame_url`. Starting from your own image only charges for the turn (about 1
  generation at 32x32).
- Custom characters have no skeleton, so animate them from a written motion
  (`animate_character`, mode `v3`). Pass this palette's colours as `palette`, so every
  frame comes back in ART.md colours and needs no snapping.
- Keep enemies in 32x32 frames like the slime (feet at row 25), facing south unless they
  need more.
- Small idle loops (breathing, bobbing) often come out stretched or with stray bits. A
  1-pixel squash made by hand from the base pose is cheaper and cleaner (see
  `assets-source/puffshroom/idle/make_idle.py`).
- Effects that leave the body (spore clouds, splashes) are their own sprites, painted by
  hand, not part of the creature's animation.

### Equipment (wearable, swappable items)

PixelLab characters made in the character creator (Tanner, Oliver and the villagers
included) have an **Equipment** panel (Experimental): items such as hats, clothes, a
backpack, a sword or a shield are made once on the character's turned views, then worn or
taken off and put onto its animations. Each item is its own transparent layer per
direction and frame, so the game can swap it at run time. MCP tool: `character_equipment`
(`make_item` with a slot such as head, top, back or hands, then `wear` and
`dress_animation`; `show`, `wear`, `take_off` and `recolour` are free).

Good uses here: the shopkeeper's silly hats (STORY.md) worn by the boys, festival outfits
for the ending, and possibly the sword and shield as items instead of separate armed sheets.
The game draws whole sheets today, so worn items would need either baking into the
sheets (export the character with the outfit on) or a small layer system in the game.
Check each item against this palette before using it.
