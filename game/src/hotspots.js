// hotspots.js — the clickable places of both scenes: where they are, what
// they are called, which verb they answer to (look, use, talk, pet), where
// Wren stands to use them, and the little glint that tells the player
// "this answers back". The cursor badge drawn at the pointer carries the
// verb's glyph — an eye, a hand, a speech mark, a paw — so the cursor
// itself says what a click will do.

export const VERB_LABELS = {
  look: "Look",
  use: "Use",
  talk: "Talk",
  pet: "Pet",
};

export const PIER_HOTSPOTS = [
  { id: "moon", name: "Thin moon", verb: "look", rect: { x: 66, y: 22, w: 92, h: 84 }, stand: null, glint: null },
  { id: "brazier", name: "Iron brazier", verb: "use", rect: { x: 116, y: 268, w: 96, h: 98 }, stand: { x: 232, y: 368 }, glint: { x: 164, y: 282 } },
  { id: "woodpile", name: "Bram's woodpile", verb: "use", rect: { x: 252, y: 292, w: 104, h: 74 }, stand: { x: 304, y: 374 }, glint: { x: 304, y: 306 } },
  { id: "barrel", name: "Fish barrel", verb: "use", rect: { x: 362, y: 306, w: 52, h: 66 }, stand: { x: 396, y: 372 }, glint: { x: 386, y: 318 } },
  { id: "board", name: "Ferry timetable", verb: "look", rect: { x: 418, y: 140, w: 96, h: 128 }, stand: { x: 466, y: 366 }, glint: { x: 466, y: 156 } },
  { id: "gangplank", name: "Gangplank to the ferry", verb: "use", rect: { x: 478, y: 252, w: 110, h: 96 }, stand: { x: 540, y: 364 }, glint: { x: 515, y: 272 } },
  { id: "cat", name: "Miso the pier cat", verb: "pet", rect: { x: 538, y: 292, w: 92, h: 62 }, stand: { x: 584, y: 372 }, glint: { x: 584, y: 302 } },
  { id: "bell", name: "Ferry bell", verb: "use", rect: { x: 648, y: 66, w: 104, h: 196 }, stand: { x: 700, y: 370 }, glint: { x: 700, y: 104 } },
  { id: "bram", name: "Bram, the ferryman", verb: "talk", rect: { x: 796, y: 224, w: 104, h: 142 }, stand: { x: 764, y: 372 }, glint: { x: 848, y: 238 } },
];

export const DECK_HOTSPOTS = [
  { id: "farshore", name: "The far shore", verb: "look", rect: { x: 560, y: 96, w: 380, h: 110 }, stand: null, glint: null },
  { id: "sela", name: "Sela, the lamp-keeper", verb: "talk", rect: { x: 96, y: 168, w: 104, h: 168 }, stand: { x: 232, y: 366 }, glint: { x: 148, y: 184 } },
  { id: "cabin", name: "Cabin door", verb: "look", rect: { x: 206, y: 196, w: 70, h: 140 }, stand: { x: 268, y: 366 }, glint: { x: 240, y: 212 } },
  { id: "rag", name: "Sail rag on the rail", verb: "use", rect: { x: 330, y: 262, w: 76, h: 62 }, stand: { x: 368, y: 368 }, glint: { x: 368, y: 276 } },
  { id: "oilcan", name: "Oil can by the mast", verb: "use", rect: { x: 452, y: 292, w: 62, h: 70 }, stand: { x: 483, y: 370 }, glint: { x: 483, y: 304 } },
  { id: "gangplank-back", name: "Gangplank to the pier", verb: "use", rect: { x: 516, y: 336, w: 92, h: 48 }, stand: { x: 575, y: 372 }, glint: { x: 562, y: 348 } },
  { id: "cleat", name: "Mooring cleat", verb: "use", rect: { x: 588, y: 292, w: 76, h: 64 }, stand: { x: 626, y: 368 }, glint: { x: 626, y: 304 } },
  { id: "lamp", name: "Bow lamp", verb: "use", rect: { x: 716, y: 150, w: 96, h: 150 }, stand: { x: 764, y: 368 }, glint: { x: 764, y: 168 } },
  { id: "tiller", name: "Tiller", verb: "use", rect: { x: 856, y: 250, w: 92, h: 108 }, stand: { x: 884, y: 368 }, glint: { x: 902, y: 266 } },
];

/** The hotspots live in the current scene and story moment. */
export function activeHotspots(state) {
  if (state.scene === "deck") {
    return DECK_HOTSPOTS.filter((spot) => {
      if (spot.id === "oilcan" && state.oilCanTaken) return false;
      if (spot.id === "rag" && state.ragTaken) return false;
      if (spot.id === "gangplank-back" && state.departed) return false;
      return true;
    });
  }
  return PIER_HOTSPOTS.filter((spot) => {
    if (spot.id === "gangplank" && !state.boatDocked) return false;
    return true;
  });
}

/** The hotspot under a canvas point, or null. Later entries win overlaps. */
export function hotspotAt(state, x, y) {
  let found = null;
  for (const spot of activeHotspots(state)) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) found = spot;
  }
  return found;
}

/** A soft pulsing glint on each usable object, so the scene reads as playable. */
export function drawHotspotGlints(ctx, state, timeSeconds, hoveredId) {
  for (const spot of activeHotspots(state)) {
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

/**
 * The verb badge that rides at the pointer while a hotspot is hovered:
 * an eye for looking, a hand for using, a speech mark for talking, a paw
 * for Miso. Drawn in code so the cursor itself answers "what happens if
 * I click here?"
 */
export function drawCursorBadge(ctx, x, y, verb) {
  ctx.save();
  ctx.translate(x + 16, y + 18);
  ctx.fillStyle = "rgba(10, 14, 30, 0.92)";
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#ffd97a";
  ctx.fillStyle = "#ffd97a";
  ctx.lineWidth = 1.6;
  if (verb === "look") {
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(0, -5, 6, 0);
    ctx.quadraticCurveTo(0, 5, -6, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === "talk") {
    ctx.beginPath();
    ctx.roundRect(-6, -4.5, 12, 8, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 3.5);
    ctx.lineTo(-3.5, 7);
    ctx.lineTo(1.5, 3.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-3, -0.5, 1, 0, Math.PI * 2);
    ctx.arc(0, -0.5, 1, 0, Math.PI * 2);
    ctx.arc(3, -0.5, 1, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === "pet") {
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 3.4, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [px, py] of [[-5, -1], [-1.8, -3.4], [1.8, -3.4], [5, -1]]) {
      ctx.beginPath();
      ctx.arc(px, py, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // use: a reaching hand, palm and three fingers
    ctx.beginPath();
    ctx.arc(0, 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = "round";
    for (const [fx, fy] of [[-4.5, -3], [-1.5, -4.5], [1.5, -4.5], [4.5, -3]]) {
      ctx.beginPath();
      ctx.moveTo(fx * 0.6, 0);
      ctx.lineTo(fx, fy);
      ctx.stroke();
    }
  }
  ctx.restore();
}
