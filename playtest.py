#!/usr/bin/env python3
"""Playtest + screenshot capture for The Last Ferry Bell v2.

Drives the real game with real clicks: Act One (fish, kindling, fire,
feed Miso, Bram's memory, knot, three tolls), Act Two aboard (rag,
Sela's oil, lamp, cleat, tiller, departure), then two memory-branch
replays. Saves the four dossier screenshots and asserts the playthrough.
Run: PYTHONPATH=~/workspace/makefun/.pylibs python3 playtest.py
"""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = "http://localhost:8124"
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "screenshots")

# hotspot click centres, from game/src/hotspots.js rects
SPOTS = {
    "barrel": (388, 339), "woodpile": (304, 329), "brazier": (164, 317),
    "bell": (700, 164), "bram": (848, 295), "cat": (584, 323),
    "board": (466, 204), "gangplank": (510, 280),
    "sela": (148, 252), "rag": (368, 293), "oilcan": (483, 327),
    "lamp": (764, 225), "cleat": (626, 324), "tiller": (902, 304),
}

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))


def state(page, expr):
    return page.evaluate(f"window.__ferryGame.state.{expr}")


def wait_state(page, expr, timeout=20000):
    page.wait_for_function(f"window.__ferryGame.state.{expr}", timeout=timeout)


def canvas_click(page, x, y):
    box = page.locator("#stage").bounding_box()
    page.mouse.click(box["x"] + x * box["width"] / 960, box["y"] + y * box["height"] / 400)


def canvas_move(page, x, y):
    box = page.locator("#stage").bounding_box()
    page.mouse.move(box["x"] + x * box["width"] / 960, box["y"] + y * box["height"] / 400)


def dialogue_busy(page):
    return page.evaluate("window.__ferryGame.dialogue.busy")


def awaiting_choice(page):
    return page.evaluate("window.__ferryGame.dialogue.awaitingChoice")


def dialogue_text(page):
    return page.locator("#dialogue-text").inner_text()


def advance(page, collect=None, max_steps=30):
    """Click through dialogue until idle or a choice is offered."""
    for _ in range(max_steps):
        if awaiting_choice(page):
            return "choice"
        if not dialogue_busy(page):
            return "idle"
        if collect is not None:
            collect.append(dialogue_text(page))
        page.locator("#dialogue-bar").click()
        page.wait_for_timeout(70)
    return "timeout"


def advance_one(page):
    page.locator("#dialogue-bar").click()
    page.wait_for_timeout(90)


def wait_dialogue(page, timeout=15000):
    """Wait until Wren has arrived and a conversation has actually begun."""
    page.wait_for_function("window.__ferryGame.dialogue.busy === true", timeout=timeout)
    page.wait_for_timeout(120)


def select_item(page, item_id):
    page.locator(f'.item-slot[data-item-id="{item_id}"]').click()
    page.wait_for_timeout(80)


def pick_choice(page, label_part):
    page.locator(".choice-button", has_text=label_part).first.click()
    page.wait_for_timeout(120)


def shoot(page, name):
    path = os.path.join(SHOTS, name)
    page.locator("#frame").screenshot(path=path, type="jpeg", quality=80)
    size = os.path.getsize(path)
    print(f"shot {name}: {size} bytes")
    return size


def open_game(page):
    page.goto(BASE)
    page.wait_for_function("window.__ferryGame !== undefined")
    page.wait_for_timeout(400)
    advance(page)


def main():
    os.makedirs(SHOTS, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1040, "height": 760})
        errors = []
        requests = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: requests.append(r.url))

        # ---------------- Flow A: full playthrough + screenshots
        open_game(page)
        canvas_click(page, *SPOTS["barrel"])
        wait_state(page, "hasFish === true")
        advance(page)
        canvas_click(page, *SPOTS["woodpile"])
        wait_state(page, "hasKindling === true")
        advance(page)
        select_item(page, "flint-striker")
        canvas_click(page, *SPOTS["brazier"])
        wait_state(page, "fireLit === true")
        check("A: brazier lit", True)
        advance(page)
        # cover: Wren centre-left, fire lit, bell hovered, 2 items in satchel
        canvas_click(page, 400, 378)
        page.wait_for_function("Math.abs(window.__ferryGame.wren.x - 400) < 3 && !window.__ferryGame.wren.walking")
        canvas_move(page, *SPOTS["bell"])
        page.wait_for_timeout(250)
        inv = state(page, "inventory.join(',')")
        check("A: cover inventory flint+fish", inv == "flint-striker,dried-fish", inv)
        size1 = shoot(page, "1-cover.jpg")

        # feed Miso (side quest), then Bram's memory greeting
        select_item(page, "dried-fish")
        canvas_click(page, *SPOTS["cat"])
        wait_state(page, "fedCat === true")
        check("A: Miso fed", True)
        advance(page)
        canvas_click(page, *SPOTS["bram"])
        wait_dialogue(page)
        greeting = []
        advance(page, collect=greeting)
        joined = " | ".join(greeting)
        check("A: Bram remembers fire-before-meeting", "before I even asked" in joined)
        check("A: Bram remembers first action (barrel)", "fish barrel first" in joined)
        check("A: hands warmed by conversation", state(page, "handsWarm") is True)
        topics = page.locator(".choice-button").all_inner_texts()
        check("A: Bram topics include Miso verdict", any("Miso" in t for t in topics), "; ".join(topics))
        size2 = shoot(page, "2-bram.jpg")

        pick_choice(page, "tie the rope")
        wait_state(page, "ropeTied === true")
        advance(page)
        canvas_click(page, *SPOTS["bell"])
        wait_state(page, "bellRings === 1")
        advance(page)
        page.wait_for_timeout(800)
        canvas_click(page, *SPOTS["bell"])
        wait_state(page, "bellRings === 2")
        page.wait_for_timeout(350)
        size3 = shoot(page, "3-bell.jpg")
        advance(page)
        page.wait_for_timeout(800)
        canvas_click(page, *SPOTS["bell"])
        wait_state(page, "bellRings === 3")
        advance(page)
        wait_state(page, "boatDocked === true", timeout=25000)
        check("A: ferry docked, Act Two opens", state(page, "act") == 2)
        advance(page)

        # Act Two aboard
        canvas_click(page, *SPOTS["gangplank"])
        wait_dialogue(page)
        advance(page)
        wait_state(page, "scene === 'deck'")
        page.wait_for_timeout(600)  # let the scene fade finish before clicking
        canvas_click(page, *SPOTS["rag"])
        wait_state(page, "hasRag === true")
        advance(page)
        select_item(page, "sail-rag")
        canvas_click(page, *SPOTS["lamp"])
        wait_state(page, "lampStage === 'clean'")
        check("A: lamp glass cleaned", True)
        advance(page)
        canvas_click(page, *SPOTS["sela"])
        wait_dialogue(page)
        sela_lines = []
        advance(page, collect=sela_lines)
        sela_joined = " | ".join(sela_lines)
        check("A: Sela trusts Miso's feeder", "trusts feeders" in sela_joined or "dried fish and approval" in sela_joined)
        pick_choice(page, "lamp oil")
        wait_state(page, "hasOilCan === true")
        check("A: Sela gave the oil can", True)
        advance(page)
        pick_choice(page, "Leave her be")
        advance(page)
        select_item(page, "oil-can")
        canvas_click(page, *SPOTS["lamp"])
        wait_state(page, "lampStage === 'oiled'")
        advance(page)
        select_item(page, "flint-striker")
        canvas_click(page, *SPOTS["lamp"])
        wait_state(page, "lampStage === 'lit'")
        check("A: bow lamp lit", True)
        advance_one(page)
        canvas_move(page, *SPOTS["tiller"])
        page.wait_for_timeout(250)
        size4 = shoot(page, "4-ferry.jpg")
        advance(page)
        canvas_click(page, *SPOTS["cleat"])
        wait_state(page, "mooringFree === true")
        check("A: mooring freed", True)
        advance(page)
        canvas_click(page, *SPOTS["tiller"])
        wait_state(page, "departed === true")
        advance(page)
        page.wait_for_timeout(7500)
        advance(page)
        page.wait_for_timeout(300)
        end_visible = page.locator("#end-card").is_visible()
        check("A: end card shown", end_visible)
        check("A: state ended", state(page, "ended") is True)
        stats = page.locator("#end-stats").inner_text()
        check("A: end stats mention Miso", "Miso" in stats, stats)

        # ---------------- Flow B: memory branch — cat first
        open_game(page)
        canvas_click(page, *SPOTS["cat"])
        wait_state(page, "pettedCat === true")
        advance(page)
        canvas_click(page, *SPOTS["bram"])
        wait_dialogue(page)
        greeting_b = []
        advance(page, collect=greeting_b)
        check("B: firstAction is cat", state(page, "firstAction") == "cat")
        check("B: Bram remembers Miso-first", "Miso first" in " | ".join(greeting_b))

        # ---------------- Flow C: memory branch — timetable first
        open_game(page)
        canvas_click(page, *SPOTS["board"])
        wait_state(page, "readBoard === true")
        advance(page)
        canvas_click(page, *SPOTS["bram"])
        wait_dialogue(page)
        greeting_c = []
        advance(page, collect=greeting_c)
        check("C: Bram remembers timetable-first", "Read the timetable" in " | ".join(greeting_c))
        topics_c = page.locator(".choice-button").all_inner_texts()
        check("C: timetable topic unlocked", any("timetable" in t.lower() for t in topics_c), "; ".join(topics_c))

        # ---------------- hygiene
        external = [u for u in requests if not u.startswith(BASE)]
        check("zero external requests", len(external) == 0, "; ".join(external[:3]))
        check("zero page errors", len(errors) == 0, "; ".join(errors[:3]))
        for name, size in [("1-cover", size1), ("2-bram", size2), ("3-bell", size3), ("4-ferry", size4)]:
            check(f"screenshot {name} <= 256KiB", size <= 262144, f"{size} bytes")

        browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
