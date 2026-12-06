// Inventory: item definitions, the little painted icons in the strip,
// and rendering the strip itself. Clicking an item selects it; the next
// hotspot click uses it there. Dragging an item onto a hotspot uses it
// there directly. Each slot carries its I-key order so the keyboard path
// is visible too.

import { itemName } from './hotspots.js';

export const ITEM_DEFS = {
  flint: { blurb: 'A flint striker, worn smooth. Sparks on demand.' },
  fish: { blurb: 'A dried fish, stiff as a bookmark. Miso approves of these.' },
  kindling: { blurb: 'Dry kindling, tied with twine. Ready to catch.' },
  rag: { blurb: 'Sailcloth rag. Good for soot and salt alike.' },
  oilcan: { blurb: 'Lamp oil, Sela’s pencil label: “enough for two lights.”' },
  wick: { blurb: 'A fresh beacon wick, still smelling of the crate.' },
  lantern: { blurb: 'A lit storm lantern. A flame you can carry through wind.' },
  parcel: { blurb: 'A wrapped parcel, addressed in careful pencil: “S.”' },
  token: { blurb: 'A brass shore token. Proof the crossing remembers you.' },
};

function drawIcon(ctx, itemId) {
  ctx.clearRect(0, 0, 38, 38);
  ctx.lineWidth = 2;
  if (itemId === 'flint') {
    ctx.fillStyle = '#8d97ad';
    ctx.beginPath(); ctx.moveTo(8, 26); ctx.lineTo(16, 10); ctx.lineTo(26, 14); ctx.lineTo(28, 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffc46b';
    ctx.beginPath(); ctx.moveTo(26, 8); ctx.lineTo(30, 13); ctx.moveTo(30, 6); ctx.lineTo(32, 12); ctx.stroke();
  } else if (itemId === 'fish') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.ellipse(17, 19, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(27, 19); ctx.lineTo(34, 12); ctx.lineTo(34, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20263e'; ctx.beginPath(); ctx.arc(11, 17, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'kindling') {
    ctx.strokeStyle = '#a97c50'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(8, 28); ctx.lineTo(28, 12); ctx.moveTo(12, 30); ctx.lineTo(30, 18); ctx.moveTo(7, 22); ctx.lineTo(24, 9); ctx.stroke();
    ctx.strokeStyle = '#e8e4d8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(15, 24); ctx.lineTo(22, 17); ctx.stroke();
  } else if (itemId === 'rag') {
    ctx.fillStyle = '#d8d2c0';
    ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(28, 9); ctx.lineTo(31, 24); ctx.lineTo(12, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9a927c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(12, 16); ctx.lineTo(26, 14); ctx.moveTo(13, 22); ctx.lineTo(27, 20); ctx.stroke();
  } else if (itemId === 'oilcan') {
    ctx.fillStyle = '#b08a4f';
    ctx.fillRect(11, 14, 15, 17);
    ctx.beginPath(); ctx.moveTo(26, 16); ctx.lineTo(33, 9); ctx.lineTo(35, 12); ctx.lineTo(27, 20); closePathSafe(ctx); ctx.fill();
    ctx.fillStyle = '#7d5f33'; ctx.fillRect(15, 9, 7, 5);
  } else if (itemId === 'wick') {
    ctx.strokeStyle = '#e8e4d8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(19, 32); ctx.quadraticCurveTo(14, 20, 20, 12); ctx.stroke();
    ctx.fillStyle = '#ffc46b'; ctx.beginPath(); ctx.arc(21, 9, 3, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'lantern') {
    ctx.strokeStyle = '#8d97ad'; ctx.lineWidth = 2;
    ctx.strokeRect(12, 10, 14, 20);
    ctx.beginPath(); ctx.moveTo(14, 10); ctx.quadraticCurveTo(19, 3, 24, 10); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(19, 21, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'parcel') {
    ctx.fillStyle = '#c9b18a'; ctx.fillRect(8, 12, 22, 16);
    ctx.strokeStyle = '#8a6f47'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(19, 12); ctx.lineTo(19, 28); ctx.moveTo(8, 20); ctx.lineTo(30, 20); ctx.stroke();
  } else if (itemId === 'token') {
    ctx.fillStyle = '#e3b959'; ctx.beginPath(); ctx.arc(19, 19, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9c7c2e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(19, 19, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#9c7c2e'; ctx.beginPath(); ctx.arc(19, 19, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function closePathSafe(ctx) { ctx.closePath(); }

export function shortItemLabel(itemId) {
  return itemName(itemId)
    .replace(' striker', '').replace('sailcloth ', '').replace('lit storm ', '')
    .replace('wrapped ', '').replace('shore ', '').replace('dried ', '');
}

// Renders the strip. onSelect(itemId) for clicks; onDrop(itemId, clientX,
// clientY) when a drag ends, so the main loop can resolve the drop target.
export function renderInventory(state, container, onSelect, onDrop) {
  container.innerHTML = '';
  state.inventory.forEach((itemId, index) => {
    const el = document.createElement('div');
    el.className = 'inv-item' + (state.selectedItem === itemId ? ' selected' : '');
    el.dataset.item = itemId;
    el.title = `${itemName(itemId)} — ${ITEM_DEFS[itemId]?.blurb ?? ''} (drag onto a hotspot to use)`;
    const canvas = document.createElement('canvas');
    canvas.width = 38; canvas.height = 38;
    drawIcon(canvas.getContext('2d'), itemId);
    el.appendChild(canvas);
    const label = document.createElement('span');
    label.className = 'inv-name';
    label.textContent = shortItemLabel(itemId);
    el.appendChild(label);
    const key = document.createElement('span');
    key.className = 'inv-key';
    key.textContent = String(index + 1);
    el.appendChild(key);
    el.addEventListener('click', () => onSelect(itemId));
    attachDrag(el, itemId, onDrop);
    container.appendChild(el);
  });
  if (state.inventory.length === 0) {
    const empty = document.createElement('span');
    empty.textContent = 'Empty pockets.';
    empty.style.color = '#b9b2a0';
    container.appendChild(empty);
  }
}

// Pointer drag: a ghost icon follows the cursor; releasing over the stage
// drops the item there, releasing anywhere else just selects it.
function attachDrag(el, itemId, onDrop) {
  el.addEventListener('pointerdown', (evt) => {
    const startX = evt.clientX, startY = evt.clientY;
    let dragging = false;
    const ghost = ensureGhost();
    const move = (e) => {
      if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) < 7) return;
      dragging = true;
      el.classList.add('dragging');
      ghost.classList.add('on');
      ghost.style.left = `${e.clientX - 23}px`;
      ghost.style.top = `${e.clientY - 23}px`;
      const gc = ghost.querySelector('canvas');
      if (gc && gc.dataset.item !== itemId) { gc.dataset.item = itemId; drawIcon(gc.getContext('2d'), itemId); }
    };
    const up = (e) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.classList.remove('dragging');
      ghost.classList.remove('on');
      if (dragging) onDrop(itemId, e.clientX, e.clientY);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
}

function ensureGhost() {
  let ghost = document.getElementById('drag-ghost');
  if (!ghost) {
    ghost = document.createElement('div');
    ghost.id = 'drag-ghost';
    const canvas = document.createElement('canvas');
    canvas.width = 38; canvas.height = 38;
    ghost.appendChild(canvas);
    document.body.appendChild(ghost);
  }
  return ghost;
}
