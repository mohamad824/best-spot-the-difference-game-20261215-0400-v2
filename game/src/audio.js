// audio.js — tiny WebAudio synth for PRISM PAIRS: pops, chimes, buzzes
// and a win arpeggio. No audio files; everything is oscillators.

export class PrismAudio {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type = 'sine', vol = 0.16, delay = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  found(combo) { // rising pop, pitch climbs with the streak
    const base = 620 * Math.pow(1.059, Math.min(combo, 10));
    this.tone(base, 0.16, 'sine', 0.2, 0, base * 1.6);
    this.tone(base * 2, 0.22, 'triangle', 0.12, 0.05);
  }
  wrong() { this.tone(170, 0.22, 'sawtooth', 0.1, 0, 110); }
  hint() { this.tone(880, 0.14, 'triangle', 0.14); this.tone(1318, 0.2, 'triangle', 0.12, 0.1); }
  tick() { this.tone(1050, 0.06, 'square', 0.05); }
  click() { this.tone(520, 0.07, 'triangle', 0.1); }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, 0.34, 'triangle', 0.16, i * 0.11));
  }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.14, i * 0.16)); }
}
