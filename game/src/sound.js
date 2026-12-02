// Sunpetal Garden: tiny synthesized sounds. No audio files — every blip is
// an oscillator through the Web Audio API, so the game stays offline and
// file-free. Silent until the player first interacts (browser autoplay rule).
export function createSound() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, seconds, type, volume, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + seconds + 0.02);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    plant() {
      tone(220, 0.12, 'sine', 0.12);
      tone(330, 0.14, 'sine', 0.1, 0.07);
    },
    water() {
      tone(880, 0.08, 'sine', 0.05);
      tone(660, 0.1, 'sine', 0.05, 0.08);
      tone(520, 0.12, 'sine', 0.05, 0.16);
    },
    harvest() {
      tone(523, 0.1, 'triangle', 0.12);
      tone(659, 0.1, 'triangle', 0.12, 0.08);
      tone(784, 0.16, 'triangle', 0.12, 0.16);
    },
    coin() {
      tone(988, 0.1, 'square', 0.05);
      tone(1319, 0.18, 'square', 0.05, 0.09);
    },
    error() {
      tone(160, 0.15, 'sawtooth', 0.05);
    },
    day() {
      tone(392, 0.12, 'sine', 0.08);
      tone(523, 0.12, 'sine', 0.08, 0.1);
      tone(659, 0.2, 'sine', 0.08, 0.2);
    },
    win() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.1, i * 0.12));
    },
  };
}
