(function () {
  let canvas = null;
  let ctx = null;
  let width = 1;
  let height = 1;
  let flakes = [];
  let particles = [];
  let bolts = [];
  let rings = [];
  let projectiles = [];
  let slashes = [];
  let beams = [];
  let clouds = [];
  let breathCones = [];
  let flashes = [];
  let ambientMist = [];
  let ambientEmbers = [];
  let festiveMode = false;
  let rafId = null;

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initSnow() {
    flakes = [];
    for (let i = 0; i < 64; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.3,
        vy: 18 + Math.random() * 34,
        vx: -10 + Math.random() * 20,
        a: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function addFlash(color, alpha = 0.28, dur = 0.28) {
    flashes.push({ color, alpha, life: dur, maxLife: dur });
  }

  function spawnParticles(x, y, count, colors, speedMin, speedMax, gravity = 90, sizeMax = 6) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (gravity > 0 ? 45 : 0),
        gravity,
        life: 0.45 + Math.random() * 0.65,
        maxLife: 1.1,
        r: 2.2 + Math.random() * sizeMax,
        color: colors[i % colors.length]
      });
    }
  }

  function spawnCloud(x, y, maxR, colorInner, colorOuter, dur = 0.55) {
    clouds.push({ x, y, r: 12, maxR, colorInner, colorOuter, life: dur, maxLife: dur });
  }

  function impactBurst(type, x, y, isCrit = false) {
    const sc = isCrit ? 1.45 : 1.0;

    if (type === "lightning") {
      addFlash("#38bdf8", isCrit ? 0.36 : 0.24, 0.26);
      spawnCloud(x, y, 115 * sc, "rgba(224,242,254,0.95)", "rgba(56,189,248,0)", 0.42);
      rings.push({ x, y, r: 10, maxR: 120 * sc, life: 0.48, color: "#7dd3fc", lw: 5 });
      spawnParticles(x, y, Math.round(42 * sc), ["#ffffff", "#bae6fd", "#38bdf8", "#fde047"], 90, 310, 15, 5.5);
    } else if (type === "fire") {
      addFlash("#f97316", isCrit ? 0.38 : 0.26, 0.36);
      spawnCloud(x, y, 145 * sc, "rgba(254,240,138,0.98)", "rgba(239,68,68,0)", 0.62);
      spawnCloud(x - 24, y - 16, 95 * sc, "rgba(251,146,60,0.85)", "rgba(220,38,38,0)", 0.55);
      spawnCloud(x + 26, y + 12, 95 * sc, "rgba(251,146,60,0.85)", "rgba(220,38,38,0)", 0.55);
      rings.push({ x, y, r: 12, maxR: 155 * sc, life: 0.58, color: "#fb923c", lw: 6 });
      spawnParticles(x, y, Math.round(62 * sc), ["#ffffff", "#fef08a", "#fb923c", "#ef4444"], 80, 320, -45, 7);
    } else if (type === "holy") {
      addFlash("#facc15", isCrit ? 0.38 : 0.25, 0.34);
      beams.push({ x, y: y + 40, width: 86 * sc, life: 0.52, maxLife: 0.52, color: "#fef08a" });
      slashes.push({ x, y, angle: -0.78, radius: 72 * sc, life: 0.42, maxLife: 0.42, color: "#fef08a", lw: 10 });
      slashes.push({ x, y, angle: 0.78, radius: 72 * sc, life: 0.42, maxLife: 0.42, color: "#ffffff", lw: 7 });
      rings.push({ x, y, r: 12, maxR: 135 * sc, life: 0.52, color: "#fde047", lw: 5 });
      spawnParticles(x, y, Math.round(48 * sc), ["#ffffff", "#fef08a", "#f5c542"], 70, 260, -25, 6);
    } else if (type === "chain") {
      addFlash("#a855f7", isCrit ? 0.32 : 0.20, 0.28);
      // Triple rapid X-slash on the chains!
      slashes.push({ x, y, angle: -0.8, radius: 68 * sc, life: 0.38, maxLife: 0.38, color: "#e9d5ff", lw: 9 });
      setTimeout(() => {
        slashes.push({ x, y, angle: 0.8, radius: 68 * sc, life: 0.38, maxLife: 0.38, color: "#c084fc", lw: 9 });
      }, 70);
      setTimeout(() => {
        slashes.push({ x, y, angle: 0.05, radius: 78 * sc, life: 0.42, maxLife: 0.42, color: "#fde047", lw: 10 });
      }, 140);
      rings.push({ x, y, r: 14, maxR: 145 * sc, life: 0.58, color: "#facc15", lw: 5 });
      spawnParticles(x, y, Math.round(56 * sc), ["#ffffff", "#facc15", "#c084fc", "#4ade80", "#38bdf8"], 100, 340, 150, 5.5);
    } else if (type === "arrow") {
      addFlash("#4ade80", isCrit ? 0.28 : 0.16, 0.22);
      spawnCloud(x, y, 85 * sc, "rgba(220,252,231,0.95)", "rgba(34,197,94,0)", 0.38);
      rings.push({ x, y, r: 8, maxR: 105 * sc, life: 0.44, color: "#4ade80", lw: 5 });
      spawnParticles(x, y, Math.round(36 * sc), ["#ffffff", "#86efac", "#4ade80", "#fef08a"], 80, 260, 45, 4.5);
    } else {
      // Heavy melee cleave (Barbarian / Dwarf)
      addFlash("#ef4444", isCrit ? 0.35 : 0.22, 0.30);
      slashes.push({ x, y, angle: -0.55, radius: 84 * sc, life: 0.44, maxLife: 0.44, color: "#fca5a5", lw: 13 });
      slashes.push({ x, y, angle: -0.55, radius: 76 * sc, life: 0.38, maxLife: 0.38, color: "#ffffff", lw: 6 });
      rings.push({ x, y, r: 10, maxR: 120 * sc, life: 0.45, color: "#f87171", lw: 5 });
      spawnParticles(x, y, Math.round(44 * sc), ["#ffffff", "#fef08a", "#fb923c", "#ef4444"], 85, 290, 95, 5.5);
    }

    if (isCrit) {
      rings.push({ x, y, r: 18, maxR: 190, life: 0.65, color: "#fef08a", lw: 7 });
      spawnParticles(x, y, 40, ["#ffffff", "#fef08a", "#facc15"], 130, 380, 35, 6.5);
    }
  }

  /** Launch a high-impact travelling attack from hero position to target position */
  function launchAttack(type, fromXNorm, fromYNorm, toXNorm, toYNorm, isCrit = false) {
    if (!canvas) return;
    const fx = fromXNorm * width;
    const fy = fromYNorm * height;
    const tx = toXNorm * width;
    const ty = toYNorm * height;

    if (type === "heal") {
      addFlash("#fde047", 0.26, 0.42);
      beams.push({ x: fx, y: fy + 30, width: 96, life: 0.75, maxLife: 0.75, color: "#fde047" });
      rings.push({ x: width * 0.5, y: height * 0.82, r: 16, maxR: 220, life: 0.65, color: "#86efac", lw: 5 });
      for (let i = 0; i < 58; i++) {
        particles.push({
          x: width * (0.08 + Math.random() * 0.84),
          y: height * (0.74 + Math.random() * 0.16),
          vx: (Math.random() - 0.5) * 34,
          vy: -75 - Math.random() * 120,
          gravity: -15,
          life: 0.9 + Math.random() * 0.65,
          maxLife: 1.55,
          r: 2.8 + Math.random() * 5,
          color: i % 2 === 0 ? "#86efac" : "#fef08a"
        });
      }
      return;
    }

    if (type === "lightning") {
      // Multi-forked crackling chain lightning across the hall!
      const targets = [
        [tx, ty],
        [width * 0.5, height * 0.48],
        [width * 0.77, height * 0.55]
      ];
      for (let wave = 0; wave < 2; wave++) {
        setTimeout(() => {
          bolts.push({ x1: fx, y1: fy, x2: tx, y2: ty, life: 0.42, color: "#ffffff", lw: 6 });
          bolts.push({ x1: fx, y1: fy, x2: tx, y2: ty, life: 0.50, color: "#38bdf8", lw: 10 });
          bolts.push({ x1: tx, y1: ty, x2: targets[1][0], y2: targets[1][1], life: 0.44, color: "#7dd3fc", lw: 6 });
          bolts.push({ x1: targets[1][0], y1: targets[1][1], x2: targets[2][0], y2: targets[2][1], life: 0.44, color: "#bae6fd", lw: 5 });
        }, wave * 110);
      }
      impactBurst("lightning", tx, ty, isCrit);
      return;
    }

    const styleMap = {
      fire: { color: "#f97316", core: "#ffffff", r: 15, dur: 0.32, trail: ["#ffffff", "#fde047", "#f97316", "#ef4444"] },
      arrow: { color: "#4ade80", core: "#ffffff", r: 7, dur: 0.20, trail: ["#ffffff", "#86efac", "#4ade80"] },
      holy: { color: "#f5c542", core: "#ffffff", r: 12, dur: 0.24, trail: ["#ffffff", "#fef08a", "#f5c542"] },
      chain: { color: "#c084fc", core: "#ffffff", r: 10, dur: 0.22, trail: ["#ffffff", "#c084fc", "#facc15"] },
      slash: { color: "#ef4444", core: "#fef08a", r: 11, dur: 0.22, trail: ["#fef08a", "#fb923c", "#ef4444"] }
    };
    const cfg = styleMap[type] || styleMap.slash;
    projectiles.push({
      x1: fx,
      y1: fy,
      x2: tx,
      y2: ty,
      t: 0,
      dur: cfg.dur,
      color: cfg.color,
      core: cfg.core,
      r: cfg.r,
      trail: cfg.trail,
      type,
      isCrit
    });
  }

  function burst(type, xNorm = 0.5, yNorm = 0.5) {
    if (!canvas) return;
    const x = xNorm * width;
    const y = yNorm * height;

    if (type === "bossSmash") {
      addFlash("#38bdf8", 0.34, 0.38);
      bolts.push({ x1: width * 0.5, y1: height * 0.48, x2: width * 0.18, y2: height * 0.82, life: 0.46, color: "#93c5fd", lw: 7 });
      bolts.push({ x1: width * 0.5, y1: height * 0.48, x2: width * 0.5, y2: height * 0.84, life: 0.50, color: "#ef4444", lw: 9 });
      bolts.push({ x1: width * 0.5, y1: height * 0.48, x2: width * 0.82, y2: height * 0.82, life: 0.46, color: "#93c5fd", lw: 7 });
      spawnCloud(width * 0.5, height * 0.82, 165, "rgba(186,230,253,0.9)", "rgba(56,189,248,0)", 0.58);
      rings.push({ x: width * 0.5, y: height * 0.82, r: 20, maxR: 240, life: 0.6, color: "#60a5fa", lw: 7 });
      spawnParticles(width * 0.5, height * 0.82, 62, ["#ffffff", "#bae6fd", "#38bdf8", "#ef4444"], 100, 320, 75, 6.5);
    } else if (type === "dragonFinale") {
      festiveMode = true;
      addFlash("#facc15", 0.44, 0.65);
      // Giant festive dragon breath cone roaring from Dragão-Noel's mouth onto Evil Santa!
      breathCones.push({
        x1: width * 0.35,
        y1: height * 0.29,
        x2: width * 0.50,
        y2: height * 0.54,
        spread: width * 0.34,
        life: 1.25,
        maxLife: 1.25
      });
      spawnCloud(width * 0.5, height * 0.52, 190, "rgba(254,240,138,0.98)", "rgba(239,68,68,0)", 0.95);
      for (let k = 0; k < 6; k++) {
        setTimeout(() => {
          const fx = width * (0.18 + Math.random() * 0.64);
          const fy = height * (0.18 + Math.random() * 0.48);
          rings.push({ x: fx, y: fy, r: 12, maxR: 185, life: 0.7, color: "#facc15", lw: 6 });
          spawnParticles(
            fx,
            fy,
            64,
            ["#ffffff", "#facc15", "#ef4444", "#22c55e", "#38bdf8"],
            95,
            360,
            75,
            6.5
          );
        }, 280 + k * 250);
      }
    } else {
      impactBurst(type, x, y, type === "chain");
    }
  }

  let lastTs = 0;
  function tick(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    ctx.clearRect(0, 0, width, height);

    // 1. Snowflakes + Ambient Dragon Frost Breath + Bonfire Embers (normal blending)
    ctx.globalCompositeOperation = "source-over";

    // Spawn soft frost-breath puffs from Dragão-Noel's mouth (left: 34%, top: 29%)
    if (Math.random() < 0.22) {
      ambientMist.push({
        x: width * 0.34 + (Math.random() - 0.5) * 10,
        y: height * 0.295 + (Math.random() - 0.5) * 6,
        vx: -14 - Math.random() * 18,
        vy: 6 + Math.random() * 12,
        r: 7 + Math.random() * 8,
        life: 1.4 + Math.random() * 0.9,
        maxLife: 2.3
      });
    }
    for (let i = ambientMist.length - 1; i >= 0; i--) {
      const m = ambientMist[i];
      m.life -= dt;
      if (m.life <= 0) {
        ambientMist.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.r += dt * 10;
      const p = m.life / m.maxLife;
      const alpha = Math.sin(p * Math.PI) * (festiveMode ? 0.28 : 0.22);
      const grad = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, m.r);
      grad.addColorStop(0, festiveMode ? `rgba(254,240,138,${alpha})` : `rgba(205,235,255,${alpha})`);
      grad.addColorStop(1, "rgba(205,235,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spawn rising embers from both bonfires (left: 18%/38%, right: 96%/57%)
    if (Math.random() < 0.35) {
      const leftFire = Math.random() < 0.65;
      ambientEmbers.push({
        x: width * (leftFire ? 0.18 : 0.95) + (Math.random() - 0.5) * 14,
        y: height * (leftFire ? 0.38 : 0.57),
        vx: (Math.random() - 0.5) * 16,
        vy: -24 - Math.random() * 30,
        r: 1.2 + Math.random() * 2.0,
        life: 0.9 + Math.random() * 0.9,
        maxLife: 1.8,
        color: Math.random() < 0.5 ? "#fde047" : "#fb923c"
      });
    }
    for (let i = ambientEmbers.length - 1; i >= 0; i--) {
      const e = ambientEmbers[i];
      e.life -= dt;
      if (e.life <= 0) {
        ambientEmbers.splice(i, 1);
        continue;
      }
      e.x += (e.vx + Math.sin(ts * 0.006 + i) * 8) * dt;
      e.y += e.vy * dt;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (e.life / e.maxLife) * 1.4);
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const f of flakes) {
      f.phase += dt * 1.4;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.phase) * 12) * dt;
      if (f.y > height + 8) {
        f.y = -8;
        f.x = Math.random() * width;
      }
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;
      ctx.beginPath();
      ctx.fillStyle = festiveMode
        ? `rgba(255, 245, 200, ${f.a})`
        : `rgba(220, 238, 255, ${f.a})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. ADDITIVE BLENDING ("lighter") for punchy luminous spells!
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Full-hall color flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const fl = flashes[i];
      fl.life -= dt;
      if (fl.life <= 0) {
        flashes.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = (fl.life / fl.maxLife) * fl.alpha;
      ctx.fillStyle = fl.color;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Dragon breath cone (Finale)
    for (let i = breathCones.length - 1; i >= 0; i--) {
      const bc = breathCones[i];
      bc.life -= dt;
      if (bc.life <= 0) {
        breathCones.splice(i, 1);
        continue;
      }
      const alpha = Math.min(1, (bc.life / bc.maxLife) * 1.4);
      const grad = ctx.createLinearGradient(bc.x1, bc.y1, bc.x2, bc.y2);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * alpha})`);
      grad.addColorStop(0.35, `rgba(253, 224, 71, ${0.88 * alpha})`);
      grad.addColorStop(0.75, `rgba(249, 115, 22, ${0.72 * alpha})`);
      grad.addColorStop(1, "rgba(239, 68, 68, 0)");

      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bc.x1, bc.y1);
      ctx.lineTo(bc.x2 - bc.spread, bc.y2 + 30);
      ctx.lineTo(bc.x2 + bc.spread, bc.y2 + 30);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Continuous roaring embers inside cone
      if (Math.random() < 0.8) {
        spawnParticles(
          bc.x2 + (Math.random() - 0.5) * bc.spread * 0.9,
          bc.y2 + (Math.random() - 0.5) * 40,
          4,
          ["#ffffff", "#fef08a", "#f97316", "#22c55e"],
          60,
          200,
          -30,
          5.5
        );
      }
    }

    // Glowing explosion clouds
    for (let i = clouds.length - 1; i >= 0; i--) {
      const cl = clouds[i];
      cl.life -= dt;
      if (cl.life <= 0) {
        clouds.splice(i, 1);
        continue;
      }
      const p = 1 - cl.life / cl.maxLife;
      const curR = cl.r + (cl.maxR - cl.r) * Math.sqrt(p);
      const alpha = Math.max(0, 1 - p);
      const grad = ctx.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, curR);
      grad.addColorStop(0, cl.colorInner);
      grad.addColorStop(1, cl.colorOuter);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, curR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Vertical radiant beams
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.life -= dt;
      if (b.life <= 0) {
        beams.splice(i, 1);
        continue;
      }
      const alpha = b.life / b.maxLife;
      const w = (b.width || 72) * (0.7 + 0.3 * alpha);
      const grad = ctx.createLinearGradient(b.x, 0, b.x, b.y);
      grad.addColorStop(0, "rgba(255, 255, 255, 0)");
      grad.addColorStop(0.55, `rgba(254, 240, 138, ${0.75 * alpha})`);
      grad.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(b.x - w / 2, 0, w, b.y);
    }

    // Travelling projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.t += dt / p.dur;
      const clamped = Math.min(1, p.t);
      const px = p.x1 + (p.x2 - p.x1) * clamped;
      const py = p.y1 + (p.y2 - p.y1) * clamped;

      spawnParticles(px, py, 4, p.trail, 15, 75, 10, 4);

      ctx.save();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.r * 1.1;
      ctx.lineCap = "round";
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 22;
      const tailT = Math.max(0, clamped - 0.24);
      ctx.beginPath();
      ctx.moveTo(p.x1 + (p.x2 - p.x1) * tailT, p.y1 + (p.y2 - p.y1) * tailT);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = p.core;
      ctx.beginPath();
      ctx.arc(px, py, p.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (p.t >= 1) {
        impactBurst(p.type, p.x2, p.y2, p.isCrit);
        projectiles.splice(i, 1);
      }
    }

    // Sweeping sword / axe / dagger slash arcs
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        slashes.splice(i, 1);
        continue;
      }
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineCap = "round";
      ctx.lineWidth = (s.lw || 9) * alpha + 2;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    }

    // Shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      const p = 1 - r.life / 0.6;
      const curR = r.r + (r.maxR - r.r) * Math.min(1, Math.sqrt(Math.max(0, p)));
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life * 1.6);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lw || 4.5;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Jagged lightning bolts
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.life -= dt;
      if (b.life <= 0) {
        bolts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 2.6);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.lw || 5;
      ctx.lineCap = "round";
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      const segs = 8;
      for (let s = 1; s < segs; s++) {
        const t = s / segs;
        const jx = (Math.random() - 0.5) * 38;
        const jy = (Math.random() - 0.5) * 24;
        ctx.lineTo(b.x1 + (b.x2 - b.x1) * t + jx, b.y1 + (b.y2 - b.y1) * t + jy);
      }
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    rafId = requestAnimationFrame(tick);
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    resize();
    initSnow();
    window.addEventListener("resize", resize);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function setFestive(on) {
    festiveMode = !!on;
  }

  window.DragaoFX = {
    init,
    resize,
    launchAttack,
    burst,
    setFestive
  };
})();
