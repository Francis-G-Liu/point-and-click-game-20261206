// ui.js — the satchel strip, the objective line, the three-level hint
// button, and the title, choice and ending panels.

import { state, currentObjective, saveGame } from "./state.js";
import { ITEMS, combineItems } from "./story.js";
import { say } from "./dialogue.js";
import * as sfx from "./audio.js";

let hooks = { onStart: () => {}, onContinue: () => {}, onRestart: () => {}, onChoose: () => {} };
let hintLevel = 0;
let lastObjectiveTarget = null;

export function initUI(h) {
  hooks = h;
  document.getElementById("hintbtn").addEventListener("click", showHint);
  document.getElementById("mutebtn").addEventListener("click", () => {
    sfx.setMuted(!sfx.isMuted());
    document.getElementById("mutebtn").textContent = sfx.isMuted() ? "Sound: off" : "Sound: on";
  });
  document.getElementById("restartbtn").addEventListener("click", () => hooks.onRestart());
  document.getElementById("startbtn").addEventListener("click", () => hooks.onStart());
  document.getElementById("continuebtn").addEventListener("click", () => hooks.onContinue());
  document.getElementById("endingrestart").addEventListener("click", () => hooks.onRestart());
  document.getElementById("choicebell").addEventListener("click", () => {
    hideChoice();
    hooks.onChoose("bell");
  });
  document.getElementById("choicelight").addEventListener("click", () => {
    hideChoice();
    hooks.onChoose("light");
  });
}

export function showContinueButton(show) {
  document.getElementById("continuebtn").hidden = !show;
}

export function hideTitle() {
  document.getElementById("titlepanel").hidden = true;
}

export function showTitle() {
  document.getElementById("titlepanel").hidden = false;
  document.getElementById("endingpanel").hidden = true;
}

export function renderObjective() {
  const objective = currentObjective();
  document.getElementById("objective").textContent = objective.text;
  if (objective.target !== lastObjectiveTarget) {
    hintLevel = 0;
    lastObjectiveTarget = objective.target;
  }
}

export function showHint() {
  if (!state.started || state.ended) return;
  const objective = currentObjective();
  const hints = objective.hints;
  const text = hints[Math.min(hintLevel, hints.length - 1)];
  hintLevel = Math.min(hintLevel + 1, hints.length - 1);
  sfx.playClick();
  say([{ who: "Hint", text }]);
}

export function renderInventory() {
  const strip = document.getElementById("inventory");
  strip.innerHTML = "";
  for (const itemId of state.inventory) {
    const item = ITEMS[itemId];
    if (!item) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "itemslot" + (state.selectedItem === itemId ? " selected" : "");
    btn.dataset.item = itemId;
    const icon = document.createElement("span");
    icon.className = "itemicon";
    icon.textContent = item.icon;
    btn.appendChild(icon);
    btn.appendChild(document.createTextNode(item.name));
    btn.addEventListener("click", () => onItemClicked(itemId));
    strip.appendChild(btn);
  }
  const label = document.getElementById("selectedlabel");
  if (state.selectedItem && ITEMS[state.selectedItem]) {
    label.textContent = "Using: " + ITEMS[state.selectedItem].name + " — click a place, or another item to combine.";
  } else {
    label.textContent = state.inventory.length ? "Click an item to use it." : "Your satchel is empty.";
  }
}

function onItemClicked(itemId) {
  sfx.playClick();
  if (state.selectedItem && state.selectedItem !== itemId) {
    const first = state.selectedItem;
    state.selectedItem = null;
    combineItems(first, itemId);
    refreshUI();
    return;
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  renderInventory();
}

export function refreshUI() {
  renderInventory();
  renderObjective();
  saveGame();
}

export function showChoice() {
  document.getElementById("choicepanel").hidden = false;
}

export function hideChoice() {
  document.getElementById("choicepanel").hidden = true;
}

export function showEnding(report) {
  document.getElementById("endingtitle").textContent = report.title;
  document.getElementById("endingtext").textContent = report.text;
  const echoes = document.getElementById("endingechoes");
  echoes.innerHTML = "";
  for (const line of report.echoes) {
    const p = document.createElement("div");
    p.textContent = line;
    echoes.appendChild(p);
  }
  document.getElementById("endingpanel").hidden = false;
}
