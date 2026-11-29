// Ember Clash — synthesized sound. One job: WebAudio bleeps, no audio files.
// The context is created on the first user gesture (autoplay policy); screenshots run silent.
export class AudioSys {
  constructor() { this.ctx = null; }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  _tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  _noise(dur, gain, freq) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(this.ctx.destination);
    src.start(t);
  }
  hit() { this._noise(0.09, 0.5, 900); this._tone(140, 0.1, 'sine', 0.5, 60); }
  block() { this._tone(920, 0.07, 'square', 0.18, 620); this._noise(0.05, 0.2, 3200); }
  special() { this._tone(220, 0.28, 'sawtooth', 0.22, 880); }
  ko() { this._noise(0.5, 0.6, 500); this._tone(70, 0.5, 'sine', 0.6, 32); }
  round() { this._tone(523, 0.12, 'sine', 0.3); setTimeout(() => this._tone(784, 0.18, 'sine', 0.3), 120); }
  play(event) {
    this.ensure();
    if (event === 'hit') this.hit();
    else if (event === 'block') this.block();
    else if (event === 'ko') this.ko();
    else if (event === 'round') this.round();
  }
}
