// main.js — boot, the render loop, walking, mouse and keyboard input,
// scene transitions, the idle hint pulse, and the playtest anchor hook.

import { state, resetState, loadGame, clearSave, saveGame, currentObjective, hasItem } from "./state.js";
import { paintScene, SCENE_NAMES } from "./scenes.js";
import { drawNoor, roundRect } from "./paint.js";
import { visibleHotspots, hotspotAt, hotspotCenter, verbLabel } from "./hotspots.js";
import { initDialogue, say, advanceDialogue, dialogueBusy, tickDialogue, topicsOpen, hideTopics } from "./dialogue.js";
import { initStory, interact, chooseEnding, endingReport } from "./story.js";
import { initUI, refreshUI, renderObjective, showChoice, showEnding, hideTitle, showTitle, showContinueButton, showHint } from "./ui.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const cursorLabel = document.getElementById("cursorlabel");
const FLOOR = 440;
const ENTRY_X = { workshop: 300, gearroom: 120, cellar: 170, belfry: 130, dock: 520 };

let walkTargetX = null;
let pendingAction = null;
let walkPhase = 0;
let hovered = null;
let focusIndex = -1;
let fade = 0;
let fadeTarget = 0;
let lastActionAt = performance.now();
let lastClickAt = 0;
let startTime = performance.now();

function now() {
  return (performance.now() - startTime) / 1000;
}

function goScene(sceneId) {
  state.scene = sceneId;
  state.noorX = ENTRY_X[sceneId] || 300;
  walkTargetX = null;
  pendingAction = null;
  hovered = null;
  focusIndex = -1;
  fade = 1;
  fadeTarget = 0;
  lastActionAt = performance.now();
  say([{ who: "", text: SCENE_NAMES[sceneId] + "." }]);
  refreshUI();
}

function activateHotspot(h, instant) {
  if (!h) return;
  lastActionAt = performance.now();
  const itemId = state.selectedItem;
  state.selectedItem = null;
  const run = () => interact(h.id, itemId);
  if (instant || Math.abs(state.noorX - h.walkX) < 8) {
    state.noorX = h.walkX;
    run();
  } else {
    walkTargetX = h.walkX;
    pendingAction = run;
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 960,
    y: ((event.clientY - rect.top) / rect.height) * 540,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  hovered = state.started ? hotspotAt(state, p.x, p.y) : null;
  if (hovered) {
    cursorLabel.textContent = verbLabel(hovered, state);
    cursorLabel.style.display = "block";
    cursorLabel.style.left = Math.min(880, p.x + 16) + "px";
    cursorLabel.style.top = Math.max(4, p.y - 34) + "px";
    canvas.style.cursor = "pointer";
  } else {
    cursorLabel.style.display = "none";
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("mouseleave", () => {
  hovered = null;
  cursorLabel.style.display = "none";
});

canvas.addEventListener("click", (event) => {
  if (!state.started) return;
  lastActionAt = performance.now();
  if (dialogueBusy()) {
    advanceDialogue();
    return;
  }
  if (topicsOpen()) return;
  const p = canvasPoint(event);
  const h = hotspotAt(state, p.x, p.y);
  const instant = performance.now() - lastClickAt < 320;
  lastClickAt = performance.now();
  sfx.playClick();
  if (h) {
    activateHotspot(h, instant);
  } else if (p.y > 300) {
    walkTargetX = Math.max(50, Math.min(910, p.x));
    pendingAction = null;
    state.selectedItem = null;
    refreshUI();
  }
});

document.addEventListener("keydown", (event) => {
  if (!state.started) return;
  lastActionAt = performance.now();
  if (event.key === "h" || event.key === "H") {
    showHint();
    return;
  }
  if (event.key === "m" || event.key === "M") {
    document.getElementById("mutebtn").click();
    return;
  }
  if (event.key === "Escape") {
    state.selectedItem = null;
    hideTopics();
    refreshUI();
    return;
  }
  const spots = visibleHotspots(state);
  if (event.key === "Tab") {
    event.preventDefault();
    focusIndex = (focusIndex + 1) % spots.length;
    hovered = spots[focusIndex];
    return;
  }
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    focusIndex = (focusIndex + 1) % spots.length;
    hovered = spots[focusIndex];
    return;
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    focusIndex = (focusIndex - 1 + spots.length) % spots.length;
    hovered = spots[focusIndex];
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    if (dialogueBusy()) {
      advanceDialogue();
      return;
    }
    if (focusIndex >= 0 && spots[focusIndex]) activateHotspot(spots[focusIndex], false);
  }
});

function startGame(fresh) {
  if (fresh) {
    resetState();
    clearSave();
  }
  state.started = true;
  hideTitle();
  sfx.startRain();
  lastActionAt = performance.now();
  if (fresh) {
    say([
      { who: "", text: "11:47 PM. The harbor clock has stopped, the storm is rising, and the mail ship Petrel is out in the fog." },
      { who: "Noor", text: "Master Elian is at the bench. He'll know what broke — he always does." },
    ]);
  }
  refreshUI();
}

initDialogue();
initStory({
  goScene,
  openChoice: () => {
    say([{ who: "Noor", text: "Gears turning, rope renewed. The Petrel is listening. How should she find us?" }], () => showChoice());
  },
  finishEnding: () => showEnding(endingReport()),
  refresh: refreshUI,
});
initUI({
  onStart: () => startGame(true),
  onContinue: () => {
    if (loadGame()) startGame(false);
  },
  onRestart: () => {
    resetState();
    clearSave();
    showTitle();
    showContinueButton(false);
    refreshUI();
  },
  onChoose: (kind) => chooseEnding(kind),
});

showContinueButton(loadGame());
if (state.started) {
  // A saved night was loaded for the Continue button; keep the title up.
  state.started = false;
}
renderObjective();

let lastFrame = performance.now();
function frame() {
  const tNow = performance.now();
  const dt = Math.min(0.05, (tNow - lastFrame) / 1000);
  lastFrame = tNow;
  const t = now();
  tickDialogue(dt);

  // Walking
  if (walkTargetX !== null) {
    const dx = walkTargetX - state.noorX;
    const step = 300 * dt;
    if (Math.abs(dx) <= step) {
      state.noorX = walkTargetX;
      walkTargetX = null;
      walkPhase = 0;
      if (pendingAction) {
        const run = pendingAction;
        pendingAction = null;
        run();
      }
    } else {
      state.noorX += Math.sign(dx) * step;
      state.facing = Math.sign(dx);
      walkPhase += dt;
    }
  }

  paintScene(ctx, state.scene, t, state);

  // Usable-place markers: a small gold dot breathes at the corner of
  // every live hotspot, so what can be touched reads at a glance.
  if (state.started && !state.ended) {
    ctx.save();
    for (const h of visibleHotspots(state)) {
      const pulse = 0.55 + Math.sin(t * 2.4 + h.x * 0.01) * 0.2;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#ffd76a";
      ctx.beginPath();
      ctx.arc(h.x + h.w - 7, h.y + 7, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = pulse * 0.5;
      ctx.strokeStyle = "#ffd76a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(h.x + h.w - 7, h.y + 7, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hover highlight: a warm outline and corner ticks on the live hotspot.
  const focusSpot = hovered && hovered.scene === state.scene ? hovered : null;
  if (focusSpot && state.started) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 215, 106, 0.9)";
    ctx.lineWidth = 2;
    roundRect(ctx, focusSpot.x, focusSpot.y, focusSpot.w, focusSpot.h, 8);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 215, 106, 0.08)";
    ctx.fill();
    ctx.restore();
  }

  // Idle pulse: after 45 quiet seconds, breathe around the next goal.
  if (state.started && !state.ended && performance.now() - lastActionAt > 45000 && !dialogueBusy()) {
    const targetId = currentObjective().target;
    const target = visibleHotspots(state).find((h) => h.id === targetId);
    if (target) {
      const pulse = 0.5 + Math.sin(t * 3) * 0.3;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 233, 168," + pulse + ")";
      ctx.lineWidth = 2.5;
      roundRect(ctx, target.x - 4, target.y - 4, target.w + 8, target.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  const carriesLantern = state.flags.lanternLit && hasItem("lantern");
  drawNoor(ctx, state.noorX, FLOOR, state.facing, walkPhase, carriesLantern);

  if (fade > 0.01) {
    ctx.fillStyle = "rgba(5,6,12," + fade + ")";
    ctx.fillRect(0, 0, 960, 540);
    fade += (fadeTarget - fade) * Math.min(1, dt * 5);
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest anchor: lets the maker's screenshot script aim real clicks at
// real hotspots. It exposes positions only; every action still goes
// through the same click path a player uses.
window.__clockwork = {
  state: () => state,
  hotspotCenter: (id) => {
    const h = visibleHotspots(state).find((s) => s.id === id);
    return h ? hotspotCenter(h) : null;
  },
  dialogueBusy: () => dialogueBusy(),
  topicsOpen: () => topicsOpen(),
};
