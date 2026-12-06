// characters.js — the people (and cat) of the pier, drawn as bold silhouettes
// with one warm accent each, so they read at a glance even in a thumbnail:
// Wren's teal hood and lantern, Bram's grey beard and flat cap, Miso's tail.

/** Wren, the ferryman's apprentice: hooded cloak, satchel, carried lantern. */
export function drawWren(ctx, x, groundY, options) {
  const { facing, walking, timeSeconds } = options;
  const bob = walking ? Math.abs(Math.sin(timeSeconds * 9)) * 3 : Math.sin(timeSeconds * 1.8) * 1;
  const stepSwing = walking ? Math.sin(timeSeconds * 9) * 7 : 0;
  const topY = groundY - 118 + bob;

  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);

  // shadow
  ctx.fillStyle = "rgba(4, 6, 16, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.strokeStyle = "#26304f";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, groundY - 34 + bob);
  ctx.lineTo(-4 + stepSwing, groundY - 2);
  ctx.moveTo(6, groundY - 34 + bob);
  ctx.lineTo(6 - stepSwing, groundY - 2);
  ctx.stroke();

  // cloak: one strong teal silhouette
  const sway = walking ? Math.sin(timeSeconds * 9) * 2 : 0;
  ctx.fillStyle = "#1d7a6d";
  ctx.beginPath();
  ctx.moveTo(-16, groundY - 30 + bob);
  ctx.quadraticCurveTo(-20, topY + 34, -9, topY + 12);
  ctx.quadraticCurveTo(0, topY - 4, 10, topY + 12);
  ctx.quadraticCurveTo(19, topY + 36, 15 + sway, groundY - 30 + bob);
  ctx.quadraticCurveTo(0, groundY - 22 + bob, -16, groundY - 30 + bob);
  ctx.fill();
  // cloak rim light
  ctx.strokeStyle = "rgba(125, 227, 208, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, topY + 12);
  ctx.quadraticCurveTo(19, topY + 36, 15 + sway, groundY - 30 + bob);
  ctx.stroke();

  // hood and face
  ctx.fillStyle = "#155e53";
  ctx.beginPath();
  ctx.arc(1, topY + 12, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(12, topY + 26, 1, topY + 24);
  ctx.quadraticCurveTo(-11, topY + 26, -12, topY + 12);
  ctx.fill();
  ctx.fillStyle = "#f2c99a";
  ctx.beginPath();
  ctx.arc(3, topY + 15, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26304f";
  ctx.beginPath();
  ctx.arc(6.5, topY + 14, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // satchel strap + bag
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, topY + 26);
  ctx.lineTo(10, topY + 52);
  ctx.stroke();
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(4, topY + 50, 15, 13);
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(9, topY + 55, 5, 3);

  // lantern arm + lantern (the warm accent)
  const handX = 20;
  const handY = topY + 48;
  ctx.strokeStyle = "#1d7a6d";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, topY + 34);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  drawLantern(ctx, handX + 3, handY + 4, timeSeconds);
  ctx.restore();
}

/** A small brass lantern with a flickering glow. */
export function drawLantern(ctx, x, y, timeSeconds) {
  const flicker = 0.85 + 0.15 * Math.sin(timeSeconds * 11) * Math.sin(timeSeconds * 5.3);
  const glow = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 44 * flicker);
  glow.addColorStop(0, "rgba(255, 190, 90, 0.5)");
  glow.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y + 8, 44 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2c14";
  ctx.fillRect(x - 6, y, 12, 3);
  ctx.fillStyle = "#ffca6a";
  ctx.fillRect(x - 5, y + 3, 10, 11);
  ctx.fillStyle = "#fff3cf";
  ctx.fillRect(x - 2, y + 6, 4, 5);
  ctx.strokeStyle = "#3a2c14";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 6, y, 12, 16);
}

/** Bram, the ferryman: seated on his crate, or standing to wave the boat in. */
export function drawBram(ctx, x, groundY, options) {
  const { standing, rubbingHands, timeSeconds } = options;
  ctx.save();
  ctx.translate(x, 0);

  ctx.fillStyle = "rgba(4, 6, 16, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!standing) drawBramCrate(ctx, groundY);

  const hipY = standing ? groundY - 58 : groundY - 44;
  const shoulderY = hipY - 42;
  const headY = shoulderY - 16;

  // legs
  ctx.strokeStyle = "#3d3348";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (standing) {
    ctx.moveTo(-6, hipY);
    ctx.lineTo(-8, groundY - 2);
    ctx.moveTo(7, hipY);
    ctx.lineTo(10, groundY - 2);
  } else {
    ctx.moveTo(-8, hipY);
    ctx.lineTo(-16, groundY - 14);
    ctx.lineTo(-15, groundY - 2);
    ctx.moveTo(8, hipY);
    ctx.lineTo(17, groundY - 14);
    ctx.lineTo(18, groundY - 2);
  }
  ctx.stroke();

  // coat
  ctx.fillStyle = "#5a4030";
  ctx.beginPath();
  ctx.moveTo(-17, hipY + 6);
  ctx.quadraticCurveTo(-19, shoulderY + 6, -11, shoulderY - 2);
  ctx.lineTo(12, shoulderY - 2);
  ctx.quadraticCurveTo(19, shoulderY + 8, 16, hipY + 6);
  ctx.quadraticCurveTo(0, hipY + 12, -17, hipY + 6);
  ctx.fill();
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(-2, shoulderY + 8, 4, 4);
  ctx.fillRect(-2, shoulderY + 18, 4, 4);

  // arms: rubbing for warmth, waving, or resting in his lap
  ctx.strokeStyle = "#5a4030";
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (standing) {
    const wave = Math.sin(timeSeconds * 4) * 5;
    ctx.moveTo(-11, shoulderY + 4);
    ctx.lineTo(-18, hipY - 4);
    ctx.moveTo(12, shoulderY + 4);
    ctx.lineTo(24, shoulderY - 16 + wave);
  } else if (rubbingHands) {
    const rub = Math.sin(timeSeconds * 10) * 3;
    ctx.moveTo(-11, shoulderY + 4);
    ctx.lineTo(-4 + rub, hipY - 8);
    ctx.moveTo(12, shoulderY + 4);
    ctx.lineTo(4 - rub, hipY - 8);
  } else {
    ctx.moveTo(-11, shoulderY + 4);
    ctx.lineTo(-6, hipY - 4);
    ctx.moveTo(12, shoulderY + 4);
    ctx.lineTo(6, hipY - 4);
  }
  ctx.stroke();

  // head: face, grey beard, flat cap
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath();
  ctx.arc(0, headY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cfd6e8";
  ctx.beginPath();
  ctx.moveTo(-9, headY + 3);
  ctx.quadraticCurveTo(0, headY + 22, 9, headY + 3);
  ctx.quadraticCurveTo(4, headY + 9, 0, headY + 9);
  ctx.quadraticCurveTo(-4, headY + 9, -9, headY + 3);
  ctx.fill();
  ctx.fillStyle = "#26304f";
  ctx.beginPath();
  ctx.arc(-4, headY - 1, 1.5, 0, Math.PI * 2);
  ctx.arc(4, headY - 1, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e3a5f";
  ctx.beginPath();
  ctx.ellipse(0, headY - 9, 13, 5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, headY - 10, 28, 3.5);

  ctx.restore();
}

function drawBramCrate(ctx, groundY) {
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(-24, groundY - 34, 48, 34);
  ctx.strokeStyle = "#4a3018";
  ctx.lineWidth = 2;
  ctx.strokeRect(-24, groundY - 34, 48, 34);
  ctx.beginPath();
  ctx.moveTo(-24, groundY - 17);
  ctx.lineTo(24, groundY - 17);
  ctx.stroke();
}

/** Miso the pier cat, asleep on the fish crates. */
export function drawCat(ctx, x, groundY, options) {
  const { awake, timeSeconds } = options;
  const breathe = Math.sin(timeSeconds * 1.6) * 1.2;
  const tailFlick = Math.sin(timeSeconds * 2.4) * 4;
  ctx.save();
  ctx.translate(x, groundY);

  // crates under her
  ctx.fillStyle = "#5d4023";
  ctx.fillRect(-38, -22, 76, 22);
  ctx.strokeStyle = "#3f2a12";
  ctx.lineWidth = 2;
  ctx.strokeRect(-38, -22, 76, 22);
  ctx.beginPath();
  ctx.moveTo(-13, -22);
  ctx.lineTo(-13, 0);
  ctx.moveTo(13, -22);
  ctx.lineTo(13, 0);
  ctx.stroke();

  // curled body
  ctx.fillStyle = "#39415e";
  ctx.beginPath();
  ctx.ellipse(0, -28 + breathe * 0.3, 26, 12 + breathe * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(18, -34 + breathe * 0.3, 10, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(11, -41);
  ctx.lineTo(13, -48);
  ctx.lineTo(17, -42);
  ctx.moveTo(20, -42);
  ctx.lineTo(24, -48);
  ctx.lineTo(26, -41);
  ctx.fill();
  // tail curled around, tip flicking
  ctx.strokeStyle = "#39415e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, -26);
  ctx.quadraticCurveTo(-30, -36, -16, -38 + tailFlick * 0.4);
  ctx.stroke();
  // face
  ctx.strokeStyle = "#cfd6e8";
  ctx.lineWidth = 1.6;
  if (awake) {
    ctx.fillStyle = "#ffd97a";
    ctx.beginPath();
    ctx.arc(15, -34, 1.8, 0, Math.PI * 2);
    ctx.arc(22, -34, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(12, -34);
    ctx.lineTo(17, -34);
    ctx.moveTo(20, -34);
    ctx.lineTo(25, -34);
    ctx.stroke();
    ctx.fillStyle = "rgba(207, 214, 232, 0.8)";
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillText("z", 30, -46 - Math.sin(timeSeconds * 1.6) * 2);
  }
  ctx.restore();
}
