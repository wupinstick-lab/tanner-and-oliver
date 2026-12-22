# Asset needs vs the Super Retro World packs

Every art need from `docs/STORY.md`, `docs/ROADMAP.md` and `docs/plans/assets-todo.md`, with what the
game uses today and the best candidates from the new packs. Candidates are written
**pack / sheet / number** as on the contact sheets (see [asset-catalog.md](asset-catalog.md) and
`docs/catalog/<pack>.md`). The "Today" column was brought up to date on 2026-12-10, after the asset
switch (Phase 4.5): every map now uses the snapped Super Retro World sheets, and the old tilesets are
retired except where noted. Every new candidate still has to be checked against `docs/ART.md`
(ramps, outline `#2a1e2e`, light from the top-left) and snapped with `assets-source/tilesets/srw/build.py`.

Legend: **made** = our own art exists (PixelLab or hand-painted; keep it). **placeholder** = drawn in
code. **old pack** = from the ArMM1998 / Ninja Adventure tilesets; only `tiles-overworld`, `tiles-trees` and `tiles-cave` are left (Pinebrook's fountain and hen coop, and the test rooms). **`tiles-*`** names are our snapped Super Retro World sheets in `public/assets/tilesets/`.
**No match - make with PixelLab** = nothing usable in the new packs.

## Tile themes (areas)

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Pinebrook Village: grass, paths, flowers | **done:** `tiles-exterior` (Ground terrain: Grass, Dirt road, Cobble) and `tiles-market` | exterior / godot_autotiles 29 (grass), 16 (dirt path), 52 (grass on dirt), 56 (sand path); exterior / tileset_0 cells 24-31 etc. (grass tufts), 69-70 and tileset_1 83-85, 90-93 (flowers, flower beds); nature-dungeon / tileset_E (dirt, cobble and paving paths with grass edges) |
| Pinebrook: red-roof houses | **done:** exterior-pack red-roof houses in `tiles-exterior` (`tiles-house-red` is deleted) | exterior / tileset_3 red-roof houses (cells 60-63..., 107-111..., 155-159..., 219-223...); roof and wall 9-slices in exterior / tileset_5 (red tile roof 19-21...) and godot_autotiles 69-90 |
| Pinebrook: doors | the houses' door tiles in `tiles-exterior` | exterior / mz-characters 1-7 (house doors opening, 4 frames); ranch / sprites-extra 2-10 |
| Pinebrook: windows, planters, signs, fences, benches | `tiles-exterior`, `tiles-market` and `tiles-ranch` (the Ranch fence) | exterior / tileset_1 128-243 (windows, shutters, boxes), 13-15 (planters), 31,47,63 (signposts); exterior / tileset_0 101-103, 118-151 (log fence); ranch / fence_01, godot_autotiles 13-17 (fence terrain sets); market / tileset_B 128-180 (benches, notice board) |
| Pinebrook: farm (farmer, hens, crops) | the snapped Ranch picks in `tiles-ranch`; the hen coop is still old `tiles-overworld` | **Checked by eye (mockup):** ranch / `tiles/ground_01` 176-246 (tilled soil rows; 16-85 dirt patches with grass edges), `crops/<name>/growth_basic` (20 crops; carrot, lettuce, pumpkin, tomato, wheat, beetroot look best), `objects/objects_01` 112-165 (wooden crop signs with a picture), `tiles/fence_01` 16-99 (rail fence: corners, runs, posts, diagonals), `objects/objects_02` 24-28, 40-41 (barrels, buckets) and `objects_01` 16-53 (pots, crates, sacks). Also godot_autotiles 21-24 (field soil terrain sets); ranch / mvmz-animals 7, 14-20 (cows, pigs, sheep) for extra life. Hen coop: no match in any pack (make with PixelLab, or build one from exterior house pieces) |
| Farm fields (crop plot, well, barrels, meadow) | **done** with the same snapped picks: `tiles-ranch` (tilled soil, rail fence, crops, crop sign, well, barrels and buckets), `tiles-exterior` (grass and dirt road), `tiles-outdoors` (trees, bushes, flowers) | Same candidates as the Pinebrook farm row; nothing new snapped. Later, for extra life: ranch / mvmz-animals 7, 14-20 (cows, pigs, sheep); a barn not looked for yet |
| Pinebrook: fountain | old `tiles-overworld` (kept by decision; the village still loads that sheet) | No fountain in any pack. Closest: ranch / `objects/objects_02` 56-63, 72-79 (round stone wells, empty or with water, 2x2) and 88-127 (the same wells under a wooden roof, 2x3). **Decided: keep the old fountain** (old pack tiles) for the rebuild; the wells can stand elsewhere in the village |
| Pinebrook: well, market stalls, shop | `tiles-market` (the chosen stall) | **Chosen stall:** market / tileset_B blue canvas roof 117-119,133-135 over the counter 32-34,48-50 (3x4 tiles, roof covers the post tops), fruit crates 104-109 on the counter, snapped to the Water ramp; the flower cart 122-123,138-139 or crates fill the rest of the corner. Also market / tileset_C (shop fronts, hanging signs), tileset_B 120-121,136-137 (potion shelf); exterior / tileset_1 99-101 (stall counter) |
| Water (pond, creek) with shore, shimmer | `tiles-outdoors` Grass / Water corner terrain (4-frame Tiled animation, water tiles `solid`); the old ripple sheet is deleted | exterior / godot_autotiles 1 (water with grass shore, 4 frames), 12 (deep water), 13 (waterfall), 49-50 (lily pads); water-animation / root 2 (5-frame shimmer); nature-dungeon / autotile_A1 4, 5, 6 |
| Cliffs and raised ground | **done:** two cliff kits in `tiles-outdoors`, slate and earth (Odyssey cliff styles 2 and 1: edges, sides, corners, 2-tile face, stairs, a low bank over water, faces with their foot and east side in shadow) plus hand-made grass shadow tiles; both picked from `assets-source/maps/cliffs-srw-options.png`. No pack has inside corners or a cliff the terrain brush can paint; `tiles-cliff` is deleted | exterior / tileset_0 64-66.../96-98 (dark stone cliff), 168-170.../200-202 (earth), 216-218.../248-250 (grey stone), stairs 100; ranch / cliff_01 (stairs cell 192); odyssey-exterior / C 112-165 (orange rock) and 120-173 (slate); nature-dungeon / tileset_B boulder walls (16-86, 96-162) |
| Outdoor restyle (2026-12-13): the look of the Super Retro World sample screenshots (`SuperRetroOdyssey_ExteriorPack_week4/package/screenshots`, mainly 1, 5, 12, 22, 35) | flat one-colour grass, straight-edged paths, spaced-out trees, no light | **Searched 2026-12-13.** Screenshot 1 (the model) is built wholly from the Nature Dungeon pack. Tufted dirt path: nature-dungeon / autotile_A2 block 0. Dark grass patches (forest floor): autotile_A2 block 2 (block 9 has a light rim). Grass fill and sprouts: tileset_B 121, 137-143. Brown boulder ledge: tileset_B 20-87 (grey 16-82, lilac 96-163). Pond with dirt bank and foam rim: tileset_B 176-243. Autumn, blue and pink trees: tileset_C 56-143, 152-239 (green ones already in `tiles-outdoors`). Light rays: ranch / weathers/rays ray_01, ray_02 (gold, blue, red, white; 320x240 overlays, for code, not tiles). Cliffs: the earth and slate kits already in `tiles-outdoors`. Mock-ups of the woods' north-east screen: `assets-source/maps/woods-style-options.png` (`woods-style-options.py`). |
| Treehouse and treehouse yard | `tiles-treehouse` (made, PixelLab) for the tree; the yard uses `tiles-outdoors` (water, hedge, bridge, logs) | gigantic-tree / tileset_1 89-155 (tree house with door, 4x5) and 25-75 (log cabin on stilts); keep ours unless the new one fits better |
| Grandpa's house and other interiors | `tiles-home` (treehouse and Grandpa's house; Interior, Exterior and Dungeon pack pieces) and `tiles-shrine` (Hero's Shrine); `tiles-interior` is deleted | interior / tileset_B (walls, floors, windows), tileset_C (furniture, doors, potted plants, clocks), animation 1-4 (chests); exterior / tileset_4 indoor floors, stairs; market (shop interiors) |
| Pinebrook: trees, grass variety | `tiles-outdoors` trees (Nature Dungeon) and `tiles-exterior`; `tiles-trees` is left only in the test rooms | **Checked by eye (mockup):** exterior / tileset_1 106-108,122-124,138-140 (round tree) and 200-202,216-218,232-234 (dark round tree); nature-dungeon / tileset_C 8-10,24-26,40-42 and 11-13,27-29,43-45 (round green trees). Ranch / tree_01 is much more lime than ART.md Foliage. Grass variety: ranch / `tiles/ground_03` (grass shade patches and tufts) |
| Whispering Woods: dense trees, hedges, shade | `tiles-outdoors` (tree border, trees, logs, mushrooms, ferns, bushes) | exterior / tileset_1 72-153 (tall pine), 106-140 (round tree), 200-234 (dark round tree), tileset_0 20-55; nature-dungeon / tileset_C 8-47 (green trees), 176-199 (bushes); exterior / godot_autotiles 19, 21, 27 (hedge ground, wall top, wall face) |
| Hero's Shrine (outside and trial room) | `hero-shrine-locked/open` (the author's animated shrine) and `tiles-shrine` (floor, brick walls, pillar, rune plates); the pit is still drawn in code | nature-dungeon / tileset_D 8-138 (mossy pillars), 13-47 (carved stone seal floor), 12,28,44 (sword in stone pedestal), 232,248 (orb switch); dungeon / tileset_0 121-141 (rune floor plates), 165-199 (stone-block wall) |
| Thornroot Hollow (D1): root walls, dirt floors, moss, pits, root doorways | `tiles-thornroot` (bark walls, leafy roof ring, earth floor, moss, `Pit` terrain) and two hollow-tree archways in `tiles-outdoors`; rooms 1 to 5 built | nature-dungeon / tileset_C 16-87 (giant hollow tree archway entrance), tileset_B boulder walls, autotile_A2 0, 6, 7, 9 (dirt and grass grounds), A2 1 (pit); gigantic-tree / tileset_0 64-143 (bark walls, hollows), 112-133, 173-250 (roots, vines), tileset_1 16-87 (bark floor, holes), tileset_2 16-36 (hanging vines and roots). Gigantic Tree is dark: lighten for D1's bright mood |
| Dungeon wall caps with a lip (ART.md "Dungeon rooms", D1 step 12b) | rooms 1 to 5 have a flat leafy ring on the east, west and south sides | **Searched 2026-12-10; three mock-ups of room 2 in `assets-source/maps/thornroot-walls-options.png` (`thornroot-walls-options.py`):** A gigantic-tree / tileset_0 19-21, 35-37, 51-53 (bark slab 3x3; no inner corners, mitred from its edges; cap close in value to the floor); B nature-dungeon / autotile_A2 block 3 (raised slab with a light bevel, a full RPG Maker blob with inner corners, the nearest to the Dungeon pack's sample screens) in Path; C the leafy ring we have, edged with nature-dungeon / autotile_A2 block 27 (orange rim) in Wood (leaf top darker than the floor). Also looked at: dungeon / legacy-atlas 30-46, 78-94 (slab caps and lips: same idea as A2 block 3 but only in odd pieces), nature-dungeon / tileset_B 20-86 boulder heaps (no lip, rubble), A2 blocks 24-30 (rims round an empty middle), the floor / wall-top terrains in dungeon and exterior godot_autotiles (Hero's Shrine rim: dark top, the wrong value order for caps), gigantic-tree / tileset_0 72-122 (tall bark wall with a dark top: a north wall, not a cap) |
| Lighthouse Hill and Firefly Meadow (dusk teal grass) | `tiles-lighthouse`, `tiles-rowboat` (made) with the `tiles-outdoors` slate cliff | grass: exterior / godot_autotiles 29, 52 then a dusk recolour (no teal grass in any pack); flowers: exterior / tileset_1 90-93; light rays: ranch / sprites-extra 163-170. Lighthouse interior: no match - make with PixelLab (interior pack walls could frame it) |
| Glimmer Lake | not built yet (the `tiles-outdoors` water is ready to use) | exterior / godot_autotiles 1, 12; nature-dungeon / tileset_B 177-243 (round pond); dungeon / tileset_3 83-166 (wooden and plank bridges); ranch / cliff_03 (cliffs over water) |
| Gloomstone Mines (D2): mine walls, rails, crumbling floor, crystals | old pack `tiles-cave` (test-dark) | dungeon / godot_autotiles (shared with exterior 57-62, 91-97: dungeon floors with wall tops, wall faces, 63 rubble floor); dungeon / tileset_1 216-254 (boulders), 18 (hole), 16-20 (ladders), tileset_0 30 (pit); ranch / sprites-extra 132 (rails); crystal props see below. Crumbling floor: no match - make with PixelLab **Searched again 2026-12-18 for build step 6; three mock-ups of one room in `assets-source/maps/gloomstone-options.png` (`gloomstone-options.py`), all the kit (legacy atlas) in Stone with the chained door's cyan gem (32/33 over 80/81):** A timber posts (atlas 502/550), rails (dungeon MZ tileset_1 117-119), cart (dungeon MZ characters `_srw_kart`), cyan crystals; B boulder heaps (tileset_1 216-255) for the north wall, cyan and violet crystal clusters; C timber beam (atlas 688-690), plank floor (atlas 640-738), hanging lanterns (tileset_1 115/131), winch wheel (tileset_1 54/55/70/71). Crystals: dungeon MZ characters `_srw_cristals` blue (cyan, Water ramp) and pink (violet, Gloom purple). Also seen: atlas 483-581 timber mine-shaft frame (a doorway). **Rail bumper, made 2026-12-19:** no pack has one (Dungeon and Ranch kart sheets searched), so PixelLab object-tool look C (a wooden buffer block with an iron plate), side-on and end-on. **Crumbling floor, used 2026-12-19:** the pack's cracked slabs and the Exterior rubble floor were too faint or too rough on the mine floor (`assets-source/objects/mine-props/crumble-options.png`), so PixelLab object-tool cracks 46 (whole) and 35 (cracking), made with our slabs as style. **Cracked wall, picked 2026-12-19:** the `broken` PixelLab mine wall section already in `tiles-gloomstone` (col 3, row 5). **Timber, made 2026-12-19:** the pack candidates (Interior timber frame, Exterior crates, Dungeon barrels; `assets-source/objects/mine-props/options.png`) were passed over for PixelLab object-tool pieces in Wood and Stone (look B in `props-options.png`). **Lever, used 2026-12-18:** Nature Dungeon `characters/!switches.png` row 2, the cyan lever in three positions (Fire and Water dungeon packs have the same sheet; it also has coloured floor buttons and blocks). **Rails and cart, used 2026-12-18:** Ranch `objects/kart/rails_16x16.png` (straights, ends; no corners, so corners are bent from its straight) and Nature Dungeon `$kart.png` (16x16, end-on and side-on views); the Ranch turntable is kept in mind for a big mine hall. **Made 2026-12-18:** the north wall's brick rows are nine PixelLab object-tool wall sections (48x32, ART.md palette; `assets-source/dungeon-2-walls/grid/`), the rest the kit in Stone, in `tiles-gloomstone`; crystal clusters from PixelLab's object tool (`assets-source/objects/mine-crystals/`) |
| Foggy Pass and Foggy Peak | none (new) | odyssey-exterior / C (slate cliffs, style 2); exterior / tileset_0 216-250 (grey stone cliff); nature-dungeon / tileset_B 96-183 (lilac rock walls and ledges); overworld / tileset_3 clouds and shadows for drifting fog. Fog itself: `gloom-fog.png` (made) |
| Morty's Cloud Tower (D3) | outside: `tiles-cloud-tower` (made, PixelLab); inside: none (plan: Buch's tileset recoloured) | dungeon / godot_autotiles 57-68, 91-103 (floors with borders, wall faces in lilac and pale stone, purple trim 64) recoloured to Gloom purple; overworld / tileset_3 16-70 (clouds). Cloud floor: no match - make with PixelLab |
| Prologue storm (night village, lighthouse, sea) | converted to the Super Retro World tiles (`tiles-outdoors`, `tiles-exterior`) with the made tilesets | same as Pinebrook; rain overlay: ranch / sprites-extra 162 (rain), 172 (wind) |
| Festival (ending): lanterns, banners, stalls | none (new) | market / tileset_B and C (stalls, awnings, hanging lanterns 198-199, signs); fireworks: no match - make with PixelLab or code |

## Doors, gates, locks

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| House doors (village) | the houses' door tiles in `tiles-exterior` | exterior / mz-characters 1-7 (4-frame opening, awning colours) |
| Shrine lock (Shrine Key) | `hero-shrine-locked/open` (the author's animated shrine) | keep ours |
| Gates and barred doors in dungeons | `gate.png`, `gate-barred-door.png` (made); gates inside a room: pegs `peg-mine-*`, `peg-thornroot-*` (painted 2026-12-19 after the user's examples; PixelLab Pixen and object-tool tries in `assets-source/objects/peg/` came out too small) | nature-dungeon / mz-characters 23 (barred gates opening), 24 (portcullis); exterior / tileset_1 9 (barred iron gate). No pack has raised and lowered pegs (the `!switches.png` pillars are a sliding colour band, not a peg) |
| Small-key doors (N/S/E/W) | `sprites/key-door-{n,s,e,w}.png`, look C "root-bound planks" hand-painted by `assets-source/objects/key-door/finish.py` (picked over the pack slab in Stone and in Wood, `key-door-options.png`) | dungeon / mz-characters 2-5 (locked stone doors: keyhole, emblem; 4-frame opening); nature-dungeon / mz-characters 25 |
| Big boss door (Croak Key) | `sprites/big-door.png`, look C planks with a gold plate and King Croakwart's crowned face (`finish.py`) | dungeon / mz-characters 2-3 (emblem locks) as a base; 48x32 boss door: no match - make with PixelLab |
| Dungeon doorways and stairs | doorway tiles in `tiles-shrine` and the hollow-tree archways in `tiles-outdoors` | exterior / tileset_1 8, 10, 12; dungeon / tileset_3 192, 196; nature-dungeon / tileset_D 206, 222, 238 |
| Thornroot Hollow second look (after comparing the rooms with the pack sample screens: walls too loud, flat floor, few small props, no light) | rooms 1 to 5 as above | **Searched 2026-12-12; three mock-ups of room 2 in `assets-source/maps/thornroot-look-options.png` (`thornroot-look-options.py`), with the room as it is now:** A bark kept, slab caps in Wood; B fire-dungeon / tileset_B 25-94 (boulder walls round a void, the pack's cave screens) and 61 (boulder heap), tileset_C 57-58 (cave mouth); C boulder walls with the bark face on the north. All three: fire-dungeon / tileset_B 103 (dirt floor), 117-150 (lighter worn patch, 2x3), 101-167 (spots); tileset_C 219-253 (glowing mushrooms), 224-226 (rocks); the game's torch. Tried and dropped: tileset_B 197-230 (darker patch: a hard-edged block, not a blob) |
| Thornroot Hollow walls in the style of the user's favourite pack screens (temple rooms: bright tiled floor, brick north wall fading into the dark, thin rims, dark beyond) | rooms 1 to 5 as above | **Searched 2026-12-12; three mock-ups of room 2 in `assets-source/maps/thornroot-temple-options.png` (`thornroot-temple-options.py`):** water-dungeon / tileset_C 112-194 (orange brick: fade, brick, base ledge, fade) and 16-98 (grey brick), 208-210 and 224-226 (south wall strips), 166-199, 214-247 (pillars), 120-122 (slit windows), 30 (pot), 206 (broken pillar); tileset_B col 5 and col 2 plain tiles (16-69), 160-181 (cracked), 208-213 (moss-edged; on brown tiles it reads as dotted squares). Walls snapped to Wood or Stone and shaded one or two ramp steps darker than the floor. The pack's brick fade rows are see-through: draw them over the dark. Water Dungeon is catalogued "book two"; using it here moves it into book one |
| Thornroot Hollow built like the Dungeon pack's own sample dungeon rooms (the user's favourite look) | rooms 1 to 5 as above | **Searched 2026-12-12 by matching every cell of `dungeon-pack-full_version/legacy/legacy_tiles/sample/samples.png` (bottom-left and bottom-middle rooms) against `legacy_tiles/atlas_x16.png` (48 tiles a row); mock-ups of room 2 in `assets-source/maps/thornroot-pack-style.png` (`thornroot-pack-style.py`):** floor slabs 1-7 (mid), 49-55 (light), 97-103 (dark), 2-5 cracked, 6-7 split; north wall 496 over 319 over 366 (dark brick, coping, light ledge at the floor); west rim 70, east rim 222; south band 214/215; raised window block 22/23, 118/119; platform front face 219-221 (lava made dark for a pit). In pack colours, in Stone, and in Wood. **The user picked the warm brown (Wood) look, 2026-12-12**; `assets-source/maps/thornroot-hub-brown.png` (`thornroot-hub-brown.py`) builds the north wall the sample's way (dark walkway 97, rims 166/167 by the corridor, brick 306 over 366, alcove 309/357, grate 310/358) with the sample's chained door: the wooden double door 398/399 over 446/447 (opening animation: `legacy_tiles/animation/door_001.png`, 8 frames of 32x32) under a chain cross (gem colours 32-39 over 80-87; grey 590/591 over 638/639; gold 686/687 over 734/735), (iron kept in Stone, the rest in Wood). Lamp posts tried and taken out (user). Moss: dungeon / MZ tileset_0 168-169 over 184-185 (small patch), 236 and 239 (bits) over the floor (the user turned down the big patches 202-203/218-219 and 205-207/221-223) and legacy atlas 440/441 (grass at the foot of the north wall), in Foliage and Grass |
| Key doors facing east, west and south, to go with the chained door (north) | `key-door-n/s/e/w` (look C, root-bound planks) | **Searched 2026-12-12, sheet in `assets-source/maps/thornroot-doors-options.png`: no pack has a door seen from the side or from above.** Every door is front-facing: dungeon / legacy atlas 398/399 over 446/447 (chained door; chains in gem colours 32-39 over 80-87, grey 590/591 over 638/639, gold 686/687 over 734/735), `legacy_tiles/animation/door_001.png` (a door opening, 8 frames); nature-, water- and fire-dungeon `!doors_02` (rock arch x3, bars x4, slab doors with key and boss marks x5); exterior and interior house doors. Closest pieces for making side views by hand: atlas 494/542 and 495/543 (the chained door's halves standing open, i.e. the door edge-on). **Decided 2026-12-12 (user): use the chained door as it is (north walls) for now; make east, west and south versions from these pieces when a room needs one.** Done (step 12c): `sprites/chain-door-n.png` (32x32, green gem) and `chain-door-s.png` (32x16, the same door's top frame, gem band and bottom edge; room 3's key door), cut by `assets-source/objects/chain-door/cut.py`; lock looks `chain_door_n`, `chain_door_s` |
| Vine wall (cut with the sword) + leaf particles | `sprites/vine.png`, built from `tiles-thornroot` pieces (gigantic-tree / tileset_2 16-20 hanging vines and 32-36 roots, tileset_0 roof-ring leaves) by `assets-source/objects/vine/mockups.py` (look B, tidied by `finish.py`); leaves are a code pattern tinted with Foliage colours | no ready-made match (all packs searched 2026-12-09: Nature Dungeon bushes are single plants, Gigantic Tree bushes overlap branches) |
| Thorn bush blocking the Thornroot Hollow gap (animated, cut with the sword) | `sprites/thorn-bush.png` (32x32, 4-frame rustle): PixelLab Pixen draft + `animate_image`, snapped to the Foliage, Wood and Mushroom ramps by `assets-source/objects/thorn-bush/clean.py` and `pack.py` | no match (same survey as the vine wall, 2026-12-09: no pack has a bush big enough to fill a 2-tile doorway, and none animated) |
| Crossed thorny roots over the ruins' doorway (animated, cut with the sword) | `sprites/door-roots.png` (32x32, 4-frame rustle): PixelLab Pixen draft, recoloured and finished by `assets-source/objects/door-vines/clean.py` and `pack.py` | no 32x32 vine barrier in any pack |
| Stone ruins over the Thornroot Hollow entrance (coastal map redraw) | hand-painted 96x64 in the Stone ramp by `assets-source/objects/ruins/paint.py`, with the game's lit torches | no whole ruin in any pack; nearest parts: water-dungeon / tileset_C 19-101 (grey brick, pillars, arches) and dungeon / tileset_0 165-199 (brick wall) |
| Pine clusters (coastal map redraw) | `tiles-pines`, drawn by the user | not needed |
| Earth cliffs with true slopes, and the sea at their foot (coastal map redraw) | `tiles-slope-cliff`, hand-made by `assets-source/objects/slope-cliff/paint.py` | no pack has sloping cliffs |
| Beach, cliffs on sand, waterfall, wooden stairs, bakery and slate house (coastal map redraw) | `tiles-village-coast` (`assets-source/objects/village-coast/build.py`) | exterior / godot_autotiles 1, 6, 10, `free_anim_autotile_7`, tileset_3 houses; nature-dungeon / tileset_B stairs |
| Red barn for the farm fields (coastal map redraw) | the Exterior pack's log cabin with its roof moved to Roof red, `assets-source/objects/barn/paint.py` | no barn in any pack; ranch / building_01 has only houses |
| Cracked wall and bomb-able boulder | `block-boulder.png` (made) for the boulder; `cracked-mine-wall.png` (2026-12-19, the `broken` PixelLab mine wall section from `tiles-gloomstone`) | cracked wall: no pack match - made with PixelLab; boulders: nature-dungeon / tileset_D 134-183 |

## Chests, switches, puzzle objects

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Small and big chests | `chest-small/big-*` (made, PixelLab) | exterior / mz-characters 12-19 (8 chests, 4-frame opening); interior / animation 1-4 (6 frames). Ours already match ART.md: keep |
| Floor switch | `switch-up/down` (made) | dungeon / mz-characters 40 (push buttons), 41 (pressure plates); nature-dungeon / mz-characters 31-32 |
| Lever | none | dungeon / mz-characters 39; nature-dungeon / mz-characters 30 |
| Glow-bulb orb switch (boomerang target) | `sprites/orb-on.png` / `orb-off.png`: nature-dungeon / tileset_D 231/247 (pedestal) with 232/248 (red orb), off = orb in dull Stone; timed switch `timed-switch-up/down.png`: nature-dungeon / characters/!switches.png orange plate | nature-dungeon / tileset_D 232,248 (red orb on pedestal); crystals below as glowing variants |
| Push block | `block.png` (made, hand-painted) | dungeon / tileset_1 167,183 (stone blocks): keep ours |
| Stump block (D1) | `stump.png`, cut from `tiles-outdoors` by `assets-source/objects/stump/cut.py` | nature-dungeon / tileset_C 144, 240-241 (stumps); gigantic-tree / tileset_2 53 |
| Huge shrine stone | `shrine-stone.png` (made) | keep ours |
| Liftable rock, pot, pot shards | the Dungeon pack's clay pot (whole and broken) and small rock, appended to `tiles-thornroot` (`assets-source/objects/liftables/cut.py`) | dungeon / tileset_1 64-69, 83-85 (pots and broken pots), tileset_0 35; market / tileset_B 24-31; rocks: nature-dungeon / tileset_D 134-183 |
| Rolling log (32x16, 16x32, 4-frame roll) | `sprites/log-roll.png` (+ .json), painted in ART.md Wood and Path colours by `assets-source/objects/log/paint.py` (the pack's fallen log is broken and mossy) | nature-dungeon / tileset_C 251-255 (fallen hollow log) as a base; roll frames: no match - make with PixelLab |
| Mine cart and track switch | none (new) | dungeon / mz-characters 47-51 (mine carts, 4 directions); nature-dungeon / mz-characters 40; ranch / sprites-extra 132-146 (kart and rails) |
| Gap / pit | `Pit` corner terrain in `tiles-thornroot` (Nature Dungeon A2, in Decor); the Hero's Shrine pit and `gap` objects are still drawn in code | nature-dungeon / autotile_A2 1 (black pit with rim); dungeon / tileset_0 30, tileset_1 18; gigantic-tree / tileset_1 102 |
| Pedestal | `pedestal-*` (made) | keep ours (nature-dungeon / tileset_D 12,28,44 is a sword-in-stone alternative) |

## Torches, fire, crystals, light

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Torches (unlit/lit, 4 frames) | `torch-unlit`, `torch-lit` (made) | dungeon / mz-characters 42-46 and nature-dungeon / mz-characters 33-37 (braziers in 4 flame colours + going out); keep ours unless the set is replaced as a whole |
| Wall sconces and hanging lanterns (decor) | none | dungeon / tileset_0 23, 39, tileset_1 115-116; gigantic-tree / tileset_0 70,86; market / tileset_C 21-69 |
| Campfire | none | exterior / mz-characters 9; nature-dungeon / mz-characters 38; ranch / sprites-extra 118-122 |
| Crystals (D2) | `crystal.png` (made, PixelLab); since 2026-12-18 twelve mine cluster looks (`sprites/crystal-*.png`, PixelLab object tool in the ART.md palette, `assets-source/objects/mine-crystals/cut.py`) | dungeon / mz-characters 19-26 and nature-dungeon / mz-characters 8-14 (8 colours, glow loops with sparkles): passed over for the PixelLab clusters, which sit on rock bases in the mines' Stone |
| Glowing mushrooms (D1 decor) | none | fire-dungeon / tileset_C 219-221, 235-237, 251-253; dungeon / tileset_0 114-132; nature-dungeon / tileset_D 226-244; gigantic-tree / tileset_2 48-66 |
| Firefly (Quest 2) | none (new) | ranch / sprites-extra 115 (firefly, 4 frames): tried, read as a ring once recoloured; hand-painted instead (`assets-source/objects/firefly/paint.py`) |
| Glow sprites (additive, torches/crystals/fireflies) | partly made (Morty's bolt glows) | no match - make with PixelLab or code (packs bake glows into the sprites) |

## Pickups and items

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| HUD hearts (full, half, empty) | made, 11x10 (`assets-source/ui/hearts/paint.py`), after the pack's | exterior / mz-characters 10 (16 px, too big for the HUD) |
| Heart drop (8x8) | placeholder | exterior / mz-characters 10 (hearts full, half, empty, container); ranch / sprites-extra 82-87 (heart icons) |
| Heart container | exterior / mz-characters 10 (container), cut by `assets-source/objects/heart-container/cut.py` | exterior / mz-characters 10 (container) |
| Coin (HUD, chests, drops) | placeholder | ranch / sprites-extra 126 (spinning coin, 8 frames); gigantic-tree / mz-characters 1 (spinning gold coin); exterior / mz-characters 11 |
| Gems / rupee-style currency (if wanted) | none | exterior / mz-characters 11 (6 gems); ranch / sprites-extra 76-81 |
| Small key, Croak Key | `item-small-key.png`, `item-croak-key.png`, hand-painted in the Gold ramp by `assets-source/objects/key-door/finish.py` | no key icon in the new packs: no match - make with PixelLab (Shrine Key is made) |
| Sword, shield, Hero's Gear | made (PixelLab) | keep ours |
| Boomerang icon + 8-frame spin | `item-boomerang.png`, `boomerang-spin.png` (+ .json atlas), the user's own frames snapped by `assets-source/items/boomerang/mine/preview.py` | no match - drawn by the user (was PixelLab) |
| Lantern icon | made | keep ours |
| Bomb icon, lit bomb, explosion | `item-bombs.png`, `bomb-lit` and `bomb-explosion` atlases (2026-12-18, in the game 2026-12-21) | no match - made with PixelLab (icon draft repainted; lit frames and explosion hand-painted, `assets-source/items/bomb/`) |
| Glow Stones | dungeon / mz-characters crystals (grey, recoloured per dungeon: green, cyan, violet, with its glow loop) and dungeon / legacy atlas gem 11 (the small ones), by `assets-source/objects/glow-stones/crystals.py` | done. Surveyed 2026-12-13 (`assets-source/objects/glow-stones/pack-candidates/`, `survey.png` and `options.png` snapped to Gold): exterior / mz-characters icons2 gems (= ranch gem icons, same art), dungeon / legacy atlas gems and orbs 11-15, 59-63, dungeon / mz-characters crystals (gold one has a 9-frame glow loop with sparkles), nature-dungeon / crystals (same), market / tileset_B 205-207 + 221-223 (crystals on stands). Best: the gold dungeon crystal, if the stones should shimmer |
| Potions (shop) | none | market / tileset_B 184-189; interior / tileset_C 52-167; exterior / mz-characters 10 |
| Dungeon map and compass icons | none (new) | no match - make with PixelLab |
| Arrow/bomb refill icons, shopkeeper's hats | none | no match - make with PixelLab |

## Enemies and bosses

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Slime (green) | made (PixelLab) | dungeon / mz-characters 31 (green slime; 8 colours in 31-38). Ours stays |
| Gloom slime (purple) | made (recolour) | keep ours |
| Thorn snapper | made (PixelLab) | keep ours |
| Puffshroom | made (`assets-source/puffshroom/`) | arpg / mz-characters 17 (mushroom creatures, front only) as an alternative |
| Dusk bat | made (recolour of the crystal bat) | no bat in the packs: no match |
| Rock beetle | in the game (PixelLab, `assets-source/rock-beetle/`) | no match |
| Crystal bat | made (PixelLab, `assets-source/bat/`) | no match |
| Fog wisp | none (new) | dungeon / mz-characters 59 (orange flame ghost) recoloured to Gloom purple; mz-characters 56-58 (ghosts) |
| Storm puff (24x24) and zap bolt | none (new) | no match - make with PixelLab (overworld / tileset_3 clouds for shape reference only) |
| King Croakwart | made (`assets-source/king-croakwart/`) | keep ours |
| Rocktopus | none (new) | no match - made with PixelLab (`sprites/rocktopus-*`) |
| Gloom Knight | none (new) | fire-dungeon / tileset_C 216-250 (horned knight statue) as a reference only; no match - make with PixelLab |
| Morty Muks | made | keep ours |
| Training dummy (sword tutorial, optional) | none | hero / mz-characters 4-9 |

## Characters and animals

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Tanner, Oliver, Grandpa, Pip, villagers | made (PixelLab) | keep ours (pack characters are anime-chibi with black outlines) |
| Chickens | made (PixelLab) | keep ours |
| Village animals (cat, bunny, cows, pigs, sheep, birds) | none | ranch / mvmz-animals 4 (bunny), 5-6 (cat), 7 (cow), 14-16 (pigs), 17-20 (sheep), 2-3 (birds) |
| Dialogue portraits (32x32 or 48x48) | 16x16 face crops at 2x | no match - make with PixelLab |

## Effects

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Rain, lightning, fog (prologue) | drawn in code + `gloom-fog.png` | ranch / sprites-extra 162 (rain overlay), 172 (wind) |
| Light rays / dappled light (woods) | none | ranch / sprites-extra 163-170 (light rays, 4 colours) |
| Water droplet / splash | none | ranch / sprites-extra 157 (droplet, 5 frames); dungeon / mz-characters 10 (waterfall splash) |
| Waterfall | none | exterior / godot_autotiles 13; nature-dungeon / autotile_A1 5 |
| Hit sparkle, poof, dust, shockwave, cut leaves | drawn in code / Morty's poof | no match in these packs - PVFX pack (CC0, downloaded) or make with PixelLab |
| Ambient flower and grass sway | none (new) | no animated flowers in the packs: no match - make with PixelLab (or tween in code) |
| Clouds and cloud shadows (Foggy Peak, D3) | none | overworld / tileset_3 16-53 (clouds), 33-70 (shadows) |

## UI

| Need | Today | Best new-pack candidates |
|------|-------|--------------------------|
| Dialogue box frame | code-drawn navy box | ranch / sprites-extra 153-156 (9-slice UI boxes: basic, cute, default) as a base; keep ours unless restyled |
| Pause menu, item-select frame, HUD item box | none / code | ranch / sprites-extra 153-156 |
| Touch button icons | placeholder | exterior / mz-characters 10 (sword, shield, potion icons) for Attack/Item; the rest: make with PixelLab |
| Title screen art and logo | `sprites/title-art.jpg` (the author's painting) | no match - done |

## Needs with no match (make with PixelLab)

Still to make: storm puff and its zap bolt, Gloom
Knight; map and compass icons, refill icons, shopkeeper hats; lighthouse interior, cloud floor, dusk-teal meadow
grass (recolour), fireworks; dialogue portraits, title art and logo, additive glow sprites, ambient
flower sway, hit and poof effects (or the PVFX pack).

Made since this list was first written (our own art, in the game): boomerang icon and spin, small
key and Croak Key icons, vine wall (the cut leaves are a code pattern), rolling log frames, the big
boss door.
