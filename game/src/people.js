// People: Wren (walk gait, work poses, breath in the cold), Bram, Sela and
// Miso, drawn as readable silhouettes with one rim of lamplight each.
// Characters read by outline first: Wren's cloak and lantern, Bram's beard
// and hat, Sela's rose shawl and glasses, Miso's white chest patch and
// tail. Faces carry the memory: Bram's brows soften once the fire is lit,
// Sela blinks and smiles when her lamps burn, Miso's ears twitch at gulls.

function blinkScale(t, seed) {
  const cycle = (t + seed) % 3.7;
  return cycle < 0.12 ? 0.15 : 1;
}

export function drawWren(ctx, player, t, coldHands = false) {
  const { x, y, facing, walkPhase, walking, pose, poseT } = player;
  const bob = walking ? Math.abs(Math.sin(walkPhase * 2)) * 3 : Math.sin(t * 1.6) * 1.2;
  const legSwing = walking ? Math.sin(walkPhase) * 13 : 0;
  const armSwing = walking ? Math.sin(walkPhase) * 9 : 0;
  const lanternLag = walking ? Math.sin(walkPhase - 0.7) * 7 : Math.sin(t * 1.3) * 2;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // cloak
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.moveTo(-13, -96); ctx.quadraticCurveTo(-20, -50, -16, -6);
  ctx.lineTo(14, -6); ctx.quadraticCurveTo(18, -52, 11, -96);
  ctx.quadraticCurveTo(0, -104, -13, -96); ctx.closePath(); ctx.fill();
  // cloak trim
  ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(0, -4, 13, -10); ctx.stroke();
  // scarf, fluttering a beat behind the walk
  const scarfWave = Math.sin(walkPhase - 1.1) * (walking ? 4 : 1.2);
  ctx.strokeStyle = '#b45a6e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -94); ctx.quadraticCurveTo(-16, -90 + scarfWave, -20, -80 + scarfWave * 1.4); ctx.stroke();
  // head + hair
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(1, -106, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath(); ctx.arc(-1, -110, 10.5, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -108); ctx.quadraticCurveTo(-14, -92, -9, -84); ctx.lineTo(-5, -96); ctx.closePath(); ctx.fill();
  // eye: a determined dot, blinking now and then
  ctx.fillStyle = '#20263e';
  ctx.beginPath(); ctx.ellipse(5, -105, 1.3, 1.6 * blinkScale(t, 0.4), 0, 0, Math.PI * 2); ctx.fill();
  // breath puffs while her hands are still cold
  if (coldHands) {
    const puff = (t * 0.55) % 1;
    ctx.fillStyle = `rgba(210,222,245,${(0.30 * (1 - puff)).toFixed(3)})`;
    ctx.beginPath(); ctx.ellipse(13 + puff * 12, -101 - puff * 5, 3 + puff * 5, 2 + puff * 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // legs (two-segment swing)
  ctx.strokeStyle = '#1d2742'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const knee1 = legSwing * 0.55, knee2 = -legSwing * 0.55;
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + knee1, -17); ctx.lineTo(-4 + legSwing, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -34); ctx.lineTo(5 + knee2, -17); ctx.lineTo(5 - legSwing, -1); ctx.stroke();
  // arms by pose
  ctx.strokeStyle = '#2c3a5e'; ctx.lineWidth = 6;
  if (pose === 'warm') {
    const rub = Math.sin(t * 7) * 1.6;
    ctx.beginPath(); ctx.moveTo(6, -88); ctx.lineTo(20, -72 + rub); ctx.lineTo(30, -66 + rub); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -88); ctx.lineTo(12, -66 - rub); ctx.lineTo(24, -60 - rub); ctx.stroke();
  } else if (pose === 'use') {
    const reach = Math.sin(Math.min(1, poseT) * Math.PI) * 8;
    ctx.beginPath(); ctx.moveTo(6, -88); ctx.lineTo(20 + reach, -74); ctx.lineTo(30 + reach, -66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -88); ctx.lineTo(-12, -66); ctx.lineTo(-10, -52); ctx.stroke();
  } else if (pose === 'take') {
    ctx.beginPath(); ctx.moveTo(6, -88); ctx.lineTo(16, -64); ctx.lineTo(20, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -88); ctx.lineTo(-12, -66); ctx.lineTo(-10, -52); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(6, -88); ctx.lineTo(13 - armSwing * 0.4, -66); ctx.lineTo(11 - armSwing * 0.6, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -88); ctx.lineTo(-13 + armSwing * 0.4, -66); ctx.lineTo(-11 + armSwing * 0.6, -52); ctx.stroke();
  }
  // hand lantern with lagging swing
  const lx = -16 + lanternLag * 0.5, ly = -48 + Math.abs(lanternLag) * 0.3;
  ctx.strokeStyle = '#8d97ad'; ctx.lineWidth = 2;
  ctx.strokeRect(lx - 5, ly - 7, 10, 14);
  const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 22);
  glow.addColorStop(0, 'rgba(255,214,138,0.85)');
  glow.addColorStop(1, 'rgba(255,214,138,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(lx, ly, 2.6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// mood: 'stern' before the fire, 'warm' once it burns, 'proud' at farewells.
export function drawBram(ctx, x, y, t, waving, mood = 'stern') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#37472f';
  ctx.beginPath();
  ctx.moveTo(-17, -98); ctx.quadraticCurveTo(-22, -48, -18, -4);
  ctx.lineTo(18, -4); ctx.quadraticCurveTo(22, -48, 16, -98);
  ctx.quadraticCurveTo(0, -106, -17, -98); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -108, 11, 0, Math.PI * 2); ctx.fill();
  // beard
  ctx.fillStyle = '#cfd4da';
  ctx.beginPath(); ctx.moveTo(-9, -102); ctx.quadraticCurveTo(0, -84, 9, -102); ctx.quadraticCurveTo(4, -94, 0, -94); ctx.quadraticCurveTo(-4, -94, -9, -102); ctx.fill();
  // hat
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-15, -120, 30, 5);
  ctx.fillRect(-9, -130, 18, 11);
  // eyes + brows: the memory shows on his face
  const browLift = mood === 'proud' ? -2.2 : mood === 'warm' ? -1.1 : 0.6;
  const browTilt = mood === 'stern' ? 1.6 : -0.4;
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, -113 + browLift + browTilt); ctx.lineTo(-2.5, -113 + browLift); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -113 + browLift + browTilt); ctx.lineTo(2.5, -113 + browLift); ctx.stroke();
  ctx.fillStyle = '#20263e';
  const eyeH = 1.4 * blinkScale(t, 1.7);
  ctx.beginPath(); ctx.ellipse(-4.5, -109, 1.3, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4.5, -109, 1.3, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  // a smile hiding in the beard when the night goes well
  if (mood !== 'stern') {
    ctx.strokeStyle = '#8a6f5a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -101, 3.4, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  // arms; one waves after departure
  ctx.strokeStyle = '#37472f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -90); ctx.lineTo(-20, -64); ctx.lineTo(-18, -48); ctx.stroke();
  if (waving) {
    const wave = Math.sin(t * 5) * 8;
    ctx.beginPath(); ctx.moveTo(14, -90); ctx.lineTo(26, -106); ctx.lineTo(28 + wave, -122); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(14, -90); ctx.lineTo(20, -64); ctx.lineTo(18, -48); ctx.stroke();
  }
  ctx.restore();
}

// smiling: when her lamps burn. Blinks either way; the glasses catch light.
export function drawSela(ctx, x, y, t, smiling = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a3049';
  ctx.beginPath();
  ctx.moveTo(-14, -96); ctx.quadraticCurveTo(-19, -48, -15, -4);
  ctx.lineTo(15, -4); ctx.quadraticCurveTo(19, -48, 13, -96);
  ctx.quadraticCurveTo(0, -104, -14, -96); ctx.closePath(); ctx.fill();
  // rose shawl
  ctx.fillStyle = '#b45a6e';
  ctx.beginPath(); ctx.moveTo(-15, -92); ctx.quadraticCurveTo(0, -78, 15, -92); ctx.quadraticCurveTo(12, -70, 0, -64); ctx.quadraticCurveTo(-12, -70, -15, -92); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -106, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d2c0';
  ctx.beginPath(); ctx.arc(0, -111, 10, Math.PI, Math.PI * 2); ctx.fill();
  // eyes behind the glasses, blinking
  ctx.fillStyle = '#20263e';
  const eyeH = 1.3 * blinkScale(t, 2.6);
  ctx.beginPath(); ctx.ellipse(-4.5, -106, 1.2, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4.5, -106, 1.2, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  // glasses, with a lamplight glint that travels when she smiles
  ctx.strokeStyle = '#20263e'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-4.5, -106, 3.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(4.5, -106, 3.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -106); ctx.lineTo(1, -106); ctx.stroke();
  if (smiling) {
    ctx.strokeStyle = 'rgba(255,227,174,0.8)'; ctx.lineWidth = 1.1;
    const gx = -6 + ((t * 3) % 9);
    ctx.beginPath(); ctx.moveTo(gx, -109); ctx.lineTo(gx + 2.4, -103); ctx.stroke();
    ctx.strokeStyle = '#8a5a4a';
    ctx.beginPath(); ctx.arc(0, -100, 3.2, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  // arms, one holding an oil can silhouette
  ctx.strokeStyle = '#4a3049'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -86); ctx.lineTo(-17, -62); ctx.lineTo(-15, -48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, -86); ctx.lineTo(18, -64); ctx.lineTo(17, -52); ctx.stroke();
  ctx.fillStyle = '#b08a4f'; ctx.fillRect(12, -54, 10, 11);
  ctx.restore();
}

export function drawMiso(ctx, x, y, t, fed) {
  ctx.save();
  ctx.translate(x, y);
  const tailUp = fed ? -16 : -6;
  const tailSway = Math.sin(t * 2.2) * 3;
  // tail
  ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -12); ctx.quadraticCurveTo(-26, -16, -24 + tailSway, tailUp - 12); ctx.stroke();
  // body, breathing slow
  const breathe = Math.sin(t * 1.8) * 0.6;
  ctx.fillStyle = '#454b63';
  ctx.beginPath(); ctx.ellipse(0, -14, 20, 13 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  // white chest patch
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath(); ctx.ellipse(12, -12, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
  // head + ears; one ear twitches at harbour noises
  const twitch = (t % 5.3) < 0.18 ? 2.2 : 0;
  ctx.fillStyle = '#454b63';
  ctx.beginPath(); ctx.arc(14, -26, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(7, -32); ctx.lineTo(8 - twitch, -40); ctx.lineTo(12, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -34); ctx.lineTo(20, -40); ctx.lineTo(21, -32); ctx.closePath(); ctx.fill();
  // eyes: slow-blink approval when fed
  ctx.fillStyle = '#ffd98a';
  const eyeH = fed ? 1.6 * (0.35 + 0.65 * blinkScale(t, 0.9)) : 1.6;
  ctx.beginPath(); ctx.ellipse(12, -26, 1.6, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -26, 1.6, eyeH, 0, 0, Math.PI * 2); ctx.fill();
  // paws
  ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(8, 0); ctx.moveTo(16, -4); ctx.lineTo(16, 0); ctx.stroke();
  ctx.restore();
}

// The mast gull: a small white passenger with strong opinions.
export function drawGull(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const preen = Math.sin(t * 0.9) > 0.75 ? 3 : 0;
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath(); ctx.ellipse(0, -6, 13, 7, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9ced8';
  ctx.beginPath(); ctx.ellipse(-2, -8, 9, 4.5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath(); ctx.arc(11, -12 + preen, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.moveTo(15, -12 + preen); ctx.lineTo(21, -10 + preen); ctx.lineTo(15, -9 + preen); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20263e';
  ctx.beginPath(); ctx.arc(12, -13 + preen, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, 4); ctx.moveTo(6, 0); ctx.lineTo(6, 4); ctx.stroke();
  ctx.restore();
}
