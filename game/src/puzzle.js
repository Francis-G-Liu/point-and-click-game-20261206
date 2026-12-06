// puzzle.js — the story logic of The Last Ferry Bell, in two acts.
// Act One is a chain of causes: the bell rope has snapped → Bram's hands
// are too numb to tie the knot → a lit brazier warms his hands → he ties
// the fisherman's knot → three tolls call the ferry through the fog.
// Act Two continues the chain aboard: the bow lamp is sooted → clean the
// glass → pour the oil → strike the spark → slacken the mooring → cast
// off. A side thread runs through both: feed Miso, and the lamp-keeper
// Sela trusts you with her oil. Every function reads and mutates one
// plain state object, so the whole quest can be reasoned about without
// the renderer.

import {
  bellRingLines,
  boatDockedLines,
  castOffLines,
  cleanLampLines,
  examineBarrelLines,
  examineBellLines,
  examineBoardLines,
  examineBrazierLines,
  examineCabinLines,
  examineCatLines,
  examineFarShoreLines,
  examineLampLines,
  examineMoonLines,
  examineWoodpileLines,
  feedCatLines,
  freeMooringLines,
  lightBrazierLines,
  lightLampLines,
  oilLampLines,
  takeFishLines,
  takeKindlingLines,
  takeOilCanLines,
  takeRagLines,
} from "./dialogue.js";
import { ITEM_FISH, ITEM_FLINT, ITEM_KINDLING, ITEM_OILCAN, ITEM_RAG } from "./inventory.js";
import {
  bramFarewellLines,
  bramGreetingLines,
  bramTopicLines,
  noteFirstAction,
  selaFarewellLines,
  selaGreetingLines,
  selaTopicLines,
} from "./memory.js";

export { bramTopicsFor, hintLineFor, reactionLineFor, selaTopicsFor } from "./memory.js";

export function createGameState() {
  return {
    // where Wren is
    scene: "pier",
    act: 1,
    // memory: what the ferrymen will remember about tonight
    firstAction: null,
    metBram: false,
    sawRope: false,
    readBoard: false,
    pettedCat: false,
    fedCat: false,
    fireBeforeMeeting: false,
    // Act One story flags
    hasFish: false,
    hasKindling: false,
    fireLit: false,
    handsWarm: false,
    ropeTied: false,
    bellRings: 0,
    boatProgress: 0,
    boatDocked: false,
    bramStanding: false,
    // Act Two story flags
    metSela: false,
    lampStage: "sooted", // sooted → clean → oiled → lit
    hasRag: false,
    ragTaken: false,
    hasOilCan: false,
    oilCanTaken: false,
    mooringFree: false,
    departed: false,
    ended: false,
    // presentation state the renderer reads
    bellSwing: 0,
    fogPart: 0,
    departProgress: 0,
    // satchel + bookkeeping
    inventory: [ITEM_FLINT],
    clicks: 0,
    startedAt: Date.now(),
  };
}

/** The one-line objective shown in the HUD for the current story stage. */
export function currentObjective(state) {
  if (state.departed) return "Crossing. Lamp lit, fog losing, far shore near.";
  if (state.scene === "deck") {
    if (state.mooringFree) return "Mooring free. Take the tiller and cast off.";
    if (state.lampStage === "lit") return "The bow lamp burns. Slacken the mooring cleat.";
    if (state.lampStage === "oiled") return "Clean and oiled. Strike the flint on the bow lamp.";
    if (state.lampStage === "clean") return "The lamp glass is clean. It wants oil.";
    return "Aboard the ferry. The bow lamp is sooted black — Sela keeps its rules.";
  }
  if (state.boatDocked) return "The ferry is here. Take the gangplank aboard.";
  if (state.ropeTied) return `Ring the ferry bell — ${state.bellRings} of 3 tolls sounded.`;
  if (state.handsWarm) return "Ask Bram to tie the bell rope.";
  if (state.fireLit) return "The brazier is lit. Talk to Bram.";
  if (state.hasKindling) return "Light the brazier with the flint striker.";
  if (state.metBram || state.sawRope) return "Warm Bram's hands: the brazier needs dry kindling.";
  return "Find a way to call the ferry through the fog.";
}

/**
 * Resolve one click on a hotspot (after Wren has walked to it).
 * Returns an outcome: { lines, sound?, addItem?, consumeItem?,
 * talkToBram?, talkToSela?, sceneChange?, useAnim?, bellToll?, ending? }.
 * State flags are updated here; the caller renders the outcome.
 */
export function interactWithHotspot(state, hotspotId, selectedItem) {
  noteFirstAction(state, hotspotId);
  if (state.departed) {
    return { lines: [{ speaker: "Wren", text: "The crossing is nearly done. The far shore can wait one more breath." }] };
  }
  if (state.scene === "deck") return interactOnDeck(state, hotspotId, selectedItem);
  switch (hotspotId) {
    case "bell": return useBell(state, selectedItem);
    case "brazier": return useBrazier(state, selectedItem);
    case "woodpile": return useWoodpile(state, selectedItem);
    case "barrel": return useBarrel(state, selectedItem);
    case "bram": return talkToBram(state, selectedItem);
    case "board": return readNoticeBoard(state);
    case "cat": return useCat(state, selectedItem);
    case "gangplank": return { lines: [{ speaker: "Wren", text: "Aboard, then. Mind the step, mind the lamp, mind Sela's rules." }], sceneChange: "deck", sound: "blip" };
    case "moon": return { lines: examineMoonLines() };
    default: return { lines: [{ speaker: "Wren", text: "Nothing to do there." }] };
  }
}

/* ------------------------------------------------------------- Act One */

function useBell(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Wren", text: "Sparks won't mend a rope. The bell needs a knot, not a fire." }] };
  }
  if (state.boatDocked) {
    return { lines: examineBellLines(state) };
  }
  if (state.bellRings >= 3) {
    return { lines: [{ speaker: "Wren", text: "Three tolls sounded. Now we wait — the boat always answers." }] };
  }
  if (!state.ropeTied) {
    const lines = examineBellLines(state);
    state.sawRope = true;
    return { lines };
  }
  state.bellRings += 1;
  state.bellSwing = 1;
  const lines = bellRingLines(state.bellRings);
  return { lines, sound: "bell", useAnim: "pull", bellToll: state.bellRings, ending: state.bellRings >= 3 };
}

function useBrazier(state, selectedItem) {
  if (state.fireLit) return { lines: examineBrazierLines(state) };
  if (selectedItem === ITEM_FLINT) {
    if (!state.hasKindling) {
      return { lines: [{ speaker: "Wren", text: "Sparks die on cold ash. The brazier wants dry kindling first." }] };
    }
    state.fireLit = true;
    state.hasKindling = false;
    state.fireBeforeMeeting = !state.metBram;
    return { lines: lightBrazierLines(), sound: "chime", consumeItem: ITEM_KINDLING, fireStarted: true, useAnim: "spark" };
  }
  if (selectedItem === ITEM_KINDLING) {
    return { lines: [{ speaker: "Wren", text: "Kindling alone won't light itself. Flint first, then patience." }] };
  }
  return { lines: examineBrazierLines(state) };
}

function useWoodpile(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Wren", text: "Setting Bram's whole woodpile alight would warm his hands, briefly, and end our friendship." }] };
  }
  if (!state.hasKindling && !state.fireLit) {
    state.hasKindling = true;
    return { lines: takeKindlingLines(), addItem: ITEM_KINDLING, sound: "blip" };
  }
  return { lines: examineWoodpileLines(state) };
}

function useBarrel(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Wren", text: "No. The barrel is Miso's larder, not a bonfire waiting to happen." }] };
  }
  if (!state.hasFish && !state.fedCat) {
    state.hasFish = true;
    return { lines: takeFishLines(), addItem: ITEM_FISH, sound: "blip" };
  }
  return { lines: examineBarrelLines(state) };
}

function useCat(state, selectedItem) {
  if (selectedItem === ITEM_FISH && !state.fedCat) {
    state.fedCat = true;
    state.pettedCat = true;
    state.hasFish = false;
    return { lines: feedCatLines(), sound: "purr", consumeItem: ITEM_FISH, catFed: true, useAnim: "using" };
  }
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Wren", text: "Absolutely not. Miso is the harbourmaster, not a campfire." }] };
  }
  const lines = examineCatLines(state);
  const firstPet = !state.pettedCat;
  state.pettedCat = true;
  return { lines, sound: firstPet ? "purr" : undefined, useAnim: "using" };
}

function talkToBram(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Bram", text: "Careful with that flint near my beard, girl. I've grown attached to it." }] };
  }
  if (selectedItem === ITEM_KINDLING) {
    return { lines: [{ speaker: "Bram", text: "Kindling? The brazier's over there, Wren. Put it where the fire goes." }] };
  }
  if (selectedItem === ITEM_FISH) {
    return { lines: [{ speaker: "Bram", text: "That fish has Miso's name on it, in spirit. Take it to the harbourmaster." }] };
  }
  const lines = bramGreetingLines(state);
  state.metBram = true;
  // Sitting by a lit brazier thaws his hands during the conversation.
  if (state.fireLit && !state.handsWarm) state.handsWarm = true;
  return { lines, talkToBram: true };
}

/** Resolve one conversation topic with Bram. */
export function bramTopicOutcome(state, topicId) {
  if (topicId === "leave") return { lines: bramFarewellLines(), endTalk: true };
  if (topicId === "knot") {
    state.ropeTied = true;
    return { lines: bramTopicLines("knot", state), sound: "chime", endTalk: true };
  }
  return { lines: bramTopicLines(topicId, state), talkToBram: true };
}

function readNoticeBoard(state) {
  state.readBoard = true;
  return { lines: examineBoardLines(state) };
}

/* ------------------------------------------------------------- Act Two */

function interactOnDeck(state, hotspotId, selectedItem) {
  switch (hotspotId) {
    case "lamp": return useBowLamp(state, selectedItem);
    case "rag": return takeRag(state);
    case "oilcan": return takeOilCan(state);
    case "sela": return talkToSela(state, selectedItem);
    case "cleat": return useMooringCleat(state, selectedItem);
    case "tiller": return useTiller(state);
    case "cabin": return { lines: examineCabinLines() };
    case "farshore": return { lines: examineFarShoreLines(state) };
    case "gangplank-back":
      return { lines: [{ speaker: "Wren", text: "Back to the pier a moment. Bram will have opinions about that too." }], sceneChange: "pier", sound: "blip" };
    default: return { lines: [{ speaker: "Wren", text: "Nothing to do there." }] };
  }
}

function useBowLamp(state, selectedItem) {
  if (state.lampStage === "lit") return { lines: examineLampLines(state) };
  if (selectedItem === ITEM_RAG) {
    if (state.lampStage === "sooted") {
      state.lampStage = "clean";
      return { lines: cleanLampLines(), sound: "chime", useAnim: "using" };
    }
    return { lines: [{ speaker: "Wren", text: "The glass is already clear. More polishing would just be showing off." }] };
  }
  if (selectedItem === ITEM_OILCAN) {
    if (state.lampStage === "sooted") {
      return { lines: [{ speaker: "Wren", text: "Oil behind black glass would only make a dirtier darkness. Clean first — keeper's order." }] };
    }
    if (state.lampStage === "clean") {
      state.lampStage = "oiled";
      return { lines: oilLampLines(), sound: "blip", useAnim: "using" };
    }
    return { lines: [{ speaker: "Wren", text: "The reservoir is full. More oil would drown the wick, not feed it." }] };
  }
  if (selectedItem === ITEM_FLINT) {
    if (state.lampStage === "sooted") {
      return { lines: [{ speaker: "Wren", text: "A spark behind soot-black glass? It would smoke, sulk, and teach me the order itself. Clean first." }] };
    }
    if (state.lampStage === "clean") {
      return { lines: [{ speaker: "Wren", text: "A dry wick takes no spark. Oil first — the lamp is thirsty, not shy." }] };
    }
    state.lampStage = "lit";
    return { lines: lightLampLines(), sound: "whoosh", useAnim: "spark", lampLit: true };
  }
  return { lines: examineLampLines(state) };
}

function takeRag(state) {
  state.ragTaken = true;
  state.hasRag = true;
  return { lines: takeRagLines(), addItem: ITEM_RAG, sound: "blip" };
}

function takeOilCan(state) {
  state.oilCanTaken = true;
  state.hasOilCan = true;
  return { lines: takeOilCanLines(), addItem: ITEM_OILCAN, sound: "blip" };
}

function talkToSela(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Sela", text: "A flint near my shawl, Wren? Sparks belong in lamps and braziers, in that order." }] };
  }
  const lines = selaGreetingLines(state);
  state.metSela = true;
  return { lines, talkToSela: true };
}

/** Resolve one conversation topic with Sela. */
export function selaTopicOutcome(state, topicId) {
  if (topicId === "leave") return { lines: selaFarewellLines(), endTalk: true };
  if (topicId === "oil") {
    state.oilCanTaken = true;
    state.hasOilCan = true;
    return { lines: selaTopicLines("oil", state), addItem: ITEM_OILCAN, sound: "chime", talkToSela: true };
  }
  return { lines: selaTopicLines(topicId, state), talkToSela: true };
}

function useMooringCleat(state, selectedItem) {
  if (state.mooringFree) {
    return { lines: [{ speaker: "Wren", text: "The mooring is free and coiled. Nothing holds the ferry but my nerve." }] };
  }
  if (state.lampStage !== "lit") {
    return {
      lines: [
        { speaker: "Bram", text: "Lamp first, Wren! I won't free a boat into fog she cannot light her way through!" },
        { speaker: "Sela", text: "He is right, and he enjoys that. Lamp, then rope, then tiller. In order." },
      ],
    };
  }
  state.mooringFree = true;
  return { lines: freeMooringLines(), sound: "creak", useAnim: "using" };
}

function useTiller(state) {
  if (!state.mooringFree) {
    if (state.lampStage !== "lit") {
      return { lines: [{ speaker: "Sela", text: "The tiller waits for the lamp, Wren. No light, no crossing. It is written down, which makes it nearly physics." }] };
    }
    return { lines: [{ speaker: "Wren", text: "The tiller would only drag us against the mooring. Free the cleat first — two ends, one rope." }] };
  }
  state.departed = true;
  return { lines: castOffLines(), sound: "horn", useAnim: "using", departing: true };
}

/** Lines for the moment the ferry docks and Act Two opens. */
export function dockedOutcomeLines() {
  return boatDockedLines();
}

/** Seconds of play so far, for the end card. */
export function elapsedSeconds(state) {
  return Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
}
