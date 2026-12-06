# point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Ferry Bell** is an original point and click adventure about Wren, a ferryman's apprentice who needs the last ferry across a fog-drowned river. The bell that guides the boat through fog has a snapped rope, and Bram the ferryman's hands are too numb with cold to tie the knot — so the puzzle is a chain of causes, not a combine-everything grid: fetch dry kindling, light the brazier with your flint striker, let the fire thaw Bram's hands, ask him to tie his father's fisherman's knot, then ring the bell three times and wait for the boat to answer. Bram remembers what you have done — whether you saw the rope before he told you, whether you lit the fire unasked, whether Miso the pier cat let you scratch her ear — and his conversation changes because of it. Click to walk and use, hover to see what answers back, click a satchel item then a place to use it, and press Space to move dialogue along. Every pixel is painted in code on a canvas and every sound (the bronze bell, the answering horn, the fire's crackle) is synthesised with WebAudio; the game runs offline from its own files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
# click: walk / look / use · satchel item then a place: use item · space: next line · 1-5: talk topics · esc: put item away
```

## Source layout

- `game/src/main.js` — boot, pointer input, Wren's walking, dialogue flow, the ending sequence
- `game/src/puzzle.js` — the story state and the cause-and-effect quest logic
- `game/src/dialogue.js` — the conversation engine and every spoken line, including Bram's memory variants
- `game/src/scene.js` — the painted pier: moon, fog, river, deck, bell frame, brazier, boat
- `game/src/characters.js` — Wren, Bram and Miso, drawn as readable silhouettes
- `game/src/hotspots.js` — the clickable places, their names and stand points
- `game/src/inventory.js` — the satchel: item definitions, hand-drawn icons, the strip UI
- `game/src/audio.js` — WebAudio recipes for the bell, horn, chimes and fire crackle
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=weyfgvzj&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
