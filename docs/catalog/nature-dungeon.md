# Super Retro World: Nature Dungeon

Folder: `assets-source/super-retro-world/Package_Nature_Dungeon_week33/` (git-ignored). Contact sheets: `assets-source/catalog/nature-dungeon/`. Back to the [index](../asset-catalog.md).

**Licence:** LICENCE.txt is only a fragment (two CC-BY-SA style lines, no licence named): **flag, ask the author**

## Style vs ART.md

Native 16x16 (MZ sheets are exact 3x). Same outline plum `#302c2e` as Exterior (ART.md `#2a1e2e` is very close). Earthy browns, moss greens and red-orange mushrooms suit the Thornroot mood. Glow loops use many soft colours (2,700 colours counted), so glows will need the ART.md dither treatment.

Measured on up to 60 files: 2715 colours, 0.7% pure-black pixels, darkest common colours `#302c2e`, `#000000`, `#2f2b2d`.

## Files

### mz-tilesets  (6 PNGs, 0 duplicates)

Contact sheet: `assets-source/catalog/nature-dungeon/mz-tilesets.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_autotile_A1.png` | 768x576 | 256x192 (/3) | A1: 11 autotile blocks of 2x3 tiles, shown raw and converted | autotile_A1 |
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_autotile_A2.png` | 768x576 | 256x192 (/3) | A2: 28 autotile blocks of 2x3 tiles, shown raw and converted | autotile_A2 |
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_tileset_B.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (217 used) | tileset_B |
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_tileset_C.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (234 used) | tileset_C |
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_tileset_D.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (216 used) | tileset_D |
| `Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_tileset_E.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (85 used) | tileset_E |

### mz-characters  (13 PNGs, 0 duplicates)

Contact sheet: `assets-source/catalog/nature-dungeon/mz-characters.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!chests.png` | 648x768 | 216x256 (/3) | 4x2 objects, frames 18x32 (3 per row, 4 rows) | 1-7 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!cristals.png` | 576x768 | 192x256 (/3) | 4x2 objects, frames 16x32 (3 per row, 4 rows) | 8-14 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_01.png` | 576x384 | 192x128 (/3) | 4x2 objects, frames 16x16 (3 per row, 4 rows) | 15-21 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_02.png` | 576x384 | 192x128 (/3) | 4x2 objects, frames 16x16 (3 per row, 4 rows) | 22-29 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!switches.png` | 576x384 | 192x128 (/3) | 4x2 objects, frames 16x16 (3 per row, 4 rows) | 30-32 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/!torches.png` | 576x768 | 192x256 (/3) | 4x2 objects, frames 16x32 (3 per row, 4 rows) | 33-37 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$campfire.png` | 144x384 | 48x128 (/3) | 1 object, frames 16x32 (3 per row, 4 rows) | 38 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$fire.png` | 144x312 | 48x104 (/3) | 1 object, frames 16x26 (3 per row, 4 rows) | 39 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$kart.png` | 144x192 | 48x64 (/3) | 1 object, frames 16x16 (3 per row, 4 rows) | 40 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$lava.png` | 144x192 | 48x64 (/3) | 1 object, frames 16x16 (3 per row, 4 rows) | 41 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$lavafall_effects.png` | 144x384 | 48x128 (/3) | 1 object, frames 16x32 (3 per row, 4 rows) | 42 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$water.png` | 144x192 | 48x64 (/3) | 1 object, frames 16x16 (3 per row, 4 rows) | 43 |
| `Package_Nature_Dungeon/rpgmaker/MZ/characters/$waterfall_effects.png` | 144x384 | 48x128 (/3) | 1 object, frames 16x32 (3 per row, 4 rows) | 44 |

## Items by category

Where: `sheet` + cell numbers (cell = row x 16 + column on the contact sheet grid), autotile block numbers, or item numbers from the contact sheet labels.

### Ground and path tiles

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 24-30,40-47,56-63,72-79,88-94,104-111,124-127,153-158,168-175,184-191,200-207,217-222,232-239,248-254 | grass-edge overlays: tufted borders for paths and floors (light and dark grass) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 120-123 | flat fills: dirt, grass, dark grass, light grass | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 137-143 | grass variants with sprouts and tiny flowers | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 13-15,29-31,45-47 | round carved stone seal in the floor (3x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_E` cells 16-18,32-35,48-51,64-67,81-82 | dirt path patch with grass edges (with corners) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_E` cells 20-23,36-39,52-55,68-70,85-86 | cobbled dirt path with grass edges | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_E` cells 96-99,112-115,128-131,144-147,161-162 | lilac herringbone paving with grass edges | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_E` cells 100-103,116-119,132-135,148-151,165-166 | yellow sand path with grass edges | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 0 | dirt with grass edge | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 2 | dark grass patch | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 4 | herringbone paving with grass edge | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 5 | sand with grass edge | 16x16 tiles | 1 | maybe | close; recolour glows |
| `autotile_A2` blocks 6 | light dirt with grass edge | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 7 | cobbled dirt with grass edge | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 8 | grass | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 9 | dark grass with light rim | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 10 | light grass with sand rim | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 17 | yellow mud with dirt rim | 16x16 tiles | 1 | maybe | close; recolour glows |
| `autotile_A2` blocks 24-30 | floor outline markings (beige, grey, lilac, orange, red, dotted) | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_D` cells 246 | grass under the statue base | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_E` cells 71 | cobble path edge | 16x16 tiles | 1 | use | close; recolour glows |

### Water and shoreline

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 177-179,192-196,208-212,224-228,241-243 | round pond with leafy shore | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 14-16 | water with stone rim | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 18-21 | indoor pools: plain, tiled, small tiles, deep | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A1` blocks 0,1,8,12 | indoor water pools with stone top edge, animated (plain, tiled, deep) | 16x16 tiles | 3 (anim) | use | close; recolour glows |
| `autotile_A1` blocks 4 | water with grass shore, animated | 16x16 tiles | 3 (anim) | use | close; recolour glows |
| `autotile_A1` blocks 6 | dark water with grass shore, animated | 16x16 tiles | 3 (anim) | use | close; recolour glows |
| `autotile_A1` blocks 5 | waterfall, animated | 16x16 tiles | 3 (anim) | use | close; recolour glows |
| `mz-characters` items 43 | waterfall and water surface frames | 16x16 | 3 x 4 rows | use | close; recolour glows |

### Cliffs and walls

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 16-18,32-35,48-51,64-67,81-82 | grey boulder rock wall on grass (raised-ground border, 9-slice with corners) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 20-22,36-39,52-55,68-71,85-86 | orange-brown boulder rock wall (raised-ground border) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 96-98,112-115,128-131,144-147,161-162 | lilac-grey boulder rock wall (raised-ground border) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 100-103,116-119,132-135,148-151,164-167,180-183 | lilac stone ledge pieces: raised platform edges, corners and steps | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 197-198,213-214 | wooden plank stairs (front and side) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_B` cells 229-230,245-246 | stone stairs (front and side) | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 3 | grey herringbone floor, raised with a rim | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 26,77,79,89,91,99,137,139,149,181,211,215 | moss and shadow edges of pillars and boulders | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 207,223,239 | green glow edge beside the cave archway | 16x16 tiles | 1 | maybe | close; recolour glows |

### Trees and plants

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 8-10,24-26,40-42 | round green tree (3x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 11-13,27-29,43-45 | big green tree (3x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 14-15,30-31,46-47 | small green tree (2x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 96-97,112-113,128-129 | small green tree (2x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 56-63,72-79,88-95,98-99,114-115,130-131 | blue magic trees, three sizes | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_C` cells 104-111,120-127,136-143 | pink blossom trees, three sizes | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_C` cells 152-159,168-175,184-191,200-207,216-223,232-239 | orange-red autumn trees, several sizes | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_C` cells 144,160 | tree stump with roots, log pile | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 176-183,192-199 | small bushes and shrubs (green, blue, pink, red) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 208-215,224-231,244-247 | orange, pink and red bushes | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_C` cells 240-241 | upright log, cut stump | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 248-250 | roots and twigs | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 251-255 | fallen hollow log (2-3 wide) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 226,227,228,242,243,244 | mushrooms: orange cluster, red, green sprout, purple, brown, tiny | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 145,161 | shadow edges of the log pile | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_C` cells 242,243 | bottoms of the purple and red tree crowns | 16x16 tiles | 1 | use | close; recolour glows |

### Rocks and props

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 146-147,162-163 | stacked logs | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 8-9,24-25,40-42,56,58,72,74,88,90,104,106,120,122,136,138 | stone pillars: whole, broken, mossy, overgrown | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 43 | small stone mound | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 16-23,32-39,48-55,67-71,80-82,84-86,96-98,100-103,112-119,128-132,144-148,160-164,176-180,192-194,196-198,208-210,212-214 | grey boulders and boulder piles, plain and mossy, many sizes | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 134-135,150-151,166-167,182-183 | single boulders on grass (plain, mossy) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 60,62,76,78 | mossy stone stubs | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 233-234,249-250 | stone markers / gravestones | 16x16 tiles | 1 | maybe | close; recolour glows |
| `mz-characters` items 40 | mine cart (4 views) | 16x16 | 3 x 4 rows | use | close; recolour glows |

### Buildings and doors

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 16-18,32-35,48-51,64-67,80-83 | giant hollow tree trunk archway, an entrance (4x5) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_C` cells 20-23,36-39,52-55,68-71,84-87 | giant hollow tree archway with moss and leaves (4x5) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 93-95,109-111,125-127,141-143,157-159,173-175,189-191 | round stone tower with plank floor on top (3x7) | 16x16 tiles | 1 | maybe | close; recolour glows |
| `tileset_D` cells 153-155,168-172,184-188,200-204 | log cabin with door and window (5x4) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 206,222,238 | dark doorways / cave openings | 16x16 tiles | 1 | use | close; recolour glows |
| `mz-characters` items 15 | house doors opening (3 styles, 4 frames each) | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 16 | red and wooden doors opening | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 17 | plank door opening | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 22 | round wooden door in a stone wall, opening | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 23 | barred gates in stone walls, opening | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 24 | portcullis bars rising / falling | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `tileset_D` cells 216-219 | lower edge of the log cabin | 16x16 tiles | 1 | maybe | close; recolour glows |

### Furniture

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_D` cells 224,240 | wooden crate / cabinet | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 225,241 | metal box | 16x16 tiles | 1 | maybe | close; recolour glows |

### Chests and switches

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_D` cells 12,28,44 | sword stuck in a stone on a pedestal (1x3) | 16x16 tiles | 1 | use | close; recolour glows |
| `tileset_D` cells 232,248 | red orb on a pedestal (crystal switch) | 16x16 tiles | 1 | use | close; recolour glows |
| `mz-characters` items 1-7 | chests opening 4 frames: wood, iron, red-gold, jewelled, wood 2, iron 2, gold | 18x32 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 25 | locked doors: keyhole lock, orange and purple emblem locks, opening | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 30 | floor levers green, red, blue (off and on) | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 31 | push buttons green, red, blue (up and down) | 16x16 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 32 | floor pressure plates: triangle and square, several colours | 16x16 | 3 x 4 rows | use | close; recolour glows |

### Torches and fire

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_D` cells 229,245,231,247 | stone lantern / brazier pillars (unlit) | 16x16 tiles | 1 | use | close; recolour glows |
| `mz-characters` items 33-36 | lit braziers: orange, yellow, blue, green flame, 3 frames each | 16x32 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 37 | brazier going out (smoke) and unlit | 16x32 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 38 | campfire: logs, lit, smoking | 16x32 | 3 x 4 rows | use | close; recolour glows |

### Crystals

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `mz-characters` items 8-10 | crystals red, blue, pink, green: glow loop 3 frames each; 10 with sparkles | 16x32 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 11 | rainbow crystal, 9 frames | 16x32 | 3 x 4 rows | maybe | close; recolour glows |
| `mz-characters` items 12-14 | crystals grey, gold, copper, white: glow loops (14 with sparkles) | 16x32 | 3 x 4 rows | use | close; recolour glows |

### Traps and hazards

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `autotile_A2` blocks 1 | black pit with sand rim | 16x16 tiles | 1 | use | close; recolour glows |
| `autotile_A2` blocks 11,22 | lava (with stone rim / plain) | 16x16 tiles | 1 | skip | close; recolour glows |
| `autotile_A1` blocks 7,11,15 | lavafalls | 16x16 tiles | 3 (anim) | skip | close; recolour glows |
| `autotile_A1` blocks 10 | lava with stones, animated | 16x16 tiles | 3 (anim) | skip | close; recolour glows |
| `mz-characters` items 41 | lava surface frames | 16x16 | 3 x 4 rows | skip | close; recolour glows |

### Effects

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `mz-characters` items 39 | small flames, 12 frames | 16x26 | 3 x 4 rows | use | close; recolour glows |
| `mz-characters` items 42 | lavafall splash | 16x32 | 3 x 4 rows | skip | close; recolour glows |
| `mz-characters` items 44 | waterfall splash foam | 16x32 | 3 x 4 rows | use | close; recolour glows |

### Labels and blanks (ignore)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 0-15 | "Height management / Grass texture" label | 16x16 tiles | 1 | skip | close; recolour glows |
| `tileset_C` cells 0-7 | "Forest objects" label | 16x16 tiles | 1 | skip | close; recolour glows |
| `tileset_D` cells 0-7 | "Rock objects" label | 16x16 tiles | 1 | skip | close; recolour glows |
| `tileset_E` cells 0-15,255 | "Roads" label and palette swatch | 16x16 tiles | 1 | skip | close; recolour glows |
| `mz-characters` items 18-21,26-29 | promo label text baked into the sheet | 16x16 | 3 x 4 rows | skip | close; recolour glows |

## Cliffs, edges and stairs (need collision later; none set now)

- `tileset_B` cells 197-198,213-214: wooden plank stairs (front and side)
- `tileset_B` cells 229-230,245-246: stone stairs (front and side)
