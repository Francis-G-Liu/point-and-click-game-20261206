// audio.js — every sound is synthesized with WebAudio: rain, clicks, the
// gear clank, Pico's meow and the great bell. No audio files, no network.

let ctx = null;
let muted = false;
let rainNodes = null;

export function setMuted(value) {
  muted = value;
  if (rainNodes) rainNodes.gain.gain.value = muted ? 0 : 0.05;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function startRain() {
  const ac = ensureContext();
  if (!ac || rainNodes) return;
  const length = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
  rainNodes = { source, gain };
}

function tone(freq, dur, type = "sine", vol = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playClick() {
  tone(620, 0.07, "triangle", 0.08);
}

export function playPickup() {
  tone(440, 0.09, "triangle", 0.1);
  tone(660, 0.12, "triangle", 0.09, null, 0.06);
}

export function playUnlock() {
  tone(300, 0.08, "square", 0.05);
  tone(520, 0.14, "triangle", 0.1, null, 0.07);
}

export function playClank() {
  tone(190, 0.18, "square", 0.07, 120);
  tone(880, 0.1, "triangle", 0.05, 700, 0.02);
}

export function playGearTurn() {
  for (let i = 0; i < 5; i++) tone(150 + i * 30, 0.08, "square", 0.045, null, i * 0.09);
}

export function playMeow() {
  tone(520, 0.32, "sawtooth", 0.045, 760);
  tone(760, 0.2, "sawtooth", 0.03, 480, 0.18);
}

export function playBell() {
  // A struck bell: inharmonic partials with a long decay.
  const partials = [[98, 0.22], [196, 0.16], [294, 0.1], [392, 0.07], [523, 0.04]];
  for (const [freq, vol] of partials) tone(freq, 2.6, "sine", vol);
}

export function playThunder() {
  const ac = ensureContext();
  if (!ac || muted) return;
  const length = ac.sampleRate * 1.2;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.06 * white) / 1.06;
    data[i] = last * 2.4 * (1 - i / length);
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 240;
  const gain = ac.createGain();
  gain.gain.value = 0.16;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
}

export function playPigeons() {
  for (let i = 0; i < 4; i++) tone(900 + i * 120, 0.06, "triangle", 0.04, 600, i * 0.05);
}

export function playShipHorn() {
  tone(110, 1.4, "sawtooth", 0.06);
  tone(165, 1.4, "sawtooth", 0.04, null, 0.02);
}
