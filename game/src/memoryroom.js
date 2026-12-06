// The lighthouse memory room: the small lamplit room inside the beacon
// tower where E., Bram and Sela kept their years. Optional to enter — the
// beacon chain never waits for it — but everything in here is load-bearing
// for the people: the keepers' logbook in two handwritings, a framed
// photograph from one bright summer, Sela's kettle kept just off the
// boil, and a shelf of spare lenses for a darker year. Through the round
// window the beam sweeps past, so the room breathes with the light it
// serves. Dust motes drift in the lamplight; with calmer motion they
// settle and the room simply glows.

import { drawGlow, beamPulseAt, isCalm } from './ambience.js';

function drawRoomShell(ctx, t) {
  // back wall, warm stone in lamplight
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#3a3040');
  wall.addColorStop(0.62, '#4a3c34');
  wall.addColorStop(1, '#33291f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 960, 540);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let y = 64; y < 410; y += 46) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke();
  }
  for (let x = 90; x < 960; x += 180) {
    ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, 410); ctx.stroke();
  }
  // floorboards and a worn rug
  ctx.fillStyle = '#3d2f22';
  ctx.fillRect(0, 408, 960, 132);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x <= 960; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 408); ctx.lineTo(x - 8, 540); ctx.stroke();
  }
  ctx.fillStyle = '#5e3b3b';
  ctx.beginPath(); ctx.ellipse(480, 486, 250, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(480, 486, 228, 24, 0, 0, Math.PI * 2); ctx.stroke();
  // the room's own lamp, hanging centre — its glow is the room's weather
  drawGlow(ctx, 480, 96, 300, '255,196,107', 0.20);
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(480, 66); ctx.stroke();
  ctx.strokeRect(462, 66, 36, 44);
  const flick = isCalm() ? 0 : Math.sin(t * 8.5) * 1.4;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(480, 90, 7, 12 + flick, 0, 0, Math.PI * 2); ctx.fill();
}

function drawRoundWindow(ctx, state, t) {
  const cx = 112, cy = 150, r = 56;
  ctx.fillStyle = '#141c36';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  // night sea and the beam sweeping past the glass
  ctx.fillStyle = '#1c2a4d';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  const pulse = state.flags.beaconLit ? beamPulseAt(t, 0.4) : 0;
  if (pulse > 0.05) {
    drawGlow(ctx, cx, cy, r + 26, '255,224,150', 0.30 * pulse);
    ctx.fillStyle = `rgba(255,240,200,${(0.5 * pulse).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffc46b';
  ctx.fillRect(cx - 34, cy + 22, 7, 6);
  ctx.fillRect(cx + 18, cy + 28, 7, 6);
  ctx.strokeStyle = '#22263a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
}

function drawLogbookTable(ctx, state, t) {
  // table
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(120, 356, 180, 12);
  ctx.fillRect(132, 368, 12, 58);
  ctx.fillRect(276, 368, 12, 58);
  // the logbook, open at tonight's page once read
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath(); ctx.moveTo(150, 356); ctx.lineTo(208, 344); ctx.lineTo(208, 356); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(208, 344); ctx.lineTo(266, 356); ctx.lineTo(208, 356); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6f47'; ctx.lineWidth = 2;
  ctx.strokeRect(150, 344, 116, 12);
  ctx.strokeStyle = 'rgba(58,50,38,0.65)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(160, 348 + i * 3); ctx.lineTo(198, 348 + i * 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(218, 348 + i * 3); ctx.lineTo(256, 348 + i * 3); ctx.stroke();
  }
  if (state.flags.readLogbook) {
    // Wren's fresh pencil line glints on the page
    ctx.strokeStyle = '#3a5a8a';
    ctx.beginPath(); ctx.moveTo(218, 354); ctx.lineTo(252, 354); ctx.stroke();
  }
  // pencil and a stub of candle beside it
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(282, 354); ctx.lineTo(296, 348); ctx.stroke();
  drawGlow(ctx, 104, 338, 40, '255,196,107', 0.30);
  ctx.fillStyle = '#e8e4d8';
  ctx.fillRect(100, 340, 8, 16);
  const cf = isCalm() ? 0 : Math.sin(t * 11) * 0.8;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(104, 336, 3, 5 + cf, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPhotograph(ctx, state) {
  // framed photograph: three keepers on the beacon steps, one summer
  ctx.fillStyle = '#6b5638';
  ctx.fillRect(402, 176, 124, 112);
  ctx.fillStyle = '#c9b18a';
  ctx.fillRect(410, 184, 108, 96);
  const sky = ctx.createLinearGradient(0, 184, 0, 280);
  sky.addColorStop(0, '#e8d9b0');
  sky.addColorStop(1, '#b8c4d8');
  ctx.fillStyle = sky;
  ctx.fillRect(414, 188, 100, 88);
  ctx.fillStyle = '#8d97ad';
  ctx.fillRect(414, 248, 100, 28);
  // three small silhouettes: E. centre, young Bram left, young Sela right
  const keeper = (x, coat, hat) => {
    ctx.fillStyle = coat;
    ctx.fillRect(x - 5, 226, 10, 24);
    ctx.beginPath(); ctx.arc(x, 220, 6, 0, Math.PI * 2); ctx.fill();
    if (hat) ctx.fillRect(x - 9, 214, 18, 3);
  };
  keeper(446, '#4a3a28', true);
  keeper(466, '#5e3b3b', false);
  keeper(486, '#33406b', false);
  // tower behind them
  ctx.fillStyle = '#6a6e7c';
  ctx.fillRect(498, 196, 12, 52);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(504, 202, 4, 0, Math.PI * 2); ctx.fill();
  if (state.flags.sawPhoto) {
    ctx.fillStyle = 'rgba(255,227,174,0.25)';
    ctx.fillRect(410, 184, 108, 96);
  }
}

function drawStoveKettle(ctx, state, t) {
  // stove
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(606, 356, 100, 70);
  ctx.fillStyle = '#22242e';
  ctx.fillRect(634, 372, 44, 36);
  const warm = state.flags.kettleWarm;
  drawGlow(ctx, 656, 390, warm ? 54 : 26, '255,150,80', warm ? 0.4 : 0.18);
  ctx.fillStyle = warm ? '#ff9a4d' : '#7d4a2e';
  ctx.beginPath(); ctx.ellipse(656, 392, 10, warm ? 9 : 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3e4c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(690, 356); ctx.lineTo(690, 300); ctx.stroke();
  // kettle
  ctx.fillStyle = '#8d97ad';
  ctx.beginPath(); ctx.ellipse(650, 340, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a6274'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(632, 334); ctx.quadraticCurveTo(650, 318, 668, 334); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(672, 338); ctx.lineTo(686, 328); ctx.stroke();
  // steam: a lazy curl, or still air when motion is calmed
  if (warm && !isCalm()) {
    ctx.strokeStyle = 'rgba(232,228,216,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.5 + i * 0.33) % 1;
      ctx.globalAlpha = 0.5 * (1 - ph);
      ctx.beginPath();
      ctx.moveTo(686, 326 - ph * 26);
      ctx.quadraticCurveTo(692 + Math.sin(t * 2 + i) * 3, 318 - ph * 26, 688, 310 - ph * 26);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawLensShelf(ctx, state, t) {
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(758, 238, 112, 10);
  ctx.fillRect(758, 292, 112, 10);
  // spare lens discs, catching the lamplight
  for (let i = 0; i < 3; i++) {
    const lx = 782 + i * 34, ly = 222;
    const glint = isCalm() ? 0.4 : 0.4 + 0.3 * Math.sin(t * 1.8 + i * 2.2);
    ctx.fillStyle = `rgba(200,216,255,${glint.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8d97ad'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.stroke();
  }
  // tins and a coiled spare wick below
  ctx.fillStyle = '#b08a4f';
  ctx.fillRect(772, 266, 18, 26);
  ctx.fillRect(798, 272, 14, 20);
  ctx.strokeStyle = '#e8e4d8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(842, 280, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(842, 280, 6, 0, Math.PI * 2); ctx.stroke();
  if (state.flags.shelfSeen) {
    drawGlow(ctx, 814, 244, 60, '200,216,255', 0.12);
  }
}

function drawDoor(ctx, t) {
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(884, 276, 66, 166);
  ctx.strokeStyle = '#2c241b'; ctx.lineWidth = 3;
  ctx.strokeRect(884, 276, 66, 166);
  ctx.beginPath(); ctx.moveTo(884, 340); ctx.lineTo(950, 340); ctx.stroke();
  // night light under the door, breathing with the beam
  const pulse = beamPulseAt(t, 0.4);
  ctx.fillStyle = `rgba(255,224,150,${(0.25 + pulse * 0.3).toFixed(3)})`;
  ctx.fillRect(886, 438, 62, 3);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(894, 362, 4, 0, Math.PI * 2); ctx.fill();
}

function drawDustMotes(ctx, t) {
  if (isCalm()) return;
  ctx.fillStyle = 'rgba(255,227,174,0.5)';
  for (let i = 0; i < 22; i++) {
    const mx = 200 + ((i * 137 + t * 7) % 560);
    const my = 140 + ((i * 89 + Math.sin(t * 0.6 + i) * 14 + 200) % 240);
    ctx.globalAlpha = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.7));
    ctx.beginPath(); ctx.arc(mx, my, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawMemoryRoomScene(ctx, state, t) {
  drawRoomShell(ctx, t);
  drawRoundWindow(ctx, state, t);
  drawPhotograph(ctx, state);
  drawLogbookTable(ctx, state, t);
  drawStoveKettle(ctx, state, t);
  drawLensShelf(ctx, state, t);
  drawDoor(ctx, t);
  drawDustMotes(ctx, t);
}
