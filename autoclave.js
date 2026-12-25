// autoclave.js — Plaster-mosaic autoclave machine factory and network helpers
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.AutoclaveSystem = {
  createMachine(cfg, quietDefault) {
    return {
      id: cfg.id,
      label: cfg.label,
      lane: cfg.lane || "Main",
      x: cfg.x,
      y: cfg.y,
      pressure: cfg.startPressure !== undefined ? cfg.startPressure : 18,
      targetPressure: 55,
      safeMin: cfg.safeMin || 40,
      safeMax: cfg.safeMax || 68,
      pressureIncRate: cfg.pressureIncRate || 28,
      pressureDecRate: cfg.pressureDecRate || 32,
      stability: 60,

      temperature: cfg.startTemp !== undefined ? cfg.startTemp : 30,
      targetTemp: 82,
      tempMin: cfg.tempMin || 72,
      tempMax: cfg.tempMax || 96,
      heatRate: cfg.heatRate || 24,
      coolRate: cfg.coolRate || 26,
      tempStability: 60,

      heating: false,
      cooling: false,
      pressurizing: false,
      venting: false,
      quietMode: Boolean(quietDefault),
      stage: "PREPARATION",
      assignedTrayId: null,
      holdElapsed: 0,
      valveAngle: 0,
      soundCooldown: 0,
      overpressureCooldown: 0,
      connectedTo: cfg.connectedTo || []
    };
  },

  createTray(cfg, index) {
    return {
      id: cfg.id || `T-${index + 1}`,
      label: cfg.label || `Tray ${index + 1}`,
      lane: cfg.lane || "Any",
      status: "unprocessed", // unprocessed | processing | sterilized | failed
      safeMin: cfg.safeMin,
      safeMax: cfg.safeMax,
      tempMin: cfg.tempMin,
      tempMax: cfg.tempMax,
      holdDuration: cfg.holdDuration || 5.0,
      assignedAutoclaveId: null,
      progress: 0,
      color: cfg.color || ["#23476b", "#b54f30", "#2a7f79", "#c28e3a"][index % 4]
    };
  },

  assignTray(machine, tray) {
    if (!machine || !tray) return false;
    if (machine.assignedTrayId !== null) return false;
    if (tray.status !== "unprocessed") return false;
    machine.assignedTrayId = tray.id;
    machine.holdElapsed = 0;
    machine.stage = "HEATING";
    machine.heating = true;
    machine.cooling = false;
    machine.pressurizing = true;
    machine.venting = false;
    machine.safeMin = tray.safeMin;
    machine.safeMax = tray.safeMax;
    machine.tempMin = tray.tempMin;
    machine.tempMax = tray.tempMax;
    machine.targetPressure = (tray.safeMin + tray.safeMax) / 2;
    machine.targetTemp = (tray.tempMin + tray.tempMax) / 2;
    tray.assignedAutoclaveId = machine.id;
    tray.status = "processing";
    tray.progress = 0;
    return true;
  },

  getVisualState(machine) {
    if (machine.stage === "STERILIZATION_HOLD") return "sterilizing";
    if (machine.stage === "DEPRESSURIZATION" || machine.venting) return "depressurizing";
    if (machine.stage === "COOLING" || machine.cooling) return "cooling";
    if (machine.stage === "PRESSURIZATION" || machine.pressurizing) return "pressurizing";
    if (machine.stage === "HEATING" || machine.heating) return "heating";
    return "idle";
  },

  getMachineSummary(machine) {
    return {
      id: machine.id,
      label: machine.label,
      stage: machine.stage,
      visualState: this.getVisualState(machine),
      pressure: Math.round(machine.pressure),
      temperature: Math.round(machine.temperature),
      quietMode: machine.quietMode,
      busy: machine.assignedTrayId !== null
    };
  }
};
