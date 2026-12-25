// ui.js — Renaissance menus, level select, settings, pause, and results overlays
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.UI = (function () {
  const byId = (id) => document.getElementById(id);

  function showOnly(id) {
    [
      "menuOverlay",
      "levelSelectOverlay",
      "howToPlayOverlay",
      "settingsOverlay",
      "creditsOverlay",
      "pauseOverlay",
      "levelCompleteOverlay",
      "gameOverOverlay",
      "victoryOverlay"
    ].forEach((oid) => {
      const el = byId(oid);
      if (el) el.classList.toggle("hidden", oid !== id);
    });
  }

  return {
    init(engine) {
      const Sound = window.FrescoGame.SoundSystem;

      // Utility bar buttons
      byId("btnPauseTop").addEventListener("click", () => { Sound.buttonClick(); engine.togglePause(); });
      byId("btnRestartTop").addEventListener("click", () => { Sound.buttonClick(); engine.startLevel(engine.levelId); });
      byId("btnMuteTop").addEventListener("click", () => {
        const m = Sound.toggleMute();
        byId("btnMuteTop").textContent = m ? "✕" : "♪";
        byId("muteToggle").checked = m;
      });

      // Main Menu buttons
      byId("btnStartGame").addEventListener("click", () => {
        Sound.buttonClick();
        const startLvl = Math.min(engine.progress.unlocked, 5);
        engine.startLevel(startLvl);
      });
      byId("btnLevelSelect").addEventListener("click", () => {
        Sound.buttonClick();
        this.renderLevelSelect(engine);
        engine.setState("LEVEL_SELECT");
      });
      byId("btnHowToPlay").addEventListener("click", () => showOnly("howToPlayOverlay"));
      byId("btnSettings").addEventListener("click", () => {
        byId("volumeSlider").value = Math.round(Sound.getVolume() * 100);
        byId("volumeLabel").textContent = `${Math.round(Sound.getVolume() * 100)}%`;
        byId("muteToggle").checked = Sound.isMuted();
        try {
          const s = JSON.parse(localStorage.getItem("g1121_settings") || "{}");
          byId("quietDefaultToggle").checked = Boolean(s.quietDefault);
        } catch (_) {}
        showOnly("settingsOverlay");
      });
      byId("btnCredits").addEventListener("click", () => showOnly("creditsOverlay"));

      // Back buttons
      byId("btnLevelBack").addEventListener("click", () => engine.setState("MENU"));
      byId("btnHowBack").addEventListener("click", () => engine.setState("MENU"));
      byId("btnCreditsBack").addEventListener("click", () => engine.setState("MENU"));

      // Settings controls
      byId("volumeSlider").addEventListener("input", (e) => {
        const val = Number(e.target.value) / 100;
        Sound.setVolume(val);
        byId("volumeLabel").textContent = `${e.target.value}%`;
      });
      byId("muteToggle").addEventListener("change", (e) => {
        Sound.setMuted(e.target.checked);
        byId("btnMuteTop").textContent = e.target.checked ? "✕" : "♪";
      });
      byId("quietDefaultToggle").addEventListener("change", (e) => {
        try {
          const s = JSON.parse(localStorage.getItem("g1121_settings") || "{}");
          s.quietDefault = e.target.checked;
          localStorage.setItem("g1121_settings", JSON.stringify(s));
        } catch (_) {}
      });
      byId("btnResetProgress").addEventListener("click", () => {
        engine.resetProgress();
        this.syncMenuSummary(engine);
        byId("btnResetProgress").textContent = "Cleared!";
        setTimeout(() => { byId("btnResetProgress").textContent = "Reset Data"; }, 1200);
      });
      byId("btnSettingsBack").addEventListener("click", () => engine.setState("MENU"));

      // Pause overlay
      byId("btnResume").addEventListener("click", () => engine.setState("PLAYING"));
      byId("btnPauseRestart").addEventListener("click", () => engine.startLevel(engine.levelId));
      byId("btnPauseLevelSelect").addEventListener("click", () => {
        this.renderLevelSelect(engine);
        engine.setState("LEVEL_SELECT");
      });
      byId("btnPauseMenu").addEventListener("click", () => engine.setState("MENU"));

      // Level complete overlay
      byId("btnLcNext").addEventListener("click", () => engine.startLevel(Math.min(5, engine.levelId + 1)));
      byId("btnLcReplay").addEventListener("click", () => engine.startLevel(engine.levelId));
      byId("btnLcMenu").addEventListener("click", () => {
        this.renderLevelSelect(engine);
        engine.setState("LEVEL_SELECT");
      });

      // Game Over overlay
      byId("btnGoRetry").addEventListener("click", () => engine.startLevel(engine.levelId));
      byId("btnGoMenu").addEventListener("click", () => engine.setState("MENU"));

      // Victory overlay
      byId("btnVictoryReplay").addEventListener("click", () => {
        this.renderLevelSelect(engine);
        engine.setState("LEVEL_SELECT");
      });
      byId("btnVictoryMenu").addEventListener("click", () => engine.setState("MENU"));

      byId("btnMuteTop").textContent = Sound.isMuted() ? "✕" : "♪";
      this.syncMenuSummary(engine);
    },

    syncMenuSummary(engine) {
      const done = Object.values(engine.progress.levels).filter((l) => l.completed).length;
      byId("menuProgressSummary").textContent = `Progress saved locally · ${engine.progress.unlocked}/5 unlocked · ${done}/5 completed`;
    },

    renderLevelSelect(engine) {
      const grid = byId("levelGrid");
      grid.innerHTML = "";
      window.FrescoGame.LEVELS.forEach((lvl) => {
        const unlocked = lvl.id <= engine.progress.unlocked;
        const info = engine.progress.levels[lvl.id] || { completed: false, bestScore: 0, stars: 0 };
        const card = document.createElement("button");
        card.className = `lvl-card${unlocked ? "" : " locked"}`;
        card.disabled = !unlocked;
        const starStr = "★".repeat(info.stars) + "☆".repeat(3 - info.stars);
        card.innerHTML = `
          <span class="lvl-num">${unlocked ? lvl.id : "🔒"}</span>
          <h3>${lvl.name}</h3>
          <div class="lvl-diff">${lvl.difficulty}</div>
          <div class="lvl-stars">${starStr}</div>
          <div class="lvl-score">${info.completed ? `Best: ${info.bestScore}` : unlocked ? "Ready" : "Locked"}</div>
        `;
        if (unlocked) {
          card.addEventListener("click", () => engine.startLevel(lvl.id));
        }
        grid.appendChild(card);
      });
    },

    onStateChange(engine, state) {
      const util = byId("utilityBar");
      util.classList.toggle("hidden", state !== "PLAYING" && state !== "PAUSED");
      byId("btnPauseTop").textContent = state === "PAUSED" ? "▶" : "❚❚";

      if (state === "MENU") {
        this.syncMenuSummary(engine);
        showOnly("menuOverlay");
      } else if (state === "LEVEL_SELECT") {
        this.renderLevelSelect(engine);
        showOnly("levelSelectOverlay");
      } else if (state === "PLAYING") {
        showOnly(null);
      } else if (state === "PAUSED") {
        showOnly("pauseOverlay");
      } else if (state === "LEVEL_COMPLETE") {
        this.renderLevelComplete(engine);
        showOnly("levelCompleteOverlay");
      } else if (state === "GAME_OVER") {
        this.renderGameOver(engine);
        showOnly("gameOverOverlay");
      } else if (state === "VICTORY") {
        this.renderVictory(engine);
        showOnly("victoryOverlay");
      }
    },

    renderLevelComplete(engine) {
      const r = engine.lastResult;
      if (!r) return;
      byId("lcTitle").textContent = `${engine.levelCfg.name} Complete!`;
      byId("lcStars").textContent = "★".repeat(r.stars) + "☆".repeat(3 - r.stars);
      byId("lcStats").innerHTML = `
        <div class="stat-box"><span class="lbl">Score</span><span class="val">${r.score}</span></div>
        <div class="stat-box"><span class="lbl">Lime Dry</span><span class="val">${r.dryness}%</span></div>
        <div class="stat-box"><span class="lbl">Time Left</span><span class="val">${r.timeLeft}s</span></div>
      `;
    },

    renderGameOver(engine) {
      const r = engine.lastResult;
      if (!r) return;
      byId("goTitle").textContent = r.dryness >= 100 ? "Lime Plaster Hardened!" : r.peakAlert >= 100 ? "Sentries Awakened!" : "Time Expired!";
      byId("goReason").textContent = r.reason;
      byId("goStats").innerHTML = `
        <div class="stat-box"><span class="lbl">Trays</span><span class="val">${r.done}/${r.total}</span></div>
        <div class="stat-box"><span class="lbl">Lime Dry</span><span class="val">${r.dryness}%</span></div>
        <div class="stat-box"><span class="lbl">Peak Alert</span><span class="val">${r.peakAlert}%</span></div>
      `;
    },

    renderVictory(engine) {
      const box = byId("victorySummary");
      box.innerHTML = "";
      window.FrescoGame.LEVELS.forEach((lvl) => {
        const info = engine.progress.levels[lvl.id] || { bestScore: 0, stars: 0 };
        const div = document.createElement("div");
        div.className = "stat-box";
        div.innerHTML = `
          <span class="lbl">LVL ${lvl.id}</span>
          <span class="val">${"★".repeat(info.stars)}${"☆".repeat(3 - info.stars)}</span>
          <span class="lbl">${info.bestScore} pts</span>
        `;
        box.appendChild(div);
      });
    }
  };
})();
