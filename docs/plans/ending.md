# The ending: plan (ROADMAP step 20)

The lamp, the Harvest Festival, the credits and the post-credits scene. **Status: approved**
2027-01-01 with the recommended answers to Q1, Q2, Q3 and Q5 (Q4, your credit, waits for step 4). What happens is fixed by STORY.md
("Ending" and "Post-credits scene"); this plan is how.

---

## 1. How it runs

| # | Part | Kind | Where |
|---|------|------|-------|
| 1 | Pip takes the three Glow Stones | a talk | Lighthouse Hill |
| 2 | **The lamp:** the stones go home, the beam turns, the Gloom rolls back | cutscene | the Prologue's map |
| 3 | **The festival:** an evening in the square with everybody there | you play it (Q1) | `pinebrook-festival`, new |
| 4 | **Fireworks:** Morty's show, and the boys arguing over who did the most saving | cutscene | the festival map |
| 5 | **Credits** | scrolling words | night sky |
| 6 | **Post-credits:** the ship, the compass piece, "To be continued..." | cutscene | the Prologue's map |
| 7 | Back to the title; Continue goes on in the village (Q3) | | |

The ending mirrors the opening on purpose. The Prologue starts on the village, pans up to the
lighthouse, and the fog comes down. Part 2 starts on the lighthouse, the fog goes, and the camera
comes down to a bright village.

---

## 2. The parts

### 2.1 Pip

With `d3_cleared` he takes the stones, if the team has all three. Stones 1 and 2 are pickups, so
a team can leave a dungeon without taking one. If one is missing, Pip says which (green: the
Thornroot pond; cyan: the crystal cave), and nothing else happens. He also warns that the festival
comes next. Nothing is lost by going: everything stays open afterwards.

### 2.2 The lamp (about 40 seconds)

Night, Gloom fog over everything. Pip and the boys stand by the lighthouse. The three small gems
rise into the lamp one by one: green, cyan, violet. A pause, and nothing happens. Tanner: "Did you
try turning it on?" Pip turns it on. The beam comes on and sweeps the sea and the valley, and the fog
slides away in front of it. The camera pans down to the village, windows lit. On its first turn the beam goes
straight in at Morty's window, far to the east, and he shouts; from then on it skips him. Caption: "One week later..."

### 2.3 The festival (Q1)

`pinebrook-festival`: two screens wide, two tall (40x22, so the whole square and the beach fit),
made from the village square, at night (look C, "lantern night", with look B's supper table):
lantern strings, tents, pumpkins, a pie table, a small stage, lanterns afloat on the sea. Its edges are closed off by
tables and people, so nobody wanders out. No enemies.

- **Grandpa**, by the pies, tells a story that wanders off and nearly mentions Old Squall.
- **Baker, farmer, shopkeeper, Pip** and the hens each have a line or two. The farmer's runaway
  chicken is on the loose, of course.
- **Things to look at:** the pie table (Tanner), the race banner (Oliver), and the festival poster
  with Morty now drawn in properly.
- **Morty** stands at the very edge in his party hat, sure that he's in the way. Talk to him and
  the boys bring him in. That starts the fireworks, so nobody can get stuck.

### 2.4 Fireworks

The crowd looks up. Morty's first rocket fizzles. The second fills the sky. Everybody cheers,
and he doesn't know what to do with his hands. Then the boys: who did the most saving? Tanner
counts blocks, Oliver counts seconds, and they ask Morty. He says: "ME. I did the most
surrendering." Fade to "The End".

### 2.5 Credits

White words scrolling up a night sky, with Morty's fireworks small behind them and the boys
walking along the bottom. Data in `src/data/credits.ts`. About 45 seconds; Interact held runs it
faster, Pause skips it.

Must be named (licences): Gif, Noiracide and Romi (Super Retro World), and the Ranch and Odyssey
packs. Also named, though not required: ArMM1998, Ninja Adventure (Pixel-boy and AAA), the
Jersey 15 font's authors, PixelLab, Phaser and Tiled. A test checks that every author whose
licence asks for credit is in the list. Your own credit: Q4.

### 2.6 After the credits (about 30 seconds)

The boys and Morty watch his last rockets from the lighthouse. The beam sweeps the sea and, for a
moment, lights up a tattered pirate ship; the fog takes it. Pip comes out with something that was
stuck in the lamp: a glowing, wave-shaped piece of an old compass. Grandpa goes quiet: "I haven't
seen that in fifty years." Dark. "To be continued..." And then, in the dark, two small gold eyes
open, look round and close (the Gloom is still stirring).

Skipping the credits doesn't skip this scene; it can be skipped by itself.

---

## 3. What the code needs

- **A talk that starts a cutscene:** `Conversation` gets an `startsCutscene` (done).
- **Talk variants on several flags:** `DIALOGUE_VARIANTS`' `when` takes a list too (Pip's three
  stones).
- **Where a cutscene goes next:** today every cutscene goes on to the World scene. A `CutsceneDef`
  gets `then`: a room and spawn, another cutscene, the credits or the title.
- **New cutscene steps:** fog rolling away, the beam (a turning, see-through cone of light),
  a firework, and a still picture sliding (the ship).
- **Fireworks:** dithered bursts of pixels in ART.md colours, drawn in code like the other
  particles. Pure timing in `systems/fireworks.ts`, numbers in `src/data/fireworks.ts`.
- **CreditsScene**, with pure scrolling in `systems/credits.ts`.
- **Skipping** any part goes to the next one, never past a flag.

No new libraries, no change to the input map.

## 4. Saving

- New flag `lamp_lit` (set when the lamp scene ends); `game_complete` is already listed (set when
  the fireworks end). Both are flags, so **the save version doesn't change**.
- Closing the game: before the lamp scene ends you're back with Pip; during the festival you're
  back at the festival; from the credits on, the game counts as finished.
- A finished save opens in the village, outside Grandpa's house, never in the festival map.

## 5. The valley afterwards (Q3)

Everybody has one new line. The lighthouse lamp glows on Lighthouse Hill. Morty stands in the
village by the market stalls and insists he's only visiting. The dungeons, enemies, pieces of heart and
coins all stay, so anything missed can still be found. Foggy Pass stays foggy (its wisps need the
mist); Pip says some of it is "just weather".

---

## 6. Art

Search the packs first, as always. Already in the game: stalls, lamps, cobble, every character,
Morty's `happy` and `cast-spell`, the three gems, the fog, the wizard hats.

| Asset | Source |
|-------|--------|
| Lantern strings, floating lanterns | no good match (the Odyssey strings are oriental): hand-painted, lit by `glow` objects |
| Stage, flags | Desert pack `tileset_C` (plank stage) and `tileset_B` (flag banners) |
| Tents, supper table, benches, lamp posts, notice board | Market pack `tileset_B` and `C` |
| Pumpkins, crates, pies | Ranch (pumpkin), Exterior `tileset_1` 189, and the pantry's Market and Exterior pieces |
| Morty's party hat | his own hat in harvest orange (the one in his attic with the tag on), `assets-source/objects/festival/hat.py` |
| The beam, fireworks | code |
| Tattered pirate ship | no match (only a motor boat): PixelLab, a dark shape about 64x48 |
| Compass piece | PixelLab or hand-painted, 16x16, with a glow |

Three mock-ups of the festival square come before its map, for you to pick from. PixelLab: two
small pictures, a few generations.

No sound: music and effects are step 22.

---

## 7. Build order (each step its own pull request)

1. (Done 2027-01-01) Talks that start a cutscene, variants on several flags, and **the lamp**:
   Pip's check, the beam, the fog rolling back. Until step 2 the scene ends back beside Pip.
2. (Done 2027-01-01) Cutscenes that lead on (`then`) and **the festival map:** the "One week later..." caption and
   Pip's warning, mock-ups, the map, everybody's lines. Until step 3 Morty's talk only brings him onto the stage,
   then the boys are back in the village, and Pip can take them to the festival again.
3. **Fireworks** and the scene with the boys' argument.
4. **Credits**, with the licence test.
5. **Post-credits:** the ship, the compass piece, the eyes.
6. **Afterwards:** the finished save, the new lines, Morty in the village, Grandpa's painting (Q5).
7. Docs, and a playthrough of the ending on PC and a phone.

---

## 8. Questions

| # | Question | Recommended |
|---|----------|-------------|
| Q1 | Do you walk round the festival yourself, or only watch it? | **Walk round it.** It's the reward for the whole game, and it's mostly talking and looking, which already work. Only watching saves about a third of the work. |
| Q2 | Where do the stones go back: outside, seen from the hill, or in a new lighthouse room? | **Outside.** It mirrors the opening, and a lighthouse interior would be a new set of tiles for one short scene. |
| Q3 | After the credits, can you keep playing? | **Yes**, in the village, with a new line from everybody. |
| Q4 | How should your credit read? | **You tell me.** For example "A game by ..." with the name you want, and anyone else to thank. This is on a public website, so a first name or nickname is fine. |
| Q5 | Also hang Grandpa's painting of himself with a pirate friend? It's the one sequel seed in STORY.md that isn't in the game yet. | **Yes**, small, in step 6. |
