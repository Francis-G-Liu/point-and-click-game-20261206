// audio.js — every sound in The Last Ferry Bell is synthesised here with WebAudio.
// No audio files are loaded: the bell, the boat horn, UI blips and the brazier
// crackle are all small oscillator / noise recipes.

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

  /** The ferry bell: a low bronze toll with inharmonic partials. */
  tollBell() {
    this.strikePartial(392, 0.20, 2.6);
    this.strikePartial(587, 0.10, 1.9);
    this.strikePartial(784, 0.07, 1.4);
    this.strikePartial(1175, 0.035, 0.8);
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
