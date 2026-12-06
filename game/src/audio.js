// audio.js — every sound in The Last Ferry Bell is synthesised here with
// WebAudio. No audio files are loaded: the bronze bell and its fog echo,
// the answering horn, the brazier crackle, Miso's purr, the lamp's whoosh
// and soft UI ticks are all small oscillator / noise recipes.

export class FerryAudio {
  constructor() {
    this.context = null;
    this.enabled = true;
    this.crackleTimer = null;
  }

  /** Create the AudioContext on the first user gesture (browser autoplay rule). */
  ensureContext() {
    if (this.context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
    return this.context;
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on) this.stopCrackle();
  }

  /** One struck partial: a sine that decays exponentially. */
  strikePartial(frequency, gainValue, decaySeconds, when = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decaySeconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + decaySeconds + 0.05);
  }

  /** The ferry bell: a low bronze toll with inharmonic partials and a fog echo. */
  tollBell() {
    this.strikePartial(392, 0.20, 2.6);
    this.strikePartial(587, 0.10, 1.9);
    this.strikePartial(784, 0.07, 1.4);
    this.strikePartial(1175, 0.035, 0.8);
    // the river throws a faint echo back half a second later
    this.strikePartial(392, 0.045, 1.8, 0.55);
    this.strikePartial(784, 0.02, 1.0, 0.55);
  }

  /** The answering boat horn, far off in the fog. */
  soundHorn() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(174, start);
    osc.frequency.linearRampToValueAtTime(165, start + 1.6);
    filter.type = "lowpass";
    filter.frequency.value = 620;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.25);
    gain.gain.setValueAtTime(0.12, start + 1.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.9);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 2.0);
  }

  /** A soft wooden click for UI feedback. */
  clickBlip() {
    this.strikePartial(660, 0.05, 0.12);
  }

  /** A warm two-note chime when the story moves forward. */
  progressChime() {
    this.strikePartial(523, 0.07, 0.7);
    this.strikePartial(784, 0.07, 1.0, 0.12);
  }

  /** Miso's purr: a low rumble amplitude-modulated at a cat's pace. */
  purrCat() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 52;
    lfo.frequency.value = 23;
    lfoGain.gain.value = 0.035;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.075, start + 0.15);
    gain.gain.setValueAtTime(0.075, start + 1.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    lfo.start(start);
    osc.stop(start + 1.7);
    lfo.stop(start + 1.7);
  }

  /** The bow lamp catching: a breath of noise swelling into a steady hiss. */
  lampWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.9);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(400, start);
    filter.frequency.exponentialRampToValueAtTime(1800, start + 0.35);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  }

  /** Rope and timber complaining as the mooring comes free. */
  ropeCreak() {
    this.strikePartial(98, 0.06, 0.5);
    this.strikePartial(147, 0.04, 0.4, 0.08);
    this.strikePartial(110, 0.05, 0.6, 0.22);
  }

  /** Short burst of filtered noise, one pop of the brazier fire. */
  cracklePop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const length = Math.floor(ctx.sampleRate * 0.05);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900 + Math.random() * 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }

  startCrackle() {
    if (this.crackleTimer !== null || !this.enabled) return;
    const loop = () => {
      this.cracklePop();
      this.crackleTimer = window.setTimeout(loop, 140 + Math.random() * 420);
    };
    loop();
  }

  stopCrackle() {
    if (this.crackleTimer !== null) window.clearTimeout(this.crackleTimer);
    this.crackleTimer = null;
  }
}
