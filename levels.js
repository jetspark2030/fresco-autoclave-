// levels.js — Five fully playable Renaissance dome scaffold levels
window.FrescoGame = window.FrescoGame || {};

window.FrescoGame.LEVELS = [
  {
    id: 1,
    name: "The First Fresco",
    difficulty: "Tutorial",
    timeLimit: 180,
    plasterDryRate: 0.42,
    plasterAccel: 0.05,
    gustInterval: 30,
    gustAmount: 3,
    mistCooldown: 5.5,
    mistAmount: 24,
    resetHoldOnLeave: false,
    cisternPos: { x: 240, y: 404 },
    objectiveText: "Assign both trays, hold pressure & temperature in green bands to complete both cycles.",
    machines: [
      { id: 0, label: "South Vault", lane: "South", x: 640, y: 315, safeMin: 36, safeMax: 72, tempMin: 70, tempMax: 100, startPressure: 20, startTemp: 40, connectedTo: [] }
    ],
    trays: [
      { id: "T-1", label: "Halo Mosaic", lane: "South", safeMin: 36, safeMax: 72, tempMin: 70, tempMax: 100, holdDuration: 4.5, color: "#1f4469" },
      { id: "T-2", label: "Gold Leaf Tile", lane: "South", safeMin: 40, safeMax: 74, tempMin: 74, tempMax: 104, holdDuration: 5.0, color: "#c28e3a" }
    ],
    sentries: []
  },
  {
    id: 2,
    name: "Split Dome Challenge",
    difficulty: "Easy",
    timeLimit: 170,
    plasterDryRate: 0.68,
    plasterAccel: 0.12,
    gustInterval: 22,
    gustAmount: 4.5,
    mistCooldown: 6.5,
    mistAmount: 22,
    resetHoldOnLeave: false,
    cisternPos: { x: 640, y: 422 },
    objectiveText: "Operate both split-lane autoclaves with different pressure bands simultaneously.",
    machines: [
      { id: 0, label: "West Vault", lane: "West", x: 350, y: 315, safeMin: 38, safeMax: 64, tempMin: 74, tempMax: 98, startPressure: 22, startTemp: 42, connectedTo: [1] },
      { id: 1, label: "East Vault", lane: "East", x: 930, y: 315, safeMin: 50, safeMax: 76, tempMin: 78, tempMax: 106, startPressure: 24, startTemp: 45, connectedTo: [0] }
    ],
    trays: [
      { id: "W-1", label: "Azure Medallion", lane: "West", safeMin: 38, safeMax: 64, tempMin: 74, tempMax: 98, holdDuration: 5.5, color: "#1f4469" },
      { id: "E-1", label: "Terracotta Arch", lane: "East", safeMin: 50, safeMax: 76, tempMin: 78, tempMax: 106, holdDuration: 5.5, color: "#b54f30" }
    ],
    sentries: []
  },
  {
    id: 3,
    name: "The Drying Plaster",
    difficulty: "Normal",
    timeLimit: 165,
    plasterDryRate: 1.05,
    plasterAccel: 0.35,
    gustInterval: 15,
    gustAmount: 6.5,
    mistCooldown: 6.8,
    mistAmount: 24,
    resetHoldOnLeave: true,
    cisternPos: { x: 640, y: 422 },
    objectiveText: "Sterilize 3 trays before accelerating lime plaster gusts reach 100% critical dryness.",
    machines: [
      { id: 0, label: "West Vault", lane: "West", x: 350, y: 315, safeMin: 40, safeMax: 66, tempMin: 76, tempMax: 100, startPressure: 25, startTemp: 44, connectedTo: [1] },
      { id: 1, label: "East Vault", lane: "East", x: 930, y: 315, safeMin: 48, safeMax: 74, tempMin: 80, tempMax: 104, startPressure: 28, startTemp: 46, connectedTo: [0] }
    ],
    trays: [
      { id: "P-1", label: "Ochre Border", lane: "Any", safeMin: 40, safeMax: 66, tempMin: 76, tempMax: 100, holdDuration: 5.0, color: "#c28e3a" },
      { id: "P-2", label: "Verdigris Cupola", lane: "Any", safeMin: 48, safeMax: 74, tempMin: 80, tempMax: 104, holdDuration: 5.0, color: "#2a7f79" },
      { id: "P-3", label: "Oculus Crest", lane: "Any", safeMin: 44, safeMax: 70, tempMin: 78, tempMax: 102, holdDuration: 5.5, color: "#1f4469" }
    ],
    sentries: []
  },
  {
    id: 4,
    name: "Silent Guardians",
    difficulty: "Challenging",
    timeLimit: 185,
    plasterDryRate: 0.85,
    plasterAccel: 0.22,
    gustInterval: 18,
    gustAmount: 5,
    mistCooldown: 6.5,
    mistAmount: 22,
    resetHoldOnLeave: true,
    cisternPos: { x: 640, y: 422 },
    objectiveText: "Use Quiet Mode (Q) and time valve releases between patrolling sentries on the walkway.",
    machines: [
      { id: 0, label: "West Vault", lane: "West", x: 350, y: 315, safeMin: 42, safeMax: 68, tempMin: 76, tempMax: 100, startPressure: 24, startTemp: 40, connectedTo: [1] },
      { id: 1, label: "East Vault", lane: "East", x: 930, y: 315, safeMin: 46, safeMax: 72, tempMin: 78, tempMax: 104, startPressure: 26, startTemp: 42, connectedTo: [0] }
    ],
    trays: [
      { id: "S-1", label: "Choir Rosette", lane: "Any", safeMin: 42, safeMax: 68, tempMin: 76, tempMax: 100, holdDuration: 5.0, color: "#1f4469" },
      { id: "S-2", label: "Marble Relief", lane: "Any", safeMin: 46, safeMax: 72, tempMin: 78, tempMax: 104, holdDuration: 5.0, color: "#b54f30" },
      { id: "S-3", label: "Vault Keypiece", lane: "Any", safeMin: 44, safeMax: 70, tempMin: 76, tempMax: 102, holdDuration: 5.5, color: "#2a7f79" }
    ],
    sentries: [
      { name: "North Guard", x: 240, y: 590, minX: 140, maxX: 1140, speed: 78, dir: 1, hearRadius: 122, lanternRange: 110, alertDecay: 8.5, alertGainScale: 0.95 },
      { name: "South Guard", x: 1020, y: 632, minX: 140, maxX: 1140, speed: 66, dir: -1, hearRadius: 118, lanternRange: 106, alertDecay: 9, alertGainScale: 0.9 }
    ]
  },
  {
    id: 5,
    name: "Master of the Fresco",
    difficulty: "Expert",
    timeLimit: 200,
    plasterDryRate: 1.15,
    plasterAccel: 0.32,
    gustInterval: 14,
    gustAmount: 6,
    mistCooldown: 7.0,
    mistAmount: 24,
    resetHoldOnLeave: true,
    cisternPos: { x: 640, y: 424 },
    objectiveText: "Master all 3 networked autoclaves to seal 4 trays before plaster hardens or sentries wake.",
    machines: [
      { id: 0, label: "West Vault", lane: "West", x: 245, y: 315, safeMin: 38, safeMax: 62, tempMin: 74, tempMax: 98, startPressure: 22, startTemp: 40, connectedTo: [1] },
      { id: 1, label: "Crown Vault", lane: "Center", x: 640, y: 295, safeMin: 46, safeMax: 70, tempMin: 80, tempMax: 104, startPressure: 24, startTemp: 44, connectedTo: [0, 2] },
      { id: 2, label: "East Vault", lane: "East", x: 1035, y: 315, safeMin: 52, safeMax: 76, tempMin: 82, tempMax: 106, startPressure: 28, startTemp: 46, connectedTo: [1] }
    ],
    trays: [
      { id: "M-1", label: "Seraph Wing", lane: "Any", safeMin: 38, safeMax: 62, tempMin: 74, tempMax: 98, holdDuration: 5.0, color: "#1f4469" },
      { id: "M-2", label: "Sunburst Ring", lane: "Any", safeMin: 46, safeMax: 70, tempMin: 80, tempMax: 104, holdDuration: 5.0, color: "#c28e3a" },
      { id: "M-3", label: "Cardinal Seal", lane: "Any", safeMin: 52, safeMax: 76, tempMin: 82, tempMax: 106, holdDuration: 5.5, color: "#b54f30" },
      { id: "M-4", label: "Grand Oculus", lane: "Any", safeMin: 44, safeMax: 68, tempMin: 78, tempMax: 102, holdDuration: 5.5, color: "#2a7f79" }
    ],
    sentries: [
      { name: "West Warden", x: 200, y: 588, minX: 120, maxX: 1160, speed: 92, dir: 1, hearRadius: 124, lanternRange: 112, alertDecay: 8, alertGainScale: 1.0 },
      { name: "East Warden", x: 1080, y: 632, minX: 120, maxX: 1160, speed: 80, dir: -1, hearRadius: 124, lanternRange: 112, alertDecay: 8, alertGainScale: 1.0 }
    ]
  }
];

window.FrescoGame.getLevelById = function (id) {
  return window.FrescoGame.LEVELS.find((l) => l.id === id) || window.FrescoGame.LEVELS[0];
};

window.FrescoGame.getTotalTraysCount = function () {
  return window.FrescoGame.LEVELS.reduce((sum, l) => sum + l.trays.length, 0);
};
