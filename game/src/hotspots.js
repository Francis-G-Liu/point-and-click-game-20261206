// hotspots.js — the clickable places of the pier: where they are, what they
// are called, where Wren stands to use them, and the little glint that tells
// the player "this answers back".

export const HOTSPOTS = [
  { id: "moon", name: "Thin moon", rect: { x: 66, y: 22, w: 92, h: 84 }, stand: null, glint: null },
  { id: "brazier", name: "Iron brazier", rect: { x: 116, y: 268, w: 96, h: 98 }, stand: { x: 232, y: 368 }, glint: { x: 164, y: 282 } },
  { id: "woodpile", name: "Bram's woodpile", rect: { x: 252, y: 292, w: 104, h: 74 }, stand: { x: 304, y: 374 }, glint: { x: 304, y: 306 } },
  { id: "board", name: "Ferry timetable", rect: { x: 418, y: 140, w: 96, h: 128 }, stand: { x: 466, y: 366 }, glint: { x: 466, y: 156 } },
  { id: "cat", name: "Miso the pier cat", rect: { x: 538, y: 292, w: 92, h: 62 }, stand: { x: 584, y: 372 }, glint: { x: 584, y: 302 } },
  { id: "bell", name: "Ferry bell", rect: { x: 648, y: 66, w: 104, h: 196 }, stand: { x: 700, y: 370 }, glint: { x: 700, y: 104 } },
  { id: "bram", name: "Bram, the ferryman", rect: { x: 796, y: 224, w: 104, h: 142 }, stand: { x: 764, y: 372 }, glint: { x: 848, y: 238 } },
];

/** The hotspot under a canvas point, or null. Later entries win overlaps. */
export function hotspotAt(x, y) {
  let found = null;
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) found = spot;
  }
  return found;
}

/** A soft pulsing glint on each usable object, so the scene reads as playable. */
export function drawHotspotGlints(ctx, timeSeconds, hoveredId) {
  for (const spot of HOTSPOTS) {
    if (!spot.glint) continue;
    const pulse = 0.5 + 0.5 * Math.sin(timeSeconds * 2.2 + spot.glint.x * 0.05);
    const radius = spot.id === hoveredId ? 7 : 3.5 + pulse * 2;
    ctx.save();
    ctx.globalAlpha = spot.id === hoveredId ? 0.95 : 0.35 + pulse * 0.3;
    ctx.fillStyle = "#ffd97a";
    ctx.beginPath();
    ctx.arc(spot.glint.x, spot.glint.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** A warm outline around the hovered hotspot's object. */
export function drawHoverOutline(ctx, spot) {
  if (!spot) return;
  const r = spot.rect;
  ctx.save();
  ctx.strokeStyle = "rgba(232, 179, 75, 0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  ctx.restore();
}
