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

    impactBurst(type, x, y, type === "chain");
  }

  // Local coordinates in a 390px wide arena. All timing is in seconds.
  let signature = null;
  function signatureAttack(id, origin, target, crit, onHit, targets) {
    const contact = { paladino: .56, ladino: .48, mago: .62, anao: .65, clerigo: .55, barbaro: 0.51, arqueira: 0.62, tiefling: 0.82 }[id];
    signature = { id, origin, target, targets, crit, onHit, contact, started: performance.now() };
  }

  function drawSignature() {
    const a = signature;
    if (!a) return;
    const scale = width / 390;
    const x = a.target[0] * 390, y = a.target[1] * height / scale;
    const dx = a.origin[0] * 390 - x, dy = a.origin[1] * height / scale - y;
    const clamp = n => Math.max(0, Math.min(1, n));
    const elapsed = (performance.now() - a.started) / 1000;
    // Always draw the contact frame even on slow devices.
    const t = a.onHit ? Math.min(a.contact, elapsed) : elapsed;
    const h = t - a.contact;
    const power = a.crit ? 1.32 : 1;
    const tau = Math.PI * 2;
    if (h >= 0 && a.onHit) {
      a.onHit();
      a.onHit = null;
      if (a.id === "tiefling") impactBurst("fire", x * scale, y * scale, a.crit);
      else if (a.id === "anao" || a.id === "paladino") {
        spawnParticles(x*scale,y*scale,30,["#ffbc55","#fff4c8"],90,300,300,2);
      } else if (a.id === "arqueira" || a.id === "barbaro") {
        const heavy = a.id === "barbaro";
        spawnParticles(x * scale, y * scale, heavy ? 34 : 12,
          heavy ? ["#ffd277","#ff5228","#fff"] : ["#baffa9","#fff"],
          45, heavy ? 310 : 150, 260, heavy ? 3 : 1);
        if (heavy) addFlash("#ff5830", 0.18, 0.19);
      }
    }
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(x, y);
    ctx.lineCap = "round";
    function stroke(color, weight, ...points) {
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.beginPath();
      for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1]);
      ctx.stroke();
    }
    function glow(px, py, r, color) {
      if (r <= 0) return;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color + "00");
      ctx.fillStyle = g;
      ctx.fillRect(px-r, py-r, r*2, r*2);
    }
    function ellipse(cx, cy, rx, ry, color, thickness) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, tau);
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
    const arenaHeight = height / scale;
    if (a.id === "paladino") {
      // The sword drops through a ring of light. A shield rises over the party.
      ctx.save();
      ctx.globalAlpha = clamp(t*5) * clamp(1-h*2.8);
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#ffac18";
      const fall = clamp(t/a.contact);
      const tip = 27 - 190*(1-fall*fall);
      glow(0,tip-50,93*power,"#fc9b0c");
      ellipse(0, -75, 55*power, 55*power, "#ffdc75", 2);
      for(let i=0;i<16;i++) {
        ctx.rotate(tau/16);
        stroke("#ffda77",2,59*power,0,(i%2?66:80)*power,0);
      }
      ctx.translate(0,tip);
      ctx.scale(power,power);
      stroke("#fff5b0",9,0,-163,0,-119);
      stroke("#ffbf24",8,-40,-109,-27,-120,27,-120,40,-109);
      stroke("#fffdec",4,-37,-111,-27,-121,27,-121,37,-111);
      ctx.fillStyle="#fff9d1";
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(-10,-27); ctx.lineTo(-10,-115);
      ctx.lineTo(10,-115); ctx.lineTo(10,-27); ctx.fill();
      stroke("#ffc742",2,0,-110,0,-18);
      ctx.restore();
      if(h>=0){
        glow(0,0,125*clamp(1-h*3),"#ffcd53");
        ctx.globalAlpha = clamp(h*7)*clamp((.92-h)*3);
        ctx.translate(195-x,arenaHeight*.725-y+25*clamp(1-h*4));
        ctx.scale(power,power);
        ctx.shadowColor="#ffd05c";
        ctx.shadowBlur=10;
        ellipse(0,15,133,16,"#ffcb56",2);
        ctx.beginPath();
        ctx.moveTo(0,-42); ctx.lineTo(36,-30);
        ctx.quadraticCurveTo(36,22,0,42);
        ctx.quadraticCurveTo(-36,22,-36,-30); ctx.closePath();
        ctx.fillStyle="#ffac2244"; ctx.fill();
        ctx.strokeStyle="#fff6ac"; ctx.lineWidth=3; ctx.stroke();
        stroke("#ffffd2",5,0,-25,0,21);
        stroke("#fff5a1",4,-15,-8,15,-8);
      }
    } else if (a.id === "ladino") {
      const dash = clamp(t/.32);
      ctx.globalAlpha = clamp(1-h*3);
      for(let i=0;i<14;i++) {
        const u = clamp(dash-i*.025);
        const px=dx*(1-u)-63*Math.sin(Math.PI*u);
        const py=dy*(1-u);
        ctx.globalCompositeOperation="source-over";
        glow(px,py,31-i,"#180b32");
        ctx.globalCompositeOperation="lighter";
        glow(px+9,py,13,"#6931a8");
      }
      ctx.shadowBlur=12;
      ctx.shadowColor="#ab41ff";
      for (const [delay,angle] of [[-.16,.68],[-.035,2.46],[.12,-.12]]) {
        const age=h-delay;
        if(age<0) continue;
        ctx.save();
        ctx.globalAlpha=clamp(1-(age-.12)*2.8);
        ctx.rotate(angle);
        const r=82*power;
        const end=r*(2*clamp(age*11)-1);
        ctx.fillStyle="#c482ff";
        ctx.beginPath(); ctx.moveTo(-r,0);
        ctx.quadraticCurveTo(0,-20,end,0);
        ctx.quadraticCurveTo(0,-5,-r,0); ctx.fill();
        stroke("#ffffff",2,-r,0,end,0);
        glow(end,0,23,"#cf9aff");
        ctx.restore();
      }
    } else if (a.id === "mago") {
      const charge=clamp(t/.34);
      glow(dx,dy,52*charge*clamp(1-h*2),"#37afff");
      const points=[[dx,dy],...a.targets.map(([u,v])=>[u*390-x,v*arenaHeight-y])];
      ctx.shadowColor="#008aff";
      ctx.shadowBlur=11;
      for(let i=1;i<points.length;i++){
        const age=h+(points.length-1-i)*.115;
        if(age<0) continue;
        ctx.globalAlpha=clamp(1-(age-.16)*2.4);
        const [sx,sy]=points[i-1], [ex,ey]=points[i];
        const path=[sx,sy];
        for(let k=1;k<12;k++){
          const s=k/12, phase=k*63+i*41+Math.floor(t*19);
          const px=sx+(ex-sx)*s+Math.sin(phase*7)*13;
          const py=sy+(ey-sy)*s+Math.cos(phase*3)*12;
          path.push(px,py);
          if(k%4===0) stroke("#83dfff",1.4,px,py,px-20,py+8,px-15,py+15,px-36,py+27);
        }
        stroke("#207cff",6*power,...path);
        stroke("#ffffff",2.3*power,...path);
        glow(ex,ey,53*power,"#59ceff");
      }
    } else if (a.id === "anao") {
      const u=clamp(t/a.contact);
      const px=dx*(1-u)+58*Math.sin(Math.PI*u);
      const py=dy*(1-u)-75*Math.sin(Math.PI*u);
      if(h>=0) {
        ctx.globalAlpha=clamp(1-h*2);
        ellipse(0,12,145*power*Math.sqrt(h*2),31*Math.sqrt(h*2),"#ffc67b",4);
        glow(0,0,95*clamp(1-h*3),"#ff831a");
      }
      ctx.globalAlpha=clamp(1-(h-.13)*3);
      ctx.translate(px,py);
      ctx.rotate(u*2*tau+.55);
      ctx.scale(power,power);
      ctx.globalCompositeOperation="source-over";
      ctx.shadowColor="#ff8822"; ctx.shadowBlur=10;
      stroke("#402012",10,0,-12,0,66);
      stroke("#d59750",4,-1,-12,-1,66);
      for(let i=28;i<63;i+=7) stroke("#572717",3,-4,i,4,i+3);
      const steel=ctx.createLinearGradient(0,-32,0,18);
      steel.addColorStop(0,"#fff"); steel.addColorStop(.5,"#455369"); steel.addColorStop(1,"#e8edf4");
      for(const side of [-1,1]){
        ctx.save(); ctx.scale(side,1);
        ctx.fillStyle=steel; ctx.beginPath(); ctx.moveTo(0,-17);
        ctx.lineTo(32,-34);ctx.quadraticCurveTo(49,-8,29,22);
        ctx.lineTo(20,2);ctx.lineTo(0,-1);ctx.closePath();ctx.fill();
        ctx.lineWidth=2;ctx.strokeStyle="#fff2cf";ctx.stroke();ctx.restore();
      }
      stroke("#ffd476",9,0,-21,0,4);
    } else if (a.id === "clerigo") {
      const rise=clamp(t/.52);
      ctx.globalAlpha=clamp(t*6)*clamp((.94-h)*2.3);
      glow(dx,dy-22,70*rise,"#fdd967");
      ctx.save();
      ctx.scale(rise*power,rise*.24*power);
      ctx.rotate(t*1.5);
      ellipse(0,0,130,130,"#ffefad",4);
      ellipse(0,0,119,119,"#68ffcb",2);
      for(let i=0;i<8;i++){
        ctx.rotate(tau/8);
        stroke("#aaefbb",2,0,-119,84,84,-119,0);
      }
      ctx.restore();
      for (const [u,v] of a.targets) {
        const age=h+.35-Math.abs(u-a.origin[0])*.62;
        if(age<=0) continue;
        const px=u*390-x, py=v*arenaHeight-y-80*age;
        ctx.globalAlpha=clamp(age*8)*clamp((.92-age)*3);
        glow(px,py,42*power,"#35d889");
        stroke("#fffcd6",4,px-7,py,px+7,py);
        stroke("#fffcd6",4,px,py-7,px,py+7);
        for(let j=0;j<4;j++) glow(px+15*Math.sin(j*4+age*6),py+j*11,5,"#fff99a");
      }
    } else if (a.id === "barbaro") {
      const wind = clamp(t / 0.43);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = 'rgba(15,1,8,' + 0.46 * wind * clamp(1-h*4) + ')';
      ctx.fillRect(-x, -y, 390, height/scale);
      ctx.globalCompositeOperation = "lighter";
      if (h < 0) {
        glow(dx, dy, 72 * wind, "#f32609");
        for (let i=0; i<12; i++) {
          const r = 95 * (1 - (wind+i/12)%1);
          ctx.save();
          ctx.translate(dx,dy);
          ctx.rotate(i*2.4);
          stroke("#ffb452", 2, r,0, r+12,0);
          ctx.restore();
        }
      }
      ctx.rotate(-0.87);
      ctx.scale(power,power);
      const end = -173 + 346 * clamp((h+0.09)/0.18);
      if (end > -173) {
        ctx.globalAlpha = clamp(1-(h-0.12)*2.65);
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ff2900";
        for (const [w,c] of [[23,"#b42109"],[11,"#ff8133"],[4,"#fffce3"]]) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(-173,0);
          ctx.quadraticCurveTo(0,-w,end,0);
          ctx.quadraticCurveTo(0,w,-173,0);
          ctx.fill();
        }
        stroke("#ffac55",1,-125,19,end,9);
        stroke("#ffd583",2,-100,-12,end,-19);
        if (h>=0) {
          glow(0,0,85*clamp(1-h*4),"#ffb540");
          for(let i=0;i<9;i++){
            ctx.rotate(2.4);
            const r=(52+30*Math.sin(i*4))*clamp(h*8);
            stroke("#ffb754",1.6,0,0,r*.5,5,r*.6,-4,r,3);
          }
        }
      }
    } else if (a.id === "arqueira") {
      const aim = clamp(t/0.43);
      ctx.shadowColor = "#00fe80";
      ctx.shadowBlur = 7;
      ctx.save();
      ctx.globalAlpha = clamp(t*9)*clamp(1-h*6);
      ctx.rotate((1-aim)*1.3);
      const r = (19 + 54*(1-aim)**2 + Math.max(0,h)*140)*power;
      for(let i=0;i<4;i++){
        ctx.rotate(tau/4);
        ctx.beginPath();
        ctx.arc(0,0,r,-0.55,0.55);
        ctx.strokeStyle="#8bffbd";
        ctx.lineWidth=1.7;
        ctx.stroke();
        stroke("#fbffdd",2,r-7,0,r+9,0);
      }
      ctx.restore();
      const flight = clamp((h+0.19)/0.19);
      ctx.translate(dx*(1-flight),dy*(1-flight));
      ctx.rotate(Math.atan2(-dy,-dx) + (h>0 ? Math.sin(h*60)*.09*Math.exp(-h*9) : 0));
      ctx.globalAlpha = clamp((t-0.2)*6)*clamp((0.77-h)*4);
      if (flight>0 && h<0.13) stroke("#52ff98",3,-140,0,0,0);
      ctx.scale(power,power);
      stroke("#ffe495",3,-74,0,-5,0);
      stroke("#ffffff",1,-74,-1,-5,-1);
      for (const side of [-1,1]) {
        stroke("#76ffad",3,-73,side*6,-55,0);
        stroke("#ffffff",2,0,0,-15,side*6,-11,0);
      }
      if(h>=0) glow(0,0,40*clamp(1-h*5),"#89ff9c");
    } else {
      const flight = clamp((t-0.36)/0.46);
      const at = u => [dx*(1-u)-48*Math.sin(Math.PI*u),dy*(1-u)-64*Math.sin(Math.PI*u)];
      if (h<0) {
        const r = (1+20*clamp(t/.36))*power;
        for(let i=14;i>=0;i--){
          const u = flight-i*.018;
          if(u<0) continue;
          const [px,py] = at(u);
          glow(px+Math.sin(i+t*38)*i*.55,py,r*(1.65-i*.10),"#ff4404");
        }
        const [px,py]=at(flight);
        ctx.translate(px,py);
        glow(0,0,r*3,"#fd5200");
        glow(0,0,r*1.2,"#fff375");
        ctx.rotate(t*13);
        for(let i=0;i<4;i++){
          ctx.rotate(tau/4);
          ctx.beginPath();
          ctx.arc(r*.27,0,r*.79,0,2);
          ctx.strokeStyle="#ffb524";
          ctx.lineWidth=3;
          ctx.stroke();
        }
      } else {
        ctx.globalAlpha=clamp(1-h);
        for(let i=0;i<16;i++){
          const px=Math.sin(i*9)*75*power*clamp(h*5);
          const py=15-h*(60+70*(1+Math.cos(i*7)));
          glow(px,py,32*(1-h),"#ff5606");
        }
      }
    }
    ctx.restore();
    if(h>=0.98) signature=null;
  }

  // Each attack has one contact frame, shared by the sound, damage and recoil.
  let enemy = null;
  const contactTimes = { martelada: .74, renas: .83, machado: .79, duendes: .69 };
  function enemyAttack(id, interrupted, onHit) {
    enemy = { id, interrupted, onHit, start: performance.now() };
  }

  function drawEnemy() {
    if (!enemy) return;
    const { id, interrupted, start, onHit } = enemy;
    const contact = contactTimes[id];
    const elapsed = (performance.now()-start)/1000;
    const t = onHit ? Math.min(contact, elapsed) : elapsed;
    const h = t-contact;
    const clamp = v => Math.max(0, Math.min(1,v));
    const scale = width/390, H = height/scale, floor = H*.78;
    const tau = Math.PI*2;
    if (onHit && h>=0) {
      enemy.onHit = null;
      onHit();
      const colors = {
        martelada: ["#beefff","#fff","#53bfff"],
        renas: ["#f8fafc","#becfe6","#ffd079"],
        machado: ["#fff","#ff5252","#ffb14c"],
        duendes: ["#9fff3f","#fcf88a"]
      };
      if (!interrupted) {
        for(const u of [.28,.5,.72]) {
          spawnParticles(width*u,height*.78,12,colors[id],65,205,190,3);
        }
        if(id==="martelada") addFlash("#72dfff",.22,.3);
      }
    }
    ctx.save();
    ctx.scale(scale,scale);
    ctx.globalCompositeOperation="source-over";
    const sheet=document.getElementById("enemy-src");
    // Sprite source rectangles and pivots in the 640px atlas.
    function sprite(rect, x,y,size,angle,halo,flip=false) {
      if(!sheet.naturalWidth) return;
      const [sx,sy,sw,sh,ox,oy]=rect;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale((flip?-1:1)*size/sh,size/sh);
      ctx.shadowBlur=12;
      ctx.shadowColor=halo;
      ctx.drawImage(sheet,sx,sy,sw,sh,-ox,-oy,sw,sh);
      ctx.restore();
    }
    function line(color,w,...pts) {
      ctx.beginPath();
      ctx.lineWidth=w;
      ctx.strokeStyle=color;
      for(let i=0;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]);
      ctx.stroke();
    }
    function arc(cx,cy,rx,ry,from,to,color,w){
      ctx.beginPath();
      ctx.ellipse(cx,cy,rx,ry,0,from,to);
      ctx.strokeStyle=color;
      ctx.lineWidth=w;
      ctx.stroke();
    }
    ctx.lineCap="round";
    ctx.globalAlpha=clamp(t*6)*clamp((.76-h)*2);
    if(id==="martelada"){
      const lift=clamp(t/.38);
      const drop=clamp((t-.38)/.36)**2;
      const x=195-65*(1-lift);
      const y=H*(.50-.155*lift)+drop*(floor-.345*H-39);
      ctx.shadowColor="#68dfff";
      ctx.shadowBlur=14;
      if(h<0){
        for(let k=-2;k<=2;k++){
          line("#b8f4ff9a",2,x+k*17,y-20,x+k*17,y-20-drop*150);
        }
      }
      ctx.globalAlpha*=clamp(1-h*3);
      sprite([36,0,249,296,124,77],x,y,128+65*lift,-.7+lift*.38+drop*(Math.PI+.32),"#69deff");
      if(h>=0){
        ctx.globalAlpha=clamp((.77-h)*2.8);
        const radius=210*Math.sqrt(clamp(h*3));
        arc(195,floor,radius,radius*.19,0,tau,"#c9f7ff",3);
        for(let k=-6;k<=6;k++){
          const rise=clamp((h-Math.abs(k)*.034)*8);
          const px=195+29*k,py=floor+Math.cos(k*2)*13;
          const top=py-rise*(61+24*Math.sin(k*4));
          ctx.fillStyle="#2684cae0";
          ctx.beginPath();ctx.moveTo(px-14,py);ctx.lineTo(px+k*6,top);ctx.lineTo(px+13,py);ctx.fill();
          line("#dbffff",2,px-14,py,px+k*6,top,px,py);
        }
      }
    } else if(id==="renas"){
      for(const side of [-1,1]){
        const run=clamp(t/contact);
        const u=interrupted ? Math.min(run,.61)-.32*clamp((t-.6)*3) : run;
        const x=195+side*(165-91*u);
        const y=H*(.553+.204*u)-Math.abs(Math.sin(t*15))*15;
        const size=62+108*u;
        ctx.globalAlpha=clamp(t*5)*clamp(1-h*3);
        for(let i=-2;i<=2;i++){
          const px=x+i*17;
          line("#d8ece878",2,px,y+20,px+side*34,y-55);
        }
        sprite([34,299,273,336,137,177],x,y,size,side*.06*Math.sin(t*17),"#ce1515",side===1);
        if(interrupted && t>.50){
          ctx.strokeStyle="#a1ffb5";
          ctx.shadowColor="#00ff8c";ctx.shadowBlur=8;
          line("#9cffa4",4,x-30,y-32,x+30,y+32);
          line("#fff8ab",4,x+30,y-32,x-30,y+32);
        }
        if(!interrupted && h>=0){
          for(let k=0;k<4;k++) arc(x,floor+3*k,17+210*h,6+45*h,0,tau,"#dae8ffab",2);
        }
      }
    } else if(id==="machado"){
      const u=clamp((t-.26)/1.06);
      const angle=Math.PI*(1-u);
      const x=195+154*Math.cos(angle)*clamp(t/.26);
      const y=H*(.48+.15*clamp(t/.26)+.117*Math.sin(angle));
      ctx.globalAlpha=clamp(t*6)*clamp((.72-h)*5);
      ctx.shadowColor="#ff3344";ctx.shadowBlur=10;
      if(t>.26){
        for(let i=0;i<3;i++) arc(195,H*.63,154+i*8,H*.117+i*8,angle,Math.min(Math.PI,angle+1.42),i===1?"#fff6e6":"#d7233a",5);
      }
      sprite([344,0,272,297,136,125],x,y,135,t*tau*1.65,"#ff2738");
      if(h>=0){
        ctx.globalAlpha=clamp(h*5)*clamp((.94-h)*3);
        ctx.shadowColor="#33d4ff";
        ctx.translate(195,.48*H);
        const r=65+18*clamp(h*4);
        ctx.fillStyle="#46bcff40";
        ctx.beginPath();
        for(let k=0;k<6;k++)ctx.lineTo(Math.sin(k*tau/6)*r,Math.cos(k*tau/6)*r);
        ctx.closePath();ctx.fill();
        ctx.strokeStyle="#a4f2ff";ctx.lineWidth=3;ctx.stroke();
        for(let k=0;k<6;k++){
          ctx.rotate(tau/6);
          line("#ebffff",2,0,0,0,36);
          line("#b6eeff",2,-10,28,0,18,10,28);
        }
      }
    } else if(id==="duendes"){
      const pull=clamp((t-.3)*2.3);
      for(const side of [-1,1]){
        for(let k=0;k<7;k++){
          const px=195+side*k*18,py=H*.27+Math.sin(k*.48)*42*(1-pull);
          const ry=k%2?3:7;
          arc(px,py,12,ry,0,tau,"#211817",6);
          arc(px,py,12,ry,0,tau,"#d4ba7f",2);
        }
      }
      ctx.shadowColor="#95ff2d";ctx.shadowBlur=8;
      line("#eeff8f",4,183,H*.27,207,H*.27);
      for(let i=0;i<6;i++){
        const side=i%2?1:-1, startX=195+side*102;
        const u=clamp((t-.11-i*.096)/.58);
        if(!u) continue;
        const endX=195-side*(135-Math.floor(i/2)*56);
        const dx=endX-startX,dy=H*.18;
        const x=startX+dx*u,y=H*.602+dy*u-43*Math.sin(Math.PI*u);
        const angle=Math.atan2(dy-135*Math.cos(Math.PI*u),dx)+Math.PI/2;
        ctx.globalAlpha=clamp((.82-h)*4)*clamp((1.42-u)*2);
        line("#9aff6988",3,x,y,x-dx*.24,y-(dy-135*Math.cos(Math.PI*u))*.24);
        sprite([380,299,258,339,62,150],x,y,75,angle,"#97ff38");
      }
    }
    ctx.restore();
    if(h>.98) enemy=null;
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

    drawSignature();
    drawEnemy();
    window.DragonScenes.draw(ctx, width, height);
    window.FumbleScenes.draw(ctx, width, height);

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
    signatureAttack,
    enemyAttack,
    launchAttack,
    burst,
    setFestive
  };
})();
