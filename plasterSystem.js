// plasterSystem.js — Drying lime plaster progression and restoration zones
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.PlasterSystem = {
  create(cfg) {
    const tiles = [];
    const cols = 16;
    const palette = ["#1f4469", "#b54f30", "#c28e3a", "#2a7f79"];
    for (let i = 0; i < cols; i++) {
      const t = i / (cols - 1);
      const x = 110 + i * (1060 / (cols - 1));
      const arch = Math.sin(t * Math.PI) * 56;
      tiles.push({
        x,
        y: 162 - arch,
        w: 44,
        h: 22,
        angle: (0.5 - t) * -0.25,
        color: palette[i % palette.length],
        wetness: 1,
        threshold: 0.12 + ((i * 7) % cols) * 0.052
      });
    }
    return {
      dryness: cfg.startDryness !== undefined ? cfg.startDryness : 10,
      baseRate: cfg.plasterDryRate || 0.75,
      accelRate: cfg.plasterAccel || 0,
      gustInterval: cfg.gustInterval || 24,
      gustAmount: cfg.gustAmount || 4,
      gustTimer: cfg.gustInterval || 24,
      gustFlash: 0,
      mistCooldownMax: cfg.mistCooldown || 6.5,
      mistCooldown: 0,
      mistAmount: cfg.mistAmount || 22,
      cisternPos: cfg.cisternPos || { x: 640, y: 422 },
      tiles
    };
  },

  getCondition(dryness) {
    if (dryness < 35) return "Fresh";
    if (dryness < 65) return "Drying";
    if (dryness < 85) return "Nearly Dry";
    return "Critical";
  },

  getDrynessColor(dryness) {
    if (dryness >= 80) return "#ff6854";
    if (dryness >= 55) return "#f2b84b";
    return "#4ec4b8";
  },

  getGustProgress(plaster) {
    if (!plaster || !plaster.gustInterval) return 0;
    return Math.max(0, Math.min(1, 1 - plaster.gustTimer / plaster.gustInterval));
  },

  mist(plaster) {
    if (plaster.mistCooldown > 0) return false;
    plaster.mistCooldown = plaster.mistCooldownMax;
    plaster.dryness = Math.max(0, plaster.dryness - plaster.mistAmount);
    return true;
  },

  coolBonus(plaster, amount) {
    plaster.dryness = Math.max(0, plaster.dryness - amount);
  },

  update(plaster, dt, elapsed, extraRate, onGust) {
    plaster.mistCooldown = Math.max(0, plaster.mistCooldown - dt);
    plaster.gustFlash = Math.max(0, plaster.gustFlash - dt * 1.4);

    const dynamicRate = plaster.baseRate + plaster.accelRate * (elapsed / 60) + (extraRate || 0);
    plaster.dryness = Math.min(100, plaster.dryness + dynamicRate * dt);

    plaster.gustTimer -= dt;
    if (plaster.gustTimer <= 0) {
      plaster.gustTimer = plaster.gustInterval;
      plaster.gustFlash = 1.0;
      plaster.dryness = Math.min(100, plaster.dryness + plaster.gustAmount);
      if (onGust) onGust(plaster.gustAmount);
    }

    for (const tile of plaster.tiles) {
      const target = plaster.dryness / 100 > tile.threshold ? 0.14 : 1.0;
      tile.wetness += (target - tile.wetness) * Math.min(1, dt * 3.5);
    }
  }
};
