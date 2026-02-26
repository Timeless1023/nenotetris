
class SoundService {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playMove() {
    this.playTone(440, 'sine', 0.05, 0.05);
  }

  playRotate() {
    this.playTone(554.37, 'sine', 0.05, 0.05);
  }

  playDrop() {
    this.playTone(110, 'triangle', 0.1, 0.1);
  }

  playLineClear() {
    if (!this.enabled || !this.ctx) return;
    this.init();
    const now = this.ctx!.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.2, 0.1);
      }, i * 100);
    });
  }

  playLevelUp() {
    if (!this.enabled || !this.ctx) return;
    this.init();
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 'square', 0.15, 0.05);
      }, i * 80);
    });
  }

  playGameOver() {
    if (!this.enabled || !this.ctx) return;
    this.init();
    [440, 349.23, 293.66, 220].forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 'sawtooth', 0.4, 0.05);
      }, i * 200);
    });
  }
}

export const soundService = new SoundService();
