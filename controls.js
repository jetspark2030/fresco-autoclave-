// controls.js — Unified mouse, drag, touch, and keyboard input handling
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.Controls = {
  init(canvas, engine, onTogglePause, onRestart, onMute) {
    const keys = new Set();
    let hitBoxes = [];
    let hoverId = null;
    let pointerDown = false;
    let activeHold = null; // { type, machineId }
    let dragPressure = null; // { machineId, x, w }

    function toCanvas(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * 1280,
        y: ((clientY - rect.top) / rect.height) * 720
      };
    }

    function findHit(px, py) {
      for (let i = hitBoxes.length - 1; i >= 0; i--) {
        const hb = hitBoxes[i];
        if (window.FrescoGame.Collision.pointInRect(px, py, hb)) return hb;
      }
      return null;
    }

    canvas.addEventListener("mousemove", (e) => {
      const pt = toCanvas(e.clientX, e.clientY);
      const hb = findHit(pt.x, pt.y);
      hoverId = hb ? hb.id : null;

      if (pointerDown && dragPressure && engine.state === "PLAYING") {
        const norm = Math.max(0, Math.min(1, (pt.x - dragPressure.x) / dragPressure.w));
        engine.setMachinePressureDirect(dragPressure.machineId, norm * 100);
      }
    });

    canvas.addEventListener("mousedown", (e) => {
      if (engine.state !== "PLAYING") return;
      if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.unlock();
      const pt = toCanvas(e.clientX, e.clientY);
      const hb = findHit(pt.x, pt.y);
      if (!hb) return;

      pointerDown = true;

      if (hb.type === "selectMachine") {
        engine.selectMachine(hb.machineId);
      } else if (hb.type === "tray") {
        engine.clickTray(hb.trayId);
      } else if (hb.type === "mist") {
        engine.triggerMist();
      } else if (hb.type === "quiet") {
        engine.toggleQuiet(hb.machineId);
      } else if (hb.type === "heat") {
        engine.toggleHeat(hb.machineId);
      } else if (hb.type === "cool") {
        engine.toggleCool(hb.machineId);
      } else if (hb.type === "pressureBar") {
        engine.selectMachine(hb.machineId);
        dragPressure = { machineId: hb.machineId, x: hb.x, w: hb.w };
        const norm = Math.max(0, Math.min(1, (pt.x - hb.x) / hb.w));
        engine.setMachinePressureDirect(hb.machineId, norm * 100);
      } else if (hb.type === "pump" || hb.type === "vent") {
        engine.selectMachine(hb.machineId);
        activeHold = { type: e.button === 2 ? "vent" : hb.type, machineId: hb.machineId };
      }
    });

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("mouseup", () => {
      pointerDown = false;
      activeHold = null;
      dragPressure = null;
    });

    window.addEventListener("keydown", (e) => {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) {
        e.preventDefault();
      }
      if (window.FrescoGame.SoundSystem) window.FrescoGame.SoundSystem.unlock();

      if (e.code === "KeyP" || e.code === "Escape") {
        onTogglePause();
        return;
      }
      if (e.code === "KeyR" && (engine.state === "PLAYING" || engine.state === "PAUSED" || engine.state === "GAME_OVER" || engine.state === "LEVEL_COMPLETE")) {
        onRestart();
        return;
      }
      if (e.code === "KeyU") {
        onMute();
        return;
      }
      if (engine.state !== "PLAYING") return;

      if (e.code === "KeyM") { engine.triggerMist(); return; }
      if (e.code === "KeyQ") { engine.toggleQuiet(engine.selectedMachineId); return; }
      if (e.code === "Digit1") { engine.selectMachine(0); return; }
      if (e.code === "Digit2") { engine.selectMachine(1); return; }
      if (e.code === "Digit3") { engine.selectMachine(2); return; }
      if (e.code === "Tab" || e.code === "ArrowLeft" || e.code === "ArrowRight") {
        const dir = e.code === "ArrowLeft" ? -1 : 1;
        engine.cycleSelectedMachine(dir);
        return;
      }
      if (e.code === "Space") {
        engine.smartAction();
        return;
      }
      keys.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      keys.delete(e.code);
    });

    return {
      setHitBoxes(boxes) { hitBoxes = boxes; },
      getHoverId: () => hoverId,
      getActiveControls() {
        const map = {};
        if (engine.state !== "PLAYING") return map;

        const selId = engine.selectedMachineId;
        map[selId] = { pump: false, vent: false, heat: false, cool: false };

        if (keys.has("KeyD")) map[selId].pump = true;
        if (keys.has("KeyA")) map[selId].vent = true;
        if (keys.has("KeyW") || keys.has("ArrowUp")) map[selId].heat = true;
        if (keys.has("KeyS") || keys.has("ArrowDown")) map[selId].cool = true;

        if (pointerDown && activeHold) {
          if (!map[activeHold.machineId]) map[activeHold.machineId] = { pump: false, vent: false, heat: false, cool: false };
          map[activeHold.machineId][activeHold.type] = true;
        }
        return map;
      },
      clear() {
        keys.clear();
        pointerDown = false;
        activeHold = null;
        dragPressure = null;
      }
    };
  }
};
