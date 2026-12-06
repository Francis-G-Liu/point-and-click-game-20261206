// scene.js — the painted pier: moonlit sky, fog, river, deck and props.
// Everything is drawn with canvas paths at runtime; there are no image
// files. The bell frame is the focal point, rimmed with lantern light.

import { drawLantern } from "./characters.js";

export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 400;
export const DECK_Y = 296;

/** Deterministic pseudo-random numbers, so the stars never reshuffle. */
function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const STARS = (() => {
  const random = seededRandom(20261206);
  return Array.from({ length: 90 }, () => ({
    x: random() * SCENE_WIDTH,
    y: random() * 170,
    r: 0.6 + random() * 1.4,
    twinkle: random() * Math.PI * 2,
  }));
})();

/** Sky, moon, far shore, river and the approaching boat. */
export function drawBackdrop(ctx, state, timeSeconds) {
  const sky = ctx.createLinearGradient(0, 0, 0, 215);
  sky.addColorStop(0, "#0a1130");
  sky.addColorStop(0.65, "#16265c");
  sky.addColorStop(1, "#274b74");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, 215);

  for (const star of STARS) {
    const alpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(timeSeconds * 1.3 + star.twinkle));
    ctx.fillStyle = `rgba(230, 238, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMoon(ctx);
  drawFarShore(ctx);
  drawRiver(ctx, state, timeSeconds);
  if (state.boatProgress > 0) drawFerryBoat(ctx, state.boatProgress, timeSeconds);
  drawFogBands(ctx, timeSeconds, 0.5);
}

function drawMoon(ctx) {
  const halo = ctx.createRadialGradient(112, 62, 8, 112, 62, 90);
  halo.addColorStop(0, "rgba(220, 232, 255, 0.35)");
  halo.addColorStop(1, "rgba(220, 232, 255, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(112, 62, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9efff";
  ctx.beginPath();
  ctx.arc(112, 62, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(170, 188, 224, 0.5)";
  ctx.beginPath();
  ctx.arc(103, 54, 5, 0, Math.PI * 2);
  ctx.arc(120, 70, 4, 0, Math.PI * 2);
  ctx.arc(116, 50, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarShore(ctx) {
  ctx.fillStyle = "#0d1838";
  ctx.beginPath();
  ctx.moveTo(0, 205);
  ctx.lineTo(0, 188);
  ctx.quadraticCurveTo(140, 176, 300, 186);
  ctx.quadraticCurveTo(520, 172, 700, 184);
  ctx.quadraticCurveTo(840, 178, 960, 190);
  ctx.lineTo(960, 205);
  ctx.closePath();
  ctx.fill();
  // a few lit windows on the far shore
  ctx.fillStyle = "rgba(255, 196, 96, 0.85)";
  for (const [x, y] of [[210, 190], [228, 193], [560, 188], [618, 191], [812, 189]]) {
    ctx.fillRect(x, y, 4, 5);
  }
}

function drawRiver(ctx, state, timeSeconds) {
  const water = ctx.createLinearGradient(0, 205, 0, DECK_Y);
  water.addColorStop(0, "#1d3a63");
  water.addColorStop(1, "#12264a");
  ctx.fillStyle = water;
  ctx.fillRect(0, 205, SCENE_WIDTH, DECK_Y - 205);

  // moon reflection: a shimmering column of broken light
  for (let row = 0; row < 9; row++) {
    const y = 212 + row * 9;
    const wobble = Math.sin(timeSeconds * 1.7 + row * 1.9) * 7;
    const width = 14 + row * 3.2;
    ctx.fillStyle = `rgba(205, 224, 255, ${(0.20 - row * 0.016).toFixed(3)})`;
    ctx.fillRect(112 - width / 2 + wobble, y, width, 3);
  }
  // drifting ripple strokes
  ctx.strokeStyle = "rgba(140, 180, 230, 0.16)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const y = 216 + i * 6;
    const x = ((i * 173 + Math.sin(timeSeconds * 0.6 + i) * 10) % 900) + 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + (i % 4) * 8, y);
    ctx.stroke();
  }
}

/** The ferry emerging from the fog, lantern first. progress: 0 far → 1 docked. */
export function drawFerryBoat(ctx, progress, timeSeconds) {
  const eased = progress * progress * (3 - 2 * progress);
  const x = 150 + eased * 380;
  const y = 232 + eased * 36 + Math.sin(timeSeconds * 1.4) * 1.5;
  const scale = 0.45 + eased * 0.75;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.35 + eased * 0.65;

  // hull
  ctx.fillStyle = "#101c3a";
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 20);
  ctx.lineTo(-48, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(-70, -3, 140, 3);
  // cabin + mast
  ctx.fillStyle = "#16265c";
  ctx.fillRect(-26, -26, 44, 26);
  ctx.strokeStyle = "#0a1130";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.lineTo(30, -52);
  ctx.stroke();
  ctx.fillStyle = "rgba(233, 239, 255, 0.85)";
  ctx.beginPath();
  ctx.moveTo(30, -52);
  ctx.lineTo(30, -18);
  ctx.lineTo(52, -18);
  ctx.closePath();
  ctx.fill();
  // the boat's lantern, seen long before the boat
  drawLantern(ctx, 30, -66, timeSeconds);
  ctx.restore();
}

function drawFogBands(ctx, timeSeconds, strength) {
  ctx.save();
  for (let band = 0; band < 4; band++) {
    const y = 150 + band * 42;
    const drift = Math.sin(timeSeconds * 0.22 + band * 1.7) * 26;
    const gradient = ctx.createLinearGradient(0, y - 16, 0, y + 16);
    gradient.addColorStop(0, "rgba(190, 205, 235, 0)");
    gradient.addColorStop(0.5, `rgba(190, 205, 235, ${(0.13 * strength).toFixed(3)})`);
    gradient.addColorStop(1, "rgba(190, 205, 235, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(-40 + drift, y - 16, SCENE_WIDTH + 80, 32);
  }
  ctx.restore();
}

/** Deck planks, posts and every prop Wren can use. */
export function drawPierObjects(ctx, state, timeSeconds) {
  drawDeck(ctx);
  drawWoodpile(ctx);
  drawNoticeBoard(ctx);
  drawBarrelAndRope(ctx);
  drawBrazier(ctx, state, timeSeconds);
  drawBellFrame(ctx, state, timeSeconds);
  drawPostLantern(ctx, timeSeconds);
}

function drawDeck(ctx) {
  const deck = ctx.createLinearGradient(0, DECK_Y, 0, SCENE_HEIGHT);
  deck.addColorStop(0, "#4a3520");
  deck.addColorStop(1, "#2c1f12");
  ctx.fillStyle = deck;
  ctx.fillRect(0, DECK_Y, SCENE_WIDTH, SCENE_HEIGHT - DECK_Y);
  // edge beam catching the moonlight
  ctx.fillStyle = "#6b4e2e";
  ctx.fillRect(0, DECK_Y, SCENE_WIDTH, 5);
  // plank seams, converging toward the water
  ctx.strokeStyle = "rgba(20, 12, 4, 0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * 80;
    const xBottom = 480 + (xTop - 480) * 1.35;
    ctx.beginPath();
    ctx.moveTo(xTop, DECK_Y + 4);
    ctx.lineTo(xBottom, SCENE_HEIGHT);
    ctx.stroke();
  }
  for (const y of [322, 352, 382]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_WIDTH, y);
    ctx.stroke();
  }
  // mooring posts dropping into the river
  ctx.fillStyle = "#33240f";
  for (const x of [60, 330, 620, 905]) ctx.fillRect(x, DECK_Y - 12, 12, 26);
}

function drawWoodpile(ctx) {
  // stacked logs under a tarp corner
  const rows = [
    { y: 348, xs: [262, 288, 314, 340] },
    { y: 330, xs: [274, 300, 326] },
    { y: 313, xs: [288, 314] },
  ];
  for (const row of rows) {
    for (const x of row.xs) {
      ctx.fillStyle = "#7a5228";
      ctx.beginPath();
      ctx.arc(x, row.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c99a5b";
      ctx.beginPath();
      ctx.arc(x, row.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8a5f30";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, row.y, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#274b5e";
  ctx.beginPath();
  ctx.moveTo(248, 306);
  ctx.lineTo(330, 292);
  ctx.lineTo(352, 318);
  ctx.lineTo(262, 326);
  ctx.closePath();
  ctx.fill();
}

function drawNoticeBoard(ctx) {
  ctx.fillStyle = "#33240f";
  ctx.fillRect(430, 196, 9, 110);
  ctx.fillRect(497, 196, 9, 110);
  ctx.fillStyle = "#5d4023";
  ctx.fillRect(418, 142, 100, 66);
  ctx.strokeStyle = "#3f2a12";
  ctx.lineWidth = 3;
  ctx.strokeRect(418, 142, 100, 66);
  // little pitched roof
  ctx.fillStyle = "#274b5e";
  ctx.beginPath();
  ctx.moveTo(410, 144);
  ctx.lineTo(468, 126);
  ctx.lineTo(526, 144);
  ctx.closePath();
  ctx.fill();
  // pinned timetable + notes
  ctx.fillStyle = "#efe6cf";
  ctx.fillRect(428, 152, 52, 46);
  ctx.fillStyle = "#26304f";
  ctx.font = "bold 9px Georgia, serif";
  ctx.fillText("FERRY", 440, 163);
  ctx.fillRect(433, 168, 42, 2);
  ctx.fillRect(433, 174, 42, 2);
  ctx.fillRect(433, 180, 30, 2);
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(486, 156, 24, 18);
  ctx.fillStyle = "#d8e4ff";
  ctx.fillRect(486, 180, 24, 16);
}

function drawBarrelAndRope(ctx) {
  ctx.fillStyle = "#5d4023";
  ctx.beginPath();
  ctx.ellipse(386, 344, 17, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c1f12";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(386, 332, 16, 5, 0, 0, Math.PI);
  ctx.ellipse(386, 356, 16, 5, 0, 0, Math.PI);
  ctx.stroke();
  // coiled rope by the bell post
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  for (const r of [15, 10, 5]) {
    ctx.beginPath();
    ctx.ellipse(782, 366, r + 4, r * 0.45 + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBrazier(ctx, state, timeSeconds) {
  const cx = 164;
  const bowlY = 316;
  if (state.fireLit) {
    const glow = ctx.createRadialGradient(cx, bowlY - 14, 4, cx, bowlY - 14, 110);
    glow.addColorStop(0, "rgba(255, 150, 60, 0.42)");
    glow.addColorStop(1, "rgba(255, 150, 60, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, bowlY - 14, 110, 0, Math.PI * 2);
    ctx.fill();
    drawFlames(ctx, cx, bowlY - 6, timeSeconds);
  }
  // tripod + iron bowl
  ctx.strokeStyle = "#1c2130";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 6, bowlY + 8);
  ctx.lineTo(cx - 20, bowlY + 44);
  ctx.moveTo(cx + 6, bowlY + 8);
  ctx.lineTo(cx + 20, bowlY + 44);
  ctx.moveTo(cx, bowlY + 10);
  ctx.lineTo(cx, bowlY + 44);
  ctx.stroke();
  ctx.fillStyle = "#232a3d";
  ctx.beginPath();
  ctx.moveTo(cx - 34, bowlY - 8);
  ctx.quadraticCurveTo(cx, bowlY + 16, cx + 34, bowlY - 8);
  ctx.quadraticCurveTo(cx, bowlY + 2, cx - 34, bowlY - 8);
  ctx.fill();
  ctx.fillStyle = state.fireLit ? "#ff8a3d" : "#4a5169";
  ctx.beginPath();
  ctx.ellipse(cx, bowlY - 8, 32, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlames(ctx, cx, baseY, timeSeconds) {
  for (let i = 0; i < 16; i++) {
    const phase = (timeSeconds * 1.4 + i * 0.37) % 1;
    const x = cx + Math.sin(i * 2.7) * 16 + Math.sin(timeSeconds * 3 + i) * 3;
    const y = baseY - phase * 46;
    const r = 8.5 * (1 - phase) + 1.5;
    ctx.fillStyle = phase < 0.4 ? "rgba(255, 190, 80, 0.85)" : "rgba(255, 110, 40, 0.6)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255, 220, 140, 0.9)";
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 6, 13, 7 + Math.sin(timeSeconds * 7) * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The bell frame — the scene's focal point — with its rope, snapped or tied. */
function drawBellFrame(ctx, state, timeSeconds) {
  const postTopY = 76;
  const deckBottomY = 372;
  ctx.fillStyle = "#33240f";
  ctx.fillRect(660, postTopY, 13, deckBottomY - postTopY);
  ctx.fillRect(727, postTopY, 13, deckBottomY - postTopY);
  ctx.fillRect(646, postTopY - 8, 108, 13);
  // cross brace
  ctx.strokeStyle = "#33240f";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(664, 150);
  ctx.lineTo(736, 210);
  ctx.stroke();

  // the bell, swinging after a toll
  const swing = Math.sin(timeSeconds * 6) * 0.28 * state.bellSwing;
  ctx.save();
  ctx.translate(700, postTopY + 5);
  ctx.rotate(swing);
  const bellGradient = ctx.createLinearGradient(-24, 0, 24, 0);
  bellGradient.addColorStop(0, "#8a5f14");
  bellGradient.addColorStop(0.45, "#f0c35c");
  bellGradient.addColorStop(1, "#9a6a1a");
  ctx.fillStyle = bellGradient;
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.quadraticCurveTo(-20, 22, -24, 48);
  ctx.lineTo(24, 48);
  ctx.quadraticCurveTo(20, 22, 7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-26, 48, 52, 6);
  ctx.fillStyle = "#5d4023";
  ctx.beginPath();
  ctx.arc(0, 60, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // rope: snapped ends, or Bram's knot and a line to the cleat
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  if (state.ropeTied) {
    ctx.beginPath();
    ctx.moveTo(700, 140);
    ctx.quadraticCurveTo(706, 220, 700, 300);
    ctx.lineTo(742, 336);
    ctx.stroke();
    ctx.fillStyle = "#e8b34b";
    ctx.beginPath();
    ctx.arc(702, 196, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(700, 140);
    ctx.quadraticCurveTo(694, 176, 700, 204);
    ctx.moveTo(700, 236);
    ctx.quadraticCurveTo(708, 282, 742, 336);
    ctx.stroke();
    // frayed ends
    ctx.lineWidth = 1.6;
    for (const [x, y, dx] of [[700, 204, -5], [700, 204, 0], [700, 204, 5], [700, 236, -4], [700, 236, 4]]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + (y === 204 ? 9 : -8));
      ctx.stroke();
    }
  }
}

function drawPostLantern(ctx, timeSeconds) {
  ctx.fillStyle = "#33240f";
  ctx.fillRect(606, 190, 9, 182);
  ctx.fillRect(606, 186, 30, 7);
  drawLantern(ctx, 632, 194, timeSeconds);
}

/** Low fog wisps drifting across the deck, drawn over the characters' feet. */
export function drawForegroundFog(ctx, timeSeconds) {
  drawFogBands(ctx, timeSeconds * 0.7 + 4, 0.35);
  const vignette = ctx.createRadialGradient(480, 200, 320, 480, 200, 640);
  vignette.addColorStop(0, "rgba(3, 5, 14, 0)");
  vignette.addColorStop(1, "rgba(3, 5, 14, 0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
}
