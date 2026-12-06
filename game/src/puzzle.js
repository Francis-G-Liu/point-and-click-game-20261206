// puzzle.js — the story logic of The Last Ferry Bell.
// The puzzle is a chain of causes, not a combine-everything grid:
//   the bell rope has snapped → Bram's hands are too numb to tie the knot →
//   a lit brazier warms his hands → he ties the fisherman's knot →
//   Wren rings the bell three times → the ferry answers through the fog.
// Every function here reads and mutates one plain state object, so the whole
// quest can be reasoned about (and tested) without the renderer.

import {
  bellRingLines,
  bramFarewellLines,
  bramGreetingLines,
  bramTopicLines,
  examineBellLines,
  examineBoardLines,
  examineBrazierLines,
  examineCatLines,
  examineMoonLines,
  examineWoodpileLines,
  lightBrazierLines,
  takeKindlingLines,
} from "./dialogue.js";
import { ITEM_FLINT, ITEM_KINDLING } from "./inventory.js";

export function createGameState() {
  return {
    // story flags
    metBram: false,
    sawRope: false,
    readBoard: false,
    pettedCat: false,
    hasKindling: false,
    fireLit: false,
    handsWarm: false,
    ropeTied: false,
    bellRings: 0,
    ended: false,
    // presentation state the renderer reads
    bellSwing: 0,
    boatProgress: 0,
    bramStanding: false,
    // satchel + bookkeeping
    inventory: [ITEM_FLINT],
    clicks: 0,
    startedAt: Date.now(),
  };
}

/** The one-line objective shown in the HUD for the current story stage. */
export function currentObjective(state) {
  if (state.ended) return "The ferry is here. Mind the step.";
  if (state.ropeTied) return `Ring the ferry bell — ${state.bellRings} of 3 tolls sounded.`;
  if (state.handsWarm) return "Ask Bram to tie the bell rope.";
  if (state.fireLit) return "The brazier is lit. Talk to Bram.";
  if (state.hasKindling) return "Light the brazier with the flint striker.";
  if (state.metBram || state.sawRope) return "Warm Bram's hands: the brazier needs dry kindling.";
  return "Find a way to call the ferry through the fog.";
}

/** Topics Bram will discuss right now, in menu order. */
export function bramTopicsFor(state) {
  const topics = [
    { id: "bell", label: "Ask about the bell" },
    { id: "fog", label: "Ask about the fog" },
    { id: "cat", label: "Ask about Miso the cat" },
  ];
  if (state.handsWarm && !state.ropeTied) {
    topics.push({ id: "knot", label: "Ask Bram to tie the rope" });
  }
  topics.push({ id: "leave", label: "Leave him be" });
  return topics;
}

/**
 * Resolve one click on a hotspot (after Wren has walked to it).
 * Returns an outcome: { lines, sound?, addItem?, consumeItem?, talkToBram?,
 * ending? }. State flags are updated here; the caller renders the outcome.
 */
export function interactWithHotspot(state, hotspotId, selectedItem) {
  if (state.ended) {
    return { lines: [{ speaker: "Wren", text: "The boat is here. Time to cross." }] };
  }
  switch (hotspotId) {
    case "bell": return useBell(state, selectedItem);
    case "brazier": return useBrazier(state, selectedItem);
    case "woodpile": return useWoodpile(state, selectedItem);
    case "bram": return talkToBram(state, selectedItem);
    case "board": return readNoticeBoard(state);
    case "cat": return petCat(state);
    case "moon": return { lines: examineMoonLines() };
    default: return { lines: [{ speaker: "Wren", text: "Nothing to do there." }] };
  }
}

function useBell(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Wren", text: "Sparks won't mend a rope. The bell needs a knot, not a fire." }] };
  }
  if (!state.ropeTied) {
    const lines = examineBellLines(state);
    state.sawRope = true;
    return { lines };
  }
  state.bellRings += 1;
  state.bellSwing = 1;
  const lines = bellRingLines(state.bellRings);
  return { lines, sound: "bell", ending: state.bellRings >= 3 };
}

function useBrazier(state, selectedItem) {
  if (state.fireLit) return { lines: examineBrazierLines(state) };
  if (selectedItem === ITEM_FLINT) {
    if (!state.hasKindling) {
      return { lines: [{ speaker: "Wren", text: "Sparks die on cold ash. The brazier wants dry kindling first." }] };
    }
    state.fireLit = true;
    state.hasKindling = false;
    return { lines: lightBrazierLines(), sound: "chime", consumeItem: ITEM_KINDLING, fireStarted: true };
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

function talkToBram(state, selectedItem) {
  if (selectedItem === ITEM_FLINT) {
    return { lines: [{ speaker: "Bram", text: "Careful with that flint near my beard, girl. I've grown attached to it." }] };
  }
  if (selectedItem === ITEM_KINDLING) {
    return { lines: [{ speaker: "Bram", text: "Kindling? The brazier's over there, Wren. Put it where the fire goes." }] };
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
  return { lines: examineBoardLines() };
}

function petCat(state) {
  const lines = examineCatLines(state);
  const firstPet = !state.pettedCat;
  state.pettedCat = true;
  return { lines, sound: firstPet ? "blip" : undefined };
}

/** Seconds of play so far, for the end card. */
export function elapsedSeconds(state) {
  return Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
}
