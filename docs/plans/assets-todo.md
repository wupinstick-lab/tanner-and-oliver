# Assets still to make

Checked on 2026-12-07 (updated 2026-12-09 after Dungeon 1 build steps 3 to 5) against `public/assets/`, `assets-source/`, `placeholderArt.ts`,
STORY.md, ART.md, ROADMAP.md and the Dungeon 1 plan (`docs/plans/dungeon-1.md`). Grouped by
the ROADMAP step that first needs them. Everything must follow ART.md (check it before any
PixelLab use).

Legend: **new** = nothing exists yet. **placeholder** = drawn in code, needs real art.
**made** = finished in `assets-source/` (nothing to generate); it only needs packing into
`public/assets/` when the game uses it.

## In the game now, to replace
Placeholders drawn in code (`src/data/placeholderArt.ts` unless said otherwise) and stand-ins
from old sheets. Replace each with pack art (search every pack first, CLAUDE.md) or ART.md art.
| Asset | Now | Note |
|-------|-----|------|
| Coin (HUD, chests, drops) | placeholder | |
| Heart drop | placeholder (`drop-heart`, 8x8) | |
| Drop shadow | placeholder | |
| Touch button icons (attack, interact, item, swap, dash, pause) | placeholder | |
| Dialogue "more" arrow | placeholder | Fine as is unless the dialogue box is redrawn |
| Sparkle (poof, chest, pickups) and leaf (vine cut) particles | 3x3 / 3x2 code patterns, tinted | ART.md particles; may stay, or become 2-4 frame sprites in the effects pass |
| Gaps (test rooms) | drawn in code | Dungeon and shrine pits use their sheets' `kit pit` tiles |
| Pinebrook fountain and hen coop | old `tiles-overworld` (no pack match yet) | The last old tiles on a real map; once replaced, `tiles-overworld` can go with the test rooms |
| Test rooms (`test-room`, `test-room-east`, `test-puzzle`, `test-push`, `test-dark`) | old `tiles-overworld`, `tiles-trees`, `tiles-cave` | Can be deleted with the test rooms: the lantern comes from Pip now |
| Dialogue portraits | 16x16 face crops at 2x | ART.md wants detailed 32x32 or 48x48 portraits |
| Boys' sword swing | real frames, but only 5-8 px of blade show | The swing looks small; redo the swing frames or add a slash effect |
| Outdoor maps' grass, dirt paths, spaced-out trees and flat ground | old look (`tiles-exterior` ground) | Redrawn map by map with the outdoor style's tiles (ROADMAP Phase 4.7); the tiles are made |
| Light rays (gold, white, blue, red) | new | Ranch pack `weathers/rays`, drawn by the game (Phase 4.7) |
| Ambient flower and grass sway | new | ART.md asks for it, not made |

## Step 15: Dungeon 1, Thornroot Hollow
| Asset | Size | Status |
|-------|------|--------|
| Thornroot tileset: root walls, dirt floor variants, moss, pits, root doorways | 16x16 | done (`tiles-thornroot`) |
| Decor: giant roots, mushroom clusters, hanging vines | various | done (`tiles-thornroot`, `tiles-outdoors`) |
| Boomerang icon + 8-frame spin | 16x16 | done (`item-boomerang`, `boomerang-spin`; drawn by the user) |
| Vine wall + cut-leaf particles | 16x16 | done (`vine.png`, look B; leaves are a code pattern) |
| Thorn bush (woods' Thornroot Hollow gap) | 32x32, 4 frames | done (`thorn-bush.png`, PixelLab) |
| Crossed roots (the ruins' doorway on the new woods map) | 32x32, 4 frames | done (`door-roots.png`, PixelLab) |
| Stump block | 16x16 | done (`stump.png`) |
| Liftable rock, pot, pot shards | 16x16 | done (`rock.png`, `pot.png`, `pot-broken.png`) |
| Rolling log, 4-frame roll (horizontal and vertical) | 32x16, 16x32 | done (`log-roll`, painted) |
| Glow-bulb orb switch (off, on) | 16x32 | done (`orb-on`, `orb-off`; no glow yet, see the effects pass) |
| Timed switch (up, pressed) and timer pips | 16x16, code | done (`timed-switch-up`, `timed-switch-down`; pips drawn in code) |
| Small key and Croak Key icons | 16x16 | done (`item-small-key`, `item-croak-key`, hand-painted) |
| Key doors (N/S/E/W) and big boss door | 32x32, 48x32 | done (look C, root-bound planks, hand-painted) |
| Heart container, small heart drop | 16x16, 8x8 | heart container done (`assets-source/objects/heart-container/cut.py`, Exterior pack); heart drop still the placeholder |
| Glow Stone 1 icon | 16x16 | in the game: the Dungeon pack's crystal in green, with its glow loop, and a small-gem icon (`assets-source/objects/glow-stones/crystals.py`; stones 2 and 3, cyan and violet, are drawn there too) |
| Tanner pull (4 frames x 4 directions) | 32x32 | done (`tanner-pull-armed`) |
| King Croakwart: idle, crouch, throat puff, tongue, dizzy, hurt, defeated + tongue piece | 64x64 | made (`assets-source/king-croakwart/`) |
| Puffshroom: idle, walk, hurt, puff squash + spore cloud | 32x32 | done, in the game (`puffshroom-*`, `spore-cloud`; `assets-source/puffshroom/pack.py`) |
| Thorn snapper: idle, walk, snap, hide, hurt (4 directions), flipped, flip-back (south) | 32x32 | done, in the game (`thorn-snapper-*`, PixelLab Custom character, `assets-source/thorn-snapper/`; hurt frames unused) |
| Shockwave ring | effect | new (PVFX recolour or code); dizzy stars are in Croakwart's dizzy frames |

## Step 16: Quest 2, Firefly Meadow, Pip, the Lantern
| Asset | Status |
|-------|--------|
| Lighthouse Hill and Firefly Meadow tiles | done (`tiles-hill`, `tiles-meadow` and the shared sheets); dusk is a blue shade drawn by the game (done) |
| Pip's lighthouse interior | later: made for the ending, step 20 (quest-2.md Q2) |
| Firefly (glowing, a few frames of flying) | done (`sprites/firefly.png`, hand-painted 8x8 pulse; the glow is the game's own light) |
| Dusk bat (16x16) | done, made with the crystal bat, step 17 (`sprites/dusk-bat-*`) |
| Lantern icon | done; a better one, with an unlit version for Pip, is on `docs/polish.md` |

## Step 17: Dungeon 2, Gloomstone Mines
| Asset | Status |
|-------|--------|
| Mine crystal clusters | done: twelve `crystal` looks (`sprites/crystal-*.png`, `assets-source/objects/mine-crystals/`) |
| Mine tileset: walls, rails, crumbling floor | walls done: `tiles-gloomstone` (nine PixelLab wall sections plus the Dungeon pack kit in Stone); rails done; crumbling floor done (PixelLab cracks on the kit's slab, `assets-source/objects/mine-props/cut-crumble.py`); timber done (PixelLab: support frame, post, logs, crate, barrel, `mine timber` in `tiles-gloomstone`) |
| Mine cart and track switch | cart and rails done (Nature Dungeon cart, Ranch rails with bent corners; `assets-source/objects/mine-rails/`), lever done (Nature Dungeon cyan lever); rail bumpers done (PixelLab, four ways, `assets-source/objects/mine-props/cut-props.py`) |
| Pegs for gates inside a room (raised, half sunk, flat) | done: painted after the user's examples, mine and Thornroot colours (`assets-source/objects/peg/paint.py`; gate looks `pegs_mine`, `pegs_thornroot`) |
| Cracked wall and bomb-able boulder | mine cracked wall done (the `broken` PixelLab wall section, cracked look `mine_wall`); the default `stone` cracked wall is still drawn in code (only `test-bombs` uses it), boulder reuses `block-boulder` |
| Bomb icon, bomb with fuse, explosion | done (PixelLab draft repainted; `item-bombs`, `bomb-lit`, `bomb-explosion`; `assets-source/items/bomb/`) |
| Gloom slime sheets | done (`sprites/gloom-slime-*`); the small one it splits into is hand-painted (`assets-source/slime-gloom-small/`, `sprites/gloom-slime-small-*`) |
| Rock beetle | made (`assets-source/rock-beetle/`): walk, scrape, hurt (4 ways), dizzy, and the same again with its shell broken; in the game (`sprites/rock-beetle-*`) |
| Crystal bat | made (`assets-source/bat/`): fly, fold (wake = fold reversed, sleep = its last frame), hurt; the dusk bat is a recolour; in the game (`sprites/crystal-bat-*`) |
| Glimmer Lake and mines trail tiles | done (the user's `tiles-lake`, `tiles-trail` and the shared sheets) |
| Tentacle Key icon | done (`item-tentacle-key`, hand-painted by `assets-source/items/tentacle-key/paint.py`: a gold octopus head with a cyan gem for the bow) |
| Mine key doors and big door (cyan gem) | to do: rooms 3 and 7 reuse Thornroot's green-gem `chain_door_s`, `chain_door_e` and `chain_door_big` |
| Rocktopus boss | made (`assets-source/rocktopus/`, look B "sleepy grump with the crystal crown"): bare body, three rock plates over it, hurt, dizzy (two frames, stars in code), defeated, thick curled tentacle (wiggle, slam), pebble, ink blob and splat; in the game (`sprites/rocktopus-*`, `dizzy-stars`) |
| Glow Stone 2 | done (the cyan crystal on the ground with its glow loop, and its icon: `crystals.py 2` in `assets-source/objects/glow-stones/`) |
| Rocktopus's crystal pool and the mine tunnel out | to do: the cave uses the kit's dark pit and a plain alcove (polish list) |
| Dungeon map and compass icons (if added in D2) | new |

## Step 18: Foggy Pass and Foggy Peak
| Asset | Status |
|-------|--------|
| Foggy mountain trail tiles | done (the user's maps: `tiles-pass`, `tiles-peak` and the shared sheets; the mist is a Gloom shade drawn by the game) |
| Fog wisp (32x32 frames) | done 2026-12-22: PixelLab Custom character (mist swirl, gold eyes), one 8-frame `fog-wisp-drift` loop that blinks, packed by `assets-source/fog-wisp/pack.py` |
| Drifting fog sprites | done 2026-12-22: the Overworld pack's four clouds in Gloom purple, drawn at 2x over Foggy Pass (`mist-clouds`, `assets-source/objects/fog-wisp/cut-clouds.py`; `MIST_PUFFS`) |

## Step 19: Dungeon 3, Morty's Cloud Tower
| Asset | Status |
|-------|--------|
| The tower from outside, 6x7 tiles (`tiles-cloud-tower`) | done; it stands in `foggy-peak` (as part of `tiles-peak`), its door leads in |
| Tower tiles (inside) | done: `tiles-tower`, the Dungeon pack kit in Gloom purple (look A), with windows, stars, night sky and the roof's grey edge cloud drawn by `assets-source/objects/tower/make.py` |
| Bolt statue (awake, warning, asleep) and storm crystal (off, on) | done: the Fire Dungeon pack's winged gargoyle (`sprites/bolt-statue*`) and the Market pack's gem on a stand (`sprites/storm-crystal-*`), by `assets-source/objects/tower/objects.py` |
| Tower gates, pegs and chained doors | done (same script): `portcullis_tower` (north/south, `_e`, `_w`), `pegs_tower`, `chain_door_violet_n`, `_e`, `_big`; a south or west door is made if a room needs one |
| Storm puff (24x24) | done: PixelLab Custom character, look B "bolt tail" (`sprites/storm-puff-{hover,charge,hurt}`, `assets-source/storm-puff/pack.py`). Its zap is the magic bolt |
| Cloud floor (whole, coming apart) | done: a seamless PixelLab texture with puffy edges (`sprites/cloud-floor*`, `assets-source/objects/tower/cloud.py`) |
| Morty's portrait, the cracked tower wall | done: drawn by `assets-source/objects/tower/make.py` (Morty from his own `happy` frame; `sprites/cracked-tower-wall.png`) |
| Pantry: shelves, crates, tables, stove, snacks | done: Market, Interior and Exterior packs, at the end of `tiles-tower` |
| Library: bookcases (one is the `bookcase` block), books, scrape marks on the floor | done: Interior and Market packs, the marks by `make.py`; at the end of `tiles-tower`, and `sprites/bookcase.png` |
| Hat Key icon | done (`item-hat-key`, hand-painted by `assets-source/items/hat-key/paint.py`: Morty's floppy hat for the bow) |
| Storm machine, Morty's hats, festival poster, blackout curtains | done (`tiles-tower`, by `assets-source/objects/tower/make.py`; the machine from a PixelLab Pixen draft) |
| Morty's bed, chair, table, mug and candle | done (`tiles-tower`, Exterior and Interior packs) |
| Gloom Knight mid-boss | done 2027-01-01: look B "horns and plume" (PixelLab; `assets-source/gloom-knight/`) |
| Morty Muks, bolts and glows | done |
| Glow Stone 3 | done: its icon only, the violet gem (`crystals.py 3`); Morty hands it over, so it never lies on the ground |
| Morty's cloud parked at the roof's edge | done: his Prologue cloud as a tile, at the end of `tiles-tower` |
| Four corner torches | done (`torch` art) |

## Step 19b: Pebble Cove and Morty's lookout
| Asset | Status |
|-------|--------|
| Cove and lookout tiles, rowboat, telescope, book, tents, campfire | done (the user's maps: `tiles-cove`, `tiles-lookout`, `tiles-rowboat` and the shared sheets) |
| Harmless crabs and a seagull | done (`crab-idle`, `crab-scuttle`, `gull-idle`, `gull-fly`: Exterior and Ranch packs, `assets-source/objects/critters/make.py`) |
| Message in a bottle | done (Interior pack, `tiles-cove` tile 44, same script) |
| Heart piece | done (`heart-piece`, Ranch pack `heart_04`; the Pause screen's `heart-pieces-0..4`, Ninja Adventure; `assets-source/objects/heart-piece/cut.py`) |
| Rope bridge and driftwood | done (`rope-bridge-up/-mid/-down`, `driftwood`, `assets-source/objects/rope-bridge/paint.py`) |
| Lookout rock and rotten planks | done (`tiles-lookout` 144-159, `rotten-planks`, `rotten-planks-cracked`; Ranch and Dungeon packs, `assets-source/objects/lookout-rock/make.py`) |
| Sea cave and its cracked rock | done (`tiles-cove` 48-63, `cracked-slate-rock`, `tiles-sea-cave`; our slate cliff and the Dungeon pack's cave mouth, `assets-source/objects/sea-cave/make.py`) |
| Campfire and candle flicker | new (still pictures now) |

## Step 20: Ending
| Asset | Status |
|-------|--------|
| Festival decorations (lanterns, banners, stalls) | done (`tiles-festival`, by `assets-source/maps/festival-srw.py`; Morty's hat by `assets-source/objects/festival/hat.py`) |
| Fireworks effects | done (drawn in code: `src/data/fireworks.ts`) |
| Tattered pirate ship far out at sea, wave-shaped compass piece | new |
| Credits screen (naming the packs' authors) | done (`src/data/credits.ts`; the night behind it by `assets-source/objects/credits/paint.py`) |

## Steps 21 to 23: Polish
| Asset | Status |
|-------|--------|
| Title screen art and game logo | done: the author's painting (`sprites/title-art.jpg`, logo included); the logo alone is in `assets-source/title/logo.webp`, not used yet |
| Pause menu and item-select frame | new |
| HUD item box | new |
| Music: village, woods, dungeons, boss, ending | new (`public/assets/audio` is empty; Ninja Adventure has music) |
| Sound effects: sword, hit, poof, chest, item get, door, push, dash, text blip, boomerang | new (Kenney RPG Audio and Ninja Adventure packs downloaded) |
| Glow sprites for torches, crystals and fireflies (additive) | partly made (Morty's bolt glows) |

## Named in STORY.md, no step yet
- Grandpa's house painting: young Grandpa with a pirate friend (sequel seed).
- Shopkeeper's silly hats, and arrow/bomb refill icons for the shop.
