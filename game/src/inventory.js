// inventory.js — Wren's satchel: the item definitions, their hand-drawn
// icons (tiny canvases painted in code, no image files) and the strip UI.

export const ITEM_FLINT = "flint-striker";
export const ITEM_KINDLING = "dry-kindling";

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
};

/** Paint the flint striker: a steel striker bar over a grey flint stone. */
export function drawFlintIcon(ctx, size) {
  ctx.clearRect(0, 0, size, size);
  // flint stone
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
  // steel striker
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = size * 0.07;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.30, size * 0.30);
  ctx.quadraticCurveTo(size * 0.55, size * 0.16, size * 0.74, size * 0.34);
  ctx.stroke();
  // sparks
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
