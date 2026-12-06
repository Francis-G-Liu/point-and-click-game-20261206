// effects.js — the air between the player and the painting: layered fog,
// light pools, sparks and embers, the bell's visible ring-waves, the
// click marker that answers a tap at once, Wren's instant reaction bubble,
// and the three toll pips that pace the bell signal.

export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 400;

/**
 * One drifting fog band. `part` (0..1) is how far the bell tolls have
 * pushed the fog back: bands thin and slide toward the edges.
 */
export function drawFogBand(ctx, timeSeconds, bandIndex, strength, part) {
  const y = 138 + bandIndex * 44;
  const drift = Math.sin(timeSeconds * 0.22 + bandIndex * 1.7) * 26;
  const alpha = 0.14 * strength * (1 - part * 0.75);
  if (alpha <= 0.004) return;
  const gradient = ctx.createLinearGradient(0, y - 18, 0, y + 18);
  gradient.addColorStop(0, "rgba(190, 205, 235, 0)");
  gradient.addColorStop(0.5, `rgba(190, 205, 235, ${alpha.toFixed(3)})`);
  gradient.addColorStop(1, "rgba(190, 205, 235, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(-40 + drift, y - 18, SCENE_WIDTH + 80, 36);
}

/** Back fog over the water, mid fog at the deck edge, front wisps at the feet. */
export function drawFogLayers(ctx, timeSeconds, part) {
  for (let band = 0; band < 3; band++) drawFogBand(ctx, timeSeconds, band, 0.55, part);
  for (let band = 3; band < 5; band++) drawFogBand(ctx, timeSeconds * 0.7 + 4, band, 0.4, part);
}

/** A pool of warm light spilled on planks or water, flickering gently. */
export function drawLightPool(ctx, x, y, radius, timeSeconds, warm) {
  const flicker = 0.9 + 0.1 * Math.sin(timeSeconds * 7.3) * Math.sin(timeSeconds * 3.1);
  const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * flicker);
  glow.addColorStop(0, warm ? "rgba(255, 160, 70, 0.34)" : "rgba(200, 220, 255, 0.22)");
  glow.addColorStop(1, warm ? "rgba(255, 160, 70, 0)" : "rgba(200, 220, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * flicker, 0, Math.PI * 2);
  ctx.fill();
}

/** A shimmering column of reflected light on the river under a lamp. */
export function drawLampReflection(ctx, x, topY, timeSeconds, strength) {
  for (let row = 0; row < 7; row++) {
    const y = topY + row * 8;
    const wobble = Math.sin(timeSeconds * 1.9 + row * 1.7) * 6;
    const width = 12 + row * 3.4;
    ctx.fillStyle = `rgba(255, 196, 96, ${(strength * (0.30 - row * 0.036)).toFixed(3)})`;
    ctx.fillRect(x - width / 2 + wobble, y, width, 3);
  }
}

/** Short-lived particles: flint sparks, brazier embers, lamp motes. */
export class ParticleField {
  constructor() {
    this.particles = [];
  }

  burst(x, y, kind) {
    const count = kind === "spark" ? 14 : kind === "ember" ? 8 : 10;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = kind === "spark" ? 40 + Math.random() * 90 : 8 + Math.random() * 22;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === "ember" ? 26 : 8),
        life: 0,
        span: kind === "spark" ? 0.45 + Math.random() * 0.3 : 1.1 + Math.random() * 0.9,
        kind,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "spark") p.vy += 190 * dt;
      if (p.kind === "ember") p.x += Math.sin(p.life * 5 + p.y * 0.05) * 12 * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.span);
  }

  draw(ctx) {
    for (const p of this.particles) {
      const fade = 1 - p.life / p.span;
      ctx.fillStyle = p.kind === "spark"
        ? `rgba(255, 220, 130, ${(0.9 * fade).toFixed(3)})`
        : p.kind === "ember"
          ? `rgba(255, 140, 60, ${(0.75 * fade).toFixed(3)})`
          : `rgba(255, 210, 130, ${(0.6 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.kind === "spark" ? 1.6 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Expanding rings from the bell each time it tolls — sound you can see. */
export class RingWaves {
  constructor() {
    this.waves = [];
  }

  emit(x, y) {
    this.waves.push({ x, y, life: 0, span: 1.5 });
  }

  update(dt) {
    for (const wave of this.waves) wave.life += dt;
    this.waves = this.waves.filter((wave) => wave.life < wave.span);
  }

  draw(ctx) {
    for (const wave of this.waves) {
      const t = wave.life / wave.span;
      for (let ring = 0; ring < 3; ring++) {
        const radius = 18 + (t * 260 + ring * 34) % 300;
        const alpha = Math.max(0, 0.4 * (1 - radius / 300));
        ctx.strokeStyle = `rgba(255, 217, 122, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(wave.x, wave.y, radius, radius * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}

/** The ring that blooms where the player clicked: instant "heard you". */
export function drawClickMarker(ctx, marker, nowMs) {
  if (!marker) return;
  const t = (nowMs - marker.at) / 480;
  if (t >= 1) return;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 217, 122, ${(0.85 * (1 - t)).toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(marker.x, marker.y, 6 + t * 20, (6 + t * 20) * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Wren's instant one-breath reaction, floating over her hood while she turns. */
export function drawReactionBubble(ctx, wren, nowMs) {
  if (!wren.reaction || nowMs > wren.reaction.until) return;
  const text = wren.reaction.text;
  ctx.save();
  ctx.font = "italic 13px Georgia, serif";
  const width = ctx.measureText(text).width + 18;
  const x = Math.max(8, Math.min(SCENE_WIDTH - width - 8, wren.x - width / 2));
  const y = wren.y - 142;
  ctx.fillStyle = "rgba(10, 14, 30, 0.92)";
  ctx.strokeStyle = "#37b8a6";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(wren.x - 5, y + 24);
  ctx.lineTo(wren.x + 2, y + 33);
  ctx.lineTo(wren.x + 7, y + 24);
  ctx.fill();
  ctx.fillStyle = "#eef2ff";
  ctx.textAlign = "center";
  ctx.fillText(text, x + width / 2, y + 16);
  ctx.restore();
}

/** Three toll pips above the bell frame: how much of the signal has sounded. */
export function drawTollPips(ctx, x, y, rings) {
  for (let i = 0; i < 3; i++) {
    const px = x + (i - 1) * 22;
    ctx.beginPath();
    ctx.arc(px, y, 6.5, 0, Math.PI * 2);
    if (i < rings) {
      ctx.fillStyle = "#ffd97a";
      ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(238, 242, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}

/** A soft vignette to seat the painting in the frame. */
export function drawVignette(ctx) {
  const vignette = ctx.createRadialGradient(480, 200, 320, 480, 200, 640);
  vignette.addColorStop(0, "rgba(3, 5, 14, 0)");
  vignette.addColorStop(1, "rgba(3, 5, 14, 0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
}
