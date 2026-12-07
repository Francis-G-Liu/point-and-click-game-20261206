# The Clockmaker's Last Hour

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun bounty **best-point-and-click-game-20261206-2000**, by [Francis-G-Liu](https://github.com/Francis-G-Liu).

A storm, a stopped clock, and a mail ship feeling her way through the fog. You are **Noor**, the clockmaker's apprentice. The harbor clock stopped at 11:47 PM, and the mail ship *Petrel* needs the tower's signal by midnight. Mend the gear train, renew the bell rope, and choose how she finds her way home: the great bell, or the quiet harbor light.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080/
```

The game is static files with no network requests: every script, sound and picture is drawn or synthesized by the code under `game/`.

## How to play

- **Click** a hotspot to walk there and touch it. The cursor names what will answer.
- **Click an item** in the satchel, then a place, to use it. Click two items together to combine them.
- **Double-click** to hurry. **Tab / arrows + Enter** play by keyboard. **H** asks for a hint, **M** mutes.
- The objective line at the top always knows the next step; after 45 quiet seconds the game pulses around it.

## The night's work

Five painted scenes — the workshop, the gear room, the cellar, the belfry and the dawn dock — linked by one chain of repairs: lever the stuck drawer for the brass key, gather the cellar spares, light the lantern, oil the rusted bolt before the wrench, fit the spare cog, set the sun–moon–star dials upright, and renew the frayed bell rope (bind the splice with copper wire if you want it to outlast storms). Master Elian remembers what you do: the tea you bring him, the fish you give Pico the cat, the logbook page you read. Two endings wait at midnight.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/*.js`, one job per file)
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output and writes `dossier.json` with `vendor/makefun-game.ts`
- `playtest.py` — the maker's automated full playthrough and screenshot run

## License

MIT — see [LICENSE](./LICENSE).

---

Built for [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000) · ref=weyfgvzj
