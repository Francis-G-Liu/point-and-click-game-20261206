// Act Two scene: the ferry deck — rail, mast and crate, the bow lamp in
// its four states (sooty, wiped, oiled, lit), the mooring cleat, the
// tiller, and Bram ashore mirroring the cast-off. A gull rides the mast
// like it paid. During the crossing the far shore grows and the jetty
// shrinks behind.

import { drawSky, drawFarShore, drawWater, drawFog, drawGlow, drawLightPool, drawWetReflection, isCalm } from './ambience.js';
import { drawBram, drawSela, drawMiso, drawGull } from './people.js';

function drawDeck(ctx, t) {
  // water beyond the rail
  drawWater(ctx, t, 300, 820, []);
  // rail
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 384); ctx.lineTo(960, 384); ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = 30; x < 960; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 384); ctx.lineTo(x, 420); ctx.stroke();
  }
  // deck planks
  ctx.fillStyle = '#443723';
  ctx.fillRect(0, 420, 960, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; x <= 960; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x - 8, 540); ctx.stroke();
  }
  // wet sheen under the lamp side
  ctx.fillStyle = 'rgba(200,216,255,0.06)';
  ctx.fillRect(620, 420, 340, 120);
  // mast
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(474, 150, 12, 276);
  ctx.fillRect(420, 196, 120, 8);
  // furled sail, stirring a little in the river wind
  const stir = Math.sin(t * 1.4) * 1.6;
  ctx.fillStyle = '#8d97ad';
  ctx.beginPath(); ctx.moveTo(426, 204); ctx.lineTo(534, 204); ctx.lineTo(520, 226 + stir); ctx.lineTo(440, 226 - stir); ctx.closePath(); ctx.fill();
  // the mast gull, management
  drawGull(ctx, 486, 196, t);
  // cabin block left
  ctx.fillStyle = '#33406b';
  ctx.fillRect(196, 300, 110, 122);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(216, 322, 20, 16);
  ctx.fillStyle = '#26304d';
  ctx.fillRect(262, 336, 30, 86);
}

function drawBowLamp(ctx, state, t) {
  const f = state.flags;
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(740, 268, 12, 158);
  ctx.fillRect(716, 256, 60, 12);
  // lamp cage
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 4;
  ctx.strokeRect(720, 196, 52, 62);
  if (f.lampLit) {
    drawGlow(ctx, 746, 228, 120, '255,196,107', 0.5);
    const flick = Math.sin(t * 11) * 1.2;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(746, 230, 11, 17 + flick, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.ellipse(746, 234, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    drawLightPool(ctx, 746, 452, 130, t, '255,196,107');
  } else if (f.lampWiped) {
    ctx.fillStyle = 'rgba(200,216,255,0.22)';
    ctx.fillRect(724, 200, 44, 54);
    ctx.fillStyle = f.lampOiled ? '#7d5f33' : '#5a4632';
    ctx.fillRect(738, 236, 16, 18);
  } else {
    ctx.fillStyle = '#2a2c38';
    ctx.fillRect(724, 200, 44, 54);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(740, 222, 14, 18, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCleatAndTiller(ctx, state, t) {
  const f = state.flags;
  // cleat
  ctx.fillStyle = '#22263a';
  ctx.fillRect(604, 402, 40, 10);
  ctx.fillRect(616, 390, 16, 14);
  if (!f.cleatLoose) {
    ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(624, 396); ctx.quadraticCurveTo(560, 372, 470, 366); ctx.stroke();
  } else {
    ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(640, 418, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(640, 418, 7, 0, Math.PI * 2); ctx.stroke();
  }
  // tiller
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const sway = f.departed ? Math.sin(t * 1.8) * 4 : 0;
  ctx.beginPath(); ctx.moveTo(888, 420); ctx.lineTo(856 + sway, 356); ctx.stroke();
  ctx.fillStyle = '#33406b';
  ctx.fillRect(864, 404, 52, 36);
  // rag on the rail until taken
  if (!f.hasRag) {
    ctx.fillStyle = '#d8d2c0';
    ctx.beginPath(); ctx.moveTo(336, 384); ctx.lineTo(386, 384); ctx.lineTo(380, 408); ctx.lineTo(342, 408); ctx.closePath(); ctx.fill();
  }
  // crate
  ctx.fillStyle = '#6b5638';
  ctx.fillRect(442, 382, 76, 44);
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3;
  ctx.strokeRect(442, 382, 76, 44);
  ctx.beginPath(); ctx.moveTo(442, 404); ctx.lineTo(518, 404); ctx.stroke();
  if (!f.hasOil && !f.selaGaveOil) {
    ctx.fillStyle = '#b08a4f';
    ctx.fillRect(470, 362, 16, 20);
  }
}

export function drawDeckScene(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, t);
  const crossing = state.fx.crossingT > 0 ? 1 - state.fx.crossingT : (f.departed ? 1 : 0);
  drawFarShore(ctx, t, 0.45 + crossing * 0.5, 1 + crossing * 0.7);
  // Bram ashore, small at the left rail gap, waving once the line is free
  if (!f.departed || crossing < 0.6) {
    ctx.save();
    ctx.translate(64, 384);
    ctx.scale(0.55, 0.55);
    drawBram(ctx, 0, 0, t, f.cleatLoose, 'proud');
    ctx.restore();
    if (f.fireLit) drawGlow(ctx, 120, 330, 34, '255,170,90', 0.35);
  }
  drawDeck(ctx, t);
  if (f.lampLit) {
    // lamp reflection streaking the water beyond the bow
    ctx.fillStyle = 'rgba(255,196,107,0.18)';
    ctx.beginPath();
    ctx.moveTo(738, 386); ctx.lineTo(756, 386); ctx.lineTo(770 + Math.sin(t * 2.4) * 5, 420); ctx.lineTo(726, 420);
    ctx.closePath(); ctx.fill();
  }
  drawBowLamp(ctx, state, t);
  if (f.lampLit && !isCalm()) {
    // two moths have found the bow lamp and are writing small orbits
    // around it — the ferry's first passengers of the crossing
    ctx.fillStyle = 'rgba(232,228,216,0.85)';
    for (let i = 0; i < 2; i++) {
      const ang = t * (2.6 + i * 0.9) + i * 2.4;
      const mx = 746 + Math.cos(ang) * (26 + i * 9);
      const my = 224 + Math.sin(ang * 1.7) * 14;
      ctx.beginPath(); ctx.ellipse(mx, my, 3.4, 2, ang, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawCleatAndTiller(ctx, state, t);
  drawWetReflection(ctx, 164, 458, t, f.lampLit);
  drawWetReflection(ctx, state.player.x, 458, t, f.lampLit && state.player.x > 560);
  drawSela(ctx, 164, 452, t, f.lampLit);
  if (f.catFed && f.departed) drawMiso(ctx, 560, 452, t, true);
  drawFog(ctx, t, f.lampLit ? 0.18 : 0.34);
}
