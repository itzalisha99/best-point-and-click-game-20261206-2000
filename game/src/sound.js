// sound.js — tiny WebAudio sound effects, all synthesized, no audio files.
// One job: sounds. Every call is safe before the audio context exists.

export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime + (when || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  return {
    unlock() { ensure(); },
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    blip() { tone(660, 0.09, 'sine', 0.08); },
    step() { tone(300, 0.05, 'triangle', 0.03); },
    chime() { tone(880, 0.18, 'sine', 0.1); tone(1318, 0.28, 'sine', 0.08, 0.09); },
    stamp() { tone(140, 0.16, 'square', 0.12); tone(90, 0.2, 'sine', 0.14, 0.02); },
    hoot() { tone(392, 0.16, 'sine', 0.1); tone(330, 0.22, 'sine', 0.1, 0.18); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'sine', 0.1, i * 0.12));
    },
  };
}
