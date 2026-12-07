// ui.js — the satchel, the objective line, the hint that grows blunter, and
// the small celebrations (toasts) when the night goes well.

import { S, ITEMS, currentObjective, starCount, shardProgress } from './state.js';
import { say, hideDialogue } from './dialogue.js';
import { sfx } from './audio.js';

let selected = null;       // item id held in the cursor, or null
let hintLevel = 0;         // 0..2 within the current objective
let lastObjectiveId = null;
let toastTimer = null;
let combineHandler = () => {};  // set by renderInventory; survives re-renders

export function selectedItem() { return selected; }
export function clearSelection() { selected = null; renderInventory(); }

export function onItemClicked(item, combine) {
  if (!selected) {
    selected = item;
    sfx.click();
    renderInventory();
    return;
  }
  if (selected === item) { clearSelection(); return; }
  const a = selected;
  selected = null;
  renderInventory();
  combine(a, item);
}

export function renderInventory(onCombine) {
  if (onCombine) combineHandler = onCombine;
  const el = document.getElementById('inventory');
  el.innerHTML = '';
  if (S.inventory.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'item';
    empty.innerHTML = '<div class="glyph">·</div><div class="iname">empty</div>';
    el.appendChild(empty);
  }
  for (const item of S.inventory) {
    const def = ITEMS[item];
    const div = document.createElement('div');
    div.className = 'item' + (selected === item ? ' selected' : '');
    div.title = def.blurb;
    div.dataset.item = item;
    div.innerHTML = `<div class="glyph">${def.glyph}</div><div class="iname">${def.name}</div>`;
    div.addEventListener('click', () => onItemClicked(item, combineHandler));
    el.appendChild(div);
  }
  document.getElementById('btn-stars').textContent = `★ ${starCount()}/5`;
}

export function renderObjective() {
  const obj = currentObjective();
  if (obj.id !== lastObjectiveId) { lastObjectiveId = obj.id; hintLevel = 0; }
  document.getElementById('objective').textContent = obj.text;
  renderShardProgress();
  return obj;
}

// Three diamonds in the top bar: lens shards secured, filling as the night goes.
export function renderShardProgress() {
  const el = document.getElementById('shard-progress');
  if (!el) return;
  const n = shardProgress();
  const whole = S.flags.lensDone || S.flags.lensFitted;
  el.textContent = whole ? '💠 Lens whole' : `◆`.repeat(n) + `◇`.repeat(3 - n) + ` Shards ${n}/3`;
  el.title = whole ? 'The signal lens is whole' : `Lens shards secured: ${n} of 3`;
}

export function currentHintLevel() { return hintLevel; }

// Progressive hints: each press grows blunter (look → place → exact clicks).
// The bluntest hint also carries an optional side nudge, when the rung has one.
export async function askHint() {
  const obj = currentObjective();
  const level = Math.min(hintLevel, obj.hints.length - 1);
  let text = obj.hints[level];
  if (level === obj.hints.length - 1 && obj.side) text += ` (Optional: ${obj.side})`;
  hintLevel = Math.min(hintLevel + 1, obj.hints.length - 1);
  sfx.click();
  await say(`HINT · ${level + 1} OF ${obj.hints.length}`, text);
  hideDialogue();
}

export function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
}

export function setMuteLabel(muted) {
  document.getElementById('btn-mute').textContent = muted ? 'Sound: off' : 'Sound: on';
}
