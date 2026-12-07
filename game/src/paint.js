// paint.js — shared canvas painting: Noor, Elian and Pico, warm glows,
// storm rain, lightning light and the vignette every scene wears.

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function drawNoor(ctx, x, feetY, facing, walkPhase, carriesLantern) {
  const bob = walkPhase > 0 ? Math.abs(Math.sin(walkPhase * 9)) * 3 : Math.sin(walkPhase) * 0.6;
  const y = feetY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Soft shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const legSwing = walkPhase > 0 ? Math.sin(walkPhase * 9) * 9 : 0;
  // Boots and legs
  ctx.fillStyle = "#2b2118";
  ctx.fillRect(-9 + legSwing * 0.4, -26, 8, 24);
  ctx.fillRect(3 - legSwing * 0.4, -26, 8, 24);
  // Teal coat with a warm lining edge
  const coat = ctx.createLinearGradient(0, -96, 0, -20);
  coat.addColorStop(0, "#2e6f73");
  coat.addColorStop(1, "#1d4a4e");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-14, -92);
  ctx.lineTo(14, -92);
  ctx.lineTo(19, -24);
  ctx.lineTo(-19, -24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.lineTo(0, -26);
  ctx.stroke();
  // Scarf
  ctx.fillStyle = "#c4553b";
  roundRect(ctx, -11, -96, 22, 9, 4);
  ctx.fill();
  ctx.fillRect(6, -88, 6, 16);
  // Head and hood: hood behind, face forward
  ctx.fillStyle = "#26555a";
  ctx.beginPath();
  ctx.arc(-2, -108, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(3, -105, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a3a22";
  ctx.beginPath();
  ctx.arc(3, -112, 9, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = "#1c1c22";
  ctx.beginPath();
  ctx.arc(7, -104, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm, holding the lantern when she carries it lit
  ctx.strokeStyle = "#26555a";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(10, -84);
  ctx.lineTo(24, -62);
  ctx.stroke();
  if (carriesLantern) {
    ctx.strokeStyle = "#3a2c18";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, -62);
    ctx.lineTo(27, -54);
    ctx.stroke();
    ctx.fillStyle = "#2c2416";
    roundRect(ctx, 19, -54, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = "#ffd76a";
    roundRect(ctx, 22, -50, 10, 12, 2);
    ctx.fill();
  }
  ctx.restore();
  if (carriesLantern) glow(ctx, x + facing * 27, y - 44, 120, "rgba(255, 205, 90, 0.55)", 0.5);
}

export function drawElian(ctx, x, seatY, t, standing = false) {
  const sway = Math.sin(t * 0.7) * 1.2;
  ctx.save();
  ctx.translate(x, seatY);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!standing) {
    // Stool and seated legs
    ctx.fillStyle = "#4a3421";
    ctx.fillRect(-16, -34, 32, 8);
    ctx.fillRect(-13, -26, 6, 26);
    ctx.fillRect(8, -26, 6, 26);
    ctx.fillStyle = "#33261a";
    ctx.fillRect(-14, -40, 26, 12);
    ctx.fillRect(-2, -30, 10, 26);
  } else {
    ctx.fillStyle = "#33261a";
    ctx.fillRect(-11, -44, 9, 42);
    ctx.fillRect(4, -44, 9, 42);
  }
  const topY = standing ? -118 : -104;
  // Brown cardigan
  const card = ctx.createLinearGradient(0, topY, 0, -30);
  card.addColorStop(0, "#6d4c2f");
  card.addColorStop(1, "#4c3420");
  ctx.fillStyle = card;
  ctx.beginPath();
  ctx.moveTo(-16, topY + 14);
  ctx.lineTo(16, topY + 14);
  ctx.lineTo(19, -34);
  ctx.lineTo(-19, -34);
  ctx.closePath();
  ctx.fill();
  // Head, white beard, spectacles
  ctx.fillStyle = "#e3b184";
  ctx.beginPath();
  ctx.arc(sway, topY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9e4d8";
  ctx.beginPath();
  ctx.arc(sway, topY - 6, 12, Math.PI * 1.08, Math.PI * 1.92);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9 + sway, topY + 3);
  ctx.quadraticCurveTo(sway, topY + 22, 9 + sway, topY + 3);
  ctx.quadraticCurveTo(sway, topY + 9, -9 + sway, topY + 3);
  ctx.fill();
  ctx.strokeStyle = "#22242c";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-5 + sway, topY - 1, 4.4, 0, Math.PI * 2);
  ctx.arc(6 + sway, topY - 1, 4.4, 0, Math.PI * 2);
  ctx.moveTo(-0.6 + sway, topY - 1);
  ctx.lineTo(1.6 + sway, topY - 1);
  ctx.stroke();
  // Arm resting toward the bench
  ctx.strokeStyle = "#5a3f26";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-12, topY + 22);
  ctx.lineTo(-26, topY + 42);
  ctx.stroke();
  ctx.restore();
}

export function drawPico(ctx, x, feetY, t) {
  const tail = Math.sin(t * 2.2) * 6;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 1, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body
  ctx.fillStyle = "#d97f36";
  ctx.beginPath();
  ctx.ellipse(0, -12, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b95f22";
  ctx.fillRect(-14, -22, 4, 8);
  ctx.fillRect(-4, -24, 4, 9);
  ctx.fillRect(6, -22, 4, 8);
  // Head and ears
  ctx.fillStyle = "#e08c42";
  ctx.beginPath();
  ctx.arc(18, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11, -24);
  ctx.lineTo(13, -31);
  ctx.lineTo(17, -25);
  ctx.moveTo(20, -25);
  ctx.lineTo(24, -31);
  ctx.lineTo(26, -23);
  ctx.fill();
  ctx.fillStyle = "#1c1c22";
  ctx.beginPath();
  ctx.arc(21, -18, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Tail
  ctx.strokeStyle = "#d97f36";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.quadraticCurveTo(-30, -20 + tail, -27, -34 + tail);
  ctx.stroke();
  ctx.restore();
}

export function rainOverlay(ctx, t, intensity = 1) {
  ctx.save();
  ctx.strokeStyle = "rgba(170, 195, 230, 0.4)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const count = Math.floor(90 * intensity);
  for (let i = 0; i < count; i++) {
    const seed = i * 137.5;
    const x = (seed * 7.3 + t * 260) % 1000 - 20;
    const y = (seed * 3.1 + t * 520) % 560 - 10;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
  }
  ctx.stroke();
  ctx.restore();
}

export function lightningFlash(ctx, t) {
  // Brief double-flash roughly every eleven seconds.
  const cycle = t % 11;
  const on = (cycle > 3 && cycle < 3.12) || (cycle > 3.3 && cycle < 3.42);
  if (!on) return false;
  ctx.save();
  ctx.fillStyle = "rgba(200, 215, 255, 0.20)";
  ctx.fillRect(0, 0, 960, 540);
  ctx.restore();
  return true;
}

export function vignette(ctx) {
  const g = ctx.createRadialGradient(480, 270, 240, 480, 270, 620);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 540);
}

export function woodWall(ctx, base = "#4b3620", dark = "#3a2917") {
  const g = ctx.createLinearGradient(0, 0, 0, 540);
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 540);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (let x = 40; x < 960; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 440);
    ctx.stroke();
  }
  // Floor boards
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(0, 440, 960, 100);
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  for (let y = 458; y < 540; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }
}

export function stoneWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 540);
  g.addColorStop(0, "#3d4457");
  g.addColorStop(1, "#262c3d");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 540);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = row * 56;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
    const off = row % 2 ? 60 : 0;
    for (let x = off; x < 960; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#1d2231";
  ctx.fillRect(0, 440, 960, 100);
}

export function drawGear(ctx, cx, cy, r, teeth, angle, color, hubColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.09, -r * 1.14, r * 0.18, r * 0.24);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    ctx.fillRect(-r * 0.07, -r * 0.6, r * 0.14, r * 0.6);
    ctx.restore();
  }
  ctx.fillStyle = hubColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBell(ctx, cx, topY, scale = 1, swing = 0) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate(swing);
  ctx.scale(scale, scale);
  const g = ctx.createLinearGradient(-60, 0, 60, 0);
  g.addColorStop(0, "#8a6a2f");
  g.addColorStop(0.45, "#e3bc63");
  g.addColorStop(1, "#7a5c28");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.quadraticCurveTo(20, 26, 30, 52);
  ctx.quadraticCurveTo(52, 84, 64, 104);
  ctx.lineTo(-64, 104);
  ctx.quadraticCurveTo(-52, 84, -30, 52);
  ctx.quadraticCurveTo(-20, 26, -13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6d5222";
  ctx.fillRect(-66, 104, 132, 10);
  ctx.fillStyle = "#3d2f14";
  ctx.beginPath();
  ctx.arc(0, 122, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,240,190,0.5)";
  ctx.fillRect(-30, 30, 10, 60);
  ctx.restore();
}
