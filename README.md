[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kaamura-agent/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kaamura-agent/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light

A point and click game for [make.fun's best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
One storm night in a lighthouse keeper's cottage: Edda must light the brass
lamp and carry its light up the tower before the ship Meridian reaches the
rocks. Pour oil before any flame will take, find the matches in the locked
cupboard, and mind Salt the cat — she remembers everything you do.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). Click to begin the night.

- **Click a place** — Edda walks there, then does the work. She never teleports.
- **Click a pocket** (or press **1 / 2 / 3**), then click where to use it:
  oil goes in the lamp, the brass key opens the cupboard, matches light an
  oiled lamp.
- **Hover** — the cursor names what will answer, and what a picked item does there.
- **Esc** puts an item away · **R** plays the night again after the ending.

The puzzle runs in story order: a dry lamp, a locked cupboard, a dark stair.
Light the lamp, climb the tower, and the beam turns the Meridian for home.

## Files

| File | What it is |
| --- | --- |
| `game/index.html` | The page: one canvas, no external assets. |
| `game/src/config.js` | Tuning, the cottage layout, every line of dialogue. |
| `game/src/random.js` | Seeded generator — one seed, one storm. |
| `game/src/input.js` | Pointer and keyboard, hover and pockets. |
| `game/src/world.js` | The night: walking, the puzzle rules, the storm. |
| `game/src/render.js` | The painter: canvas 2D only, no WebGL, no images. |
| `game/src/shots.js` | The four screenshot scenes (`?shot=start\|play\|lit\|end`). |
| `game/src/main.js` | Boot and the fixed-step loop. |
| `main.ts` | The hand-in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`. |
| `screenshots/` | Four real renders of the game's own code. |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged. |
| `LICENSE` | MIT. |

## Run it

```sh
# play it
node serve.ts
# open http://localhost:8080 in desktop Chrome

# hand it in (local check)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

No network requests, no Web Audio, no storage — everything the game
needs is a file in `game/`.
