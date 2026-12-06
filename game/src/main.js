// main.js — boots The Last Ferry Bell and wires both acts together:
// pointer input with instant reactions, Wren's gaited walking, scene
// changes between pier and ferry deck, the bell's three-toll ceremony,
// the lamp's waking, and the departure. Story rules live in puzzle.js
// and memory.js; painting lives in scene.js, ferry.js and characters.js.

import { FerryAudio } from "./audio.js";
import { drawBram, drawCat, drawSela, drawWren } from "./characters.js";
import { DialogueBox, endingLines, wrenOpeningLines } from "./dialogue.js";
import { ParticleField, RingWaves, drawClickMarker, drawReactionBubble, drawVignette } from "./effects.js";
import { drawFerryBackdrop, drawFerryDeck } from "./ferry.js";
import { VERB_LABELS, drawCursorBadge, drawHotspotGlints, drawHoverOutline, hotspotAt } from "./hotspots.js";
import { InventoryStrip } from "./inventory.js";
import {
  bramTopicOutcome,
  bramTopicsFor,
  createGameState,
  currentObjective,
  dockedOutcomeLines,
  elapsedSeconds,
  hintLineFor,
  interactWithHotspot,
  reactionLineFor,
  selaTopicOutcome,
  selaTopicsFor,
} from "./puzzle.js";
import { drawPierBackdrop, drawPierObjects } from "./scene.js";

const WALK_MAX_SPEED = 310; // pixels per second: brisk, never a wait
const BRAM_X = 848;
const BRAM_GROUND_Y = 372;
const CAT_X = 584;
const CAT_GROUND_Y = 358;
const SELA_X = 148;
const SELA_GROUND_Y = 368;
const BELL_X = 700;
const BELL_Y = 112;
const BRAZIER_X = 164;
const BRAZIER_Y = 308;
const LAMP_X = 764;
const LAMP_Y = 182;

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
const particles = new ParticleField();
const ringWaves = new RingWaves();

const wren = {
  x: 400,
  y: 372,
  targetX: 400,
  targetY: 372,
  facing: 1,
  walking: false,
  walkPhase: 0,
  speed: 0,
  pendingHotspot: null,
  pose: "idle",
  poseStartedAt: 0,
  reaction: null,
};

let hoveredSpot = null;
let pointer = { x: 0, y: 0, inside: false };
let clickMarker = null;
let catAwakeUntil = 0;
let catEatingUntil = 0;
let boatApproachStartedAt = null;
let dockedLinesShown = false;
let departureStartedAt = null;
let endingLinesShown = false;
let lastTollAt = 0;
let fogTarget = 0; // how far the tolls have pushed the fog; state.fogPart eases toward it
let emberTimer = 0;
let sceneFade = null; // { phase: "out"|"in", startedAt, targetScene }

/* ------------------------------------------------------------ outcomes */

function refreshHud() {
  objectiveEl.textContent = currentObjective(state);
  inventoryStrip.render(state);
}

function playOutcomeSound(outcome) {
  if (outcome.sound === "bell") audio.tollBell();
  else if (outcome.sound === "chime") audio.progressChime();
  else if (outcome.sound === "blip") audio.clickBlip();
  else if (outcome.sound === "purr") audio.purrCat();
  else if (outcome.sound === "whoosh") audio.lampWhoosh();
  else if (outcome.sound === "creak") audio.ropeCreak();
  else if (outcome.sound === "horn") audio.soundHorn();
  if (outcome.fireStarted) audio.startCrackle();
}

/** Render one puzzle outcome: sounds, satchel changes, lines, then follow-ups. */
function applyOutcome(outcome) {
  playOutcomeSound(outcome);
  if (outcome.addItem) state.inventory.push(outcome.addItem);
  if (outcome.consumeItem) {
    state.inventory = state.inventory.filter((item) => item !== outcome.consumeItem);
  }
  if (outcome.useAnim) startPose(outcome.useAnim === "pull" ? "pulling" : "using");
  if (outcome.useAnim === "spark") {
    if (state.scene === "deck") particles.burst(LAMP_X, LAMP_Y, "spark");
    else particles.burst(BRAZIER_X, BRAZIER_Y, "spark");
  }
  if (outcome.catFed) catEatingUntil = performance.now() + 4200;
  if (outcome.bellToll) stageBellToll(outcome.bellToll);
  if (outcome.lines && outcome.lines.length > 0) {
    dialogue.sayLines(outcome.lines, () => afterOutcomeLines(outcome));
  } else {
    afterOutcomeLines(outcome);
  }
  refreshHud();
}

function afterOutcomeLines(outcome) {
  if (outcome.talkToBram) offerBramTopics();
  if (outcome.talkToSela) offerSelaTopics();
  if (outcome.sceneChange) beginSceneChange(outcome.sceneChange);
  if (outcome.ending) beginBoatApproach();
  if (outcome.departing) beginDeparture();
  refreshHud();
}

function offerBramTopics() {
  const choices = bramTopicsFor(state).map((topic) => ({
    label: topic.label,
    pick: () => applyOutcome(bramTopicOutcome(state, topic.id)),
  }));
  dialogue.offerChoices(choices);
}

function offerSelaTopics() {
  const choices = selaTopicsFor(state).map((topic) => ({
    label: topic.label,
    pick: () => applyOutcome(selaTopicOutcome(state, topic.id)),
  }));
  dialogue.offerChoices(choices);
}

function startPose(pose) {
  wren.pose = pose;
  wren.poseStartedAt = performance.now();
}

/* ------------------------------------------- the bell's three tolls */

function stageBellToll(tollNumber) {
  lastTollAt = performance.now();
  ringWaves.emit(BELL_X, BELL_Y);
  fogTarget = Math.min(1, tollNumber * 0.34);
  if (tollNumber === 2) {
    // a lantern glimmer: the boat has heard, and is turning toward the pier
    state.boatProgress = Math.max(state.boatProgress, 0.14);
  }
}

function beginBoatApproach() {
  if (boatApproachStartedAt !== null) return;
  boatApproachStartedAt = performance.now();
  audio.soundHorn();
  refreshHud();
}

function updateBoatApproach(now) {
  if (boatApproachStartedAt === null || dockedLinesShown) return;
  const elapsed = (now - boatApproachStartedAt) / 1000;
  state.boatProgress = Math.min(1, 0.14 + elapsed / 4.6);
  if (state.boatProgress > 0.5) state.bramStanding = true;
  if (state.boatProgress >= 1) {
    dockedLinesShown = true;
    state.boatDocked = true;
    state.act = 2;
    dialogue.sayLines(dockedOutcomeLines(), refreshHud);
    refreshHud();
  }
}

/* ------------------------------------------------------------- departure */

function beginDeparture() {
  if (departureStartedAt !== null) return;
  departureStartedAt = performance.now();
  refreshHud();
}

function updateDeparture(now) {
  if (departureStartedAt === null) return;
  const elapsed = (now - departureStartedAt) / 1000;
  state.departProgress = Math.min(1, elapsed / 6.5);
  if (state.departProgress >= 1 && !endingLinesShown) {
    endingLinesShown = true;
    state.ended = true;
    dialogue.sayLines(endingLines(), showEndCard);
  }
}

function showEndCard() {
  const minutes = Math.floor(elapsedSeconds(state) / 60);
  const seconds = elapsedSeconds(state) % 60;
  const catVerdict = state.fedCat
    ? "Miso fed, and approving."
    : state.pettedCat
      ? "Miso petted, and tolerant."
      : "Miso remains unimpressed.";
  const remembered = [];
  if (state.firstAction) remembered.push("what Wren touched first");
  if (state.readBoard) remembered.push("the timetable, quoted back");
  if (state.fireBeforeMeeting) remembered.push("the fire lit unasked");
  if (state.fedCat) remembered.push("Miso's verdict");
  endStats.textContent =
    `Crossing made in ${minutes}:${String(seconds).padStart(2, "0")} · ${state.clicks} clicks · ${catVerdict}` +
    (remembered.length > 0 ? ` Remembered tonight: ${remembered.join(", ")}.` : "");
  endCard.hidden = false;
}

/* ---------------------------------------------------------- scene change */

function beginSceneChange(targetScene) {
  if (sceneFade) return;
  sceneFade = { phase: "out", startedAt: performance.now(), targetScene };
}

function updateSceneFade(now) {
  if (!sceneFade) return 0;
  const t = Math.min(1, (now - sceneFade.startedAt) / 200);
  if (sceneFade.phase === "out") {
    if (t >= 1) {
      state.scene = sceneFade.targetScene;
      if (state.scene === "deck") {
        wren.x = 575; wren.y = 372; wren.facing = -1;
      } else {
        wren.x = 540; wren.y = 364; wren.facing = 1;
      }
      wren.targetX = wren.x;
      wren.targetY = wren.y;
      wren.walking = false;
      wren.pendingHotspot = null;
      hoveredSpot = null;
      sceneFade = { phase: "in", startedAt: now, targetScene: sceneFade.targetScene };
      refreshHud();
    }
    return t;
  }
  if (t >= 1) sceneFade = null;
  return 1 - t;
}

/* ------------------------------------------------------------- walking */

function walkBounds() {
  return state.scene === "deck"
    ? { minX: 44, maxX: 916, minY: 332, maxY: 388 }
    : { minX: 36, maxX: 924, minY: 332, maxY: 386 };
}

function walkWrenTo(x, y, pendingHotspot = null) {
  const bounds = walkBounds();
  wren.targetX = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  wren.targetY = Math.max(bounds.minY, Math.min(bounds.maxY, y));
  wren.pendingHotspot = pendingHotspot;
  wren.walking = true;
  if (wren.targetX !== wren.x) wren.facing = wren.targetX > wren.x ? 1 : -1;
}

function updateWren(dt) {
  if (!wren.walking) {
    wren.speed = 0;
    return;
  }
  const dx = wren.targetX - wren.x;
  const dy = wren.targetY - wren.y;
  const distance = Math.hypot(dx, dy);
  // ease in and out so starts and stops feel stepped, not teleported
  const desiredSpeed = Math.min(WALK_MAX_SPEED, 60 + distance * 2.2);
  wren.speed += (desiredSpeed - wren.speed) * Math.min(1, dt * 10);
  const step = wren.speed * dt;
  if (distance <= Math.max(step, 1.5)) {
    wren.x = wren.targetX;
    wren.y = wren.targetY;
    wren.walking = false;
    wren.speed = 0;
    if (wren.pendingHotspot) {
      const spot = wren.pendingHotspot;
      wren.pendingHotspot = null;
      runHotspotInteraction(spot);
    }
    return;
  }
  wren.x += (dx / distance) * step;
  wren.y += (dy / distance) * step;
  wren.walkPhase += step * 0.075; // stride length locked to distance travelled
  wren.facing = dx >= 0 ? 1 : -1;
}

function runHotspotInteraction(spot) {
  if (spot.id === "cat") catAwakeUntil = performance.now() + 2600;
  if (spot.id === "bell" && state.ropeTied && performance.now() - lastTollAt < 700) {
    wren.reaction = { text: "Slow and sure…", until: performance.now() + 1200 };
    return;
  }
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
  pointer = { x: point.x, y: point.y, inside: true };
  hoveredSpot = hotspotAt(state, point.x, point.y);
  canvas.className = hoveredSpot ? `verb-${hoveredSpot.verb}` : "";
  if (hoveredSpot) {
    hoverTag.hidden = false;
    hoverTag.textContent = inventoryStrip.selectedItem
      ? `Use on: ${hoveredSpot.name}`
      : `${VERB_LABELS[hoveredSpot.verb]} · ${hoveredSpot.name}`;
    hoverTag.style.left = `${point.x}px`;
    hoverTag.style.top = `${point.y}px`;
  } else {
    hoverTag.hidden = true;
  }
});

canvas.addEventListener("pointerleave", () => {
  hoveredSpot = null;
  pointer.inside = false;
  hoverTag.hidden = true;
  canvas.className = "";
});

canvas.addEventListener("pointerdown", (event) => {
  audio.ensureContext();
  state.clicks += 1;
  if (dialogue.busy) {
    dialogue.advance();
    return;
  }
  if (sceneFade) return;
  const point = canvasPoint(event);
  clickMarker = { x: point.x, y: point.y, at: performance.now() };
  const spot = hotspotAt(state, point.x, point.y);
  if (spot) {
    // instant feedback: Wren turns at once and breathes a reaction,
    // then walks. The click is answered before she arrives.
    if (point.x !== wren.x) wren.facing = point.x > wren.x ? 1 : -1;
    wren.reaction = { text: reactionLineFor(state, spot.id), until: performance.now() + 1700 };
    if (spot.stand) {
      walkWrenTo(spot.stand.x, spot.stand.y, spot);
    } else {
      runHotspotInteraction(spot); // the moon, the far shore: look up, no walking
    }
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
  } else if (/^Digit[1-7]$/.test(event.code)) {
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

function currentPose(now) {
  if (wren.pose === "idle") return { pose: "idle", poseT: 0 };
  const t = (now - wren.poseStartedAt) / 650;
  if (t >= 1) {
    wren.pose = "idle";
    return { pose: "idle", poseT: 0 };
  }
  return { pose: wren.pose, poseT: t };
}

function renderFrame(now) {
  const timeSeconds = now / 1000;
  const pose = currentPose(now);
  if (state.scene === "deck") {
    drawFerryBackdrop(ctx, state, timeSeconds);
    drawFerryDeck(ctx, state, timeSeconds);
    drawSela(ctx, SELA_X, SELA_GROUND_Y, { timeSeconds, lampLit: state.lampStage === "lit" });
  } else {
    drawPierBackdrop(ctx, state, timeSeconds);
    drawPierObjects(ctx, state, timeSeconds);
    drawCat(ctx, CAT_X, CAT_GROUND_Y, {
      awake: now < catAwakeUntil,
      eating: now < catEatingUntil,
      timeSeconds,
    });
    drawBram(ctx, BRAM_X, BRAM_GROUND_Y, {
      standing: state.bramStanding,
      rubbingHands: state.handsWarm && !state.ropeTied,
      timeSeconds,
    });
  }
  drawWren(ctx, wren.x, wren.y, {
    facing: wren.facing,
    walking: wren.walking,
    walkPhase: wren.walkPhase,
    pose: pose.pose,
    poseT: pose.poseT,
    timeSeconds,
  });
  ringWaves.draw(ctx);
  particles.draw(ctx);
  drawHotspotGlints(ctx, state, timeSeconds, hoveredSpot ? hoveredSpot.id : null);
  drawHoverOutline(ctx, hoveredSpot);
  drawClickMarker(ctx, clickMarker, now);
  drawReactionBubble(ctx, wren, now);
  if (hoveredSpot && pointer.inside) drawCursorBadge(ctx, pointer.x, pointer.y, hoveredSpot.verb);
  drawVignette(ctx);
}

let lastFrameAt = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  updateWren(dt);
  updateBoatApproach(now);
  updateDeparture(now);
  if (state.bellSwing > 0) state.bellSwing = Math.max(0, state.bellSwing - dt * 0.35);
  state.fogPart += (fogTarget - state.fogPart) * Math.min(1, dt * 1.4);
  particles.update(dt);
  ringWaves.update(dt);
  emberTimer -= dt;
  if (state.fireLit && state.scene === "pier" && emberTimer <= 0) {
    particles.burst(BRAZIER_X, BRAZIER_Y, "ember");
    emberTimer = 0.35;
  }
  const fadeAlpha = updateSceneFade(now);
  renderFrame(now);
  if (fadeAlpha > 0) {
    ctx.fillStyle = `rgba(3, 5, 14, ${fadeAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(gameLoop);
}

/* --------------------------------------------------------------- boot */

refreshHud();
dialogue.sayLines(wrenOpeningLines());
requestAnimationFrame(gameLoop);

// A small handle for automated play-testing: the live state, nothing more.
window.__ferryGame = { state, wren, dialogue };
