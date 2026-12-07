#!/usr/bin/env python3
"""playtest.py — the maker's automated playthrough of The Clockmaker's
Last Hour. Real mouse clicks drive the real game in headless Chromium:
both endings are played to completion, the four dossier screenshots are
taken mid-play, and every assertion must pass.

Run:  PYTHONPATH=~/workspace/makefun/.pylibs python3 playtest.py
"""
import functools
import http.server
import os
import sys
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
GAME_DIR = os.path.join(ROOT, "game")
SHOTS_DIR = os.path.join(ROOT, "screenshots")
PORT = 8137

PASS = []
FAIL = []


def check(name, cond):
    (PASS if cond else FAIL).append(name)
    print(("PASS " if cond else "FAIL ") + name)
    return cond


class Game:
    def __init__(self, page):
        self.page = page

    def state(self):
        return self.page.evaluate("() => window.__clockwork.state()")

    def flags(self):
        return self.state()["flags"]

    def busy(self):
        return self.page.evaluate("() => window.__clockwork.dialogueBusy()")

    def topics_open(self):
        return self.page.evaluate("() => window.__clockwork.topicsOpen()")

    def canvas_click(self, cx, cy):
        box = self.page.locator("#game").bounding_box()
        self.page.mouse.click(box["x"] + cx / 960 * box["width"], box["y"] + cy / 540 * box["height"])

    def canvas_move(self, cx, cy):
        box = self.page.locator("#game").bounding_box()
        self.page.mouse.move(box["x"] + cx / 960 * box["width"], box["y"] + cy / 540 * box["height"])

    def advance(self, max_clicks=40):
        for _ in range(max_clicks):
            if self.topics_open():
                return
            if not self.busy():
                return
            self.canvas_click(480, 200)
            self.page.wait_for_timeout(140)

    def settle(self, timeout_s=20):
        """Wait until Noor has stopped walking and any dialogue has been
        clicked through; an open topic menu counts as settled."""
        deadline = time.time() + timeout_s
        last_x = None
        stable = 0
        while time.time() < deadline:
            if self.topics_open():
                return
            if self.busy():
                self.canvas_click(480, 200)
                self.page.wait_for_timeout(140)
                continue
            x = self.state()["noorX"]
            if x == last_x:
                stable += 1
                if stable >= 3:
                    return
            else:
                stable = 0
            last_x = x
            self.page.wait_for_timeout(120)
        raise TimeoutError("game did not settle")

    def wait_idle(self, timeout_s=12):
        self.settle(timeout_s)

    def click_hotspot(self, hid):
        center = self.page.evaluate(f"() => window.__clockwork.hotspotCenter('{hid}')")
        assert center, f"hotspot {hid} not visible in scene {self.state()['scene']}"
        self.canvas_click(center["x"], center["y"])
        self.page.wait_for_timeout(200)
        self.settle()

    def use_item(self, item, hid):
        self.page.click(f'.itemslot[data-item="{item}"]')
        self.page.wait_for_timeout(120)
        self.click_hotspot(hid)

    def combine(self, a, b):
        self.page.click(f'.itemslot[data-item="{a}"]')
        self.page.wait_for_timeout(120)
        self.page.click(f'.itemslot[data-item="{b}"]')
        self.page.wait_for_timeout(200)
        self.settle()

    def topic(self, tid):
        self.page.click(f'#topics button[data-topic="{tid}"]')
        self.page.wait_for_timeout(200)
        self.settle()

    def wait_line_complete(self, timeout_s=10):
        """Wait until the typewriter has finished the current line."""
        deadline = time.time() + timeout_s
        last_len = -1
        stable = 0
        while time.time() < deadline:
            text = self.page.locator("#dialoguetext").inner_text()
            if len(text) == last_len and len(text) > 0:
                stable += 1
                if stable >= 3:
                    return
            else:
                stable = 0
            last_len = len(text)
            self.page.wait_for_timeout(150)
        raise TimeoutError("dialogue line never completed")

    def shot(self, name):
        path = os.path.join(SHOTS_DIR, name)
        self.page.locator("#stage").screenshot(path=path, type="jpeg", quality=82)
        size = os.path.getsize(path)
        check(f"screenshot {name} <= 256KiB ({size} B)", size <= 262144)
        return path


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=GAME_DIR)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def play_bell_ending(g: Game):
    page = g.page
    page.click("#startbtn")
    page.wait_for_timeout(400)
    g.advance()
    check("game started in workshop", g.state()["scene"] == "workshop")

    # Meet Elian, hear the clock topic, leave.
    g.click_hotspot("elian")
    check("topics open after intro", g.topics_open())
    g.topic("clock")
    check("topics reopen after a topic", g.topics_open())
    g.topic("leave")
    g.wait_idle()
    check("metElian flag", g.flags().get("metElian") is True)

    # Screwdriver -> drawer -> brass key.
    g.click_hotspot("toolbox")
    check("screwdriver taken", "screwdriver" in g.state()["inventory"])
    g.use_item("screwdriver", "drawer")
    check("drawer open", g.flags().get("drawerOpen") is True)
    g.click_hotspot("drawer")
    check("brass key taken", "brasskey" in g.state()["inventory"])

    # Cover screenshot: Elian mid-line, satchel of two, trapdoor label lit.
    g.click_hotspot("elian")
    page.click('#topics button[data-topic="petrel"]')
    g.wait_line_complete()  # the full line, typed out, for the cover
    center = page.evaluate("() => window.__clockwork.hotspotCenter('trapdoor')")
    g.canvas_move(center["x"], center["y"])
    page.wait_for_timeout(350)
    g.shot("1-cover.jpg")
    g.advance()
    g.topic("leave")
    g.wait_idle()

    # Cellar spares.
    g.use_item("brasskey", "trapdoor")
    check("trapdoor open", g.flags().get("trapdoorOpen") is True)
    g.click_hotspot("trapdoor")
    check("in cellar", g.state()["scene"] == "cellar")
    g.click_hotspot("cellarlantern")
    g.click_hotspot("cellarrope")
    check("lantern and rope taken", {"lantern", "rope"} <= set(g.state()["inventory"]))
    g.use_item("screwdriver", "crate")
    check("crate open", g.flags().get("crateOpen") is True)
    g.click_hotspot("crate")
    check("cog taken", "cog" in g.state()["inventory"])

    # Matches, lit lantern, wire, logbook.
    g.click_hotspot("ladder")
    g.click_hotspot("stove")
    check("matches taken", "matches" in g.state()["inventory"])
    g.combine("matches", "lantern")
    check("lantern lit", g.flags().get("lanternLit") is True)
    g.click_hotspot("trapdoor")
    g.click_hotspot("darkcorner")
    check("wire taken", "wire" in g.state()["inventory"])
    g.click_hotspot("logbook")
    check("logbook read", g.flags().get("logbookRead") is True)

    # Kindness: fish for Pico, tea for Elian.
    g.click_hotspot("ladder")
    g.click_hotspot("fish")
    g.use_item("fish", "pico")
    check("cat fed", g.flags().get("catFed") is True)
    g.click_hotspot("stove")
    check("tea given", g.flags().get("teaGiven") is True)

    # Gear room: oil, wrench, cog, dials.
    g.click_hotspot("stairsdoor")
    check("in gear room", g.state()["scene"] == "gearroom")
    g.click_hotspot("wrench")
    g.click_hotspot("oilcan")
    g.use_item("wrench", "bolt")
    check("wrench refused before oil", not g.flags().get("boltLoose"))
    g.use_item("oil", "bolt")
    check("bolt oiled", g.flags().get("boltOiled") is True)
    g.use_item("wrench", "bolt")
    check("bolt loose", g.flags().get("boltLoose") is True)
    g.use_item("cog", "axle")
    check("cog installed", g.flags().get("cogInstalled") is True)
    # Dials start [2,1,3]; target all upright [0,0,0].
    for hid, clicks in (("dial0", 2), ("dial1", 3), ("dial2", 1)):
        for _ in range(clicks):
            g.click_hotspot(hid)
    check("gears turning", g.flags().get("gearsTurning") is True)

    # Gear room screenshot: plate line showing, gear label lit.
    g.click_hotspot("plate")
    page.wait_for_timeout(300)
    center = page.evaluate("() => window.__clockwork.hotspotCenter('greatgear')")
    g.canvas_move(center["x"], center["y"])
    page.wait_for_timeout(350)
    g.shot("2-gearroom.jpg")
    g.advance()
    g.wait_idle()

    # Bind the rope, climb, renew, choose the bell.
    g.combine("rope", "wire")
    check("rope bound", "boundrope" in g.state()["inventory"])
    g.click_hotspot("doorbelfry")
    check("in belfry", g.state()["scene"] == "belfry")
    g.use_item("boundrope", "bellrope")
    check("rope renewed and reinforced", g.flags().get("ropeNew") and g.flags().get("ropeReinforced"))

    # Belfry screenshot: bell, new rope and Noor in frame, the choice
    # line fully typed; then advance so the choice panel opens.
    center = page.evaluate("() => window.__clockwork.hotspotCenter('bellrope')")
    g.canvas_click(center["x"], center["y"])
    g.wait_line_complete()
    g.canvas_move(center["x"], center["y"])
    page.wait_for_timeout(350)
    g.shot("3-belfry.jpg")
    g.advance()
    page.wait_for_timeout(300)
    check("choice panel open", page.locator("#choicepanel").is_visible())
    page.click("#choicebell")
    page.wait_for_timeout(400)
    check("at the dock", g.state()["scene"] == "dock")
    g.wait_line_complete()
    center = page.evaluate("() => window.__clockwork.hotspotCenter('ship')")
    g.canvas_move(center["x"], center["y"])
    page.wait_for_timeout(300)
    g.shot("4-dock.jpg")
    g.advance()
    page.wait_for_timeout(600)
    check("ending panel shown", page.locator("#endingpanel").is_visible())
    title = page.locator("#endingtitle").inner_text()
    check("bell ending title", title == "The Bell at Midnight")
    echoes = page.locator("#endingechoes").inner_text()
    check("ending echoes tea/cat/logbook/rope", all(w in echoes for w in ("tea", "Pico", "logbook", "splice")))
    check("state ended with bell", g.state()["ended"] and g.state()["ending"] == "bell")


def play_light_ending(g: Game):
    page = g.page
    page.click("#endingrestart")
    page.wait_for_timeout(300)
    page.click("#startbtn")
    page.wait_for_timeout(400)
    g.advance()
    g.click_hotspot("elian")
    g.topic("leave")
    g.wait_idle()
    g.click_hotspot("toolbox")
    g.use_item("screwdriver", "drawer")
    g.click_hotspot("drawer")
    g.use_item("brasskey", "trapdoor")
    g.click_hotspot("trapdoor")
    g.click_hotspot("cellarlantern")
    g.click_hotspot("cellarrope")
    g.use_item("screwdriver", "crate")
    g.click_hotspot("crate")
    g.click_hotspot("ladder")
    g.click_hotspot("stairsdoor")
    g.click_hotspot("wrench")
    g.click_hotspot("oilcan")
    g.use_item("oil", "bolt")
    g.use_item("wrench", "bolt")
    g.use_item("cog", "axle")
    for hid, clicks in (("dial0", 2), ("dial1", 3), ("dial2", 1)):
        for _ in range(clicks):
            g.click_hotspot(hid)
    check("light run: gears turning", g.flags().get("gearsTurning") is True)
    g.click_hotspot("doorbelfry")
    g.use_item("rope", "bellrope")
    check("light run: plain rope renewed", g.flags().get("ropeNew") and not g.flags().get("ropeReinforced"))
    g.click_hotspot("bellrope")
    page.wait_for_timeout(1600)
    page.click("#choicelight")
    page.wait_for_timeout(1500)
    g.advance()
    page.wait_for_timeout(600)
    title = page.locator("#endingtitle").inner_text()
    check("light ending title", title == "The Quiet Light")
    check("light run ended", g.state()["ended"] and g.state()["ending"] == "light")


def main():
    os.makedirs(SHOTS_DIR, exist_ok=True)
    httpd = serve()
    errors = []
    requests = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1060, "height": 840})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: requests.append(r.url))
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_timeout(800)
        check("title panel visible", page.locator("#titlepanel").is_visible())
        g = Game(page)
        play_bell_ending(g)
        play_light_ending(g)
        browser.close()
    httpd.shutdown()
    check("no page errors", not errors)
    if errors:
        print("page errors:", errors[:5])
    external = [u for u in requests if not u.startswith(f"http://127.0.0.1:{PORT}")]
    check("no external network requests", not external)
    print(f"\n{len(PASS)} passed, {len(FAIL)} failed")
    if FAIL:
        print("failed:", FAIL)
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
