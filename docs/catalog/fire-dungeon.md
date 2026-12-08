# Super Retro World: Fire Dungeon

Folder: `assets-source/super-retro-world/Package_Fire_Dungeon_week34/` (git-ignored). Contact sheets: `assets-source/catalog/fire-dungeon/`. Back to the [index](../asset-catalog.md).

**Licence:** LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required)

## Style vs ART.md

Native 16x16, plum outline, lava oranges and cobble. Theme not in book one; the mushrooms and statues are the useful bits.

Measured on up to 60 files: 88 colours, 0.8% pure-black pixels, darkest common colours `#302c2e`, `#000000`, `#212425`.

Fire Dungeon: lava theme, skipped for book one. Baked labels in row 0 of both sheets.

## Files

### mz-tilesets  (4 PNGs, 2 duplicates)

Contact sheet: `assets-source/catalog/fire-dungeon/mz-tilesets.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `Package_Fire_Dungeon/rpgmaker/MZ/tilesets/SRW_FireDungeon_tileset_B.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (238 used) | tileset_B |
| `Package_Fire_Dungeon/rpgmaker/MZ/tilesets/SRW_FireDungeon_tileset_C.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (222 used) | tileset_C |

### mz-characters  (13 PNGs, 13 duplicates)

All of them are duplicates of files in an earlier pack (listed below); no contact sheet.

## Duplicates (skipped, canonical copy kept)

| File | Same as | How |
|------|---------|-----|
| `Package_Fire_Dungeon/rpgmaker/MZ/tilesets/SRW_FireDungeon_autotile_A1.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_autotile_A1.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/tilesets/SRW_FireDungeon_autotile_A2.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_autotile_A2.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!chests.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!chests.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!cristals.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!cristals.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!doors_01.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_01.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!doors_02.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_02.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!switches.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!switches.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/!torches.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!torches.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$campfire.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$campfire.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$fire.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$fire.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$kart.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$kart.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$lava.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$lava.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$lavafall_effects.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$lavafall_effects.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$water.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$water.png` | same pixels |
| `Package_Fire_Dungeon/rpgmaker/MZ/characters/$waterfall_effects.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$waterfall_effects.png` | same pixels |

## Items by category

Where: `sheet` + cell numbers (cell = row x 16 + column on the contact sheet grid), autotile block numbers, or item numbers from the contact sheet labels.

### Ground and path tiles

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 39,55,71 | plain stone floor tiles | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_B` cells 100-103,116-119,132-135,148-151,164-167,180-183,196-199,212-215,228-231,244-247 | brown dirt floor with stains, red-brown floor | 16x16 tiles | 1 | maybe | lava theme |

### Water and shoreline

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 96-98,112-115,128-131,144-147,161-162 | blue water pools in cobble | 16x16 tiles | 1 | skip | lava theme |

### Cliffs and walls

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 24-31,40-47,56-63,72-79,88-94,104-111,120-127,136-143,152-159,168-175,184-190,200-207,216-223,232-239,249-254 | cobble cliff walls over lava and water, stairs (91,107,171,187); needs collision | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 16-23,32-39,48-55,64-71,80-87,96-103,112-119,133-135,149-151 | stone bridges and platforms over lava and water | 16x16 tiles | 1 | skip | lava theme |
| `tileset_C` cells 158-159 | bars and broken pillar | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 165-167 | stone bridge edges | 16x16 tiles | 1 | skip | lava theme |

### Trees and plants

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 219-221,235-237,251-253 | glowing mushrooms (orange, blue, pink) | 16x16 tiles | 1 | use | lava theme |

### Rocks and props

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 84-87 | wooden bridge over water | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 128-132,144-148,160-164,176-180,192-196,208-212,224-228,240-244 | grey boulders (on lava, on water, plain) | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 24-31,40-47,61-63 | pots and jars, clay and coloured | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 78-79,94-95 | ladders | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 90-92,106-108 | wooden fence and rails | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 222-223,238-239,254 | skull and bones | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 139,143,155 | shadow slivers of the tablets and shrine | 16x16 tiles | 1 | skip | lava theme |

### Buildings and doors

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 56-59,72-75 | dark and glowing cave openings | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 124,140-142,156-157 | dark stone shrine and stairs, hole | 16x16 tiles | 1 | maybe | lava theme |

### Chests and switches

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 88-89,104-105 | round stone floor seal | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 110-111,126-127 | stone pressure buttons (off/on) | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 120-122,136-138 | dark stone tablets / chests | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 152-153,168-169 | chest closed/open, barrel and lava barrel | 16x16 tiles | 1 | maybe | lava theme |

### Traps and hazards

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 16-23,32-35,48-51,64-67,80-82 | lava-cracked cobble floors | 16x16 tiles | 1 | skip | lava theme |
| `tileset_B` cells 36-38,52-54,68-70 | grates over lava | 16x16 tiles | 1 | skip | lava theme |
| `tileset_B` cells 176-179,192-195,208-211,224-227,240-243 | lava pools with rock edges | 16x16 tiles | 1 | skip | lava theme |

### Characters

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_C` cells 184-186,200-202,216-217,232-234,248-250 | hooded statue and horned knight statue | 16x16 tiles | 1 | maybe | lava theme |
| `tileset_C` cells 187-189,203-205 | winged gargoyle statue | 16x16 tiles | 1 | maybe | lava theme |

### Labels and blanks (ignore)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 1-15 | "Floor management" / "Height management" labels | 16x16 tiles | 1 | skip | lava theme |
| `tileset_C` cells 1-15 | "Rock objects" / "Interaction objects" labels | 16x16 tiles | 1 | skip | lava theme |
| `tileset_C` cells 154,170 | cyan unused cells | 16x16 tiles | 1 | skip | lava theme |
| `tileset_C` cells 255 | palette swatch | 16x16 tiles | 1 | skip | lava theme |
| `tileset_B` cells 0 | empty marker cell | 16x16 tiles | 1 | skip | lava theme |
| `tileset_C` cells 0 | empty marker cell | 16x16 tiles | 1 | skip | lava theme |

## Cliffs, edges and stairs (need collision later; none set now)

- `tileset_B` cells 24-31,40-47,56-63,72-79,88-94,104-111,120-127,136-143,152-159,168-175,184-190,200-207,216-223,232-239,249-254: cobble cliff walls over lava and water, stairs (91,107,171,187); needs collision
- `tileset_C` cells 78-79,94-95: ladders
- `tileset_C` cells 124,140-142,156-157: dark stone shrine and stairs, hole
