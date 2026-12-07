// main.js — the stage manager: boots the night, walks Wren to whatever you
// click, breathes golden markers over usable places, and keeps the weather
// moving. Mouse and keyboard both play the whole game.

import { S, resetState, currentObjective, saveGame, loadGame, clearSave, hasSave, ITEMS, SCENE_TITLES } from './state.js';
import { SCENE_PAINTERS } from './scenes.js';
import { drawWren, FLOOR, W, H } from './paint.js';
import { hotspotsFor, hitTest, labelFor } from './hotspots.js';
import { interact, combineItems, dawnSequence, hooks } from './story.js';
import { sideHooks, revisitLineFor, markRevisit } from './sidequests.js';
import { sayLines, advanceDialogue, dialogueBusy, hideDialogue } from './dialogue.js';
import { renderInventory, renderObjective, askHint, toast, selectedItem, clearSelection, setMuteLabel } from './ui.js';
import { sfx, wakeAudio, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const cursorLabel = document.getElementById('cursor-label');

let hover = null;          // hotspot under the cursor
let focusIndex = -1;       // keyboard-focused hotspot index
let pending = null;        // { hotspot } to use on arrival
let walkPhase = 0;
let lastActionAt = performance.now();
let fade = 0;              // 0 clear .. 1 black
let fadeTarget = 0;
let queuedScene = null;
let stepAt = 0;
let startedAt = performance.now();
let sceneTitleAt = 0;      // when the current scene title card began
let sceneTitleText = '';
let particles = [];        // pickup sparkles: {x,y,vx,vy,born,life,color}

const ENTRY_X = {
  hall: { stair: 150, vault: 870, boathouse: 678, observatory: 200, default: 300 },
  vault: { default: 170 },
  stair: { default: 884 },
  boathouse: { default: 170 },
  observatory: { hall: 170, tower: 880, default: 200 },
  tower: { default: 170 },
  dock: { default: 240 },
};
const FLOOR_Y = { dock: 556 };

function floorY() { return FLOOR_Y[S.scene] || FLOOR; }

function refresh() {
  renderObjective();
  renderInventory(combineItems);
  if (S.started) saveGame();
}
hooks.refresh = refresh;
hooks.toast = toast;
sideHooks.refresh = refresh;
sideHooks.toast = toast;
sideHooks.sparkle = (scene, id, color) => {
  const h = hotspotsFor(scene).find((x) => x.id === id);
  if (h) burst(h.x + h.w / 2, h.y + h.h / 2, color);
};
hooks.gotoScene = (scene) => {
  if (scene === S.scene) return;
  queuedScene = scene;
  fadeTarget = 1;
};

function arriveScene(scene) {
  const from = S.scene;
  S.scene = scene;
  sceneTitleText = SCENE_TITLES[scene] || '';
  sceneTitleAt = performance.now();
  const entries = ENTRY_X[scene] || { default: 300 };
  S.x = entries[from] || entries.default;
  S.tx = S.x;
  S.walking = false;
  pending = null;
  hover = null;
  cursorLabel.hidden = true;
  clearSelection();
  focusIndex = -1;
  refresh();
  if (scene === 'dock' && !S.flags.dawnSeen) {
    S.flags.dawnSeen = true;
    setTimeout(() => { dawnSequence(); }, 600);
  }
  // the hall notices what Wren carries back into it (once per milestone;
  // the milestone is consumed only when the line actually shows)
  const revisit = revisitLineFor(scene);
  if (revisit) {
    setTimeout(() => {
      if (!dialogueBusy()) { markRevisit(revisit.flag); sayLines([revisit.line]); }
    }, 950);
  }
}

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

function useHotspot(h) {
  lastActionAt = performance.now();
  const item = selectedItem();
  clearSelection();
  pending = { hotspot: h, item };
  S.tx = h.walkX;
  S.facing = S.tx >= S.x ? 1 : -1;
  S.walking = Math.abs(S.tx - S.x) > 4;
  if (!S.walking) arriveAndUse();
}

function burst(x, y, color = '#f0d9a0') {
  const now = performance.now();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 40 + Math.random() * 90;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, born: now, life: 650 + Math.random() * 350, color });
  }
}

async function arriveAndUse() {
  if (!pending) return;
  const { hotspot, item } = pending;
  pending = null;
  S.walking = false;
  const invBefore = S.inventory.length;
  const starsBefore = Object.keys(S.stars).length;
  await interact(S.scene, hotspot.id, item);
  // a small celebration when the satchel or the star count grows
  if (S.inventory.length > invBefore) burst(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2);
  if (Object.keys(S.stars).length > starsBefore) burst(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2, '#ffd98a');
  lastActionAt = performance.now();
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPos(ev);
  // the cursor keeps naming what answers back, even mid-conversation
  hover = hitTest(S.scene, p.x, p.y);
  if (hover) {
    const item = selectedItem();
    cursorLabel.textContent = labelFor(hover, item, item ? ITEMS[item].name : '');
    cursorLabel.hidden = false;
    const rect = canvas.getBoundingClientRect();
    cursorLabel.style.left = `${(p.x / W) * rect.width}px`;
    cursorLabel.style.top = `${(p.y / H) * rect.height}px`;
    canvas.style.cursor = 'pointer';
  } else {
    cursorLabel.hidden = true;
    canvas.style.cursor = 'crosshair';
  }
});
canvas.addEventListener('mouseleave', () => { cursorLabel.hidden = true; hover = null; });

canvas.addEventListener('click', (ev) => {
  wakeAudio();
  if (!S.started) return;
  if (dialogueBusy()) { advanceDialogue(); return; }
  const p = canvasPos(ev);
  const h = hitTest(S.scene, p.x, p.y);
  lastActionAt = performance.now();
  if (h) { useHotspot(h); return; }
  // walk to the clicked ground
  pending = null;
  S.tx = Math.max(40, Math.min(W - 40, p.x));
  S.facing = S.tx >= S.x ? 1 : -1;
  S.walking = Math.abs(S.tx - S.x) > 4;
  S.hurry = false;
});
canvas.addEventListener('dblclick', () => { S.hurry = true; });

document.getElementById('dialogue').addEventListener('click', () => {
  if (dialogueBusy()) advanceDialogue();
});

document.addEventListener('keydown', (ev) => {
  if (!S.started) return;
  const key = ev.key;
  if (dialogueBusy() && (key === 'Enter' || key === ' ')) { advanceDialogue(); ev.preventDefault(); return; }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
    ev.preventDefault();
    const list = hotspotsFor(S.scene);
    if (list.length === 0) return;
    const dir = key === 'ArrowLeft' ? -1 : 1;
    focusIndex = ((focusIndex + dir) % list.length + list.length) % list.length;
    hover = list[focusIndex];
    const item = selectedItem();
    cursorLabel.textContent = labelFor(hover, item, item ? ITEMS[item].name : '');
    cursorLabel.hidden = false;
    const rect = canvas.getBoundingClientRect();
    cursorLabel.style.left = `${((hover.x + hover.w / 2) / W) * rect.width}px`;
    cursorLabel.style.top = `${((hover.y + hover.h / 2) / H) * rect.height}px`;
    lastActionAt = performance.now();
    return;
  }
  if (key === 'Enter' && hover) { useHotspot(hover); return; }
  if (key === 'h' || key === 'H') { if (!dialogueBusy()) askHint(); return; }
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (key === 'Escape') { clearSelection(); }
});

function toggleMute() {
  setMuted(!isMuted());
  S.muted = isMuted();
  setMuteLabel(S.muted);
  refresh();
}

document.getElementById('btn-hint').addEventListener('click', () => { if (S.started && !dialogueBusy()) askHint(); });
document.getElementById('btn-mute').addEventListener('click', toggleMute);
document.getElementById('btn-stars').addEventListener('click', () => {
  if (S.started) toast('The archive hides five brass stars, one per room, for apprentices who look twice.');
});
document.getElementById('btn-save').addEventListener('click', () => {
  clearSave();
  resetState();
  document.getElementById('panel-ending').hidden = true;
  document.getElementById('panel-title').hidden = false;
  document.getElementById('btn-continue').hidden = true;
  hideDialogue();
  refresh();
});
document.getElementById('btn-again').addEventListener('click', () => {
  document.getElementById('btn-save').click();
});

async function beginNight(fresh) {
  wakeAudio();
  if (fresh) { resetState(); clearSave(); }
  S.started = true;
  document.getElementById('panel-title').hidden = true;
  arriveScene(S.scene || 'hall');
  refresh();
  if (fresh) {
    await sayLines([
      ['WREN', 'The harbor clock says 11:47, the archive is flooding, and the tower lens is in three pieces. A normal night, then.'],
      ['ODESSA', 'Wren! There you are. The Moth is out in that fog and the tower is blind. Come here — quickly, before the water takes the chart shelves.'],
      ['WREN', 'First: the copper key, on the map table where it always is. Then Odessa, and where the shards fell.'],
      ['WREN', 'And the harbor lanterns are dark — hall, stair, and roof. Matches first, then light. The Moth steers by every light we give her.'],
    ]);
  }
  lastActionAt = performance.now();
}

document.getElementById('btn-start').addEventListener('click', () => beginNight(true));
const continueBtn = document.getElementById('btn-continue');
if (hasSave()) continueBtn.hidden = false;
continueBtn.addEventListener('click', () => {
  if (loadGame()) { setMuted(!!S.muted); setMuteLabel(!!S.muted); beginNight(false); }
});

// ---------------- render loop ----------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = (now - startedAt) / 1000;

  // walking (eases out as Wren arrives, so stops feel planted, not abrupt)
  if (S.walking) {
    const dx = S.tx - S.x;
    const ease = Math.min(1, Math.abs(dx) / 90 + 0.25);
    const speed = (S.hurry ? 540 : 270) * ease;
    const step = Math.sign(dx) * speed * dt;
    if (Math.abs(step) >= Math.abs(dx)) {
      S.x = S.tx;
      arriveAndUse();
    } else {
      S.x += step;
      walkPhase += dt;
      if (now - stepAt > 260) { stepAt = now; sfx.step(); }
    }
  } else {
    walkPhase = 0;
  }

  // scene fade
  if (fade !== fadeTarget) {
    fade += Math.sign(fadeTarget - fade) * dt * 3.2;
    if (fadeTarget === 1 && fade >= 1) {
      fade = 1;
      if (queuedScene) { arriveScene(queuedScene); queuedScene = null; }
      fadeTarget = 0;
    }
    if (fadeTarget === 0 && fade <= 0) fade = 0;
  }

  // paint
  const painter = SCENE_PAINTERS[S.scene] || SCENE_PAINTERS.hall;
  painter(ctx, t);
  const holdingLamp = !!S.flags.lampLit && ['boathouse', 'stair', 'vault'].includes(S.scene);
  drawWren(ctx, S.x, floorY(), S.facing, S.walking ? walkPhase : 0, holdingLamp, t);

  // hotspot markers: small golden breaths over usable places, always on
  // once the night has begun — the room never stops saying what answers back
  if (S.started) {
    const obj = currentObjective();
    const idleFor = now - lastActionAt;
    for (const h of hotspotsFor(S.scene)) {
      const cx = h.x + h.w / 2, cy = h.y + Math.min(h.h / 2, 26);
      const isPulse = obj.pulse && obj.pulse[0] === S.scene && obj.pulse[1] === h.id;
      const urgent = isPulse && idleFor > 45000;
      const stirring = isPulse && idleFor > 25000 && !urgent;
      const r = urgent ? 9 + Math.sin(t * 5) * 3.5 : stirring ? 6.5 + Math.sin(t * 3.6) * 1.8 : 4.6 + Math.sin(t * 2.6 + cx * 0.05) * 1.1;
      ctx.save();
      ctx.globalAlpha = urgent ? 0.95 : stirring ? 0.88 : 0.75;
      ctx.fillStyle = '#f0d9a0';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(240,217,160,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (hover && hover.id === h.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(240,217,160,0.9)'; ctx.lineWidth = 2.4;
        ctx.strokeRect(h.x, h.y, h.w, h.h);
        ctx.restore();
      }
    }
  }

  // pickup sparkles
  if (particles.length) {
    particles = particles.filter((p) => now - p.born < p.life);
    for (const p of particles) {
      const age = (now - p.born) / 1000;
      const px = p.x + p.vx * age, py = p.y + p.vy * age + 60 * age * age;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // scene title card: the room announces itself, then lets the painting speak
  if (S.started && sceneTitleText) {
    const age = (now - sceneTitleAt) / 1000;
    if (age < 2.8) {
      const alpha = age < 0.4 ? age / 0.4 : age > 2.2 ? Math.max(0, (2.8 - age) / 0.6) : 1;
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = 'rgba(10,15,24,0.72)';
      ctx.font = '600 21px Georgia, serif';
      const tw = ctx.measureText(sceneTitleText).width;
      ctx.fillRect(18, 16, Math.max(230, tw + 60), 44);
      ctx.strokeStyle = 'rgba(201,164,92,0.8)'; ctx.lineWidth = 1.6;
      ctx.strokeRect(18, 16, Math.max(230, tw + 60), 44);
      ctx.fillStyle = '#f0d9a0';
      ctx.textAlign = 'left';
      ctx.fillText(sceneTitleText, 34, 45);
      ctx.restore();
    }
  }

  if (fade > 0) {
    ctx.fillStyle = `rgba(5,8,13,${fade})`;
    ctx.fillRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
refresh();

// Hooks for the maker's automated playtest (real clicks still drive the game).
window.__game = {
  state: () => S,
  objective: () => currentObjective().id,
  dialogueBusy: () => dialogueBusy(),
  hotspotCenter: (id) => {
    const h = hotspotsFor(S.scene).find((x) => x.id === id);
    return h ? { x: h.x + h.w / 2, y: h.y + h.h / 2 } : null;
  },
  inventory: () => [...S.inventory],
  scene: () => S.scene,
  sceneTitle: () => sceneTitleText,
  particles: () => particles.length,
};
