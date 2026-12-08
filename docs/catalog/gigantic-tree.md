# Super Retro World: Gigantic Tree

Folder: `assets-source/super-retro-world/gigantic-tree-pack-full_version/` (git-ignored). Contact sheets: `assets-source/catalog/gigantic-tree/`. Back to the [index](../asset-catalog.md).

**Licence:** LICENCE.txt (Super Retro World terms, credit required)

## Style vs ART.md

Native 16x16. Dark interior tree trunk palette with large pure-black areas (13% of pixels): darker than ART.md wants for a bright Dungeon 1; recolour lighter if used.

Measured on up to 60 files: 118 colours, 13.4% pure-black pixels, darkest common colours `#000000`, `#0f1a1b`, `#302c2e`.

A giant-tree interior: hollow trunk rooms, bark walls, roots, rope fences, ladders, a tree house.

## Files

### mz-tilesets  (4 PNGs, 1 duplicates)

Contact sheet: `assets-source/catalog/gigantic-tree/mz-tilesets.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `rpgmaker/MZ/tilesets/_srw_tileset_0.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (175 used) | tileset_0 |
| `rpgmaker/MZ/tilesets/_srw_tileset_1.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (176 used) | tileset_1 |
| `rpgmaker/MZ/tilesets/_srw_tileset_2.png` | 768x768 | 256x256 (/3) | 16x16 tiles of 16x16 (105 used) | tileset_2 |

### mz-characters  (5 PNGs, 4 duplicates)

Contact sheet: `assets-source/catalog/gigantic-tree/mz-characters.png`

| File | Pixels | Native | Grid | Items |
|------|--------|--------|------|-------|
| `rpgmaker/MZ/characters/$_srw_free_coin.png` | 144x192 | 48x64 (/3) | 1 object, frames 16x16 (3 per row, 4 rows) | 1 |

## Duplicates (skipped, canonical copy kept)

| File | Same as | How |
|------|---------|-----|
| `rpgmaker/MZ/tilesets/_srw_gigantic-tree_A1.png` | `exterior: exterior-pack-full_version/rpgmaker/MZ/tilesets/_srw_exterior_A1.png` | same pixels |
| `rpgmaker/MZ/characters/$_srw_free_campfire.png` | `exterior: exterior-pack-full_version/rpgmaker/MZ/characters/$_srw_free_campfire.png` | same pixels |
| `rpgmaker/MZ/characters/$_srw_free_icons1.png` | `exterior: exterior-pack-full_version/rpgmaker/MZ/characters/$_srw_free_icons1.png` | same pixels |
| `rpgmaker/MZ/characters/$_srw_free_icons2.png` | `exterior: exterior-pack-full_version/rpgmaker/MZ/characters/$_srw_free_icons2.png` | same pixels |
| `rpgmaker/MZ/characters/_srw_free_chests.png` | `exterior: exterior-pack-full_version/rpgmaker/MZ/characters/_srw_free_chests.png` | same pixels |

## Items by category

Where: `sheet` + cell numbers (cell = row x 16 + column on the contact sheet grid), autotile block numbers, or item numbers from the contact sheet labels.

### Ground and path tiles

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 19-21,35-37,51-53 | bark-top wooden floor patch with ragged edge (3x3) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 16-21,32-37,48-53 | bark-wood floor with ragged edges and a hole (3x3 pieces) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 64-66,80-82 | bark-wood floor fill | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 67-69,83-85,96-101,112-117,128-133 | plank platform with edges (3x3 pieces) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 75-79,171-175,187 | wooden interior floors (planks, parquet) | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Cliffs and walls

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 64-66,80-82,96-98 | bark wall face (3x3) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 83-85,99-101 | bark wall with a dark hollow opening | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 72-74,88-90,104-106,120-122 | tall bark wall section, dark top | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 107-111,123-127 | bark wall with hollows and a lit opening | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 94-95,110-111,126-127,142-143,158-159 | hollow openings: dark and lit (doorways in bark) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 136-143 | bark wall foot with grass | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 152-159 | bark wall foot with snow | 16x16 tiles | 1 | skip | dark; lighten, swap black |
| `tileset_0` cells 118,134,150,166 | wooden ladder (and ladder top over a hole) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 144-146,160-162,176-178 | log palisade wall (vertical logs, 3 rows) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 22-23,38-39,54-55,70-71,86-87 | metal and wooden ladders over holes | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 103 | plank steps | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 118,134,150 | rope ladder | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 208-210,224-226,240-242 | log palisade wall | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 24-26,40-42,56,58,72-74 | hollow-trunk interior wall frame (3x3 room outline) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 63,106-107 | dark interior wall fill | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 88-89,104-105,91,108 | light and dark openings in the trunk wall (windows / doorways) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 90,92 | dark hollow / arch in trunk | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Trees and plants

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 16-18,32-34,48-50 | leafy canopy ring around a dark hole (looking down a trunk, 3x3) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 24-26,40-42,56-58 | leafy canopy ring, variant (3x3) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 27-29,43,45,59-61 | dark canopy ring edges (3x3 frame) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 112-115,129-130 | roots and twigs | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 116-117,132-133 | hanging vines and rope loops | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 169,171-172,185,187-188,200-201,203-204,217,219-220,252-253 | leafy bushes (green clumps) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 173,186,189-190,206,216,218,221-222,232-238,249-250 | big roots, fallen branches and root tangles | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 16-20 | hanging green vines | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 32-36 | hanging brown roots and rope loops | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 48,49,50,64,65,66 | mushrooms: orange cluster, red, green, purple, brown, tiny | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 53 | tree stump | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 27-28,43-44,59-60 | root growing from the floor (1x3) | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Rocks and props

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 148-149,163-165,180-181 | rope-and-post fence (rope bridge rail) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 147-149,160-167,176-183,192-199 | rope-and-post fences (rails around platforms) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 212-213,228-229,244-245 | stacked logs | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 214-215,230-231,246-247 | single fence posts | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 51 | sack | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 52,100 | clay pot / urn | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 69,85,101 | signposts | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 84 | water bucket | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_0` cells 147,168,179,184 | ends of rope fences, roots and leaf clumps | 16x16 tiles | 1 | maybe | dark; lighten, swap black |
| `tileset_1` cells 40,56,88,104 | ladder and plank platform parts | 16x16 tiles | 1 | maybe | dark; lighten, swap black |
| `tileset_1` cells 211,227,243 | log ends | 16x16 tiles | 1 | maybe | dark; lighten, swap black |

### Buildings and doors

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_1` cells 25-28,41-44,57-60,73-75 | log cabin on stilts with door (4x4) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 89-92,105-108,121-123,137-139,153-155 | tree house: leafy crown over a round trunk room with door (4x5) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_1` cells 169-173,185-189,201,205 | wooden torii-like gate frame | 16x16 tiles | 1 | skip | dark; lighten, swap black |

### Furniture

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_2` cells 67,68,83,99 | wooden crate, drawers | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 120-121,136-137,152-153 | wooden table and shelf | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 122-125,138-142,154-158 | dishes: cups, plates, pans, pots, stacked plates | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Pickups (coins, gems, hearts, keys)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `mz-characters` items 1 | spinning gold coin, 8 frames | 16x16 | 3 x 4 rows | use | dark; lighten, swap black |

### Torches and fire

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 70,86 | hanging lantern on a chain (1x2) | 16x16 tiles | 1 | use | dark; lighten, swap black |
| `tileset_2` cells 80,96 | hanging lantern on chain | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Traps and hazards

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_1` cells 102 | dark hole in floor | 16x16 tiles | 1 | use | dark; lighten, swap black |

### Labels and blanks (ignore)

| Where | What | Tile or frame size | Frames | Fit | Style note |
|-------|------|------|--------|-----|------------|
| `tileset_0` cells 0-15 | "Free / Tree" label | 16x16 tiles | 1 | skip | dark; lighten, swap black |
| `tileset_1` cells 0-15 | "Floor / Houses" label | 16x16 tiles | 1 | skip | dark; lighten, swap black |
| `tileset_2` cells 0-15 | "Decoration / Indoor" label | 16x16 tiles | 1 | skip | dark; lighten, swap black |
| `tileset_1` cells 24 | palette swatch | 16x16 tiles | 1 | skip | dark; lighten, swap black |

## Cliffs, edges and stairs (need collision later; none set now)

- `tileset_0` cells 118,134,150,166: wooden ladder (and ladder top over a hole)
- `tileset_1` cells 22-23,38-39,54-55,70-71,86-87: metal and wooden ladders over holes
- `tileset_1` cells 118,134,150: rope ladder
- `tileset_1` cells 40,56,88,104: ladder and plank platform parts
