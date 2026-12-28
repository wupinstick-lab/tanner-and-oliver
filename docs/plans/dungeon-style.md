# Dungeon style: the Dungeon pack's sample rooms (plan, 2026-12-12)

The user compared Thornroot Hollow with the Super Retro World sample screens and picked the
look of the Dungeon pack's own sample dungeon rooms, recoloured warm brown for Thornroot.
Mock-ups (local, `assets-source/maps/`): `thornroot-pack-style.png` (the sample beside our hub
room in pack colours, Stone and Wood), `thornroot-hub-brown.png` / `-big.png` (the picked look:
the sample's north wall, the chained door, small moss). The tiles were found by matching
every cell of `dungeon-pack-full_version/legacy/legacy_tiles/sample/samples.png` against
`legacy_tiles/atlas_x16.png`; ids below are atlas ids (48 tiles a row). Search notes:
`docs/asset-needs.md`.

## 1. ART.md: the new "Dungeon rooms" section

Replaces "Dungeon rooms: walls have thickness" (whose light, textured wall caps were the
problem). Draft:

> ## Dungeon rooms
>
> Every dungeon is built from one kit, the Dungeon pack's sample dungeon rooms
> (`dungeon-pack-full_version/legacy/legacy_tiles/atlas_x16.png`), snapped by `build.py` to
> that dungeon's ramps: Thornroot Hollow (D1) in Wood, with iron in Stone; the other
> dungeons pick theirs when they're built. A room is a box seen from 3/4 view: a bright floor
> sunk between darker walls, with near-black beyond. A one-screen room (20x11) keeps 3 rows
> for the north wall and 1 tile for each other side.
>
> - **Value order:** the floor is the brightest large area, the wall brick a step or two
>   darker, everything outside the room near-black. The only bright parts of a wall are thin
>   lines: coping, ledges, rims, pillar tops. Never a full tile of light, textured cap.
> - **Floor:** big slab tiles in three values (light, mid, dark), with cracked and split ones
>   now and then. Mostly mid; light round lights and in the middle of the room, dark now and
>   then along the walls. Never one flat colour over a whole room.
> - **North wall, top to bottom:** a dark walkway (the top of the wall, seen from above),
>   brick under a light coping strip, brick over a light ledge where it meets the floor.
>   Break it up every few tiles with an alcove, a grate, a wall torch or hanging vines.
>   Doorways: a door or gate in the two brick rows, and the passage beyond it in the walkway
>   row, between light rims.
> - **East and west walls:** a thin light raised rim along the floor's edge, dark beyond.
> - **South wall:** a light band over a strip of brick, in `Above` so the boys walk behind
>   it in a south doorway.
> - **Pits and ledges:** a lit edge on top and a short brick face down into the dark (the
>   kit's platform edge).
> - **Doors:** the kit's chained double door (32x32) in north walls; the chain's gem colour
>   says what opens it (decided per dungeon). The kit has no side or top views: east, west
>   and south versions are made from the kit's own pieces when a room needs one.
> - **Moss and plants:** small moss patches and single sprigs on the floor, grass at the
>   foot of the north wall (no big patches). Other plant life to suit the dungeon.
> - **Contact shadow:** a dark band on the floor along the foot of the north wall and the
>   west rim (light from the top-left).
> - **Light:** soft glows round fires, crystals and glowing things, and darker corners.

The "Making maps look 3D (outdoor areas)" section stays as it is.

## 2. Build steps (Thornroot Hollow, rooms 1 to 5)

Each step ends with `npm run lint` and `npm test`.

1. **ART.md and docs.** Put in the section above; CLAUDE.md's status and ROADMAP step 15
   get a line on the restyle (step 12c); `assets-todo.md` lists what is replaced.
2. **`build.py` reads the atlas.** A `cols` option on `piece()` (cell numbers 48 to a row for
   the atlas, 16 for the RPG Maker sheets), and a way to turn the platform edge's lava dark
   (220, for pits). Small and tested by running it.
3. **New pieces at the end of `tiles-thornroot`** (append-only, so rooms' old tile ids don't
   move until the rooms are redrawn), snapped to Wood (iron to Stone): floor slabs 1-7,
   49-55, 97-103; north wall 97, 306, 366, corridor rims 166/167; side rims 70 and 222;
   south band 214/215; alcove 309/357 and grate 310/358; pit edge 220; moss (Dungeon pack MZ
   tileset_0 168-169/184-185, 236, 239) and wall grass (atlas 440/441). `solid` and `above`
   marks as now. `tests/tilesets.test.ts` keeps checking the sheet.
4. **Redraw rooms 1 to 5** with `assets-source/maps/thornroot-srw.py` (the rooms haven't been
   edited in Tiled since it drew them, so re-running is safe): the new walls, floor values,
   pits, moss. Every object stays where it is; Collision is redrawn from the tiles' marks.
   `tests/maps.test.ts` must still pass. Check each room in the game (desktop and phone).
5. **Chained door.** Cut from the atlas (398/399 over 446/447, chain cross over it) by a
   script in `assets-source/objects/chain-door/`, as `sprites/chain-door-n.png`; a new
   `LOCK_LOOKS` entry `chain_door_n` (32x32) beside the old ones (nothing else in the lock
   code changes). First used by the boss door's room later; room 3's key door faces south
   (see the question below).
6. **Light in rooms that aren't dark (optional, its own change).** The mock-ups' soft glows
   and dark corners need code: today only dark rooms draw lights.

## 3. Decisions (user, 2026-12-12)

- Room 3's key door: the chained door's south version made now (`chain_door_s`, 32x16).
- The gates keep `gate.png` (bars) for now; restyling them is in `docs/polish.md`.
- The Hero's Shrine stays as it is for now. (Done 2026-12-27: look A, "white temple", with a
  little moss; `assets-source/maps/heros-shrine-kit.py`.)

Steps 1 to 5 done. Step 6: glows in lit rooms work since 2026-12-27 (`glow` objects, used by the
Hero's Shrine); dark corners, and glows in Thornroot's rooms, are still to do.
