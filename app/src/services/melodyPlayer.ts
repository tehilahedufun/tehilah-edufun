import type { MelodyNote } from '../types/models';

/**
 * Gentle browser-native Web Audio API music-box / kalimba synthesizer.
 * Plays original & public-domain educational melodies and bedtime lullabies
 * cleanly without relying on external copyrighted audio files.
 */
class MelodyPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private isPaused = false;
  private currentNotes: MelodyNote[] = [];
  private currentIndex = 0;
  private isBedtimeMode = false;
  private onProgressCb?: (index: number, total: number) => void;
  private onCompleteCb?: () => void;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  play(
    notes: MelodyNote[],
    options: {
      isBedtime?: boolean;
      onProgress?: (index: number, total: number) => void;
      onComplete?: () => void;
    } = {}
  ): void {
    this.stop();
    if (!notes.length) return;

    this.currentNotes = notes;
    this.currentIndex = 0;
    this.isBedtimeMode = Boolean(options.isBedtime);
    this.onProgressCb = options.onProgress;
    this.onCompleteCb = options.onComplete;
    this.isPlaying = true;
    this.isPaused = false;

    this.scheduleNext();
  }

  pause(): void {
    if (!this.isPlaying) return;
    this.isPaused = true;
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  resume(): void {
    if (!this.isPaused || !this.currentNotes.length) return;
    this.isPaused = false;
    this.isPlaying = true;
    this.scheduleNext();
  }

  stop(): void {
    this.isPlaying = false;
    this.isPaused = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.currentIndex = 0;
  }

  private scheduleNext(): void {
    if (!this.isPlaying) return;
    if (this.currentIndex >= this.currentNotes.length) {
      this.isPlaying = false;
      this.onCompleteCb?.();
      return;
    }

    const note = this.currentNotes[this.currentIndex];
    this.onProgressCb?.(this.currentIndex, this.currentNotes.length);

    if (note.freq > 0) {
      this.playTone(note.freq, note.duration);
    }

    this.currentIndex += 1;
    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, note.duration * 1000);
  }

  private playTone(freq: number, duration: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    // Warm lullaby sine wave vs cheerful bright triangle chime
    osc.type = this.isBedtimeMode ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const peak = this.isBedtimeMode ? 0.14 : 0.18;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.18, duration * 1.15));

    overtoneGain.gain.setValueAtTime(0.001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(peak * 0.25, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + Math.max(0.12, duration * 0.7));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(ctx.destination);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.2);
    overtone.stop(now + duration + 0.2);
  }
}

export const melodyPlayer = new MelodyPlayer();
