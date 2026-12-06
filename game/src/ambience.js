// Ambience: sky, moon-glitter water, three fog layers that recede with
// the bell, twinkling far-shore windows, drizzle, the beacon's turning
// beam, and the small particle systems (embers, sparks, ripples, toll
// rings, reaction bubbles) that make the night feel alive.

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawSky(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 340);
  grad.addColorStop(0, '#0d1330');
  grad.addColorStop(0.6, '#1a2447');
  grad.addColorStop(1, '#2a3358');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 340);
  // stars (fixed seed so every frame agrees)
  const rand = seededRand(1234);
  ctx.fillStyle = 'rgba(232,228,216,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = rand() * 960, sy = rand() * 200, r = rand() * 1.4 + 0.4;
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + rand()) + i);
    ctx.globalAlpha = 0.35 + 0.55 * tw;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon + beam
  const mx = 820, my = 74;
  const beam = ctx.createLinearGradient(mx, my, 520, 340);
  beam.addColorStop(0, 'rgba(200,216,255,0.16)');
  beam.addColorStop(1, 'rgba(200,216,255,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(mx - 8, my + 6); ctx.lineTo(mx + 14, my + 10); ctx.lineTo(640, 340); ctx.lineTo(430, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef1f8';
  ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d5dbe8';
  ctx.beginPath(); ctx.arc(mx - 8, my - 4, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 9, my + 9, 4, 0, Math.PI * 2); ctx.fill();
  const halo = ctx.createRadialGradient(mx, my, 20, mx, my, 90);
  halo.addColorStop(0, 'rgba(220,230,255,0.28)');
  halo.addColorStop(1, 'rgba(220,230,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(mx, my, 90, 0, Math.PI * 2); ctx.fill();
}

export function drawFarShore(ctx, t, clarity, scale = 1) {
  // distant hills + a row of windows that twinkle through the fog
  ctx.fillStyle = '#141c36';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(180, 262, 360, 292);
  ctx.quadraticCurveTo(560, 322, 740, 288);
  ctx.quadraticCurveTo(860, 268, 960, 292);
  ctx.lineTo(960, 340); ctx.lineTo(0, 340); ctx.closePath(); ctx.fill();
  const rand = seededRand(777);
  for (let i = 0; i < 26; i++) {
    const wx = 30 + rand() * 900;
    const wy = 292 + rand() * 26;
    const flicker = 0.55 + 0.45 * Math.sin(t * (0.7 + rand() * 1.6) + i * 2.3);
    ctx.globalAlpha = clarity * flicker;
    ctx.fillStyle = '#ffc46b';
    ctx.fillRect(wx, wy, 5 * scale, 7 * scale);
  }
  ctx.globalAlpha = 1;
}

export function drawWater(ctx, t, y0, glitterX = 820, reflections = []) {
  const grad = ctx.createLinearGradient(0, y0, 0, 540);
  grad.addColorStop(0, '#1c2a4d');
  grad.addColorStop(1, '#101830');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y0, 960, 540 - y0);
  // moon-glitter path: short dashes that shimmer and drift
  const rand = seededRand(4242);
  ctx.strokeStyle = 'rgba(200,216,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const row = i / 46;
    const wy = y0 + 8 + row * (540 - y0 - 16);
    const spread = 26 + row * 120;
    const wx = glitterX + (rand() - 0.5) * spread * 2 + Math.sin(t * 1.4 + i * 1.7) * 6;
    const len = 8 + rand() * 20;
    ctx.globalAlpha = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.9));
    ctx.beginPath(); ctx.moveTo(wx - len / 2, wy); ctx.lineTo(wx + len / 2, wy); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // warm reflections under lit lamps
  for (const r of reflections) {
    const rg = ctx.createLinearGradient(0, y0, 0, y0 + 90);
    rg.addColorStop(0, 'rgba(255,196,107,0.35)');
    rg.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(r.x - 8, y0); ctx.lineTo(r.x + 8, y0);
    ctx.lineTo(r.x + 22 + Math.sin(t * 2 + r.x) * 4, y0 + 90);
    ctx.lineTo(r.x - 22 + Math.cos(t * 1.7 + r.x) * 4, y0 + 90);
    ctx.closePath(); ctx.fill();
  }
}

export function drawFog(ctx, t, density) {
  if (density <= 0.02) return;
  const layers = [
    { y: 268, w: 190, h: 30, speed: 6, alpha: 0.16 },
    { y: 308, w: 230, h: 38, speed: -9, alpha: 0.20 },
    { y: 354, w: 260, h: 44, speed: 12, alpha: 0.16 },
  ];
  for (let li = 0; li < layers.length; li++) {
    const layer = layers[li];
    for (let i = 0; i < 6; i++) {
      const span = 1250;
      const fx = ((i * 211 + t * layer.speed) % span + span) % span - 140;
      const fy = layer.y + Math.sin(t * 0.4 + i * 1.3 + li) * 5;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(1, layer.h / layer.w);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, layer.w);
      g.addColorStop(0, `rgba(190,200,224,${(layer.alpha * density).toFixed(3)})`);
      g.addColorStop(1, 'rgba(190,200,224,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, layer.w, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

export function drawDrizzle(ctx, t) {
  ctx.strokeStyle = 'rgba(190,205,235,0.4)';
  ctx.lineWidth = 1.2;
  const rand = seededRand(99);
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = (rand() * 960 + t * 30) % 960;
    const ry = (rand() * 540 + t * 190 * (0.7 + rand() * 0.6)) % 540;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 9);
  }
  ctx.stroke();
}

export function drawGlow(ctx, x, y, r, color = '255,196,107', alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function drawBeaconBeam(ctx, x, y, t) {
  const angle = Math.sin(t * 0.35) * 0.9;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 520, 0);
  beam.addColorStop(0, 'rgba(255,224,150,0.30)');
  beam.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(520, -52); ctx.lineTo(520, 52); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
  ctx.rotate(Math.PI);
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(520, -52); ctx.lineTo(520, 52); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawTollRings(ctx, x, y, waveT) {
  if (waveT <= 0 || waveT >= 1) return;
  for (let i = 0; i < 3; i++) {
    const p = waveT - i * 0.16;
    if (p <= 0) continue;
    ctx.strokeStyle = `rgba(255,227,174,${(0.85 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(x, y, 20 + p * 260, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawTollPips(ctx, tolls) {
  ctx.save();
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = 'rgba(232,228,216,0.75)';
  ctx.textAlign = 'center';
  ctx.fillText('tolls', 480, 26);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < tolls ? '#ffc46b' : 'rgba(232,228,216,0.25)';
    ctx.beginPath(); ctx.arc(462 + i * 18, 40, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBubble(ctx, x, y, text, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  const bx = Math.max(8, Math.min(960 - w - 8, x - w / 2));
  const by = y - 46;
  ctx.fillStyle = 'rgba(16,20,34,0.92)';
  ctx.strokeStyle = '#4a5578';
  ctx.beginPath(); ctx.roundRect(bx, by, w, 26, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe3ae';
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w / 2, by + 18);
  ctx.restore();
}

export function drawHotspotHints(ctx, hotspots, t, hoveredId) {
  for (const h of hotspots) {
    const [rx, ry, rw, rh] = h.rect;
    const cx = rx + rw / 2, cy = ry + rh / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + cx * 0.02);
    const isHover = h.id === hoveredId;
    ctx.save();
    ctx.strokeStyle = isHover ? 'rgba(255,196,107,0.95)' : `rgba(255,196,107,${(0.20 + 0.18 * pulse).toFixed(3)})`;
    ctx.lineWidth = isHover ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 10);
    ctx.stroke();
    // small verb spark at the corner so hotspots read as usable at a glance
    ctx.fillStyle = isHover ? '#ffc46b' : `rgba(255,196,107,${(0.5 + 0.4 * pulse).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(rx + rw - 4, ry + 4, isHover ? 5 : 3.6, 0, Math.PI * 2); ctx.fill();
    if (isHover) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = `${h.verb} · ${h.name}`;
      const w = ctx.measureText(label).width + 18;
      const lx = Math.max(6, Math.min(960 - w - 6, cx - w / 2));
      const ly = Math.max(6, ry - 34);
      ctx.fillStyle = 'rgba(16,20,34,0.94)';
      ctx.strokeStyle = '#ffc46b';
      ctx.beginPath(); ctx.roundRect(lx, ly, w, 26, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe3ae';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + w / 2, ly + 18);
    }
    ctx.restore();
  }
}

export function updateParticles(state, dt) {
  const fx = state.fx;
  if (fx.tollWaveT > 0) { fx.tollWaveT += dt * 0.8; if (fx.tollWaveT >= 1.4) fx.tollWaveT = 0; }
  if (fx.flareT > 0) fx.flareT = Math.max(0, fx.flareT - dt * 1.4);
  if (fx.crossingT > 0) fx.crossingT = Math.max(0, fx.crossingT - dt * 0.35);
  fx.ripples = fx.ripples.filter((r) => (r.age += dt) < 0.7);
  fx.sparks = fx.sparks.filter((s) => {
    s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt;
    return s.age < 0.8;
  });
  if (fx.bubble) { fx.bubble.age += dt; if (fx.bubble.age > 2.4) fx.bubble = null; }
}

export function drawParticles(ctx, state, t) {
  const fx = state.fx;
  for (const r of fx.ripples) {
    const p = r.age / 0.7;
    ctx.strokeStyle = `rgba(255,227,174,${(0.7 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(r.x, r.y, 4 + p * 22, 0, Math.PI * 2); ctx.stroke();
  }
  for (const s of fx.sparks) {
    ctx.fillStyle = `rgba(255,214,138,${(1 - s.age / 0.8).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // brazier embers
  if (state.act === 1 && state.flags.fireLit) {
    const rand = seededRand(31);
    ctx.fillStyle = 'rgba(255,170,90,0.8)';
    for (let i = 0; i < 14; i++) {
      const ex = 132 + (rand() - 0.5) * 40 + Math.sin(t * 2 + i * 2.1) * 5;
      const ey = 352 - ((t * 26 + i * 13) % 64);
      ctx.globalAlpha = 0.25 + 0.6 * (1 - (352 - ey) / 64);
      ctx.beginPath(); ctx.arc(ex, ey, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (fx.bubble) {
    const alpha = fx.bubble.age < 1.9 ? 1 : Math.max(0, 1 - (fx.bubble.age - 1.9) / 0.5);
    drawBubble(ctx, fx.bubble.x, fx.bubble.y, fx.bubble.text, alpha);
  }
}

export function spawnSparks(state, x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    state.fx.sparks.push({
      x, y, vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 110, age: 0,
    });
  }
}
