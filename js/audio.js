// js/audio.js — Pixel Climb Mobile v2.0 (Prosedürel Ses, Uyarı Bip, Zafer Fanfarı)
class SoundSystem {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicMode = 'menu';
    this.currentBiomeId = 'forest';
    this.musicFade = 1;
    this.musicFadeDir = 0;
    this.feverActive = false;
    this.settings = Storage.settings();
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try { this.ctx = new AudioCtx(); } catch (e) { this.ctx = null; }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setSettings(s) {
    this.settings = Object.assign(this.settings, s);
    if (this.settings.muted || (this.settings.musicVol || 0) <= 0.01 || this.musicMode !== 'game') {
      this.stopMusic();
    } else if (!this.musicTimer) {
      this.startMusic('game');
    }
  }

  toggleMute() {
    const next = !this.settings.muted;
    this.setSettings({ muted: next });
    Storage.saveSettings({ muted: next });
    return next;
  }

  setBiomeAndFever(biomeId, feverActive) {
    const nextBiome = biomeId || 'forest';
    if (nextBiome !== this.currentBiomeId) {
      this.currentBiomeId = nextBiome;
      this.musicFade = 0.22; // Yumuşak bölüm geçişi için sesi kıs ve yavaşça geri aç
    }
    this.feverActive = Boolean(feverActive);
  }

  playTone(freq, type = 'square', duration = 0.1, vol = 0.12, slideTo = null) {
    if (this.settings.muted || (this.settings.sfxVol || 0) <= 0.01) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      const finalVol = Math.min(0.35, vol * (this.settings.sfxVol ?? 0.8));
      gain.gain.setValueAtTime(finalVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  jump(combo = 0) {
    const p = Math.min(1.75, 1 + Math.max(0, combo) * 0.04);
    this.playTone(230 * p, 'square', 0.11, 0.10, 460 * p);
  }

  doubleJump(combo = 0) {
    const p = Math.min(1.85, 1 + Math.max(0, combo) * 0.04);
    this.playTone(340 * p, 'triangle', 0.14, 0.12, 680 * p);
  }

  coin(combo = 0) {
    const p = Math.min(1.9, 1 + Math.max(0, combo) * 0.045);
    this.playTone(587.33 * p, 'sine', 0.07, 0.11, 880 * p);
  }

  gem() {
    this.playTone(784, 'triangle', 0.08, 0.13, 1174);
    setTimeout(() => this.playTone(1046.5, 'sine', 0.14, 0.13, 1567.98), 55);
  }

  crateBreak() {
    this.playTone(180, 'square', 0.11, 0.14, 75);
    setTimeout(() => this.playTone(440, 'triangle', 0.09, 0.11, 660), 40);
  }

  hit() { this.playTone(150, 'sawtooth', 0.24, 0.16, 55); }

  stomp(combo = 0) {
    const p = Math.min(1.7, 1 + Math.max(0, combo) * 0.04);
    this.playTone(280 * p, 'square', 0.12, 0.14, 540 * p);
  }

  parry() {
    this.playTone(620, 'triangle', 0.09, 0.15, 1240);
    setTimeout(() => this.playTone(930, 'sine', 0.12, 0.14, 1560), 50);
  }

  warning() {
    this.playTone(880, 'sine', 0.07, 0.09, 660);
  }

  powerup() {
    [330, 440, 554, 659].forEach((n, i) => setTimeout(() => this.playTone(n, 'triangle', 0.09, 0.11), i * 45));
  }

  feverStart() {
    [440, 554.37, 659.25, 880].forEach((n, i) => setTimeout(() => this.playTone(n, 'square', 0.12, 0.13), i * 48));
  }

  bossVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => setTimeout(() => this.playTone(n, 'triangle', 0.18, 0.14), i * 75));
  }

  recordBreak() {
    [587.33, 739.99, 880, 1174.66].forEach((n, i) => setTimeout(() => this.playTone(n, 'sine', 0.16, 0.13), i * 70));
  }

  missionDone() {
    [523.25, 783.99, 1046.5].forEach((n, i) => setTimeout(() => this.playTone(n, 'triangle', 0.11, 0.11), i * 55));
  }

  victory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => setTimeout(() => this.playTone(n, 'triangle', 0.22, 0.15), i * 95));
  }

  portal() { this.playTone(300, 'sine', 0.2, 0.13, 920); }
  spring() { this.playTone(220, 'sine', 0.22, 0.14, 760); }
  button() { this.playTone(480, 'square', 0.05, 0.07, 620); }
  shieldBreak() { this.playTone(420, 'sawtooth', 0.18, 0.14, 110); }
  magnet() { this.playTone(392, 'sine', 0.14, 0.10, 523.25); }

  startMusic(mode = 'menu') {
    this.musicMode = mode;
    this.stopMusic();
    if (mode !== 'game' || this.settings.muted || (this.settings.musicVol || 0) <= 0.01) return;

    const biomePatterns = {
      forest: { wave: 'triangle', volScale: 1.0, notes: [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 349.23], bass: 130.81 },
      mountains: { wave: 'triangle', volScale: 0.90, notes: [220.00, 261.63, 329.63, 440.00, 392.00, 329.63, 246.94, 293.66], bass: 110.00 },
      snow: { wave: 'sine', volScale: 0.95, notes: [523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, 587.33, 698.46], bass: 196.00 },
      ruins: { wave: 'triangle', volScale: 0.86, notes: [196.00, 233.08, 293.66, 392.00, 370.00, 293.66, 233.08, 185.00], bass: 98.00 },
      space: { wave: 'sine', volScale: 0.95, notes: [146.83, 220.00, 293.66, 440.00, 329.63, 293.66, 220.00, 174.61], bass: 73.42 }
    };

    const playNote = (freq, wave, dur, vol) => {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.0008, vol), now + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    };

    const tick = () => {
      if (this.settings.muted || (this.settings.musicVol || 0) <= 0.01) return;
      this.init();
      if (this.ctx && this.ctx.state === 'running') {
        const cfg = biomePatterns[this.currentBiomeId] || biomePatterns.forest;
        const note = cfg.notes[this.musicStep % cfg.notes.length];
        const freq = this.feverActive ? note * 1.25 : note;
        // Bölüm değişiminde sesi yumuşakça geri aç (~6-7 notada tam seviyeye ulaşır)
        if (this.musicFade < 1) {
          this.musicFade = Math.min(1, this.musicFade + 0.13);
        }
        const baseVol = 0.028 * (this.settings.musicVol ?? 0.6) * (cfg.volScale || 1) * this.musicFade;
        try {
          playNote(freq, cfg.wave, 0.22, baseVol);
          if (this.musicStep % 2 === 0 && this.musicMode === 'game') {
            playNote(this.feverActive ? cfg.bass * 1.25 : cfg.bass, 'triangle', 0.29, baseVol * 0.68);
          }
        } catch (e) {}
        this.musicStep++;
      }
      const interval = this.feverActive ? 170 : (this.musicMode === 'menu' ? 310 : 235);
      this.musicTimer = setTimeout(tick, interval);
    };

    this.musicTimer = setTimeout(tick, 200);
  }

  pauseMusic() { this.stopMusic(); }
  resumeMusic() { if (this.musicMode === 'game' && !this.musicTimer) this.startMusic('game'); }
  stopMusic() {
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

const Sfx = new SoundSystem();
