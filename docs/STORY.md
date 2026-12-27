# STORY.md — Story, Characters, World & Quest Order

Tone: funny, warm, adventurous. Written for kids (~9 and up). Danger is cartoony,
nobody really gets hurt, and enemies "poof" into sparkles when defeated.

---

## Game title
This game is **Tanner & Oliver: Into the Gloom**. It is the first of a trilogy
(details in `docs/TRILOGY.md`):

1. **Tanner & Oliver: Into the Gloom** (this game)
2. **Tanner & Oliver: Into the Deep** (sea adventure, diving for compass pieces)
3. **Tanner & Oliver: Into the Light** (finale: the boys befriend the Gloom and bring light back for good)

---

## Premise
Best friends **Tanner** and **Oliver** live in **Pinebrook Village**, a cozy town in
a green valley. On a hill above the village, the **Old Lighthouse** holds three
**Glow Stones** that keep the valley bright and keep the creeping **Gloom** away.
Each stone is a glowing crystal in its own colour, and Morty hides each one in the dungeon
that matches it: green in Thornroot Hollow, cyan in the Gloomstone Mines, violet in his
Cloud Tower.

One stormy night, the grumpy wizard **Morty Muks** swoops in on a cloud and steals
all three Glow Stones. He hides one in each of three dungeons. The Gloom starts to
spread, turning places dark, foggy and full of mischievous monsters.

The grown-ups are stuck with "important meetings" (arguing about what to do), so
Tanner and Oliver decide to get the Glow Stones back themselves.

## Ending
After the final fight, Muks admits he stole the stones because nobody ever invited
him to the Pinebrook Harvest Festival, and the lighthouse glow kept waking him up.
The boys return the Glow Stones, the lighthouse shines again, the Gloom lifts, and
Muks is invited to the festival, where he turns out to be great at fireworks. The
game ends with the festival and both boys arguing over who did the most saving.

---

## Characters

### Tanner (playable)
- Age 9. Outgoing, funny, strong. Talks to everyone, including monsters.
- Says what he's thinking, loudly. Brave first, plans later.
- Running joke: always hungry; finds a way to bring up snacks in every conversation.
- **Ability, Strong:** pushes and pulls heavy blocks, lifts and throws rocks and pots,
  and his sword hits knock enemies back further. Moves a bit slower than Oliver.

### Oliver (playable)
- Age 9. Funny and fast. Quick jokes and quicker feet.
- The one who notices clues, but usually announces them as a race.
- Running joke: "Race you!" — and he always counts himself as the winner.
- **Ability, Fast:** a short dash that crosses crumbling floors and gaps, dodges
  attacks, beats timed switches and outruns rolling hazards. His hits are lighter.

### How the two work together
- The player controls one boy at a time and can **swap** with one button anytime
  outside cutscenes and dialogue. The other boy follows the leader.
- Hearts, items, keys and rupees/coins are **shared** by the team.
- Every dungeon has puzzles that need **Tanner's strength** and puzzles that need
  **Oliver's speed**, and at least one that needs both (e.g. Tanner pushes a block
  onto a switch, which starts a timer only Oliver is fast enough to beat).

### Supporting characters
- **Grandpa Bramble:** retired adventurer and village elder. Tells long stories that
  wander off-topic. Gives the boys the Shrine Key quest.
- **Morty Muks:** villain. Grumpy, dramatic, more lonely than evil. Speaks in
  over-the-top villain speeches that keep getting interrupted.
- **Pip the Lighthouse Keeper:** nervous, kind. Gives the Lantern quest.
- **Villagers:** a baker (snacks for Tanner), a farmer whose chicken keeps escaping,
  a shopkeeper who sells hearts, arrows/bomb refills and silly hats.

### Dialogue voice
- Short lines: 1–2 sentences per text box, simple words.
- Tanner and Oliver tease each other but never put each other down.
- Every important scene ends with a small joke or banter between the two.

---

## World map (in order of visit)

| # | Area | Dark? | Needs |
|---|------|-------|-------|
| 1 | Pinebrook Village, and the farm fields above it (chicken chase) | No | Start |
| 2 | Whispering Woods | No | — |
| 3 | Hero's Shrine (in the woods) | No | Shrine Key |
| 4 | **Dungeon 1: Thornroot Hollow** | No | Sword + Shield |
| 5 | Lighthouse Hill & Firefly Meadow (two separate maps) | No | Dungeon 1 cleared |
| 6 | Glimmer Lake | No | Lantern (to reach the mines path) |
| 7 | **Dungeon 2: Gloomstone Mines** | **Yes** | Lantern |
| 8 | Foggy Pass, then Foggy Peak (dark) | Peak: Yes | Lantern + Bombs |
| 9 | **Dungeon 3: Muks's Cloud Tower** | Some floors | Lantern + Bombs + Boomerang |

The farm fields are a dead end above the village (the farmer's land, the runaway chicken
chase of Quest 1), reached by a path north out of the village or from the east side of
Whispering Woods. Both ways are open from the start.

### Optional areas (dead ends, never needed for the story)
| Area | Dark? | Needs | What is there |
|------|-------|-------|---------------|
| Pebble Cove (east of Lighthouse Hill) | No | Dungeon 1 cleared | Old rowboat, calm crabs, tide-pool puzzle, bomb secret (heart piece) |
| Morty's lookout (east of the cove) | No | Dungeon 1 cleared | Morty's old spying post, telescope, unsent festival invitations |

The cove and the lookout are only reachable through Firefly Meadow (straight up the beach into
the cove, or by way of Lighthouse Hill), so
they need `d1_cleared` like the rest of that side of the map. Layout, sizes and doors:
`docs/plans/overworld.md`. These areas have no door on their cliff edges, so they can
never be used to skip a gate.

**Dark-area rule:** any area marked dark cannot be entered without the Lantern. If
the player tries, a boy says a funny line ("Nope. Too dark. I can't even see my
snacks.") and they step back out. Without the Lantern, dark rooms are pitch black;
with it, a circle of light surrounds the active boy.

---

## Quest order

### Prologue: The Night of the Storm
- Cutscene: Muks steals the Glow Stones. Gloom fog rolls into the valley.
- Morning: the boys meet at their treehouse and decide to go on an adventure.
- Tutorial: movement, swapping, Tanner pushes a boulder (in the treehouse yard), Oliver dashes
  over the broken bridge (just inside Pinebrook Village).
- Flag: `prologue_done`

### Quest 1: The Hero's Gear (sword and shield)
- Grandpa Bramble says his old **Sword and Shield** are sealed in the Hero's Shrine
  in Whispering Woods. The **Shrine Key** is "somewhere in the village," because he
  hid it years ago and forgot exactly where.
- Clues lead to the farmer's runaway chicken, which swallowed something shiny. It is loose
  in the farm fields just north of the village.
  Oliver has to dash to catch it (a speed puzzle; the Prologue taught the dash). It coughs
  up the Shrine Key.
- The shrine door is blocked by a huge stone. Tanner pushes it aside (a strength puzzle; the
  Prologue taught pushing).
- Inside: a short trial room, then the Sword and Shield on a pedestal.
- The boys can't enter Thornroot Hollow until they have both; a thorny vine wall at
  the entrance can only be cut with the sword.
- Flags: `has_shrine_key`, `has_sword`, `has_shield`

### Dungeon 1: Thornroot Hollow
- Theme: giant tree roots, mushrooms, vines. Bright and green; not dark.
- Puzzles: vine walls (sword), rolling logs (Oliver dashes past), heavy stumps
  (Tanner pushes onto switches).
- Dungeon item: **Boomerang** (hits far switches, stuns enemies, grabs items).
- Boss: **King Croakwart**, a giant grumpy toad. Stun him with the boomerang, then hit him.
- Reward: **Glow Stone 1**, +1 heart container.
- Flags: `has_boomerang`, `d1_cleared`, `glowstone_1`

### Quest 2: The Firefly Lantern
- Back in the village, the Gloom has made the path to the mines too dark to walk.
- Pip the Lighthouse Keeper has an old lantern, but it only works with fireflies.
- In **Firefly Meadow**, the boys catch **5 fireflies**: some fly fast (Oliver),
  some hide under rocks (Tanner lifts them), and one is up high (boomerang it down gently).
- Pip fills the lantern: they get the **Lantern**.
- Flags: one per firefly (`firefly_meadow_fast_1`...; the count is worked out from them),
  `fireflies_all_caught`, `has_lantern`

### Dungeon 2: Gloomstone Mines
- Theme: old mine tunnels, mine carts, crystals. **Dark**: requires the Lantern.
- Puzzles: light torches to open doors, mine-cart tracks (Tanner pushes carts,
  Oliver rides switches before they reset), crumbling floors (Oliver).
- Dungeon item: **Bombs** (blow open cracked walls and boulders).
- Boss: **Rocktopus**, a rock octopus in a crystal cave. Bomb its armour off, then hit it.
- Reward: **Glow Stone 2**, +1 heart container.
- Flags: `has_bombs`, `d2_cleared`, `glowstone_2`

### Dungeon 3: Muks's Cloud Tower
- Getting there: bomb the boulders on the Foggy Pass trail, then climb dark
  Foggy Peak (Lantern) to reach the tower.
- Theme: a wobbly wizard tower on top of a cloud. Some floors are dark.
- Puzzles use everything: sword, shield (block magic bolts back at switches),
  boomerang, bombs, lantern, Tanner's strength and Oliver's speed.
- No new item. Mid-boss: **Gloom Knight**, a suit of armour full of fog.
- Final boss: **Morty Muks**, in three phases:
  1. Fires magic bolts; block them with the shield to bounce them back.
  2. Splits into copies; the boomerang reveals the real one.
  3. Summons the Gloom; light the four corner torches, then finish the fight.
- Reward: **Glow Stone 3**, ending cutscene.
- Flags: `d3_cleared`, `glowstone_3`, `game_complete`

---

## Items (master list)

| Item | Where | Use | Flag |
|------|-------|-----|------|
| Shrine Key | Farm fields (chicken) | Opens Hero's Shrine | `has_shrine_key` |
| Sword | Hero's Shrine | Attack, cut vines | `has_sword` |
| Shield | Hero's Shrine | Block, reflect magic | `has_shield` |
| Boomerang | Dungeon 1 | Far switches, stun, fetch | `has_boomerang` |
| Lantern | Pip, after fireflies | Enter dark areas, light torches (works from the inventory; never held or equipped) | `has_lantern` |
| Bombs | Dungeon 2 | Cracked walls, boulders | `has_bombs` |
| Big Bomb Bag (idea, not placed yet) | An optional, hidden item quest after Dungeon 2 (where and what: to decide) | Holds 20 bombs instead of 10 (raises `bomb_max`) | `has_big_bomb_bag` (to add) |
| Glow Stones (3) | Dungeon bosses | Story progress | `glowstone_1..3` |

## Enemies by area

Status: **made** = sprites finished in `assets-source/`; **planned** = check the packs
first, otherwise make it in PixelLab. Enemy stats live in `src/data/`.
Rules: Pinebrook Village is a safe zone (no enemies). Every enemy poofs into sparkles
and can drop a heart or coins. Each dungeon has one enemy that teaches its new item.

### Enemy roster
| Enemy | Size | Status | Behavior | Weakness / trick |
|-------|------|--------|----------|------------------|
| **Slime** (green) | 16x16 | made | Wanders, hops toward a nearby boy, ½ heart on touch | Any sword hit; 1 hit |
| **Gloom slime** (purple) | 16x16 | made (recolor) | Like the slime but faster, 2 hits, splits into 2 small slimes once | Sword; Tanner's heavy hit prevents the split |
| **Thorn snapper** | 16x16 | made | Turtle-like bramble creature: plods toward a nearby boy and snaps; hides in its thorny shell (sword bounces off) | Boomerang flips it onto its back, then any hit works |
| **Puffshroom** | 16x16 | made | Waddles slowly; when hit, puffs a spore cloud that briefly slows the boys | Hit, then back away; Oliver's dash escapes the cloud |
| **Dusk bat** | 16x16 | made | Sleeps until a boy is near, then swoops in wavy lines | Boomerang knocks it down; sword finishes it |
| **Rock beetle** | 16x16 | made | Armored shell; charges in straight lines and bonks into walls | Bombs crack the shell, or hit it while it's dizzy after a wall bonk |
| **Crystal bat** | 16x16 | made | Glows cyan; only fully visible in lantern light | Lantern reveals it; boomerang or sword |
| **Fog wisp** | 16x16 | made | Fades in and out of the fog; drifts toward the boys | Can only be hit while the lantern light is on it |
| **Storm puff** | 24x24 | planned | Small grumpy cloud that floats and fires small zap bolts | Shield reflects the bolts back at it |

### Where they appear
| Area | Enemies | Boss |
|------|---------|------|
| Pinebrook Village | None (safe zone) | — |
| Whispering Woods | Slime, Thorn snapper | — |
| Hero's Shrine trial room | Slime (2–3, sword tutorial) | — |
| **Thornroot Hollow (D1)** | Slime, Thorn snapper, Puffshroom | King Croakwart |
| Lighthouse Hill & Firefly Meadow | Slime, Dusk bat (evening) | — |
| Farm fields | Slime (a few) | — |
| Pebble Cove (optional) | Slime, Dusk bat (evening); harmless crabs and seagull | — |
| Morty's lookout (optional) | Dusk bat, Slime, a few Gloom puffs near the telescope | — |
| Glimmer Lake | Slime, Dusk bat | — |
| **Gloomstone Mines (D2)** | Gloom slime, Rock beetle, Crystal bat | Rocktopus |
| Foggy Pass | Gloom slime, Fog wisp, Rock beetle | — |
| Foggy Peak (dark, below the Cloud Tower) | Gloom slime, Fog wisp | — |
| **Morty's Cloud Tower (D3)** | Gloom slime, Fog wisp, Storm puff, Crystal bat | Gloom Knight (mid-boss), Morty Muks |

Item-teaching enemies: Thorn snapper (boomerang, D1), Rock beetle (bombs, D2),
Fog wisp (lantern, Foggy Peak), Storm puff (shield reflect, D3).

---

## Gating rules (must always hold)
- No dungeon can be entered without the Sword **and** Shield.
- No dark area can be entered without the Lantern.
- Dungeon 2 needs `d1_cleared` and `has_lantern`.
- Dungeon 3 needs `d2_cleared`, `has_bombs` and `has_lantern`.
- Every puzzle must be solvable with items the player is guaranteed to have at that point.
- Optional areas (Pebble Cove, Morty's lookout) use only the sword, shield and boomerang,
  except one bomb secret in the cove (a reason to come back after Dungeon 2). The farm
  fields need nothing but Oliver's dash.
- The farm fields and lookout are dead ends with no door on their cliff edges. The cove's only
  open edges are the hill's bridge, the lookout's and the beach down to Firefly Meadow.

---

## Sequel seeds
Small details to plant in this game. The plan for all three games is in `docs/TRILOGY.md`.

- A painting in Grandpa Bramble's house of young Grandpa with a pirate friend.
- Grandpa's rambling stories sometimes mention "Old Squall."
- An old rowboat tied to a little dock in Pebble Cove, just east of the lighthouse, that
  Grandpa won't talk about. Carved initials hint at Grandpa and his pirate friend.
- Morty's lookout telescope: on a clear evening it shows a faint pirate-ship shape far out
  at sea. No gameplay.
- At the very end, a hint that something in the Gloom is still stirring.

### Post-credits scene
- After the festival, the boys and Morty watch his fireworks from the lighthouse.
- The lighthouse beam sweeps the sea and lights up a tattered pirate ship far out on the
  water. It disappears into the fog.
- Pip finds a glowing, wave-shaped piece of an old compass stuck in the lighthouse lamp.
- Grandpa goes quiet: "I haven't seen that in fifty years."
- "To be continued..."
