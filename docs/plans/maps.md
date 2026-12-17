# Plan: in-game map screens (proposed 2026-12-17)

Two map screens in the Pause menu: an **overworld map** (the whole 10x5-screen world) and a
**dungeon map** (the rooms of the dungeon the boys are in). Nothing here is built yet. The
world already exists as separate Tiled maps joined by edge doors; this plan only adds a
*picture of it* for the player. No `.tmj` file needs editing.

## Rules

- Data-driven: the overworld map reads `WORLD_AREAS` / `WORLD_CROSSINGS` (`src/data/world.ts`);
  the dungeon map reads each room's `dungeon` in MAPS and its door objects. Adding an area or
  a room should not need touching the map screen's code.
- Pure logic (what is revealed, where the marker is, room layout) lives in `systems/`, tested
  with Vitest. Drawing lives in `src/ui/`.
- Never spoil gates: an area the boys have not visited is not drawn, and a gate (A to D) only
  shows once they have seen it.
- Do not change the input map without asking (CLAUDE.md). The Map is reached from the Pause
  screen; an `M` shortcut is an open question below.
- Save format changes bump `version` and add a migration. Old saves must still load.

## Overworld map

- A "Map" tab on the Pause screen. The world is drawn as a schematic: one rectangle per area at
  its world position (1 screen = about 28x14 px, so the whole world is about 280x70 px and
  fits the 320x180 canvas with room for a title and legend).
- **Reveal:** an area is drawn once the leader has entered it (first time only). Visited areas
  are filled; the doors to areas not yet seen are drawn as a short stub so the player knows
  there is more. Dark areas (`mines-trail`, `foggy-pass`) are drawn in the dark colour.
- **You are here:** a blinking dot at the leader's position (area origin + tile position),
  in the boy's colour. Inside an interior (a house, the shrine, the lighthouse) the dot sits on
  the area the door is in.
- **Markers:** dungeon entrances (Thornroot Hollow, Gloomstone Mines, Cloud Tower), the
  lighthouse, the village, and the gates A to D (red lock = closed, open = flag set).
- **Look:** schematic first (matches `docs/plans/overworld-v2.png`). Later the Super Retro World
  overworld pack can be the backdrop, as the repo notes already plan. Colours from ART.md.
- Optional later: Gloomling and heart piece counts per area (needs collectibles built first).

## Dungeon maps

- When the leader is in a dungeon room, the Map tab shows that dungeon's map instead (a button
  flips to the overworld map).
- **Room layout is derived, not hand-drawn:** every dungeon room is 1 screen, and its doors
  say which side they are on (`north-door`, `east-door` and so on). Placing each room one cell
  from the room its door leads to gives the grid automatically. A test checks there are no
  overlaps and every door pair agrees. A manual `{ x, y, floor }` override in
  `src/data/dungeons.ts` is allowed for rooms the rule cannot place (boss rooms of 1.5 screens,
  one-way tunnels, multi-floor towers like Cloud Tower).
- **Reveal:** a room is drawn once visited. Doors show as gaps in the room's border; locked
  doors (small key, big door, chained) show a key icon and clear once opened.
- **You are here:** the current room blinks. The boss room has its own marker (a crown for
  King Croakwart; one icon per boss).
- **Dungeon Map item (phase 2):** a chest in each dungeon. With it, every room's outline is
  drawn from the start, dimmed until visited. **Compass (phase 3, optional):** also marks the
  boss room and unopened chests. Both are per-dungeon flags.
- Small key count and big key shown under the map (already tracked as `keys_<dungeon>` and
  `has_croak_key`).

## Save and state

- New `GameState.visitedMaps: string[]` (map keys). Added when a map loads; cutscene and test
  maps are skipped. Save **version 6**, migration 5 to 6: start with the saved current map, and
  mark maps implied by old flags (for example `prologue_done` implies the yard and village;
  `chest_opened` and `d1_cleared` imply Thornroot rooms). Unknown keys are dropped on load, as
  flags are today.
- Interiors need a parent: add `area` (the outdoor map the door is in) to MAPS for houses, the
  shrine, the lighthouse and dungeon entrances, so the marker has a place on the overworld map.
- Dungeon Map and Compass flags: `has_map_<dungeon>`, `has_compass_<dungeon>`, listed in `FLAGS`.

## Build order (one session each)

1. **Data and logic:** `visitedMaps` + save v6 + migration; `area` on interior maps; derived
   dungeon layout (`systems/dungeonLayout.ts`); pure reveal/marker logic
   (`systems/mapScreen.ts`); tests (layout has no overlaps for Thornroot Hollow, migration,
   save round trip, `tests/world.test.ts` still passes).
2. **Overworld map screen:** Pause "Map" tab, schematic drawing, fog, marker, gate icons.
   Preview picture to approve before polishing.
3. **Dungeon map screen:** rooms, doors, locks, current room, boss marker, key counts; flip
   button; touch-friendly.
4. **Dungeon Map and Compass items:** chest placement per dungeon (in Tiled, by the user), item
   icons, reveal rules, pickup lines.
5. **Polish:** pack-art backdrop, small animations, collectible counts, sound.

Step 1 prompt for Claude Code:

> Plan first. Read docs/plans/maps.md, docs/plans/overworld.md, src/data/world.ts,
> src/data/dungeons.ts, src/data/maps.ts and the save system. Then do build step 1 only: add
> `visitedMaps` to GameState and the save (version 6, with the 5 to 6 migration described),
> add `area` to the interior maps in MAPS, write `systems/dungeonLayout.ts` that places a
> dungeon's rooms on a grid from their door sides, and write `systems/mapScreen.ts` for the
> reveal and marker rules. No drawing and no map edits yet. Add tests, then run lint and
> tests, and update "Current status" in CLAUDE.md.

## Open questions

- Fog rule: visited areas only (proposed), or outlines of every area from the start?
- Dungeon Map and Compass items per dungeon, or just show visited rooms and skip the items?
- Add an `M` key (and a touch button) as a shortcut to the Map, or Pause tab only?
- Cloud Tower: one floor, or several? Several needs `floor` and a floor switch on the map.
- Should found collectibles (Gloomlings, heart pieces) appear on the map?
