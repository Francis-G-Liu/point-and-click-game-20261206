// Epilogue scene: home water. The beacon burns and turns; the ferry casts
// off and drifts out, her lamp answering the beam pulse for pulse with a
// ring spreading on the water each time the light passes. Across the
// river, Bram's brazier and Bram himself, small and waving. The first
// grey of dawn creeps into the sky's edge — the night is nearly spent,
// and both ends of it are lit.

import { drawSky, drawWater, drawFog, drawGlow, drawBeaconBeam, drawLampEchoRing, beamPulseAt, drawLightPool, drawWetReflection, drawJettyLamp, isCalm } from './ambience.js';
import { drawBram, drawSela, drawMiso } from './people.js';

function drawEpilogueGround(ctx) {
  ctx.fillStyle = '#33302a';
  ctx.fillRect(0, 408, 960, 132);
  ctx.fillStyle = '#3d3a32';
  ctx.fillRect(0, 408, 960, 14);
  ctx.fillStyle = '#4a4c55';
  ctx.fillRect(560, 428, 200, 12);
  ctx.fillRect(580, 412, 170, 12);
  ctx.fillStyle = 'rgba(200,216,255,0.07)';
  ctx.fillRect(0, 460, 960, 80);
}

// The ferry under way: she drifts left and shrinks once the farewell is
// heard, faster once Wren lets her go. Her lamp brightens as the beam
// sweeps past her bearing, and the water answers with a ring.
function drawDepartingFerry(ctx, state, t) {
  const f = state.flags;
  const drift = state.fx.ferryDrift;
  const x = 130 - drift * 210;
  const scale = 1 - drift * 0.38;
  const bob = Math.sin(t * 1.1) * 2.5 * scale;
  const pulse = beamPulseAt(t, -0.85);
  ctx.save();
  ctx.translate(x, 330 + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#26304d';
  ctx.beginPath(); ctx.moveTo(-122, 0); ctx.lineTo(110, 0); ctx.lineTo(84, 38); ctx.lineTo(-96, 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33406b';
  ctx.fillRect(-100, -28, 180, 30);
  ctx.fillStyle = '#3d4a75';
  ctx.fillRect(-60, -56, 66, 30);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(-46, -46, 12, 10); ctx.fillRect(-22, -46, 12, 10);
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(66, -28); ctx.lineTo(66, -104); ctx.stroke();
  // bow lamp, answering the beam
  const lampR = 44 + pulse * 34;
  drawGlow(ctx, 96, -24, lampR, '255,196,107', 0.4 + pulse * 0.3);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(96, -24, 4 + pulse * 2.4, 0, Math.PI * 2); ctx.fill();
  // wake
  ctx.strokeStyle = 'rgba(200,216,255,0.30)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(100, 30); ctx.quadraticCurveTo(140, 40, 190, 34); ctx.stroke();
  ctx.restore();
  drawLampEchoRing(ctx, x + 96 * scale, 336 + bob, t, pulse);
  void f;
}

function drawBurningBeacon(ctx, t) {
  ctx.fillStyle = '#565a68';
  ctx.beginPath(); ctx.moveTo(622, 412); ctx.lineTo(636, 220); ctx.lineTo(686, 220); ctx.lineTo(700, 412); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#484c5a';
  ctx.fillRect(630, 300, 62, 8); ctx.fillRect(626, 356, 70, 8);
  ctx.fillStyle = '#3a3e4c';
  ctx.fillRect(616, 206, 90, 14);
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 4;
  ctx.strokeRect(630, 138, 62, 68);
  ctx.fillStyle = '#3a3e4c';
  ctx.beginPath(); ctx.moveTo(624, 138); ctx.lineTo(661, 116); ctx.lineTo(698, 138); ctx.closePath(); ctx.fill();
  drawBeaconBeam(ctx, 661, 172, t);
  drawGlow(ctx, 661, 172, 130, '255,224,150', 0.55);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(661, 172, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(661, 172, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(648, 356, 26, 56);
  drawLightPool(ctx, 661, 420, 150, t, '255,224,150');
}

// Dawn keeps time with the goodbyes: each farewell heard lets a little
// more grey into the sky, the ferry's leaving lets in more, and staying
// for the last task lets the morning arrive in full — the keeper's dawn
// is brighter than the crossing's, because somebody stayed to see it.
function dawnAmount(state) {
  const f = state.flags;
  let dawn = 0.18 + state.fx.ferryDrift * 0.9;
  if (f.heardBramFarewell) dawn += 0.10;
  if (f.heardSelaFarewell) dawn += 0.10;
  if (f.heardMisoFarewell) dawn += 0.06;
  if (f.ferryFarewell) dawn += 0.14;
  if (f.jettyLampLit) dawn += 0.22;
  if (f.lastTaskDone) dawn += 0.12;
  return Math.min(1, dawn);
}

// Two early birds cross the brightening sky once the dawn is well in —
// the river's day shift, clocking on.
function drawDawnBirds(ctx, t, dawn) {
  if (dawn < 0.55) return;
  ctx.strokeStyle = 'rgba(30,34,54,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const bx = ((t * (isCalm() ? 6 : 22) + i * 190) % 1100) - 70;
    const by = 92 + i * 26 + (isCalm() ? 0 : Math.sin(t * 1.6 + i * 2) * 5);
    const flap = isCalm() ? 3 : Math.sin(t * 7 + i * 2.4) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 9, by + flap);
    ctx.stroke();
  }
}

export function drawEpilogueScene(ctx, state, t) {
  const f = state.flags;
  const dawn = dawnAmount(state);
  drawSky(ctx, t, dawn);
  drawDawnBirds(ctx, t, dawn);
  // the home jetty across the water: Bram at his brazier, waving
  ctx.fillStyle = '#141c36';
  ctx.beginPath(); ctx.moveTo(0, 306); ctx.quadraticCurveTo(200, 288, 420, 304); ctx.lineTo(420, 330); ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();
  drawGlow(ctx, 120, 300, 34, '255,170,90', 0.45);
  ctx.fillStyle = '#ffb060';
  ctx.beginPath(); ctx.arc(120, 300, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(168, 312);
  ctx.scale(0.32, 0.32);
  drawBram(ctx, 0, 0, t, true, 'proud');
  ctx.restore();
  drawWater(ctx, t, 316, 820, [{ x: 130 - state.fx.ferryDrift * 210 }, { x: 661 }, ...(f.jettyLampLit ? [{ x: 331 }] : [])]);
  drawDepartingFerry(ctx, state, t);
  drawEpilogueGround(ctx);
  // the jetty lamp: dark until the stay ending lights it, then a fourth
  // light on the home water — one to stay by
  drawJettyLamp(ctx, 307, 428, f.jettyLampLit, t);
  drawWetReflection(ctx, 819, 458, t, true);
  drawWetReflection(ctx, state.player.x, 458, t, state.player.x > 520 || f.jettyLampLit);
  drawBurningBeacon(ctx, t);
  if (f.catFed) drawMiso(ctx, 560, 428, t, true);
  drawSela(ctx, 819, 452, t, true);
  drawFog(ctx, t, 0.05);
}
