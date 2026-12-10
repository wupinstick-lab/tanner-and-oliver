# Legacy sheets, atlases and screenshots

The main catalog skipped the packs' legacy folders, atlases and screenshots. They were
checked on 2026-12-09 by `assets-source/catalog/_tools/extras.py` (local, re-runnable;
results in `extras.json` next to it). This page is written by hand. Back to the
[index](../asset-catalog.md).

## How it was checked

Every 16x16 cell of every catalogued sheet was hashed. Each skipped sheet was then scanned at
every pixel offset, so pieces that sit off the 16 px grid are still found. Any 16x16 window
that matches a catalogued cell exactly counts as known. A cell counts as **new** when at
least a quarter of its pixels matched nothing.

Contact sheets: `assets-source/catalog/<pack>/extras-<source>.png`, the sheet at 3x with the
known pixels faded and new cells framed and numbered (cell = row x columns + column, with
the column count given below).

**New** means "not in the catalog pixel for pixel". The legacy sheets are older versions of
the packs, so some of their new cells are an older drawing of a piece the catalog already
has, in slightly different colours. Compare before using one.

## Results

| Pack | Source | Columns | New cells | What it is |
|------|--------|---------|-----------|------------|
| all 12 packs with one | `atlas.png` / `atlas_16x.png` | | 0 (Interior: 1) | Repacks of the catalogued sheets: nothing new |
| dungeon | `legacy/legacy_tiles/atlas_x32.png` (halved; the x16 copy has no alpha) | 48 | 531 | Older dungeon set, see below |
| dungeon | `legacy/legacy_tiles/animation/` (11 strips side by side) | | 68 | Older chests, a door, two fires, a bubble |
| exterior | `legacy/legacy_tiles.zip` → `atlas_16x.png` | 48 | 185 | Older exterior pieces, see below |
| overworld | `legacy/legacy_tiles.zip` → `legacy_atlas.png` | 64 | 561 | World-map scale terrain, see below |

### dungeon / legacy-atlas (48 columns)

- **Raised stone floor slab (walls with thickness, ART.md "Dungeon rooms").** These are the
  pieces in the pack's sample screens (shot 41): pale cap tiles and a dark face under the
  lip. Cells 40-46, 88-94, 138-140, 186-188, 234-236, 282-284 (cap corners, edges and lip),
  30-31, 78-79, 126-127, 174-175, 222-223, 270-271, 318-319 (cap edging), 1-7, 49-55, 97-103
  (cracked slab tops).
- Tall wall band with coloured trim: 24-29; coloured floors and wood-panel walls: 72-77,
  120-125, 168-170, 216-221, 264-269, 312-317, 360-365.
- Pipes pouring coloured liquid: 456-463, 504-511; puddles: 552-555, 600-603, 648-651.
- Gems 11-15, 59-63; statues 16-21, 64-69, 112-117, 646-647, 694-695; swirl portal 680-682,
  728-730; spike chains 32-39, 80-87.
- Brick houses with dark roofs: 128-132 and the blocks below them (to 708).

### exterior / legacy-atlas (48 columns)

- Mossy rock mounds 260-261, 308-309, 356-358, 404-406, 452-455, and cave mouths in rock
  592-597, 640-645 (cave entrances).
- Red earth mound 288-290, 336-338, 384-387.
- Signs reading SHOP, PUB and INN 691-693, signposts 688-690; a palm tree 253-255, 301-303.
- Fruit (apples, berries, oranges) 421-423, 469-471, 517-519.
- Brick wall with a rail 376-380, 424-428.
- NPC face sprites 552-558, 600-605, 648-653, 696-701 (skip: not our characters).

### overworld / legacy-atlas (64 columns)

Map-scale terrain: tiny houses and castles, trees in four colours, towers, pyramids, coasts
and islands. None of it is room scale. Kept for an in-game world map screen later.

## Screenshots (style references)

`assets-source/catalog/screenshots/screenshots.png`: 46 different images. Most pack
`screenshots` folders hold the same shared promo set, so copies were dropped;
`extras.json` lists the packs that hold each shot. The set mixes several packs, so a shot
doesn't tell you which pack its tiles come from.

References for walls with thickness (ART.md "Dungeon rooms"):

| Shot | What it shows |
|------|---------------|
| 41 | The Dungeon pack's `samples.png`, the target for Dungeon 1 step 12b |
| 23, 24, 26, 32 | Earth caves: brown floor, rock-rim walls with depth, water and lava cut in. Closest in mood to Thornroot Hollow |
| 20 | Stone slab raised over red ground, tall north wall band with lamps |
| 21 | Stone slab over dark water and wooden decks |
| 27 | Stone pier over water, waterfalls in the north wall |
| 34 | Waterfalls over a front wall face with doors and stairs |
| 1 | Stone hall with a north wall band and a dark rim on all sides |
| 46 | Lava cave |

The outdoor shots (3, 9, 10, 15, 16, 39, 42-44) match what the village and woods already
use.
