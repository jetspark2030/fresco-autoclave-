// temperatureSystem.js — Fictional game temperature simulation (20–140 °T)
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.TemperatureSystem = {
  AMBIENT: 24,
  MAX: 140,
  OVERHEAT_THRESHOLD: 122,

  getStatus(machine) {
    if (machine.temperature < machine.tempMin) return "below";
    if (machine.temperature > machine.tempMax) return "above";
    return "safe";
  },

  getNormalized(machine) {
    return Math.max(0, Math.min(1, (machine.temperature - this.AMBIENT) / (this.MAX - this.AMBIENT)));
  },

  isOverheating(machine) {
    return machine.temperature >= this.OVERHEAT_THRESHOLD;
  },

  adjust(machine, delta) {
    const rateScale = machine.quietMode ? 0.65 : 1.0;
    machine.temperature = Math.max(this.AMBIENT, Math.min(this.MAX, machine.temperature + delta * rateScale));
  },

  update(machine, dt) {
    const mult = machine.quietMode ? 0.72 : 1.0;
    if (machine.heating) {
      machine.temperature = Math.min(this.MAX, machine.temperature + machine.heatRate * mult * dt);
    } else if (machine.cooling) {
      machine.temperature = Math.max(this.AMBIENT, machine.temperature - machine.coolRate * mult * dt);
    } else if (machine.stage === "COOLING" || machine.stage === "DEPRESSURIZATION") {
      machine.temperature = Math.max(this.AMBIENT, machine.temperature - machine.coolRate * 0.62 * dt);
    } else {
      // Gentle drift back toward ambient
      const dir = machine.temperature > this.AMBIENT ? -1 : 0;
      machine.temperature = Math.max(this.AMBIENT, machine.temperature + dir * 2.2 * dt);
    }

    const status = this.getStatus(machine);
    if (status === "safe") {
      machine.tempStability = Math.min(100, machine.tempStability + dt * 25);
    } else {
      machine.tempStability = Math.max(0, machine.tempStability - dt * 15);
    }
    return status;
  }
};
