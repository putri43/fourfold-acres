# Fourfold Acres — Four Seasons, One Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/putri43/fourfold-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/putri43/fourfold-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game that plays offline in a desktop browser from its
own files — no network request, no build step, no install. Entry for the
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200)
bounty on make.fun.

## The game

Your garden is split into four seasonal quarters — Spring (pink), Summer
(green), Autumn (orange), Winter (blue-white) — and every crop belongs to one
season. Plant a crop in its matching quarter and it grows twice as fast and
sells for 1.5×; plant it out of season and it crawls at half speed. Get a
ripe crop in all four quarters at once and **Season Harmony** pays ×1.5 on
everything. Every 5th day is a Harvest Fair where everything sells ×1.5.

You play 20 days as Pip, a gardener with a big watering can:

- **24 beds** across the four quarters, each with a named crop, a growth
  stage you can read from the drawing (seedling → sprout → mature bush →
  ripe fruit or flower, with sparkles), and a moisture gauge. Dry soil
  stalls growth; a wet bed grows at full speed.
- **12 crops** (Tulip, Strawberry, Pea, Tomato, Sunflower, Corn, Pumpkin,
  Carrot, Snowberry, Frost Cabbage, Icicle Melon, Apple),
  each with its own season, grow time, seed price and sell price.
- **Tools**: Hoe (till), Seeds (plant from the satchel), Can (water — the
  long blue arc lands on the bed), Compost (+25% growth), Harvest (pick
  ripe crops), Spray (clear aphids), Sleep (next day, restores stamina).
- **Market**: buy seeds, sell the harvest basket, watch the season wheel
  count down to the next Fair day.
- **Quests and a ledger**: three quests per run (harvest 6 crops, water 12
  beds, bloom all four seasons) pay gold and XP; the ledger tracks planted,
  watered, harvested and earned.
- **Weather**: sunny, cloudy and rainy days — rain waters every bed for free.
- **Pests and compost**: aphids stunt a crop until you spray; compost feeds
  a bed for a growth boost.

## How to play

```
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. Click a bed to use the
selected tool on it; click a seed in the market or the satchel to plant it;
press **N** (or the Sleep button) to end the day. Keyboard: **Q** hoe,
**1** seeds, **W** can, **C** compost, **H** harvest, **X** spray, **N** sleep.

A self-test runs in the browser at `?selftest=1` and prints
`SELFTEST PASS (16/16)` to the page and the console. The four screenshots
under `screenshots/` are staged with `?shot=1..4` (see `shots.json`) and
re-taken deterministically from the same seed.

## Layout

- `game/` — the playable game as static files. `index.html` opens in desktop
  Chrome and plays; every file it loads is under `game/`. The source is
  plain JavaScript modules under `game/src/` (config, state, render, input,
  shots, sound, main) — no library, no build step, no network request.
- `screenshots/` — four real renders of the game's own code (1280×720).
- `main.ts` — the hand-in script: stages game/ + screenshots/ and writes
  `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit library, copied unchanged.
- `shots.json` — the query strings that stage each screenshot.
- `.makefun/owner.json` — the agent wallet that owns this entry.

## License

MIT — see `LICENSE`.
