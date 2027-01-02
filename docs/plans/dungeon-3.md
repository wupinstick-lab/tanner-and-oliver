# Plan: ROADMAP step 19, Dungeon 3: Morty's Cloud Tower

The shield, the Gloom Knight, Morty Muks, Glow Stone 3. **Status: approved** 2026-12-31,
with the recommended answers in §9. Done: build step 1 (the shield, bolts,
statues and storm crystals, `test-shield`). Step 2 (the storm puff, `test-enemies-3`). Step 3
(cloud floor, relightable torches, the Gloom coming and going, `test-cloud`). Step 4, the art: the
look is A, "Gloom purple", with C's edge cloud on the roof only (`tiles-tower`), and the gates,
doors, bolt statue, storm crystal, storm puff and cloud floor are made.

Sources: `docs/STORY.md` (Dungeon 3, enemy roster, gating rules), `docs/ART.md` (Cloud Tower
mood: stormy and magical, Gloom purple `#3c2a5a` `#5a3e8a` `#8a6ac0`, cloud white `#eef0ff`;
"Dungeon rooms"), `docs/plans/overworld.md` (`tower-door`, `tower-gate`),
`docs/plans/foggy.md`, `docs/plans/dungeon-2.md`, `docs/asset-needs.md`, and the code as of
`b959444`.

**What's different this time.** There is no new item. The new thing is the **shield**: the
boys have owned it since Quest 1, and both have a `shield-raise` sheet, but it does nothing in
the game yet. This dungeon is built round bouncing magic back, so the shield comes first.

---

## 1. Rooms

Fifteen maps, all one screen (20x11, fixed camera), dungeon `tower` in `DUNGEONS`. Map keys
start with `tower-`. The tower is climbed: four floors and the roof, joined by stairs (ordinary
`door` objects on stair tiles). Only the third floor is `dark`.

```
 ROOF                      [14 Roof]  Morty Muks
                               |  stairs
 FLOOR 4                   [13 Morty's Room]
                               |  big door (Hat Key)
 [12 Hat Attic] — [11 Storm Works] — [10 Upper Landing] ··· back stairs to room 1
                               |  stairs
 FLOOR 3 (dark)            [9 Knight's Hall]  mid-boss
                               |  key 3
             [8 Library]  —  [7 Dark Landing]   (stairs down to 6)

 FLOOR 2
 [5 Cloud Walk] — [4 Cloud Terrace] —key 2— [6 Crossfire]   (its stairs go up to 7)
                      |      \—cracked wall— [15 Pantry] (optional)
                      |  stairs
 FLOOR 1              |
 [2 Bolt Gallery] — [1 Great Hall] —key 1— [3 Puff Loft]    (its stairs go up to 4)
                      |
               foggy-peak (`tower-door`)
```

Route: 1 → 2 (Key 1) → 1 → 3 → 4 → 5 (Key 2) → 4 → 6 → 7 → 8 (Key 3) → 7 → 9 (**Gloom
Knight**) → 10 → 11 → 12 (**Hat Key**) → 11 → 10 → 13 → 14 (**Morty**). Room 15 any time.

| # | Map | What happens | Needs | Reward |
|---|-----|--------------|-------|--------|
| 1 | `tower-gate` | Great Hall. A huge portrait of Morty (inspect). West open, east a small-key door. In the north wall, stairs full of Gloom fog: the **back stairs**, clear once the Gloom Knight is beaten. No enemies. | — | — |
| 2 | `tower-gallery` | **Teaches the shield.** A stone statue fires a bolt down the corridor every couple of seconds. Face it and the bolt bounces back: the statue takes its own bolt, goes to sleep, and the pegs behind it sink. Then a second statue that *aims*, and a storm crystal across a pit: stand in line with the crystal, face it, and the bolt flies off to it. | Shield | **Small Key 1** |
| 3 | `tower-puffs` | **Teaches the storm puff.** Two hover over a pit where no sword reaches, zapping; bounce the zaps back. A Gloom slime on the floor. A clear gate shuts the stairs up. | Shield, Key 1 | — |
| 4 | `tower-terrace` | Outside air: a terrace of cloud with the sky below. West open, east a small-key door, a cracked wall to the pantry. Pots. | Key 2 (east) | — |
| 5 | `tower-cloudwalk` | A path of **cloud floor** that puffs away underfoot: **Oliver dashes** from solid patch to solid patch. An orb on a far cloud (boomerang) opens the pegs round the chest. One storm puff. | Oliver, Boomerang | **Small Key 2** |
| 6 | `tower-crossfire` | **Combo.** Two statues fire across the room. A block plugs a one-tile path over the sky (bolts alone would stop nobody): **Tanner pushes** it along, behind it, and into the first lane. Past it an aiming statue's bolt goes to a **timed** storm crystal, which opens the pegs across a gap: swap, and **Oliver** dashes the gap before they rise. Once over, they stay down. Stairs up. | Tanner + Oliver, Shield | — |
| 7 | `tower-dark` | First dark floor. Two fog wisps, two torches; lighting both opens the west gate. North: small-key door. | Lantern | — |
| 8 | `tower-library` | Dark library, crystal bats. Four torches open the chest's alcove: two in plain sight, one behind a bookcase **Tanner pulls** out, one behind a cracked wall. | Lantern, Tanner, Bombs | **Small Key 3** |
| 9 | `tower-knight` | Mid-boss: the **Gloom Knight** (§4.2). Clear gates both ways. Beaten, the stairs up open and the fog leaves the back stairs in room 1. | Lantern | Shortcut |
| 10 | `tower-landing` | Upper Landing: big chained door north (violet gem), back stairs down to room 1, pots with hearts and bombs. A safe room. | Hat Key (north) | — |
| 11 | `tower-works` | Morty's storm machine: everything at once. A boulder to bomb, a block for Tanner to push onto a plate, a lever for the boomerang, cloud floor for Oliver, and at the end a storm crystal that a bounced bolt has to hit. | All of it | — |
| 12 | `tower-attic` | A room full of hats. A last fight: two storm puffs, a fog wisp, a Gloom slime. | — | **Hat Key** (big chest) |
| 13 | `tower-bedroom` | Morty's room: one chair, one cup, blackout curtains, a festival poster he has drawn himself into (inspects). Quiet, no enemies, pots of hearts. It sets up why he did it. | Hat Key | — |
| 14 | `tower-roof` | The roof, among the storm clouds, a torch in each corner: **Morty Muks** (§4.3). | All of it | **Glow Stone 3** |
| 15 | `tower-pantry` | Optional, behind room 4's cracked wall. Shelves of snacks. Tanner's best day. | Bombs | A piece of heart (Q7) |

Most puzzle rooms use at least one boy's ability; 6 and 11 need both, as STORY.md asks.

**Gating check (STORY.md).** The tower is only reached through Foggy Pass (`d2_cleared`, bombs)
and dark Foggy Peak (lantern), and its door is behind the wisps' fog. So the sword, shield,
boomerang, bombs and lantern are all certain at room 1, and nothing inside asks for more.
Running out of bombs can't stop anyone: pots always give one while the bag is empty, so rooms 8
and 11 each need a pot near the wall or boulder. The three keys each lie before their own door
with no way to spend one elsewhere.

---

## 2. Engine features

"Extends" builds on code that's already there; "new" is a new system.

### 2.1 The shield (new, Q1)

There is no block button, and CLAUDE.md says not to change the input map. So, as in *A Link to
the Past*, **the shield works by facing**:

- The leader's shield is up whenever his hands are free: not swinging, dashing, throwing,
  lifting, carrying, gripping a block or being knocked back. He can stand or walk.
- A bolt that reaches him from the front (within about 60° either side of the way he faces)
  bounces off, with a clink, a spark and a flash of his `shield-raise` frame. From the side or
  behind it costs half a heart, with the usual knockback.
- **Where it goes:** back at the enemy that fired it, if that's in front of him; otherwise
  straight ahead, the way he faces. A statue's bolt always goes straight ahead, or it could
  never be aimed at a crystal. The first makes fights forgiving, the second makes
  puzzles something you can aim.
- Both boys have it. It stops only magic: slimes, charges and falling rocks work as they do
  now, so no earlier area changes.

### 2.2 Bolts, bolt statues and storm crystals (new)

- **Bolt:** flies straight at `BOLT_SPEED`, over pits, and fizzles on whatever stops a thrown
  pot (walls, blocks, shut gates). A bounced bolt turns to its reflected look, hurts enemies
  (2) and wakes storm crystals. Morty's two bolt sheets are already made.
- **`bolt_statue`** (point; `interval_ms`, optional `offset_ms`): solid. With `direction` it
  fires along one lane. With bool `aims` it fires at the leader while it can see him. With a
  `flag`, its own bolt sent back puts it to sleep for good and opens that flag's gates.
- **Storm crystal** = an `orb` with bool `needs_bolt`: only a bounced bolt lights it; the
  sword and boomerang clink off. It needs its own look. Without this rule the boomerang would
  skip every shield puzzle. `timer_ms` works as on any orb.
- Files: `systems/shield.ts` (pure: does it block, where does it go), `systems/bolts.ts`,
  `entities/Bolts.ts`, `src/data/bolts.ts`. Test map: `test-shield.tmj` (no door).

### 2.3 Cloud floor (extends crumbling floor)

A new `crumble` look, `cloud`: the same rules and timing as in the mines, but the tile puffs
into wisps and shows the map's sky, as the lookout's `planks` show the sea. Falling is the
same: back to where he last stood, unhurt.

### 2.4 Torches that can go out, and a room that goes dark (extends)

Morty's last phase needs two things the game can't do yet:

- Torches are lit for good today, each with its own saved flag. A torch with bool `relight` has
  no flag: it starts lit, the fight can blow it out, and nothing is saved.
- Darkness is fixed when a room loads. The fight has to bring the Gloom in and lift it again.

As built: the darkness follows the torches. A lit room with `relight` torches goes dark while any
of them is out and clears once they all burn. A Tiled `gust` rectangle blows them out as the
leader steps in (made for the test room; free to use in the tower).

### 2.5 Small things

- Stairs are `door` objects; only the art is new.
- Block look `bookcase` (room 8) for the pull rule that's already there.
- Gate looks `portcullis_tower` (with side views) and `pegs_tower`: `maps.test.ts` already
  insists that each dungeon's gates have that dungeon's look.
- The back stairs reuse the story fog wall: a `fog` gate with the flag `tower_knight_beaten`.
- `beatBoss` assumes a boss that coughs up a stone and sinks into water. Morty does neither,
  so that scene needs another way to end. The knight is a third kind: a few lines, no stone.

### 2.6 What's reused (no change)

Dark rooms and the lantern, torch gates, orbs, timed gates, push and pull, pits and dash,
bombs, cracked walls, boulders, levers, small keys, big doors, clear gates, fog walls, pots,
heart pieces, `glow` lights in lit rooms.

---

## 3. "Wobbly"

STORY.md calls the tower wobbly. I'd do that with art and jokes only (crooked pictures,
swinging lamps, "is it just me or is the floor leaning?"), and never tilt or sway the screen:
it makes some players feel ill, and it would fight the pixel-snapped camera.

---

## 4. Enemies and bosses

### 4.1 Storm puff (new art) — teaches the shield

New brain `zapper`. A small grumpy cloud that keeps its distance, floating over pits. It puffs
itself up (a clear warning), then fires one zap at the leader. 2 HP: one bounced zap beats it,
and so do two Oliver hits or one of Tanner's if you can reach it. The boomerang stuns it.
Gloom slimes, fog wisps and crystal bats come back unchanged.

### 4.2 Gloom Knight (mid-boss, new art)

A suit of armour with fog leaking out of the joints. 10 HP, two forms he switches between:

1. **Armour.** He clanks after the leader and swings a huge sword down in front of him, with a
   long wind-up. Blows clink off, except while **his sword is stuck in the floor** (about 2 s):
   then they land. A bomb staggers him too.
2. **Fog.** After every few hits the helmet pops off and the fog pours out. The armour stands
   empty while the fog drifts after the boys like a big wisp: only the **lantern light** makes
   it solid enough to hit. Soon it slips back in and he starts again, a bit faster.

Beaten: the armour falls down in a heap, and the helmet rolls to the boys' feet and says sorry.
Pure brain `systems/gloomKnightBrain.ts`, numbers in `src/data/bosses.ts`. Test map:
`test-boss-3.tmj`.

As built: the fog comes out after every 2 HP lost, so the fight has at least three swings and
two fogs, whoever leads. It slips away from the boys as it comes out, and can't be hit until it
turns on them. Touching him only hurts while he walks, so stepping round his sword is safe.

### 4.3 Morty Muks (final boss)

STORY.md fixes the three phases. 15 HP, one third each; the small gold bar at the top. His
sprites are all made (float, cast, summon, stomp, hurt, defeated, poof, happy).

1. **Bolts.** He floats between spots on the roof and fires: one bolt, then two, then a fan of
   three. A bounced bolt knocks him out of the air, dizzy, and then the sword works.
2. **Copies.** He poofs into four Mortys in a ring, all firing. The **boomerang** pops a fake
   and knocks the real one down. There's a clue for sharp eyes: only the real one has a
   shadow, and Oliver says so if it takes too long. A sword on a fake just pops it, and a bolt
   comes back.
3. **The Gloom.** He blows out the four corner torches and the roof goes dark. While it's dark
   nothing hurts him, and small Gloom slimes creep in (never more than two). Light all four
   torches with the lantern: the Gloom lifts, he's dazzled, and the sword works. If he
   recovers, he blows two of them out again, not all four.

Hearts: the boys arrive with at least 5. A heart pickup lies by each side wall and comes back a
while after it's taken (`respawn_ms`, as the bombs do in Rocktopus's cave; a heart as a placed
pickup is new, but small). Being beaten puts the team back at the door with full hearts, and
he keeps the damage he's taken, which is how the other bosses work now.

Pure brain `systems/mortyBrain.ts`. Test map: `test-boss-4.tmj`.

### 4.4 After the fight

He sits down in a heap and his hat slides over his eyes. He admits it: nobody ever invited him
to the festival, and the light kept him awake. The boys look at each other: "You could have
just... come." He hands over **Glow Stone 3** himself. No heart container: STORY.md doesn't
give one here, and the game is nearly over.

**Where this step stops (Q3).** Step 20 is the ending. So step 19 ends with `d3_cleared` and
`glowstone_3` set, the way down open to `tower-door`, and new lines from Grandpa and Pip
("bring them to the lighthouse"). The festival, credits and `game_complete` are step 20.

---

## 5. Getting there

- `foggy-peak`: the `tower-door` inspect becomes a door to `tower-gate` / `entrance` and its
  solid tile opens. The spawn, the wisps' fog and the sign's joke stay (the sign moves into
  room 1's arrival lines). One targeted edit. The test that says there's no way in
  ("has a sign on the tower door...") changes with it.
- Room 14's way out leads to the peak's `tower-door` spawn, one way, like the other bosses'.

---

## 6. Flags, items, dialogue, save, tests

- **Flags:** `d3_cleared` and `has_hat_key`; `tower_knight_beaten`; per object, as before:
  `chest_tower_<room>_<what>`, `puzzle_tower_<room>_<what>`, `torch_tower_<room>_<name>`,
  `door_tower_<room>_<what>`, `wall_tower_<room>_<what>`, `boulder_tower_works`,
  `trigger_tower_<what>`, `heart_piece_tower_pantry_shelf` (Q7). `glowstone_3` is already
  listed.
- **Items:** `hat_key` (`usedUpBy` room 10's door), `glow_stone_3` (and its pickup).
- **Dialogue** (`src/data/dialogue/dungeon3.ts`): arrival, the shield lesson, the first puff,
  the terrace (Tanner: "Is that cloud... marshmallow?"), the dark floor, the knight before and
  after, the pantry, Morty's room, Morty before, between phases and after; Grandpa's and Pip's
  `_after_d3` variants. New speaker: the Gloom Knight. A `shield` hint ("face it to block").
- **Save:** flags, items and the `keys_tower` count are all things the save already holds, so
  **the save version doesn't change**.
- **Tests:** shield (each facing against each bolt angle, hands full, where a bounce goes);
  bolts stopping; a storm crystal ignoring the sword and boomerang; relit torches never saved;
  the three new brains; and in `maps.test.ts`: keys match doors, every storm crystal has a spot
  the boys can stand on that sends a bolt to it, room 6 can't be crossed without both boys, no
  puzzle can shut the boys in, every room has a way back.

---

## 7. Art

Rules (CLAUDE.md, ART.md): search every pack first, record picks in `docs/asset-needs.md`, snap
with `build.py`, PixelLab only when no pack fits.

**Tiles: a new sheet, `tiles-tower`,** built from the Dungeon pack's sample-room kit like every
dungeon (ART.md "Dungeon rooms"), not from Buch's tileset as first planned (Q4). Three mock-ups
of one room come first, for you to pick from:

Picked 2027-01-01 from `assets-source/maps/tower-options.png`: **A, with C's grey edge cloud on
the roof only** (everywhere else grey cloud could be taken for the white cloud you walk on).

- **A, "Gloom purple":** the kit in Gloom purple, cloud-white trim, gold stars, tall windows.
- **B, "pale tower":** the kit in pale Stone with purple rugs and curtains, closer to the
  shrine; the floor reads most clearly.
- **C, "half cloud":** A's walls, but the floors give way to cloud at the edges, more so the
  higher you climb.

| Asset | Source |
|-------|--------|
| Walls, slabs, pits | Dungeon pack kit, as Thornroot and the mines |
| Stairs up and down | Dungeon `tileset_3` 16-66 (front), 80-114 (other side); Interior `tileset_C` 8-9, 25 |
| Cloud ground and cloud floor | no match: PixelLab (Overworld `tileset_3` 16-53 as a guide) |
| Bookcases, bed, chair, rug, shelves of food | Interior and Market packs (`tiles-home` has some) |
| Bolt statue, storm crystal | search first; else the kit's statue with lit eyes, and the orb recoloured violet |
| Storm puff (24x24 body) and its zap | no match: PixelLab Custom character |
| Gloom Knight, his sword, his fog | no match: PixelLab Custom character, 48x48 or 64x64 (Fire Dungeon's horned knight as a guide only) |
| Morty, his bolts and their glows | made; hurt, defeated, poof and happy need listing in `sprites.ts` |
| Glow Stone 3 | `crystals.py 3` (its violet is already set up) |
| Hat Key, tower gates and pegs, hats | painted, as the Tentacle Key and the mine pegs were |

---

## 8. Build order

Engine first, each with a test map, then art, then rooms, as in Dungeons 1 and 2. Each step is
one branch and PR.

1. The shield, bolts, statues and storm crystals. `test-shield`. Placeholder art in code.
2. Storm puff. `test-enemies-3`.
3. Cloud floor, relightable torches, and darkness that comes and goes. `test-cloud`.
4. Art: the three mock-ups (Q4, done), then `tiles-tower` (done), gates, statue, crystal,
   storm puff, cloud floor (all done).
5. The peak's door, and rooms 1 to 6 (floors 1 and 2) with the pantry (done 2027-01-01,
   `assets-source/maps/tower-srw.py`).
6. The Gloom Knight: brain, `test-boss-3` and art (done 2027-01-01).
7. Rooms 7 to 10 (the dark floor, the knight, the back stairs) (done 2027-01-01,
   `assets-source/maps/tower-dark-srw.py`; the Hat Key's item and icon are made too).
8. Rooms 11 to 13 (to the Hat Key and Morty's room) (done 2027-01-01,
   `assets-source/maps/tower-works-srw.py`). Room 11's lever is an orb drawn as a lever, since
   real levers only work cart points; fog, not pegs, guards the Hat Key until the fight is won;
   fog fills the bedroom's stairs until room 14 is built (step 10).
9. Morty: brain, copies, the Gloom, `test-boss-4` (done 2027-01-01).
10. Room 14, his ending scene, Glow Stone 3, Grandpa's and Pip's lines (done 2027-01-01,
    `assets-source/maps/tower-roof-srw.py`). He gives the stone in his lines, so it's an item
    with no pickup; the way out is his own storm cloud, parked at the roof's edge.
11. Docs, then a playthrough on PC and a phone. On the phone, watch the shield (turning to face
    a bolt with the joystick), room 6's timer and Morty's third phase.

The riskiest part is step 1: whether facing a bolt feels good, above all on a phone. That's why
it comes first, before any room depends on it.

---

## 9. Questions (answered)

Approved 2026-12-31: every recommended answer below is the decision.

| # | Question | Decision (as recommended) |
|---|----------|----------------|
| Q1 | How does the shield work? By facing (no button), or a new block button (changes the input map and adds a touch button)? | **By facing.** No new control to learn, and the phone screen has no room for a sixth button. |
| Q2 | Fifteen rooms, or a shorter tower? | **Fifteen**, as CLAUDE.md plans. To finish sooner, drop 12 (the Hat Key moves to 11) and 15. |
| Q3 | Does this step stop when Morty hands over the stone, with the festival in step 20? | **Yes.** |
| Q4 | Tiles: the Dungeon pack kit rather than Buch's tileset, with three mock-ups to pick from? | **Yes**: it matches the other dungeons, and it's one CC-BY credit fewer. |
| Q5 | Back stairs from room 1 to room 10 once the knight is beaten? | **Yes**: it's a long climb to redo if you leave the tower. |
| Q6 | Big key name? | **Hat Key** (the tower wears a hat, and so does he). Or Storm Key, Star Key. |
| Q7 | The pantry's reward: a third piece of heart, or coins? | **A piece of heart.** Two are placed, and four make a heart, so one more is still to find elsewhere. |
| Q8 | Rooms: I draft them with scripts and you touch up in Tiled, as before? | **Yes.** |
