// sterilization.js — 7-stage cycle-driven sterilization simulation
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.SterilizationSystem = {
  STAGES: [
    "PREPARATION",
    "HEATING",
    "PRESSURIZATION",
    "STERILIZATION_HOLD",
    "DEPRESSURIZATION",
    "COOLING",
    "COMPLETED"
  ],

  getStageIndex(stage) {
    return this.STAGES.indexOf(stage);
  },

  getStageLabel(stage) {
    const labels = {
      PREPARATION: "Preparation",
      HEATING: "Heating",
      PRESSURIZATION: "Pressurizing",
      STERILIZATION_HOLD: "Sterilizing Hold",
      DEPRESSURIZATION: "Depressurizing",
      COOLING: "Cooling",
      COMPLETED: "Completed"
    };
    return labels[stage] || stage;
  },

  update(machine, tray, dt, rules, callbacks) {
    if (!tray || tray.status === "sterilized" || tray.status === "failed") {
      machine.stage = "PREPARATION";
      return;
    }

    const pStatus = window.FrescoGame.PressureSystem.getStatus(machine);
    const tStatus = window.FrescoGame.TemperatureSystem.getStatus(machine);
    const safeBoth = pStatus === "safe" && tStatus === "safe";

    // Sync machine target bands from tray
    machine.safeMin = tray.safeMin;
    machine.safeMax = tray.safeMax;
    machine.tempMin = tray.tempMin;
    machine.tempMax = tray.tempMax;
    machine.targetPressure = (tray.safeMin + tray.safeMax) / 2;
    machine.targetTemp = (tray.tempMin + tray.tempMax) / 2;

    switch (machine.stage) {
      case "PREPARATION":
        // Auto-advance once player starts cycle or adjusts heating/pressure
        break;

      case "HEATING":
        if (machine.temperature >= tray.tempMin) {
          machine.stage = "PRESSURIZATION";
          if (callbacks.onStage) callbacks.onStage(machine, "PRESSURIZATION");
        }
        break;

      case "PRESSURIZATION":
        if (pStatus === "safe" && tStatus === "safe") {
          machine.stage = "STERILIZATION_HOLD";
          if (callbacks.onStage) callbacks.onStage(machine, "STERILIZATION_HOLD");
        }
        break;

      case "STERILIZATION_HOLD":
        if (safeBoth) {
          machine.holdElapsed += dt;
          tray.progress = Math.min(100, (machine.holdElapsed / tray.holdDuration) * 100);
          if (callbacks.onGoodTick) callbacks.onGoodTick(dt);
          if (machine.holdElapsed >= tray.holdDuration) {
            machine.stage = "DEPRESSURIZATION";
            machine.heating = false;
            machine.pressurizing = false;
            machine.venting = true;
            if (callbacks.onStage) callbacks.onStage(machine, "DEPRESSURIZATION");
          }
        } else {
          // Leaving safe band pauses or resets hold timer per level rules
          if (rules && rules.resetHoldOnLeave) {
            machine.holdElapsed = Math.max(0, machine.holdElapsed - dt * 1.6);
          }
          tray.progress = Math.min(100, (machine.holdElapsed / tray.holdDuration) * 100);
        }
        break;

      case "DEPRESSURIZATION":
        if (machine.pressure <= 22) {
          machine.venting = false;
          machine.cooling = true;
          machine.stage = "COOLING";
          if (callbacks.onStage) callbacks.onStage(machine, "COOLING");
        }
        break;

      case "COOLING":
        if (machine.temperature <= 56) {
          machine.cooling = false;
          machine.stage = "COMPLETED";
          tray.status = "sterilized";
          tray.progress = 100;
          if (callbacks.onComplete) callbacks.onComplete(machine, tray);
          machine.assignedTrayId = null;
          machine.holdElapsed = 0;
        }
        break;

      default:
        break;
    }
  }
};
