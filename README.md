# BACKLINE — sweep it straight, leave the lane slick for them

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Bounty-Hunter99/backline-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Bounty-Hunter99/backline-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Entry for the make.fun bounty
[Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125).

**8 rinks · 10 ends · 16 stones an end · 1,280 stones · 4 called shots.**

One physical verb with a carried cost: sweeping straightens and
lengthens your stone (curl 1.8 m → 0.4 m), but the polished lane stays
slick for the rest of the end — the opponent's next stone rides your
lane heat for free. Every stone is a decision: sweep hard to save this
shot, or hold the brush so they inherit nothing.

## Play

Open `game/index.html` in desktop Chrome (static, no network), or
`node serve.ts` and open http://localhost:8080.

- `1-4` called shot: DRAW / GUARD / PEEL / FREEZE (stamina + lane-heat cost)
- Arrows aim · `W/S` weight · `A/D` curl
- `SPACE` deliver, hold `SPACE`/mouse to sweep
- `ENTER` next end

Full loop: aim/weight/curl, delivery, stone curl physics, interactive
sweeping that heats a lane grid, collisions and takeouts, an AI skip
that reads and rides your slick lane, end scoring, hammer transfer,
10 ends, and an 8-rink tournament ladder with 16 rival skips.

## Layout

- `game/` — the static game (56 source modules under `game/js/`)
- `screenshots/` — 4 real gameplay renders, cover first
- `main.ts` + `vendor/makefun-game.ts` — dossier hand-in

## License

MIT — see [LICENSE](LICENSE).
