# Plan: ROADMAP step 15, Dungeon 1: Thornroot Hollow

Boomerang, King Croakwart, Glow Stone 1. **Status: draft, waiting for approval.** No code,
maps or art have been made for it yet.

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
- The HUD shows a key icon and count under the coins, only in maps whose key starts with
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

### 4.2 Thorn snapper (art made, not in the game yet)
It plods toward the nearby leader and snaps (a short lunge, `snap` anim) when close. A sword
hit while it's upright makes it hide in its shell (`hide`): the hit clinks off, and the boy is
pushed back a little. The boomerang flips it (`flipped`) for ~3 s. Any hit then does damage,
and it flips back (`flip-back`) if it isn't beaten in time. 2 HP, so one Tanner hit or two
Oliver hits. Rooms 7 and 8. Sheets packed by `assets-source/sheets.py`.

### 4.3 Puffshroom (planned, needs art)
It waddles slowly and never chases fast. When hit, it puffs a spore cloud (~24 px across,
~2.5 s). A boy inside walks at half speed. Oliver's dash gets out of it. 2 HP. Rooms 2, 5
and 8.

### 4.4 King Croakwart (boss, needs art)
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

### Tiles: no pack matches Thornroot Hollow
Options:
- **A. Recolour a pack (recommended for walls and floor).** Take the ArMM1998 cave tiles we
  already use (`tiles-cave.png`, a known autotile layout that works in Tiled) and recolour
  them into earthy root walls (Wood ramp), packed dirt floor (Path ramp) and moss (Foliage
  ramp), with a script like `house-red/recolour.py`. Fast, consistent with the overworld, and
  the layout is already tested.
- **B. PixelLab** `create_topdown_tileset` (floor to pit, floor to water) and `create_tiles_pro`
  for decor, snapped to ART.md ramps with a `clean.py`, the way the cliff and treehouse were
  done. Good for the parts the pack doesn't have: root arches, giant mushrooms, hanging vines.
- **C. Hand-painted** (Python, like the cliff and block). Full control, slowest.

**Recommendation:** A for walls, floor and pits, plus B for decor objects (giant roots,
mushroom clusters, root door frames), snapped to ART.md. The pond in room 9 reuses the Water
ramp and the existing water ripple.

### Sprites
| Thing | Size | Source (proposal) |
|-------|------|-------------------|
| Boomerang icon + 4-frame spin | 16x16 | Hand-painted, Wood ramp + Gold trim |
| Vine wall + cut leaves | 16x16 | PixelLab Pixen, snapped (Foliage + thorn browns) |
| Stump block (`stump`) | 16x16 | PixelLab Pixen or hand-painted, Wood ramp, like `block.png` |
| Rock and pot (+ shards) | 16x16 | Hand-painted (Stone ramp; pot in Path/Wood) |
| Rolling log, 4-frame roll | 32x16 and 16x32 | Hand-painted, Wood ramp |
| Glow-bulb orb (off/on) | 16x16 | Hand-painted, mushroom red + Gold glow |
| Timer pips | 3x3 | Code |
| Small key, Croak Key icons | 16x16 | PixelLab Pixen, Gold ramp (like the Shrine Key) |
| Key doors (N/S/E/W) and big door | 32x32 / 48x32 | PixelLab Pixen, snapped |
| Heart container, small heart drop | 16x16 / 8x8 | Hand-painted |
| Puffshroom: idle 4 / walk 4 / puff 4 / hurt 2, south only + spore cloud | 16x16 (32x32 frames) | PixelLab Custom character (like the slime) |
| Tanner pull, 4 frames x 4 directions | 32x32 | PixelLab, edit of `tanner-push` |
| King Croakwart (**drafted**, in `assets-source/king-croakwart/`): idle 4, crouch 4, throat puff 8, tongue 6, dizzy 4, hurt 4, defeated/cough 8; south facing only. The hop is done in code (raised sprite + ground shadow); landing plays crouch backwards; hurt leans on the white hit flash; the tongue is a chain of hand-painted round segments + tip (`tongue/paint.py`) | 56x62 in 64x64 frames, feet at row 62 | PixelLab Pixen draft v3 + `animate_image`, snapped to ART.md |
| Shockwave ring, dizzy stars, spore puff | effects | PVFX Foundry pack recoloured, or code |

Ninja Adventure's `GiantFrog` and `Mushroom` are in the packs, but they're a flat 16-bit style
that doesn't match ART.md's richly shaded look. At most they'd be references.

### ART.md points to flag before making anything
- ART.md has no mushroom ramp, only the single colour `#e06a3a`. The puffshroom, orbs and
  mushroom decor need 4 to 5 shades. I'd add a **Mushroom** ramp (for example `#5c1f24`
  `#a83a2a` `#e06a3a` `#f0a070` `#f8d8b0`, close to the Roof red ramp) to ART.md, with your OK.
- King Croakwart's colours aren't in ART.md. Proposal: Grass/Foliage greens with a cream belly
  (`#f2dcae`) and a Gold ramp crown.
- `tanner-lift` and `tanner-carry` are unarmed-style sheets. Before using them, I'll check
  that they match the armed sprites (the boys have the sword in the dungeon).

---

## 8. Build order

Each step is small and ends with `npm run lint`, `npm test` and a browser check (`npm run dev`,
walk through the test case). A step that changes a map uses targeted Tiled edits. Art for a
step is made at the start of that step, after you've seen the drafts.

1. **Enemy refactor** (Q1): the `Enemy` interface and `brain`; slime moved onto it; no visible
   change.
2. **Drops:** loot table, heart and coin drops from slimes.
3. **Pulling:** `stump` look and pull, in a small test map (`test-pull.tmj`, not reachable
   from the game).
4. **Lifting and throwing:** rocks and pots, register the lift and carry sheets; pot loot.
5. **Vines:** cut with the sword; regrow unless they have a flag.
6. **Timed switches, orbs and `stays_open_flag`.**
7. **Rolling logs.**
8. **Small keys, key doors, big door, HUD key count**, chest `small_key`, pickup `flag`.
9. **Boomerang:** flight, stun, orbs, fetching, Item input, HUD item box, `item` hint. Art:
   icon and spin.
10. **Thorn snapper and puffshroom** (puffshroom art first).
11. **Dungeon tiles:** recolour plus decor drafts → your approval → `tiles-thornroot`.
12. **Rooms 1 to 4** in Tiled, plus the woods entrance (vine, door, trigger) and dialogue.
13. **Rooms 5 to 8** and their dialogue.
14. **King Croakwart:** art drafts → approval → brain with tests → room 9.
15. **Ending of the dungeon:** defeat cutscene, Glow Stone, heart container, exit tunnel,
    `d1_cleared`, Grandpa's new lines. Full playthrough from the woods, on PC and on a phone.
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
| Q8 | Tiles: recolour the cave pack plus PixelLab decor (recommended), all PixelLab, or hand-painted? | **Recolour plus PixelLab decor.** |
| Q9 | Add a Mushroom ramp to ART.md (§7)? | **Yes.** |
| Q10 | Timed gates: shut again after a while (Zelda), but stay open once the chest behind them is opened? | **Yes**, so nobody gets stuck behind one. |
