// Sound: small WebAudio syntheses — bell, horn, fire crackle, cat purr,
// lamp flare, rope creak, beacon hum, a bottle's chime, a gull's opinion,
// and the farewell chord. No audio files, no network.

let ctx = null;
let master = null;
let enabled = true;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.5 : 0;
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!enabled || !ensureContext()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.15) {
  if (!enabled || !ensureContext()) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export function playSfx(name) {
  if (!enabled) return;
  if (name === 'bell') { tone(392, 1.6, 'sine', 0.28); tone(587, 1.1, 'sine', 0.14); tone(784, 0.7, 'triangle', 0.08); }
  else if (name === 'horn') { tone(147, 1.4, 'sawtooth', 0.10, 138); tone(220, 1.4, 'sawtooth', 0.05, 207); }
  else if (name === 'spark') { noiseBurst(0.12, 6000, 0.18); }
  else if (name === 'flare') { noiseBurst(0.5, 1200, 0.22); tone(180, 0.5, 'sine', 0.06, 90); }
  else if (name === 'crackle') { noiseBurst(0.25, 2500, 0.12); setTimeout(() => noiseBurst(0.18, 3000, 0.09), 140); }
  else if (name === 'purr') { tone(55, 0.9, 'sine', 0.16); tone(57, 0.9, 'sine', 0.10); }
  else if (name === 'creak') { tone(90, 0.5, 'sawtooth', 0.05, 65); }
  else if (name === 'splash') { noiseBurst(0.4, 900, 0.16); }
  else if (name === 'click') { tone(660, 0.06, 'triangle', 0.08); }
  else if (name === 'beacon') { tone(523, 1.2, 'sine', 0.12); tone(659, 1.2, 'sine', 0.09); tone(784, 1.6, 'sine', 0.10); }
  else if (name === 'step') { noiseBurst(0.05, 500, 0.04); }
  else if (name === 'chime') { tone(1175, 0.9, 'sine', 0.10); tone(1568, 1.2, 'sine', 0.07, null, 0.09); tone(2093, 1.4, 'triangle', 0.04, null, 0.18); }
  else if (name === 'gull') { tone(880, 0.22, 'sawtooth', 0.05, 660); tone(920, 0.18, 'sawtooth', 0.04, 700, 0.16); }
  else if (name === 'farewell') { tone(392, 2.2, 'sine', 0.10); tone(494, 2.2, 'sine', 0.08, null, 0.15); tone(587, 2.6, 'sine', 0.08, null, 0.3); tone(784, 3.0, 'triangle', 0.06, null, 0.45); }
}
