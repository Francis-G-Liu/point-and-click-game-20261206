// scenes.js — seven painted places, each drawn from the state of the night:
// water rises and falls, lamps kindle, the safe swings open, dawn arrives.

import { W, H, FLOOR, glow, roundedRect, drawOdessa, drawCat, drawCrow, drawMark, drawStar, drawRain, drawFog, lightningAt, drawRibbon, drawGulls, drawLantern, drawPaperBoat } from './paint.js';
import { S, flag } from './state.js';

function wall(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function floorboards(ctx, color) {
  ctx.fillStyle = color; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x - 18, H); ctx.stroke();
  }
}
function floodWater(ctx, t, depth, color = 'rgba(70,110,150,0.55)') {
  const y = FLOOR + 6 - depth;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, y);
  for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(t * 2 + x * 0.02) * 2.5);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,225,255,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 32) {
    const yy = y + Math.sin(t * 2 + x * 0.02) * 2.5;
    if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke();
}
function door(ctx, x, y, w, h, color, label) {
  ctx.fillStyle = '#1c2534'; ctx.fillRect(x - 6, y - 8, w + 12, h + 8);
  ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 8, y + 10, w - 16, h * 0.42);
  ctx.strokeRect(x + 8, y + h * 0.56, w - 16, h * 0.36);
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(x + w - 14, y + h * 0.52, 4.5, 0, Math.PI * 2); ctx.fill();
  if (label) {
    ctx.fillStyle = '#e8e2d2'; ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y - 16);
  }
}
function windowStorm(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#0d1622'; ctx.fillRect(x, y, w, h);
  // the Moth's lights, far off in the fog
  const mx = x + w * 0.62 + Math.sin(t * 0.3) * 4, my = y + h * 0.66;
  glow(ctx, mx, my, 42, 'rgba(255,214,130,0.8)', 0.8);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(mx, my, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 14, my + 3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x - 40, y - 30); ctx.scale(0.8, 0.8);
  drawRain(ctx, t, 0.7);
  ctx.restore();
  ctx.strokeStyle = '#3a4a63'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
}
function mothInFog(ctx, t, dawn = false) {
  const mx = 700 + Math.sin(t * 0.25) * 8, my = 400;
  glow(ctx, mx, my, 90, 'rgba(255,214,130,0.7)', dawn ? 0.5 : 0.85);
  ctx.fillStyle = dawn ? 'rgba(30,40,58,0.9)' : 'rgba(20,28,42,0.85)';
  ctx.beginPath();
  ctx.moveTo(mx - 70, my + 26); ctx.lineTo(mx + 78, my + 26);
  ctx.lineTo(mx + 58, my + 44); ctx.lineTo(mx - 48, my + 44);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(mx - 30, my + 2, 52, 24);
  ctx.fillRect(mx + 30, my - 16, 6, 42);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(mx + 33, my - 20, 3.6, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) ctx.fillRect(mx - 22 + i * 12, my + 10, 6, 6);
}

// ---------------- HALL ----------------
export function drawHall(ctx, t) {
  wall(ctx, '#26344a', '#141d2c');
  // wainscot + wall lamps
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 430, W, 136);
  ctx.fillStyle = '#3a4a63'; ctx.fillRect(0, 426, W, 5);
  for (const lx of [470, 720]) {
    ctx.fillStyle = '#2c2c34'; roundedRect(ctx, lx - 8, 250, 16, 24, 4); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(lx, 262, 4.5, 0, Math.PI * 2); ctx.fill();
    glow(ctx, lx, 262, 110, 'rgba(255,205,110,0.5)', 0.4);
  }
  // rug under the map table
  ctx.fillStyle = '#5d3a44'; ctx.fillRect(226, 536, 240, 26);
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.strokeRect(232, 540, 228, 18);
  floorboards(ctx, '#3d2f22');
  windowStorm(ctx, 150, 90, 190, 230, t);
  // shelves of charts, back wall
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(380, 120, 300, 10); ctx.fillRect(380, 190, 300, 10);
  const scrollCols = ['#d8c9a3', '#c9b48a', '#e4d7b8', '#bfa87c'];
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = scrollCols[i % 4];
    const sx = 392 + i * 32;
    ctx.fillRect(sx, 88, 15, 32); ctx.fillRect(sx + 6, 158, 15, 32);
  }
  // the hall's harbor lantern, hanging by the window — dark until lit
  drawLantern(ctx, 452, 198, flag('lanternHall'), t);
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HARBOR LANTERN', 452, 238);
  door(ctx, 34, 306, 92, 260, '#4a3a28', 'STAIR');
  door(ctx, 640, 316, 76, 250, '#3c4a3a', 'BOATHOUSE');
  door(ctx, 898, 306, 92, 260, '#33455e', 'VAULT');
  // the storm glass: cloudy while the blow holds, clearing once the ribbon flies
  const glassClear = flag('ribbonFlown');
  ctx.fillStyle = '#2c2118'; roundedRect(ctx, 352, 212, 54, 92, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; roundedRect(ctx, 352, 212, 54, 92, 8); ctx.stroke();
  ctx.fillStyle = glassClear ? 'rgba(170,220,240,0.85)' : 'rgba(150,160,175,0.8)';
  roundedRect(ctx, 366, 226, 26, 58, 10); ctx.fill();
  ctx.fillStyle = glassClear ? 'rgba(255,255,255,0.75)' : 'rgba(90,100,120,0.55)';
  const cloudY = glassClear ? 268 : 240 + Math.sin(t * 1.4) * 3;
  ctx.beginPath(); ctx.ellipse(379, cloudY, 10, glassClear ? 4 : 11, 0, 0, Math.PI * 2); ctx.fill();
  if (glassClear) glow(ctx, 379, 255, 44, 'rgba(190,230,255,0.6)', 0.45);
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('STORM', 379, 320); ctx.fillText('GLASS', 379, 332);
  // ladder to the observatory
  ctx.strokeStyle = '#6b543a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(158, 566); ctx.lineTo(178, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(196, 566); ctx.lineTo(216, 250); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const ly = 530 - i * 42;
    ctx.beginPath(); ctx.moveTo(160 + i * 2.4, ly); ctx.lineTo(198 + i * 2.4, ly); ctx.stroke();
  }
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('OBSERVATORY', 188, 238);
  // map table
  ctx.fillStyle = '#5a4230'; ctx.fillRect(240, 384, 212, 14);
  ctx.fillRect(252, 398, 14, 128); ctx.fillRect(426, 398, 14, 128);
  ctx.fillStyle = '#e4d7b8'; ctx.fillRect(258, 362, 150, 24);
  ctx.strokeStyle = '#8a7648'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(266, 376);
  ctx.bezierCurveTo(300, 366, 340, 380, 398, 370); ctx.stroke();
  drawMark(ctx, 0, 292, 374, 0.8, '#5a6b8a');
  drawMark(ctx, 1, 330, 372, 0.8, '#5a6b8a');
  drawMark(ctx, 2, 368, 374, 0.8, '#5a6b8a');
  // drawer
  ctx.fillStyle = '#4a3524'; ctx.fillRect(272, 474, 148, 52);
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 3; ctx.strokeRect(272, 474, 148, 52);
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(346, 500, 5, 0, Math.PI * 2); ctx.fill();
  if (flag('drawerOpen')) {
    ctx.fillStyle = '#6b4e33'; ctx.fillRect(282, 466, 128, 12);
    ctx.fillStyle = '#d8c9a3'; ctx.fillRect(300, 458, 30, 10);
  }
  // copper key glint
  if (!S.inventory.includes('copperkey') && !flag('drawerOpen')) {
    const gx = 428, gy = 378;
    glow(ctx, gx, gy, 22, 'rgba(255,220,140,0.9)', 0.7 + Math.sin(t * 4) * 0.2);
    ctx.strokeStyle = '#e8b45c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(gx - 5, gy, 4.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx - 1, gy); ctx.lineTo(gx + 9, gy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 6, gy + 4); ctx.stroke();
  }
  // stove + kettle
  ctx.fillStyle = '#232a36'; roundedRect(ctx, 738, 452, 96, 100, 8); ctx.fill();
  ctx.fillStyle = '#39445a'; ctx.fillRect(752, 420, 16, 36);
  const fire = 0.6 + Math.sin(t * 7) * 0.15;
  glow(ctx, 786, 500, 60, 'rgba(255,160,70,0.8)', fire);
  ctx.fillStyle = '#ff9a4d';
  ctx.beginPath(); ctx.ellipse(786, 504, 14, 9 + Math.sin(t * 9) * 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(786, 506, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
  // kettle
  ctx.fillStyle = '#5a6a82';
  ctx.beginPath(); ctx.ellipse(786, 438, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(802, 434); ctx.lineTo(816, 426); ctx.lineTo(804, 442); ctx.fill();
  if (flag('teaMade')) {
    ctx.strokeStyle = 'rgba(230,238,250,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(814, 424);
    ctx.quadraticCurveTo(818, 414, 814, 406 + Math.sin(t * 3) * 2); ctx.stroke();
  }
  drawOdessa(ctx, 562, FLOOR, t, flag('knowsShards') && !flag('safeOpen'));
  drawCat(ctx, 868, FLOOR + 4, t, !!S.memories.fedCat);
  if (!S.stars.hall) drawStar(ctx, 186, 306, 7, '#e8b45c');
  floodWater(ctx, t, 14);
  if (flag('lanternHall')) {
    // the lantern doubles itself in the floodwater
    ctx.fillStyle = 'rgba(255,205,110,0.22)';
    ctx.beginPath(); ctx.ellipse(452, FLOOR + 14, 52, 7, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, 452, 320, 200, 'rgba(255,205,110,0.4)', 0.3);
  }
  glow(ctx, 786, 490, 170, 'rgba(255,170,80,0.5)', 0.35);
}

// ---------------- VAULT ----------------
export function drawVault(ctx, t) {
  wall(ctx, '#232c3c', '#121926');
  floorboards(ctx, '#33291d');
  door(ctx, 34, 306, 84, 260, '#4a3a28', 'HALL');
  // chart wall
  ctx.fillStyle = '#e4d7b8'; ctx.fillRect(96, 176, 216, 204);
  ctx.strokeStyle = '#8a7648'; ctx.lineWidth = 3; ctx.strokeRect(96, 176, 216, 204);
  ctx.strokeStyle = '#7a8aa8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(112, 330);
  ctx.bezierCurveTo(160, 260, 220, 320, 296, 230); ctx.stroke();
  drawMark(ctx, 0, 140, 300, 1.7, '#3d5478');
  drawMark(ctx, 1, 204, 272, 1.7, '#3d5478');
  drawMark(ctx, 2, 268, 240, 1.7, '#3d5478');
  ctx.fillStyle = '#5a4a2e'; ctx.font = 'italic 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Whale · Gull · Anchor', 204, 362);
  ctx.fillText('the order the safe remembers', 204, 202);
  // safe
  ctx.fillStyle = '#2c3547'; roundedRect(ctx, 430, 236, 214, 290, 14); ctx.fill();
  ctx.strokeStyle = '#4a5a76'; ctx.lineWidth = 4; roundedRect(ctx, 430, 236, 214, 290, 14); ctx.stroke();
  if (flag('safeOpen')) {
    ctx.fillStyle = '#141a26'; ctx.fillRect(452, 262, 120, 238);
    ctx.fillStyle = '#3d4a63'; roundedRect(ctx, 572, 262, 84, 238, 10); ctx.fill();
    ctx.strokeStyle = '#232f45'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(572, 300); ctx.lineTo(572, 470); ctx.stroke();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(596, 384, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(596, 384); ctx.lineTo(606, 374); ctx.stroke();
    if (!S.inventory.includes('shard1') && !flag('lensDone') && !S.inventory.includes('lenshalf') && !S.inventory.includes('lensmid') && !S.inventory.includes('lens')) {
      ctx.fillStyle = '#7fd4e8';
      ctx.beginPath(); ctx.moveTo(492, 330); ctx.lineTo(522, 366); ctx.lineTo(492, 392); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(500, 440, 20, 0, Math.PI * 2); ctx.stroke();
    }
    glow(ctx, 512, 380, 90, 'rgba(160,220,255,0.4)', 0.4);
  } else {
    for (let r = 0; r < 3; r++) {
      const ry = 300 + r * 72;
      ctx.fillStyle = '#1b2333'; roundedRect(ctx, 462, ry - 28, 150, 56, 10); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; roundedRect(ctx, 462, ry - 28, 150, 56, 10); ctx.stroke();
      drawMark(ctx, S.dials[r], 537, ry, 1.5, '#f0d9a0');
      ctx.fillStyle = '#8fa1bd'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(['WHALE', 'GULL', 'ANCHOR'][S.dials[r]], 537, ry + 24);
    }
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(616, 384, 7, 0, Math.PI * 2); ctx.fill();
  }
  // the tide chart, pinned beside the safe: the harbor's breathing, in ink
  ctx.fillStyle = '#e4d7b8'; ctx.fillRect(656, 170, 58, 132);
  ctx.strokeStyle = '#8a7648'; ctx.lineWidth = 2.4; ctx.strokeRect(656, 170, 58, 132);
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(664, 178, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(706, 178, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d6a8a'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const tx = 662 + i * 4, ty = 226 + Math.sin(i * 0.9) * 16;
    if (i === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(61,106,138,0.45)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const tx = 662 + i * 4, ty = 252 + Math.sin(i * 0.9 + 1.2) * 12;
    if (i === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.fillStyle = '#e9eef7'; ctx.beginPath(); ctx.arc(700, 196, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4d7b8'; ctx.beginPath(); ctx.arc(703, 194, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a2e'; ctx.font = '600 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDES', 685, 292);
  ctx.font = 'italic 9px Georgia, serif';
  ctx.fillText('falls by dawn', 685, 318);
  // log desk
  ctx.fillStyle = '#4a3524'; ctx.fillRect(736, 452, 190, 14);
  ctx.fillRect(746, 466, 12, 84); ctx.fillRect(904, 466, 12, 84);
  ctx.fillStyle = '#d8c9a3'; ctx.fillRect(780, 428, 84, 26);
  ctx.strokeStyle = '#8a7648'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(788, 436 + i * 6); ctx.lineTo(856, 436 + i * 6); ctx.stroke();
  }
  // scroll shelves
  ctx.fillStyle = '#2c2118'; ctx.fillRect(730, 180, 220, 9);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ['#d8c9a3', '#c9b48a', '#e4d7b8'][i % 3];
    ctx.fillRect(742 + i * 34, 146, 16, 34);
  }
  if (!S.stars.vault) drawStar(ctx, 938, 168, 7, '#e8b45c');
  floodWater(ctx, t, 10);
  glow(ctx, 537, 380, 200, 'rgba(255,210,130,0.35)', 0.3);
}

// ---------------- STAIR ----------------
export function drawStair(ctx, t) {
  wall(ctx, '#202a3c', '#101725');
  door(ctx, 902, 250, 88, 250, '#4a3a28', 'HALL');
  // stairs descending left
  ctx.fillStyle = '#39445a';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(300 + i * 62, 330 + i * 28, 74, 16);
  }
  ctx.strokeStyle = '#6b543a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(300, 300); ctx.lineTo(800, 524); ctx.stroke();
  // sluice wheel
  const wx = 178, wy = 366;
  ctx.strokeStyle = flag('wheelOiled') ? '#c9a45c' : '#7a4a34'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(wx, wy, 46, 0, Math.PI * 2); ctx.stroke();
  const spin = flag('drained') ? 0.7 : 0;
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(a) * 46, wy + Math.sin(a) * 46); ctx.stroke();
  }
  ctx.fillStyle = '#2c3547'; ctx.beginPath(); ctx.arc(wx, wy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SLUICE', wx, wy - 62);
  if (!flag('wheelOiled') && !flag('drained')) {
    ctx.fillStyle = '#b06a3a'; ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('rusted fast', wx, wy + 70);
  }
  // drowned cabinet
  ctx.fillStyle = '#3d2f22'; ctx.fillRect(692, 436, 130, 124);
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 3; ctx.strokeRect(692, 436, 130, 124);
  ctx.beginPath(); ctx.moveTo(757, 436); ctx.lineTo(757, 560); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(748, 500, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(766, 500, 4, 0, Math.PI * 2); ctx.fill();
  if (flag('cabinetOpen')) {
    ctx.fillStyle = '#17110a'; ctx.fillRect(700, 446, 50, 104);
    if (!S.inventory.includes('shard2') && !flag('lensDone') && !S.inventory.includes('lenshalf') && !S.inventory.includes('lensmid') && !S.inventory.includes('lens')) {
      ctx.fillStyle = '#7fd4e8';
      ctx.beginPath(); ctx.moveTo(724, 480); ctx.lineTo(742, 508); ctx.lineTo(718, 520); ctx.closePath(); ctx.fill();
    }
    if (!S.inventory.includes('wrench')) {
      ctx.strokeStyle = '#9aa8bc'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(716, 532); ctx.lineTo(736, 514); ctx.stroke();
    }
  }
  // the stair's harbor lantern, high on the wall above the flood
  ctx.strokeStyle = '#232a36'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(829, 142); ctx.lineTo(829, 210); ctx.stroke();
  drawLantern(ctx, 855, 172, flag('lanternStair'), t);
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HARBOR LANTERN', 855, 214);
  // water: deep until drained
  const depth = flag('drained') ? 16 : 120;
  floodWater(ctx, t, depth, 'rgba(60,100,145,0.62)');
  if (flag('lanternStair')) {
    // lantern light gilds the floodwater below
    const wy = FLOOR + 6 - depth;
    ctx.fillStyle = 'rgba(255,205,110,0.20)';
    ctx.beginPath(); ctx.ellipse(855, wy + 12, 66, 8, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, 855, 300, 220, 'rgba(255,205,110,0.35)', 0.28);
  }
  // the paper boat: afloat on the flood, stranded on the wet step after
  if (!flag('boatTaken')) {
    if (flag('drained')) drawPaperBoat(ctx, 556, 544, t, true);
    else drawPaperBoat(ctx, 556, 442, t, false);
  }
  if (!flag('drained')) {
    ctx.fillStyle = 'rgba(190,220,255,0.5)'; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('the lower stair is under water', 500, 470);
  }
  if (!S.stars.stair) drawStar(ctx, 508, 500, 7, '#e8b45c');
  glow(ctx, 500, 300, 260, 'rgba(150,180,230,0.3)', 0.25);
}

// ---------------- BOATHOUSE ----------------
export function drawBoathouse(ctx, t) {
  wall(ctx, '#1e2838', '#0e1420');
  floorboards(ctx, '#2e2418');
  door(ctx, 34, 306, 84, 260, '#4a3a28', 'HALL');
  // hanging lamp
  ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(510, 60); ctx.lineTo(510, 208); ctx.stroke();
  ctx.fillStyle = '#2c2c34'; roundedRect(ctx, 492, 208, 36, 48, 6); ctx.fill();
  if (flag('lampLit')) {
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(510, 232, 9, 0, Math.PI * 2); ctx.fill();
    glow(ctx, 510, 232, 300, 'rgba(255,205,110,0.55)', 0.6);
  }
  // shelf with oil flask
  ctx.fillStyle = '#2c2118'; ctx.fillRect(118, 386, 150, 9);
  if (!S.inventory.includes('oil') && !flag('wheelOiled')) {
    ctx.fillStyle = '#7a9a5c';
    ctx.beginPath(); ctx.ellipse(188, 366, 13, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(183, 344, 10, 10);
  }
  // the sail loft: folded sails above the boat, and a coil of red ribbon
  ctx.fillStyle = '#2c2118'; ctx.fillRect(816, 232, 150, 10);
  ctx.fillStyle = '#d8cdb2'; ctx.fillRect(826, 206, 56, 26);
  ctx.fillStyle = '#c9bda0'; ctx.fillRect(832, 188, 44, 20);
  ctx.strokeStyle = '#8a7648'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(826, 219); ctx.lineTo(882, 219); ctx.stroke();
  if (flag('lampLit') && !S.inventory.includes('ribbon') && !flag('ribbonFlown')) {
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(922, 218, 20, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(922, 212, 14, 7, 0, 0, Math.PI * 2); ctx.stroke();
    glow(ctx, 922, 214, 40, 'rgba(255,150,130,0.5)', 0.4 + Math.sin(t * 3) * 0.12);
  }
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SAIL LOFT', 891, 162);
  ctx.strokeStyle = '#6b543a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(832, 242); ctx.lineTo(832, 330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(856, 242); ctx.lineTo(856, 330); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(832, 262 + i * 24); ctx.lineTo(856, 262 + i * 24); ctx.stroke(); }
  // rope coils
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(880, 512 - i * 8, 34 - i * 5, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // boat
  ctx.fillStyle = '#5a4230';
  ctx.beginPath();
  ctx.moveTo(340, 480); ctx.lineTo(850, 480); ctx.lineTo(800, 552); ctx.lineTo(400, 552);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e5138'; ctx.fillRect(340, 466, 510, 16);
  // cabin
  ctx.fillStyle = '#4a3524'; ctx.fillRect(580, 386, 190, 84);
  ctx.fillStyle = '#2c1e12'; ctx.fillRect(580, 378, 190, 12);
  ctx.fillStyle = flag('lampLit') ? '#ffd98a' : '#1a2230';
  ctx.fillRect(606, 406, 34, 30); ctx.fillRect(700, 406, 34, 30);
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(750, 430, 4, 0, Math.PI * 2); ctx.fill();
  // mast + furled sail
  ctx.strokeStyle = '#6b543a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(470, 470); ctx.lineTo(470, 250); ctx.stroke();
  ctx.fillStyle = '#d8cdb2';
  ctx.beginPath(); ctx.moveTo(470, 262); ctx.lineTo(540, 380); ctx.lineTo(470, 380); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.font = 'italic 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('“Patience”', 470, 520);
  if (!S.stars.boathouse) drawStar(ctx, 880, 466, 7, '#e8b45c');
  floodWater(ctx, t, 8);
  // darkness until the lamp is lit
  if (!flag('lampLit')) {
    ctx.fillStyle = 'rgba(4,7,12,0.62)';
    ctx.fillRect(0, 0, W, H);
    glow(ctx, S.x, 470, 150, 'rgba(255,220,160,0.5)', 0.5);
  }
}

// ---------------- OBSERVATORY ----------------
export function drawObservatory(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0c1524'); sky.addColorStop(0.7, '#1a2a44'); sky.addColorStop(1, '#24365a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // stars + moon
  for (let i = 0; i < 70; i++) {
    const sx = (i * 149.3) % W, sy = (i * 67.7) % 300;
    ctx.fillStyle = `rgba(230,238,255,${0.35 + 0.4 * Math.abs(Math.sin(t * 0.8 + i))})`;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.fillStyle = '#e9eef7'; ctx.beginPath(); ctx.arc(150, 84, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(12,21,36,0.85)'; ctx.beginPath(); ctx.arc(164, 76, 22, 0, Math.PI * 2); ctx.fill();
  const flash = lightningAt(t);
  if (flash > 0) { ctx.fillStyle = `rgba(220,230,255,${flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
  // constellation the chart names, faint over the roof — blazing once the rings lock
  const ringsLit = flag('ringsSet');
  ctx.strokeStyle = ringsLit ? 'rgba(220,235,255,0.9)' : 'rgba(190,210,240,0.35)';
  ctx.lineWidth = ringsLit ? 2.2 : 1.4;
  const cons = [[560, 90], [610, 120], [660, 100], [700, 140], [660, 170]];
  ctx.beginPath();
  cons.forEach(([cx, cy], i) => { if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy); });
  ctx.stroke();
  for (const [cx, cy] of cons) {
    ctx.fillStyle = 'rgba(240,246,255,0.95)';
    ctx.beginPath(); ctx.arc(cx, cy, ringsLit ? 3.6 : 2.4, 0, Math.PI * 2); ctx.fill();
    if (ringsLit) glow(ctx, cx, cy, 26, 'rgba(200,225,255,0.7)', 0.5 + Math.sin(t * 3 + cx) * 0.15);
  }
  drawMark(ctx, 0, 630, 196, 1.1, ringsLit ? 'rgba(220,235,255,0.85)' : 'rgba(190,210,240,0.5)');
  if (ringsLit) {
    // starlight falls from the constellation onto the locked rings
    const beam = ctx.createLinearGradient(0, 170, 0, 420);
    beam.addColorStop(0, 'rgba(200,225,255,0.20)'); beam.addColorStop(1, 'rgba(200,225,255,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(600, 170); ctx.lineTo(680, 170); ctx.lineTo(320, 420); ctx.lineTo(160, 420);
    ctx.closePath(); ctx.fill();
    glow(ctx, 240, 416, 130, 'rgba(200,225,255,0.5)', 0.4);
  }
  // the weather vane, bare until the storm ribbon is tied to it
  const vx = 431, vy = 208;
  ctx.strokeStyle = '#39445a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(vx, 470); ctx.lineTo(vx, vy - 26); ctx.stroke();
  ctx.fillStyle = '#8fa1bd'; ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', vx, vy - 34); ctx.fillText('E', vx + 34, vy + 4); ctx.fillText('W', vx - 34, vy + 4);
  const vaneA = Math.sin(t * 0.9) * 0.14 + (flag('ribbonFlown') ? -0.06 : 0.22);
  ctx.save(); ctx.translate(vx, vy); ctx.rotate(vaneA);
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(18, -6); ctx.lineTo(18, 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-40, -9); ctx.lineTo(-40, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('WEATHER VANE', vx, vy + 44);
  if (flag('ribbonFlown')) {
    drawRibbon(ctx, vx - 38, vy + 2, t, 124, 1);
    glow(ctx, vx + 40, vy, 60, 'rgba(255,150,130,0.4)', 0.35);
  }
  // dome arc behind the hatch
  ctx.strokeStyle = 'rgba(120,145,185,0.4)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(515, 560, 190, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  // roof floor
  ctx.fillStyle = '#2c3547'; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 102) { ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x, H); ctx.stroke(); }
  door(ctx, 30, 340, 82, 226, '#4a3a28', 'DOWN');
  door(ctx, 920, 340, 82, 226, '#33455e', 'TOWER');
  // star-ring pedestal
  ctx.fillStyle = '#3d4a63'; ctx.fillRect(130, 470, 220, 60);
  ctx.fillStyle = '#2c3547'; ctx.fillRect(118, 458, 244, 14);
  for (let r = 0; r < 3; r++) {
    const rx = 172 + r * 68, ry = 416;
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(rx, ry, 30, 0, Math.PI * 2); ctx.stroke();
    drawMark(ctx, S.rings[r], rx, ry, 1.25, '#f0d9a0');
    ctx.fillStyle = '#8fa1bd'; ctx.font = '12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(['WHALE', 'GULL', 'ANCHOR'][S.rings[r]], rx, ry + 48);
  }
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('STAR RINGS', 240, 368);
  // hatch cover
  if (flag('hatchOpen')) {
    ctx.fillStyle = '#141a26'; ctx.fillRect(420, 470, 190, 60);
    ctx.fillStyle = '#4a5a76';
    ctx.save(); ctx.translate(610, 470); ctx.rotate(-0.5); ctx.fillRect(0, -12, 120, 14); ctx.restore();
    glow(ctx, 515, 500, 120, 'rgba(255,220,150,0.4)', 0.35);
  } else {
    ctx.fillStyle = '#4a5a76'; roundedRect(ctx, 420, 470, 190, 34, 8); ctx.fill();
    ctx.fillStyle = '#c9a45c';
    for (const bx of [436, 594]) { ctx.beginPath(); ctx.arc(bx, 487, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e8e2d2'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('HATCH', 515, 460);
  }
  // telescope
  ctx.save(); ctx.translate(700, 470); ctx.rotate(-0.5);
  ctx.fillStyle = '#8a6d3c'; roundedRect(ctx, -70, -10, 140, 20, 9); ctx.fill();
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(58, -13, 14, 26);
  ctx.restore();
  ctx.strokeStyle = '#3d4a63'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(700, 478); ctx.lineTo(676, 540); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, 478); ctx.lineTo(724, 540); ctx.stroke();
  // the roof's harbor lantern, on its own post beside the crow rail
  ctx.strokeStyle = '#232a36'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(729, 352); ctx.lineTo(729, 272); ctx.stroke();
  drawLantern(ctx, 755, 300, flag('lanternRoof'), t);
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HARBOR LANTERN', 755, 342);
  // crow rail + crow + key
  ctx.strokeStyle = '#39445a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(770, 352); ctx.lineTo(910, 352); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(786, 352); ctx.lineTo(786, 420); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(894, 352); ctx.lineTo(894, 420); ctx.stroke();
  drawCrow(ctx, 842, 350, t, flag('ringsSet') && !S.inventory.includes('towerkey') && !flag('towerOpen'));
  if (flag('ringsSet') && !S.inventory.includes('towerkey') && !flag('towerOpen')) {
    glow(ctx, 862, 352, 26, 'rgba(255,220,140,0.8)', 0.6 + Math.sin(t * 4) * 0.2);
  }
  if (!S.stars.observatory) drawStar(ctx, 700, 548, 7, '#e8b45c');
  drawRain(ctx, t, 0.55);
  drawFog(ctx, t, 0.10);
}

// ---------------- TOWER ----------------
export function drawTower(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0d1626'); sky.addColorStop(1, '#22365a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // distant harbor lights along the shore
  for (let i = 0; i < 9; i++) {
    const hx = 60 + i * 46, hy = 452 + (i % 3) * 6;
    ctx.fillStyle = 'rgba(255,214,130,0.75)';
    ctx.fillRect(hx, hy, 3.4, 3.4);
    glow(ctx, hx, hy, 12, 'rgba(255,214,130,0.5)', 0.4);
  }
  mothInFog(ctx, t);
  // Wren's harbor lanterns, seen from the tower: three small suns on the shore
  const shoreLanterns = [
    ['lanternHall', 150], ['lanternStair', 320], ['lanternRoof', 500],
  ];
  for (const [f, lx] of shoreLanterns) {
    if (!flag(f)) continue;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(lx, 458, 4.2, 0, Math.PI * 2); ctx.fill();
    glow(ctx, lx, 458, 46, 'rgba(255,205,110,0.65)', 0.55 + Math.sin(t * 6 + lx) * 0.1);
    ctx.fillStyle = 'rgba(255,205,110,0.18)';
    ctx.beginPath(); ctx.ellipse(lx, 474, 26, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawFog(ctx, t, 0.20);
  // platform
  ctx.fillStyle = '#2c3547'; ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.strokeStyle = '#39445a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(W, 470); ctx.stroke();
  for (let x = 30; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x, FLOOR); ctx.stroke(); }
  door(ctx, 34, 340, 84, 226, '#33455e', 'WALKWAY');
  // tower structure behind bracket
  ctx.fillStyle = '#232f45'; ctx.fillRect(400, 180, 240, 386);
  ctx.strokeStyle = '#39445a'; ctx.lineWidth = 3; ctx.strokeRect(400, 180, 240, 386);
  // lens bracket
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(520, 350, 62, 0, Math.PI * 2); ctx.stroke();
  if (flag('lensFitted')) {
    const lit = flag('towerLampLit');
    const g = ctx.createRadialGradient(520, 350, 4, 520, 350, 60);
    g.addColorStop(0, lit ? '#fff3c9' : '#9fd8ea');
    g.addColorStop(0.6, lit ? '#ffd98a' : '#4a86a8');
    g.addColorStop(1, 'rgba(60,110,150,0.25)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(520, 350, 58, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      // the lens awakens: a sweeping beam, a pool of light on the fog, gulls
      const sweep = Math.sin(t * 0.7) * 0.35;
      ctx.save(); ctx.translate(520, 350); ctx.rotate(sweep);
      const beam = ctx.createLinearGradient(0, 0, 520, 0);
      beam.addColorStop(0, 'rgba(255,230,160,0.55)'); beam.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(520, -70); ctx.lineTo(520, 70); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(520, 350); ctx.rotate(sweep + Math.PI);
      const beam2 = ctx.createLinearGradient(0, 0, 300, 0);
      beam2.addColorStop(0, 'rgba(255,230,160,0.28)'); beam2.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = beam2;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(300, -44); ctx.lineTo(300, 44); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
      glow(ctx, 520, 350, 190, 'rgba(255,220,140,0.7)', 0.7);
      glow(ctx, 760, 430, 200, 'rgba(255,225,160,0.45)', 0.4 + Math.sin(t * 1.8) * 0.1);
      drawGulls(ctx, 640, 250, t, 3, 110);
    } else {
      // fitted but unlit: the glass breathes a faint pulse, waiting for fire
      glow(ctx, 520, 350, 90, 'rgba(160,220,255,0.5)', 0.3 + Math.sin(t * 2.4) * 0.14);
    }
  } else {
    ctx.fillStyle = 'rgba(160,200,230,0.14)';
    ctx.beginPath(); ctx.arc(520, 350, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fa1bd'; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('the lens bracket, empty', 520, 440);
  }
  // lamp
  ctx.fillStyle = '#2c2c34'; roundedRect(ctx, 656, 330, 44, 62, 7); ctx.fill();
  if (flag('towerLampLit')) {
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(678, 361, 10, 0, Math.PI * 2); ctx.fill();
    glow(ctx, 678, 361, 120, 'rgba(255,205,110,0.6)', 0.6);
  }
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP', 678, 318);
  // fog bell
  ctx.strokeStyle = '#39445a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(800, 240); ctx.lineTo(920, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(812, 240); ctx.lineTo(812, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(908, 240); ctx.lineTo(908, 430); ctx.stroke();
  const swing = S.ending === 'bell' ? Math.sin(t * 2.2) * 0.16 : Math.sin(t * 0.8) * 0.03;
  ctx.save(); ctx.translate(860, 246); ctx.rotate(swing);
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath();
  ctx.moveTo(-34, 96); ctx.quadraticCurveTo(-30, 40, -12, 16);
  ctx.quadraticCurveTo(0, 6, 12, 16); ctx.quadraticCurveTo(30, 40, 34, 96);
  ctx.quadraticCurveTo(0, 106, -34, 96); ctx.fill();
  ctx.fillStyle = '#8a6d2e'; ctx.fillRect(-36, 94, 72, 9);
  ctx.restore();
  if (S.ending === 'bell') {
    // sound made visible: rings of bell-tone rolling out over the fog
    for (let i = 0; i < 3; i++) {
      const r = ((t * 55 + i * 90) % 270);
      ctx.strokeStyle = `rgba(240,217,160,${0.5 * (1 - r / 270)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(860, 300, 30 + r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.fillStyle = '#e8e2d2'; ctx.font = '600 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FOG BELL', 860, 226);
  if (flag('ribbonFlown')) {
    // the storm ribbon, tied to the tower rail, flying for the Moth
    drawRibbon(ctx, 296, 468, t, 110, 1);
  }
  if (S.ending) {
    ctx.fillStyle = '#f0d9a0'; ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('the dock path ↓', 930, 500);
  }
  drawRain(ctx, t, 0.5);
}

// ---------------- DOCK (dawn) ----------------
export function drawDock(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#7a6a8e'); sky.addColorStop(0.45, '#d99a6c');
  sky.addColorStop(0.72, '#f2c98a'); sky.addColorStop(1, '#f7e3b0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sun
  glow(ctx, 760, 430, 220, 'rgba(255,220,150,0.85)', 0.85);
  ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(760, 430, 34, 0, Math.PI * 2); ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 440, 0, H);
  sea.addColorStop(0, '#5a7a9e'); sea.addColorStop(1, '#33506e');
  ctx.fillStyle = sea; ctx.fillRect(0, 440, W, H - 440);
  ctx.strokeStyle = 'rgba(255,235,190,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const yy = 458 + i * 14;
    ctx.beginPath();
    ctx.moveTo(690 + Math.sin(t * 1.4 + i) * 8, yy);
    ctx.lineTo(830 + Math.cos(t * 1.2 + i) * 8, yy);
    ctx.stroke();
  }
  // the Moth, close now
  const mx = 700 + Math.sin(t * 0.5) * 3, my = 392 + Math.sin(t * 0.9) * 2;
  ctx.fillStyle = '#2c3a52';
  ctx.beginPath();
  ctx.moveTo(mx - 130, my + 40); ctx.lineTo(mx + 140, my + 40);
  ctx.lineTo(mx + 104, my + 72); ctx.lineTo(mx - 92, my + 72);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(mx - 60, my + 4, 92, 36);
  ctx.fillStyle = '#33455e';
  for (let i = 0; i < 5; i++) ctx.fillRect(mx - 48 + i * 17, my + 14, 9, 12);
  ctx.strokeStyle = '#2c3a52'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(mx + 56, my + 40); ctx.lineTo(mx + 56, my - 44); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.moveTo(mx + 56, my - 44); ctx.lineTo(mx + 84, my - 36); ctx.lineTo(mx + 56, my - 28); ctx.fill();
  ctx.fillStyle = '#2c3a52'; ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MOTH', mx, my + 62);
  if (flag('ribbonFlown')) {
    // Ilya tied Wren's ribbon to the mast on the way in
    drawRibbon(ctx, mx + 56, my - 40, t, 76, 1);
  }
  // dock planks
  ctx.fillStyle = '#4a3826'; ctx.fillRect(0, 520, 560, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; x < 560; x += 70) { ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x - 10, H); ctx.stroke(); }
  // crates + coiled rope
  ctx.fillStyle = '#6b4e33'; ctx.fillRect(60, 466, 54, 54); ctx.fillRect(122, 486, 44, 44);
  ctx.strokeStyle = '#3d2c1a'; ctx.strokeRect(60, 466, 54, 54); ctx.strokeRect(122, 486, 44, 44);
  ctx.strokeStyle = '#a8895c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(470, 540, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
  // gulls
  ctx.strokeStyle = 'rgba(40,50,70,0.8)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const gx = 180 + i * 130 + Math.sin(t * 0.6 + i * 2) * 14;
    const gy = 120 + i * 26 + Math.cos(t * 0.8 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy); ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 12, gy);
    ctx.stroke();
  }
  if (S.memories.lanterns) {
    // the three harbor lanterns, still burning at dawn along the dock
    for (const lx of [120, 190, 470]) {
      ctx.strokeStyle = '#3d2c1a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lx, 540); ctx.lineTo(lx, 478); ctx.stroke();
      drawLantern(ctx, lx + 14, 472, true, t);
    }
  }
  drawOdessa(ctx, 330, 556, t, false);
  drawCat(ctx, 392, 560, t, true);
  if (S.ending === 'light') glow(ctx, 120, 200, 160, 'rgba(255,230,160,0.5)', 0.4);
  drawFog(ctx, t, 0.05);
}

export const SCENE_PAINTERS = {
  hall: drawHall,
  vault: drawVault,
  stair: drawStair,
  boathouse: drawBoathouse,
  observatory: drawObservatory,
  tower: drawTower,
  dock: drawDock,
};
