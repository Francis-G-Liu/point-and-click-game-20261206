# The Cartographer's Flood

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun bounty **best-point-and-click-game-20261206-2000**, by [Francis-G-Liu](https://github.com/Francis-G-Liu).

A storm, a drowned archive, and a ferry feeling her way through the fog. You are **Wren**, apprentice cartographer. The signal tower's lens lies in three pieces somewhere in the flooded archive, and the dawn ferry *Moth* needs its light before first light. Find the shards, mend the lens, and choose how she comes home: the great fog bell, or the signal light.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080/
```

The game is static files with no network requests: every script, sound and picture is drawn or synthesized by the code under `game/`.

## How to play

- **Click** a glowing place to walk there and touch it. The cursor names what will answer.
- **Click an item** in the satchel, then a place, to use it. Click two items together to combine them.
- **Double-click** to hurry. **Tab / arrows + Enter** play by keyboard. **H** asks for a hint, **M** mutes.
- The objective line at the top always knows the next step; after 45 quiet seconds the game pulses around it.

## The night's work

Seven painted scenes — the archive hall, the vault, the drowned stair, the boathouse, the observatory roof, the signal tower and the dawn dock — linked by one chain of repairs: take the copper key, open the storm drawer, learn where the shards fell, read the master chart and turn the vault safe to Whale–Gull–Anchor, light the boathouse lamp, oil the rusted sluice and drain the stair, free the second shard and the wrench, unbolt the observatory hatch, set the star rings and bargain with the crow for the tower key, then seat all three shards in the brass frame. Archivist Odessa remembers what you do — the tea you bring her, the fish you give Miso the cat, the flood log you read, and the choice you make when the water reaches the chart shelves. Five brass stars hide one to a room, for apprentices who look twice. Two endings wait at the top of the tower.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/*.js`, one job per file)
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output and writes `dossier.json` with `vendor/makefun-game.ts`
- `playtest.py` — the maker's automated full playthrough (both endings) and screenshot run

## License

MIT — see [LICENSE](./LICENSE).

---

Built for [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000) · ref=weyfgvzj
