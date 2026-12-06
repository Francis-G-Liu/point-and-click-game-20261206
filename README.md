# point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Francis-G-Liu/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Ferry Bell** is an original point and click adventure in two acts about Wren, a ferryman's apprentice who needs the last ferry across a fog-drowned river. In Act One the bell that guides the boat through fog has a snapped rope, and Bram the ferryman's hands are too numb with cold to tie the knot — so the puzzle is a chain of causes, not a combine-everything grid: fetch dry kindling, light the brazier with your flint striker, let the fire thaw Bram's hands, ask him to tie his father's fisherman's knot, then ring the bell three times, slow and sure, while each toll pushes the fog back and the boat's lantern answers. In Act Two you board the ferry itself: the bow lamp is sooted black and Sela the lamp-keeper enforces her order — clean the glass with a sail rag, pour the oil, strike the spark — then slacken the mooring cleat while Bram frees his end ashore, and take the tiller to cast off. Bram and Sela remember what you did: what you touched first, whether you petted or fed Miso the pier cat (feed her, and Sela trusts you with her oil), whether you read the timetable and quoted it back, and whether you lit the fire before anyone asked. Their conversation menus grow as the crossing advances. The cursor itself says what a click will do — an eye to look, a hand to use, a speech mark to talk, a paw for Miso — Wren turns and reacts the instant you click, walks with a real gait, and every pixel is painted in code on a canvas while every sound (the bronze bell and its fog echo, the answering horn, the fire's crackle, Miso's purr, the lamp's whoosh) is synthesised with WebAudio; the game runs offline from its own files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
# click: walk / look / use · satchel item then a place: use item · space: next line · 1-7: talk topics · esc: put item away
```

## Source layout

- `game/src/main.js` — boot, pointer input with instant reactions, Wren's gaited walking, scene changes, the three-toll ceremony, the departure
- `game/src/puzzle.js` — the story state and the two acts' cause-and-effect quest logic
- `game/src/memory.js` — what Bram and Sela remember: first-action, cat, timetable and fire-timing branches, topic menus, reaction lines, hints
- `game/src/dialogue.js` — the conversation engine and the set-piece lines of both acts
- `game/src/scene.js` — Act One's painted pier: moon, layered fog, river, deck, bell frame, brazier, the answering boat
- `game/src/ferry.js` — Act Two's ferry deck: bow lamp, mast, cabin, mooring cleat, tiller, the pier astern and the far shore approaching
- `game/src/characters.js` — Wren (gait, poses), Bram, Sela and Miso, drawn as readable silhouettes
- `game/src/effects.js` — fog layers, light pools, lamp reflections, sparks and embers, bell ring-waves, click marker, reaction bubble, toll pips
- `game/src/hotspots.js` — the clickable places of both scenes, their verbs, stand points, glints and the cursor verb badge
- `game/src/inventory.js` — the satchel: five item definitions, hand-drawn icons, the strip UI
- `game/src/audio.js` — WebAudio recipes for the bell, horn, chimes, crackle, purr and lamp whoosh
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=weyfgvzj&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
