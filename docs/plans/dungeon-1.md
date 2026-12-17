# Plan: ROADMAP step 15, Dungeon 1: Thornroot Hollow

Boomerang, King Croakwart, Glow Stone 1. **Status: finished**, played through on PC and on a phone. Done: build steps 1
(enemy refactor), 2 (drops), 3 (pulling), 4 (lifting), 5 (vines), 6 (timed switches and orbs), 7 (rolling logs), 8 (small keys and doors), 9 (the boomerang) and 10 (thorn snapper and
puffshroom), step 11 (the tiles, built early), 12 (the woods entrance and rooms 1 to 5),
13 (rooms 6 to 8), 14 (King Croakwart and room 9), 15 (the ending) and 16 (docs).

Sources: `docs/STORY.md` (Dungeon 1, enemy roster, gating rules), `docs/ART.md` (Thornroot
Hollow mood: earthy and overgrown, browns, moss green, orange-red mushrooms `#e06a3a`; bright,
not dark), `CLAUDE.md` (map sizes, current status) and the code as of `5028017` (PR #23).

---

## 1. Rooms

Nine maps: eight 20x11 dungeon rooms and a one-screen boss room. All have a fixed camera
(see §2.10). Map keys start with `thornroot-`.

```
                     [9 Croakwart's Pond]  boss
                              |  big door (Croak Key)
 [6 Lily Island]  —  [7 Snapper Hall]  —  [8 Bramble Bridge]
                              |  thorn gate (boomerang orb)    (small-key door 7→8)
 [3 Stump Room]   —  [2 Root Hub]      —  [5 Mushroom Grotto]
       |  (small-key door 3→4)  |
 [4 Log Run]         [1 Thorn Gate]
                              |
                     Whispering Woods (north edge, by the "Thornroot Hollow" sign)
```

Route: 1 → 2 → 5 (Key 1) → 2 → 3 → 4 (**Boomerang**) → 3 → 2 → 7 → 6 (Key 2) → 7 → 8
(**Croak Key**) → 7 → 9 (boss) → out.

| # | Map | What happens | Needs | Reward |
|---|-----|--------------|-------|--------|
| 1 | `thornroot-gate` | Entrance hall. Vine walls the sword cuts (teaches it), 2 slimes, a few pots. Banter trigger on entering. | Sword | — |
| 2 | `thornroot-hub` | Crossroads. West to 3 and east to 5 are open. North to 7 is a thorny gate; its glow-bulb orb sits on a ledge behind a pit (in plain sight, but only the boomerang reaches it). 2 puffshrooms. A sign hints "something that comes back". | Boomerang (for north) | Small coin chest |
| 5 | `thornroot-grotto` | Mushroom cave. Liftable rocks block the path (**Tanner lifts and throws**). Puffshrooms, and a clear gate shuts until they're beaten. Then a pit only **Oliver can dash** across, to a chest. | Tanner + Oliver | **Small Key 1** |
| 3 | `thornroot-stumps` | Two heavy stumps and two switches. One stump is pushed in from open floor; the other sits against the wall and must be **pulled** out first (**Tanner**). Both switches open a gate to the locked door south. | Tanner, Key 1 | — |
| 4 | `thornroot-logs` | Rolling logs cross two lanes again and again. A **timed switch** opens the gate to the big chest for a few seconds. **Combo:** Tanner pushes a stump out of the straight line from the switch to the gate, then Oliver steps on the switch and dashes past the logs before the gate shuts (walking is too slow; dashing dodges the logs). The gate stays open for good once the chest is opened. | Tanner + Oliver | **Boomerang** (big chest). Hint: `item` |
| 6 | `thornroot-island` | A pond room. Small Key 2 lies on an island nobody can reach; the **boomerang fetches it**. A second orb across the water opens a shortcut back to 7. A stump to push into the right spot to throw from. | Boomerang, Tanner | **Small Key 2** |
| 7 | `thornroot-snappers` | Thorn snappers (teach the boomerang: sword clinks off the shell, the boomerang flips them). A clear gate keeps the room shut until they're beaten. West to 6, east to 8 (small-key door), north to 9 (big door). | Boomerang | — |
| 8 | `thornroot-bridge` | Everything at once. A **timed orb** on the far side of a pit: the boomerang hits it, the bridge gate opens for a few seconds, and Oliver dashes across before it shuts. Tanner must first **pull** a stump that blocks the dash line. Vines and a puffshroom on the way. | All of it | **Croak Key** (big chest) |
| 9 | `thornroot-pond` | King Croakwart's lily-pad pond (§4.4). After the fight: Glow Stone 1 on a pedestal, a heart container, and a root tunnel opens back to the woods. | Croak Key | **Glow Stone 1**, +1 heart |

Every room uses at least one boy's ability. Rooms 4 and 8 need both boys working together,
as STORY.md asks. The boomerang is found in the middle of the dungeon (room 4) and is needed
for 2, 6, 7, 8 and the boss.

Gating check (STORY.md): the vine wall at the woods entrance needs the sword, and the shield
always comes with it (one pickup). Nothing in the dungeon needs the lantern or bombs. Every
puzzle can be solved with items the boys have by then.

---

## 2. Engine features

"Extends" means it builds on code that's already there. "New" means a new system.

### 2.1 Vine walls (new, small)
Tiled `vine` point or rectangle, tile-aligned. Solid. One sword hit cuts it with a leaf burst
(ART.md particles). Cut vines grow back when the room is entered again, unless the vine has a
`flag` (the woods entrance has one: `vine_whispering_woods_hollow`, so it stays cut for good).
Files: `entities/Vines.ts`, a hit check in `systems/combat.ts`, numbers in `src/data/vines.ts`.

### 2.2 Pulling (extends push)
Only Tanner. Hold Interact while facing a block, then hold the opposite direction, and it
slides one tile toward him (he steps back). This uses the same `PUSH_DELAY_MS` lean and the
same slide timing. It needs open floor behind Tanner as well as under the block. Pure logic
goes in `systems/blocks.ts` (`pulledTo`, `canPull`); `entities/PushPuzzle.ts` gets a `pull`
next to `push`. Block look `stump` goes in `BLOCK_LOOKS`. No new input: Interact plus a
direction. Touch works the same way: hold the Interact button and move the joystick.

### 2.3 Lifting and throwing (new)
Only Tanner. Tiled `liftable` point with `look` `rock` or `pot`. Interact while facing one:
he lifts it (`tanner-lift`) and carries it overhead (`tanner-carry`). Both sheets are already
in `public/assets/sprites/` but aren't registered in `src/data/sprites.ts` yet. Attack or
Interact throws it 3 tiles in his facing direction. It breaks where it lands, and hurts an
enemy it hits. While carrying he walks slower and can't swing, dash or swap. Pots can also
be smashed by either boy's sword. A pot may drop loot (§2.8). Rocks and pots come back when
the room is entered again. Files: `systems/lifting.ts` (pure: can lift, landing point,
what it hits), `entities/Liftables.ts`, `src/data/liftables.ts`.

### 2.4 Timed switches and orbs (extends switches and gates)
- A floor `switch` takes an optional `timer_ms`. Either boy stepping on it opens its gates for
  that long, then they shut again. While it runs, a row of pips above the switch ticks down.
  Blocks still work on normal switches.
- New `orb` point (a glow-bulb switch, 16x16). It's hit by the sword or the boomerang. It
  takes `flag` (on for good) or `flag` + `timer_ms` (on for a while).
- A gate takes an optional `stays_open_flag`: once that flag is set (e.g. the chest behind
  it), the gate stays open, so the boys never get shut in behind a timed gate.
Pure timing goes in `systems/switchTimers.ts`. The gate drawing in `entities/PushPuzzle.ts`
is reused.

### 2.5 Rolling logs (new, small)
Tiled `log` rectangle = a lane, with `direction` and `interval_ms`. A log rolls across the
lane again and again. Touching one costs half a heart with knockback (like a slime). Oliver's
dash already makes him unhurtable for its length, so he dashes through a gap between logs.
Speeds are tuned so walking can't beat them. Files: `entities/RollingLogs.ts`, pure timing
in `systems/logs.ts`, numbers in `src/data/logs.ts`.

### 2.6 Small keys and key doors (extends `lock` and chests)
- Small keys are a count per dungeon in `GameState.counters` (`keys_thornroot`). Counters are
  already saved, so the save format stays the same.
- Chest contents get a third kind, `small_key` (Tiled `small_key: true` on a `chest`). A
  `pickup` gets an optional `flag` so a lying-around key (room 6) is collected only once.
- `lock` gets `key: small` as an alternative to `item_id`. Interact with a key spends one and
  opens the door for good (`door_thornroot_<what>`). New `LOCK_LOOKS`: `key_door_n/s/e/w`
  (a wooden root door in each wall) and `big_door` (the boss door).
- The HUD shows a key icon and count after the coins, only in maps whose key starts with
  `thornroot-` (a `dungeon` field in `MAPS`).

### 2.7 Big key (Croak Key)
A normal item (`croak_key`, flag `has_croak_key`) in `ITEMS`, opening the big door through
the existing `lock` `item_id`. It's listed in the Pause items, which is fine for one dungeon.

### 2.8 Enemy drops (new, small)
STORY.md says every enemy "can drop a heart or coins"; that isn't built yet, and the boss
fight needs heart refills. A loot table goes in `src/data/loot.ts` (chance of a heart, a
coin, or nothing, per enemy and for pots). Pure roll in `systems/loot.ts` with an injected
random. Drops blink and vanish after a while. A small 8x8 heart and the coin (placeholder) are
the pictures.

### 2.9 Enemy kinds (extends enemies; one refactor)
`WorldScene` only knows `Slime` today (`new Slime(...)`, `hitSlime`). Adding the snapper,
puffshroom and boss needs a shared `Enemy` shape (feet, hurtbox, `takeHit(source)`,
`update`) and a `brain` field in `EnemyDef`. That means moving the slime code behind the same
interface. Its behaviour stays the same, and the slime tests still pass. **This changes a
working system, so I'm asking first** (open question Q1). New brains, each with Vitest tests:
`snapperBrain.ts`, `puffshroomBrain.ts`, `croakwartBrain.ts`.

### 2.10 Camera in dungeon rooms (no change)
Dungeon rooms are 20x11 = 320x176. The camera is already clamped to the room, so a
one-screen room shows without scrolling, as the shrine rooms do today. The 4 px left over at
the bottom of the 180 px canvas is the same as in every 20x11 map now. The boss room is one
screen too (Q4), so nothing changes.

### 2.11 Dungeon map
Not for Dungeon 1 (Q3). Eight rooms in a plus shape are easy to remember. Map and compass come
with Dungeon 2's twelve rooms, which needs a saved "rooms visited" list and a save version bump.

### 2.12 Defeat inside the dungeon (no change)
The boys revive at the current room's default spawn, as now. Each room's default spawn is the
door they normally enter by.

---

## 3. The boomerang

STORY.md: "hits far switches, stuns enemies, grabs items".

- **Input:** the Item action (L key, touch Item button), which does nothing yet. It works only
  with `has_boomerang`, only in `Playing`, and not while carrying something. Both boys can
  throw it. Only one boomerang flies at a time.
- **Flight:** it goes out in the held direction (8-way, like walking) or the facing direction,
  for up to `range` px. It comes back to whoever threw it (the leader may have swapped by
  then; it returns to the boy who threw it). It turns back early when it hits a wall, an enemy
  or an orb. It flies over pits and water. It spins (4 frames) with a faint gold glow.
- **Hits:**
  - Enemies are stunned for `stunMs` (frozen, blinking) and take no damage. A thorn snapper
    is flipped onto its back instead. King Croakwart is stunned only when his throat sac is
    puffed (§4.4).
  - Orbs: switches on.
  - Pickups and drops (coins, hearts, small keys): carried back to the thrower and collected
    when it returns.
- **Throw:** `tanner-throw-armed` / `oliver-throw-armed` (3 frames, already made).
- **Data** in `src/data/boomerang.ts`: `range` (~96 px = 6 tiles), `speed` (~200 px/s),
  `returnSpeed`, `stunMs` (~1500), `catchRadius`, hitbox size. Pure flight logic (out, turn,
  return, catch) in `systems/boomerang.ts`, so it can be tested without Phaser.
  `entities/Boomerang.ts` draws it.
- **Item slot:** the boomerang is the only usable item until bombs (Dungeon 2). For now the
  Item button uses it directly, and the HUD shows its icon in a small item box. Choosing
  between items comes with bombs.
- **Hint:** `item` (L / touch Item icon) shows after the boomerang is opened.

---

## 4. Enemies and boss

### 4.1 Slime (made, in the game)
Rooms 1 and 8.

### 4.2 Thorn snapper (in the game)
It plods toward the nearby leader and snaps (a short lunge, `snap` anim) when close. A sword
hit while it's upright makes it hide in its shell (`hide`): the hit clinks off, and the boy is
pushed back a little. The boomerang flips it (`flipped`) for ~3 s. Any hit then does damage,
and it flips back (`flip-back`) if it isn't beaten in time. 2 HP, so one Tanner hit or two
Oliver hits. Rooms 7 and 8. Sheets packed by `assets-source/sheets.py`.

### 4.3 Puffshroom (in the game)
It waddles slowly and never chases fast. When hit, it puffs a spore cloud (~24 px across,
~2.5 s). A boy inside walks at half speed. Oliver's dash gets out of it. 2 HP. Rooms 2, 5
and 8.

### 4.4 King Croakwart (boss, art done)
A big, grumpy toad wearing a crown that's too small. He sits in a lily-pad pond (room 9: one
screen, water at the edges as collision, a few lily pads as safe floor). His hit points are
in `src/data/bosses.ts`. A sketch: 12 HP, so 6 Tanner hits or 12 Oliver hits.

1. **Hop (12 to 9 HP).** He hops at the leader three times. His shadow shows where he'll land
   (a 0.6 s warning). Landing sends out a small ring shockwave (half a heart). Dashing or
   stepping away avoids it. Then he sits and **puffs his throat sac** for ~2 s: a boomerang
   hit then stuns him (dizzy, with stars) for ~3 s, and the sword hurts him. Sword hits on him
   any other time just bounce off his belly.
2. **Tongue (8 to 5 HP).** He hops onto the big centre pad and shoots his tongue in a straight
   line at the leader (it flashes first). Between tongues, he croaks out 2 slimes (at most 3
   on the floor). The throat puff comes after every second tongue.
3. **Grumpy (4 to 0 HP).** He's faster: hop, tongue, hop. The throat puff is shorter (~1.5 s).

**Defeat:** no poof. He gets dizzy, sits down hard and coughs up Glow Stone 1 (a callback to
the chicken): "Fine! Take your shiny rock. It kept me up all night anyway." Then he flops
into the pond, sulking. This is a short cutscene, done with the existing `CutsceneRunner` and
`say` steps on the room itself, or in WorldScene's `Cutscene` mode like the chicken. The
Glow Stone lands on a `pedestal`, the heart container appears, and the exit tunnel opens
(a `gate` with flag `d1_cleared`).

The boss's pure state machine (phase, timers, what each hit does) goes in
`systems/croakwartBrain.ts`, fully tested. `entities/KingCroakwart.ts` draws him. A boss
health bar is Q5.

---

## 5. Getting there

Whispering Woods (40x22) has a "Thornroot Hollow" sign at the top right (464, 48), but no
door there yet. I'll make targeted edits in the map (or ask you to make them in Tiled, Q6):
- A path gap in the north tree line by the sign, with a `door` `hollow-door` strip to
  `thornroot-gate` / `entrance`, and a `spawn` `hollow-door` facing down (names from
  `docs/plans/overworld.md`).
- A `vine` across the gap with flag `vine_whispering_woods_hollow`. Without the sword it's
  solid, and Interact says `sign_hollow`-style lines ("Thorns! We need something sharp.").
- A `trigger` `trigger_whispering_woods_hollow` (`needs_flag` `has_sword`) with a short banter.

After the boss, the exit tunnel in room 9 leads to the woods `hollow-door` spawn. Grandpa's lines
get a `d1_cleared` variant in `DIALOGUE_VARIANTS` that points the boys to Pip and Lighthouse
Hill (Quest 2).

---

## 6. Flags, dialogue, save, tests

### Flags (added to `FLAGS`)
- Items and story: `has_croak_key`, `heart_container_d1` (exist already: `has_boomerang`,
  `d1_cleared`, `glowstone_1`).
- Vines: `vine_whispering_woods_hollow`.
- Chests: `chest_thornroot_hub_coins`, `chest_thornroot_grotto_key`,
  `chest_thornroot_logs_boomerang`, `chest_thornroot_bridge_croak_key`.
- Pickups: `pickup_thornroot_island_key`.
- Key and big doors: `door_thornroot_stumps`, `door_thornroot_bridge`, `door_thornroot_boss`.
- Puzzles: `puzzle_thornroot_stumps`, `puzzle_thornroot_island_shortcut`.
- Orbs: `orb_thornroot_hub`.
- Clear gates: `gate_thornroot_grotto`, `gate_thornroot_snappers`.
- Triggers: `trigger_whispering_woods_hollow`, `trigger_thornroot_gate`,
  `trigger_thornroot_snappers`, `trigger_thornroot_pond`.

### Items
`boomerang` (exists, needs an `icon`), `croak_key`, `glow_stone_1` (icon from
`assets-source/objects/glow-stones/glow-stone.png`). The heart container isn't an item: a new
pickup kind raises `maxHp` by 2 and fills the hearts.

### Dialogue (`src/data/dialogue/dungeon1.ts`)
Short lines, Tanner/Oliver banter, a joke at the end of each scene (STORY.md voice). Entry
banter; vine wall without a sword; the hub sign; the boomerang get ("It comes back! Like
Tanner to the snack table."); the first snapper clink; the locked door with no key; the big
door without the Croak Key; Croakwart's intro (interrupted by his own croaking) and defeat;
Glow Stone get; the woods exit. Grandpa's `d1_cleared` variant.

### Save
No version bump is needed: new flags and items are just new names, keys use the existing
`counters`, and the heart container uses the existing `maxHp`. If you pick the dungeon map
(Q3), that adds a saved list, so version 5 with a migration that starts it empty.

### Tests (Vitest)
- `boomerang.test.ts`: out, turn at range, turn at a wall, return to the thrower after a swap,
  catch, carried pickup.
- `blocks.test.ts`: pulling (`pulledTo`, `canPull` with a wall or a block behind him).
- `lifting.test.ts`: who can lift, landing point at walls, hits.
- `switchTimers.test.ts`: timed switch on and off, `stays_open_flag`.
- `logs.test.ts`: log positions over time, lanes.
- `keys.test.ts`: spend a key, no key, door flag, chest `small_key`, pickup flag.
- `snapperBrain.test.ts`, `puffshroomBrain.test.ts`, `croakwartBrain.test.ts` (phases, stun
  only while puffed, sword bounce, defeat).
- `loot.test.ts`: rolls with a fixed random.
- `rooms.test.ts`: parsing `vine`, `liftable`, `orb`, `log`, timed `switch`, `lock` `key`.
- `maps.test.ts` already checks every map (whole screens, layers, door targets, a way back).
  It gets one new check: every key door in a dungeon has a key that can be reached before it
  (a key count per dungeon).

---

## 7. Art

Checked on 2026-12-08 against every Super Retro World pack (`docs/asset-catalog.md`, the pack
pages in `docs/catalog/` and the sheets themselves), what `tiles-outdoors` already holds, and
the woods map. Pieces are written **pack / sheet / cell** as on the contact sheets. Every pack
piece is snapped to the ART.md ramps by `assets-source/tilesets/srw/build.py`, the same way as
every map since the asset switch (append-only, never whole sheets in the repo). Pure black in
the packs becomes the outline `#2a1e2e` or the darkest ramp colour.

### Tiles: a new snapped sheet, `tiles-thornroot`
Thornroot Hollow is a burrow under the roots of the woods: bark and earth walls, packed dirt
floors, moss, roots everywhere, bright (ART.md: earthy, overgrown, not dark). No one pack is a
whole dungeon of this kind, but three of them together cover it. As for the shrine and the
treehouse, three mock-ups of room 2 were made (`assets-source/maps/thornroot-srw-options.png`,
drawn by `thornroot-srw-options.py`). **Picked on 2026-12-08: A, bark hollow.** B and C are
kept below for the record.

- **A. Bark hollow (chosen).** Walls of tree bark from the Gigantic Tree pack, lightened by
  snapping to the Wood, Foliage, Grass and Path ramps (it's the darkest pack: 13% pure black).
  As in the mock-up:
  - Room rim: gigantic-tree / tileset_0 27-29, 43, 45, 59-61 (a leafy dark ring, the roof of
    the hollow seen from inside), round the whole room.
  - North wall face, two tiles tall: tileset_0 81 (plain bark) over 137 (bark foot in grass).
    Other wall pieces for variety: 64-66, 80-82, 96-98 (bark face 3x3), 72-74, 88-90, 104-106,
    120-122 (tall wall with a dark top). Not 136, 138-143: they have dark slots and lit windows.
  - North doorway: tileset_0 84 over 100 (the middle of the dark hollow), two tiles wide.
  - Floor: dungeon / tileset_2 233 (plain earth) as the fill, its 3x3 ring of stones
    (184-186, 200-202, 216-218) as a room's centrepiece, pebbles from dungeon / tileset_0
    19-22. The pack's other earth tiles (232, 234) are lighter and darker fills, not variants:
    mixed in, they make a checkerboard.
  - Pit: nature-dungeon / autotile_A2 1, snapped to the Wood ramp only (with Path or Stone its
    sand rim comes out cream or white).
  - Moss: nature-dungeon / tileset_B 24-127 (grass-edge overlays) and dungeon / tileset_0
    168-239 (dark grass patches), still to try in the real sheet.
- **B. Earth burrow.** nature-dungeon / tileset_B 20-86 (orange-brown boulder wall, a 9-slice
  with corners) for walls, the same earth floor, Gigantic Tree roots over it. Warmer and
  rockier, less "inside a tree".
- **C. Mossy ruin.** nature-dungeon / tileset_B 16-82 (grey boulder wall) round dungeon /
  tileset_0 72-79 and 90-91 (stone slabs and cobble with grass growing in). Closest to the
  shrine, so the least new.

Shared by all three looks:

| Need | Pieces |
|------|--------|
| Pits (replace the code-drawn gaps) | nature-dungeon / autotile_A2 1 (black pit with a sand rim, a full autotile: becomes a `Pit` corner terrain); gigantic-tree / tileset_1 102 (round hole) for one-tile holes. The black inside snapped to the darkest Wood colour |
| Doorways (N/S/E/W openings in the walls) | gigantic-tree / tileset_0 83-85, 99-101 (bark wall with a dark hollow) and 94-95, 110-111 (dark hollow openings); tileset_2 90, 92 (dark arch in the trunk) |
| Raised platforms and the bridge in room 8 | gigantic-tree / tileset_1 16-21, 32-37, 48-53, 64-66, 80-82 (bark-wood floor with ragged edges) and 67-69, 83-85, 96-101, 112-117, 128-133 (plank platform with edges); dungeon / tileset_3 83-87, 99-103, 118-119 (wooden bridge, both ways) |
| Water (rooms 6 and 9) | `tiles-outdoors` Grass / Water terrain (already animated, water `solid`) and its lily pads (already in) |
| Roots and vines (decor) | gigantic-tree / tileset_2 16-20 (hanging green vines), 32-36 (hanging roots), 27-28, 43-44, 59-60 (a root growing from the floor, 1x3); tileset_0 112-115, 129-130 (roots and twigs) and 173-250 (big roots, fallen branches, root tangles) |
| Mushrooms (decor) | already in `tiles-outdoors` (mushrooms and glowing mushrooms, from the Dungeon pack); add dungeon / tileset_0 114-116, 130-132 (mushroom trees incl. glowing orange, blue, pink) and tileset_1 184-188, 200-204 |
| Other decor already in `tiles-outdoors` | stump, log pile, log stack, hollow log, fallen log, roots and twigs, mossy boulders, ferns, bushes |
| Light (the "gentle glow" of ART.md) | ranch / sprites-extra 163-170 (light-ray overlays, gold): a few shafts of light through the roof in rooms 2, 6 and 9, drawn over everything at low alpha |

The pond in room 9 is the `tiles-outdoors` water with a ring of lily pads. Its big centre pad
(King Croakwart's seat, 3x3) has no match: hand-painted in the lily pad's own colours.

### The woods entrance
The north trail of Whispering Woods ends under the border tree `HOLLOW_GAP` (columns 30 to 32,
by the "Thornroot Hollow" sign at tile 29, 3). That tree comes out and **nature-dungeon /
tileset_C 20-23, 36-39, 52-55, 68-71, 84-87** (the giant hollow tree archway with moss and
leaves, 4x5) goes in its place, its dark mouth over the trail's end: the `hollow-door` strip
sits in the mouth and the vine wall across it. The plain archway (tileset_C 16-18 ... 80-83) is
the exit tunnel in room 9. Both are snapped to the Wood and Foliage ramps in `tiles-outdoors`
(append-only).

### Objects and sprites
| Thing | Size | Source |
|-------|------|--------|
| Stump block (`stump`, step 3) | 16x16 | **pack:** nature-dungeon / tileset_C 241 (cut stump), the same stump as in `tiles-outdoors`, exported as `stump.png` (snapped, Wood ramp). Nothing to paint |
| Tanner pull, 4 frames x 4 directions | 32x32 | PixelLab, edit of `tanner-push-armed` (no pack has our boys) |
| Vine wall + cut leaves | 16x16 | **pack base:** nature-dungeon / tileset_C 176-177 (green bush) with gigantic-tree / tileset_2 16-20 vines over it, recoloured with thorn browns and a few hand-painted thorns. Leaf burst in code (Foliage colours) |
| Liftable rock | 16x16 | **pack:** dungeon / tileset_1 251-254 (small single boulders, no baked ground), Stone ramp |
| Pot + broken pot | 16x16 | **pack:** dungeon / tileset_1 64-69 (clay and grey pots, each with a broken one); gigantic-tree / tileset_2 52 as a second clay pot. Shards in code from the broken pot's colours |
| Rolling log, 4-frame roll | 32x16 and 16x32 | **pack base:** nature-dungeon / tileset_C 251-252 (fallen log, 2 wide). The roll frames (bark lines moving) and the end-on vertical log are hand-painted from it: the packs have no rolling log |
| Glow-bulb orb (off/on) | 16x32 | **pack:** nature-dungeon / tileset_D 232, 248 (red orb on a stone pedestal). On: Mushroom ramp + Gold glow; off: the orb in dull Stone colours |
| Timed switch | 16x16 | **pack:** nature-dungeon / mz-characters 32 (pressure plates, up and down), the orange triangle plate, so a timed switch looks different from our `switch-up/down` |
| Timer pips | 3x3 | Code |
| Small-key doors | 16x16 per tile | **pack:** nature-dungeon / mz-characters 25 (keyhole lock door, 4-frame opening); its stone frame recoloured to Wood so it sits in a bark wall. The pack draws them for a north wall only: the east, west and south doors are hand-made from it |
| Big door (Croak Key) | 48x32 | **pack base:** nature-dungeon / mz-characters 25 (orange emblem lock); the emblem becomes a crowned toad. Too big for the pack piece: PixelLab Pixen edit or hand-painted |
| Small key, Croak Key icons | 16x16 | No key in any pack: PixelLab Pixen, Gold ramp, like the Shrine Key |
| Heart container | 16x16 | **pack:** exterior / mz-characters 10 (heart icons: full, half, empty, container); its white rim swapped for the outline |
| Heart drop | 8x8 | Hand-painted from the same heart (no 8x8 heart in the packs, and no downscaling) |
| Coin (drops and chests) | 16x16, 8 frames | **pack:** gigantic-tree / mz-characters 1 (spinning gold coin), Gold ramp. Replaces the placeholder coin everywhere |
| Boomerang icon + 4-frame spin | 16x16 | No match: hand-painted, Wood ramp + Gold trim |
| Puffshroom | 32x32 frames | **made** (`assets-source/puffshroom/`: idle, walk, hurt, puff, spore cloud) |
| Thorn snapper | 32x32 frames | **made** (`assets-source/thorn-snapper/`) |
| King Croakwart | 64x64 frames | **made** (`assets-source/king-croakwart/`: idle 4, crouch 4, throat puff 8, tongue 6, dizzy 4, hurt 4, defeated/cough 8; tongue pieces in `tongue/`). The hop is done in code (raised sprite + ground shadow); landing plays crouch backwards |
| Shockwave ring | effect | No match in the packs: code (an expanding ring in the Water ramp) or the PVFX pack recoloured. Dizzy stars are in Croakwart's frames |
| Chests | — | keep ours (made, ART.md colours) |

### Packs checked and not used for Dungeon 1
- **Exterior:** only the heart container. Its trees, rocks and fences are already in `tiles-outdoors`.
- **Ranch:** only the light rays. `rock_01` rocks and stumps repeat the Nature Dungeon ones in
  colours further from ART.md; the coin (sprites-extra 126) is the second choice for the coin.
- **Odyssey Exterior:** mushrooms, stump and pots (B 102-119, D 24-31) repeat the above in the
  older, more saturated style.
- **Fire Dungeon:** glowing mushrooms (tileset_C 219-253) and pots repeat the Dungeon pack's; the
  rest is lava.
- **Water Dungeon:** lily pads, pond edges and stone bridges would fit rooms 6 and 9, but the
  whole pack is kept for book two (asset-catalog.md).
- **ARPG:** mushroom creatures (mz-characters 17) only as a reference; our puffshroom is made.
- **Interior, Market:** pots and crates only (duplicates of the above). **Hero:** the training
  dummy, not needed. **Overworld:** world-map scale, kept for the world map screen.
  **Character, Winter, Desert, Water animation:** nothing for this dungeon.

### ART.md points
- The Mushroom ramp and King Croakwart's colours are in ART.md now.
- `tanner-lift` and `tanner-carry` are unarmed-style sheets. Before using them, I'll check
  that they match the armed sprites (the boys have the sword in the dungeon).
- Gigantic Tree pieces are much darker than ART.md wants for a bright dungeon: `build.py`
  limits them to the Wood and Foliage ramps, which lifts them.

---

## 8. Build order

Each step is small and ends with `npm run lint`, `npm test` and a browser check (`npm run dev`,
walk through the test case). A step that changes a map uses targeted Tiled edits. Art for a
step is made at the start of that step, after you've seen the drafts.

1. **Enemy refactor** (Q1): the `Enemy` interface and `brain`; slime moved onto it; no visible
   change.
2. **Drops:** loot table, heart and coin drops from slimes.
3. **Pulling:** `stump` look and pull, in a small test map (`test-pull.tmj`, not reachable
   from the game). **Done 2026-12-09:** `tanner-pull-armed` (PixelLab, armed character, west
   mirrored; `assets-source/tanner/pull-armed/clean.py`), `stump.png` cut from
   `tiles-outdoors`. Pulling one tile at a time, and holding on keeps pulling. No unarmed
   pull sheet (without the sword he uses his push frames); the pull hint comes with room 3.
4. **Lifting and throwing:** rocks and pots, register the lift and carry sheets; pot loot.
   **Done 2026-12-09:** pot, broken pot and rock appended to `tiles-thornroot` and cut out as
   sprites; Tanner uses his unarmed `tanner-lift` / `tanner-carry` sheets (he puts the sword
   and shield away to lift; approved). Test map `test-lift.tmj`. Getting hurt while lifting or
   carrying makes him drop it; it breaks at his feet.
5. **Vines:** cut with the sword; regrow unless they have a flag.
   **Done 2026-12-09:** `vine` point (the tile it sits at the base of) or tile-aligned
   rectangle (one vine per tile); a blade cuts every tile it touches, with a leaf burst; a
   flagged vine's flag is set (and saved) once all its tiles are cut. The hit check lives in
   `systems/vines.ts` rather than `combat.ts`. Thrown pots and rocks stop at vines. Art: look B,
   "bramble knot" (roots tangled with vines, thorns), picked from three mock-ups built from
   `tiles-thornroot` pieces (`assets-source/objects/vine/mockups.py`, `vine-options.png`)
   and tidied by `finish.py`. Test map `test-vine.tmj`.
6. **Timed switches, orbs and `stays_open_flag`.**
   **Done 2026-12-09:** a timed switch is pressed by either boy's feet (not by blocks); its
   timer stays full while he stands on it and counts down once he steps off. A timed gate
   only shuts once nobody stands in it. Orbs are hit by the sword for now (the boomerang
   comes in step 9). The timed flags are never set, but still have to be in FLAGS. Art: the
   pack's orb on its pedestal (off = the orb recoloured to dull Stone) and orange pressure
   plate, appended to `tiles-thornroot` and cut out by `assets-source/objects/orb/cut.py`.
   Test map `test-timed.tmj`.
7. **Rolling logs.**
   **Done 2026-12-09:** a `log` lane is 32 px across (`direction`, `interval_ms`, optional
   `offset_ms`); logs slide out from under its start edge and away under its end (cropped
   to the lane). Not solid; touching the trunk costs half a heart with knockback, a dash
   passes. 120 px/s every 500 ms: walking across a lane always gets hit, a dash never does
   (checked in the browser). Art painted by `assets-source/objects/log/paint.py` (the pack's
   fallen log is broken and mossy): `log-roll` atlas, 4 frames per direction. Test map
   `test-logs.tmj`.
8. **Small keys, key doors, big door, HUD key count**, chest `small_key`, pickup `flag`.
   **Done 2026-12-09:** keys are `keys_<dungeon>` counters; a map belongs to a dungeon by
   its `dungeon` in MAPS (`src/data/dungeons.ts`), and a room with keys or key doors outside
   one is refused. `lock` takes `key: small` (default line `key_door_locked`); looks
   `key_door_n/s/e/w` and `big_door` are wall doors, gone once open. The Croak Key is an
   item (`has_croak_key`); the big door is an item lock (`big_door_locked`). The HUD shows
   the key icon and count after the coins in dungeon rooms (`src/data/hud.ts`). `maps.test.ts` checks each dungeon has
   as many keys as key doors. Art: look C "root-bound planks" (`assets-source/objects/
   key-door/`), key icons hand-painted. Test map `test-keys.tmj` (bark hollow tiles).
9. **Boomerang:** flight, stun, orbs, fetching, Item input, HUD item box, `item` hint. Art:
   icon and spin.
   **Done 2026-12-09:** Item (L / touch Item) throws it with `has_boomerang`, not while busy
   or carrying, one at a time; 96 px out at 200 px/s, back at 220 px/s to whoever threw it
   (even after a swap). Walls, blocks, gates and vines turn it back; it flies over pits and
   Tiled `flyover` rectangles (water). Enemies are stunned for `STUN_MS` (Enemy `stun`;
   slimes freeze, blink and can't hurt), orbs switch on, and drops and pickups (keys) ride
   back and are collected on the catch. A point-blank throw at a wall or an enemy turns
   straight back. Throw sheets `<boy>-throw-armed`; the `item` hint shows after the boomerang
   is held up (an item's `hint` in ITEMS); the HUD shows it in a small box under the name.
   Pure flight in `systems/boomerang.ts`, drawing in `entities/Boomerang.ts`, numbers in
   `src/data/boomerang.ts`. The thorn snapper flip and Croakwart's puffed-sac rule come with
   them. Test map `test-boomerang.tmj`.
10. **Thorn snapper and puffshroom** (puffshroom art first).
   **Done 2026-12-09:** both in `ENEMIES` with their own brains (`snapper`, `waddler`);
   `takeHit` returns `hurt`/`defeated`/`blocked`. Snapper: plods after the leader and snaps
   up close; blows clink off (it hides, the boy is pushed back) until the boomerang flips it
   for 3 s; on its back blows hurt, then it gets up. Puffshroom: waddles; a hit makes it
   flinch, then puff a spore cloud (2.5 s, about 24 px across) where boys walk at half
   speed; a dash isn't slowed. The snapper's hurt frames aren't used. Test map
   `test-enemies.tmj`.
11. **Dungeon tiles:** `tiles-thornroot` by `build.py` in look A, bark hollow (picked from the
    §7 mock-ups), plus the hollow-tree archway in `tiles-outdoors`.
    **Done 2026-12-08** (built ahead of steps 3 to 10): `tiles-thornroot` (pit terrain, roof
    ring, bark walls and doorways, earth, ring of stones, moss, vines, roots, bridge, platform)
    and both hollow-tree archways appended to `tiles-outdoors`.
12. **Rooms 1 to 4** in Tiled, plus the woods entrance (vine, door, trigger) and dialogue.
    **Done 2026-12-09, with room 5** (room 3's key door needs its key): drafted by
    `assets-source/maps/thornroot-srw.py` (tiles-thornroot plus tiles-outdoors decor; pits
    from the Pit terrain, their `gap` objects not drawn). The woods: the border tree over
    the trail's end is now the mossy hollow-tree archway (crown in Above, legs solid), with
    the `hollow-door` door, the flagged vine in its mouth, the spawn and a `has_sword`
    trigger; its embedded `tiles-outdoors` was refreshed (it predated the archways). Room 2's
    north doorway is shut by the orb's gate and leads nowhere until room 7. Flags follow
    FLAGS' naming (`<kind>_<map>_<what>`), so they differ from §6: `puzzle_thornroot_hub_orb`,
    `puzzle_thornroot_stumps_gate`, `puzzle_thornroot_logs_gate`,
    `door_thornroot_stumps_south`, `gate_thornroot_grotto_puffshrooms`,
    `trigger_thornroot_gate_arrive`, `trigger_thornroot_hub_arrive` (a banter trigger hints
    at the boomerang instead of a sign: the hollow has no sign tile). Not yet: the boomerang
    get line (chests have no dialogue).
12b. **Walls with thickness** (ART.md "Dungeon rooms"; added 2026-12-09): rooms 1 to 5 have a
    north wall face but only a flat leafy ring on the other sides. Search the packs for wall
    caps with a lip (`docs/asset-needs.md`; candidates: nature-dungeon / tileset_B boulder wall
    9-slice, gigantic-tree / tileset_0 72-122 tall wall with a dark top, the Hero's Shrine
    rim), make three mock-ups of room 2, append the picked pieces to `tiles-thornroot`
    (ids don't move) and redraw rooms 1 to 5 with `thornroot-srw.py`, keeping Objects and
    Collision. Same wall space as now, so no puzzle moves. Before step 13, so rooms 6 to 9
    are built the new way. Target look: the Dungeon pack's own sample screens,
    `dungeon-pack-full_version/legacy/legacy_tiles/sample/samples.png` (bottom row: a raised
    floor slab with a light cap and a dark face under its lip, over a darker ground, and a
    tall north wall band); copy how the depth is built, not the grey stone. Its slab caps,
    lips and faces are only in the legacy atlas, not the MZ sheets: see
    [catalog/extras.md](../catalog/extras.md) (dungeon / legacy-atlas), which also lists
    earth-cave screenshots (shots 23, 24, 26, 32) closer to Thornroot's mood.
    **Done 2026-12-10:** look B, "earth slab" (picked over a bark slab and a rimmed leafy
    ring, `assets-source/maps/thornroot-walls-options.png`; search in `docs/asset-needs.md`):
    the Nature Dungeon's raised slab with a light bevel (autotile_A2 block 3) in Path,
    appended to `tiles-thornroot` as all 47 blob tiles (`a2_blob` in `build.py`: each
    quarter tile picked from the cell's neighbours, so corners and doorway ends join), plus
    earth tiles with a contact shadow (foot, west side, corner). `thornroot-srw.py` caps
    the room's edge one tile thick (the south caps in Above), keeps the bark face under the
    north cap and shades the floor along the north wall's foot and the west lip. Objects
    and Collision are unchanged, so no puzzle moved.
12c. **Restyle in the Dungeon pack's sample-room kit** (added 2026-12-12; plan and tile ids in
    [dungeon-style.md](dungeon-style.md)): the earth slab caps read as a loud picture frame.
    New ART.md "Dungeon rooms": bright slab floor, dark brick north wall under a walkway,
    thin rims, near-black beyond, in Wood. Pieces appended to `tiles-thornroot`, rooms 1 to 5
    redrawn by `thornroot-srw.py` (Objects kept), and the kit's chained door as new lock
    looks (`chain_door_n`, and `chain_door_s` for room 3's south key door). Before step 13,
    so rooms 6 to 9 are built the new way.
13. **Rooms 6 to 8** and their dialogue.
    **Room 7 done 2026-12-13:** `thornroot-snappers`, look A "open hall" (picked from
    `assets-source/maps/thornroot-snappers-options.png`), drafted by
    `assets-source/maps/thornroot-snappers-srw.py`: three thorn snappers, a kit statue either
    side of the big door (`chain_door_big`: the chained door three panels wide under the kit's
    gold chain cross), pots in the corners, clear gates (`gate_thornroot_snappers_clear`) in
    the south and west doorways, arrival lines `thornroot_snappers`. The hub's north door was
    added by `thornroot-hub-north-door.py`. Its north door strip to room 9 is added by
    `thornroot-snappers-north-door.py`.
    **Room 6 done 2026-12-13:** `thornroot-island`, look A "bushes" (picked from
    `assets-source/maps/thornroot-island-options.png`), drafted by
    `assets-source/maps/thornroot-island-srw.py`: a pond against the north wall (tiles-outdoors
    water, a `flyover`), Small Key 2 on a grass island, a ring of bushes turning the boomerang
    back from every shore but a wooden jetty, and a stump on the jetty's tip that Tanner pulls
    off (twice) before anyone can throw. Two slimes. The orb shortcut is left out: the room has
    one door and no long way round. Room 7's west door and east key door (`chain_door_e`,
    Small Key 2) were added by `thornroot-snappers-doors.py`. `maps.test.ts` checks that only
    the jetty can fetch the key, and only once the stump is pulled off.
    **Room 8 done 2026-12-13:** `thornroot-bridge`, look A "plank bridge" (picked from
    `assets-source/maps/thornroot-bridge-options.png`), drafted by
    `assets-source/maps/thornroot-bridge-srw.py`: a bramble wall (kept; other barriers noted in
    polish.md), a slime and a puffshroom, then a pit with a broken plank bridge (three tiles
    apart, one dash). Tanner pushes the stump off the near stub into the pit; from its tip the boomerang
    hits a timed orb (3.5 s, `ORB_TIMER_MS`) on a post in the pit, opening the gate on the far
    stub for Oliver's dash. The big chest holds the Croak Key and keeps the gate open. The pit
    reaches one tile further west above the bridge so the post is out of dash range. Room 7's
    east door strip by `thornroot-snappers-east-door.py`. `maps.test.ts` checks the push-off, that
    only the tip's dash lands, and that only the boomerang reaches the orb.
14. **King Croakwart:** art drafts → approval → brain with tests → room 9. Art approved
    2026-12-09 (`assets-source/king-croakwart/`, the `snapped_N` frames).
    **Done 2026-12-13:** the brain (`systems/croakwartBrain.ts`, numbers in
    `src/data/bosses.ts`, `tests/croakwartBrain.test.ts`); `entities/KingCroakwart.ts` draws
    him (sheets packed by `assets-source/king-croakwart/pack.py`), with an optional
    `Enemy.reach` for the tongue and landing ring and a `boss_croaked` event for his slimes;
    `test-boss.tmj` to fight him alone. Room 9, `thornroot-pond`, look A "shore" (picked
    from `assets-source/maps/thornroot-pond-options.png`), drafted by
    `assets-source/maps/thornroot-pond-srw.py`: grass floor, the pond along the north wall and
    down the sides, his `big lily pad` (hand-painted, `assets-source/objects/lily-pad/`) in an
    inlet, the exit tunnel (hollow-tree archway) shut by a clear gate with flag `d1_cleared`.
    Its door to the woods, the defeat scene, the Glow Stone and the heart container are
    step 15.
15. **Ending of the dungeon:** defeat cutscene, Glow Stone, heart container, exit tunnel,
    `d1_cleared`, Grandpa's new lines. Full playthrough from the woods, on PC and on a phone.
    **Done 2026-12-13** (the full playthrough on PC and phone is done too): beaten, he reels, sits down hard
    and coughs Glow Stone 1 onto the grass (it lies there as a pickup, not on a pedestal:
    no pedestal art needed), says his lines (`croakwart_defeated`, his own portrait), flops
    into the pond and sinks; then the clear gates open (`d1_cleared`) and the heart container
    appears. Both rewards are `pickup`s with `needs_flag` d1_cleared, held up with a banner
    when taken (`holdUp`); the heart container (`heartContainer`, flag `heart_container_d1`)
    adds a heart and fills them all. He has `until_flag` d1_cleared, so he's gone for good.
    The tunnel's `north-door` leads out to the woods' `hollow-door`, one way. Grandpa's
    `grandpa_after_d1` sends the boys to Pip at the lighthouse.
16. **Docs:** tick ROADMAP step 15, update CLAUDE.md "Current status" and STORY.md/ART.md
    where they changed.

Steps 1 to 10 can each be their own PR; steps 11 to 15 build the dungeon itself.

---

## 9. Open questions (your call)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | May I refactor the slime into a shared `Enemy` shape so snappers, puffshrooms and the boss fit in? It touches `WorldScene`, `Slime.ts` and `enemies.ts`. | **Yes.** Without it, every new enemy is a copy of the slime code inside `WorldScene`. |
| Q2 | Small keys plus a big key (Croak Key), Zelda-style, or simpler: no keys, only puzzles and orbs? | **Keys**: two small keys and the Croak Key. Kids know the idea from Zelda, and it teaches the "come back later" doors. |
| Q3 | Dungeon map for Dungeon 1? | **No.** Add map and compass with Dungeon 2 (12 rooms). |
| Q4 | Boss room size: 1 screen (fixed camera) or 1.5 screens (scrolls)? | **1 screen.** Kids always see the whole fight, and no camera work is needed. |
| Q5 | A health bar for King Croakwart? | **Yes, a small one** at the top while the boss is out. A 9-year-old can see the hits count. |
| Q6 | Woods entrance and the nine new maps: should I draft them (targeted `.tmj` edits plus `assets-source/maps/*.py` drafts, as in Quest 1), or will you draw them in Tiled from this plan? | **I draft, you touch up** in Tiled, same as Quest 1. |
| Q7 | Can Oliver lift pots, or only Tanner? STORY.md says Tanner lifts rocks and pots. | **Only Tanner lifts**; both boys can smash pots with the sword. |
| Q8 | Tiles: which of the three Super Retro World looks in §7 (bark hollow, earth burrow, mossy ruin)? | **Decided: A, bark hollow** (picked from the mock-ups on 2026-12-08). |
| Q9 | Add a Mushroom ramp to ART.md (§7)? | **Yes.** |
| Q10 | Timed gates: shut again after a while (Zelda), but stay open once the chest behind them is opened? | **Yes**, so nobody gets stuck behind one. |
