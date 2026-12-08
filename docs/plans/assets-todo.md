# Assets still to make

Checked on 2026-12-07 against `public/assets/`, `assets-source/`, `placeholderArt.ts`,
STORY.md, ART.md, ROADMAP.md and the Dungeon 1 plan (`docs/plans/dungeon-1.md`). Grouped by
the ROADMAP step that first needs them. Everything must follow ART.md (check it before any
PixelLab use).

Legend: **new** = nothing exists yet. **placeholder** = drawn in code, needs real art.
**made** = finished in `assets-source/` (nothing to generate); it only needs packing into
`public/assets/` when the game uses it.

## Already in the game with placeholder art
| Asset | Now | Note |
|-------|-----|------|
| HUD hearts (full, half, empty) | placeholder | Hard to see over red roofs |
| Coin (HUD and chests) | placeholder | |
| Drop shadow | placeholder | |
| Touch button icons (attack, interact, item, swap, dash, pause) | placeholder | |
| Gaps and pits | drawn in code | Real pit tiles come with dungeon tiles |
| Hero's Shrine interior | stand-in overworld tiles | Needs real shrine tiles |
| Dialogue portraits | 16x16 face crops at 2x | ART.md wants detailed 32x32 or 48x48 portraits |
| Ambient flower and grass sway | new | ART.md asks for it, not made |

## Step 15: Dungeon 1, Thornroot Hollow
| Asset | Size | Status |
|-------|------|--------|
| Thornroot tileset: root walls, dirt floor variants, moss, pits, root doorways | 16x16 | new |
| Decor: giant roots, mushroom clusters, hanging vines | various | new |
| Boomerang icon + 4-frame spin | 16x16 | new |
| Vine wall + cut-leaf particles | 16x16 | new |
| Stump block | 16x16 | new |
| Liftable rock, pot, pot shards | 16x16 | new |
| Rolling log, 4-frame roll (horizontal and vertical) | 32x16, 16x32 | new |
| Glow-bulb orb switch (off, on) | 16x16 | new |
| Small key and Croak Key icons | 16x16 | new |
| Key doors (N/S/E/W) and big boss door | 32x32, 48x32 | new |
| Heart container, small heart drop | 16x16, 8x8 | new |
| Glow Stone 1 icon | 16x16 | made (`objects/glow-stones/glow-stone.png`) |
| Tanner pull (4 frames x 4 directions) | 32x32 | new |
| King Croakwart: idle, crouch, throat puff, tongue, dizzy, hurt, defeated + tongue piece | 64x64 | made (`assets-source/king-croakwart/`) |
| Puffshroom: idle, walk, hurt, puff squash + spore cloud | 32x32 | made (`assets-source/puffshroom/`) |
| Thorn snapper: idle, walk, snap, hide, hurt (4 directions), flipped, flip-back (south) | 32x32 | made (PixelLab Custom character, `assets-source/thorn-snapper/`) |
| Shockwave ring | effect | new (PVFX recolour or code); dizzy stars are in Croakwart's dizzy frames |

## Step 16: Quest 2, Firefly Meadow, Pip, the Lantern
| Asset | Status |
|-------|--------|
| Lighthouse Hill and Firefly Meadow tiles (dusk teal grass) | new |
| Pip's lighthouse interior | new |
| Firefly (glowing, a few frames of flying) | new |
| Dusk bat (16x16) | new |
| Lantern icon | done |

## Step 17: Dungeon 2, Gloomstone Mines
| Asset | Status |
|-------|--------|
| Mine tileset: walls, rails, crumbling floor | new (no pack matches) |
| Mine cart and track switch | new |
| Cracked wall and bomb-able boulder | new |
| Bomb icon, bomb with fuse, explosion | new |
| Gloom slime sheets | made (`assets-source/slime-gloom/`) |
| Rock beetle, crystal bat (16x16) | new |
| Rocktopus boss | new |
| Dungeon map and compass icons (if added in D2) | new |

## Step 18: Foggy Peak trail
| Asset | Status |
|-------|--------|
| Foggy mountain trail tiles | new |
| Fog wisp (16x16) | new |
| Drifting fog sprites | partly made (`gloom-fog.png`) |

## Step 19: Dungeon 3, Morty's Cloud Tower
| Asset | Status |
|-------|--------|
| Tower tiles | new: Buch's tileset recoloured to Gloom purple and Stone |
| Storm puff (24x24) and its zap bolt | new |
| Gloom Knight mid-boss | new |
| Morty Muks, bolts and glows | done |
| Four corner torches | done (`torch` art) |

## Step 20: Ending
| Asset | Status |
|-------|--------|
| Festival decorations (lanterns, banners, stalls) | new |
| Fireworks effects | new |
| Tattered pirate ship far out at sea, wave-shaped compass piece | new |
| Credits screen (naming the CC-BY authors) | new |

## Steps 21 to 23: Polish
| Asset | Status |
|-------|--------|
| Title screen art and game logo | new |
| Pause menu and item-select frame | new |
| HUD item box | new |
| Music: village, woods, dungeons, boss, ending | new (`public/assets/audio` is empty; Ninja Adventure has music) |
| Sound effects: sword, hit, poof, chest, item get, door, push, dash, text blip, boomerang | new (Kenney RPG Audio and Ninja Adventure packs downloaded) |
| Glow sprites for torches, crystals and fireflies (additive) | partly made (Morty's bolt glows) |

## Named in STORY.md, no step yet
- Grandpa's house painting: young Grandpa with a pirate friend (sequel seed).
- Shopkeeper's silly hats, and arrow/bomb refill icons for the shop.
