// Main: boot, input, walking, and the beat runner that plays what the
// story decides. Clicks answer at once — a ripple, a reaction bubble,
// Wren turning and walking — and double-click hurries her. Hovering a
// hotspot previews its verb and what will answer back; the cursor badge
// carries the verb with it.

import { createGameState } from './state.js';
import { visibleHotspots, hotspotAt, previewFor } from './hotspots.js';
import { interact, reactionFor } from './story.js';
import { bramTopics, selaTopics, endingLines } from './memory.js';
import { DialoguePlayer } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { renderChapters, jumpToChapter } from './chapters.js';
import { drawJettyScene } from './jetty.js';
import { drawDeckScene } from './deck.js';
import { drawShoreScene } from './shore.js';
import { drawWren } from './people.js';
import { drawHotspotHints, updateParticles, drawParticles, spawnSparks } from './ambience.js';
import { playSfx, setSoundEnabled } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const els = {
  box: document.getElementById('dialogue'),
  speaker: document.getElementById('dialogue-speaker'),
  text: document.getElementById('dialogue-text'),
  topics: document.getElementById('topics'),
  topicsList: document.getElementById('topics-list'),
  preview: document.getElementById('hover-preview'),
  badge: document.getElementById('cursor-badge'),
  inventory: document.getElementById('inventory-items'),
  chaptersPanel: document.getElementById('chapters-panel'),
  chaptersList: document.getElementById('chapters-list'),
  ending: document.getElementById('ending'),
  endingLines: document.getElementById('ending-lines'),
};

const state = createGameState();
const dialogue = new DialoguePlayer(els, null);
let hovered = null;
let pendingInteract = null;
let topicResolver = null;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function refreshInventory() {
  renderInventory(state, els.inventory, (itemId) => {
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    playSfx('click');
    refreshInventory();
    updatePreview();
  });
}

function updatePreview() {
  if (hovered && !dialogue.active && !dialogue.topicsOpen) {
    els.preview.textContent = previewFor(state, hovered);
    els.preview.classList.add('visible');
  } else {
    els.preview.classList.remove('visible');
  }
}

function showBubble(text) {
  state.fx.bubble = { x: state.player.x, y: state.player.y - 118, text, age: 0 };
}

function walkTo(x, hurry = false) {
  const p = state.player;
  p.tx = Math.max(36, Math.min(924, x));
  p.walking = true;
  p.hurry = hurry;
  p.facing = p.tx >= p.x ? 1 : -1;
  p.pose = 'idle';
}

async function runBeats(beats) {
  state.busy = true;
  for (const beat of beats) {
    if (beat.say) {
      await dialogue.say(beat.say);
      refreshInventory();
    } else if (beat.sfx) {
      playSfx(beat.sfx);
    } else if (beat.pose) {
      state.player.pose = beat.pose;
      state.player.poseT = 0;
      const start = performance.now();
      while (performance.now() - start < 620) {
        state.player.poseT = (performance.now() - start) / 620;
        await wait(30);
      }
      state.player.pose = 'idle';
    } else if (beat.anim === 'toll') {
      state.fx.tollWaveT = 0.01;
      spawnSparks(state, 706, 240, 8);
      await wait(950);
    } else if (beat.anim === 'flare') {
      state.fx.flareT = 1;
      spawnSparks(state, state.player.x + 24 * state.player.facing, state.player.y - 70, 16);
      await wait(520);
    } else if (beat.anim === 'crossing') {
      state.fx.crossingT = 1;
      await wait(1700);
    } else if (beat.anim === 'beam') {
      await wait(1300);
    } else if (beat.goto) {
      state.act = beat.goto;
      state.chaptersUnlocked = Math.max(state.chaptersUnlocked, beat.goto);
      state.player.x = beat.goto === 2 ? 150 : beat.goto === 3 ? 320 : 520;
      state.player.tx = state.player.x;
      state.player.walking = false;
      pendingInteract = null;
      hovered = null;
      refreshInventory();
    } else if (beat.topics) {
      await runTopics(beat.topics);
    } else if (beat.ending) {
      showEnding();
    }
  }
  state.busy = false;
  refreshInventory();
}

async function runTopics(npc) {
  while (true) {
    const topics = npc === 'bram' ? bramTopics(state) : selaTopics(state);
    const picked = await new Promise((resolve) => {
      topicResolver = resolve;
      dialogue.openTopics(npc, topics, (topic) => resolve(topic));
    });
    topicResolver = null;
    if (!picked) break;
    if (picked.effect) picked.effect(state);
    if (picked.sfx) playSfx(picked.sfx);
    await dialogue.say(picked.lines);
    refreshInventory();
  }
  dialogue.closeTopics();
}

function showEnding() {
  state.flags.ended = true;
  els.endingLines.innerHTML = '';
  for (const line of endingLines(state)) {
    const p = document.createElement('p');
    p.textContent = line;
    els.endingLines.appendChild(p);
  }
  els.ending.hidden = false;
  playSfx('beacon');
}

async function startInteract(hotspot, itemId) {
  const beats = interact(state, hotspot.id, itemId);
  state.selectedItem = null;
  refreshInventory();
  await runBeats(beats);
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (960 / rect.width),
    y: (evt.clientY - rect.top) * (540 / rect.height),
  };
}

canvas.addEventListener('mousemove', (evt) => {
  const { x, y } = canvasPos(evt);
  hovered = dialogue.topicsOpen ? null : hotspotAt(state, x, y);
  canvas.classList.toggle('hotspot-hover', !!hovered);
  if (hovered) {
    els.badge.textContent = hovered.badge;
    els.badge.style.left = `${x}px`;
    els.badge.style.top = `${y}px`;
    els.badge.classList.add('visible');
  } else {
    els.badge.classList.remove('visible');
  }
  updatePreview();
});

canvas.addEventListener('click', (evt) => {
  if (dialogue.active) { dialogue.advance(); return; }
  if (dialogue.topicsOpen || state.busy || !els.ending.hidden) return;
  const { x, y } = canvasPos(evt);
  state.fx.ripples.push({ x, y, age: 0 });
  const spot = hotspotAt(state, x, y);
  if (spot) {
    showBubble(reactionFor(state, spot.id));
    playSfx('click');
    pendingInteract = { hotspot: spot, itemId: state.selectedItem };
    walkTo(spot.standX, state.player.hurry);
  } else {
    pendingInteract = null;
    walkTo(x, false);
  }
});

canvas.addEventListener('dblclick', (evt) => {
  if (dialogue.active || dialogue.topicsOpen || state.busy) return;
  const { x, y } = canvasPos(evt);
  const spot = hotspotAt(state, x, y);
  if (spot) {
    pendingInteract = { hotspot: spot, itemId: state.selectedItem };
    walkTo(spot.standX, true);
  } else {
    walkTo(x, true);
  }
});

els.box.addEventListener('click', () => dialogue.advance());
document.getElementById('btn-fastforward').addEventListener('click', (e) => {
  e.stopPropagation();
  dialogue.fastForward();
});
document.getElementById('topics-close').addEventListener('click', () => {
  if (topicResolver) { const r = topicResolver; topicResolver = null; r(null); }
  dialogue.closeTopics();
});

document.getElementById('btn-hints').addEventListener('click', (e) => {
  state.hintsOn = !state.hintsOn;
  e.target.textContent = `Hints: ${state.hintsOn ? 'on' : 'off'}`;
});
document.getElementById('btn-sound').addEventListener('click', (e) => {
  state.soundOn = !state.soundOn;
  setSoundEnabled(state.soundOn);
  e.target.textContent = `Sound: ${state.soundOn ? 'on' : 'off'}`;
});
document.getElementById('btn-chapters').addEventListener('click', () => {
  renderChapters(state, els.chaptersList, (n) => {
    jumpToChapter(state, n);
    els.chaptersPanel.hidden = true;
    els.ending.hidden = true;
    refreshInventory();
    showBubble(n === 1 ? 'Act I — the jetty.' : n === 2 ? 'Act II — the ferry deck.' : 'Act III — the far shore.');
  });
  els.chaptersPanel.hidden = false;
});
document.getElementById('chapters-close').addEventListener('click', () => { els.chaptersPanel.hidden = true; });
document.getElementById('btn-restart').addEventListener('click', () => {
  jumpToChapter(state, 1);
  els.ending.hidden = true;
  refreshInventory();
});
document.getElementById('btn-again').addEventListener('click', () => {
  jumpToChapter(state, 1);
  els.ending.hidden = true;
  refreshInventory();
});
document.getElementById('btn-ending-chapters').addEventListener('click', () => {
  document.getElementById('btn-chapters').click();
});

window.addEventListener('keydown', (evt) => {
  if (evt.code === 'Space') {
    evt.preventDefault();
    if (dialogue.active) dialogue.advance();
  } else if (evt.key === 'h' || evt.key === 'H') {
    document.getElementById('btn-hints').click();
  } else if (['1', '2', '3'].includes(evt.key)) {
    const n = Number(evt.key);
    if (n <= state.chaptersUnlocked && !state.busy) {
      jumpToChapter(state, n);
      els.ending.hidden = true;
      refreshInventory();
    }
  } else if (evt.key === 'Escape') {
    els.chaptersPanel.hidden = true;
  }
});

function updatePlayer(dt) {
  const p = state.player;
  if (!p.walking) return;
  const dx = p.tx - p.x;
  const dist = Math.abs(dx);
  if (dist < 3) {
    p.x = p.tx;
    p.walking = false;
    p.hurry = false;
    if (pendingInteract && !state.busy) {
      const { hotspot, itemId } = pendingInteract;
      pendingInteract = null;
      startInteract(hotspot, itemId);
    }
    return;
  }
  const base = p.hurry ? 430 : 175;
  const ease = Math.min(1, dist / 60 + 0.35);
  const step = base * ease * dt;
  p.x += Math.sign(dx) * Math.min(step, dist);
  p.facing = dx >= 0 ? 1 : -1;
  p.walkPhase += dt * (p.hurry ? 17 : 10);
  if (Math.floor(p.walkPhase / Math.PI) !== Math.floor((p.walkPhase - dt * 10) / Math.PI)) playSfx('step');
}

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  state.time += dt;
  const t = state.time;
  updatePlayer(dt);
  updateParticles(state, dt);
  if (state.act === 1) drawJettyScene(ctx, state, t);
  else if (state.act === 2) drawDeckScene(ctx, state, t);
  else drawShoreScene(ctx, state, t);
  if (state.hintsOn && !dialogue.topicsOpen) {
    drawHotspotHints(ctx, visibleHotspots(state), t, hovered?.id ?? null);
  }
  drawWren(ctx, state.player, t);
  drawParticles(ctx, state, t);
  requestAnimationFrame(frame);
}

async function intro() {
  refreshInventory();
  await wait(350);
  await dialogue.say([
    ['Narration', 'Fog on the river, and the last ferry due at 23:40. Wren has warm hands to make, a knot to tie, and a bell to ring three times.'],
    ['Wren', 'Warmth, rope, bell. Bram’s litany. Let’s begin with the warmth.'],
  ]);
}

window.__ferryGame = { state, dialogue, version: 'v3' };
requestAnimationFrame(frame);
intro();
