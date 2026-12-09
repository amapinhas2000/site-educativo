/**
 * Motor de Áudio Retrô N64 via Web Audio API (100% sintetizado, zero MP3 externos)
 */

const MUTE_STORAGE_KEY = 'saber64_audio_muted';

class RetroSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this._loadMuteState();
    this.musicInterval = null;
    this.musicStep = 0;
  }

  _loadMuteState() {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopArenaMusic();
    }
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // ignore storage errors
    }
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, {
    type = 'square',
    volume = 0.12,
    delay = 0,
    endFreq = null,
  } = {}) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Clique arcade de botão N64 */
  playClick() {
    this._playTone(540, 0.06, { type: 'triangle', volume: 0.14, endFreq: 820 });
    this._playTone(960, 0.04, { type: 'square', volume: 0.05, delay: 0.02 });
  }

  /** Navegação entre mundos / abas */
  playTab() {
    this._playTone(440, 0.06, { type: 'triangle', volume: 0.12, endFreq: 660 });
    this._playTone(660, 0.08, { type: 'triangle', volume: 0.12, delay: 0.05, endFreq: 880 });
  }

  /** Moeda / Acerto (sobe o pitch conforme combo!) */
  playCorrect(combo = 1) {
    const boost = Math.min(combo - 1, 6) * 45;
    this._playTone(587.33 + boost, 0.09, { type: 'square', volume: 0.09 });
    this._playTone(880 + boost, 0.18, { type: 'triangle', volume: 0.14, delay: 0.07 });
    if (combo >= 3) {
      this._playTone(1174.66 + boost, 0.22, { type: 'sine', volume: 0.12, delay: 0.13 });
    }
  }

  /** Erro / Buzzer retrô */
  playWrong() {
    this._playTone(230, 0.14, { type: 'sawtooth', volume: 0.12, endFreq: 165 });
    this._playTone(160, 0.22, { type: 'sawtooth', volume: 0.13, delay: 0.11, endFreq: 95 });
  }

  /** Estrela aparecendo na tela de vitória */
  playStar(index = 0) {
    const notes = [659.25, 783.99, 1046.5];
    const base = notes[index % notes.length];
    this._playTone(base, 0.16, { type: 'triangle', volume: 0.15 });
    this._playTone(base * 1.5, 0.22, { type: 'sine', volume: 0.11, delay: 0.07 });
  }

  /** Fanfarra de Vitória de Fase (estilo Star Get 64!) */
  playVictory() {
    const melody = [
      { f: 523.25, d: 0.11, t: 0.00 }, // C5
      { f: 659.25, d: 0.11, t: 0.11 }, // E5
      { f: 783.99, d: 0.11, t: 0.22 }, // G5
      { f: 1046.5, d: 0.18, t: 0.33 }, // C6
      { f: 783.99, d: 0.10, t: 0.52 }, // G5
      { f: 1046.5, d: 0.42, t: 0.63 }, // C6!
    ];
    melody.forEach((n) => {
      this._playTone(n.f, n.d, { type: 'square', volume: 0.08, delay: n.t });
      this._playTone(n.f * 0.5, n.d, { type: 'triangle', volume: 0.11, delay: n.t });
    });
  }

  /** Derrota / Tente Novamente */
  playDefeat() {
    const melody = [
      { f: 392.0, d: 0.16, t: 0.0 },
      { f: 369.99, d: 0.16, t: 0.18 },
      { f: 349.23, d: 0.16, t: 0.36 },
      { f: 311.13, d: 0.38, t: 0.54 },
    ];
    melody.forEach((n) => {
      this._playTone(n.f, n.d, { type: 'triangle', volume: 0.14, delay: n.t });
    });
  }

  /** Nota musical suave para o Piano 64 (Web Audio API) */
  playPianoNote(freq = 261.63, duration = 0.45) {
    this._playTone(freq, duration, { type: 'triangle', volume: 0.18 });
    this._playTone(freq * 2, duration * 0.7, { type: 'sine', volume: 0.06, delay: 0.01 });
  }

  /** Fanfarra de Subida de Nível (Level Up!) */
  playLevelUp() {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this._playTone(f, 0.13, { type: 'square', volume: 0.08, delay: idx * 0.075 });
      this._playTone(f * 1.5, 0.15, { type: 'sine', volume: 0.09, delay: idx * 0.075 + 0.03 });
    });
  }

  /** Rufar de tambores retrô para suspense do Pódio Final */
  playDrumroll(durationSec = 1.3) {
    const steps = Math.max(8, Math.floor(durationSec / 0.085));
    for (let i = 0; i < steps; i += 1) {
      const progress = i / steps;
      const freq = 140 + progress * 190 + (i % 2 === 0 ? 18 : -12);
      const vol = 0.05 + progress * 0.08;
      this._playTone(freq, 0.065, {
        type: 'triangle',
        volume: vol,
        delay: i * 0.085,
        endFreq: freq * 0.72,
      });
    }
  }

  /** Tick do cronômetro (nos últimos 4 segundos na Arena do Cálculo) */
  playTick() {
    this._playTone(880, 0.04, { type: 'square', volume: 0.06 });
  }

  /** Trilha sonora retrô chiptune opcional para a Arena Ao Vivo 64 */
  isArenaMusicPlaying() {
    return Boolean(this.musicInterval);
  }

  startArenaMusic() {
    if (this.muted || this.musicInterval) return;
    // Melodia alegre estilo lobby arcade 64-bit
    const bassLine = [130.81, 164.81, 196.0, 164.81, 146.83, 174.61, 220.0, 196.0];
    const leadLine = [523.25, 0, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];
    this.musicStep = 0;

    this.musicInterval = setInterval(() => {
      if (this.muted) {
        this.stopArenaMusic();
        return;
      }
      const idx = this.musicStep % bassLine.length;
      this._playTone(bassLine[idx], 0.19, { type: 'triangle', volume: 0.055 });
      if (leadLine[idx] > 0) {
        this._playTone(leadLine[idx], 0.14, { type: 'square', volume: 0.025 });
      }
      this.musicStep += 1;
    }, 260);
  }

  stopArenaMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new RetroSoundEngine();
