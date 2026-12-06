// ferry.js — Act Two's stage: the ferry's own deck, painted in code like
// the pier. The bow lamp is this scene's focal point — sooted, cleaned,
// oiled, then lit — with the mast, Sela's cabin, the mooring cleat and
// the tiller around it. Behind, the pier shrinks as the boat casts off
// and the far shore's windows grow: departure is a change of light.

import { drawBram, drawLantern } from "./characters.js";
import { drawFogLayers, drawLampReflection, drawLightPool } from "./effects.js";

export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 400;
export const DECK_TOP_Y = 288;

/** Sky, far shore, water and the pier behind — all shifted by departure. */
export function drawFerryBackdrop(ctx, state, timeSeconds) {
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, "#0a1130");
  sky.addColorStop(0.65, "#16265c");
  sky.addColorStop(1, "#274b74");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_WIDTH, 220);

  drawMoonSmall(ctx);
  drawFarShoreApproach(ctx, state.departProgress);
  drawDeckWater(ctx, state, timeSeconds);
  drawPierBehind(ctx, state, timeSeconds);
  drawFogLayers(ctx, timeSeconds + 9, state.fogPart * 0.7 + state.departProgress * 0.3);
}

function drawMoonSmall(ctx) {
  const halo = ctx.createRadialGradient(852, 54, 6, 852, 54, 70);
  halo.addColorStop(0, "rgba(220, 232, 255, 0.3)");
  halo.addColorStop(1, "rgba(220, 232, 255, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(852, 54, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9efff";
  ctx.beginPath();
  ctx.arc(852, 54, 20, 0, Math.PI * 2);
  ctx.fill();
}

/** The far shore: a low hill of windows that grows as the ferry crosses. */
function drawFarShoreApproach(ctx, departProgress) {
  const lift = departProgress * 26;
  const glow = 0.5 + departProgress * 0.5;
  ctx.fillStyle = "#0d1838";
  ctx.beginPath();
  ctx.moveTo(540, 214);
  ctx.quadraticCurveTo(720, 178 - lift, 960, 196 - lift * 0.6);
  ctx.lineTo(960, 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255, 196, 96, ${glow.toFixed(2)})`;
  const windows = [[640, 196], [676, 192], [720, 198], [768, 190], [812, 194], [862, 188], [906, 192], [700, 204], [838, 202]];
  for (const [x, y] of windows) {
    const size = 4 + departProgress * 3;
    ctx.fillRect(x, y - lift * 0.55, size, size + 1);
  }
}

function drawDeckWater(ctx, state, timeSeconds) {
  const water = ctx.createLinearGradient(0, 205, 0, DECK_TOP_Y);
  water.addColorStop(0, "#1d3a63");
  water.addColorStop(1, "#12264a");
  ctx.fillStyle = water;
  ctx.fillRect(0, 205, SCENE_WIDTH, DECK_TOP_Y - 205);
  // moon path on the water, and the bow lamp's own reflection once lit
  for (let row = 0; row < 8; row++) {
    const y = 214 + row * 9;
    const wobble = Math.sin(timeSeconds * 1.7 + row * 1.9) * 6;
    ctx.fillStyle = `rgba(205, 224, 255, ${(0.16 - row * 0.014).toFixed(3)})`;
    ctx.fillRect(852 - (10 + row * 2.4) / 2 + wobble, y, 10 + row * 2.4, 3);
  }
  if (state.lampStage === "lit") {
    drawLampReflection(ctx, 764, 222, timeSeconds, 0.85);
  }
  ctx.strokeStyle = "rgba(140, 180, 230, 0.15)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const y = 218 + i * 6;
    const x = ((i * 211 + Math.sin(timeSeconds * 0.6 + i) * 10) % 900) + 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24 + (i % 4) * 8, y);
    ctx.stroke();
  }
}

/** The pier astern: bell frame, brazier glow and Bram, small and waving. */
function drawPierBehind(ctx, state, timeSeconds) {
  const shrink = 1 - state.departProgress * 0.55;
  const baseX = 30 - state.departProgress * 120;
  const baseY = 268 - state.departProgress * 10;
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(shrink, shrink);
  ctx.globalAlpha = 1 - state.departProgress * 0.45;
  // pier silhouette
  ctx.fillStyle = "#0d1838";
  ctx.fillRect(0, 0, 300, 10);
  ctx.fillRect(196, -96, 8, 96);
  ctx.fillRect(236, -96, 8, 96);
  ctx.fillRect(188, -104, 64, 8);
  // the bell, small and golden
  ctx.fillStyle = "#c9963c";
  ctx.beginPath();
  ctx.moveTo(214, -96);
  ctx.quadraticCurveTo(204, -78, 202, -66);
  ctx.lineTo(226, -66);
  ctx.quadraticCurveTo(224, -78, 214, -96);
  ctx.fill();
  // brazier glow, still burning for the next crossing
  const glow = ctx.createRadialGradient(52, -14, 2, 52, -14, 46);
  glow.addColorStop(0, "rgba(255, 160, 70, 0.55)");
  glow.addColorStop(1, "rgba(255, 160, 70, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(52, -14, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Bram himself, waving from the boards until the fog takes him
  if (state.departProgress < 0.85) {
    ctx.save();
    ctx.globalAlpha = 1 - state.departProgress * 0.8;
    const bramScale = 0.52 * shrink + 0.1;
    ctx.translate(baseX + 262 * shrink, baseY + 2);
    ctx.scale(bramScale, bramScale);
    drawBram(ctx, 0, 0, { standing: true, rubbingHands: false, timeSeconds });
    ctx.restore();
  }
}

/** Deck planks, rails, mast, cabin, lamp, cleat, tiller and the gangplank. */
export function drawFerryDeck(ctx, state, timeSeconds) {
  drawDeckBoards(ctx, state, timeSeconds);
  drawDeckCargo(ctx);
  drawCabin(ctx, timeSeconds);
  drawMastAndRigging(ctx, state);
  drawRailWithRag(ctx, state);
  drawOilCanProp(ctx, state);
  drawMooringCleat(ctx, state);
  drawBowLamp(ctx, state, timeSeconds);
  drawTiller(ctx, state);
  if (!state.departed) drawGangplankToPier(ctx);
}

function drawDeckBoards(ctx, state, timeSeconds) {
  const deck = ctx.createLinearGradient(0, DECK_TOP_Y, 0, SCENE_HEIGHT);
  deck.addColorStop(0, "#54402a");
  deck.addColorStop(1, "#332514");
  ctx.fillStyle = deck;
  ctx.fillRect(0, DECK_TOP_Y, SCENE_WIDTH, SCENE_HEIGHT - DECK_TOP_Y);
  ctx.fillStyle = "#7a5c36";
  ctx.fillRect(0, DECK_TOP_Y, SCENE_WIDTH, 5);
  ctx.strokeStyle = "rgba(20, 12, 4, 0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const xTop = i * 80;
    const xBottom = 480 + (xTop - 480) * 1.3;
    ctx.beginPath();
    ctx.moveTo(xTop, DECK_TOP_Y + 4);
    ctx.lineTo(xBottom, SCENE_HEIGHT);
    ctx.stroke();
  }
  for (const y of [318, 348, 378]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_WIDTH, y);
    ctx.stroke();
  }
  if (state.lampStage === "lit") {
    drawLightPool(ctx, 764, 340, 150, timeSeconds, true);
  }
  // hull side below the deck edge, dark against the water
  ctx.fillStyle = "#101c3a";
  ctx.fillRect(0, DECK_TOP_Y - 14, SCENE_WIDTH, 14);
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(0, DECK_TOP_Y - 14, SCENE_WIDTH, 3);
}

/** Cargo and deck clutter: crates, a bucket, a spare rope coil by the tiller. */
function drawDeckCargo(ctx) {
  // crate stack amidships, stencilled for the far shore
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(296, 322, 52, 40);
  ctx.fillRect(306, 288, 40, 34);
  ctx.strokeStyle = "#4a3018";
  ctx.lineWidth = 2;
  ctx.strokeRect(296, 322, 52, 40);
  ctx.strokeRect(306, 288, 40, 34);
  ctx.beginPath();
  ctx.moveTo(296, 342);
  ctx.lineTo(348, 342);
  ctx.moveTo(306, 305);
  ctx.lineTo(346, 305);
  ctx.stroke();
  ctx.fillStyle = "rgba(238, 242, 255, 0.55)";
  ctx.font = "bold 8px Georgia, serif";
  ctx.fillText("FAR SHORE", 302, 336);
  // a tin bucket by the cabin step
  ctx.fillStyle = "#5a6a8a";
  ctx.beginPath();
  ctx.moveTo(282, 338);
  ctx.lineTo(300, 338);
  ctx.lineTo(297, 360);
  ctx.lineTo(285, 360);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8d99b8";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(291, 338, 9, Math.PI, Math.PI * 2);
  ctx.stroke();
  // spare rope coil waiting by the tiller
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3.5;
  for (const r of [13, 8, 4]) {
    ctx.beginPath();
    ctx.ellipse(828, 358, r + 3, r * 0.45 + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // a second barrel, lashed near the mast foot
  ctx.fillStyle = "#5d4023";
  ctx.beginPath();
  ctx.ellipse(528, 338, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c1f12";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(528, 328, 14, 4.5, 0, 0, Math.PI);
  ctx.ellipse(528, 348, 14, 4.5, 0, 0, Math.PI);
  ctx.stroke();
}

function drawCabin(ctx, timeSeconds) {
  // cabin block with a lit doorway where Sela keeps her watch
  ctx.fillStyle = "#1c2a52";
  ctx.fillRect(84, 196, 196, 118);
  ctx.fillStyle = "#274b5e";
  ctx.beginPath();
  ctx.moveTo(74, 198);
  ctx.lineTo(182, 172);
  ctx.lineTo(290, 198);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0a1130";
  ctx.fillRect(206, 216, 54, 98);
  ctx.fillStyle = "rgba(255, 196, 96, 0.22)";
  ctx.fillRect(206, 216, 54, 98);
  ctx.strokeStyle = "#3a2c14";
  ctx.lineWidth = 3;
  ctx.strokeRect(206, 216, 54, 98);
  // a round porthole with lamplight
  ctx.fillStyle = "#ffca6a";
  ctx.beginPath();
  ctx.arc(128, 232, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(128, 232, 11, 0, Math.PI * 2);
  ctx.stroke();
  drawLantern(ctx, 120, 262, timeSeconds);
}

function drawMastAndRigging(ctx, state) {
  ctx.strokeStyle = "#33240f";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(483, 336);
  ctx.lineTo(483, 96);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(483, 128);
  ctx.lineTo(540, 148);
  ctx.stroke();
  // furled sail, tied along the boom
  ctx.fillStyle = "#d8cfb4";
  ctx.beginPath();
  ctx.moveTo(486, 146);
  ctx.quadraticCurveTo(514, 140, 538, 150);
  ctx.quadraticCurveTo(514, 160, 486, 156);
  ctx.closePath();
  ctx.fill();
  // rigging lines to bow and stern
  ctx.strokeStyle = "rgba(201, 168, 106, 0.7)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(483, 100);
  ctx.lineTo(764, 196);
  ctx.moveTo(483, 100);
  ctx.lineTo(120, 200);
  ctx.stroke();
  // a small pennant that stirs once the boat moves
  const stir = state.departed ? 6 : 2;
  ctx.fillStyle = "#b06a8a";
  ctx.beginPath();
  ctx.moveTo(483, 96);
  ctx.lineTo(483 + 26, 100 + stir * 0.4);
  ctx.lineTo(483, 106);
  ctx.closePath();
  ctx.fill();
}

function drawRailWithRag(ctx, state) {
  ctx.strokeStyle = "#33240f";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(316, 292);
  ctx.lineTo(430, 292);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (const x of [330, 368, 406]) {
    ctx.beginPath();
    ctx.moveTo(x, 292);
    ctx.lineTo(x, 330);
    ctx.stroke();
  }
  if (!state.ragTaken) {
    // the sail rag draped over the rail, waiting to be useful
    ctx.fillStyle = "#d8cfb4";
    ctx.beginPath();
    ctx.moveTo(348, 290);
    ctx.lineTo(390, 290);
    ctx.lineTo(394, 322);
    ctx.quadraticCurveTo(370, 330, 350, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(90, 70, 40, 0.45)";
    ctx.beginPath();
    ctx.ellipse(374, 306, 8, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOilCanProp(ctx, state) {
  if (state.oilCanTaken) return;
  ctx.save();
  ctx.translate(483, 330);
  ctx.fillStyle = "#c9963c";
  ctx.beginPath();
  ctx.moveTo(-13, 16);
  ctx.lineTo(-11, -8);
  ctx.quadraticCurveTo(-11, -14, -4, -14);
  ctx.lineTo(7, -14);
  ctx.quadraticCurveTo(13, -14, 13, -8);
  ctx.lineTo(14, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, -12);
  ctx.lineTo(24, -26);
  ctx.stroke();
  ctx.fillStyle = "#8a5f14";
  ctx.beginPath();
  ctx.arc(1, -16, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The mooring cleat and its rope: bar-taut to the pier until freed. */
function drawMooringCleat(ctx, state) {
  ctx.fillStyle = "#232a3d";
  ctx.fillRect(612, 326, 28, 10);
  ctx.fillRect(620, 316, 12, 12);
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (state.mooringFree) {
    // slack coils on the deck, the cast-off end already aboard
    ctx.moveTo(626, 320);
    ctx.quadraticCurveTo(600, 338, 584, 352);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(578, 356, 16, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // one taut line running off the deck toward the pier bollard
    ctx.moveTo(626, 320);
    ctx.quadraticCurveTo(560, 306, 500, 322);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(616, 322);
    ctx.quadraticCurveTo(626, 314, 636, 322);
    ctx.stroke();
  }
}

/** The bow lamp: sooted dark, cleaned clear, oiled, then a small sun. */
function drawBowLamp(ctx, state, timeSeconds) {
  const cx = 764;
  // post and bracket
  ctx.fillStyle = "#33240f";
  ctx.fillRect(cx - 5, 210, 10, 132);
  ctx.fillRect(cx - 22, 204, 44, 8);
  const lit = state.lampStage === "lit";
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 182, 4, cx, 182, 130);
    glow.addColorStop(0, "rgba(255, 190, 90, 0.5)");
    glow.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 182, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  // lamp housing
  ctx.fillStyle = "#3a2c14";
  ctx.beginPath();
  ctx.moveTo(cx - 16, 160);
  ctx.lineTo(cx + 16, 160);
  ctx.lineTo(cx + 10, 148);
  ctx.lineTo(cx - 10, 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 15, 202, 30, 6);
  // glass: soot-black, then clear, then flame
  if (lit) {
    const flicker = 0.88 + 0.12 * Math.sin(timeSeconds * 9.7);
    ctx.fillStyle = "#ffca6a";
    ctx.fillRect(cx - 12, 162, 24, 38);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.ellipse(cx, 184, 6 * flicker, 11 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.lampStage === "sooted") {
    ctx.fillStyle = "#14161f";
    ctx.fillRect(cx - 12, 162, 24, 38);
    ctx.fillStyle = "rgba(120, 120, 130, 0.35)";
    ctx.fillRect(cx - 8, 166, 5, 30);
  } else {
    ctx.fillStyle = "#8fa3c8";
    ctx.fillRect(cx - 12, 162, 24, 38);
    ctx.fillStyle = "rgba(233, 239, 255, 0.5)";
    ctx.fillRect(cx - 8, 166, 4, 30);
    if (state.lampStage === "oiled") {
      ctx.fillStyle = "#e8b34b";
      ctx.fillRect(cx - 10, 192, 20, 6);
    }
  }
  ctx.strokeStyle = "#3a2c14";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx - 14, 160, 28, 44);
  // wick knob
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(cx + 18, 196, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawTiller(ctx, state) {
  ctx.fillStyle = "#33240f";
  ctx.fillRect(896, 318, 12, 30);
  ctx.strokeStyle = "#5d4023";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(902, 322);
  ctx.lineTo(862, 292);
  ctx.stroke();
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(902, 322, 5, 0, Math.PI * 2);
  ctx.fill();
  if (state.departed) {
    // the wake: a bright V unspooling behind the stern
    ctx.strokeStyle = "rgba(205, 224, 255, 0.35)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(920, 300);
    ctx.lineTo(960, 286);
    ctx.moveTo(920, 306);
    ctx.lineTo(960, 318);
    ctx.stroke();
  }
}

function drawGangplankToPier(ctx) {
  ctx.fillStyle = "#5d4023";
  ctx.beginPath();
  ctx.moveTo(528, 330);
  ctx.lineTo(618, 372);
  ctx.lineTo(610, 382);
  ctx.lineTo(520, 342);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3f2a12";
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    ctx.beginPath();
    ctx.moveTo(528 + 90 * t, 330 + 42 * t);
    ctx.lineTo(520 + 90 * t, 342 + 42 * t);
    ctx.stroke();
  }
}
