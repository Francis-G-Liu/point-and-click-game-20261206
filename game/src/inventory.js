// inventory.js — Wren's satchel: the item definitions, their hand-drawn
// icons (tiny canvases painted in code, no image files) and the strip UI.
// Five items cross the two acts: the flint striker works both fires, the
// kindling feeds the brazier, the dried fish is Miso's bribe, and the
// sail rag and oil can wake the ferry's bow lamp.

export const ITEM_FLINT = "flint-striker";
export const ITEM_KINDLING = "dry-kindling";
export const ITEM_FISH = "dried-fish";
export const ITEM_RAG = "sail-rag";
export const ITEM_OILCAN = "oil-can";

export const ITEM_DEFINITIONS = {
  [ITEM_FLINT]: {
    name: "Flint striker",
    description: "Wren's flint striker. Sparks on demand, weather permitting.",
    drawIcon: drawFlintIcon,
  },
  [ITEM_KINDLING]: {
    name: "Dry kindling",
    description: "A bundle of Bram's driest kindling. It wants a spark.",
    drawIcon: drawKindlingIcon,
  },
  [ITEM_FISH]: {
    name: "Dried fish",
    description: "A dried fish from the barrel. Miso has opinions about these.",
    drawIcon: drawFishIcon,
  },
  [ITEM_RAG]: {
    name: "Sail rag",
    description: "A stiff square of sailcloth. It smells of tar and old weather.",
    drawIcon: drawRagIcon,
  },
  [ITEM_OILCAN]: {
    name: "Oil can",
    description: "Sela's lamp oil, in a can older than the ferry. It sloshes, promisingly.",
    drawIcon: drawOilCanIcon,
  },
};

/** Paint the flint striker: a steel striker bar over a grey flint stone. */
export function drawFlintIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#8d99b8";
  ctx.beginPath();
  ctx.moveTo(size * 0.22, size * 0.72);
  ctx.lineTo(size * 0.38, size * 0.52);
  ctx.lineTo(size * 0.62, size * 0.58);
  ctx.lineTo(size * 0.70, size * 0.78);
  ctx.lineTo(size * 0.40, size * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#aebadd";
  ctx.beginPath();
  ctx.moveTo(size * 0.38, size * 0.52);
  ctx.lineTo(size * 0.62, size * 0.58);
  ctx.lineTo(size * 0.50, size * 0.70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = size * 0.07;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.30, size * 0.30);
  ctx.quadraticCurveTo(size * 0.55, size * 0.16, size * 0.74, size * 0.34);
  ctx.stroke();
  ctx.strokeStyle = "#ffd97a";
  ctx.lineWidth = size * 0.035;
  for (const [sx, sy, ex, ey] of [[0.52, 0.38, 0.60, 0.48], [0.44, 0.42, 0.40, 0.52], [0.60, 0.36, 0.70, 0.42]]) {
    ctx.beginPath();
    ctx.moveTo(size * sx, size * sy);
    ctx.lineTo(size * ex, size * ey);
    ctx.stroke();
  }
}

/** Paint the kindling bundle: three split sticks tied with twine. */
export function drawKindlingIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  const sticks = [
    { x: 0.30, tilt: -0.10, tone: "#b07a3f" },
    { x: 0.47, tilt: 0.03, tone: "#c98d4b" },
    { x: 0.63, tilt: 0.12, tone: "#a06a33" },
  ];
  for (const stick of sticks) {
    ctx.save();
    ctx.translate(size * stick.x, size * 0.5);
    ctx.rotate(stick.tilt);
    ctx.fillStyle = stick.tone;
    ctx.fillRect(-size * 0.055, -size * 0.34, size * 0.11, size * 0.68);
    ctx.fillStyle = "#e3b877";
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.34, size * 0.055, size * 0.028, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = size * 0.045;
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.56);
  ctx.lineTo(size * 0.72, size * 0.50);
  ctx.stroke();
}

/** Paint the dried fish: a stiff silver body, forked tail, one accusing eye. */
export function drawFishIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#b9c6de";
  ctx.beginPath();
  ctx.moveTo(size * 0.16, size * 0.5);
  ctx.quadraticCurveTo(size * 0.42, size * 0.28, size * 0.66, size * 0.44);
  ctx.lineTo(size * 0.84, size * 0.30);
  ctx.lineTo(size * 0.80, size * 0.5);
  ctx.lineTo(size * 0.84, size * 0.70);
  ctx.lineTo(size * 0.66, size * 0.56);
  ctx.quadraticCurveTo(size * 0.42, size * 0.72, size * 0.16, size * 0.5);
  ctx.fill();
  ctx.strokeStyle = "#7d8fb3";
  ctx.lineWidth = size * 0.03;
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size * 0.38);
  ctx.quadraticCurveTo(size * 0.40, size * 0.5, size * 0.34, size * 0.62);
  ctx.stroke();
  ctx.fillStyle = "#26304f";
  ctx.beginPath();
  ctx.arc(size * 0.26, size * 0.47, size * 0.035, 0, Math.PI * 2);
  ctx.fill();
}

/** Paint the sail rag: a folded square of tar-stained canvas. */
export function drawRagIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#d8cfb4";
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.30);
  ctx.lineTo(size * 0.74, size * 0.24);
  ctx.lineTo(size * 0.78, size * 0.68);
  ctx.lineTo(size * 0.30, size * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#b8ab8a";
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.30);
  ctx.lineTo(size * 0.52, size * 0.50);
  ctx.lineTo(size * 0.30, size * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7c5c";
  ctx.lineWidth = size * 0.028;
  ctx.setLineDash([size * 0.06, size * 0.05]);
  ctx.strokeRect(size * 0.32, size * 0.34, size * 0.38, size * 0.34);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(90, 70, 40, 0.5)";
  ctx.beginPath();
  ctx.ellipse(size * 0.62, size * 0.60, size * 0.09, size * 0.06, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

/** Paint the oil can: a squat brass can with a long spout and a loop handle. */
export function drawOilCanIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "#a97e2f";
  ctx.lineWidth = size * 0.05;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size * 0.42);
  ctx.quadraticCurveTo(size * 0.30, size * 0.24, size * 0.48, size * 0.24);
  ctx.stroke();
  ctx.fillStyle = "#c9963c";
  ctx.beginPath();
  ctx.moveTo(size * 0.28, size * 0.82);
  ctx.lineTo(size * 0.30, size * 0.46);
  ctx.quadraticCurveTo(size * 0.30, size * 0.38, size * 0.40, size * 0.38);
  ctx.lineTo(size * 0.58, size * 0.38);
  ctx.quadraticCurveTo(size * 0.66, size * 0.38, size * 0.66, size * 0.46);
  ctx.lineTo(size * 0.68, size * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = size * 0.06;
  ctx.beginPath();
  ctx.moveTo(size * 0.60, size * 0.40);
  ctx.lineTo(size * 0.84, size * 0.20);
  ctx.stroke();
  ctx.fillStyle = "#8a5f14";
  ctx.beginPath();
  ctx.arc(size * 0.48, size * 0.34, size * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 220, 140, 0.55)";
  ctx.fillRect(size * 0.36, size * 0.46, size * 0.06, size * 0.30);
}

/** The satchel strip: renders slots, tracks the selected item. */
export class InventoryStrip {
  constructor(slotsEl, tipEl, onSelect) {
    this.slotsEl = slotsEl;
    this.tipEl = tipEl;
    this.onSelect = onSelect;
    this.selectedItem = null;
  }

  render(state) {
    this.slotsEl.replaceChildren();
    for (const itemId of state.inventory) {
      const def = ITEM_DEFINITIONS[itemId];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "item-slot" + (this.selectedItem === itemId ? " selected" : "");
      button.title = def.name;
      button.dataset.itemId = itemId;
      const icon = document.createElement("canvas");
      icon.width = 44;
      icon.height = 44;
      def.drawIcon(icon.getContext("2d"), 44);
      button.appendChild(icon);
      button.addEventListener("click", () => {
        this.selectedItem = this.selectedItem === itemId ? null : itemId;
        this.tipEl.textContent = this.selectedItem
          ? `${def.name} — now click where to use it.`
          : def.description;
        this.render(state);
        this.onSelect(this.selectedItem);
      });
      this.slotsEl.appendChild(button);
    }
    for (let i = state.inventory.length; i < 4; i++) {
      const empty = document.createElement("div");
      empty.className = "item-empty";
      this.slotsEl.appendChild(empty);
    }
  }

  clearSelection(state) {
    this.selectedItem = null;
    this.tipEl.textContent = "Click an object to look · click a satchel item, then a place, to use it";
    this.render(state);
  }
}
