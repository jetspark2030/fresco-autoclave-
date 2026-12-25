# G1121: Fresco Autoclave

A single-screen 2D HTML5 Canvas & Vanilla JavaScript cycle-driven pressure management simulation set inside Renaissance cathedral dome scaffolds.

> **Disclaimer:** All pressure (`kPa-f`), temperature (`°T`), and sterilization values use a fictional game scale designed solely for gameplay balance and entertainment — never for real-world autoclave operation.

---

## Game Description

Control plaster-mosaic autoclave networks high inside Renaissance dome scaffolds. Load sealed mosaic trays into copper autoclaves, hold both pressure and temperature inside safe green bands, re-wet drying lime plaster before it reaches critical dryness, and keep sound-sensitive sentries asleep along the central marble walkway.

## Core Mechanics

- **7-Stage Sterilization Cycle:** `PREPARATION → HEATING → PRESSURIZATION → STERILIZATION_HOLD → DEPRESSURIZATION → COOLING → COMPLETED`.
- **Dual Pressure & Temperature Simulation:** Independent real-time gauges with fictional safe bands, heating/cooling controls, draggable pressure bars, and stability indicators.
- **Sealed Tray Management:** Assign unprocessed trays to matching autoclave lanes (`South`, `West`, `Center`, `East`, or `Any`).
- **Drying Lime Plaster System:** Fresco tiles transition from `Fresh → Drying → Nearly Dry → Critical` with periodic warm drying gusts. Trigger the **Mist Cistern (`M`)** to sweep a cooling moisture wave across the dome.
- **Sound-Sensitive Sentries & Noise Propagation:** Actions emit expanding sound-ripple sprites that collide with sentry hearing radii based on distance. Toggle **Quiet Mode (`Q`)** to reduce noise when sentries walk nearby.
- **Scoring, Stars & Persistence:** Score rewards pressure/temperature stability, sealed trays, remaining time, plaster preservation, and stealth. Unlocked levels, best scores, stars, and audio preferences persist in `localStorage`.
- **Polish & Accessibility:** Live drying-gust countdown HUD indicator, golden mosaic seal burst particles, subtle button-click & quiet-mode audio cues, and keyboard focus-visible highlights.

---

## Five Playable Levels

| # | Level Name | Difficulty | Summary |
|---|------------|------------|---------|
| 1 | **The First Fresco** | Tutorial | Calm single-lane vault with 2 trays, wide safe bands, slow plaster drying, and no sentries. |
| 2 | **Split Dome Challenge** | Easy | Dual split-lane autoclaves with distinct pressure/temperature requirements and tighter timing. |
| 3 | **The Drying Plaster** | Normal | 3 trays across 2 networked autoclaves with accelerating lime-plaster drying and warm gusts. |
| 4 | **Silent Guardians** | Challenging | 2 patrolling sound-sensitive sentries on the central walkway; use Quiet Mode and careful valve timing. |
| 5 | **Master of the Fresco** | Expert | 3 networked autoclaves, 4 sealed trays, accelerating plaster gusts, and 2 fast sentries. |

---

## Controls

### Mouse
- **Click Autoclave** — Select machine
- **Click Unprocessed Tray** — Load tray into a free matching autoclave
- **Click/Hold `▲ P+` / `▼ V-`** — Pressurize or release steam (right-click vents)
- **Drag Pressure Bar** — Set pressure directly
- **Click `HEAT` / `COOL` / `QUIET`** — Toggle heating, cooling, or quiet mode
- **Click `MIST (M)` Cistern** — Re-wet drying lime plaster

### Keyboard
- `1` / `2` / `3` or `Tab` / `←` / `→` — Select autoclave
- `A` / `D` — Vent / Pump pressure
- `W` / `S` or `↑` / `↓` — Heating / Cooling
- `Space` — Smart action (load tray / start cycle / toggle pressurize or vent)
- `Q` — Toggle Quiet Mode
- `M` — Mist lime plaster
- `P` / `Esc` — Pause / Resume
- `R` — Instant restart current level
- `U` — Mute / Unmute audio

---

## Project Structure

```text
g1121-fresco-autoclave/
├── index.html           # Root entry point (1280x720 Canvas + Renaissance overlays)
├── style.css            # Responsive layout, parchment/brass UI theme
├── collision.js         # Point/circle/rect & ripple/steam/mist collision math
├── soundSystem.js       # Procedural Web Audio SFX, volume & mute persistence
├── effects.js           # Sound ripples, steam, mist waves, motes, floating text
├── pressureSystem.js    # Fictional pressure simulation (0–100 kPa-f)
├── temperatureSystem.js # Fictional temperature simulation (20–140 °T)
├── sterilization.js     # 7-stage sterilization cycle state machine
├── autoclave.js         # Autoclave & sealed tray factories and assignment
├── plasterSystem.js     # Lime plaster drying progression & gusts
├── sentrySystem.js      # Patrol AI, hearing radius, and alert states
├── levels.js            # All 5 playable level configurations
├── gameEngine.js        # Core loop state machine, scoring, localStorage saves
├── controls.js          # Unified mouse, drag, and keyboard input handler
├── ui.js                # Menu, level select, settings, pause, win/lose UI
├── game.js              # 2D Canvas renderer & requestAnimationFrame bootstrap
└── README.md            # Project documentation & deployment guide
```

---

## Local Development & Running

No build step or external packages are required.

1. Open `index.html` directly in any modern browser, **or**
2. Serve locally with any static server, e.g.:
   ```bash
   python -m http.server 8080
   # then visit http://localhost:8080
   ```

## Screenshots

Add gameplay screenshots to a `screenshots/` folder once captured:
- `screenshots/menu.png` — Renaissance Main Menu
- `screenshots/level1.png` — The First Fresco
- `screenshots/level5.png` — Master of the Fresco

---

## GitHub Repository & GitHub Pages Deployment

`git` is not installed in the sandbox environment used to generate this folder, so initialize your repository locally with these commands:

```bash
git init
git add index.html style.css && git commit -m "init: scaffold G1121 Fresco Autoclave shell and theme"
git add collision.js && git commit -m "feat: add collision detection helpers"
git add soundSystem.js && git commit -m "feat: implement procedural Web Audio sound system"
git add effects.js && git commit -m "feat: add particle, ripple, and mist wave effects"
git add pressureSystem.js && git commit -m "feat: implement fictional pressure simulation"
git add temperatureSystem.js && git commit -m "feat: implement temperature heating and cooling system"
git add sterilization.js && git commit -m "feat: add 7-stage sterilization cycle state machine"
git add autoclave.js && git commit -m "feat: create autoclave and sealed tray factories"
git add plasterSystem.js && git commit -m "feat: add drying lime plaster and gust progression"
git add sentrySystem.js && git commit -m "feat: implement sound-sensitive sentry patrol AI"
git add levels.js && git commit -m "feat: define five progressive dome scaffold levels"
git add gameEngine.js && git commit -m "feat: add game engine, scoring, and localStorage saves"
git add controls.js && git commit -m "feat: add mouse, drag, and keyboard controls"
git add ui.js && git commit -m "feat: build Renaissance menus, settings, and results UI"
git add game.js && git commit -m "feat: implement 1280x720 Canvas renderer and main loop"
git add README.md && git commit -m "docs: add README and GitHub Pages guide"
```

### Deploy to GitHub Pages
1. Push the repository to GitHub (`main` branch).
2. Open **Settings → Pages**.
3. Set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, and click **Save**.
4. All asset paths are relative (`style.css`, `*.js`), so the game works cleanly under any GitHub Pages subpath (`https://<username>.github.io/<repo>/`).

## Technologies Used
- HTML5 Canvas 2D
- Vanilla JavaScript (ES6)
- CSS3 (Responsive 16:9 viewport scaling)
- Web Audio API (procedural SFX)
- `localStorage` (level unlocks, best scores, stars, audio settings)
