// audio.js — every sound synthesized with WebAudio: rain on the roof, the fog
// bell, the Moth's horn, Miso's opinion, and small wooden clicks of work.

let ctx = null;
let master = null;
let rainGain = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ctx.destination);
  startRain();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.8;
}
export function isMuted() { return muted; }
export function wakeAudio() { ensure(); }

function startRain() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.03 * white) / 1.03;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 1400;
  rainGain = ctx.createGain(); rainGain.gain.value = 0.10;
  src.connect(filter); filter.connect(rainGain); rainGain.connect(master);
  src.start();
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, freq, gain, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.10); },
  step() { noiseBurst(0.05, 300, 0.05); },
  pickup() { tone(520, 0.12, 'triangle', 0.14); tone(780, 0.16, 'triangle', 0.10, null, 0.06); },
  unlock() { tone(240, 0.08, 'square', 0.06); tone(180, 0.14, 'square', 0.05, null, 0.07); },
  creak() { tone(140, 0.35, 'sawtooth', 0.05, 90); },
  dial() { tone(900, 0.05, 'square', 0.05); },
  chime() { tone(1046, 0.5, 'sine', 0.12); tone(1568, 0.7, 'sine', 0.07, null, 0.05); },
  star() { tone(1318, 0.3, 'sine', 0.12); tone(1760, 0.45, 'sine', 0.10, null, 0.08); },
  splash() { noiseBurst(0.4, 700, 0.16); noiseBurst(0.7, 420, 0.10, 0.1); },
  water() { noiseBurst(1.4, 500, 0.14); },
  match() { noiseBurst(0.18, 2600, 0.14); tone(320, 0.3, 'sine', 0.03, 200, 0.05); },
  meow() { tone(620, 0.32, 'sawtooth', 0.05, 840); tone(840, 0.2, 'sawtooth', 0.04, 520, 0.3); },
  bell() {
    tone(196, 2.6, 'sine', 0.30); tone(294, 2.0, 'sine', 0.16);
    tone(392, 1.4, 'sine', 0.10); tone(587, 0.8, 'sine', 0.05);
  },
  horn() { tone(110, 1.6, 'sawtooth', 0.16); tone(165, 1.6, 'sawtooth', 0.10); },
  crow() { tone(700, 0.12, 'sawtooth', 0.06, 500); tone(680, 0.12, 'sawtooth', 0.06, 480, 0.16); },
  thunder() { noiseBurst(1.8, 120, 0.20); },
  refuse() { tone(220, 0.12, 'triangle', 0.08); tone(196, 0.16, 'triangle', 0.08, null, 0.09); },
};
