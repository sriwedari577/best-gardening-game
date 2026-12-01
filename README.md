[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sriwedari577/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sriwedari577/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Meadowbrook Garden

An original gardening game: tend 12 beds through four seasons, plant five
original crops on different schedules, water soil that dries between days,
and harvest for coins. In-season crops grow faster and yield more, so every
planting is a choice between now and what the season rewards. No libraries,
no network: every plant is drawn from canvas shapes and every sound is
synthesised with WebAudio.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step.

- **Mouse** — select seeds, plant, water, harvest, buy, sell, End Day
- **1–5** — select a seed · **W** — watering can · **H** — harvest basket
- **B** — buy selected seed · **S** — sell all harvest · **E** — end day
- **P** — pause · **R** — restart · **M** — mute

## The garden

- 5 crops: Sunberry, Moonmelon, Ember Chili, Frost Pea, Star Carrot — costs
  4–12 coins, grow times 2–4 days, different yields and sell prices.
- Watering sets soil moisture to 100; it dries about 34 a day and carries
  between days. Dry plots stall and show cracks; rain re-wets every bed.
- Seasons: Spring, Summer, Autumn, Winter, 5 days each. In-season crops
  grow 1.5× and yield +1 (★ BEST); out-of-season crops grow 0.5× (POOR).
- Goal: earn 500 coins, then keep playing endlessly as Garden Master.

## Layout

- `game/index.html` — the page and canvas
- `game/main.js` — boot, screens, actions, seeded RNG
- `game/config.js` — palette, layout, tuning
- `game/crops.js` — crop data, growth stages, season fit
- `game/beds.js` — the 12-plot grid, moisture, overnight growth
- `game/seasons.js` — calendar, weather, season strip
- `game/inventory.js` — coins, seed stocks, harvest basket
- `game/input.js` — keyboard and mouse routing
- `game/render.js` — all drawing: beds, plants, gardener, HUD
- `game/sounds.js` — synthesised WebAudio effects
- `game/shots.js` — deterministic staged screenshot states

## Screenshots

The four images in `screenshots/` are unedited renders of this code,
captured headlessly at 1280×720 with `?shot=<name>&seed=7`, so each renders
the same frame on every run.

## Hand-in

`main.ts` at the repository root copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the kit's
`vendor/makefun-game.ts`. Outside the grader, run:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
