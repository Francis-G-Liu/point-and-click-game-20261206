// Act Three scene: the far shore — rain barrel, shore crate, the second
// timetable, the sheltered lantern niche, and the great beacon whose lens
// goes from salt-crusted to clean to burning, throwing its turning beam
// over home water. Drizzle, the moored ferry, and Bram's distant brazier
// across the river close the visual rhyme with Act One.

import { drawSky, drawWater, drawFog, drawGlow, drawBeaconBeam, drawDrizzle, drawLightPool, drawWetReflection, drawJettyLamp, isCalm } from './ambience.js';
import { drawSela, drawMiso } from './people.js';

function drawShoreGround(ctx) {
  ctx.fillStyle = '#33302a';
  ctx.fillRect(0, 408, 960, 132);
  ctx.fillStyle = '#3d3a32';
  ctx.fillRect(0, 408, 960, 14);
  // stone steps up to the beacon
  ctx.fillStyle = '#4a4c55';
  ctx.fillRect(560, 428, 200, 12);
  ctx.fillRect(580, 412, 170, 12);
  // wet sheen
  ctx.fillStyle = 'rgba(200,216,255,0.07)';
  ctx.fillRect(0, 460, 960, 80);
}

function drawMooredFerry(ctx, state, t) {
  const bob = Math.sin(t * 1.1) * 2.5;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = '#26304d';
  ctx.beginPath(); ctx.moveTo(8, 330); ctx.lineTo(240, 330); ctx.lineTo(214, 368); ctx.lineTo(34, 368); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33406b';
  ctx.fillRect(30, 302, 180, 30);
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(60, 312, 14, 12);
  // bow lamp still burning
  drawGlow(ctx, 226, 306, 44, '255,196,107', 0.45);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(226, 306, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  void state;
}

function drawRainBarrel(ctx, state, t) {
  ctx.fillStyle = '#4a5568';
  ctx.beginPath(); ctx.moveTo(124, 356); ctx.lineTo(186, 356); ctx.lineTo(180, 422); ctx.lineTo(130, 422); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200,216,255,0.5)';
  ctx.beginPath(); ctx.ellipse(155, 356, 31, 6, 0, 0, Math.PI * 2); ctx.fill();
  // rain rings on the barrel's surface
  ctx.strokeStyle = 'rgba(200,216,255,0.35)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.8 + i * 0.37) % 1;
    ctx.beginPath(); ctx.ellipse(140 + i * 16, 356, 3 + phase * 7, 1 + phase * 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.flags.ragRinsed) {
    ctx.fillStyle = '#d8d2c0';
    ctx.fillRect(176, 360, 16, 22);
  }
}

function drawShoreCrate(ctx, state) {
  ctx.fillStyle = '#6b5638';
  ctx.fillRect(252, 382, 86, 46);
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3;
  ctx.strokeRect(252, 382, 86, 46);
  ctx.beginPath(); ctx.moveTo(252, 405); ctx.lineTo(338, 405); ctx.stroke();
  if (state.flags.crateOpened && !state.flags.hasParcel && !state.flags.parcelReturned) {
    ctx.fillStyle = '#c9b18a';
    ctx.fillRect(282, 364, 26, 18);
    ctx.strokeStyle = '#8a6f47'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(295, 364); ctx.lineTo(295, 382); ctx.stroke();
  }
}

function drawShoreBoard(ctx, state) {
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(368, 300, 10, 112); ctx.fillRect(422, 300, 10, 112);
  ctx.fillStyle = '#6b5638';
  ctx.fillRect(356, 238, 92, 74);
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(364, 246, 76, 58);
  ctx.fillStyle = '#3a3226';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FAR SHORE', 402, 262);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('last arrival 23:40', 402, 278);
  ctx.fillText(state.flags.beaconLit ? 'beacon burns ✓' : 'beacon must burn', 402, 292);
}

function drawNiche(ctx, state, t) {
  ctx.fillStyle = '#4a4c55';
  ctx.beginPath(); ctx.moveTo(496, 392); ctx.lineTo(496, 322); ctx.quadraticCurveTo(528, 292, 560, 322); ctx.lineTo(560, 392); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22242e';
  ctx.beginPath(); ctx.moveTo(508, 392); ctx.lineTo(508, 330); ctx.quadraticCurveTo(528, 310, 548, 330); ctx.lineTo(548, 392); ctx.closePath(); ctx.fill();
  if (state.flags.lanternLit) {
    drawGlow(ctx, 528, 352, 52, '255,214,138', 0.45);
    const flick = Math.sin(t * 10.5) * 1.1;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(528, 354, 5, 8 + flick, 0, 0, Math.PI * 2); ctx.fill();
    drawLightPool(ctx, 528, 398, 60, t, '255,214,138');
  } else {
    ctx.strokeStyle = '#8d97ad'; ctx.lineWidth = 2;
    ctx.strokeRect(520, 340, 16, 22);
  }
}

function drawBeacon(ctx, state, t) {
  const f = state.flags;
  // stone tower
  ctx.fillStyle = '#565a68';
  ctx.beginPath(); ctx.moveTo(622, 412); ctx.lineTo(636, 220); ctx.lineTo(686, 220); ctx.lineTo(700, 412); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#484c5a';
  ctx.fillRect(630, 300, 62, 8); ctx.fillRect(626, 356, 70, 8);
  // gallery + lamp room
  ctx.fillStyle = '#3a3e4c';
  ctx.fillRect(616, 206, 90, 14);
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 4;
  ctx.strokeRect(630, 138, 62, 68);
  ctx.fillStyle = '#3a3e4c';
  ctx.beginPath(); ctx.moveTo(624, 138); ctx.lineTo(661, 116); ctx.lineTo(698, 138); ctx.closePath(); ctx.fill();
  // the great lens: salt-crusted, then clean, then burning
  if (f.beaconLit) {
    drawBeaconBeam(ctx, 661, 172, t);
    drawGlow(ctx, 661, 172, 130, '255,224,150', 0.55);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(661, 172, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(661, 172, 8, 0, Math.PI * 2); ctx.fill();
    drawLightPool(ctx, 661, 420, 150, t, '255,224,150');
  } else if (f.lensClean) {
    ctx.fillStyle = 'rgba(200,216,255,0.3)';
    ctx.beginPath(); ctx.arc(661, 172, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.wickFitted ? '#e8e4d8' : '#3a3226';
    ctx.fillRect(657, 168, 8, 14);
    if (f.beaconOiled) { ctx.fillStyle = '#7d5f33'; ctx.fillRect(650, 192, 22, 8); }
  } else {
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath(); ctx.arc(661, 172, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,228,216,0.7)';
    ctx.beginPath(); ctx.arc(654, 164, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(669, 180, 6, 0, Math.PI * 2); ctx.fill();
  }
  // door — lamplight breathes under it: the memory room is awake inside
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(648, 356, 26, 56);
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 2;
  ctx.strokeRect(648, 356, 26, 56);
  const doorGlow = 0.3 + 0.15 * Math.sin(t * 1.7);
  ctx.fillStyle = `rgba(255,196,107,${doorGlow.toFixed(3)})`;
  ctx.fillRect(650, 409, 22, 3);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(668, 386, 2.6, 0, Math.PI * 2); ctx.fill();
}

// Rain rings in the shore puddles — small weather, answering the drizzle.
function drawPuddleRings(ctx, t) {
  ctx.strokeStyle = 'rgba(200,216,255,0.35)'; ctx.lineWidth = 1.4;
  const spots = [[120, 478], [330, 496], [520, 472], [800, 490]];
  for (let i = 0; i < spots.length; i++) {
    const [px, py] = spots[i];
    const phase = isCalm() ? 0.5 : (t * 0.6 + i * 0.27) % 1;
    ctx.globalAlpha = 0.5 * (1 - phase);
    ctx.beginPath(); ctx.ellipse(px, py, 4 + phase * 14, 1.4 + phase * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawShoreScene(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, t);
  // the home jetty across the water: Bram's brazier still burning
  ctx.fillStyle = '#141c36';
  ctx.beginPath(); ctx.moveTo(0, 306); ctx.quadraticCurveTo(200, 288, 420, 304); ctx.lineTo(420, 330); ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();
  drawGlow(ctx, 120, 300, 30, '255,170,90', 0.4);
  ctx.fillStyle = '#ffb060';
  ctx.beginPath(); ctx.arc(120, 300, 3, 0, Math.PI * 2); ctx.fill();
  drawWater(ctx, t, 316, 820, [{ x: 226 }, ...(f.beaconLit ? [{ x: 661 }] : [])]);
  drawMooredFerry(ctx, state, t);
  drawShoreGround(ctx);
  drawPuddleRings(ctx, t);
  // the far-shore jetty lamp, dark tonight — somebody's last task, later
  drawJettyLamp(ctx, 307, 428, false, t);
  drawWetReflection(ctx, 819, 458, t, f.beaconLit);
  drawWetReflection(ctx, state.player.x, 458, t, f.beaconLit && state.player.x > 520);
  drawRainBarrel(ctx, state, t);
  drawShoreCrate(ctx, state);
  drawShoreBoard(ctx, state);
  drawNiche(ctx, state, t);
  drawBeacon(ctx, state, t);
  if (f.catFed) drawMiso(ctx, 560, 428, t, true);
  drawSela(ctx, 819, 452, t, f.beaconLit);
  drawDrizzle(ctx, t);
  drawFog(ctx, t, f.beaconLit ? 0.08 : 0.22);
}
