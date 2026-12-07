// paint.js — the hand that draws people: Wren with her satchel and lantern,
// Odessa at her charts, Miso the cat, the crow, and the weather that moves
// through every scene (rain, fog, lamplight, dawn).

export const W = 1024;
export const H = 640;
export const FLOOR = 566;

export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Wren: hooded apprentice, readable by silhouette — cloak, satchel, lantern arm.
export function drawWren(ctx, x, y, facing, walkPhase, holdingLamp, t) {
  const bob = walkPhase ? Math.sin(walkPhase * 14) * 2.2 : Math.sin(t * 1.6) * 0.8;
  const legSwing = walkPhase ? Math.sin(walkPhase * 14) * 7 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.strokeStyle = '#2c3444'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -34); ctx.lineTo(-3 + legSwing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(4 - legSwing, -2); ctx.stroke();
  // cloak
  const cloak = ctx.createLinearGradient(0, -96, 0, -30);
  cloak.addColorStop(0, '#4a6b8a'); cloak.addColorStop(1, '#2e4a66');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-13, -30); ctx.quadraticCurveTo(-17, -70, -9, -92);
  ctx.quadraticCurveTo(0, -100, 9, -92);
  ctx.quadraticCurveTo(17, -70, 13, -30);
  ctx.quadraticCurveTo(0, -24, -13, -30);
  ctx.fill();
  // scarf
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.ellipse(1, -88, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(6, -88, 5, 14 + Math.sin(t * 3) * 1.5);
  // head + hood
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(2, -97, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a5a7c';
  ctx.beginPath(); ctx.arc(0, -100, 10.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-10.5, -101, 4, 12);
  // hair tuft
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(6, -104); ctx.quadraticCurveTo(11, -100, 10, -94); ctx.stroke();
  // satchel
  ctx.fillStyle = '#7a5a34';
  roundedRect(ctx, -19, -58, 13, 15, 3); ctx.fill();
  ctx.fillStyle = '#96703f'; ctx.fillRect(-19, -58, 13, 5);
  // arm: lantern or swinging
  ctx.strokeStyle = '#3a5a7c'; ctx.lineWidth = 5.5;
  if (holdingLamp) {
    ctx.beginPath(); ctx.moveTo(9, -80); ctx.lineTo(20, -62); ctx.stroke();
    const lx = 23, ly = -52 + Math.sin(t * 2.2) * 1.2;
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, -62); ctx.lineTo(lx, ly - 8); ctx.stroke();
    ctx.fillStyle = '#2c2c34'; roundedRect(ctx, lx - 6, ly - 8, 12, 16, 3); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, Math.PI * 2); ctx.fill();
  } else {
    const swing = walkPhase ? Math.sin(walkPhase * 14) * 5 : Math.sin(t * 1.6) * 1.5;
    ctx.beginPath(); ctx.moveTo(9, -80); ctx.lineTo(14 + swing, -58); ctx.stroke();
  }
  ctx.restore();
  if (holdingLamp) glow(ctx, x + facing * 23, y - 52, 130, 'rgba(255,205,110,0.55)', 0.55);
}

// Odessa: tall, silver braid, shawl; idle sway, arms folded or pointing.
export function drawOdessa(ctx, x, y, t, pointing) {
  const sway = Math.sin(t * 0.9) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2); ctx.fill();
  // long skirt
  const skirt = ctx.createLinearGradient(0, -110, 0, 0);
  skirt.addColorStop(0, '#5d4a6e'); skirt.addColorStop(1, '#3d2f4c');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-13, -60, -8, -96);
  ctx.lineTo(8, -96); ctx.quadraticCurveTo(13, -60, 16, 0);
  ctx.quadraticCurveTo(0, 4, -16, 0); ctx.fill();
  // shawl
  ctx.fillStyle = '#8a6d9e';
  ctx.beginPath();
  ctx.moveTo(-14, -92); ctx.quadraticCurveTo(0, -104, 14, -92);
  ctx.quadraticCurveTo(10, -74, 0, -72); ctx.quadraticCurveTo(-10, -74, -14, -92);
  ctx.fill();
  // head
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -108, 9, 0, Math.PI * 2); ctx.fill();
  // silver braid
  ctx.strokeStyle = '#d8d8e2'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -114);
  ctx.quadraticCurveTo(-13, -96, -11, -78 + Math.sin(t * 1.3) * 1.5); ctx.stroke();
  ctx.fillStyle = '#d8d8e2';
  ctx.beginPath(); ctx.arc(0, -113, 9.5, Math.PI, Math.PI * 2); ctx.fill();
  // arms
  ctx.strokeStyle = '#4a3a5e'; ctx.lineWidth = 5.5;
  if (pointing) {
    ctx.beginPath(); ctx.moveTo(10, -92); ctx.lineTo(26, -100); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-10, -90); ctx.lineTo(4, -78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -90); ctx.lineTo(-4, -76); ctx.stroke();
  }
  ctx.restore();
}

// Miso: small round cat, tail that thinks for itself.
export function drawCat(ctx, x, y, t, happy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 1, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c47b3a';
  ctx.beginPath(); ctx.ellipse(0, -9, 15, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11, -16, 7.5, 0, Math.PI * 2); ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(6, -21); ctx.lineTo(7, -27); ctx.lineTo(10, -22);
  ctx.moveTo(13, -22); ctx.lineTo(16, -27); ctx.lineTo(17, -21);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#9a5c28'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -17); ctx.lineTo(-5, -11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(1, -11); ctx.stroke();
  // tail
  ctx.strokeStyle = '#c47b3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const wag = Math.sin(t * (happy ? 6 : 2)) * (happy ? 5 : 2.5);
  ctx.beginPath(); ctx.moveTo(-14, -10);
  ctx.quadraticCurveTo(-22, -16, -20 + wag, -26); ctx.stroke();
  // eyes
  ctx.fillStyle = '#20242e';
  if (happy) {
    ctx.fillRect(9, -17, 3, 1.6); ctx.fillRect(14, -17, 3, 1.6);
  } else {
    ctx.beginPath(); ctx.arc(10.5, -16, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(15.5, -16, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// The crow on the observatory rail.
export function drawCrow(ctx, x, y, t, hasKey) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.4) * 0.8);
  ctx.fillStyle = '#1c2029';
  ctx.beginPath(); ctx.ellipse(0, -8, 13, 8, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -14, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3f4c';
  ctx.beginPath(); ctx.moveTo(15, -14); ctx.lineTo(23, -12); ctx.lineTo(15, -10); ctx.fill();
  ctx.fillStyle = '#1c2029';
  ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(-24, -3); ctx.lineTo(-12, -2); ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath(); ctx.arc(11.5, -15, 1.4, 0, Math.PI * 2); ctx.fill();
  if (hasKey) {
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(20, -8, 3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -5); ctx.lineTo(20, 1); ctx.stroke();
  }
  ctx.restore();
}

// Chart marks: 0 Whale, 1 Gull, 2 Anchor — drawn, never typed.
export function drawMark(ctx, mark, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  if (mark === 0) { // whale
    ctx.beginPath();
    ctx.moveTo(-11, 2); ctx.quadraticCurveTo(-4, -6, 6, -4);
    ctx.quadraticCurveTo(12, -2, 11, 3); ctx.quadraticCurveTo(4, 7, -5, 6);
    ctx.quadraticCurveTo(-10, 5, -11, 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-11, 1); ctx.lineTo(-16, -4); ctx.lineTo(-15, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#16202e';
    ctx.beginPath(); ctx.arc(6, 0, 1.3, 0, Math.PI * 2); ctx.fill();
  } else if (mark === 1) { // gull
    ctx.beginPath();
    ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-6, -7, 0, -1);
    ctx.quadraticCurveTo(6, -7, 13, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 4); ctx.quadraticCurveTo(2, 6, 6, 3); ctx.stroke();
  } else { // anchor
    ctx.beginPath(); ctx.arc(0, -7, 2.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, -1); ctx.lineTo(5, -1); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, 3); ctx.quadraticCurveTo(-9, 10, 0, 10);
    ctx.quadraticCurveTo(9, 10, 9, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, 3); ctx.lineTo(-11, 7); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, 3); ctx.lineTo(11, 7); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Weather: rain streaks with parallax drift, fog bands, lightning flash.
export function drawRain(ctx, t, intensity = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180,200,230,0.5)';
  ctx.lineWidth = 1.4;
  const n = Math.floor(90 * intensity);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3 + t * 260) % (W + 80)) - 40;
    const y = ((seed * 3.1 + t * 620) % (H + 40)) - 20;
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawFog(ctx, t, alpha = 0.16) {
  ctx.save();
  for (let band = 0; band < 3; band++) {
    const y = 380 + band * 70 + Math.sin(t * 0.4 + band) * 6;
    const xoff = Math.sin(t * 0.22 + band * 2) * 60;
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    g.addColorStop(0, 'rgba(200,214,235,0)');
    g.addColorStop(0.5, `rgba(200,214,235,${alpha})`);
    g.addColorStop(1, 'rgba(200,214,235,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-80 + xoff, y - 40, W + 160, 80);
  }
  ctx.restore();
}

export function lightningAt(t) {
  const cycle = t % 17;
  if (cycle < 0.12) return 0.5;
  if (cycle > 0.2 && cycle < 0.3) return 0.3;
  return 0;
}

// The red signal ribbon, streaming downwind in a sine-wave ribbon of cloth.
// Drawn from (x, y) toward +x (or -x when dir is -1); length in pixels.
export function drawRibbon(ctx, x, y, t, length = 110, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const wave = (i) => Math.sin(t * 6 - i * 0.55) * (3 + i * 0.55);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  for (let i = 0; i <= 10; i++) ctx.lineTo((length / 10) * i, -4 + wave(i));
  for (let i = 10; i >= 0; i--) ctx.lineTo((length / 10) * i, 5 + wave(i));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,170,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  for (let i = 0; i <= 10; i++) ctx.lineTo((length / 10) * i, -4 + wave(i));
  for (let i = 10; i >= 0; i--) ctx.lineTo((length / 10) * i, -1 + wave(i));
  ctx.closePath(); ctx.fill();
  // knot at the tie point
  ctx.fillStyle = '#96281b';
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A harbor lantern on its bracket: dark glass until Wren lights it, then a
// steady flame, a halo, and a pool of light thrown down onto whatever is
// below (floorboards, floodwater, roof stone).
export function drawLantern(ctx, x, y, lit, t) {
  // bracket arm reaching in from the left
  ctx.strokeStyle = '#232a36'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 26, y - 30); ctx.lineTo(x, y - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 26, y - 30); ctx.lineTo(x - 26, y - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 22); ctx.stroke();
  // cap and cage
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.moveTo(x - 13, y - 14); ctx.lineTo(x, y - 24); ctx.lineTo(x + 13, y - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? 'rgba(255,214,130,0.92)' : 'rgba(90,104,128,0.55)';
  roundedRect(ctx, x - 10, y - 14, 20, 26, 3); ctx.fill();
  ctx.strokeStyle = '#1c222e'; ctx.lineWidth = 2.4;
  roundedRect(ctx, x - 10, y - 14, 20, 26, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 12); ctx.stroke();
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(x - 12, y + 12, 24, 4);
  if (lit) {
    const flick = Math.sin(t * 9 + x) * 1.6;
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath(); ctx.ellipse(x, y + 1, 3.6, 6.5 + flick * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb85c';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 2.2, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, x, y, 120, 'rgba(255,205,110,0.55)', 0.55 + Math.sin(t * 7 + x) * 0.07);
    // light pool below
    ctx.fillStyle = 'rgba(255,205,110,0.13)';
    ctx.beginPath(); ctx.ellipse(x, y + 118, 64, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(200,215,235,0.35)';
    ctx.fillRect(x - 6, y - 10, 3, 16);
  }
}

// A folded paper boat: afloat and bobbing before the stair drains, resting
// on a wet step after. Small, white, and stubbornly unsunk.
export function drawPaperBoat(ctx, x, y, t, resting) {
  const bob = resting ? 0 : Math.sin(t * 2.2 + x * 0.05) * 2.4;
  const tilt = resting ? 0.08 : Math.sin(t * 1.8 + x * 0.05) * 0.07;
  ctx.save();
  ctx.translate(x, y + bob); ctx.rotate(tilt);
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(-16, 4); ctx.lineTo(16, 4); ctx.lineTo(9, 12); ctx.lineTo(-9, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4eedd';
  ctx.beginPath();
  ctx.moveTo(0, -10); ctx.lineTo(9, 4); ctx.lineTo(-9, 4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,105,70,0.6)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(16, 4); ctx.stroke();
  ctx.restore();
  if (!resting) {
    ctx.strokeStyle = 'rgba(200,225,255,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, y + 15, 20 + Math.sin(t * 2.2) * 2, 3.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// Gulls circling a point of light, dawn or lamplight.
export function drawGulls(ctx, cx, cy, t, count = 3, radius = 90) {
  ctx.save();
  ctx.strokeStyle = 'rgba(235,242,252,0.85)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = t * (0.5 + i * 0.13) + i * 2.2;
    const gx = cx + Math.cos(a) * radius;
    const gy = cy + Math.sin(a) * radius * 0.32 + Math.sin(t * 2 + i) * 4;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
  ctx.restore();
}
