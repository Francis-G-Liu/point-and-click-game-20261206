#!/usr/bin/env python3
"""Playtest + screenshot capture for The Last Ferry Bell v3.

Drives the real game with real clicks through all three acts:
Act I (fish, kindling, fire, warm hands, Miso, Bram's memory + knot,
three tolls), Act II aboard (rag, lamp chain, cleat, tiller, crossing),
Act III ashore (rinse, wick, parcel, lens, oil, wind refusal, lantern,
beacon, ending). Also asserts refusals, dialogue fast-forward, double-click
hurry, chapter bookmarks, and two memory-branch replays.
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
    "bram": (831, 371), "gangplank": (530, 333),
    "sela2": (164, 365), "rag": (360, 370), "crate2": (480, 397),
    "cleat": (624, 402), "lamp": (746, 257), "tiller": (876, 372),
    "rainbarrel": (155, 384), "crate3": (295, 397), "board2": (402, 294),
    "niche": (528, 344), "beacon": (664, 244), "miso3": (554, 424),
    "sela3": (819, 371),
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


def advance_dialogue(page, max_presses=80):
    """Press Space until dialogue ends or topics open."""
    for _ in range(max_presses):
        topics = page.evaluate("window.__ferryGame.dialogue.topicsOpen")
        if topics:
            return
        active = page.evaluate("window.__ferryGame.dialogue.active")
        busy = page.evaluate("window.__ferryGame.state.busy")
        if not active and not busy:
            return
        page.keyboard.press("Space")
        page.wait_for_timeout(110)
    raise TimeoutError("dialogue did not finish")


def canvas_box(page):
    return page.locator("#game-canvas").bounding_box()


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

        # refusal: bell with cold hands
        click_spot(page, "bell")
        check("bell refuses cold hands (tolls still 0)", flag(page, "tolls") == 0)
        check("firstTouch recorded as bell", flag(page, "firstTouch") == "bell")

        # Act I chain
        click_spot(page, "barrel")
        check("took dried fish", "fish" in inv(page))
        click_spot(page, "woodpile")
        check("took kindling", "kindling" in inv(page))
        click_spot(page, "brazier")
        check("kindling laid", flag(page, "kindlingLaid"))
        click_spot(page, "brazier")
        check("brazier lit", flag(page, "fireLit"))
        check("lit before Bram asked (memory branch)", flag(page, "litBeforeAsked") is True)
        click_spot(page, "brazier")
        check("hands warmed", flag(page, "handsWarm"))

        # cover shot: Bram's first talk (memory line up), Wren beside him,
        # bell hovered with its label, brazier lit, inventory flint+fish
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
        page.wait_for_timeout(500)
        hover_spot(page, "bell")
        check("verb badge shows on bell hover",
              page.evaluate("document.getElementById('cursor-badge').classList.contains('visible')"))
        size = shoot(page, "1-cover.jpg")
        check("cover <= 256KiB", size <= 262144, f"{size} B")
        settle(page)
        close_topics(page)

        # read the timetable, then feed Miso
        click_spot(page, "board")
        check("timetable read", flag(page, "readBoard"))
        click_spot(page, "cat")
        check("Miso fed", flag(page, "catFed"))

        # Bram topics shot (knot + Miso verdict + timetable quote)
        box = canvas_box(page)
        cx, cy = SPOTS["bram"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        settle(page)
        page.wait_for_function("window.__ferryGame.dialogue.topicsOpen", timeout=15000)
        page.wait_for_timeout(300)
        size = shoot(page, "2-bram.jpg")
        check("bram shot <= 256KiB", size <= 262144, f"{size} B")
        pick_topic(page, "knot")
        check("knot tied via topic", flag(page, "knotTied"))
        pick_topic(page, "miso")
        close_topics(page)

        # three tolls; shot 3 during the second toll's rings
        click_spot(page, "bell")
        check("toll 1", flag(page, "tolls") == 1)
        box = canvas_box(page)
        cx, cy = SPOTS["bell"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        page.wait_for_function("window.__ferryGame.state.fx.tollWaveT > 0.32", timeout=20000)
        size = shoot(page, "3-bell.jpg")
        check("bell shot <= 256KiB", size <= 262144, f"{size} B")
        settle(page)
        check("toll 2", flag(page, "tolls") == 2)
        click_spot(page, "bell")
        check("toll 3 + ferry here", flag(page, "tolls") == 3 and flag(page, "ferryHere"))

        # double-click hurry: cross the jetty fast
        box = canvas_box(page)
        page.mouse.dblclick(box["x"] + 120, box["y"] + 470)
        page.wait_for_timeout(120)
        check("double-click sets hurry", page.evaluate("window.__ferryGame.state.player.hurry") is True)
        wait_idle(page)

        # Act II
        click_spot(page, "gangplank")
        check("aboard (act 2)", act(page) == 2)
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
        click_spot(page, "tiller")
        check("tiller refuses while moored", not flag(page, "departed"))
        click_spot(page, "cleat")
        check("cleat loose", flag(page, "cleatLoose"))
        click_spot(page, "tiller")
        check("crossed to act 3", act(page) == 3 and flag(page, "arrived"))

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
        pick_topic(page, "fire")
        close_topics(page)
        # light the beacon; shot 4 during the beam sweep (full scene,
        # Wren beside the beacon, Sela + Miso in frame, no dialogue box)
        box = canvas_box(page)
        cx, cy = SPOTS["beacon"]
        page.mouse.click(box["x"] + cx, box["y"] + cy)
        page.wait_for_function("window.__ferryGame.state.flags.beaconLit", timeout=30000)
        page.wait_for_timeout(450)
        hover_spot(page, "beacon")
        size = shoot(page, "4-shore.jpg")
        check("shore shot <= 256KiB", size <= 262144, f"{size} B")
        settle(page)
        page.wait_for_function("!document.getElementById('ending').hidden", timeout=15000)
        ending_text = page.evaluate("document.getElementById('ending-lines').textContent")
        check("ending card shows motif", "Warmth. Rope. Bell. Light. Home." in ending_text)
        check("ending pays off Miso + token + timetable",
              "Miso sits" in ending_text and "shore token" in ending_text and "23:40" in ending_text)

        # chapters: jump back to Act II, memory preserved
        page.click("#btn-ending-chapters")
        page.wait_for_timeout(300)
        page.click("#chapters-list button[data-chapter='2']")
        page.wait_for_timeout(400)
        check("chapter jump to act 2", act(page) == 2)
        check("memory preserved across chapter jump", flag(page, "catFed") and flag(page, "readBoard"))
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
