#!/usr/bin/env python3
"""Playtest for The Cartographer's Flood (v9).

Serves game/ locally, drives Chromium with real mouse clicks through the
whole night twice (light ending with every side-quest: the storm-ribbon
chain, the three harbor lanterns, the paper boat, the tide chart, the
deepening telescope, Odessa's repeat-topic memory and the hall's revisit
lines; bell ending on the minimal route without any of it), asserts state
at each step, checks the 390px mobile layout, and takes the four entry
screenshots (cover = a staged gameplay frame). Zero page errors and zero
non-localhost requests are asserted.
"""
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PORT = 8137
URL = f"http://localhost:{PORT}/"

passed = 0
failed = []


def check(name, cond):
    global passed
    if cond:
        passed += 1
        print(f"  PASS {name}")
    else:
        failed.append(name)
        print(f"  FAIL {name}")


class Game:
    def __init__(self, page):
        self.page = page

    def state(self):
        return self.page.evaluate("() => window.__game.state()")

    def flags(self):
        return self.state()["flags"]

    def inventory(self):
        return self.page.evaluate("() => window.__game.inventory()")

    def scene(self):
        return self.page.evaluate("() => window.__game.scene()")

    def busy(self):
        return self.page.evaluate("() => window.__game.dialogueBusy()")

    def wait_until(self, fn, timeout=20.0, what="condition"):
        end = time.time() + timeout
        while time.time() < end:
            if fn():
                return True
            self.page.wait_for_timeout(120)
        print(f"    (timeout waiting for {what})")
        return False

    def advance(self, timeout=25.0):
        """Click through dialogue lines until the conversation rests."""
        end = time.time() + timeout
        while time.time() < end:
            if not self.busy():
                return True
            topics = self.page.locator("#topics:not([hidden]) button")
            if topics.count() > 0:
                return True  # a topic choice is waiting; caller decides
            self.page.click("#dialogue")
            self.page.wait_for_timeout(160)
        return False

    def flush_revisit(self):
        """Let a hall revisit line arrive (950ms timer) and click through it."""
        self.page.wait_for_timeout(1350)
        self.advance()

    def expect_revisit(self, needle, flag_name, label):
        """A hall revisit line speaks once per milestone: wait for its words,
        assert the milestone flag, then click through it."""
        self.wait_until(lambda: needle in (self.page.text_content("#line") or ""),
                        12, f"revisit line: {label}")
        check(f"revisit line: {label}",
              needle in (self.page.text_content("#line") or "")
              and bool(self.flags().get(flag_name)))
        self.advance()

    def hover_hotspot(self, hid):
        center = self.page.evaluate(f"() => window.__game.hotspotCenter('{hid}')")
        assert center, f"hotspot {hid} not found in scene {self.scene()}"
        box = self.page.locator("#game").bounding_box()
        x = box["x"] + center["x"] / 1024 * box["width"]
        y = box["y"] + center["y"] / 640 * box["height"]
        self.page.mouse.move(x, y)
        self.page.wait_for_timeout(350)

    def click_hotspot(self, hid, settle=True):
        if self.busy():
            self.advance()
        center = self.page.evaluate(f"() => window.__game.hotspotCenter('{hid}')")
        assert center, f"hotspot {hid} not found in scene {self.scene()}"
        box = self.page.locator("#game").bounding_box()
        x = box["x"] + center["x"] / 1024 * box["width"]
        y = box["y"] + center["y"] / 640 * box["height"]
        self.page.mouse.click(x, y)
        # wait for the walk + interaction to begin, then settle dialogue
        self.page.wait_for_timeout(250)
        self.wait_until(lambda: self.busy() or not self.state()["walking"], 15, f"walk to {hid}")
        if settle:
            self.advance()

    def click_item(self, item):
        self.page.click(f".item[data-item='{item}']")
        self.page.wait_for_timeout(150)

    def click_topic(self, text):
        self.page.click(f"#topics button:has-text(\"{text}\")")
        self.page.wait_for_timeout(250)

    def click_choice(self, which):
        self.page.click(f"#btn-choice-{which}")
        self.page.wait_for_timeout(300)
        self.advance()

    def shot(self, name):
        self.page.wait_for_timeout(400)
        path = ROOT / "screenshots" / name
        self.page.screenshot(path=str(path), type="jpeg", quality=82)
        size = path.stat().st_size
        print(f"  shot {name}: {size} bytes")
        check(f"screenshot {name} <= 256KiB", size <= 262144)


def solve_safe(g):
    # dials start [1,2,0]; target [0,1,2]
    for ring, clicks in [(0, 2), (1, 2), (2, 2)]:
        for _ in range(clicks):
            g.click_hotspot(f"safe{ring}", settle=False)
            g.page.wait_for_timeout(500)
            g.advance()
    g.wait_until(lambda: g.flags().get("safeOpen"), 10, "safe open")


def solve_rings(g):
    # rings start [2,0,1]; target [0,1,2]
    for ring in range(3):
        g.click_hotspot(f"ring{ring}", settle=False)
        g.page.wait_for_timeout(500)
        g.advance()
    g.wait_until(lambda: g.flags().get("ringsSet"), 10, "rings set")


def combine_lens(g):
    g.click_item("frame"); g.click_item("shard1"); g.advance()
    check("lens 1/3 assembled", "lenshalf" in g.inventory())
    g.click_item("lenshalf"); g.click_item("shard2"); g.advance()
    check("lens 2/3 assembled", "lensmid" in g.inventory())
    g.click_item("lensmid"); g.click_item("shard3"); g.advance()
    check("lens whole", "lens" in g.inventory() and g.flags().get("lensDone"))


def run_cover(page):
    print("== cover: title screen carries title + goal at a glance ==")
    g = Game(page)
    page.set_viewport_size({"width": 1024, "height": 920})
    page.wait_for_timeout(600)
    check("title panel visible", page.locator("#panel-title:not([hidden])").count() == 1)
    title = page.text_content("#panel-title h1")
    check("cover title readable", "Cartographer's Flood" in title)
    goal = page.text_content(".goal-box")
    check("cover goal readable", "Find the 3 lens shards" in goal and "Guide the" in goal)
    obj = page.text_content("#objective")
    check("objective line states the goal", "Find the 3 lens shards" in obj)
    check("shard progress in top bar", "Shards 0/3" in page.text_content("#shard-progress"))
    chips = page.text_content(".chips") or ""
    check("title chips promise the lanterns", "18 items" in chips and "3 lanterns to light" in chips)
    # the cover screenshot itself is staged in run_light_ending: a gameplay
    # frame with Wren, Odessa, a dialogue line, satchel items and a hotspot
    # label all visible at once
    page.set_viewport_size({"width": 1024, "height": 784})


def run_light_ending(page):
    print("== run 1: light ending, all side-quests, storm ribbon, all stars ==")
    g = Game(page)
    page.click("#btn-start")
    g.advance()
    check("night begins in hall", g.scene() == "hall")
    check("scene title card names the hall",
          page.evaluate("() => window.__game.sceneTitle()") == "The Archive Hall")

    # progressive hints: three presses, three bluntness levels
    page.click("#btn-hint")
    g.wait_until(lambda: "glinting" in (page.text_content("#line") or ""), 10, "hint 1 types out")
    check("hint 1 of 3 (look)", "HINT · 1 OF 3" in (page.text_content("#speaker") or ""))
    g.advance()
    page.click("#btn-hint")
    g.wait_until(lambda: "copper archive key" in (page.text_content("#line") or ""), 10, "hint 2 types out")
    check("hint 2 of 3 (place)", "HINT · 2 OF 3" in (page.text_content("#speaker") or ""))
    g.advance()
    page.click("#btn-hint")
    g.wait_until(lambda: "Optional:" in (page.text_content("#line") or ""), 15, "hint 3 + side nudge types out")
    check("hint 3 of 3 (exact clicks + side nudge)",
          "HINT · 3 OF 3" in (page.text_content("#speaker") or "")
          and "Click the map table" in (page.text_content("#line") or "")
          and "Optional:" in (page.text_content("#line") or ""))
    g.advance()

    g.click_hotspot("stormglass")
    check("storm glass read (ribbon chain begins)", g.state()["memories"].get("stormGlass") is True)

    g.click_hotspot("star_hall")
    check("hall star found", g.state()["stars"].get("hall") is True)

    # a dark harbor lantern without matches refuses, and names its price
    g.click_hotspot("lantern", settle=False)
    g.wait_until(lambda: "wants a match" in (page.text_content("#line") or ""), 10, "dark-lantern refusal types out")
    check("dark lantern refuses without matches",
          "wants a match" in (page.text_content("#line") or "") and not g.flags().get("lanternHall"))
    g.advance()

    g.click_hotspot("table")
    check("copper key taken", "copperkey" in g.inventory())

    g.click_hotspot("drawer")
    check("drawer opened", g.flags().get("drawerOpen"))
    check("matches + fish taken", "matches" in g.inventory() and "fish" in g.inventory())

    # the lantern chain begins: light the hall's harbor lantern
    g.click_item("matches")
    g.click_hotspot("lantern")
    check("hall harbor lantern lit (1 of 3)", g.flags().get("lanternHall"))
    g.click_item("matches")
    g.click_hotspot("lantern", settle=False)
    g.wait_until(lambda: "Already lit" in (page.text_content("#line") or ""), 10, "lit-lantern refusal types out")
    check("relighting a lit lantern refuses gracefully", "Already lit" in (page.text_content("#line") or ""))
    g.advance()

    g.click_item("fish")
    g.click_hotspot("miso")
    check("Miso fed", g.state()["memories"].get("fedCat") is True)

    g.click_hotspot("stove")
    check("tea made", "tea" in g.inventory())

    g.click_hotspot("odessa", settle=False)
    g.advance()
    # cover screenshot: Wren + Odessa + Miso in frame, dialogue open, satchel
    # holding key/matches/tea, hall lantern lit, storm-glass label showing
    page.set_viewport_size({"width": 1024, "height": 920})
    page.wait_for_timeout(500)
    # mid-conversation the cursor still names what answers back
    g.hover_hotspot("lantern")
    mid_label = page.text_content("#cursor-label") or ""
    check("cursor names hotspots mid-dialogue",
          g.busy() and "Harbor lantern" in mid_label)
    g.hover_hotspot("stormglass")
    check("cover: dialogue line visible", page.locator("#dialogue:not([hidden])").count() == 1)
    check("cover: satchel holds 2+ objects", len(g.inventory()) >= 2)
    label = page.text_content("#cursor-label") or ""
    check("cover: hotspot label speaks", "storm glass" in label)
    g.shot("1-cover.jpg")
    page.set_viewport_size({"width": 1024, "height": 784})
    page.wait_for_timeout(300)

    # Odessa remembers being asked twice: the Moth topic changes its answer
    g.click_topic("Tell me about the Moth")
    g.advance()
    check("Moth topic, first telling", g.flags().get("toldMoth"))
    g.click_topic("Tell me about the Moth")
    g.wait_until(lambda: "dramatic" in (page.text_content("#line") or ""), 10, "Moth repeat line types out")
    check("Moth topic, second telling differs", "dramatic" in (page.text_content("#line") or ""))
    g.advance()

    g.click_topic("Where did the shards fall?")
    g.advance()
    check("shard locations learned", g.flags().get("knowsShards"))
    page.wait_for_selector("#panel-choice:not([hidden])")
    g.click_choice("a")  # save the charts
    check("mid-night choice: maps", g.state()["choice"] == "maps")
    g.click_topic("About the vault safe")
    g.advance()
    g.click_topic("About the vault safe")
    g.wait_until(lambda: "not changed its mind" in (page.text_content("#line") or ""), 10, "safe repeat line types out")
    check("safe topic, second telling differs", "not changed its mind" in (page.text_content("#line") or ""))
    g.advance()
    g.click_topic("About the drowned stair")
    g.advance()
    check("sluice topic, first telling", g.flags().get("toldSluice"))
    g.click_topic("About the drowned stair")
    g.wait_until(lambda: "not complicated" in (page.text_content("#line") or ""), 10, "sluice repeat line types out")
    check("sluice topic, second telling differs", "not complicated" in (page.text_content("#line") or ""))
    g.advance()
    g.click_topic("About the star rings")
    g.advance()
    check("rings topic, first telling", g.flags().get("toldRings"))
    g.click_topic("About the star rings")
    g.wait_until(lambda: "load-bearing" in (page.text_content("#line") or ""), 10, "rings repeat line types out")
    check("rings topic, second telling differs", "load-bearing" in (page.text_content("#line") or ""))
    g.advance()
    g.click_topic("I made you tea")
    g.advance()
    check("tea given to Odessa", g.state()["memories"].get("tea") is True)
    g.click_topic("Back to work")
    g.advance()

    g.click_hotspot("doorVault")
    g.wait_until(lambda: g.scene() == "vault", 10, "enter vault")
    check("entered vault", g.scene() == "vault")
    check("scene title card names the vault",
          page.evaluate("() => window.__game.sceneTitle()") == "The Map Vault")
    g.click_hotspot("star_vault")
    g.click_hotspot("tidechart")
    check("tide chart read", g.state()["memories"].get("tideChart") is True)
    g.click_hotspot("chartwall")
    check("chart read + taken", g.flags().get("chartRead") and "chart" in g.inventory())
    solve_safe(g)
    check("safe open", g.flags().get("safeOpen"))
    g.click_hotspot("safe")
    check("shard I + frame taken", "shard1" in g.inventory() and "frame" in g.inventory())
    check("shard progress 1/3", "Shards 1/3" in page.text_content("#shard-progress"))
    # the tide chart, reread with the safe open, has a new thing to say
    g.click_hotspot("tidechart", settle=False)
    g.wait_until(lambda: "smugger" in (page.text_content("#line") or ""), 10, "tide chart reread types out")
    check("tide chart reread after safe differs", "smugger" in (page.text_content("#line") or ""))
    g.advance()
    g.click_hotspot("logdesk")
    check("flood log read", g.state()["memories"].get("readLog") is True)
    g.shot("2-vault.jpg")

    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "back to hall")
    g.expect_revisit("One shard found", "revisitShard", "Odessa marks the first shard")

    g.click_hotspot("doorBoat")
    g.wait_until(lambda: g.scene() == "boathouse", 10, "enter boathouse")
    g.click_hotspot("cabin")
    check("dark cabin refuses", "shard3" not in g.inventory())
    g.click_hotspot("loft")
    check("dark sail loft refuses the ribbon", "ribbon" not in g.inventory())
    g.click_hotspot("lamp")
    check("lamp lit", g.flags().get("lampLit"))
    g.click_hotspot("shelf")
    check("oil taken", "oil" in g.inventory())
    g.click_hotspot("cabin")
    check("shard III taken", "shard3" in g.inventory())
    g.click_hotspot("loft")
    check("signal ribbon taken from the loft", "ribbon" in g.inventory() and g.flags().get("tookRibbon"))
    g.click_hotspot("star_boat")

    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall again")
    g.click_hotspot("doorStair")
    g.wait_until(lambda: g.scene() == "stair", 10, "enter stair")
    g.click_hotspot("boat")
    check("paper boat seen afloat", g.state()["memories"].get("boatSeen") is True
          and "paperboat" not in g.inventory())
    g.click_item("matches")
    g.click_hotspot("lantern")
    check("stair harbor lantern lit (2 of 3)", g.flags().get("lanternStair"))
    g.click_hotspot("cabinet")
    check("submerged cabinet refuses", not g.flags().get("cabinetOpen"))
    g.click_hotspot("wheel")
    check("wheel oiled", g.flags().get("wheelOiled"))
    g.click_hotspot("wheel")
    check("stair drained", g.flags().get("drained"))
    g.click_hotspot("boat")
    check("paper boat rescued", "paperboat" in g.inventory() and g.flags().get("boatTaken"))
    g.click_item("matches")
    g.click_hotspot("boat", settle=False)
    g.wait_until(lambda: "little admiral" in (page.text_content("#line") or ""), 10, "boat arson refusal types out")
    check("matches on the paper boat refuse", "Absolutely not" in (page.text_content("#line") or ""))
    g.advance()
    g.click_hotspot("star_stair")
    g.click_hotspot("cabinet")
    check("shard II + wrench taken", "shard2" in g.inventory() and "wrench" in g.inventory())
    check("shard progress 3/3", "Shards 3/3" in page.text_content("#shard-progress"))

    combine_lens(g)
    check("shard progress shows lens whole", "Lens whole" in page.text_content("#shard-progress"))

    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall for ladder")
    g.expect_revisit("warm in my satchel", "revisitLens", "the whole lens comes home")
    g.click_hotspot("ladder")
    g.wait_until(lambda: g.scene() == "observatory", 10, "enter observatory")
    # the telescope deepens: three views, three different nights in one tube
    g.click_hotspot("telescope", settle=False)
    g.wait_until(lambda: "small and stubborn" in (page.text_content("#line") or ""), 10, "telescope view 1 types out")
    check("telescope view 1: the Moth", "small and stubborn" in (page.text_content("#line") or "")
          and g.flags().get("telescopeViews") == 1)
    g.advance()
    g.click_hotspot("telescope", settle=False)
    g.wait_until(lambda: "Whale constellation, faint" in (page.text_content("#line") or ""), 10, "telescope view 2 types out")
    check("telescope view 2: the Whale", "Whale constellation, faint" in (page.text_content("#line") or "")
          and g.flags().get("telescopeViews") == 2)
    g.advance()
    g.click_hotspot("telescope", settle=False)
    g.wait_until(lambda: "holding her line" in (page.text_content("#line") or ""), 10, "telescope view 3 types out")
    check("telescope view 3: the reef line", "holding her line" in (page.text_content("#line") or "")
          and g.flags().get("telescopeViews") == 3)
    g.advance()
    g.click_hotspot("ring0")
    check("rings refuse before hatch", not g.flags().get("ringsSet"))
    g.click_hotspot("hatch")
    check("hatch opened", g.flags().get("hatchOpen"))
    solve_rings(g)
    check("rings set", g.flags().get("ringsSet"))
    g.click_hotspot("crow")
    check("tower key taken", "towerkey" in g.inventory())
    g.click_hotspot("star_obs")
    check("all five stars", len(g.state()["stars"]) == 5)

    # the third lantern: the whole harbor lit, and Odessa will know
    g.click_item("matches")
    g.click_hotspot("lantern")
    check("roof harbor lantern lit (3 of 3)",
          g.flags().get("lanternRoof") and g.state()["memories"].get("lanterns") is True)

    # the ribbon payoff: tie it to the vane, watch it fly
    g.click_item("ribbon")
    g.click_hotspot("vane")
    check("storm ribbon tied to the vane",
          g.flags().get("ribbonFlown") and "ribbon" not in g.inventory()
          and g.state()["memories"].get("ribbon") is True)
    g.click_hotspot("vane")
    check("vane still flies the ribbon", g.flags().get("ribbonFlown"))
    # rings set + ribbon flown: the telescope's fourth view blazes
    g.click_hotspot("telescope", settle=False)
    g.wait_until(lambda: "blazing now" in (page.text_content("#line") or ""), 10, "telescope view 4 types out")
    check("telescope view 4: rings and ribbon", "blazing now" in (page.text_content("#line") or ""))
    g.advance()

    # down to Odessa: three lanterns earn a greeting and a topic of their own
    g.click_hotspot("doorDown")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall for Odessa")
    g.click_hotspot("odessa", settle=False)
    g.wait_until(lambda: "lanterns burning" in (page.text_content("#line") or ""), 10, "lantern greeting types out")
    check("Odessa greets the lit harbor", "lanterns burning" in (page.text_content("#line") or ""))
    g.advance()
    g.click_topic("The three lanterns are lit")
    g.wait_until(lambda: "counted them" in (page.text_content("#line") or ""), 10, "lantern topic types out")
    check("Odessa lantern topic", "counted them" in (page.text_content("#line") or ""))
    g.advance()
    g.click_topic("Back to work")
    g.advance()
    g.click_hotspot("ladder")
    g.wait_until(lambda: g.scene() == "observatory", 10, "observatory again")

    g.click_hotspot("doorTower")
    g.wait_until(lambda: g.scene() == "tower", 10, "enter tower")
    check("tower entered", g.scene() == "tower")
    g.click_hotspot("bracket")
    check("lens fitted", g.flags().get("lensFitted"))
    g.click_hotspot("lamp", settle=False)
    g.advance()
    page.wait_for_selector("#panel-choice:not([hidden])")
    check("ending choice offered", True)
    g.click_choice("b")  # signal light
    check("light ending chosen", g.state()["ending"] == "light")
    g.page.wait_for_timeout(900)  # beam mid-sweep, ribbon streaming, gulls up
    g.shot("3-tower.jpg")

    g.click_hotspot("dockpath")
    g.wait_until(lambda: g.scene() == "dock", 10, "enter dock")
    check("dawn dock reached", g.scene() == "dock")
    g.page.wait_for_timeout(2800)  # let Odessa's dawn line finish typing
    g.shot("4-dock.jpg")
    g.advance()
    page.wait_for_selector("#panel-ending:not([hidden])", timeout=15000)
    title = page.text_content("#ending-title")
    check("light ending panel", "Light" in title)
    body = page.text_content("#ending-text")
    check("ending remembers stars", "five brass stars" in body)
    check("ending remembers tea", "teacup" in body)
    check("ending remembers charts choice", "forty years of coastlines" in body)
    check("ending remembers the storm ribbon", "red ribbon still flies" in body)
    check("ending remembers the three lanterns", "three harbor lanterns burned" in body)
    check("ending remembers the paper boat", "paperclips" in body)
    check("ending remembers the tide chart", "chart said it would" in body)


def run_bell_ending(page):
    print("== run 2: bell ending, minimal route, refusals ==")
    g = Game(page)
    page.click("#btn-start")
    g.advance()
    g.click_hotspot("table")
    g.click_hotspot("drawer")
    g.click_hotspot("odessa", settle=False)
    g.advance()
    g.click_topic("Where did the shards fall?")
    g.advance()
    page.wait_for_selector("#panel-choice:not([hidden])")
    g.click_choice("b")  # keep the lamps lit
    check("mid-night choice: signal", g.state()["choice"] == "signal")
    g.click_topic("Back to work")
    g.advance()

    # refusal: sluice wheel before oil
    g.click_hotspot("doorStair")
    g.wait_until(lambda: g.scene() == "stair", 10, "stair")
    g.click_hotspot("wheel")
    check("unoiled wheel refuses", not g.flags().get("drained") and not g.flags().get("wheelOiled"))
    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall")

    g.click_hotspot("doorVault")
    g.wait_until(lambda: g.scene() == "vault", 10, "vault")
    g.click_hotspot("chartwall")
    solve_safe(g)
    g.click_hotspot("safe")
    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall")
    g.flush_revisit()  # the first-shard revisit line speaks here too
    g.click_hotspot("doorBoat")
    g.wait_until(lambda: g.scene() == "boathouse", 10, "boathouse")
    g.click_hotspot("lamp")
    g.click_hotspot("shelf")
    g.click_hotspot("cabin")
    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall")
    g.click_hotspot("doorStair")
    g.wait_until(lambda: g.scene() == "stair", 10, "stair")
    g.click_hotspot("wheel")
    g.click_hotspot("wheel")
    g.click_hotspot("cabinet")
    combine_lens(g)
    g.click_hotspot("doorHall")
    g.wait_until(lambda: g.scene() == "hall", 10, "hall")
    g.flush_revisit()  # the whole-lens revisit line speaks here too
    g.click_hotspot("ladder")
    g.wait_until(lambda: g.scene() == "observatory", 10, "observatory")
    g.click_hotspot("vane")
    check("bare vane without the ribbon stays bare", not g.flags().get("ribbonFlown"))
    g.click_hotspot("hatch")
    solve_rings(g)
    g.click_hotspot("crow")
    g.click_hotspot("doorTower")
    g.wait_until(lambda: g.scene() == "tower", 10, "tower")
    g.click_hotspot("bracket")
    g.click_hotspot("lamp", settle=False)
    g.advance()
    page.wait_for_selector("#panel-choice:not([hidden])")
    g.click_choice("a")  # fog bell
    check("bell ending chosen", g.state()["ending"] == "bell")
    g.click_hotspot("dockpath")
    g.wait_until(lambda: g.scene() == "dock", 10, "dock")
    g.wait_until(lambda: g.busy(), 10, "dawn dialogue begins")
    end = time.time() + 30
    while time.time() < end:
        if page.locator("#panel-ending:not([hidden])").count() > 0:
            break
        g.advance()
        page.wait_for_timeout(300)
    page.wait_for_selector("#panel-ending:not([hidden])", timeout=15000)
    title = page.text_content("#ending-title")
    check("bell ending panel", "Bell" in title)
    body = page.text_content("#ending-text")
    check("bell ending remembers lamps choice", "redrawn" in body)
    check("bell ending without ribbon chain has no ribbon payoff",
          "red ribbon" not in body and not g.flags().get("ribbonFlown"))
    check("bell ending without lanterns has no lantern payoff",
          "harbor lanterns burned" not in body
          and not g.flags().get("lanternHall") and not g.flags().get("lanternStair")
          and not g.flags().get("lanternRoof"))
    check("bell ending without the boat has no boat payoff",
          "paperclips" not in body and "paperboat" not in g.inventory()
          and not g.state()["memories"].get("tideChart"))


def run_mobile(browser, errors, external):
    print("== mobile: 390px layout, playable by tap ==")
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            has_touch=True, is_mobile=True)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: external.append(r.url) if not r.url.startswith("http://localhost") else None)
    page.goto(URL)
    page.wait_for_function("() => !!window.__game")
    g = Game(page)
    scroll_w = page.evaluate("() => document.documentElement.scrollWidth")
    check("mobile: no horizontal overflow", scroll_w <= 392)
    check("mobile: title + goal visible",
          page.locator("#panel-title:not([hidden])").count() == 1
          and "Find the 3 lens shards" in (page.text_content(".goal-box") or ""))
    box = page.locator("#game").bounding_box()
    check("mobile: canvas fits the phone", box["width"] <= 392)
    page.tap("#btn-start")
    g.advance()
    check("mobile: night begins", g.scene() == "hall")
    g.click_hotspot("table")
    check("mobile: tap takes the copper key", "copperkey" in g.inventory())
    check("mobile: objective readable", len(page.text_content("#objective") or "") > 10)
    page.close()


def main():
    server = subprocess.Popen(
        ["node", "serve.ts", "--port", str(PORT)],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        time.sleep(1.2)
        errors = []
        external = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={"width": 1024, "height": 784})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("request", lambda r: external.append(r.url) if not r.url.startswith("http://localhost") else None)
            page.goto(URL)
            page.wait_for_function("() => !!window.__game")
            run_cover(page)
            run_light_ending(page)
            page.click("#btn-again")
            page.wait_for_selector("#panel-title:not([hidden])")
            run_bell_ending(page)
            run_mobile(browser, errors, external)
            browser.close()
        check("zero page errors", len(errors) == 0)
        if errors:
            print("    errors:", errors[:5])
        check("zero external requests", len(external) == 0)
        if external:
            print("    external:", external[:5])
    finally:
        server.terminate()
    print(f"\n{passed} passed, {len(failed)} failed")
    if failed:
        print("FAILED:", failed)
        sys.exit(1)


if __name__ == "__main__":
    main()
