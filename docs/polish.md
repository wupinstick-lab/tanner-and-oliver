# Polish list

Things that work but could look or feel better. Fix them in a polish pass at the end of each dungeon or area, not while building.

How to add: one line each. Format: [map or system] what's wrong, what to try.
Tick it off (x) when fixed. Never fix an item here as part of an unrelated change.

## Open

- [ ] [prologue-storm] the fourth window light (`window-4`, in the storm and the lamp scene) shines on the flag post right of the shop, not on the shop's door lamp. Move it in `WINDOWS` in `assets-source/maps/storm/build_storm.py` (about 1 tile left, 1 up).
- [ ] [tower-knight, boss rooms] the HUD plate (hearts, coins, keys) covers the left end of a boss's health bar in dungeon rooms. Try the bar lower down, or starting right of the plate.
- [ ] [shield] Oliver's second `shield-raise-armed` frame shows the sword more than the shield, so his block reads less clearly than Tanner's. Try holding the first frame, or redrawing the second.
- [ ] [morty-lookout] Oliver takes the heart piece right at the map's top edge, so the piece held over his head is cut off a little and the "Piece of Heart!" banner covers him. Try the banner lower down when he's near the top of the screen.
- [ ] [gloomstone-cave, test-boss-2] Rocktopus's pool is the kit's dark pit; paint it as crystal water (the plan's crystal pool), and make the mine tunnel out look like a tunnel, not a plain alcove.
- [ ] [gloomstone-carts, gloomstone-beetles] the key doors and the big door are Thornroot's green-gem `chain_door_s`, `chain_door_e` and `chain_door_big`; cut mine ones with a cyan gem (`assets-source/objects/chain-door/cut.py`).
- [ ] [gloomstone-storeroom] the crates and barrels are dropped in by the script; arrange them in Tiled so it looks like a storeroom.
- [ ] [gloomstone-depot] the timber frames along the cart lane are one piece repeated; mix in posts, logs and crates in Tiled.
- [ ] [gloomstone-gate, gloomstone-beetles, gloomstone-cave] the `violet_tiny` crystal (`CRYSTAL_LOOKS`, `assets-source/objects/mine-crystals/cut.py`) sits on a dark square and reads as a purple bomb-able floor tile; recut it with no backing so it looks like a small crystal on the floor, or swap it for `violet_sprigs`.
- [ ] [lighthouse-hill] by the path near the lighthouse, the lower-left corner of a stone wall and a wooden post stick out over the dirt path; pull them back so the wall ends at the path's grass edge.
- [ ] [mines-trail] the chest on the ledge north of the path (map x 21, y 2) is a Decor tile, not a `chest` object, so it can't be opened. Make it a real chest or swap it for a crate.
- [ ] [rock beetle] in its shell-broken frames the purple hole turns cyan for a frame or two (south walk, east hurt) and fills in on the north hurt. Recolour those pixels in `assets-source/rock-beetle/clean.py`.
- [ ] [whispering-woods] the thorn bush's rim thorns are painted at fixed spots, so in some rustle frames one floats a pixel off the leaves. Move them per frame in `assets-source/objects/thorn-bush/pack.py`.
- [ ] [treehouse-yard] three lily pads (rows 1, 14 and 20) sit half on the creek's west bank. Try nudging them one tile east in Tiled.
- [ ] [combat] the boys' sword-swing frames show only 5-8 px of blade so the swing looks small, try a longer blade or a swoosh arc.
- [ ] [boomerang] when thrown it spins so fast it looks like a flat disk, not a boomerang. Try a slower spin, a clearer bent shape in each frame, or more frames.
- [ ] [whispering-woods] the hollow-tree archway into Thornroot Hollow looks like a plain log lying beside the path's end, not a doorway into the dungeon. Try a darker opening in the trunk, roots framing the path, or a door shadow.
- [ ] [pinebrook-village] the barrel on the left by the crops looks like half a barrel. Try swapping it for a whole barrel or a matching pair.
- [ ] [grandpa-house] the interior looks messy: furniture is crowded along the top wall, the armchair floats in the middle and the bed overlaps the log wall. Try a tidier layout with furniture against the walls and clear floor in the middle.
- [ ] [doors] the boys walk too far into a house or door before the room change starts. Try moving the door trigger to the doorway's edge so the change starts when they reach the door.
- [ ] [houses] the house buildings are too small for their doors, so a door is only as tall as the boys. Try larger buildings with doors tall enough to fit the characters.
- [ ] [crumbling floor] after Oliver dashes over a crumbling band and lands close to it, the spot behind him is on the band, so Tanner reappears overlapping him. Try `spotBehind` looking beside him too, or a little further ahead.
- [ ] [pinebrook-village] the fountain now stands on plain grass in the south field, away from the road. Try a small cobble square round it, or a path to it from the road.
- [ ] [pinebrook-village] the south-east field is empty since the paddock went. Try trees, flowers or a small garden there.
- [ ] [farm-fields] the hen pen and the crop garden in the village stop at the map edge. Try carrying the fence posts and the tilled rows up into the bottom of the farm fields (move the tree there) so they run on.
- [ ] [thornroot-bridge] the bramble wall on the west side is the same column of bramble knots as room 1. Try the woods' animated thorn bushes (three stacked, `thorn_bush` look) or a row of rocks and pots; mock-ups in `assets-source/maps/thornroot-bridge-barrier-options.png`.
- [ ] [thornroot-pond] the exit tunnel's doorway looks like a plain wooden door set in the hollow tree, not a way through: the dungeon kit's lit doorway shows in the archway's mouth, and the boys can walk into it. Try a dark tunnel mouth that fades to black (its gate is a portcullis inside the opening since 2026-12-27).
- [ ] [outdoor cliffs] the outdoor style uses look C (`assets-source/maps/woods-style-options.png`), the Odyssey earth kit's 2-tile boulder face. The beach sample screenshot (`SuperRetroOdyssey_ExteriorPack_week4/package/screenshots/screenshot (3).png`) has a lower, smoother 1-tile earth bank with rounded inside corners that may suit small rises better. It is one of the Dungeon pack's sample screens (`dungeon-pack-full_version/legacy/legacy_tiles/sample/samples.png`), but the tiles weren't found in `atlas_x16.png`; finish the search (other Dungeon pack sheets, godot_autotiles) and try it.
- [ ] [lantern] the lantern icon (`item-lantern`) is a flat yellow block when held up big for "You got the Lantern!". Make a new lantern with more shading and glass, and an unlit version for Pip before the fireflies are in.

## Done

(move ticked items here)

- [x] [morty-lookout] a red rock stood in the way between the book and the pink tent, at the foot of the stairs. Taken out.
- [x] [HUD] the placeholder hearts are hard to see over the red roofs, try real heart art with a dark outline or a backing plate. Now bigger, bright red hearts with a white rim on a navy plate.
- [x] [HUD] in Thornroot Hollow the "Coins" and "Keys" text sits over the pale earth slab caps and is hard to read, try a dark outline or a backing plate. Now coin and key icons with a number, in the same row as the hearts.
- [x] [pinebrook-village] the fence behind the hen coop ran into and behind the coop. The old pen is gone; the coop has its own pen by the farm road now.
