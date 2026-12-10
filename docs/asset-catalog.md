# Asset catalog: Super Retro World packs

A catalog of `assets-source/super-retro-world/` (git-ignored, never committed). Nothing here is in the game yet. Each pack has its own page in `docs/catalog/` and its contact sheets in `assets-source/catalog/<pack>/`. Needs vs candidates: [asset-needs.md](asset-needs.md).

## How this was made

- Source folders, in this order of preference: `godot_autotiles`, then `autotiles`, then `rpgmaker/MZ`, then `rpgmaker/MV`. VX and VX Ace were skipped. Legacy folders, atlases and screenshots were checked afterwards by `extras.py`: see [Legacy sheets, atlases and screenshots](catalog/extras.md).
- Every RPG Maker MZ sheet is an exact 3x upscale of 16x16 art; the catalog shrinks them back to native size (checked pixel for pixel).
- Magenta and the packs' light pink `#ff99cc` fill count as empty. Baked-in label text is tagged `L` and ignored.
- RPG Maker A1/A2 autotile blocks are shown raw and converted to plain tiles (the standard 47-tile layout) for the contact sheets only. Before/after test: `assets-source/catalog/autotile-conversion-test.png`.
- `!` character sheets hold 8 objects (4x2), `$` sheets one object; each object is shown with its frames side by side (3 frames x 4 directions: down, left, right, up).
- Tools (re-runnable): `assets-source/catalog/_tools/` (`build.py` makes the inventory and contact sheets, `tags/<pack>.txt` hold the tags, `gen_docs.py` writes these pages; `extras.py` checks the legacy folders and atlases; `catalog/extras.md` is written by hand).

## How to point at an item

Name the pack, the sheet and the number on its contact sheet, e.g. **exterior / tileset_0 / cells 96-100** or **dungeon / mz-characters / item 12**. Cell number = row x 16 + column.

## Packs

| Pack | Page | PNGs looked at | Duplicates | Licence |
|------|------|----------------|------------|---------|
| Super Retro World: Exterior | [exterior](catalog/exterior.md) | 121 | 3 | LICENCE.txt (Super Retro World terms, credit required) |
| Super Retro World: Nature Dungeon | [nature-dungeon](catalog/nature-dungeon.md) | 19 | 0 | LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required) |
| Super Retro World: Overworld | [overworld](catalog/overworld.md) | 58 | 4 | LICENCE.txt (Super Retro World terms, credit required) |
| Super Retro World: Gigantic Tree | [gigantic-tree](catalog/gigantic-tree.md) | 9 | 5 | LICENCE.txt (Super Retro World terms, credit required) |
| Super Retro World: Dungeon | [dungeon](catalog/dungeon.md) | 135 | 111 | LICENCE.txt (Super Retro World terms, credit required) |
| Super Retro Odyssey: Exterior | [odyssey-exterior](catalog/odyssey-exterior.md) | 6 | 0 | LICENCE.txt (Super Retro Odyssey terms: credit Gif & Noiracide, no NFT) |
| Super Retro World: Interior | [interior](catalog/interior.md) | 9 | 0 | no licence file; collection terms confirmed by the author (credit required) |
| Super Retro World: Market | [market](catalog/market.md) | 9 | 6 | LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required) |
| Super Retro World: Character | [character](catalog/character.md) | 10 | 4 | LICENCE.txt (Super Retro World terms, credit required) |
| Super Retro World: Hero | [hero](catalog/hero.md) | 89 | 0 | COMMERCIAL_LICENCE.txt (Super Retro World terms, credit Gif) |
| Super Retro World: ARPG | [arpg](catalog/arpg.md) | 326 | 3 | LICENCE.txt (older wording: credit Gif; no NFT/AI line) |
| Super Retro Ranch (Premium tier) | [ranch](catalog/ranch.md) | 240 | 10 | info/License_SuperRetroRanch_PremiumTier.txt (credit appreciated, not required) |
| Super Retro World: Winter | [winter](catalog/winter.md) | 6 | 0 | no licence file; collection terms confirmed by the author (credit required) |
| Super Retro World: Desert | [desert](catalog/desert.md) | 3 | 0 | no licence file; collection terms confirmed by the author (credit required) |
| Super Retro World: Fire Dungeon | [fire-dungeon](catalog/fire-dungeon.md) | 17 | 15 | LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required) |
| Super Retro World: Water Dungeon | [water-dungeon](catalog/water-dungeon.md) | 17 | 15 | LICENCE.txt is only a fragment; collection terms confirmed by the author (credit required) |
| Super Retro World: Water animation | [water-animation](catalog/water-animation.md) | 2 | 0 | LICENCE.txt (Super Retro World terms, credit required) |

Also in the folder: `Package_Water_Dungeon_week35 (1)`, a byte-for-byte copy of the Water Dungeon pack (not catalogued again).

Total: 1076 PNGs in the chosen folders, 176 of them duplicates.

## Totals per category

Tiles are 16x16 cells of tile sheets (plus autotile blocks); objects are sprite items on the contact sheets (one item can hold several frames or poses). "Usable" counts tags marked use or maybe.

| Category | Tiles | Usable tiles | Objects | Usable objects |
|----------|-------|--------------|---------|----------------|
| Ground and path tiles | 1593 | 1283 | 43 | 33 |
| Water and shoreline | 344 | 104 | 20 | 17 |
| Cliffs and walls | 2162 | 1252 | 50 | 47 |
| Trees and plants | 881 | 790 | 59 | 50 |
| Rocks and props | 970 | 704 | 44 | 38 |
| Buildings and doors | 1616 | 617 | 46 | 45 |
| Furniture | 587 | 549 | 3 | 3 |
| Pickups (coins, gems, hearts, keys) | 47 | 47 | 20 | 19 |
| Chests and switches | 35 | 29 | 33 | 33 |
| Torches and fire | 87 | 75 | 21 | 21 |
| Crystals | 6 | 6 | 16 | 15 |
| Traps and hazards | 91 | 6 | 19 | 11 |
| Monsters | 0 | 0 | 43 | 25 |
| Effects | 26 | 26 | 26 | 23 |
| Characters | 28 | 20 | 486 | 42 |
| Icons and UI | 35 | 14 | 29 | 7 |
| Labels and blanks (ignore) | 698 | 0 | 13 | 0 |

## Duplicates

Found by file hash (same file) and by pixel hash (same picture, different bytes). The first pack in the table above keeps the canonical copy; the others are skipped.

| Pack | Copies of | How | Files |
|------|-----------|-----|-------|
| exterior | exterior | same file | 1: free_template_wall.png |
| exterior | exterior | same pixels | 2: wall_dungeon_autotile_13.png, wall_dungeon_autotile_9.png |
| overworld | exterior | same pixels | 4: $_srw_free_campfire.png, $_srw_free_icons1.png, $_srw_free_icons2.png, _srw_free_chests.png |
| gigantic-tree | exterior | same pixels | 5: $_srw_free_campfire.png, $_srw_free_icons1.png, $_srw_free_icons2.png, _srw_free_chests.png, _srw_gigantic-tree_A1.png |
| dungeon | exterior | same file | 104: anim_autotile_0.png, anim_autotile_1.png, anim_autotile_15.png, anim_autotile_19.png, anim_autotile_23.png, anim_autotile_27.png, anim_autotile_31.png, anim_autotile_4.png, anim_autotile_5.png, anim_autotile_6.png, ... |
| dungeon | exterior | same pixels | 6: $_srw_free_campfire.png, $_srw_free_icons1.png, $_srw_free_icons2.png, _srw_free_chests.png, wall_dungeon_autotile_13.png, wall_dungeon_autotile_9.png |
| dungeon | gigantic-tree | same pixels | 1: $_srw_free_coin.png |
| market | nature-dungeon | same pixels | 6: !chests.png, !doors_01.png, !doors_02.png, $water.png, $waterfall_effects.png, SRW_Marketplace_A1.png |
| character | exterior | same pixels | 4: $_srw_free_campfire.png, $_srw_free_icons1.png, $_srw_free_icons2.png, _srw_free_chests.png |
| arpg | dungeon | same pixels | 3: _srw_monsters_0.png, _srw_monsters_1.png, _srw_monsters_4.png |
| ranch | ranch | same file | 10: chest_closed_idle_right_22x25.png, chest_closed_idle_up_22x25.png, chest_move_right_22x25_3frames.png, chest_move_up_22x25_3frames.png, chest_opened_idle_right_22x25.png, chest_opening_right_22x25_4frames.png, ... |
| fire-dungeon | nature-dungeon | same pixels | 15: !chests.png, !cristals.png, !doors_01.png, !doors_02.png, !switches.png, !torches.png, $campfire.png, $fire.png, $kart.png, $lava.png, $lavafall_effects.png, $water.png, $waterfall_effects.png, ... |
| water-dungeon | nature-dungeon | same pixels | 15: !chests.png, !cristals.png, !doors_01.png, !doors_02.png, !switches.png, !torches.png, $campfire.png, $fire.png, $kart.png, $lava.png, $lavafall_effects.png, $water.png, $waterfall_effects.png, ... |

Each pack page lists every duplicate with its canonical file.

## Skip list

Not for this game (tags marked skip are on each pack page). The main groups:

- **Wrong size / scale:** the Overworld pack (world-map scale houses, trees and mountains); 48x48 MZ ballons and world-map icons.
- **Anime-style characters:** the Character pack, Hero pack heroes, ARPG heroes and action characters, the Ranch farmers (chibi, black outlines; our characters are PixelLab).
- **Unused themes:** desert (whole pack), winter and snow (whole pack, Ranch snow tiles, Exterior snow autotiles), oriental (most of Odyssey D and E: pagodas, lanterns, bamboo, torii), lava and fire (Fire Dungeon floors and bridges, lavafalls), sci-fi and modern bits.
- **Farm-only extras:** Ranch crops, wool icons, mine kart, construction site (keep in mind for the farm, not needed now).
- **Labels and blanks:** palette swatches, baked "Floor management" style labels, blank tileset_D in Desert.

## Save for book two (Into the Deep)

The Water Dungeon pack (all of it) and water-themed pieces elsewhere. Not for book one.

- exterior / `tileset_4` 8-9,24-25,40-41,56-57,72-73: motor boat (2x5)
- exterior / `tileset_4` 10-13,26-27: wooden pier / dock planks
- exterior / `tileset_4` 28,29,44: shell, starfish, crab
- exterior / `tileset_4` 85-86,101-102,117-118,133-134,149-150,165-166,181-182,197-198: deep-water depth bands and edges
- exterior / `tileset_4` 144-147,160-164: beach sand with ripples
- dungeon / `mz-characters` 63-65: pirate skeletons with sword and shield (red, pink, purple)
- water-dungeon / `tileset_B` 16-23,32-39,48-55,64-71,80-87,96-103,112-117,128-133,160-165,176-181,192-197: dungeon floor tiles in sand, lilac, orange, plain, cracked, patterned
- water-dungeon / `tileset_B` 118-119,134-135: small doors and dark doorway
- water-dungeon / `tileset_B` 144-149: floor switches and pressure plates
- water-dungeon / `tileset_B` 166-167,182-183,198-199,208-213,224-229,240-245: grass and grass-edged floors
- water-dungeon / `tileset_B` 214,230-231,246-247: glass / ice floor
- water-dungeon / `tileset_B` 25-30,40-47,56-63,72-79,89-94,104-111,120-127,136-143,152-159,169-175: pools, deep water, channels, lily pads, floating barrels
- water-dungeon / `tileset_B` 184-191,200-207,216-223,232-239,248-252: stone bridges, platforms and edges; needs collision
- water-dungeon / `tileset_C` 16-22,32-38,48-54,64-69,80-85,96-101,112-117,128-133,144-149,160-165,176-181,192-197,208-210,224-226,240-242: dungeon brick walls (stone, grey, orange, lilac) with tops; needs collision
- water-dungeon / `tileset_C` 211-215,227-231,243-247,166-167,182-183,198-199: pillars
- water-dungeon / `tileset_C` 24-28,40-44,56-60,72-76: arch doors: open, barred, glowing, stairs (4 colours)
- water-dungeon / `tileset_C` 88-91,104-107,120-123,136-139,152-155,168-171,184-187,200-203: keyhole locks and wall slots
- water-dungeon / `tileset_C` 30-31,46-47,62-63,78-79: pots, skulls, bones, chest, barrel
- water-dungeon / `tileset_C` 92-95,108-111,124: urns and vases
- water-dungeon / `tileset_C` 125-127: wall plaques / signs
- water-dungeon / `tileset_C` 140-143,156-159: angel statue, chained lantern
- water-dungeon / `tileset_C` 172-175,188-191,204-207,216-223,232-239,248-255: stone blocks, mossy ruins, broken columns
- water-dungeon / `tileset_B` 88,95,168: lily pads and pond edge
- water-dungeon / `tileset_B` 253-255: stone bridge edges
- overworld / `autotiles` 2: deep water on light water, animated (water theme)
- overworld / `autotiles` 4: deep navy water, animated (water theme)
- odyssey-exterior / `B` 64-66,80-82,96-98: deep blue water fill (water theme)
- desert / `tileset_B` 99-103,115-119,131-135,147-151,163-167,179-183,195-199,211-215,227-231: oasis water with sand shores, lily pads (water theme)

## Licences

Known terms for the collection: free and commercial use, modification allowed; no reselling or redistributing the pack (even modified), no claiming it as yours, no NFT/metaverse/AI-training use (an AI-assisted game is fine, confirmed with the author).

What the licence files say, and what the author confirmed:

- **Credit is required** by most licence files ("credit the authors": Gif, Noiracide, Romi, with their Twitter/itch.io). Add them to the game credits and `public/assets/LICENSES.md` when importing.
- **Confirmed with the author (December 2026):** the collection terms cover every pack, including the ones with no licence file (Interior, Winter, Desert) and the ones whose LICENCE.txt is only a two-line fragment (Nature Dungeon, Market, Fire Dungeon, Water Dungeon). The packs may be used and modified in the game; they may not be resold or redistributed as assets; the authors must be credited.
- **ARPG:** older wording (credit Gif; no NFT/AI line). **Odyssey:** credit Gif & Noiracide, no NFT. **Ranch:** credit appreciated, not required.
- The game repo must never contain the packs themselves (only the tiles we use, inside our tilesets).
