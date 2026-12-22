// game.js — Main 1280x720 Canvas renderer and requestAnimationFrame loop
(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = 1280;
  const H = 720;

  const Engine = window.FrescoGame.Engine;
  const UI = window.FrescoGame.UI;
  const Controls = window.FrescoGame.Controls;
  const Sound = window.FrescoGame.SoundSystem;
  const Pressure = window.FrescoGame.PressureSystem;
  const Temperature = window.FrescoGame.TemperatureSystem;
  const Plaster = window.FrescoGame.PlasterSystem;
  const Autoclave = window.FrescoGame.AutoclaveSystem;

  let controlsApi = null;
  let hitBoxes = [];

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawDome() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#1a324f");
    grad.addColorStop(0.3, "#2c5076");
    grad.addColorStop(0.58, "#594e43");
    grad.addColorStop(0.76, "#3a3129");
    grad.addColorStop(1, "#221c18");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Sunlit dome oculus glow
    const oculus = ctx.createRadialGradient(W / 2, 42, 10, W / 2, 160, 620);
    oculus.addColorStop(0, "rgba(255, 232, 178, 0.56)");
    oculus.addColorStop(0.38, "rgba(218, 176, 108, 0.16)");
    oculus.addColorStop(1, "rgba(20, 32, 50, 0)");
    ctx.fillStyle = oculus;
    ctx.fillRect(0, 0, W, 520);

    // Light beams
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 36, 0);
      ctx.lineTo(W / 2 + i * 190 - 70, 540);
      ctx.lineTo(W / 2 + i * 190 + 70, 540);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 238, 194, 0.045)";
      ctx.fill();
    }

    // Coffered ribs
    ctx.strokeStyle = "rgba(232, 206, 158, 0.18)";
    ctx.lineWidth = 4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 24, 0);
      ctx.quadraticCurveTo(W / 2 + i * 165, 220, W / 2 + i * 245, 530);
      ctx.stroke();
    }

    // Arch ring
    ctx.strokeStyle = "rgba(236, 219, 184, 0.25)";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(W / 2, 650, 620, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    if (Engine.plaster && Engine.plaster.gustFlash > 0) {
      ctx.fillStyle = `rgba(242, 178, 102, ${Engine.plaster.gustFlash * 0.16})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Plaster-mosaic fresco tiles
    if (Engine.plaster) {
      for (const tile of Engine.plaster.tiles) {
        ctx.save();
        ctx.translate(tile.x, tile.y);
        ctx.rotate(tile.angle);
        ctx.fillStyle = tile.color;
        roundRect(-tile.w / 2, -tile.h / 2, tile.w, tile.h, 3);
        ctx.fill();
        const dryA = Math.max(0, Math.min(0.86, 1 - tile.wetness));
        if (dryA > 0.05) {
          ctx.fillStyle = `rgba(244,236,218,${dryA})`;
          roundRect(-tile.w / 2, -tile.h / 2, tile.w, tile.h, 3);
          ctx.fill();
          ctx.strokeStyle = `rgba(110,92,72,${dryA * 0.8})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-12, -5);
          ctx.lineTo(-2, 1);
          ctx.lineTo(10, -4);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(245, 224, 168, 0.45)";
        ctx.lineWidth = 1.1;
        roundRect(-tile.w / 2, -tile.h / 2, tile.w, tile.h, 3);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Ambient dust motes
    for (const m of Engine.fx.motes) {
      ctx.fillStyle = `rgba(255, 238, 190, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawScaffoldAndWalkway() {
    // Vertical scaffold posts
    const posts = Engine.machines.length >= 3 ? [100, 445, 835, 1180] : [180, 490, 790, 1100];
    for (const px of posts) {
      ctx.fillStyle = "#4b3421";
      ctx.fillRect(px - 8, 424, 16, 120);
      ctx.strokeStyle = "#2b1c10";
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 8, 424, 16, 120);
    }

    // Main scaffold beam
    const beam = ctx.createLinearGradient(0, 420, 0, 446);
    beam.addColorStop(0, "#9c7042");
    beam.addColorStop(0.5, "#78522d");
    beam.addColorStop(1, "#4e331b");
    ctx.fillStyle = beam;
    roundRect(65, 420, W - 130, 26, 4);
    ctx.fill();
    ctx.strokeStyle = "#2b1c10";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Central marble walkway
    const walk = ctx.createLinearGradient(0, 540, 0, H);
    walk.addColorStop(0, "#8f8578");
    walk.addColorStop(0.2, "#cfc5b4");
    walk.addColorStop(0.6, "#b8ae9c");
    walk.addColorStop(1, "#6f665a");
    ctx.fillStyle = walk;
    ctx.fillRect(0, 540, W, H - 540);
    ctx.fillStyle = "#e3d9c5";
    ctx.fillRect(0, 536, W, 6);

    for (let x = 40; x < W; x += 80) {
      ctx.fillStyle = "rgba(44, 68, 92, 0.24)";
      ctx.beginPath();
      ctx.moveTo(x, 594);
      ctx.lineTo(x + 22, 608);
      ctx.lineTo(x, 622);
      ctx.lineTo(x - 22, 608);
      ctx.closePath();
      ctx.fill();
    }

    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.fillStyle = "rgba(43, 33, 24, 0.56)";
    ctx.textAlign = "center";
    ctx.fillText("CENTRAL MARBLE WALKWAY — SOUND-SENSITIVE ZONE", W / 2, H - 12);
  }

  function drawNetworkPipes() {
    for (const m of Engine.machines) {
      for (const targetId of m.connectedTo) {
        if (targetId <= m.id) continue;
        const t = Engine.getMachine(targetId);
        if (!t) continue;
        const active = m.assignedTrayId !== null || t.assignedTrayId !== null;
        ctx.strokeStyle = "#332012";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y + 8);
        ctx.lineTo(t.x, t.y + 8);
        ctx.stroke();

        ctx.strokeStyle = active ? "#e5b963" : "#7d5b2d";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y + 8);
        ctx.lineTo(t.x, t.y + 8);
        ctx.stroke();
      }
    }
  }

  function drawCistern() {
    const p = Engine.plaster;
    if (!p) return;
    const { x, y } = p.cisternPos;
    const ready = p.mistCooldown <= 0;
    const hover = controlsApi && controlsApi.getHoverId() === "cistern";
    hitBoxes.push({ id: "cistern", type: "mist", x: x - 44, y: y - 40, w: 88, h: 66 });

    ctx.save();
    ctx.translate(x, y);
    if (ready && p.dryness >= 48) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
      ctx.fillStyle = `rgba(72,196,186,${0.18 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.arc(0, -10, 44 + pulse * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#24726e";
    roundRect(-34, -32, 68, 50, 9);
    ctx.fill();
    ctx.strokeStyle = hover ? "#fff0a8" : "#d4a64c";
    ctx.lineWidth = hover ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = "#8ceae2";
    ctx.beginPath();
    ctx.ellipse(0, -30, 29, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fdf7e6";
    ctx.fillText(ready ? "MIST (M)" : `${p.mistCooldown.toFixed(1)}s`, 0, 2);
    ctx.restore();
  }

  function drawAutoclave(m) {
    const isSel = m.id === Engine.selectedMachineId;
    const vis = Autoclave.getVisualState(m);
    const pStatus = Pressure.getStatus(m);
    const tStatus = Temperature.getStatus(m);
    const tray = m.assignedTrayId ? Engine.getTray(m.assignedTrayId) : null;
    const x = m.x;
    const y = m.y;

    // Selectable vessel hitbox
    hitBoxes.push({ id: `mach-${m.id}`, type: "selectMachine", machineId: m.id, x: x - 96, y: y - 92, w: 192, h: 158 });

    ctx.save();
    ctx.translate(x, y);

    if (isSel) {
      ctx.strokeStyle = "rgba(241, 196, 83, 0.85)";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      roundRect(-114, -96, 228, 252, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Status aura
    const auraColor =
      vis === "sterilizing"
        ? "rgba(62,227,141,0.28)"
        : vis === "heating"
          ? "rgba(244,154,66,0.22)"
          : vis === "cooling"
            ? "rgba(92,205,222,0.22)"
            : m.pressure >= 89
              ? "rgba(255,80,60,0.34)"
              : null;
    if (auraColor) {
      ctx.fillStyle = auraColor;
      ctx.beginPath();
      ctx.arc(0, -6, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Copper chamber
    const cg = ctx.createLinearGradient(-56, -54, 56, 54);
    cg.addColorStop(0, "#d79850");
    cg.addColorStop(0.45, "#b56a36");
    cg.addColorStop(1, "#663419");
    ctx.fillStyle = cg;
    roundRect(-58, -56, 116, 110, 20);
    ctx.fill();
    ctx.strokeStyle = "#331a0d";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Brass straps
    ctx.fillStyle = "#d9ad54";
    ctx.fillRect(-60, -24, 120, 7);
    ctx.fillRect(-60, 24, 120, 7);

    // Dual circular gauges: Pressure (left) and Temperature (right)
    drawMiniGauge(-26, -4, 24, m.pressure, 0, 100, m.safeMin, m.safeMax, pStatus === "safe" ? "#26a868" : pStatus === "above" ? "#d94132" : "#2b2118", `${Math.round(m.pressure)}P`);
    drawMiniGauge(26, -4, 24, m.temperature, 20, 140, m.tempMin, m.tempMax, tStatus === "safe" ? "#26a868" : tStatus === "above" ? "#d94132" : "#2b2118", `${Math.round(m.temperature)}°`);

    // Stage badge header
    ctx.fillStyle = "rgba(22, 18, 14, 0.86)";
    roundRect(-84, -90, 168, 28, 6);
    ctx.fill();
    ctx.strokeStyle = vis === "sterilizing" ? "#3ee38d" : "#d4a64c";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = "700 10.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f7e8c6";
    ctx.fillText(`${m.label.toUpperCase()} · ${m.stage.replace("_", " ")}`, 0, -72);

    // Tray compartment indicator inside lower chamber
    ctx.fillStyle = tray ? tray.color : "#2f261e";
    roundRect(-42, 33, 84, 15, 4);
    ctx.fill();
    if (tray && tray.progress > 0) {
      ctx.fillStyle = "#3ee38d";
      roundRect(-41, 34, (82 * tray.progress) / 100, 13, 3);
      ctx.fill();
    }
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.fillStyle = "#fff8e8";
    ctx.fillText(tray ? `${tray.label} (${Math.round(tray.progress)}%)` : "EMPTY CHAMBER", 0, 44);

    // Handwheel spinner
    ctx.save();
    ctx.translate(-64, -2);
    ctx.rotate(m.valveAngle);
    ctx.strokeStyle = "#e5b963";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
    ctx.moveTo(0, -10); ctx.lineTo(0, 10);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Interactive Pressure Bar (draggable)
    const barX = x - 92;
    const barY = y + 66;
    const barW = 184;
    const barH = 14;
    hitBoxes.push({ id: `pbar-${m.id}`, type: "pressureBar", machineId: m.id, x: barX, y: barY - 4, w: barW, h: barH + 8 });

    ctx.fillStyle = "#181410";
    roundRect(barX, barY, barW, barH, 4);
    ctx.fill();
    ctx.fillStyle = "#26a868";
    ctx.fillRect(barX + (m.safeMin / 100) * barW, barY + 2, ((m.safeMax - m.safeMin) / 100) * barW, barH - 4);
    const markerX = barX + (m.pressure / 100) * barW;
    ctx.fillStyle = pStatus === "above" ? "#ff6854" : "#fff7dc";
    ctx.fillRect(markerX - 3, barY - 2, 6, barH + 4);

    // Control buttons row 1: PUMP / VENT / QUIET
    const r1y = y + 86;
    drawBtn(`pump-${m.id}`, "pump", m.id, x - 94, r1y, 60, 28, "▲ P+", m.pressurizing, "#235d42", "#359c6b");
    drawBtn(`vent-${m.id}`, "vent", m.id, x - 30, r1y, 60, 28, "▼ V-", m.venting, "#8c3f26", "#c95b36");
    drawBtn(`quiet-${m.id}`, "quiet", m.id, x + 34, r1y, 60, 28, m.quietMode ? "QUIET" : "LOUD", m.quietMode, "#4d463f", "#2a7f79");

    // Control buttons row 2: HEAT / COOL
    const r2y = y + 118;
    drawBtn(`heat-${m.id}`, "heat", m.id, x - 94, r2y, 92, 26, "🔥 HEAT (W)", m.heating, "#7d3c20", "#d46a30");
    drawBtn(`cool-${m.id}`, "cool", m.id, x + 2, r2y, 92, 26, "❄ COOL (S)", m.cooling, "#234f6e", "#388ab8");
  }

  function drawMiniGauge(cx, cy, r, val, min, max, safeMin, safeMax, needleColor, text) {
    ctx.fillStyle = "#f8f0dc";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d561c";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const sA = Math.PI * 0.75;
    const span = Math.PI * 1.5;
    const a1 = sA + ((safeMin - min) / (max - min)) * span;
    const a2 = sA + ((safeMax - min) / (max - min)) * span;
    ctx.strokeStyle = "rgba(80,70,60,0.22)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, sA, sA + span);
    ctx.stroke();
    ctx.strokeStyle = "#26a868";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, a1, a2);
    ctx.stroke();

    const norm = Math.max(0, Math.min(1, (val - min) / (max - min)));
    const na = sA + norm * span;
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * (r - 6), cy + Math.sin(na) * (r - 6));
    ctx.stroke();

    ctx.font = "700 8.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#2b2118";
    ctx.fillText(text, cx, cy + r - 8);
  }

  function drawBtn(id, type, machineId, x, y, w, h, label, active, baseCol, actCol) {
    const hover = controlsApi && controlsApi.getHoverId() === id;
    hitBoxes.push({ id, type, machineId, x, y, w, h });
    ctx.fillStyle = active ? actCol : baseCol;
    roundRect(x, y, w, h, 5);
    ctx.fill();
    ctx.strokeStyle = active ? "#fff2bf" : hover ? "#f1c453" : "#d4a64c";
    ctx.lineWidth = hover || active ? 2.2 : 1.4;
    ctx.stroke();
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fdf6e6";
    ctx.fillText(label, x + w / 2, y + h / 2 + 3.5);
  }

  function drawTrayShelf() {
    const trays = Engine.trays;
    const totalW = trays.length * 162 + (trays.length - 1) * 12;
    let sx = W / 2 - totalW / 2;
    const sy = 472;

    trays.forEach((t) => {
      const clickable = t.status === "unprocessed";
      if (clickable) {
        hitBoxes.push({ id: `tray-${t.id}`, type: "tray", trayId: t.id, x: sx, y: sy, w: 162, h: 56 });
      }
      const hover = controlsApi && controlsApi.getHoverId() === `tray-${t.id}`;
      ctx.fillStyle =
        t.status === "sterilized"
          ? "#2c5e42"
          : t.status === "processing"
            ? "#2d4c70"
            : "#47372a";
      roundRect(sx, sy, 162, 56, 8);
      ctx.fill();
      ctx.strokeStyle = t.status === "sterilized" ? "#f1c453" : hover ? "#fff0a8" : "#c28e3a";
      ctx.lineWidth = hover ? 2.6 : 1.8;
      ctx.stroke();

      // Color swatch badge
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.arc(sx + 20, sy + 28, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f1c453";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.fillStyle = "#fdf6e6";
      ctx.fillText(t.label, sx + 38, sy + 21);

      ctx.font = "600 9.5px system-ui, sans-serif";
      ctx.fillStyle = t.status === "sterilized" ? "#a6f5c2" : "#dfd0b2";
      const sub =
        t.status === "sterilized"
          ? "✓ STERILIZED"
          : t.status === "processing"
            ? `CYCLE ${Math.round(t.progress)}%`
            : `${t.safeMin}-${t.safeMax}P · ${t.tempMin}-${t.tempMax}°`;
      ctx.fillText(sub, sx + 38, sy + 36);

      if (clickable) {
        ctx.fillStyle = "#f0ca72";
        ctx.fillText(`CLICK TO LOAD (${t.lane})`, sx + 38, sy + 49);
      }

      sx += 174;
    });
  }

  function drawArtisan() {
    const a = Engine.artisan;
    const bob = Math.sin(a.bob) * 2;
    ctx.save();
    ctx.translate(a.x, a.y + bob);
    ctx.scale(a.facing, 1);
    ctx.fillStyle = "#2d5a84";
    roundRect(-8, -8, 16, 20, 4);
    ctx.fill();
    ctx.fillStyle = "#efe2c4";
    ctx.fillRect(-4, -2, 8, 14);
    ctx.fillStyle = "#e6be98";
    ctx.beginPath();
    ctx.arc(0, -15, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a3472c";
    ctx.beginPath();
    ctx.ellipse(-1, -21, 9, 4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSentries() {
    for (const s of Engine.sentries) {
      ctx.save();
      ctx.translate(s.x, s.y);

      // Hearing radius
      ctx.strokeStyle =
        s.state === "alerted"
          ? "rgba(255,86,66,0.55)"
          : s.state === "listening"
            ? "rgba(255,204,84,0.42)"
            : "rgba(180,198,220,0.22)";
      ctx.lineWidth = s.flashTimer > 0 ? 3 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(0, -4, s.hearRadius, s.hearRadius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Lantern glow
      const lx = s.facing * 26;
      const glow = ctx.createRadialGradient(lx, -24, 4, lx + s.facing * 24, -24, s.lanternRange * 0.65);
      glow.addColorStop(0, "rgba(255,214,112,0.38)");
      glow.addColorStop(1, "rgba(255,190,80,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, -24, s.lanternRange * 0.56, 0, Math.PI * 2);
      ctx.fill();

      // Cloak & hood
      const sway = Math.sin(s.walkPhase) * 2.2;
      ctx.fillStyle = s.state === "alerted" ? "#6e2620" : "#2f333d";
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(-10, -42 + sway);
      ctx.lineTo(10, -42 + sway);
      ctx.lineTo(15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -46 + sway, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.state === "alerted" ? "#ff7759" : "#ffe08c";
      ctx.beginPath();
      ctx.arc(s.facing * 5, -47 + sway, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Lantern
      ctx.fillStyle = "#ffdf7e";
      ctx.beginPath();
      ctx.arc(lx, -24 + sway * 0.4, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Alert bar
      if (s.alert > 1) {
        ctx.fillStyle = "rgba(20,18,16,0.8)";
        roundRect(-27, -72, 54, 9, 4);
        ctx.fill();
        ctx.fillStyle = s.alert >= 65 ? "#ff5c4a" : s.alert >= 25 ? "#f5be4f" : "#67c79b";
        roundRect(-26, -71, (52 * s.alert) / 100, 7, 3);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawEffects() {
    for (const rp of Engine.fx.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha * 0.85;
      ctx.lineWidth = rp.intensity > 0.8 ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const mw of Engine.fx.mistWaves) {
      ctx.save();
      ctx.strokeStyle = "#76ece2";
      ctx.globalAlpha = mw.alpha * 0.72;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(mw.x, mw.y, mw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of Engine.fx.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const ft of Engine.fx.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "700 14.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(18,14,10,0.75)";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawHUD() {
    if (!Engine.levelCfg) return;
    const done = Engine.trays.filter((t) => t.status === "sterilized").length;
    const total = Engine.trays.length;
    const dry = Engine.plaster ? Engine.plaster.dryness : 0;
    const cond = Plaster.getCondition(dry);
    const maxAlert = Engine.sentries.reduce((m, s) => Math.max(m, s.alert), 0);

    ctx.fillStyle = "rgba(22, 18, 14, 0.86)";
    roundRect(14, 10, 1110, 50, 8);
    ctx.fill();
    ctx.strokeStyle = "#c28e3a";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = "700 13.5px Georgia, serif";
    ctx.fillStyle = "#f7eed6";
    ctx.fillText(`LVL ${Engine.levelCfg.id} · ${Engine.levelCfg.name}`, 28, 30);
    ctx.font = "600 10.5px system-ui, sans-serif";
    ctx.fillStyle = "#d9b975";
    ctx.fillText(`SCORE: ${Math.round(Engine.score)} · TIME: ${Math.ceil(Engine.timeRemaining)}s`, 28, 47);

    hudBar(295, 20, 140, "TRAYS", `${done}/${total}`, done / Math.max(1, total), "#f1c453");
    hudBar(465, 20, 205, `PLASTER (${cond.toUpperCase()})`, `${Math.round(dry)}%`, dry / 100, dry >= 80 ? "#ff6854" : dry >= 55 ? "#f2b84b" : "#4ec4b8");
    hudBar(700, 20, 180, "SENTRY ALERT", `${Math.round(maxAlert)}%`, maxAlert / 100, maxAlert >= 65 ? "#ff5c4a" : maxAlert >= 25 ? "#f5be4f" : "#62c997");
    hudBar(910, 20, 190, "NETWORK", `${Engine.machines.length} NODES`, 1, "#d4a64c");

    // Subtle objective ribbon
    if (Engine.state === "PLAYING") {
      ctx.fillStyle = "rgba(22,18,14,0.72)";
      roundRect(W / 2 - 330, 68, 660, 24, 6);
      ctx.fill();
      ctx.font = "600 11.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff1c9";
      ctx.fillText(Engine.levelCfg.objectiveText, W / 2, 84);
    }
  }

  function hudBar(x, y, w, label, valText, frac, color) {
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#d9ccb0";
    ctx.fillText(label, x, y + 6);
    ctx.textAlign = "right";
    ctx.fillStyle = color;
    ctx.fillText(valText, x + w, y + 6);
    ctx.fillStyle = "#120f0c";
    roundRect(x, y + 12, w, 11, 4);
    ctx.fill();
    const fw = Math.max(0, (w - 2) * Math.max(0, Math.min(1, frac)));
    if (fw > 1) {
      ctx.fillStyle = color;
      roundRect(x + 1, y + 13, fw, 9, 3);
      ctx.fill();
    }
  }

  function render() {
    hitBoxes = [];
    ctx.save();
    if (Engine.fx.shakeTime > 0) {
      const m = Engine.fx.shakeMag;
      ctx.translate((Math.random() - 0.5) * 2 * m, (Math.random() - 0.5) * 2 * m);
    }
    drawDome();
    drawScaffoldAndWalkway();
    drawNetworkPipes();
    drawCistern();
    for (const m of Engine.machines) drawAutoclave(m);
    drawTrayShelf();
    drawArtisan();
    drawSentries();
    drawEffects();
    drawHUD();
    ctx.restore();
    if (controlsApi) controlsApi.setHitBoxes(hitBoxes);
  }

  // Wire Engine, UI, and Controls
  Engine.init({
    onStateChange: (state) => {
      if (state !== "PLAYING" && controlsApi) controlsApi.clear();
      UI.onStateChange(Engine, state);
    },
    onResult: () => {}
  });
  UI.init(Engine);
  controlsApi = Controls.init(
    canvas,
    Engine,
    () => Engine.togglePause(),
    () => Engine.startLevel(Engine.levelId),
    () => {
      const m = Sound.toggleMute();
      document.getElementById("btnMuteTop").textContent = m ? "✕" : "♪";
    }
  );
  UI.onStateChange(Engine, Engine.state);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    Engine.update(dt, controlsApi ? controlsApi.getActiveControls() : {});
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
