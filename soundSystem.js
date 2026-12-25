// soundSystem.js — Procedural Web Audio SFX with volume & mute persistence
window.FrescoGame = window.FrescoGame || {};

(function () {
  let ctx = null;
  let noiseBuffer = null;
  let muted = false;
  let volume = 0.65;

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem("g1121_settings") || "{}");
      if (typeof saved.muted === "boolean") muted = saved.muted;
      if (typeof saved.volume === "number") volume = Math.max(0, Math.min(1, saved.volume));
    } catch (_) {}
  }

  function saveSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem("g1121_settings") || "{}");
      saved.muted = muted;
      saved.volume = volume;
      localStorage.setItem("g1121_settings", JSON.stringify(saved));
    } catch (_) {}
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "sine", gainVal = 0.08, endFreq = null) {
    if (muted || volume <= 0) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    const peak = Math.max(0.0005, gainVal * volume);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function hiss(dur = 0.16, freq = 1400, gainVal = 0.06) {
    if (muted || volume <= 0) return;
    const c = ensure();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.value = 1.5;
    const g = c.createGain();
    const peak = Math.max(0.0005, gainVal * volume);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  loadSettings();

  window.FrescoGame.SoundSystem = {
    unlock: ensure,
    isMuted: () => muted,
    getVolume: () => volume,
    setVolume(v) {
      volume = Math.max(0, Math.min(1, v));
      saveSettings();
    },
    setMuted(m) {
      muted = Boolean(m);
      saveSettings();
    },
    toggleMute() {
      muted = !muted;
      saveSettings();
      return muted;
    },
    startup() {
      tone(220, 0.18, "triangle", 0.07, 330);
      setTimeout(() => tone(330, 0.2, "triangle", 0.06, 440), 75);
    },
    pressureAdjust(norm, quiet) {
      tone(145 + norm * 105, quiet ? 0.08 : 0.11, "triangle", quiet ? 0.028 : 0.055, 185 + norm * 115);
    },
    valveRelease(quiet) {
      hiss(quiet ? 0.11 : 0.2, quiet ? 1150 : 1850, quiet ? 0.03 : 0.075);
    },
    heatPulse() {
      tone(110, 0.12, "sine", 0.04, 145);
    },
    coolPulse() {
      hiss(0.14, 900, 0.04);
    },
    trayAssign() {
      tone(392, 0.12, "triangle", 0.06, 440);
    },
    buttonClick() {
      tone(520, 0.045, "triangle", 0.032, 420);
    },
    quietToggle(enabled) {
      tone(enabled ? 310 : 440, 0.09, "sine", 0.04, enabled ? 250 : 520);
    },
    trayComplete() {
      tone(523.25, 0.16, "triangle", 0.08);
      setTimeout(() => tone(659.25, 0.18, "triangle", 0.08), 90);
      setTimeout(() => tone(783.99, 0.3, "sine", 0.09), 180);
    },
    mist() {
      hiss(0.32, 920, 0.065);
      tone(510, 0.2, "sine", 0.04, 320);
    },
    overpressure() {
      hiss(0.24, 2400, 0.085);
      tone(200, 0.2, "sawtooth", 0.05, 115);
    },
    footstep() {
      tone(92, 0.06, "triangle", 0.022, 62);
    },
    sentryWarn() {
      tone(360, 0.14, "sawtooth", 0.055, 520);
    },
    levelComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => tone(f, 0.4, "triangle", 0.08), i * 110);
      });
    },
    victory() {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => {
        setTimeout(() => tone(f, 0.5, "triangle", 0.09), i * 120);
      });
    },
    gameOver() {
      [293.66, 261.63, 220, 174.61].forEach((f, i) => {
        setTimeout(() => tone(f, 0.45, "sawtooth", 0.05, f * 0.9), i * 150);
      });
    }
  };
})();
