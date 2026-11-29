// Retro Nokia piezoelectric 8-bit sound synthesizer using Web Audio API

export class RetroAudio {
  constructor() {
    this.enabled = localStorage.getItem('am_snake_sound') !== 'off';
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('am_snake_sound', this.enabled ? 'on' : 'off');
    if (this.enabled) this.playClick();
    return this.enabled;
  }

  tone(freq, duration = 0.06, type = 'square', volume = 0.06, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Ignore audio errors in restricted environments
    }
  }

  playClick() {
    this.tone(880, 0.03, 'square', 0.035);
  }

  playEat() {
    this.tone(660, 0.045, 'square', 0.055, 0);
    this.tone(990, 0.06, 'square', 0.055, 0.045);
  }

  playBonus() {
    const notes = [784, 988, 1175, 1568];
    notes.forEach((f, i) => this.tone(f, 0.06, 'square', 0.06, i * 0.05));
  }

  playStageClear() {
    const melody = [523, 659, 784, 1047, 784, 1047];
    const times = [0, 0.08, 0.16, 0.24, 0.36, 0.44];
    const durs = [0.07, 0.07, 0.07, 0.11, 0.07, 0.18];
    melody.forEach((f, i) => this.tone(f, durs[i], 'square', 0.06, times[i]));
  }

  playGameOver() {
    const notes = [440, 392, 349, 262];
    notes.forEach((f, i) => this.tone(f, 0.11, 'sawtooth', 0.05, i * 0.1));
  }
}
