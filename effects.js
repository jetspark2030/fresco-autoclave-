// effects.js — Particles, sound ripples, mist waves, floating texts, and dome motes
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.Effects = {
  create() {
    const motes = [];
    for (let i = 0; i < 40; i++) {
      motes.push({
        x: Math.random() * 1280,
        y: Math.random() * 520,
        r: 1 + Math.random() * 2.2,
        vx: -6 + Math.random() * 12,
        vy: 5 + Math.random() * 10,
        alpha: 0.16 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2
      });
    }
    return {
      ripples: [],
      particles: [],
      mistWaves: [],
      floatingTexts: [],
      motes,
      shakeTime: 0,
      shakeMag: 0
    };
  },

  emitRipple(fx, x, y, maxR, intensity, color, label) {
    fx.ripples.push({
      x,
      y,
      r: 12,
      maxR,
      speed: 205 + intensity * 65,
      intensity,
      color,
      label,
      alpha: 0.9,
      hitSentries: new Set()
    });
  },

  emitSteam(fx, x, y, count, speedScale = 1, downward = false, color = "rgba(242,238,228,0.72)") {
    for (let i = 0; i < count; i++) {
      const base = downward ? Math.PI * 0.5 : -Math.PI * 0.5;
      const angle = base + (Math.random() - 0.5) * 1.05;
      const spd = (32 + Math.random() * 52) * speedScale;
      fx.particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 4 + Math.random() * 8,
        life: 0.65 + Math.random() * 0.7,
        maxLife: 1.35,
        color,
        isSteam: downward
      });
    }
  },

  emitMistWave(fx, x, y) {
    fx.mistWaves.push({
      x,
      y,
      r: 18,
      maxR: 1120,
      speed: 720,
      alpha: 0.85,
      hitTiles: new Set()
    });
    this.emitSteam(fx, x, y - 16, 12, 1.05, false, "rgba(116,228,220,0.75)");
  },

  emitSealBurst(fx, x, y, count = 16) {
    const colors = ["#ffe380", "#f0ca72", "#7ff0c4", "#fff6d6"];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 48 + Math.random() * 88;
      fx.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        r: 3 + Math.random() * 4,
        life: 0.6 + Math.random() * 0.45,
        maxLife: 1.05,
        color: colors[i % colors.length],
        isSteam: false
      });
    }
  },

  emitText(fx, x, y, text, color = "#fff2c6", life = 1.15) {
    fx.floatingTexts.push({ x, y, text, color, life, maxLife: life, vy: -32 });
  },

  shake(fx, mag = 4, duration = 0.16) {
    fx.shakeMag = mag;
    fx.shakeTime = duration;
  },

  updateMotesOnly(fx, dt) {
    for (const m of fx.motes) {
      m.phase += dt;
      m.x += (m.vx + Math.sin(m.phase) * 7) * dt;
      m.y += m.vy * dt;
      if (m.y > 530) { m.y = -8; m.x = Math.random() * 1280; }
      if (m.x < -10) m.x = 1290;
      if (m.x > 1290) m.x = -10;
    }
  },

  update(fx, dt) {
    this.updateMotesOnly(fx, dt);
    if (fx.shakeTime > 0) fx.shakeTime = Math.max(0, fx.shakeTime - dt);

    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) fx.particles.splice(i, 1);
    }

    for (let i = fx.floatingTexts.length - 1; i >= 0; i--) {
      const ft = fx.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) fx.floatingTexts.splice(i, 1);
    }
  }
};
