# 🌻 Sunpetal Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Andy74453533/makefun-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Andy74453533/makefun-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A cozy little gardening game built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun).

## The game

Spring lasts 10 days. Till the beds, plant six kinds of seed, keep the soil
damp, chase the weeds away — and sell your harvest before the season ends.
Reach **150 coins** to hit the season goal.

- **6 crops on different schedules** — fast radishes fund slow pumpkins;
  sunflowers pay a little less but bring the bees.
- **Water that carries between days** — soil holds up to 2 moisture; a crop
  only grows at dawn if its bed is damp. Rain waters every bed for free.
- **Real choices** — what you plant now is what the season rewards, and a
  dry spell wilts a thirsty crop in two days.
- **A season calendar on screen** — all 10 days with the weather forecast,
  so you can plan around the rain.
- **Seed shop + harvest basket** — buy seeds, pick ripe crops, sell the
  basket when it is full.

## How to play

- **Mouse:** click a tool, a seed, or a plot. Click a tilled empty plot with
  the watering can selected to plant the chosen seed; click a planted plot
  to water it.
- **Keys:** `1` hoe · `2` watering can · `3` harvest basket ·
  `4–9` pick a seed · `Space` end the day · `M` mute.
- **Goal:** earn 150 coins before Day 10 ends.

## Play it

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No build step, no network — plain static files.

## Layout

- `game/` — the playable game (`index.html` + `src/`: config, garden rules,
  input, renderer, sound, screenshot staging)
- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 4 real renders of the game's own code
- `shots.json` — the `?shot=` scenes each screenshot was taken from

## License

MIT — see [LICENSE](LICENSE).
