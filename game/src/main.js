// main.js — boots The Last Ferry Bell and wires the pier together:
// pointer input, Wren's walking, the dialogue flow, the satchel, the HUD
// and the ending sequence. Story rules live in puzzle.js; painting lives
// in scene.js and characters.js.

import { FerryAudio } from "./audio.js";
import { drawBram, drawCat, drawWren } from "./characters.js";
import { DialogueBox, endingLines, hintLineFor, wrenOpeningLines } from "./dialogue.js";
import { drawHotspotGlints, drawHoverOutline, hotspotAt } from "./hotspots.js";
import { InventoryStrip } from "./inventory.js";
import {
  bramTopicOutcome,
  bramTopicsFor,
  createGameState,
  currentObjective,
  elapsedSeconds,
  interactWithHotspot,
} from "./puzzle.js";
import { drawBackdrop, drawForegroundFog, drawPierObjects } from "./scene.js";

const WALK_SPEED = 300; // pixels per second: brisk, never a wait
const WALK_MIN_Y = 332;
const WALK_MAX_Y = 386;
const BRAM_X = 848;
const BRAM_GROUND_Y = 372;
const CAT_X = 584;
const CAT_GROUND_Y = 358;

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const hoverTag = document.getElementById("hover-tag");
const objectiveEl = document.getElementById("objective");
const endCard = document.getElementById("end-card");
const endStats = document.getElementById("end-stats");

const state = createGameState();
const audio = new FerryAudio();
const dialogue = new DialogueBox(
  document.getElementById("dialogue-bar"),
  document.getElementById("speaker-chip"),
  document.getElementById("dialogue-text"),
  document.getElementById("choice-row"),
);
const inventoryStrip = new InventoryStrip(
  document.getElementById("inventory-slots"),
  document.getElementById("inventory-tip"),
  () => {},
);

const wren = {
  x: 470,
  y: 372,
  targetX: 470,
  targetY: 372,
  facing: 1,
  walking: false,
  pendingHotspot: null,
};

let hoveredSpot = null;
let catAwakeUntil = 0;
let endingStartedAt = null;
let endingLinesShown = false;

/* ------------------------------------------------------------ outcomes */

function refreshHud() {
  objectiveEl.textContent = currentObjective(state);
  inventoryStrip.render(state);
}

function playOutcomeSound(outcome) {
  if (outcome.sound === "bell") audio.tollBell();
  else if (outcome.sound === "chime") audio.progressChime();
  else if (outcome.sound === "blip") audio.clickBlip();
  if (outcome.fireStarted) audio.startCrackle();
}

/** Render one puzzle outcome: sounds, satchel changes, lines, then follow-ups. */
function applyOutcome(outcome) {
  playOutcomeSound(outcome);
  if (outcome.addItem) state.inventory.push(outcome.addItem);
  if (outcome.consumeItem) {
    state.inventory = state.inventory.filter((item) => item !== outcome.consumeItem);
  }
  if (outcome.lines && outcome.lines.length > 0) {
    dialogue.sayLines(outcome.lines, () => afterOutcomeLines(outcome));
  } else {
    afterOutcomeLines(outcome);
  }
  refreshHud();
}

function afterOutcomeLines(outcome) {
  if (outcome.talkToBram) offerBramTopics();
  if (outcome.ending) beginEndingSequence();
  refreshHud();
}

function offerBramTopics() {
  const choices = bramTopicsFor(state).map((topic) => ({
    label: topic.label,
    pick: () => applyOutcome(bramTopicOutcome(state, topic.id)),
  }));
  dialogue.offerChoices(choices);
}

/* ------------------------------------------------------------- ending */

function beginEndingSequence() {
  if (endingStartedAt !== null) return;
  state.ended = true;
  endingStartedAt = performance.now();
  audio.soundHorn();
  refreshHud();
}

function updateEnding(now) {
  if (endingStartedAt === null) return;
  const elapsed = (now - endingStartedAt) / 1000;
  state.boatProgress = Math.min(1, elapsed / 4.5);
  if (state.boatProgress > 0.5) state.bramStanding = true;
  if (state.boatProgress >= 1 && !endingLinesShown) {
    endingLinesShown = true;
    dialogue.sayLines(endingLines(), showEndCard);
  }
}

function showEndCard() {
  const minutes = Math.floor(elapsedSeconds(state) / 60);
  const seconds = elapsedSeconds(state) % 60;
  endStats.textContent =
    `Crossing called in ${minutes}:${String(seconds).padStart(2, "0")} · ${state.clicks} clicks · ` +
    (state.pettedCat ? "Miso approved of you." : "Miso remains unimpressed.");
  endCard.hidden = false;
}

/* ------------------------------------------------------------- walking */

function walkWrenTo(x, y, pendingHotspot = null) {
  wren.targetX = Math.max(36, Math.min(924, x));
  wren.targetY = Math.max(WALK_MIN_Y, Math.min(WALK_MAX_Y, y));
  wren.pendingHotspot = pendingHotspot;
  wren.walking = true;
  if (wren.targetX !== wren.x) wren.facing = wren.targetX > wren.x ? 1 : -1;
}

function updateWren(dt) {
  if (!wren.walking) return;
  const dx = wren.targetX - wren.x;
  const dy = wren.targetY - wren.y;
  const distance = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (distance <= step) {
    wren.x = wren.targetX;
    wren.y = wren.targetY;
    wren.walking = false;
    if (wren.pendingHotspot) {
      const spot = wren.pendingHotspot;
      wren.pendingHotspot = null;
      runHotspotInteraction(spot);
    }
    return;
  }
  wren.x += (dx / distance) * step;
  wren.y += (dy / distance) * step;
  wren.facing = dx >= 0 ? 1 : -1;
}

function runHotspotInteraction(spot) {
  if (spot.id === "cat") catAwakeUntil = performance.now() + 2600;
  const outcome = interactWithHotspot(state, spot.id, inventoryStrip.selectedItem);
  inventoryStrip.clearSelection(state);
  applyOutcome(outcome);
}

/* --------------------------------------------------------------- input */

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  hoveredSpot = hotspotAt(point.x, point.y);
  canvas.classList.toggle("hotspot-hover", hoveredSpot !== null);
  if (hoveredSpot) {
    hoverTag.hidden = false;
    hoverTag.textContent = inventoryStrip.selectedItem
      ? `Use on: ${hoveredSpot.name}`
      : hoveredSpot.name;
    hoverTag.style.left = `${point.x}px`;
    hoverTag.style.top = `${point.y}px`;
  } else {
    hoverTag.hidden = true;
  }
});

canvas.addEventListener("pointerleave", () => {
  hoveredSpot = null;
  hoverTag.hidden = true;
  canvas.classList.remove("hotspot-hover");
});

canvas.addEventListener("pointerdown", (event) => {
  audio.ensureContext();
  state.clicks += 1;
  if (dialogue.busy) {
    dialogue.advance();
    return;
  }
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot && spot.stand) {
    walkWrenTo(spot.stand.x, spot.stand.y, spot);
  } else if (spot) {
    runHotspotInteraction(spot); // the moon: look up, no walking needed
  } else {
    walkWrenTo(point.x, point.y);
  }
});

document.getElementById("dialogue-bar").addEventListener("click", () => {
  audio.ensureContext();
  dialogue.advance();
});

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "Enter") {
    event.preventDefault();
    dialogue.advance();
  } else if (event.code === "Escape") {
    inventoryStrip.clearSelection(state);
  } else if (["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"].includes(event.code)) {
    dialogue.pickChoiceByIndex(Number(event.code.slice(-1)) - 1);
  }
});

document.getElementById("hint-button").addEventListener("click", () => {
  audio.ensureContext();
  if (!dialogue.busy) dialogue.sayLines([{ speaker: "Wren", text: hintLineFor(state) }]);
});

const soundButton = document.getElementById("sound-button");
soundButton.addEventListener("click", () => {
  audio.setEnabled(!audio.enabled);
  soundButton.textContent = audio.enabled ? "Sound: on" : "Sound: off";
  if (audio.enabled && state.fireLit) audio.startCrackle();
});

document.getElementById("restart-button").addEventListener("click", () => window.location.reload());
document.getElementById("play-again-button").addEventListener("click", () => window.location.reload());

/* ------------------------------------------------------------ render */

function renderFrame(now) {
  const timeSeconds = now / 1000;
  drawBackdrop(ctx, state, timeSeconds);
  drawPierObjects(ctx, state, timeSeconds);
  drawCat(ctx, CAT_X, CAT_GROUND_Y, { awake: now < catAwakeUntil, timeSeconds });
  drawBram(ctx, BRAM_X, BRAM_GROUND_Y, {
    standing: state.bramStanding,
    rubbingHands: state.handsWarm && !state.ropeTied,
    timeSeconds,
  });
  drawWren(ctx, wren.x, wren.y, { facing: wren.facing, walking: wren.walking, timeSeconds });
  drawHotspotGlints(ctx, timeSeconds, hoveredSpot ? hoveredSpot.id : null);
  drawHoverOutline(ctx, hoveredSpot);
  drawForegroundFog(ctx, timeSeconds);
}

let lastFrameAt = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  updateWren(dt);
  updateEnding(now);
  if (state.bellSwing > 0) state.bellSwing = Math.max(0, state.bellSwing - dt * 0.35);
  renderFrame(now);
  requestAnimationFrame(gameLoop);
}

/* --------------------------------------------------------------- boot */

refreshHud();
dialogue.sayLines(wrenOpeningLines());
requestAnimationFrame(gameLoop);

// A small handle for automated play-testing: the live state, nothing more.
window.__ferryGame = { state, wren, dialogue };
