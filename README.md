# Tanner & Oliver

A kid-friendly 2D top-down adventure game in the spirit of classic Zelda, starring two best friends who are both 9 years old.

**Play it:** https://wupinstick-lab.github.io/tanner-and-oliver/

_Title is a working title. The final name gets picked before release._

## The story

Grumpy wizard **Morty Muks** has stolen the three Glow Stones from the Old Lighthouse above the village of Pinebrook, and the Gloom is creeping across the land. Tanner and Oliver set out to get them back.

They find a sword and shield, then a lantern for the dark places, and clear three dungeons on the way to Morty's Cloud Tower.

- **Tanner** is strong and funny. He pushes heavy blocks and hits hard.
- **Oliver** is fast and funny. He dashes and handles timed puzzles.

Swap between the two with one button. Full story, characters, items and quest order are in [`docs/STORY.md`](docs/STORY.md).

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | On-screen joystick |
| Attack | J or Space | Attack button |
| Interact / talk | K or E | Interact button |
| Use item | L | Item button |
| Swap character | Q or Tab | Swap button |
| Dash (Oliver) | Shift | Dash button |
| Pause | Esc or Enter | Pause button |

It works in desktop browsers and on phones and tablets.

## Run it yourself

You need [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the tests (Vitest) |
| `npm run lint` | Type-check and lint |
| `npm run build` | Build the game into `dist/` |
| `npm run preview` | Preview the production build |

## Built with

- [Phaser 4](https://phaser.io) with TypeScript (strict mode)
- [Vite](https://vite.dev) and [Vitest](https://vitest.dev)
- [Tiled](https://www.mapeditor.org) maps (`.tmj`)
- GitHub Pages, deployed by GitHub Actions on every push to `main`
- 320x180 internal resolution with integer scaling and 16x16 tiles

## Project docs

| File | What's in it |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Rules and architecture for working on the code with Claude Code |
| [`docs/STORY.md`](docs/STORY.md) | Story, characters, areas, items and quests |
| [`docs/ART.md`](docs/ART.md) | Art style guide and color palettes |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Step-by-step build plan |
| [`docs/TRILOGY.md`](docs/TRILOGY.md) | Ideas for sequels |

## Status

The engine is in place: movement, character swapping, touch controls, combat, dialogue, rooms, items, saving, Tanner's block pushing, Oliver's dash, darkness and the lantern. The prologue and the first quest are playable. The three dungeons, music and the ending are still to come. See the roadmap for details.

## Credits and licenses

- Characters, bosses and most new art were made with [PixelLab](https://pixellab.ai) and hand-edited.
- Third-party tilesets, fonts and sound packs, with their licenses and required credits, are listed in [`public/assets/LICENSES.md`](public/assets/LICENSES.md).
- Some packs by Redshrike and Buch are CC-BY 3.0 and need credit in the in-game credits.

## License

The code license has not been chosen yet. Until one is added, all rights are reserved.
