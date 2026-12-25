// pressureSystem.js — Fictional game pressure simulation (0–100 kPa-f)
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.PressureSystem = {
  MIN: 0,
  MAX: 100,
  OVERPRESSURE_THRESHOLD: 89,

  getStatus(machine) {
    if (machine.pressure < machine.safeMin) return "below";
    if (machine.pressure > machine.safeMax) return "above";
    return "safe";
  },

  getNormalized(machine) {
    return Math.max(0, Math.min(1, (machine.pressure - this.MIN) / (this.MAX - this.MIN)));
  },

  isOverpressure(machine) {
    return machine.pressure >= this.OVERPRESSURE_THRESHOLD;
  },

  adjust(machine, delta) {
    const rateScale = machine.quietMode ? 0.58 : 1.0;
    machine.pressure = Math.max(this.MIN, Math.min(this.MAX, machine.pressure + delta * rateScale));
    machine.stability = Math.max(0, machine.stability - Math.abs(delta) * 0.4);
  },

  update(machine, dt) {
    const active = machine.assignedTrayId !== null;
    if (active && machine.stage === "PRESSURIZATION") {
      // Gently drifts toward target pressure only when pressurize valve is toggled
      if (machine.pressurizing) {
        const mult = machine.quietMode ? 0.62 : 1.0;
        machine.pressure = Math.min(this.MAX, machine.pressure + machine.pressureIncRate * mult * dt);
      } else {
        machine.pressure = Math.max(this.MIN, machine.pressure - machine.pressureDecRate * 0.35 * dt);
      }
    } else if (active && machine.stage === "DEPRESSURIZATION") {
      const mult = machine.quietMode ? 0.72 : 1.25;
      machine.pressure = Math.max(this.MIN, machine.pressure - machine.pressureDecRate * mult * dt);
    } else if (machine.pressurizing) {
      const mult = machine.quietMode ? 0.62 : 1.0;
      machine.pressure = Math.min(this.MAX, machine.pressure + machine.pressureIncRate * mult * dt);
    } else if (machine.venting) {
      const mult = machine.quietMode ? 0.72 : 1.25;
      machine.pressure = Math.max(this.MIN, machine.pressure - machine.pressureDecRate * mult * dt);
    } else {
      // Natural slow bleed toward ambient
      const bleed = machine.stage === "STERILIZATION_HOLD" ? 1.8 : 2.6;
      machine.pressure = Math.max(this.MIN, machine.pressure - bleed * dt);
    }

    // Smooth stability indicator
    const status = this.getStatus(machine);
    if (status === "safe") {
      machine.stability = Math.min(100, machine.stability + dt * 28);
    } else {
      machine.stability = Math.max(0, machine.stability - dt * 16);
    }
    return status;
  }
};
