// Procedural Web Audio SFX Engine (zero external asset dependencies)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
    this.trailerMusicTimer = null;
    this.trailerMusicBeat = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.35;
    this.masterGain.connect(this.ctx.destination);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  async unlockFromUserGesture() {
    try {
      this.init();
      if (!this.ctx) return { supported: false, running: false };
      this.setMuted(false);
      if (this.ctx.state !== 'running') await this.ctx.resume();
      return { supported: true, running: this.ctx.state === 'running' };
    } catch (error) {
      console.warn('Could not unlock game audio:', error);
      return { supported: Boolean(this.ctx), running: this.ctx?.state === 'running' };
    }
  }

  playTrailerAudioCheck() {
    if (!this.ctx || this.muted) return false;
    this._tone('sine', 740, 988, 0.24, 0.42);
    setTimeout(() => this._tone('sine', 988, 1318, 0.28, 0.42), 190);
    return true;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  startTrailerMusic() {
    if (!this.ctx || this.muted || this.trailerMusicTimer) return;
    const notes = [55, 65.41, 49, 73.42, 55, 82.41, 61.74, 49];
    this.trailerMusicBeat = 0;
    const playBeat = () => {
      if (!this.ctx || this.muted || this.ctx.state === 'suspended') return;
      const root = notes[this.trailerMusicBeat % notes.length];
      this._tone('sine', root, root * 1.006, 1.55, 0.075);
      this._tone('triangle', root * 2, root * 2.004, 1.28, 0.03);
      if (this.trailerMusicBeat % 2 === 0) this._tone('sine', root / 2, root / 2 * 1.008, 0.92, 0.055);
      this.trailerMusicBeat += 1;
    };
    playBeat();
    this.trailerMusicTimer = setInterval(playBeat, 1450);
  }

  stopTrailerMusic() {
    if (this.trailerMusicTimer) clearInterval(this.trailerMusicTimer);
    this.trailerMusicTimer = null;
  }

  playTrailerCue(kind) {
    if (!this.ctx || this.muted) return;
    if (kind === 'kingdom') {
      this._tone('sine', 220, 330, 0.9, 0.12);
      this._tone('triangle', 330, 440, 1.05, 0.08);
    } else if (kind === 'lab') {
      this._tone('sine', 480, 390, 0.5, 0.1);
      this._noise(0.32, 900, 'bandpass', 0.08);
    } else if (kind === 'pulse' || kind === 'silence') {
      this._tone('sine', 72, 48, 0.58, 0.23);
      setTimeout(() => this._tone('sine', 72, 48, 0.58, 0.2), 230);
    } else if (kind === 'breakout') {
      this.playExplosion(0.75);
      setTimeout(() => this._noise(0.5, 1400, 'highpass', 0.22), 120);
    } else if (kind === 'escape') {
      this._noise(0.9, 360, 'lowpass', 0.2);
      this._tone('sine', 160, 78, 0.8, 0.11);
    } else if (kind === 'city') {
      this.playExplosion(0.55);
      this._tone('square', 540, 710, 0.42, 0.12);
      setTimeout(() => this._tone('square', 710, 540, 0.42, 0.1), 350);
    } else if (kind === 'signal') {
      this._tone('sine', 520, 1180, 0.7, 0.16);
      this._noise(0.42, 2100, 'highpass', 0.13);
    } else if (kind === 'workshop') {
      this._tone('triangle', 130, 520, 0.52, 0.17);
      this._tone('sine', 260, 780, 0.6, 0.1);
    } else if (kind === 'awakening') {
      [392, 494, 587, 784].forEach((freq, index) => {
        setTimeout(() => this._tone('sine', freq, freq * 1.01, 0.75, 0.12), index * 120);
      });
    }
  }

  _noiseBuffer(duration = 0.2) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playShoot(weaponId) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    if (weaponId === 'rifle') {
      this._tone('sawtooth', 240, 70, 0.08, 0.22);
      this._noise(0.06, 1400, 'bandpass', 0.2);
    } else if (weaponId === 'shotgun') {
      this._tone('triangle', 150, 38, 0.18, 0.42);
      this._noise(0.18, 900, 'lowpass', 0.45);
    } else if (weaponId === 'railgun') {
      this._tone('sine', 960, 180, 0.22, 0.32);
      this._tone('sawtooth', 480, 90, 0.16, 0.18);
      this._noise(0.09, 2400, 'highpass', 0.18);
    } else if (weaponId === 'plasma') {
      this._tone('square', 420 + Math.random() * 80, 140, 0.07, 0.16);
      this._tone('sine', 780, 260, 0.06, 0.12);
    }
  }

  playHit(isCrit = false) {
    if (!this.ctx || this.muted) return;
    if (isCrit) {
      this._tone('triangle', 640, 320, 0.08, 0.16);
    } else {
      this._tone('sine', 220, 95, 0.05, 0.1);
    }
  }

  playExplosion(scale = 1) {
    if (!this.ctx || this.muted) return;
    this._tone('sawtooth', 110, 28, 0.36 * scale, 0.45);
    this._noise(0.38 * scale, 520, 'lowpass', 0.55);
  }

  playDash() {
    if (!this.ctx || this.muted) return;
    this._tone('sine', 280, 720, 0.12, 0.2);
    this._noise(0.11, 1800, 'bandpass', 0.16);
  }

  playEMP() {
    if (!this.ctx || this.muted) return;
    this._tone('sawtooth', 620, 65, 0.42, 0.34);
    this._tone('sine', 1240, 140, 0.38, 0.25);
  }

  playTurret() {
    if (!this.ctx || this.muted) return;
    this._tone('triangle', 320, 560, 0.12, 0.24);
    setTimeout(() => this._tone('sine', 560, 880, 0.14, 0.2), 70);
  }

  playOrbital() {
    if (!this.ctx || this.muted) return;
    this._tone('sawtooth', 920, 110, 0.55, 0.35);
    this._noise(0.5, 1100, 'bandpass', 0.38);
  }

  playReload() {
    if (!this.ctx || this.muted) return;
    this._tone('square', 380, 520, 0.05, 0.12);
    setTimeout(() => this._tone('square', 540, 760, 0.06, 0.14), 90);
  }

  playPickup() {
    if (!this.ctx || this.muted) return;
    this._tone('sine', 540, 810, 0.09, 0.18);
    setTimeout(() => this._tone('sine', 810, 1080, 0.12, 0.16), 60);
  }

  playPlayerHurt() {
    if (!this.ctx || this.muted) return;
    this._tone('sawtooth', 160, 52, 0.22, 0.36);
    this._noise(0.14, 420, 'lowpass', 0.28);
  }

  playWaveClear() {
    if (!this.ctx || this.muted) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this._tone('triangle', freq, freq * 1.02, 0.22, 0.2), idx * 75);
    });
  }

  playPortal() {
    if (!this.ctx || this.muted) return;
    this._tone('sine', 220, 880, 0.48, 0.25);
    this._tone('triangle', 330, 1100, 0.44, 0.16);
  }

  playPurchase() {
    if (!this.ctx || this.muted) return;
    this._tone('triangle', 660, 880, 0.08, 0.2);
    setTimeout(() => this._tone('sine', 990, 1320, 0.14, 0.2), 65);
  }

  playForgeFail() {
    if (!this.ctx || this.muted) return;
    this._tone('sawtooth', 240, 65, 0.32, 0.28);
    setTimeout(() => this._tone('square', 140, 45, 0.28, 0.22), 90);
  }

  playSkillGeneric(kind) {
    if (!this.ctx || this.muted) return;
    if (kind === 'blackhole') {
      this._tone('sine', 160, 48, 0.65, 0.32);
      this._noise(0.55, 420, 'lowpass', 0.25);
    } else if (kind === 'cryo_nova') {
      this._tone('triangle', 1200, 320, 0.38, 0.26);
      this._noise(0.32, 2200, 'highpass', 0.2);
    } else if (kind === 'hellfire_ring') {
      this._tone('sawtooth', 210, 55, 0.45, 0.32);
      this._noise(0.42, 650, 'lowpass', 0.36);
    } else if (kind === 'chrono_field') {
      this._tone('sine', 880, 220, 0.5, 0.24);
      setTimeout(() => this._tone('sine', 440, 880, 0.35, 0.18), 110);
    } else {
      this._tone('triangle', 520, 960, 0.25, 0.22);
    }
  }

  _tone(type, startFreq, endFreq, duration, volume) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  _noise(duration, filterFreq, filterType, volume) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration);
  }
}

export const sound = new SoundEngine();
