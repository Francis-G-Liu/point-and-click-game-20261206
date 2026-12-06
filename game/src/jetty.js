// Act One scene: the foggy jetty — brazier, kindling, fish barrel,
// timetable board, Miso, the ferry bell, Bram, and (after three tolls)
// the ferry herself sliding in with her gangplank down. Across the water
// the ferry's silhouette waits from the first frame, her lamp a small
// promise; in the reeds at the water's edge, something glints.

import { drawSky, drawFarShore, drawWater, drawFog, drawGlow, drawTollRings, drawTollPips, drawLightPool, drawWetReflection, isCalm } from './ambience.js';
import { drawBram, drawMiso } from './people.js';

function drawPlanks(ctx) {
  ctx.fillStyle = '#3d3226';
  ctx.fillRect(0, 404, 960, 136);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 960; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 404); ctx.lineTo(x - 10, 540); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,138,0.05)';
  ctx.fillRect(0, 404, 960, 10);
  // posts into the water
  ctx.fillStyle = '#2c241b';
  ctx.fillRect(60, 388, 14, 30); ctx.fillRect(470, 388, 14, 30); ctx.fillRect(880, 388, 14, 30);
}

function drawReeds(ctx, state, t) {
  // reed clump at the water's edge; the bottle glints until found
  ctx.strokeStyle = '#2e4034'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const rx = 14 + i * 7;
    const sway = Math.sin(t * 1.3 + i * 1.1) * 2.4;
    ctx.beginPath(); ctx.moveTo(rx, 402); ctx.quadraticCurveTo(rx + sway, 372, rx + sway * 1.8, 348 + (i % 3) * 6); ctx.stroke();
  }
  if (!state.flags.bottleFound) {
    const glint = 0.5 + 0.5 * Math.sin(t * 2.6);
    drawGlow(ctx, 44, 372, 16 + glint * 8, '190,230,200', 0.30 + glint * 0.25);
    ctx.fillStyle = `rgba(210,245,220,${(0.55 + glint * 0.4).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(44, 372, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBrazier(ctx, state, t) {
  const f = state.flags;
  ctx.fillStyle = '#22263a';
  ctx.beginPath(); ctx.moveTo(104, 356); ctx.lineTo(176, 356); ctx.lineTo(164, 384); ctx.lineTo(116, 384); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(118, 384); ctx.lineTo(110, 414); ctx.moveTo(162, 384); ctx.lineTo(170, 414); ctx.stroke();
  if (f.kindlingLaid && !f.fireLit) {
    ctx.strokeStyle = '#a97c50'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(118, 356); ctx.lineTo(150, 338); ctx.moveTo(132, 358); ctx.lineTo(162, 342); ctx.stroke();
  }
  if (f.fireLit) {
    drawGlow(ctx, 140, 348, 95, '255,170,90', 0.4);
    const flick = Math.sin(t * 9) * 3 + Math.sin(t * 23) * 2;
    ctx.fillStyle = '#ff9a4d';
    ctx.beginPath(); ctx.moveTo(122, 356); ctx.quadraticCurveTo(140, 318 + flick, 158, 356); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.moveTo(130, 356); ctx.quadraticCurveTo(140, 334 + flick * 0.6, 150, 356); ctx.closePath(); ctx.fill();
    drawLightPool(ctx, 140, 420, 110, t);
  }
}

function drawWoodpile(ctx) {
  ctx.strokeStyle = '#7d5a38'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(262, 404); ctx.lineTo(330, 372); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(268, 412); ctx.lineTo(338, 384); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(258, 392); ctx.lineTo(322, 362); ctx.stroke();
  ctx.fillStyle = '#3f4a3a';
  ctx.beginPath(); ctx.moveTo(252, 378); ctx.lineTo(306, 352); ctx.lineTo(348, 378); ctx.lineTo(330, 388); ctx.lineTo(270, 388); ctx.closePath(); ctx.fill();
}

function drawBarrel(ctx, state) {
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.moveTo(368, 356); ctx.lineTo(428, 356); ctx.lineTo(422, 420); ctx.lineTo(374, 420); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3d2f20'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(366, 376); ctx.lineTo(430, 376); ctx.moveTo(368, 400); ctx.lineTo(428, 400); ctx.stroke();
  if (!state.flags.hasFish && !state.flags.catFed) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.ellipse(398, 352, 14, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(410, 350); ctx.lineTo(420, 342); ctx.lineTo(419, 356); ctx.closePath(); ctx.fill();
  }
}

function drawBoard(ctx, state) {
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(470, 300, 10, 110); ctx.fillRect(524, 300, 10, 110);
  ctx.fillStyle = '#6b5638';
  ctx.fillRect(456, 244, 92, 74);
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(464, 252, 76, 58);
  ctx.fillStyle = '#3a3226';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAST FERRY', 502, 268);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('23:40 · 3 tolls', 502, 284);
  ctx.fillText(state.flags.readBoard ? 'beacon must burn' : '· · ·', 502, 298);
}

function drawBell(ctx, state, t) {
  const f = state.flags;
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(668, 200, 12, 214); ctx.fillRect(732, 200, 12, 214);
  ctx.fillRect(656, 186, 100, 14);
  const swing = state.fx.tollWaveT > 0 ? Math.sin(state.fx.tollWaveT * 14) * 0.16 * (1 - state.fx.tollWaveT) : Math.sin(t * 0.8) * 0.015;
  ctx.save();
  ctx.translate(706, 200);
  ctx.rotate(swing);
  ctx.fillStyle = '#c9a84c';
  ctx.beginPath(); ctx.moveTo(-16, 44); ctx.quadraticCurveTo(-14, 10, 0, 6); ctx.quadraticCurveTo(14, 10, 16, 44); ctx.lineTo(20, 54); ctx.lineTo(-20, 54); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9c7c2e';
  ctx.fillRect(-20, 50, 40, 5);
  ctx.restore();
  // rope with Bram's knot once tied
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(706, 256); ctx.quadraticCurveTo(700, 320, 706, 384); ctx.stroke();
  if (f.knotTied) {
    ctx.fillStyle = '#ffc46b';
    ctx.beginPath(); ctx.arc(703, 330, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (state.fx.tollWaveT > 0) drawTollRings(ctx, 706, 228, state.fx.tollWaveT);
}

// The ferry waiting across the water: hull, cabin, mast, one small lamp.
// She is there from the first frame — the crossing's other end, listening.
function drawFerryWaiting(ctx, state, t) {
  const f = state.flags;
  const bob = Math.sin(t * 1.1) * 2;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = '#26304d';
  ctx.beginPath(); ctx.moveTo(516, 324); ctx.lineTo(706, 324); ctx.lineTo(678, 350); ctx.lineTo(544, 350); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33406b';
  ctx.fillRect(540, 296, 140, 30);
  ctx.fillStyle = '#3d4a75';
  ctx.fillRect(574, 266, 72, 32);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(586, 276, 12, 10); ctx.fillRect(608, 276, 12, 10);
  ctx.strokeStyle = '#2c241b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(662, 296); ctx.lineTo(662, 226); ctx.stroke();
  // her lamp: faint until the second toll tells her we're serious
  const lampAlpha = f.tolls >= 2 ? 0.95 : 0.6 + 0.12 * Math.sin(t * 2);
  drawGlow(ctx, 610, 308, 38, '255,196,107', 0.45 * lampAlpha);
  ctx.fillStyle = `rgba(255,217,138,${lampAlpha.toFixed(3)})`;
  ctx.beginPath(); ctx.arc(610, 308, 4, 0, Math.PI * 2); ctx.fill();
  drawGlow(ctx, 548, 308, 22, '255,196,107', 0.3 * lampAlpha);
  ctx.fillStyle = `rgba(255,217,138,${(lampAlpha * 0.85).toFixed(3)})`;
  ctx.beginPath(); ctx.arc(548, 308, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFerryArrived(ctx, state, t) {
  const bob = Math.sin(t * 1.2) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // hull behind the jetty edge
  ctx.fillStyle = '#26304d';
  ctx.beginPath(); ctx.moveTo(420, 330); ctx.lineTo(680, 330); ctx.lineTo(648, 372); ctx.lineTo(452, 372); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33406b';
  ctx.fillRect(440, 300, 210, 32);
  // cabin + mast
  ctx.fillStyle = '#3d4a75';
  ctx.fillRect(500, 262, 90, 40);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(516, 274, 14, 12); ctx.fillRect(544, 274, 14, 12);
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(628, 300); ctx.lineTo(628, 214); ctx.stroke();
  // lanterns
  for (const lx of [452, 548, 648]) {
    drawGlow(ctx, lx, 306, 30, '255,196,107', 0.4);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(lx, 306, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // gangplank down to the planks
  ctx.fillStyle = '#6b5638';
  ctx.beginPath(); ctx.moveTo(470, 352); ctx.lineTo(594, 352); ctx.lineTo(586, 404); ctx.lineTo(478, 404); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.moveTo(480, 366); ctx.lineTo(592, 366); ctx.moveTo(482, 384); ctx.lineTo(590, 384); ctx.stroke();
}

// A channel buoy out on the dark water, blinking its slow green patience.
// It answers nothing and asks nothing — the river keeping its own time,
// there so the crossing feels wider than one jetty.
function drawChannelBuoy(ctx, t) {
  const bob = isCalm() ? 0 : Math.sin(t * 1.3 + 2) * 2;
  ctx.fillStyle = '#2c3a2e';
  ctx.beginPath(); ctx.moveTo(238, 344 + bob); ctx.lineTo(262, 344 + bob); ctx.lineTo(256, 358 + bob); ctx.lineTo(244, 358 + bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c3a2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(250, 344 + bob); ctx.lineTo(250, 330 + bob); ctx.stroke();
  const blink = (t % 4) < 0.7 ? 1 : 0.12;
  drawGlow(ctx, 250, 328 + bob, 20, '150,230,170', 0.4 * blink);
  ctx.fillStyle = `rgba(170,240,190,${blink.toFixed(3)})`;
  ctx.beginPath(); ctx.arc(250, 328 + bob, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(150,230,170,${(0.3 * blink).toFixed(3)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(250, 360 + bob, 18, 4, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawJettyScene(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, t);
  drawFarShore(ctx, t, 0.3 + f.tolls * 0.22);
  const reflections = f.fireLit ? [{ x: 140 }] : [];
  if (f.ferryHere) reflections.push({ x: 548 });
  else reflections.push({ x: 610 });
  drawWater(ctx, t, 316, 820, reflections);
  drawChannelBuoy(ctx, t);
  if (f.ferryHere) drawFerryArrived(ctx, state, t);
  else drawFerryWaiting(ctx, state, t);
  drawPlanks(ctx);
  // wet-plank reflections: Bram by his firelight, Wren wherever she stands
  drawWetReflection(ctx, 831, 458, t, f.fireLit);
  drawWetReflection(ctx, state.player.x, 458, t, f.fireLit && state.player.x < 320);
  drawReeds(ctx, state, t);
  drawBoard(ctx, state);
  drawBrazier(ctx, state, t);
  drawWoodpile(ctx);
  drawBarrel(ctx, state);
  drawBell(ctx, state, t);
  drawMiso(ctx, 596, 440, t, f.catFed);
  drawBram(ctx, 831, 452, t, false, f.fireLit ? 'warm' : 'stern');
  drawFog(ctx, t, Math.max(0.12, 1 - f.tolls * 0.3));
  drawTollPips(ctx, f.tolls);
}
