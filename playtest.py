#!/usr/bin/env python3
"""Playtest + screenshot capture for The Last Ferry Bell v5.

Drives the real game with real clicks through all three acts and the
epilogue: the reeds bottle (hidden hotspot), keyboard-only play (Tab
focus + Enter), inventory drag-and-drop, the idle-hint clock and Hint
button, the three causal chains with their refusals, the beacon climax,
the epilogue farewells, and the ending card's choice echoes. v5 adds:
reader settings (large text, calmer motion) by button and key, a
specific wrong-tool refusal, second-level conversation topics, the
lighthouse memory room with its four keepsakes, and both endings —
stay for the jetty lamp (the keeper's dawn) on the main run, then let
her go (home water) on a chapter replay. Also asserts dialogue
fast-forward, double-click hurry, chapter bookmarks, and two
memory-branch replays.
Run: PYTHONPATH=~/workspace/makefun/.pylibs python3 playtest.py
"""
import os

from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8125"
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "screenshots")

# hotspot click centres, from game/src/hotspots.js rects
SPOTS = {
    "brazier": (140, 368), "woodpile": (298, 387), "barrel": (398, 384),
    "board": (502, 303), "cat": (596, 416), "bell": (706, 253),
    "bram": (831, 371), "gangplank": (530, 333), "reeds": (45, 369),
    "sela2": (164, 365), "rag": (360, 370), "crate2": (480, 397),
    "cleat": (624, 402), "lamp": (746, 257), "tiller": (876, 372),
    "gull": (480, 188),
    "rainbarrel": (155, 384), "crate3": (295, 397), "board2": (402, 294),
    "niche": (528, 344), "beacon": (664, 244), "miso3": (554, 424),
    "sela3": (819, 371), "door3": (663, 380),
    "logbook": (208, 328), "photo": (464, 232), "kettle": (655, 344),
    "shelf": (814, 249), "doorout": (917, 359),
    "ferry4": (220, 356), "bramvoice": (148, 283), "miso4": (554, 424),
    "sela4": (819, 371), "beacon4": (664, 244), "jettylamp": (331, 376),
}

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))


def flag(page, name):
    return page.evaluate(f"window.__ferryGame.state.flags.{name}")


def inv(page):
    return page.evaluate("window.__ferryGame.state.inventory.slice()")


def act(page):
    return page.evaluate("window.__ferryGame.state.act")


def dialogue_text(page):
    return page.evaluate("document.getElementById('dialogue-text').textContent")


def busy_or_talking(page):
    return page.evaluate(
        "window.__ferryGame.state.busy || window.__ferryGame.dialogue.active "
        "|| window.__ferryGame.dialogue.topicsOpen || window.__ferryGame.state.player.walking"
    )


def wait_idle(page, timeout=30000):
    page.wait_for_function(
        "!window.__ferryGame.state.busy && !window.__ferryGame.dialogue.active "
        "&& !window.__ferryGame.dialogue.topicsOpen && !window.__ferryGame.state.player.walking",
        timeout=timeout,
    )


def settle(page, timeout_ms=60000):
    """Wait for walking/beats/dialogue to start, then press Space through
    dialogue until the game is idle or topics are open."""
    waited = 0
    while waited < 5000:
        if busy_or_talking(page):
            break
        page.wait_for_timeout(100)
        waited += 100
    waited = 0
    while waited < timeout_ms:
        if page.evaluate("window.__ferryGame.dialogue.topicsOpen"):
            return
        if page.evaluate("window.__ferryGame.dialogue.active"):
            page.keyboard.press("Space")
        elif not busy_or_talking(page):
            return
        page.wait_for_timeout(120)
        waited += 120
    raise TimeoutError("game did not settle")


def canvas_box(page):
    return page.locator("#game-canvas").bounding_box()


def click_spot(page, name, settle_first=True):
    box = canvas_box(page)
    cx, cy = SPOTS[name]
    page.mouse.click(box["x"] + cx, box["y"] + cy)
    page.wait_for_timeout(150)
    if settle_first:
        settle(page)


def hover_spot(page, name):
    box = canvas_box(page)
    cx, cy = SPOTS[name]
    page.mouse.move(box["x"] + cx, box["y"] + cy)
    page.wait_for_timeout(250)


def shoot(page, filename):
    stage = page.locator("#stage").bounding_box()
    strip = page.locator("#inventory-strip").bounding_box()
    clip = {
        "x": stage["x"], "y": stage["y"],
        "width": stage["width"],
        "height": (strip["y"] + strip["height"]) - stage["y"],
    }
    path = os.path.join(SHOTS, filename)
    page.screenshot(path=path, type="jpeg", quality=82, clip=clip)
    size = os.path.getsize(path)
    print(f"shot {filename}: {size} bytes, clip {clip['width']}x{clip['height']:.0f}")
    return size


def pick_topic(page, topic_id):
    page.click(f"#topics-list button[data-topic='{topic_id}']")
    page.wait_for_timeout(150)
    settle(page)


def close_topics(page):
    page.click("#topics-close")
    page.wait_for_timeout(150)
    wait_idle(page)


def main():
    os.makedirs(SHOTS, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1040, "height": 980})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        external = []
        page.on("request", lambda r: external.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith("data:") else None)
        page.goto(BASE)
        page.wait_for_function("window.__ferryGame && window.__ferryGame.dialogue.active", timeout=15000)

        # intro fast-forward test
        page.click("#btn-fastforward")
        page.wait_for_timeout(200)
        page.click("#btn-fastforward")
        page.wait_for_timeout(300)
        check("dialogue fast-forward ends intro", not page.evaluate("window.__ferryGame.dialogue.active"))
        wait_idle(page)
        check("game version is v5", page.evaluate("window.__ferryGame.version") == "v5")

        # reader settings: large text + calmer motion, by button and key
        page.click("#btn-text")
        page.wait_for_timeout(150)
        check("large text on (state + class + size)",
              page.evaluate("window.__ferryGame.state.textLarge") is True
              and page.evaluate("document.body.classList.contains('text-large')") is True
              and page.evaluate("getComputedStyle(document.getElementById('dialogue-text')).fontSize") == "21px")
        page.keyboard.press("t")
        page.wait_for_timeout(150)
        check("T key restores normal text", page.evaluate("window.__ferryGame.state.textLarge") is False)
        page.click("#btn-motion")
        page.wait_for_timeout(150)
        check("calmer motion on (state + button label)",
              page.evaluate("window.__ferryGame.state.reduceMotion") is True
              and "calm" in page.evaluate("document.getElementById('btn-motion').textContent"))
        page.keyboard.press("m")
        page.wait_for_timeout(150)
        check("M key restores full motion", page.evaluate("window.__ferryGame.state.reduceMotion") is False)

        # refusal: bell with cold hands
        click_spot(page, "bell")
        check("bell refuses cold hands (tolls still 0)", flag(page, "tolls") == 0)
        check("firstTouch recorded as bell", flag(page, "firstTouch") == "bell")

        # hidden hotspot: the bottle in the reeds
        click_spot(page, "reeds")
        check("reeds bottle found (easter egg)", flag(page, "bottleFound") is True)
        check("reeds does not steal firstTouch", flag(page, "firstTouch") == "bell")

        # keyboard-only play: Tab cycles focus to the kindling pile, Enter takes it
        page.keyboard.press("Tab")
        page.keyboard.press("Tab")
        page.wait_for_timeout(200)
        preview = page.evaluate("document.getElementById('hover-preview').textContent")
        check("Tab focus lands on kindling pile", "Kindling" in preview, preview)
        page.keyboard.press("Enter")
        settle(page)
        check("Enter activated focused hotspot (kindling taken)", "kindling" in inv(page))

        # Act I chain
        click_spot(page, "barrel")
        check("took dried fish", "fish" in inv(page))
        # specific wrong tool: fish on the brazier earns its own refusal
        page.click(".inv-item[data-item='fish']")
        page.wait_for_timeout(150)
        click_spot(page, "brazier")
        check("fish on brazier refused by name (kindling not laid)",
              not flag(page, "kindlingLaid") and "not kindling" in dialogue_text(page),
              dialogue_text(page)[:60])
        click_spot(page, "brazier")
        check("kindling laid", flag(page, "kindlingLaid"))
        click_spot(page, "brazier")
        check("brazier lit", flag(page, "fireLit"))
        check("lit before Bram asked (memory branch)", flag(page, "litBeforeAsked") is True)
        click_spot(page, "brazier")
        check("hands warmed", flag(page, "handsWarm"))

        # cover shot: Bram's memory line up, Wren beside him, bell hovered
        # with its label, brazier lit, ferry waiting across the water,
        # inventory flint+fish
        box = canvas_box(page)
        cx, cy = SPOTS["bram"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        page.wait_for_function("window.__ferryGame.dialogue.active", timeout=15000)
        seen_memory = False
        for _ in range(40):
            if "bell first" in dialogue_text(page):
                seen_memory = True
                break
            if page.evaluate("window.__ferryGame.dialogue.topicsOpen"):
                break
            page.keyboard.press("Space")
            page.wait_for_timeout(110)
        check("Bram remembers first touch (bell)", seen_memory)
        page.wait_for_timeout(900)
        hover_spot(page, "bell")
        check("verb badge shows on bell hover",
              page.evaluate("document.getElementById('cursor-badge').classList.contains('visible')"))
        size = shoot(page, "1-cover.jpg")
        check("cover <= 256KiB", size <= 262144, f"{size} B")
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        has_bottle_topic = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='bottle']\")")
        check("bottle topic unlocked for Bram", has_bottle_topic)
        pick_topic(page, "bottle")
        check("Bram bottle told (second level armed)", flag(page, "bramBottleTold") is True)
        has_eknot = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='eknot']\")")
        check("second-level topic: E. and the knot", has_eknot)
        pick_topic(page, "eknot")
        pick_topic(page, "knot")
        check("knot tied via topic", flag(page, "knotTied"))
        close_topics(page)

        # drag-and-drop: drag the fish onto Miso
        fish_el = page.locator(".inv-item[data-item='fish']").bounding_box()
        box = canvas_box(page)
        cx, cy = SPOTS["cat"]
        page.mouse.move(fish_el["x"] + 23, fish_el["y"] + 23)
        page.mouse.down()
        page.mouse.move(box["x"] + cx, box["y"] + cy, steps=18)
        page.mouse.up()
        settle(page)
        check("dragged fish onto Miso (fed)", flag(page, "catFed") is True)

        click_spot(page, "board")
        check("timetable read", flag(page, "readBoard"))

        # idle hint: 60s without progress earns Bram's nudge (clock wound back)
        page.evaluate("window.__ferryGame.state.hint.lastProgressAt = window.__ferryGame.state.time - 61")
        page.wait_for_function("window.__ferryGame.dialogue.active", timeout=10000)
        page.wait_for_function("document.getElementById('dialogue-text').textContent.toLowerCase().includes('bell')", timeout=10000)
        hint_text = dialogue_text(page)
        check("idle hint fires after 60s (Bram nudges)", "bell" in hint_text.lower(), hint_text[:60])
        settle(page)
        check("idle hint advanced to level 1", page.evaluate("window.__ferryGame.state.hint.level") == 1)
        # Hint button: next level at once
        page.click("#btn-hint")
        page.wait_for_function("window.__ferryGame.dialogue.active", timeout=10000)
        page.wait_for_timeout(900)
        check("Hint button gives next-level hint", "Three tolls" in dialogue_text(page))
        settle(page)

        # three tolls
        click_spot(page, "bell")
        check("toll 1", flag(page, "tolls") == 1)
        click_spot(page, "bell")
        check("toll 2", flag(page, "tolls") == 2)
        click_spot(page, "bell")
        check("toll 3 + ferry here", flag(page, "tolls") == 3 and flag(page, "ferryHere"))

        # double-click hurry: cross the jetty fast
        box = canvas_box(page)
        page.mouse.dblclick(box["x"] + 120, box["y"] + 470)
        page.wait_for_timeout(120)
        check("double-click sets hurry", page.evaluate("window.__ferryGame.state.player.hurry") is True)
        wait_idle(page)

        # Act II (through the act title card)
        click_spot(page, "gangplank")
        check("aboard (act 2)", act(page) == 2)
        click_spot(page, "gull")
        check("mast gull met (easter egg)", flag(page, "gullMet") is True)
        click_spot(page, "lamp")
        check("lamp refuses without rag (not wiped)", not flag(page, "lampWiped"))
        click_spot(page, "rag")
        check("took rag", "rag" in inv(page))
        click_spot(page, "lamp")
        check("lamp wiped, rag oily", flag(page, "lampWiped") and flag(page, "ragOily"))
        # Sela gives oil because Miso was fed
        box = canvas_box(page)
        cx, cy = SPOTS["sela2"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        check("Sela gave oil (Miso memory payoff)", flag(page, "selaGaveOil") and flag(page, "hasOil"))
        close_topics(page)
        click_spot(page, "lamp")
        check("lamp oiled", flag(page, "lampOiled"))
        click_spot(page, "lamp")
        check("lamp lit", flag(page, "lampLit"))
        # deck shot: lamp burning, Sela's topics open, inventory full
        box = canvas_box(page)
        cx, cy = SPOTS["sela2"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        page.wait_for_timeout(300)
        size = shoot(page, "2-deck.jpg")
        check("deck shot <= 256KiB", size <= 262144, f"{size} B")
        close_topics(page)
        click_spot(page, "tiller")
        check("tiller refuses while moored", not flag(page, "departed"))
        click_spot(page, "cleat")
        check("cleat loose", flag(page, "cleatLoose"))
        click_spot(page, "tiller")
        check("crossed to act 3", act(page) == 3 and flag(page, "arrived"))

        # the lighthouse memory room: four keepsakes, then back out
        click_spot(page, "door3")
        check("entered memory room", page.evaluate("window.__ferryGame.state.scene") == "memory")
        click_spot(page, "logbook")
        check("logbook read (bottle branch fed)", flag(page, "readLogbook") is True)
        click_spot(page, "photo")
        check("photograph seen", flag(page, "sawPhoto") is True)
        click_spot(page, "kettle")
        check("kettle warmed", flag(page, "kettleWarm") is True)
        click_spot(page, "shelf")
        check("lens shelf seen", flag(page, "shelfSeen") is True)
        click_spot(page, "doorout")
        check("back on the shore", page.evaluate("window.__ferryGame.state.scene") == "shore")

        # Act III refusals + chain
        click_spot(page, "beacon")
        check("oily rag refusal (lens not clean)", not flag(page, "lensClean"))
        click_spot(page, "rainbarrel")
        check("rag rinsed", flag(page, "ragRinsed") and not flag(page, "ragOily"))
        click_spot(page, "crate3")
        check("took spare wick", "wick" in inv(page))
        click_spot(page, "crate3")
        check("took parcel", "parcel" in inv(page))
        click_spot(page, "beacon")
        check("lens cleaned", flag(page, "lensClean"))
        click_spot(page, "beacon")
        check("wick fitted", flag(page, "wickFitted"))
        click_spot(page, "beacon")
        check("beacon oiled", flag(page, "beaconOiled"))
        click_spot(page, "beacon")
        check("wind refusal (beacon not lit)", not flag(page, "beaconLit"))
        click_spot(page, "niche")
        check("storm lantern lit + carried", flag(page, "lanternLit") and "lantern" in inv(page))
        click_spot(page, "miso3")
        check("Miso stowaway present (catFed)", flag(page, "catFed"))
        # Sela: parcel return
        box = canvas_box(page)
        cx, cy = SPOTS["sela3"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        pick_topic(page, "parcel")
        check("parcel returned, token received", flag(page, "parcelReturned") and "token" in inv(page))
        has_sister = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='sister']\")")
        has_elog = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='elogbook']\")")
        check("second-level topics: sister + logbook", has_sister and has_elog)
        pick_topic(page, "elogbook")
        pick_topic(page, "sister")
        pick_topic(page, "fire")
        close_topics(page)
        # light the beacon; shot 4 at the climax (beam sweeping, Wren at
        # the beacon, Miso on the steps, Sela in frame)
        box = canvas_box(page)
        cx, cy = SPOTS["beacon"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        page.wait_for_function("window.__ferryGame.state.flags.beaconLit", timeout=30000)
        page.wait_for_function("document.getElementById('dialogue-text').textContent.length > 60", timeout=15000)
        hover_spot(page, "beacon")
        size = shoot(page, "4-beacon.jpg")
        check("beacon shot <= 256KiB", size <= 262144, f"{size} B")
        settle(page)
        check("epilogue reached (act 4)", act(page) == 4 and flag(page, "epilogue"))

        # Epilogue farewells
        click_spot(page, "bramvoice")
        check("Bram farewell heard across water", flag(page, "heardBramFarewell") is True)
        box = canvas_box(page)
        cx, cy = SPOTS["sela4"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        check("Sela farewell heard", flag(page, "heardSelaFarewell") is True)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        pick_topic(page, "bothlights")
        close_topics(page)
        click_spot(page, "miso4")
        check("Miso farewell heard", flag(page, "heardMisoFarewell") is True)
        click_spot(page, "ferry4")
        check("ferry farewell heard", flag(page, "ferryFarewell") is True)
        page.wait_for_timeout(1500)
        # the choice: watching her again asks how the night ends
        box = canvas_box(page)
        cx, cy = SPOTS["ferry4"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        for _ in range(120):
            if page.evaluate("!document.getElementById('choice-panel').hidden"):
                break
            if page.evaluate("window.__ferryGame.dialogue.active"):
                page.keyboard.press("Space")
            page.wait_for_timeout(120)
        check("ending choice offered", flag(page, "choiceOffered") is True)
        page.wait_for_timeout(400)
        size = shoot(page, "3-epilogue.jpg")
        check("epilogue shot <= 256KiB", size <= 262144, f"{size} B")
        # stay: light the jetty lamp, then let her go into the keeper's dawn
        page.click("#btn-choice-stay")
        page.wait_for_timeout(200)
        settle(page)
        check("stayed for the last task", flag(page, "endingChoice") == "stay")
        click_spot(page, "jettylamp")
        check("jetty lamp lit, last task done", flag(page, "jettyLampLit") and flag(page, "lastTaskDone"))
        box = canvas_box(page)
        cx, cy = SPOTS["sela4"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        has_fourth = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='fourthlight']\")")
        check("Sela topic: the fourth light", has_fourth)
        pick_topic(page, "fourthlight")
        close_topics(page)
        click_spot(page, "ferry4")
        page.wait_for_function("!document.getElementById('ending').hidden", timeout=20000)
        check("ferry gone, ending shown", flag(page, "ferryGone") is True)
        check("stay ending title", page.evaluate("document.getElementById('ending-title').textContent") == "The keeper’s dawn")
        ending_text = page.evaluate("document.getElementById('ending-lines').textContent")
        check("ending card shows motif", "Warmth. Rope. Bell. Light. Home." in ending_text)
        check("stay ending lines: fourth light", "one to stay by" in ending_text)
        echoes = page.evaluate("document.getElementById('ending-echoes').textContent")
        check("choice echoes: fed Miso", "You fed Miso" in echoes)
        check("choice echoes: read small print", "You read the small print" in echoes)
        check("choice echoes: lit before asked", "You lit the fire before Bram asked" in echoes)
        check("choice echoes: parcel carried", "sister’s parcel" in echoes)
        check("choice echoes: logbook read", "keepers’ logbook" in echoes)
        check("choice echoes: stayed", "you stayed for one last task" in echoes)

        # chapters: epilogue bookmark, then Act II with memory preserved
        page.click("#btn-ending-chapters")
        page.wait_for_timeout(300)
        page.click("#chapters-list button[data-chapter='4']")
        page.wait_for_timeout(400)
        check("chapter jump to epilogue", act(page) == 4 and flag(page, "beaconLit"))
        check("epilogue preset resets the choice", flag(page, "endingChoice") is None and not flag(page, "jettyLampLit"))
        # the other ending: let her go at once, by keyboard
        click_spot(page, "ferry4")
        box = canvas_box(page)
        cx, cy = SPOTS["ferry4"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        for _ in range(120):
            if page.evaluate("!document.getElementById('choice-panel').hidden"):
                break
            if page.evaluate("window.__ferryGame.dialogue.active"):
                page.keyboard.press("Space")
            page.wait_for_timeout(120)
        page.keyboard.press("Enter")
        for _ in range(160):
            if page.evaluate("!document.getElementById('ending').hidden"):
                break
            if page.evaluate("window.__ferryGame.dialogue.active"):
                page.keyboard.press("Space")
            page.wait_for_timeout(120)
        check("cross ending by keyboard (Enter on focused choice)",
              flag(page, "endingChoice") == "cross" and flag(page, "ferryGone") is True)
        check("cross ending title", page.evaluate("document.getElementById('ending-title').textContent") == "Home water")
        echoes2 = page.evaluate("document.getElementById('ending-echoes').textContent")
        check("cross echoes: let her go", "you let her go" in echoes2)
        page.click("#btn-ending-chapters")
        page.wait_for_timeout(300)
        page.click("#btn-chapters")
        page.wait_for_timeout(300)
        page.click("#chapters-list button[data-chapter='2']")
        page.wait_for_timeout(400)
        check("chapter jump to act 2", act(page) == 2)
        check("memory preserved across chapter jump", flag(page, "catFed") and flag(page, "readBoard") and flag(page, "bottleFound") and flag(page, "readLogbook"))
        check("act 2 preset: ferry here, lamp not yet lit", flag(page, "ferryHere") and not flag(page, "lampLit"))

        check("no page errors", len(errors) == 0, "; ".join(errors[:3]))
        check("no external requests", len(external) == 0, "; ".join(external[:3]))

        # --- memory replay A: cat first ---
        page.reload()
        page.wait_for_function("window.__ferryGame && window.__ferryGame.dialogue.active", timeout=15000)
        settle(page)
        click_spot(page, "cat")
        check("replay A: petted Miso first", flag(page, "firstTouch") == "cat" and flag(page, "catPetted"))
        box = canvas_box(page)
        cx, cy = SPOTS["bram"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        seen = False
        for _ in range(30):
            if "Miso first" in dialogue_text(page):
                seen = True
            if page.evaluate("window.__ferryGame.dialogue.topicsOpen"):
                break
            page.keyboard.press("Space")
            page.wait_for_timeout(110)
        check("replay A: Bram recalls Miso first", seen)
        close_topics(page)

        # --- memory replay B: timetable first unlocks quote topic ---
        page.reload()
        page.wait_for_function("window.__ferryGame && window.__ferryGame.dialogue.active", timeout=15000)
        settle(page)
        click_spot(page, "board")
        check("replay B: read timetable first", flag(page, "firstTouch") == "board" and flag(page, "readBoard"))
        box = canvas_box(page)
        cx, cy = SPOTS["bram"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        has_quote = page.evaluate("!!document.querySelector(\"#topics-list button[data-topic='timetable']\")")
        check("replay B: timetable topic unlocked", has_quote)
        close_topics(page)

        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} assertions passed")
    if passed != len(results):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
