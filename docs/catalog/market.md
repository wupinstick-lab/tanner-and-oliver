# Super Retro World: Market

Folder: `assets-source/super-retro-world/SuperRetroWorld_MarketPack_Full/` (git-ignored). Contact sheets: `assets-source/catalog/market/`. Back to the [index](../asset-catalog.md).

**Licence:** LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required)

## Style vs ART.md

Native 16x16. Bright stalls and awnings, plum outline, some black inside shop openings. Good festival props.

Measured on up to 60 files: 131 colours, 2.9% pure-black pixels, darkest common colours `#000000`, `#302c2e`, `#2c282a`.

Market pack characters (chests, doors, water) and A1 are pixel copies of the Nature Dungeon ones.

## Files

### mz-tilesets  (4 PNGs, 1 duplicates)

Contact sheet: `assets-source/catalog/market/mz-tilesets.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/tilesets/SRW_Marketplace_autotile_A2.png` | 768x576 | 256x192 (/3) | A2: 8 autotile blocks of 2x3 tiles, shown raw and converted | autotile_A2 |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/tilesets/SRW_Marketplace_tileset_B.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (249 used) | tileset_B |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/tilesets/SRW_Marketplace_tileset_C.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (107 used) | tileset_C |

### mz-characters  (5 PNGs, 5 duplicates)

All of them are duplicates of files in an earlier pack (listed below); no contact sheet.

## Duplicates (skipped, canonical copy kept)

| File | Same as | How |
|------|---------|-----|
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/tilesets/SRW_Marketplace_A1.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/tilesets/SRW_NatureDungeon_autotile_A1.png` | same pixels |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/characters/!chests.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!chests.png` | same pixels |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/characters/!doors_01.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_01.png` | same pixels |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/characters/!doors_02.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/!doors_02.png` | same pixels |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/characters/$water.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$water.png` | same pixels |
| `SuperRetroWorld_MarketPack_Full/rpgmaker/MZ/characters/$waterfall_effects.png` | `nature-dungeon: Package_Nature_Dungeon_week33/Package_Nature_Dungeon/rpgmaker/MZ/characters/$waterfall_effects.png` | same pixels |

## Items by category

Where: `sheet` + cell numbers (cell = row x 16 + column on the contact sheet grid), autotile block numbers, or item numbers from the contact sheet labels.

### Ground and path tiles

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `autotile_A2` blocks 0 | dirt with grass edge | 16x16 tiles | 1 | use | close; bright |
| `autotile_A2` blocks 2 | dark grass patch | 16x16 tiles | 1 | use | close; bright |
| `autotile_A2` blocks 3 | grey herringbone floor with raised rim | 16x16 tiles | 1 | use | close; bright |
| `autotile_A2` blocks 4 | wood-plank floor with cobble rim | 16x16 tiles | 1 | use | close; bright |
| `autotile_A2` blocks 5 | beige tile floor with grey rim | 16x16 tiles | 1 | use | close; bright |
| `autotile_A2` blocks 6 | pale blue tile floor with lilac rim | 16x16 tiles | 1 | maybe | close; bright |
| `autotile_A2` blocks 8 | grass | 16x16 tiles | 1 | use | close; bright |

### Rocks and props

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 24-31 | pots, urns, baskets, buckets | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 143,215 | edges of the plant box and lamp | 16x16 tiles | 1 | maybe | close; bright |

### Buildings and doors

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 21-23,37-39,53-55,69-71,85-87,101-103,117-119,133-135,149-151,165-167 | stall awnings / tent roofs: orange, red, pink, blue, green | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 64-68,80-84,96-100,112-116 | striped awnings (red, purple, blue, green, orange) | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 16-19,32-35 | orange plank roof edge (shop) | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 48-51,64-67,80-83,96-99,112-115,128-131,144-147,160-163,176-179,194-195 | shop fronts: windows, shutters, doors, flower boxes, vents | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 148-151,164-167 | red tile roof strip | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 180-183,196-199 | slate roof strip | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 36,52,68,84,86,100,102,116,118,132,134 | hanging shop signs (INN, potion, sword, apple) and lamp brackets | 16x16 tiles | 1 | use | close; bright |

### Furniture

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 16-20,32-36,48-52 | wooden market stall frame and posts | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 40-46 | crates and drawers | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 88-93,104-110 | crates full of fruit and vegetables | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 120-121,136-137 | potion shelf | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 122-123,138-139 | flower cart | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 124-126,140-142 | veg crates (leeks, greens) | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 128-132,144-148,160-164,176-180 | wooden signboards, benches, notice board, red counter | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 152-155,168-171 | potted trees | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 156-157,172-173 | potted palms | 16x16 tiles | 1 | maybe | close; bright |
| `tileset_B` cells 159,175,191 | potted flowers | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 181,214 | stool | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 182-183 | wooden shelf | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 192-197,208-213 | cloth-covered counters (coloured) | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 216-220 | books / tomes (blue, red, green, pink, orange) | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 224-231,240-247 | benches, chairs, tables | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 232-237,248-253 | stall counters with goods (books, fish) | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 238-239 | open book | 16x16 tiles | 1 | use | close; bright |

### Pickups (coins, gems, hearts, keys)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 47 | potion jar | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 56-61 | food: drumstick, fish, roast, blue fish, carrot, turnip | 16x16 tiles | 1 | maybe | close; bright |
| `tileset_B` cells 72-77 | fruit and veg: apples (blue, green, purple, red), orange, carrot | 16x16 tiles | 1 | maybe | close; bright |
| `tileset_B` cells 158,174,190 | bottles | 16x16 tiles | 1 | maybe | close; bright |
| `tileset_B` cells 184-189 | potions: cyan, red, green, pink, orange, white | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 200-204 | fish (blue, red, green, pink, orange) | 16x16 tiles | 1 | maybe | close; bright |

### Torches and fire

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 198-199 | hanging lantern on a rope | 16x16 tiles | 1 | use | close; bright |
| `tileset_C` cells 21,23,37-39,53,69 | hanging lanterns on wall brackets | 16x16 tiles | 1 | use | close; bright |

### Crystals

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 205-207,221-223 | big gems on stands: orange, cyan, green | 16x16 tiles | 1 | use | close; bright |

### Traps and hazards

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `autotile_A2` blocks 1 | black pit with sand rim | 16x16 tiles | 1 | use | close; bright |

### Icons and UI

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 63,79 | shop signs: sword (weapon shop), tomato (grocer) | 16x16 tiles | 1 | use | close; bright |
| `tileset_B` cells 78 | INN sign | 16x16 tiles | 1 | maybe | close; bright |
| `tileset_C` cells 85,101,87,103,117,133,119,135 | hanging shop signs: INN, potion, sword, tomato | 16x16 tiles | 1 | use | close; bright |

### Labels and blanks (ignore)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_B` cells 0-15,255 | "Furnitures / Objects & interactions" label, palette | 16x16 tiles | 1 | skip | close; bright |
| `tileset_C` cells 0-15,255 | "Buildings" label, palette | 16x16 tiles | 1 | skip | close; bright |
| `tileset_C` cells 20,22 | "Buildings" label | 16x16 tiles | 1 | skip | close; bright |
