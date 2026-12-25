// sentrySystem.js — Sound-sensitive sentry patrol & distance-based noise detection
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.SentrySystem = {
  create(cfg, idx) {
    return {
      id: idx,
      name: cfg.name || `Guardian ${idx + 1}`,
      x: cfg.x,
      y: cfg.y || 602,
      minX: cfg.minX || 140,
      maxX: cfg.maxX || 1140,
      speed: cfg.speed || 68,
      dir: cfg.dir || 1,
      facing: cfg.dir || 1,
      hearRadius: cfg.hearRadius || 120,
      lanternRange: cfg.lanternRange || 110,
      alert: 0,
      alertDecay: cfg.alertDecay || 9,
      alertGainScale: cfg.alertGainScale || 1,
      state: "calm", // calm | listening | alerted
      flashTimer: 0,
      walkPhase: Math.random() * Math.PI * 2,
      stepTimer: 0.4 + Math.random() * 0.4
    };
  },

  update(sentries, fx, dt, onAlert, onStep) {
    const Col = window.FrescoGame.Collision;

    // Update sound ripples and check collision with each sentry
    for (let i = fx.ripples.length - 1; i >= 0; i--) {
      const rp = fx.ripples[i];
      rp.r += rp.speed * dt;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);

      for (const s of sentries) {
        if (rp.hitSentries.has(s.id)) continue;
        if (Col.rippleHitsSentry(rp, s)) {
          rp.hitSentries.add(s.id);
          const d = Col.distance(rp.x, rp.y, s.x, s.y - 20);
          const prox = Math.max(0.35, Math.min(1.3, 1.25 - d / (rp.maxR + s.hearRadius)));
          const gain = (12 + rp.intensity * 20) * prox * s.alertGainScale;
          s.alert = Math.min(100, s.alert + gain);
          s.flashTimer = 0.6;
          s.facing = rp.x >= s.x ? 1 : -1;
          if (onAlert) onAlert(s, gain);
        }
      }

      if (rp.r >= rp.maxR) fx.ripples.splice(i, 1);
    }

    // Check downward steam particles vs sentry lantern cones
    for (const p of fx.particles) {
      if (!p.isSteam) continue;
      for (const s of sentries) {
        if (Col.steamHitsLantern(p, s)) {
          s.alert = Math.min(100, s.alert + 9 * dt * s.alertGainScale);
          s.flashTimer = Math.max(s.flashTimer, 0.25);
        }
      }
    }

    // Advance patrol movement
    let maxAlert = 0;
    for (const s of sentries) {
      s.flashTimer = Math.max(0, s.flashTimer - dt);
      const pace = s.alert >= 65 ? 0.45 : s.alert >= 25 ? 0.72 : 1.0;
      s.x += s.dir * s.speed * pace * dt;
      s.walkPhase += dt * (s.speed / 16) * pace;
      s.stepTimer -= dt * pace;

      if (s.stepTimer <= 0) {
        s.stepTimer = 0.62;
        if (onStep) onStep(s);
      }

      if (s.x <= s.minX) {
        s.x = s.minX;
        s.dir = 1;
        s.facing = 1;
      } else if (s.x >= s.maxX) {
        s.x = s.maxX;
        s.dir = -1;
        s.facing = -1;
      } else if (s.flashTimer <= 0) {
        s.facing = s.dir;
      }

      if (s.flashTimer <= 0) {
        s.alert = Math.max(0, s.alert - s.alertDecay * dt);
      }

      s.state = s.alert >= 65 ? "alerted" : s.alert >= 25 ? "listening" : "calm";
      if (s.alert > maxAlert) maxAlert = s.alert;
    }

    return maxAlert;
  },

  getAlertSummary(sentries) {
    let maxAlert = 0;
    let listening = 0;
    let alerted = 0;
    for (const s of sentries) {
      if (s.alert > maxAlert) maxAlert = s.alert;
      if (s.state === "alerted") alerted += 1;
      else if (s.state === "listening") listening += 1;
    }
    return { maxAlert, listening, alerted };
  }
};
