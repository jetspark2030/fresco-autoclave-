// gameEngine.js — Core simulation engine, state machine, scoring, and progression
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.Engine = (function () {
  const PROGRESS_KEY = "g1121_progress_v1";

  function loadProgress() {
    try {
      const p = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
      if (p && typeof p.unlocked === "number") return p;
    } catch (_) {}
    return { unlocked: 1, levels: {} };
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function loadQuietDefault() {
    try {
      const s = JSON.parse(localStorage.getItem("g1121_settings") || "{}");
      return Boolean(s.quietDefault);
    } catch (_) {
      return false;
    }
  }

  const engine = {
    state: "MENU", // MENU | LEVEL_SELECT | PLAYING | PAUSED | LEVEL_COMPLETE | GAME_OVER | VICTORY
    levelId: 1,
    levelCfg: null,
    progress: loadProgress(),
    timeRemaining: 180,
    elapsed: 0,
    score: 0,
    adjustments: 0,
    peakAlert: 0,
    failReason: "",
    selectedMachineId: 0,
    selectedTrayId: null,
    machines: [],
    trays: [],
    sentries: [],
    plaster: null,
    fx: window.FrescoGame.Effects.create(),
    artisan: { x: 640, y: 406, targetX: 640, facing: 1, bob: 0, action: "idle" },
    onStateChange: null,
    onResult: null,
    lastResult: null,

    init(callbacks) {
      this.onStateChange = callbacks.onStateChange;
      this.onResult = callbacks.onResult;
      this.previewLevel(1);
    },

    previewLevel(id) {
      const cfg = window.FrescoGame.LEVELS.find((l) => l.id === id) || window.FrescoGame.LEVELS[0];
      this.levelCfg = cfg;
      this.levelId = cfg.id;
      const quietDef = loadQuietDefault();
      this.machines = cfg.machines.map((m) => window.FrescoGame.AutoclaveSystem.createMachine(m, quietDef));
      this.trays = cfg.trays.map((t, idx) => window.FrescoGame.AutoclaveSystem.createTray(t, idx));
      this.sentries = cfg.sentries.map((s, idx) => window.FrescoGame.SentrySystem.create(s, idx));
      this.plaster = window.FrescoGame.PlasterSystem.create(cfg);
      this.selectedMachineId = 0;
      this.selectedTrayId = this.trays[0] ? this.trays[0].id : null;
      this.artisan.x = this.machines[0].x - 95;
      this.artisan.targetX = this.artisan.x;
    },

    startLevel(id) {
      const cfg = window.FrescoGame.LEVELS.find((l) => l.id === id) || window.FrescoGame.LEVELS[0];
      this.levelCfg = cfg;
      this.levelId = cfg.id;
      this.state = "PLAYING";
      this.timeRemaining = cfg.timeLimit;
      this.elapsed = 0;
      this.score = 0;
      this.adjustments = 0;
      this.peakAlert = 0;
      this.failReason = "";
      this.lastResult = null;
      this.fx = window.FrescoGame.Effects.create();

      const quietDef = loadQuietDefault();
      this.machines = cfg.machines.map((m) => window.FrescoGame.AutoclaveSystem.createMachine(m, quietDef));
      this.trays = cfg.trays.map((t, idx) => window.FrescoGame.AutoclaveSystem.createTray(t, idx));
      this.sentries = cfg.sentries.map((s, idx) => window.FrescoGame.SentrySystem.create(s, idx));
      this.plaster = window.FrescoGame.PlasterSystem.create(cfg);

      this.selectedMachineId = 0;
      this.selectedTrayId = this.trays[0] ? this.trays[0].id : null;
      this.artisan = {
        x: this.machines[0].x - 95,
        y: 406,
        targetX: this.machines[0].x - 95,
        facing: 1,
        bob: 0,
        action: "idle"
      };

      // In Level 1, auto-assign first tray for gentle onboarding? No, let prompt teach clicking OR Space.
      if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.startup();
      if (this.onStateChange) this.onStateChange(this.state);
    },

    setState(next) {
      this.state = next;
      if (this.onStateChange) this.onStateChange(next);
    },

    togglePause() {
      if (this.state === "PLAYING") this.setState("PAUSED");
      else if (this.state === "PAUSED") this.setState("PLAYING");
    },

    getMachine(id) {
      return this.machines.find((m) => m.id === id) || null;
    },

    getTray(id) {
      return this.trays.find((t) => t.id === id) || null;
    },

    selectMachine(id) {
      const m = this.getMachine(id);
      if (!m) return;
      this.selectedMachineId = m.id;
      this.artisan.targetX = m.x - 95;
    },

    cycleSelectedMachine(dir) {
      if (!this.machines.length) return;
      const idx = this.machines.findIndex((m) => m.id === this.selectedMachineId);
      const nextIdx = (idx + dir + this.machines.length) % this.machines.length;
      this.selectMachine(this.machines[nextIdx].id);
    },

    clickTray(trayId) {
      const tray = this.getTray(trayId);
      if (!tray || tray.status !== "unprocessed") return;
      this.selectedTrayId = tray.id;

      // Try selected machine first, otherwise first free matching machine
      const sel = this.getMachine(this.selectedMachineId);
      let target = null;
      if (sel && sel.assignedTrayId === null && (tray.lane === "Any" || tray.lane === sel.lane)) {
        target = sel;
      } else {
        target = this.machines.find((m) => m.assignedTrayId === null && (tray.lane === "Any" || tray.lane === m.lane));
      }

      if (target && window.FrescoGame.AutoclaveSystem.assignTray(target, tray)) {
        this.selectedMachineId = target.id;
        this.artisan.targetX = target.x - 95;
        this.emitNoise(target.x, target.y + 42, target.quietMode ? 110 : 155, target.quietMode ? 0.3 : 0.52, "#e8c474", "tray");
        window.FrescoGame.Effects.emitText(this.fx, target.x, target.y - 84, `Loaded ${tray.label}`, "#ffe596", 1.15);
        if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.trayAssign();
      } else {
        window.FrescoGame.Effects.emitText(this.fx, 640, 492, "No free matching autoclave!", "#ff9b7d", 1.0);
      }
    },

    smartAction() {
      const m = this.getMachine(this.selectedMachineId);
      if (!m) return;
      if (m.assignedTrayId === null) {
        const nextTray = this.trays.find((t) => t.status === "unprocessed" && (t.lane === "Any" || t.lane === m.lane));
        if (nextTray) this.clickTray(nextTray.id);
      } else if (m.stage === "PREPARATION") {
        m.stage = "HEATING";
        m.heating = true;
        m.pressurizing = true;
      } else {
        // Toggle gentle vent pulse if above safe band, else start pressurizing
        const pStatus = window.FrescoGame.PressureSystem.getStatus(m);
        if (pStatus === "above") {
          m.venting = true;
          m.pressurizing = false;
        } else {
          m.pressurizing = !m.pressurizing;
          m.venting = false;
        }
      }
    },

    toggleQuiet(machineId) {
      const m = this.getMachine(machineId);
      if (!m) return;
      m.quietMode = !m.quietMode;
      this.adjustments += 1;
      if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.quietToggle(m.quietMode);
      window.FrescoGame.Effects.emitText(
        this.fx,
        m.x,
        m.y - 86,
        m.quietMode ? "Quiet Mode ON" : "Standard Mode",
        m.quietMode ? "#7de8dc" : "#f6d48a",
        0.95
      );
    },

    toggleHeat(machineId) {
      const m = this.getMachine(machineId);
      if (!m) return;
      m.heating = !m.heating;
      if (m.heating) m.cooling = false;
      this.adjustments += 1;
      if (m.heating) {
        this.emitNoise(m.x, m.y + 30, m.quietMode ? 88 : 132, m.quietMode ? 0.2 : 0.42, "#f0a25a", "heat");
        if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.heatPulse();
      }
    },

    toggleCool(machineId) {
      const m = this.getMachine(machineId);
      if (!m) return;
      m.cooling = !m.cooling;
      if (m.cooling) m.heating = false;
      this.adjustments += 1;
      if (m.cooling) {
        this.emitNoise(m.x, m.y + 30, m.quietMode ? 96 : 148, m.quietMode ? 0.24 : 0.48, "#7cd9e6", "cool");
        if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.coolPulse();
      }
    },

    setMachinePressureDirect(machineId, value) {
      const m = this.getMachine(machineId);
      if (!m) return;
      const old = m.pressure;
      m.pressure = Math.max(0, Math.min(100, value));
      if (Math.abs(m.pressure - old) > 3 && m.soundCooldown <= 0) {
        m.soundCooldown = 0.28;
        this.adjustments += 1;
        this.emitNoise(m.x, m.y + 44, m.quietMode ? 105 : 165, m.quietMode ? 0.3 : 0.58, "#e6b858", "pressure");
        if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.pressureAdjust(m.pressure / 100, m.quietMode);
      }
    },

    triggerMist() {
      if (this.state !== "PLAYING") return;
      const ok = window.FrescoGame.PlasterSystem.mist(this.plaster);
      if (ok) {
        const pos = this.plaster.cisternPos;
        this.artisan.targetX = pos.x;
        window.FrescoGame.Effects.emitMistWave(this.fx, pos.x, pos.y);
        window.FrescoGame.Effects.emitText(this.fx, pos.x, pos.y - 54, `-${this.plaster.mistAmount}% Dryness`, "#7ff0e6", 1.2);
        this.emitNoise(pos.x, pos.y, 90, 0.2, "#54d1c7", "mist");
        if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.mist();
      } else {
        const pos = this.plaster.cisternPos;
        window.FrescoGame.Effects.emitText(this.fx, pos.x, pos.y - 44, "Refilling...", "#f4cf84", 0.75);
      }
    },

    emitNoise(x, y, maxR, intensity, color, label) {
      window.FrescoGame.Effects.emitRipple(this.fx, x, y, maxR, intensity, color, label);
    },

    update(dt, activeControls) {
      // Motes animate gently on menu/pause too; simulation freezes completely when paused!
      if (this.state !== "PLAYING") {
        window.FrescoGame.Effects.updateMotesOnly(this.fx, dt);
        return;
      }

      const Sound = window.FrescoGame.SoundSystem;
      const FX = window.FrescoGame.Effects;
      const Col = window.FrescoGame.Collision;

      this.elapsed += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.fail("Time expired before all sealed trays completed sterilization.");
        return;
      }

      let extraDryRate = 0;

      // Update each autoclave
      for (const m of this.machines) {
        const ctrl = activeControls[m.id] || {};
        m.soundCooldown = Math.max(0, m.soundCooldown - dt);
        m.overpressureCooldown = Math.max(0, m.overpressureCooldown - dt);

        if (ctrl.pump) {
          m.pressurizing = true;
          m.venting = false;
          m.valveAngle += dt * 4.8;
          if (m.soundCooldown <= 0) {
            m.soundCooldown = m.quietMode ? 0.56 : 0.4;
            this.emitNoise(m.x, m.y + 42, m.quietMode ? 96 : 165, m.quietMode ? 0.25 : 0.55, "#e6b858", "pump");
            FX.emitSteam(this.fx, m.x - 42, m.y - 40, 2, 0.7, false);
            if (Sound) Sound.pressureAdjust(m.pressure / 100, m.quietMode);
          }
        } else if (ctrl.vent) {
          m.venting = true;
          m.pressurizing = false;
          m.valveAngle -= dt * 6.2;
          if (m.soundCooldown <= 0) {
            m.soundCooldown = m.quietMode ? 0.5 : 0.36;
            this.emitNoise(m.x, m.y + 52, m.quietMode ? 128 : 230, m.quietMode ? 0.42 : 0.92, "#f07c48", "vent");
            FX.emitSteam(this.fx, m.x, m.y + 56, 5, 1.2, true, "rgba(232,240,245,0.75)");
            if (Sound) Sound.valveRelease(m.quietMode);
          }
        } else if (m.stage !== "DEPRESSURIZATION") {
          // Allow keyboard press-and-hold without turning off tray auto-heat/cool
          if (ctrl.pump === false && m.stage !== "PRESSURIZATION") m.pressurizing = false;
          if (ctrl.vent === false && m.stage !== "DEPRESSURIZATION") m.venting = false;
        }

        if (ctrl.heat) {
          m.heating = true;
          m.cooling = false;
        } else if (ctrl.cool) {
          m.cooling = true;
          m.heating = false;
        }

        const pStatus = window.FrescoGame.PressureSystem.update(m, dt);
        window.FrescoGame.TemperatureSystem.update(m, dt);

        // Overpressure hazard
        if (m.pressure >= 89) {
          extraDryRate += 1.2;
          if (m.overpressureCooldown <= 0) {
            m.overpressureCooldown = 0.75;
            FX.shake(this.fx, 4, 0.16);
            this.emitNoise(m.x, m.y + 42, 310, 1.35, "#e84a3c", "overpressure");
            FX.emitSteam(this.fx, m.x, m.y + 38, 9, 1.6, true, "rgba(255,195,180,0.82)");
            FX.emitText(this.fx, m.x, m.y - 84, "OVERPRESSURE!", "#ff7a66", 0.95);
            if (Sound) Sound.overpressure();
          }
        }

        // Sterilization cycle update
        const tray = m.assignedTrayId ? this.getTray(m.assignedTrayId) : null;
        if (tray) {
          window.FrescoGame.SterilizationSystem.update(m, tray, dt, this.levelCfg, {
            onStage: (mach, st) => {
              const nice = st.replace("_", " ");
              FX.emitText(this.fx, mach.x, mach.y - 72, nice, "#ffe8a3", 1.0);
              if (st === "DEPRESSURIZATION") {
                this.emitNoise(mach.x, mach.y + 52, mach.quietMode ? 120 : 210, mach.quietMode ? 0.38 : 0.78, "#f07c48", "depressurize");
              }
            },
            onGoodTick: (stepDt) => {
              this.score += stepDt * 35;
            },
            onComplete: (mach, completedTray) => {
              this.score += 300;
              window.FrescoGame.PlasterSystem.coolBonus(this.plaster, 8);
              FX.emitSealBurst(this.fx, mach.x, mach.y - 10, 18);
              FX.emitText(this.fx, mach.x, mach.y - 90, `${completedTray.label} Sterilized! +300`, "#ffe380", 1.45);
              if (Sound) Sound.trayComplete();
            }
          });
        } else if (pStatus === "above" && m.venting) {
          // Gentle steam release while idle
        }
      }

      // Plaster drying progression
      window.FrescoGame.PlasterSystem.update(this.plaster, dt, this.elapsed, extraDryRate, (amt) => {
        FX.emitText(this.fx, 640, 198, `Warm Drying Gust (+${amt}%)`, "#f4a466", 1.45);
        for (let i = 0; i < 16; i++) {
          this.fx.particles.push({
            x: -20 - Math.random() * 120,
            y: 95 + Math.random() * 165,
            vx: 350 + Math.random() * 150,
            vy: 15 + Math.random() * 25,
            r: 3 + Math.random() * 5,
            life: 2.0,
            maxLife: 2.0,
            color: "rgba(244,234,210,0.45)",
            isSteam: false
          });
        }
      });

      // Mist waves collide with plaster tiles
      for (let i = this.fx.mistWaves.length - 1; i >= 0; i--) {
        const mw = this.fx.mistWaves[i];
        mw.r += mw.speed * dt;
        mw.alpha = Math.max(0, 1 - mw.r / mw.maxR);
        for (let ti = 0; ti < this.plaster.tiles.length; ti++) {
          if (mw.hitTiles.has(ti)) continue;
          if (Col.mistHitsTile(mw, this.plaster.tiles[ti])) {
            mw.hitTiles.add(ti);
            this.plaster.tiles[ti].wetness = 1;
          }
        }
        if (mw.r >= mw.maxR) this.fx.mistWaves.splice(i, 1);
      }

      // Sentries & noise detection
      const maxAlert = window.FrescoGame.SentrySystem.update(
        this.sentries,
        this.fx,
        dt,
        (sentry) => {
          FX.emitText(this.fx, sentry.x, sentry.y - 78, sentry.alert >= 65 ? "!" : "?", sentry.alert >= 65 ? "#ff6854" : "#ffd166", 0.72);
          if (Sound && sentry.alert >= 50) Sound.sentryWarn();
        },
        () => {
          if (Sound && this.sentries.length > 0 && Math.random() < 0.25) Sound.footstep();
        }
      );
      this.peakAlert = Math.max(this.peakAlert, maxAlert);

      // Update artisan avatar movement
      const dx = this.artisan.targetX - this.artisan.x;
      if (Math.abs(dx) > 2) {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
        this.artisan.x += step;
        this.artisan.facing = Math.sign(dx);
        this.artisan.bob += dt * 10;
      } else {
        this.artisan.bob += dt * 2.2;
      }

      // Visual FX
      FX.update(this.fx, dt);

      // Lose conditions
      if (this.plaster.dryness >= 100) {
        this.fail("The lime plaster reached 100% critical dryness before every tray was sterilized.");
        return;
      }
      if (maxAlert >= 100) {
        this.fail("A sound-sensitive sentry detected your autoclave noise and halted the restoration.");
        return;
      }

      // Win condition: every required tray sterilized
      const allDone = this.trays.every((t) => t.status === "sterilized");
      if (allDone) {
        this.completeLevel();
      }
    },

    fail(reason) {
      this.failReason = reason;
      this.lastResult = {
        won: false,
        reason,
        score: Math.round(this.score),
        dryness: Math.round(this.plaster.dryness),
        peakAlert: Math.round(this.peakAlert),
        done: this.trays.filter((t) => t.status === "sterilized").length,
        total: this.trays.length
      };
      if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.gameOver();
      this.setState("GAME_OVER");
      if (this.onResult) this.onResult(this.lastResult);
    },

    completeLevel() {
      const timeBonus = Math.round(this.timeRemaining * 4);
      const plasterBonus = Math.round((100 - this.plaster.dryness) * 5);
      const stealthBonus = this.sentries.length > 0 ? Math.round((100 - this.peakAlert) * 4) : 150;
      const finalScore = Math.round(this.score + timeBonus + plasterBonus + stealthBonus);

      let stars = 1;
      if (this.plaster.dryness < 78 && this.peakAlert < 88) stars = 2;
      if (this.plaster.dryness < 55 && this.peakAlert < 62 && this.timeRemaining > 25) stars = 3;

      // Save progress in localStorage
      const prev = this.progress.levels[this.levelId] || { completed: false, bestScore: 0, stars: 0 };
      this.progress.levels[this.levelId] = {
        completed: true,
        bestScore: Math.max(prev.bestScore, finalScore),
        stars: Math.max(prev.stars, stars)
      };
      if (this.levelId >= this.progress.unlocked && this.levelId < 5) {
        this.progress.unlocked = this.levelId + 1;
      }
      saveProgress(this.progress);

      this.lastResult = {
        won: true,
        levelId: this.levelId,
        score: finalScore,
        stars,
        timeLeft: Math.round(this.timeRemaining),
        dryness: Math.round(this.plaster.dryness),
        peakAlert: Math.round(this.peakAlert)
      };

      const isFinalVictory = this.levelId === 5;
      if (window.FrescoGame.SoundSystem) {
        if (isFinalVictory) window.FrescoGame.SoundSystem.victory();
        else window.FrescoGame.SoundSystem.levelComplete();
      }
      this.setState(isFinalVictory ? "VICTORY" : "LEVEL_COMPLETE");
      if (this.onResult) this.onResult(this.lastResult);
    },

    resetProgress() {
      this.progress = { unlocked: 1, levels: {} };
      saveProgress(this.progress);
    },

    getHudSnapshot() {
      const done = this.trays.filter((t) => t.status === "sterilized").length;
      const alertSummary = window.FrescoGame.SentrySystem.getAlertSummary(this.sentries);
      return {
        levelId: this.levelId,
        score: Math.round(this.score),
        timeRemaining: Math.ceil(this.timeRemaining),
        traysDone: done,
        traysTotal: this.trays.length,
        dryness: this.plaster ? this.plaster.dryness : 0,
        gustTimer: this.plaster ? Math.ceil(this.plaster.gustTimer) : 0,
        gustProgress: this.plaster ? window.FrescoGame.PlasterSystem.getGustProgress(this.plaster) : 0,
        maxAlert: alertSummary.maxAlert,
        listening: alertSummary.listening,
        alerted: alertSummary.alerted
      };
    }
  };

  return engine;
})();
