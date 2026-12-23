(function () {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", vol = 0.14, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, vol = 0.12, delay = 0, filterFreq = 1200) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  function click() {
    tone(560, 0.05, "triangle", 0.08, 0, 420);
  }

  function select(selected) {
    tone(selected ? 660 : 390, 0.07, "triangle", 0.09, 0, selected ? 840 : 300);
  }

  function diceRoll() {
    for (let i = 0; i < 5; i++) {
      tone(280 + Math.random() * 260, 0.04, "square", 0.045, i * 0.055);
    }
  }

  function hit(kind) {
    switch (kind) {
      case "lightning":
        noiseBurst(0.22, 0.14, 0, 2600);
        tone(920, 0.18, "sawtooth", 0.09, 0, 220);
        break;
      case "fire":
        noiseBurst(0.32, 0.18, 0, 420);
        tone(170, 0.28, "sawtooth", 0.12, 0, 55);
        break;
      case "heal":
        tone(523.25, 0.22, "sine", 0.12, 0);
        tone(659.25, 0.24, "sine", 0.12, 0.08);
        tone(783.99, 0.34, "triangle", 0.13, 0.16);
        break;
      case "arrow":
        tone(900, 0.08, "triangle", 0.08, 0, 320);
        noiseBurst(0.08, 0.09, 0.04, 1800);
        break;
      case "chain":
        tone(1180, 0.14, "square", 0.10, 0, 740);
        tone(840, 0.22, "triangle", 0.12, 0.06, 420);
        noiseBurst(0.18, 0.13, 0.02, 2200);
        break;
      default:
        noiseBurst(0.14, 0.14, 0, 900);
        tone(220, 0.14, "sawtooth", 0.11, 0, 80);
    }
  }

  function crit() {
    tone(523.25, 0.18, "triangle", 0.15, 0);
    tone(659.25, 0.18, "triangle", 0.15, 0.07);
    tone(783.99, 0.22, "triangle", 0.16, 0.14);
    tone(1046.5, 0.38, "sine", 0.18, 0.21);
  }

  function fumble() {
    tone(310, 0.16, "sawtooth", 0.10, 0, 270);
    tone(250, 0.28, "sawtooth", 0.10, 0.15, 165);
  }

  function bossHit() {
    noiseBurst(0.28, 0.20, 0, 300);
    tone(130, 0.30, "sawtooth", 0.16, 0, 42);
  }

  function dragonRoar() {
    noiseBurst(0.65, 0.20, 0, 520);
    tone(160, 0.55, "sawtooth", 0.15, 0, 72);
    // Festive bells shimmer
    tone(1318.5, 0.25, "sine", 0.09, 0.25);
    tone(1567.9, 0.35, "sine", 0.10, 0.38);
  }

  function victory() {
    // Festive bright fanfare
    const notes = [
      [523.25, 0.0, 0.16],
      [659.25, 0.16, 0.16],
      [783.99, 0.32, 0.16],
      [1046.5, 0.48, 0.36],
      [880.0, 0.86, 0.18],
      [1046.5, 1.06, 0.55]
    ];
    notes.forEach(([f, d, dur]) => tone(f, dur, "triangle", 0.15, d));
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  window.DragaoAudio = {
    click,
    select,
    diceRoll,
    hit,
    crit,
    fumble,
    bossHit,
    dragonRoar,
    victory,
    toggleMute,
    isMuted: () => muted
  };
})();
