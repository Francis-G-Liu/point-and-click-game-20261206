// Main: boot, input, walking, and the beat runner that plays what the
// story decides. Clicks answer at once — a ripple, a reaction bubble,
// Wren turning and walking — and double-click hurries her. Hovering a
// hotspot previews its verb (near-misses snap magnetically); the cursor
// badge carries the verb with it. The keyboard can do everything the
// mouse can, items drag onto hotspots, acts open under title cards, and
// a minute of stillness earns an in-character hint. v5 adds the memory
// room's doorway, the epilogue's ending-choice panel, and two reader
// settings on the toolbar: large text and calmer motion.

import { createGameState } from './state.js';
import { visibleHotspots, hotspotAt, previewFor } from './hotspots.js';
import { interact, reactionFor, endingChoiceBeats } from './story.js';
import { bramTopics, selaTopics, endingLines, endingTitle, choiceEchoes } from './memory.js';
import { DialoguePlayer } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { renderChapters, jumpToChapter } from './chapters.js';
import { pollIdleHint, askForHint } from './hints.js';
import { installKeyboard, focusedHotspot, syncFocusTo } from './keyboard.js';
import { drawJettyScene } from './jetty.js';
import { drawDeckScene } from './deck.js';
import { drawShoreScene } from './shore.js';
import { drawEpilogueScene } from './epilogue.js';
import { drawMemoryRoomScene } from './memoryroom.js';
import { drawWren } from './people.js';
import { drawHotspotHints, drawVignette, updateParticles, drawParticles, spawnSparks, setCalmMotion } from './ambience.js';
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
  actCard: document.getElementById('act-card'),
  actCardText: document.getElementById('act-card-text'),
  inventory: document.getElementById('inventory-items'),
  chaptersPanel: document.getElementById('chapters-panel'),
  chaptersList: document.getElementById('chapters-list'),
  ending: document.getElementById('ending'),
  endingTitle: document.getElementById('ending-title'),
  endingLines: document.getElementById('ending-lines'),
  endingEchoes: document.getElementById('ending-echoes'),
  choice: document.getElementById('choice-panel'),
  choiceCross: document.getElementById('btn-choice-cross'),
  choiceStay: document.getElementById('btn-choice-stay'),
};

const ACT_TITLES = {
  1: 'Act I — The Jetty',
  2: 'Act II — The Ferry Deck',
  3: 'Act III — The Far Shore',
  4: 'Epilogue — Home Water',
};

const state = createGameState();
const dialogue = new DialoguePlayer(els, null);
let hovered = null;
let pendingInteract = null;
let topicResolver = null;
let choiceOpen = false;
let choiceResolver = null;

// Reader settings live in state (so chapters carry them) and take effect
// here: large text scales the reading surfaces, calmer motion rests the
// ambient systems. Both buttons say what they will do next.
function applyReaderSettings() {
  document.body.classList.toggle('text-large', state.textLarge);
  setCalmMotion(state.reduceMotion);
  document.getElementById('btn-text').textContent = state.textLarge ? 'Text: large' : 'Text: normal';
  document.getElementById('btn-motion').textContent = state.reduceMotion ? 'Motion: calm' : 'Motion: full';
}

function toggleTextSize() {
  state.textLarge = !state.textLarge;
  applyReaderSettings();
  playSfx('click');
}

function toggleMotion() {
  state.reduceMotion = !state.reduceMotion;
  applyReaderSettings();
  playSfx('click');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function refreshInventory() {
  renderInventory(state, els.inventory,
    (itemId) => {
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      playSfx('click');
      refreshInventory();
      updatePreview();
    },
    (itemId, clientX, clientY) => {
      // A drag ended: if it landed on a hotspot, use the item there.
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) * (960 / rect.width);
      const y = (clientY - rect.top) * (540 / rect.height);
      const spot = (x >= 0 && x <= 960 && y >= 0 && y <= 540) ? hotspotAt(state, x, y, 18) : null;
      state.selectedItem = itemId;
      refreshInventory();
      if (spot && !state.busy && !dialogue.active && !dialogue.topicsOpen) activateHotspot(spot);
      else updatePreview();
    });
}

function updatePreview() {
  const spot = hovered ?? focusedHotspot(state);
  if (spot && !dialogue.active && !dialogue.topicsOpen && !choiceOpen) {
    els.preview.textContent = previewFor(state, spot);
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

async function showActCard(act) {
  els.actCardText.textContent = ACT_TITLES[act] ?? '';
  els.actCard.hidden = false;
  requestAnimationFrame(() => els.actCard.classList.add('show'));
  await wait(1500);
  els.actCard.classList.remove('show');
  await wait(450);
  els.actCard.hidden = true;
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
    } else if (beat.anim === 'sparkle') {
      spawnSparks(state, state.player.x + 18 * state.player.facing, state.player.y - 60, 18);
      await wait(620);
    } else if (beat.anim === 'crossing') {
      state.fx.crossingT = 1;
      await wait(1700);
    } else if (beat.anim === 'beam') {
      await wait(1300);
    } else if (beat.anim === 'depart') {
      playSfx('farewell');
      const start = performance.now();
      while (performance.now() - start < 2600) {
        state.fx.ferryDrift = Math.min(1, state.fx.ferryDrift + 0.012);
        await wait(40);
      }
    } else if (beat.goto) {
      await showActCard(beat.goto);
      state.act = beat.goto;
      state.chaptersUnlocked = Math.max(state.chaptersUnlocked, beat.goto);
      state.player.x = beat.goto === 2 ? 150 : beat.goto === 3 ? 320 : beat.goto === 4 ? 470 : 520;
      state.player.tx = state.player.x;
      state.player.walking = false;
      state.focusIndex = -1;
      pendingInteract = null;
      hovered = null;
      refreshInventory();
    } else if (beat.topics) {
      await runTopics(beat.topics);
    } else if (beat.scene) {
      // through the lighthouse door, either way: a breath of darkness,
      // then the other room, with Wren placed by its threshold
      await wait(280);
      state.scene = beat.scene;
      state.player.x = beat.scene === 'memory' ? 470 : 604;
      state.player.tx = state.player.x;
      state.player.walking = false;
      state.focusIndex = -1;
      pendingInteract = null;
      hovered = null;
      refreshInventory();
    } else if (beat.choice) {
      const picked = await runEndingChoice();
      await runBeats(endingChoiceBeats(state, picked));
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

// The epilogue's choice panel: two real buttons, keyboard-reachable,
// no way to dismiss it without deciding — the night ends one way or the
// other, and Wren is the one who ends it.
function runEndingChoice() {
  return new Promise((resolve) => {
    choiceOpen = true;
    choiceResolver = resolve;
    els.choice.hidden = false;
    els.choiceCross.focus();
  });
}

function pickEndingChoice(choice) {
  if (!choiceOpen || !choiceResolver) return;
  const resolve = choiceResolver;
  choiceResolver = null;
  choiceOpen = false;
  els.choice.hidden = true;
  playSfx('click');
  resolve(choice);
}

els.choiceCross.addEventListener('click', () => pickEndingChoice('cross'));
els.choiceStay.addEventListener('click', () => pickEndingChoice('stay'));
els.choice.addEventListener('keydown', (evt) => {
  if (evt.key === 'ArrowDown' || evt.key === 'ArrowUp' || evt.key === 'Tab') {
    evt.preventDefault();
    const next = document.activeElement === els.choiceCross ? els.choiceStay : els.choiceCross;
    next.focus();
  }
});

function showEnding() {
  state.flags.ended = true;
  els.endingTitle.textContent = endingTitle(state);
  els.endingLines.innerHTML = '';
  for (const line of endingLines(state)) {
    const p = document.createElement('p');
    p.textContent = line;
    els.endingLines.appendChild(p);
  }
  els.endingEchoes.innerHTML = '';
  for (const echo of choiceEchoes(state)) {
    const p = document.createElement('p');
    p.textContent = echo;
    els.endingEchoes.appendChild(p);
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

function activateHotspot(spot, hurry = false) {
  if (state.busy || dialogue.active || dialogue.topicsOpen || choiceOpen || !els.ending.hidden) return;
  showBubble(reactionFor(state, spot.id));
  playSfx('click');
  pendingInteract = { hotspot: spot, itemId: state.selectedItem };
  syncFocusTo(state, spot);
  walkTo(spot.standX, hurry);
  updatePreview();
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
  hovered = dialogue.topicsOpen ? null : hotspotAt(state, x, y, 22);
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
  if (dialogue.topicsOpen || choiceOpen || state.busy || !els.ending.hidden) return;
  const { x, y } = canvasPos(evt);
  state.fx.ripples.push({ x, y, age: 0 });
  const spot = hotspotAt(state, x, y, 22);
  if (spot) {
    activateHotspot(spot, state.player.hurry);
  } else {
    pendingInteract = null;
    walkTo(x, false);
  }
});

canvas.addEventListener('dblclick', (evt) => {
  if (dialogue.active || dialogue.topicsOpen || state.busy) return;
  const { x, y } = canvasPos(evt);
  const spot = hotspotAt(state, x, y, 22);
  if (spot) {
    activateHotspot(spot, true);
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

function toggleHints() {
  state.hintsOn = !state.hintsOn;
  document.getElementById('btn-hints').textContent = `Hints: ${state.hintsOn ? 'on' : 'off'}`;
}

async function giveHintNow() {
  if (state.busy || dialogue.active || dialogue.topicsOpen || state.act >= 4) return;
  const lines = askForHint(state);
  if (!lines) return;
  state.busy = true;
  await dialogue.say(lines);
  state.busy = false;
}

document.getElementById('btn-hints').addEventListener('click', toggleHints);
document.getElementById('btn-hint').addEventListener('click', giveHintNow);
document.getElementById('btn-text').addEventListener('click', toggleTextSize);
document.getElementById('btn-motion').addEventListener('click', toggleMotion);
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
    showBubble(ACT_TITLES[n] + '.');
    updatePreview();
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

installKeyboard(state, dialogue, {
  onFocusChanged: (spot) => {
    hovered = null;
    els.badge.classList.remove('visible');
    canvas.classList.toggle('hotspot-hover', !!spot);
    updatePreview();
  },
  activateHotspot: (spot) => activateHotspot(spot, false),
  walkBy: (dx) => {
    if (state.busy || !els.ending.hidden) return;
    pendingInteract = null;
    walkTo(state.player.x + dx, false);
  },
  onInventoryChanged: () => { refreshInventory(); updatePreview(); },
  toggleHints,
  toggleTextSize,
  toggleMotion,
  jumpChapter: (n) => {
    if (n <= state.chaptersUnlocked && !state.busy) {
      jumpToChapter(state, n);
      els.ending.hidden = true;
      refreshInventory();
      showBubble(ACT_TITLES[n] + '.');
    }
  },
  closeTopics: () => {
    if (topicResolver) { const r = topicResolver; topicResolver = null; r(null); }
    dialogue.closeTopics();
  },
  onEscape: () => {
    els.chaptersPanel.hidden = true;
    updatePreview();
  },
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
  // the ferry drifts out slowly once her farewell is heard
  if (state.act === 4 && state.flags.ferryFarewell && !state.flags.ferryGone) {
    state.fx.ferryDrift = Math.min(0.45, state.fx.ferryDrift + dt * 0.008);
  }
  // idle hints: a minute without progress earns an in-character nudge
  const canSpeak = !state.busy && !dialogue.active && !dialogue.topicsOpen && !choiceOpen && els.ending.hidden && !state.player.walking;
  const hintLines = pollIdleHint(state, canSpeak);
  if (hintLines) {
    state.busy = true;
    dialogue.say(hintLines).then(() => { state.busy = false; });
  }
  if (state.act === 1) drawJettyScene(ctx, state, t);
  else if (state.act === 2) drawDeckScene(ctx, state, t);
  else if (state.act === 3 && state.scene === 'memory') drawMemoryRoomScene(ctx, state, t);
  else if (state.act === 3) drawShoreScene(ctx, state, t);
  else drawEpilogueScene(ctx, state, t);
  if (state.hintsOn && !dialogue.topicsOpen && !choiceOpen) {
    drawHotspotHints(ctx, visibleHotspots(state), t, hovered?.id ?? null, focusedHotspot(state)?.id ?? null);
  }
  drawWren(ctx, state.player, t, state.act === 1 && !state.flags.handsWarm);
  drawParticles(ctx, state, t);
  drawVignette(ctx);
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

window.__ferryGame = { state, dialogue, version: 'v5' };
applyReaderSettings();
requestAnimationFrame(frame);
intro();
