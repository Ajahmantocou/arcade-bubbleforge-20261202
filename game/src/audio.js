// Bubbleforge — synthesized sound effects.
// One job: every blip the game makes, built with the Web Audio API at
// run time. No audio files, no network, nothing to load.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    merge(size) {
      // Higher blip for a bigger bubble: the merge itself sings its size.
      tone(320 + size * 110, 0.12, 'sine', 0.16, 520 + size * 140);
    },
    escape(combo) {
      const base = 523 + combo * 60;
      tone(base, 0.1, 'triangle', 0.16);
      setTimeout(() => tone(base * 1.25, 0.12, 'triangle', 0.14), 70);
      setTimeout(() => tone(base * 1.5, 0.16, 'triangle', 0.12), 140);
    },
    pop() {
      noise(0.22, 0.3, 900);
      tone(160, 0.25, 'sawtooth', 0.12, 55);
    },
    waveUp() {
      tone(392, 0.12, 'square', 0.1);
      setTimeout(() => tone(523, 0.12, 'square', 0.1), 110);
      setTimeout(() => tone(659, 0.2, 'square', 0.12), 220);
    },
    gameOver() {
      tone(330, 0.3, 'triangle', 0.16, 220);
      setTimeout(() => tone(262, 0.3, 'triangle', 0.16, 175), 260);
      setTimeout(() => tone(196, 0.55, 'triangle', 0.16, 98), 520);
    },
    click() {
      tone(660, 0.06, 'sine', 0.1);
    },
  };
}
