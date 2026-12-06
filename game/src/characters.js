// characters.js — the people (and cat) of the crossing, drawn as bold
// silhouettes with one warm accent each, so they read at a glance even in
// a thumbnail: Wren's teal hood and lantern, Bram's grey beard and flat
// cap, Sela's rose shawl and lamp, Miso's tail. Wren walks with a real
// gait — two-segment legs, arms swinging against the stride, the lantern
// swaying a beat behind — and leans into item use and the bell pull.

/**
 * Wren, the ferryman's apprentice: hooded cloak, satchel, carried lantern.
 * options: facing (-1|1), walking, walkPhase (radians, advanced by stride),
 * pose ("idle" | "using" | "pulling"), poseT (0..1 through the pose),
 * timeSeconds.
 */
export function drawWren(ctx, x, groundY, options) {
  const { facing, walking, walkPhase, pose, poseT, timeSeconds } = options;
  const stride = walking ? Math.sin(walkPhase) : 0;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3.2 : Math.sin(timeSeconds * 1.8) * 1;
  const topY = groundY - 122 + bob;
  const hipY = groundY - 36 + bob;

  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);

  // shadow
  ctx.fillStyle = "rgba(4, 6, 16, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 27, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs: two segments with a knee, swinging against each other
  ctx.strokeStyle = "#26304f";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    const phase = walkPhase + (side < 0 ? 0 : Math.PI);
    const swing = walking ? Math.sin(phase) * 11 : side * 3;
    const lift = walking ? Math.max(0, Math.sin(phase + 0.6)) * 5 : 0;
    const footX = side * 4 + swing;
    const footY = groundY - 2 - lift;
    const kneeX = (side * 4 + footX) / 2 + 3;
    const kneeY = (hipY + footY) / 2;
    ctx.beginPath();
    ctx.moveTo(side * 4, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
  }

  // back arm swings against the stride (hidden behind the cloak's fall)
  const backArmSwing = walking ? -stride * 6 : Math.sin(timeSeconds * 1.8) * 1.5;
  ctx.strokeStyle = "#155e53";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, topY + 36);
  ctx.lineTo(-13 + backArmSwing, topY + 58);
  ctx.stroke();

  // cloak: one strong teal silhouette, hem swaying with the walk
  const sway = walking ? Math.sin(walkPhase) * 3 : Math.sin(timeSeconds * 1.8) * 0.8;
  ctx.fillStyle = "#1d7a6d";
  ctx.beginPath();
  ctx.moveTo(-17, groundY - 30 + bob);
  ctx.quadraticCurveTo(-21, topY + 34, -9, topY + 12);
  ctx.quadraticCurveTo(0, topY - 5, 11, topY + 12);
  ctx.quadraticCurveTo(20, topY + 36, 16 + sway, groundY - 30 + bob);
  ctx.quadraticCurveTo(0, groundY - 21 + bob, -17, groundY - 30 + bob);
  ctx.fill();
  // moonlit rim along the leading edge
  ctx.strokeStyle = "rgba(125, 227, 208, 0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, topY + 12);
  ctx.quadraticCurveTo(20, topY + 36, 16 + sway, groundY - 30 + bob);
  ctx.stroke();
  // cloak clasp
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(4, topY + 22, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // hood and face
  ctx.fillStyle = "#155e53";
  ctx.beginPath();
  ctx.arc(1, topY + 12, 13.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(13, topY + 27, 1, topY + 25);
  ctx.quadraticCurveTo(-12, topY + 27, -13, topY + 12);
  ctx.fill();
  ctx.fillStyle = "#f2c99a";
  ctx.beginPath();
  ctx.arc(3.5, topY + 15, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26304f";
  ctx.beginPath();
  ctx.arc(7, topY + 14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // a loose strand of hair escaping the hood
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(9, topY + 9);
  ctx.quadraticCurveTo(13, topY + 16, 11, topY + 22);
  ctx.stroke();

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

  // lantern arm: raised to work, hauling down on the bell rope, or swinging
  let handX = 20;
  let handY = topY + 48;
  if (pose === "using") {
    const reach = Math.sin(Math.min(1, poseT) * Math.PI);
    handX = 20 + reach * 9;
    handY = topY + 48 - reach * 10;
  } else if (pose === "pulling") {
    const haul = Math.sin(Math.min(1, poseT) * Math.PI);
    handX = 18;
    handY = topY + 34 + haul * 26;
  } else if (walking) {
    handX = 20 + stride * 3;
    handY = topY + 48 + Math.abs(stride) * 1.5;
  }
  ctx.strokeStyle = "#1d7a6d";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, topY + 34);
  ctx.quadraticCurveTo(16, topY + 42, handX, handY);
  ctx.stroke();
  const lanternSway = walking ? Math.sin(walkPhase - 0.7) * 2.2 : Math.sin(timeSeconds * 1.8) * 0.7;
  drawLantern(ctx, handX + 3 + lanternSway, handY + 4, timeSeconds);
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

/** Bram, the ferryman: seated on his crate, rubbing warmth back, or standing to wave. */
export function drawBram(ctx, x, groundY, options) {
  const { standing, rubbingHands, timeSeconds } = options;
  ctx.save();
  ctx.translate(x, 0);

  ctx.fillStyle = "rgba(4, 6, 16, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 31, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!standing) drawBramCrate(ctx, groundY);

  const hipY = standing ? groundY - 60 : groundY - 45;
  const shoulderY = hipY - 44;
  const headY = shoulderY - 17;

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
  ctx.moveTo(-18, hipY + 6);
  ctx.quadraticCurveTo(-20, shoulderY + 6, -11, shoulderY - 2);
  ctx.lineTo(13, shoulderY - 2);
  ctx.quadraticCurveTo(20, shoulderY + 8, 17, hipY + 6);
  ctx.quadraticCurveTo(0, hipY + 13, -18, hipY + 6);
  ctx.fill();
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(-2, shoulderY + 8, 4, 4);
  ctx.fillRect(-2, shoulderY + 18, 4, 4);

  // arms: rubbing for warmth, waving the boat in, or resting in his lap
  ctx.strokeStyle = "#5a4030";
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (standing) {
    const wave = Math.sin(timeSeconds * 4) * 5;
    ctx.moveTo(-11, shoulderY + 4);
    ctx.lineTo(-18, hipY - 4);
    ctx.moveTo(12, shoulderY + 4);
    ctx.lineTo(25, shoulderY - 17 + wave);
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
  ctx.arc(0, headY, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cfd6e8";
  ctx.beginPath();
  ctx.moveTo(-9, headY + 3);
  ctx.quadraticCurveTo(0, headY + 23, 9, headY + 3);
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
  ctx.ellipse(0, headY - 9, 13.5, 5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14.5, headY - 10, 29, 3.5);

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

/** Sela, the ferry's lamp-keeper: tall, rose shawl, grey bun, her own small lamp. */
export function drawSela(ctx, x, groundY, options) {
  const { timeSeconds, lampLit } = options;
  const sway = Math.sin(timeSeconds * 1.4) * 1.2;
  const topY = groundY - 126;

  ctx.save();
  ctx.translate(x, 0);

  ctx.fillStyle = "rgba(4, 6, 16, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, groundY + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // long skirt, one calm column of cloth
  ctx.fillStyle = "#3d3358";
  ctx.beginPath();
  ctx.moveTo(-15, groundY - 2);
  ctx.quadraticCurveTo(-13, topY + 52, -8, topY + 30);
  ctx.lineTo(9, topY + 30);
  ctx.quadraticCurveTo(14, topY + 54, 15 + sway, groundY - 2);
  ctx.closePath();
  ctx.fill();

  // rose shawl over the shoulders — her warm accent
  ctx.fillStyle = "#b06a8a";
  ctx.beginPath();
  ctx.moveTo(-16, topY + 34);
  ctx.quadraticCurveTo(-14, topY + 12, 0, topY + 8);
  ctx.quadraticCurveTo(14, topY + 12, 16, topY + 34);
  ctx.quadraticCurveTo(8, topY + 44, 0, topY + 42);
  ctx.quadraticCurveTo(-8, topY + 44, -16, topY + 34);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 210, 225, 0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, topY + 34);
  ctx.quadraticCurveTo(0, topY + 44, 16, topY + 34);
  ctx.stroke();

  // arms folded, one hand holding her keeper's lamp
  ctx.strokeStyle = "#8a4f6d";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-12, topY + 30);
  ctx.lineTo(-6, topY + 52);
  ctx.moveTo(12, topY + 30);
  ctx.lineTo(19, topY + 50);
  ctx.stroke();
  drawLantern(ctx, 22, topY + 52, timeSeconds);

  // head: calm face, grey bun, spectacles catching the light
  ctx.fillStyle = "#eec39f";
  ctx.beginPath();
  ctx.arc(0, topY + 2, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9dcea";
  ctx.beginPath();
  ctx.arc(0, topY - 8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, topY - 4, 10.5, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(0, topY - 1, -10, topY - 3);
  ctx.fill();
  ctx.strokeStyle = "#e8b34b";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(-4, topY + 2, 3.2, 0, Math.PI * 2);
  ctx.arc(4, topY + 2, 3.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#26304f";
  ctx.beginPath();
  ctx.arc(-4, topY + 2, 1.2, 0, Math.PI * 2);
  ctx.arc(4, topY + 2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // a small approving smile once her lamp burns again
  ctx.strokeStyle = "#7a4a3a";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (lampLit) ctx.arc(0, topY + 7, 3.4, 0.2, Math.PI - 0.2);
  else ctx.moveTo(-2.5, topY + 8.5), ctx.lineTo(2.5, topY + 8.5);
  ctx.stroke();

  ctx.restore();
}

/** Miso the pier cat, asleep on the fish crates — or awake, eating, approving. */
export function drawCat(ctx, x, groundY, options) {
  const { awake, eating, timeSeconds } = options;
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
  // a pale chest patch so she reads against the dark crates
  ctx.fillStyle = "rgba(207, 214, 232, 0.35)";
  ctx.beginPath();
  ctx.ellipse(10, -26, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const headDip = eating ? 5 + Math.sin(timeSeconds * 6) * 1.5 : 0;
  ctx.fillStyle = "#39415e";
  ctx.beginPath();
  ctx.arc(18, -34 + breathe * 0.3 + headDip, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11, -41 + headDip);
  ctx.lineTo(13, -48 + headDip);
  ctx.lineTo(17, -42 + headDip);
  ctx.moveTo(20, -42 + headDip);
  ctx.lineTo(24, -48 + headDip);
  ctx.lineTo(26, -41 + headDip);
  ctx.fill();

  // tail: curled asleep, high and waving when fed
  ctx.strokeStyle = "#39415e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (eating) {
    ctx.moveTo(-24, -28);
    ctx.quadraticCurveTo(-34, -44, -26 + tailFlick, -56);
  } else {
    ctx.moveTo(-24, -26);
    ctx.quadraticCurveTo(-30, -36, -16, -38 + tailFlick * 0.4);
  }
  ctx.stroke();

  // the fish, mid-disappearance
  if (eating) {
    ctx.fillStyle = "#b9c6de";
    ctx.beginPath();
    ctx.ellipse(30, -22, 8, 3.4, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // face
  ctx.strokeStyle = "#cfd6e8";
  ctx.lineWidth = 1.6;
  if (awake || eating) {
    ctx.fillStyle = "#ffd97a";
    ctx.beginPath();
    ctx.arc(15, -34 + headDip, 1.8, 0, Math.PI * 2);
    ctx.arc(22, -34 + headDip, 1.8, 0, Math.PI * 2);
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
