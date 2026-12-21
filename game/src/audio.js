export function createAudio() {
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, type, duration, gainValue = 0.1, delay = 0) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;

    try {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(gainValue, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(c.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Audio context error fallback
    }
  }

  function playNoise(duration, filterFreq, gainValue = 0.1) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;

    try {
      const now = c.currentTime;
      const bufferSize = c.sampleRate * duration;
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = c.createBufferSource();
      noise.buffer = buffer;

      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);

      const gain = c.createGain();
      gain.gain.setValueAtTime(gainValue, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);

      noise.start(now);
    } catch (e) {
      // Noise fallback
    }
  }

  const cues = {
    pickup: () => {
      playTone(523.25, 'sine', 0.08, 0.1);
      playTone(659.25, 'sine', 0.12, 0.1, 0.06);
    },
    unlock: () => {
      playTone(330, 'triangle', 0.15, 0.12);
      playTone(440, 'triangle', 0.25, 0.12, 0.1);
    },
    creak: () => {
      playNoise(0.3, 800, 0.08);
      playTone(180, 'sawtooth', 0.3, 0.05);
    },
    chime: () => {
      playTone(880, 'sine', 0.8, 0.15);
      playTone(1320, 'sine', 1.0, 0.1, 0.1);
      playTone(1760, 'sine', 1.2, 0.08, 0.2);
    },
    buzz: () => {
      playTone(110, 'sawtooth', 0.25, 0.15);
      playTone(116.54, 'sawtooth', 0.25, 0.15, 0.05);
    },
    click: () => {
      playTone(1200, 'sine', 0.03, 0.08);
    },
    cut: () => {
      playNoise(0.15, 2000, 0.15);
      playTone(300, 'sawtooth', 0.12, 0.1);
    },
    win: () => {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, index) => {
        playTone(freq, 'sine', 0.4, 0.12, index * 0.1);
      });
    },
    dial: () => {
      playTone(600, 'triangle', 0.04, 0.08);
    },
    key: () => {
      playTone(700, 'sine', 0.1, 0.1);
      playTone(950, 'sine', 0.15, 0.1, 0.08);
    }
  };

  return {
    play(name) {
      if (cues[name]) {
        cues[name]();
      }
    },
    toggle() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    }
  };
}
