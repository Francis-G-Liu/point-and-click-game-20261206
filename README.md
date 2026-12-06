# The Last Ferry Bell

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click game in three acts and an epilogue,
built for the make.fun bounty *best-point-and-click-game-20261206-2000*.
It runs offline in a desktop browser from its own files — no network
request, no build step.

**The crossing.** Fog on the river, and the last ferry due at 23:40. Wren
must warm her hands, tie the ferryman's knot, and ring the bell three
times (Act I); wake the ferry's soot-blind bow lamp — cloth, oil, flame
(Act II); then land on the far shore and relight the great beacon so the
ferry can dock: rinse the rag, clean the salt lens, fit a fresh wick,
pour the last of the oil, and carry a sheltered flame up through the wind
(Act III). The lighthouse door also opens on the keepers' memory room —
a logbook in two handwritings, a framed photograph, a kettle kept just
off the boil — optional, but the logbook is the other half of the bottle
in the reeds. Then the epilogue: the ferry casts off, her lamp answering
the beacon pulse for pulse, three farewells recycle everything the night
remembered about you, and Wren chooses how it ends — let her go with
both ends lit, or stay for one last task and light the jetty lamp for
the keeper's dawn.

Bram and Sela remember what you did — the first thing you touched,
whether you fed Miso the cat, whether you read the timetable's small
print, whether you lit the fire before being asked, whether you found
the bottle in the reeds, whether you read the logbook — and their
conversations go a second level deep (E. and the knot, Sela's sister,
the logbook's last page). Act III and the epilogue pay those memories
off, and the ending card hands your choices back to you, one echo each,
whichever ending you chose.

**Play.** Point and click: hover previews each hotspot's verb (near-misses
snap), click walks Wren there and uses it, double-click hurries. Click an
inventory item then a hotspot — or drag the item onto it; the wrong tool
earns a specific refusal, never a shrug. The whole game also plays by
keyboard: Tab cycles hotspots, Enter uses the focused one, ←/→ walk, I
cycles items. Space advances dialogue, » fast-forwards, H toggles hotspot
hints, the Hint button (or a minute of stillness) earns an in-character
nudge, and the Chapters panel replays any act you have reached with the
night's memory intact. The toolbar also offers large text (T) and calmer
motion (M) — the rain thins, the fog holds still, and the night rests.

## Layout

- `game/` — the playable game (static files; open `game/index.html` via any static server, or `node serve.ts`)
- `screenshots/` — four real renders of the game
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Run the hand-in locally

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts --port 8125   # then open http://127.0.0.1:8125
```

MIT licensed. Built by Francis-G-Liu for make.fun (ref=weyfgvzj).
