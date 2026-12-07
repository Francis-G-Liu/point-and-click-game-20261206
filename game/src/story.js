// story.js — the puzzle chain and every interaction: the stuck drawer, the
// cellar spares, oil before wrench, the sun-moon-star dials, the frayed
// rope, and the choice of bell or light. Misuse answers are specific.

import { state, flag, setFlag, hasItem, giveItem, takeItem } from "./state.js";
import { say, showTopics, elianTopics, dawnTopics, INTRO_LINES } from "./dialogue.js";
import * as sfx from "./audio.js";

export const ITEMS = {
  screwdriver: { name: "Screwdriver", icon: "🪛" },
  brasskey: { name: "Brass key", icon: "🗝" },
  matches: { name: "Matches", icon: "🔥" },
  lantern: { name: "Lantern", icon: "🏮" },
  rope: { name: "Spare rope", icon: "🪢" },
  boundrope: { name: "Wire-bound rope", icon: "🪢" },
  cog: { name: "Spare cog", icon: "⚙" },
  wire: { name: "Copper wire", icon: "➰" },
  wrench: { name: "Wrench", icon: "🔧" },
  oil: { name: "Oil can", icon: "🛢" },
  fish: { name: "Dried fish", icon: "🐟" },
};

let hooks = { goScene: () => {}, openChoice: () => {}, finishEnding: () => {}, refresh: () => {} };

export function initStory(h) {
  hooks = h;
}

function lines(...ls) {
  return ls.map((t) => (typeof t === "string" ? { who: "Noor", text: t } : t));
}

const MISUSE = {
  "fish:stove": "Not on the stove. Pico would never forgive me, and frankly, neither would the fish.",
  "fish:bell": "The bell does not want a fish, Noor. Focus.",
  "oil:bell": "Oil on the great bell? Elian would hear about it from the next harbor.",
  "oil:drawer": "The drawer is wedged, not rusty. It wants leverage, not oil.",
  "wrench:drawer": "Too blunt. The drawer wants a flat blade, not a wrench.",
  "brasskey:crate": "The crate has nails, not a keyhole.",
  "matches:bellrope": "Absolutely not. The rope has suffered enough.",
  "matches:rope": "Setting the spare rope alight would solve nothing and alarm everyone.",
  "cog:bell": "The cog belongs in the gear train, not on the bell.",
  "wire:stove": "Copper wire in the stove? It would only get hot and smug.",
  "screwdriver:bell": "I am not unscrewing the great bell. Some lines hold.",
  "lantern:bolt": "Light won't loosen rust. Oil will.",
  "rope:bolt": "Tying the bolt up won't turn it. Oil, then the wrench.",
};

function misuse(hotspotId, itemId) {
  const specific = MISUSE[itemId + ":" + hotspotId];
  if (specific) return lines(specific);
  const item = ITEMS[itemId];
  return lines("The " + (item ? item.name.toLowerCase() : "thing") + " doesn't belong there. The tower is particular about its repairs.");
}

export function combineItems(a, b) {
  const pair = [a, b].sort().join("+");
  if (pair === "rope+wire") {
    takeItem("rope");
    takeItem("wire");
    giveItem("boundrope");
    sfx.playPickup();
    say(lines("Wire wound tight around the splice, turn over turn. This rope will hold a storm.", { who: "Noor", text: "Elian taught me that bind when I was nine. He'll pretend not to be pleased." }));
    hooks.refresh();
    return true;
  }
  if (pair === "lantern+matches") {
    return lightLantern();
  }
  say(lines("Those two don't make anything together. The tower prefers its repairs one honest step at a time."));
  return false;
}

function lightLantern() {
  if (flag("lanternLit")) {
    say(lines("The lantern already burns steady and bright."));
    return true;
  }
  setFlag("lanternLit");
  sfx.playPickup();
  say(lines("A match, a held breath — and the lantern catches. The dark just got smaller."));
  hooks.refresh();
  return true;
}

function talkToElian() {
  if (!flag("metElian")) {
    setFlag("metElian");
    say(INTRO_LINES, () => openElianTopics());
    hooks.refresh();
    return;
  }
  openElianTopics();
}

function openElianTopics() {
  showTopics(elianTopics(state), (topic) => {
    if (topic.id === "leave") {
      say(topic.lines);
      return;
    }
    say(topic.lines, () => openElianTopics());
  });
}

function checkDials() {
  if (!flag("cogInstalled")) return false;
  if (state.dials.every((d) => d === 0)) {
    setFlag("gearsTurning");
    sfx.playGearTurn();
    setTimeout(() => sfx.playClank(), 500);
    say(lines(
      "Sun up. Moon up. Star up —",
      { who: "", text: "Somewhere below, the great gears remember their work. Tick. Tock. The clock lives again." },
      "The gears turn! Now the bell rope, before midnight finds us."
    ));
    hooks.refresh();
    return true;
  }
  return false;
}

export function interact(hotspotId, itemId) {
  const f = state.flags;
  const use = itemId || null;
  switch (hotspotId) {
    case "elian":
      if (use) return say(misuse(hotspotId, use));
      return talkToElian();
    case "eliandawn":
      if (use) return say(misuse(hotspotId, use));
      return showTopics(dawnTopics(state), (topic) => {
        if (topic.id === "leave") return say(topic.lines);
        say(topic.lines, () => interact("eliandawn", null));
      });
    case "toolbox":
      if (use) return say(misuse(hotspotId, use));
      if (!f.tookScrewdriver) {
        setFlag("tookScrewdriver");
        giveItem("screwdriver");
        sfx.playPickup();
        say(lines("Elian's screwdriver, worn smooth by forty years of small rescues. Mine now, for the night."));
      } else {
        say(lines("Wrenches, pliers, a tin of screws sorted by hope. The screwdriver was the one I needed."));
      }
      break;
    case "drawer":
      if (use === "screwdriver" && !f.drawerOpen) {
        setFlag("drawerOpen");
        sfx.playClank();
        say(lines("Slide the blade in... lever... there. The drawer sighs open — and something brass glints inside."));
      } else if (use) {
        say(misuse(hotspotId, use));
      } else if (!f.drawerOpen) {
        say(lines("Wedged shut, swollen with the damp. Something inside rattles when I shake it. A flat blade could lever it open."));
      } else if (!f.tookKey) {
        setFlag("tookKey");
        giveItem("brasskey");
        sfx.playPickup();
        say(lines("The brass key to the cellar. Elian labels nothing and remembers everything."));
      } else {
        say(lines("Old tide tables and a stub of pencil. The key was the treasure here."));
      }
      break;
    case "stove":
      if (use) return say(misuse(hotspotId, use));
      if (!f.tookMatches) {
        setFlag("tookMatches");
        giveItem("matches");
        sfx.playPickup();
        say(lines("Matches, kept dry by the stove like everything important in this house."));
      } else if (!f.teaGiven) {
        setFlag("teaGiven");
        sfx.playPickup();
        say(lines(
          "The kettle takes its time, the way kettles do. Tea, strong, two sugars — the way he pretends not to like it.",
          { who: "Elian", text: "...You noticed my hands. Thank you, Noor. Now go and save my ship." }
        ));
      } else {
        say(lines("The stove ticks as it cools. The tea did its work."));
      }
      break;
    case "fish":
      if (use) return say(misuse(hotspotId, use));
      setFlag("tookFish");
      giveItem("fish");
      sfx.playPickup();
      say(lines("A dried fish, stiff as a bookmark. Pico has opinions about this fish."));
      break;
    case "pico":
      if (use === "fish") {
        setFlag("catFed");
        takeItem("fish");
        sfx.playMeow();
        say(lines(
          { who: "", text: "Pico accepts the fish with the gravity of a harbor official stamping a manifest." },
          "Fed and smug. He'll supervise the rest of the night."
        ));
      } else if (use) {
        say(misuse(hotspotId, use));
      } else if (f.catFed) {
        say(lines("Pico is asleep with one eye open, in case the dawn needs him."));
      } else {
        say(lines("Pico, harbor cat, inspector of stoves. He is watching the dried fish the way the fog watches the Petrel."));
      }
      break;
    case "trapdoor":
      if (use === "brasskey" && !f.trapdoorOpen) {
        setFlag("trapdoorOpen");
        sfx.playUnlock();
        say(lines("The brass key turns like it was oiled yesterday. Down we go."));
      } else if (use) {
        say(misuse(hotspotId, use));
      } else if (f.trapdoorOpen) {
        hooks.goScene("cellar");
        return;
      } else {
        say(lines("Locked. The cellar keeps the tower's spares — and its key is somewhere in this room."));
      }
      break;
    case "wallclock":
      if (use) return say(misuse(hotspotId, use));
      say(lines(f.gearsTurning
        ? "Tick. Tock. Eleven fifty-something and climbing. The clock is alive again — now the bell must speak."
        : "Eleven forty-seven, and holding. The second hand trembles like it wants to move and can't."));
      break;
    case "window":
      if (use) return say(misuse(hotspotId, use));
      say(lines("Rain, fog, and far out a single ship's lamp, patient as a held breath. Hold on, Petrel. We're coming."));
      break;
    case "stairsdoor":
      hooks.goScene("gearroom");
      return;
    case "doorworkshop":
      hooks.goScene("workshop");
      return;
    case "doorbelfry":
      hooks.goScene("belfry");
      return;
    case "stairsgear":
      hooks.goScene("gearroom");
      return;
    case "ladder":
      hooks.goScene("workshop");
      return;
    case "bolt":
      if (use === "oil" && !f.boltOiled) {
        setFlag("boltOiled");
        sfx.playPickup();
        say(lines("Oil into the rust, drop by patient drop. The bolt drinks it like the tower drinks rain."));
      } else if (use === "wrench") {
        if (!f.boltOiled) {
          say(lines("The wrench slips on the rust and nearly takes my knuckles with it. Oil first — Elian's rule, and he's right."));
        } else {
          setFlag("boltLoose");
          sfx.playClank();
          say(lines("Turn... turn... and the cracked cog drops into my hands, light as a secret. The axle stands bare, ready for the spare."));
        }
      } else if (use) {
        say(misuse(hotspotId, use));
      } else {
        say(lines(f.boltOiled ? "Oiled and glistening. Now the wrench can do its work." : "Rusted solid, orange as a sunset. Force won't move it — oil will, then the wrench."));
      }
      break;
    case "brokencog":
      if (use) return say(misuse(hotspotId, use));
      say(lines("Cracked clean through one tooth. Forty years of ticking, ended by one bad night. The spare in the cellar will take its place."));
      break;
    case "axle":
      if (use === "cog") {
        setFlag("cogInstalled");
        takeItem("cog");
        sfx.playClank();
        say(lines("The spare cog slides home with a soft, certain click. Now the three dials — sun, moon, star, all upright."));
      } else if (use) {
        say(misuse(hotspotId, use));
      } else {
        say(lines("A bare axle, waiting. The spare cog from the cellar crate should fit it exactly."));
      }
      break;
    case "dial0":
    case "dial1":
    case "dial2": {
      if (use) return say(misuse(hotspotId, use));
      if (f.gearsTurning) {
        say(lines("The dials sit true and the train runs sweet. I won't touch a working clock."));
        break;
      }
      const idx = Number(hotspotId.slice(4));
      state.dials[idx] = (state.dials[idx] + 1) % 4;
      sfx.playGearTurn();
      if (!f.cogInstalled) {
        say(lines("The dial turns, but with the cog missing the train just sighs. Cog first, then carvings."));
      } else if (!checkDials()) {
        const names = ["Sun", "Moon", "Star"];
        say(lines("The " + names[idx] + " wheel clicks round. " + (state.dials[idx] === 0 ? names[idx] + " stands upright. " : "") + "All three must stand upright together."));
      }
      break;
    }
    case "plate":
      if (use) return say(misuse(hotspotId, use));
      say(lines({ who: "", text: "Carved deep, in a hand older than Elian's: 'First the sun wakes, then the moon, then the star — each standing upright, or the tower sleeps.'" }, "Sun, moon, star — each upright. The dials, then."));
      break;
    case "wrench":
      if (use) return say(misuse(hotspotId, use));
      setFlag("tookWrench");
      giveItem("wrench");
      sfx.playPickup();
      say(lines("The good wrench, heavy as a promise. The rusty bolt doesn't stand a chance — after oil."));
      break;
    case "oilcan":
      if (use) return say(misuse(hotspotId, use));
      setFlag("tookOil");
      giveItem("oil");
      sfx.playPickup();
      say(lines("Machine oil, the tower's lifeblood. A little goes a long way — Elian's other rule."));
      break;
    case "greatgear":
      if (use) return say(misuse(hotspotId, use));
      say(lines(f.gearsTurning ? "Round and round, patient as the tide. The whole tower hums with it." : "The great gear, tall as I am, stopped mid-thought. It wants its cog back."));
      break;
    case "cellarlantern":
      if (use) return say(misuse(hotspotId, use));
      setFlag("tookLantern");
      giveItem("lantern");
      sfx.playPickup();
      say(lines("A storm lantern, sound and dry. It wants a flame — the stove upstairs keeps matches."));
      break;
    case "cellarrope":
      if (use) return say(misuse(hotspotId, use));
      setFlag("tookRope");
      giveItem("rope");
      sfx.playPickup();
      say(lines("Spare bell rope, coiled and tarred. Exactly what the belfry is begging for."));
      break;
    case "crate":
      if (use === "screwdriver" && !f.crateOpen) {
        setFlag("crateOpen");
        sfx.playClank();
        say(lines("Nails shriek, cedar gives — and there it is: a spare cog, oiled and wrapped, waiting forty years for tonight."));
      } else if (use) {
        say(misuse(hotspotId, use));
      } else if (!f.crateOpen) {
        say(lines("Nailed shut, stencilled 'SPARES — DO NOT BORROW'. A pry tool would argue with those nails."));
      } else if (!f.tookCog) {
        setFlag("tookCog");
        giveItem("cog");
        sfx.playPickup();
        say(lines("The spare cog, teeth perfect, hub true. Up to the gear room with you."));
      } else {
        say(lines("Straw, cedar shavings, and the ghost of a cog. The crate has given its gift."));
      }
      break;
    case "darkcorner":
      if (use) return say(misuse(hotspotId, use));
      if (!f.lanternLit) {
        say(lines("Dark as the inside of a pocket. Something might be there, but my eyes can't swear to it. I need the lantern lit."));
      } else if (!f.tookWire) {
        setFlag("tookWire");
        giveItem("wire");
        sfx.playPickup();
        say(lines("Copper wire, coiled bright. Elian binds rope splices with this — a wire-bound rope outlasts storms."));
      } else {
        say(lines("Just cobwebs and a very surprised spider. The wire was the treasure here."));
      }
      break;
    case "logbook":
      if (use) return say(misuse(hotspotId, use));
      if (!f.logbookRead) {
        setFlag("logbookRead");
        say(lines(
          { who: "", text: "Two hands, alternating down the years. The last page, in Elian's writing: 'The bell is for the ships. The light is for the ones who wait.'" },
          "Mother's hand on the page before. She kept this tower. Tonight it's mine."
        ));
      } else {
        say(lines("Bell for the ships, light for the ones who wait. I'll remember, whatever I choose."));
      }
      break;
    case "shelves":
      if (use) return say(misuse(hotspotId, use));
      say(lines("Pickles, preserves, and a jar labelled in a careful hand: 'Sister's plums — winter, do not touch, Elian.' The Petrel carries more than mail."));
      break;
    case "bell":
      if (use === "rope" || use === "boundrope") return installRope(use);
      if (use) return say(misuse(hotspotId, use));
      say(lines(f.ropeNew
        ? "The great bell, bronze and patient, rope renewed. " + (f.gearsTurning ? "Everything is ready. The choice is mine to make." : "Now the clock must turn before she can speak in time.")
        : "The great bell. Her rope is frayed to threads — one pull would end in a sad little snap and a long silence."));
      break;
    case "bellrope":
      if (use === "rope" || use === "boundrope") return installRope(use);
      if (use) return say(misuse(hotspotId, use));
      if (!f.ropeNew) {
        say(lines("Frayed through, strand by strand. The spare rope from the cellar belongs here — and copper wire could bind the splice to last."));
      } else if (!f.gearsTurning) {
        say(lines("New rope, honest and strong. But the bell must strike with the clock, and the clock still sleeps. Gears first."));
      } else {
        hooks.openChoice();
        return;
      }
      break;
    case "pigeons":
      if (use) return say(misuse(hotspotId, use));
      sfx.playPigeons();
      say(lines("Three pigeons, unbothered by storms, history, or apprentices. They'll have opinions about the bell, briefly."));
      break;
    case "shipview":
      if (use) return say(misuse(hotspotId, use));
      say(lines("The Petrel's lamp, swinging slow in the fog. She's listening for us. Midnight, Petrel. Hold on."));
      break;
    case "vane":
      if (use) return say(misuse(hotspotId, use));
      say(lines("The vane spins, settles, spins again. The wind is turning — by dawn this storm will be somebody else's problem."));
      break;
    case "ship":
      if (use) return say(misuse(hotspotId, use));
      say(lines("The Petrel, tied up safe, her crew already unloading the winter mail. Somewhere in those sacks: a sister's letters, forty winters unbroken."));
      break;
    case "harborlantern":
      if (use) return say(misuse(hotspotId, use));
      say(lines(state.ending === "light" ? "The harbor lantern, still burning steady. It brought her home without a sound." : "The harbor lantern, dark and resting. Tonight the bell did the talking."));
      break;
    default:
      say(lines("Nothing there but tower and weather."));
  }
  hooks.refresh();
}

function installRope(itemId) {
  const bound = itemId === "boundrope";
  setFlag("ropeNew");
  if (bound) setFlag("ropeReinforced");
  takeItem(itemId);
  sfx.playClank();
  say(lines(
    bound ? "Old rope down, new rope up, and the copper-bound splice seated like it grew there." : "Old rope down, new rope up. An honest knot, the way Elian taught me.",
    flag("gearsTurning") ? "Gears turning, rope renewed. Everything is ready — the choice is mine." : "Now the gears must turn, and then the tower can speak."
  ));
  hooks.refresh();
}

export function chooseEnding(kind) {
  state.ending = kind;
  state.ended = true;
  state.selectedItem = null;
  if (kind === "bell") {
    sfx.playBell();
    setTimeout(() => sfx.playBell(), 1400);
    setTimeout(() => sfx.playBell(), 2800);
    setTimeout(() => sfx.playShipHorn(), 3600);
  } else {
    sfx.playShipHorn();
    setTimeout(() => sfx.playShipHorn(), 1600);
  }
  hooks.goScene("dock");
  say(lines(
    kind === "bell"
      ? { who: "", text: "The rope pulls smooth. The great bell speaks — once, twice, across the black water — and far out in the fog, the Petrel's lamp swings toward home." }
      : { who: "", text: "No bell. Instead the harbor lantern flares up the wet stone, a steady thread of light — and far out in the fog, the Petrel turns toward it like a needle to north." }
  ), () => hooks.finishEnding());
  hooks.refresh();
}

export function endingReport() {
  const f = state.flags;
  const echoes = [];
  if (f.teaGiven) echoes.push("• Elian's hands were warm when he watched the dawn — your tea did that.");
  if (f.catFed) echoes.push("• Pico supervised the docking from the pier, fed and smug.");
  if (f.logbookRead) echoes.push("• Tonight, Noor writes the logbook's next page — the third hand in the tower's book.");
  if (f.ropeReinforced) echoes.push("• The wire-bound splice held through the whole storm, and will hold many more.");
  if (f.gearsTurning) echoes.push("• The harbor clock ticks on, true to the second, as if it never slept.");
  return {
    title: state.ending === "bell" ? "The Bell at Midnight" : "The Quiet Light",
    text: state.ending === "bell"
      ? "Twelve strokes rolled over the harbor, and the Petrel came in on the sound of them — mail, lamp oil, and a sister's letters, home before the last echo faded. The clock ticks. The tower stands. The night is saved."
      : "The bell stayed silent, and the light did the work: the Petrel followed the harbor lantern in through the fog and tied up as the sky went grey, then gold. The clock ticks. The tower stands. The night is saved.",
    echoes,
  };
}
