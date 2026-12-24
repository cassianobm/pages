(function () {
  const HERO_ICONS = {
    paladino: "🛡️",
    ladino: "🗡️",
    mago: "⚡",
    anao: "🪓",
    arqueira: "🏹",
    tiefling: "🔥",
    clerigo: "✨",
    barbaro: "⚔️"
  };

  // 4x2 sprite grid positions in assets/portraits.jpg
  const PORTRAIT_POS = {
    paladino: "0% 0%",
    ladino: "33.333% 0%",
    mago: "66.666% 0%",
    anao: "100% 0%",
    arqueira: "0% 100%",
    tiefling: "33.333% 100%",
    clerigo: "66.666% 100%",
    barbaro: "100% 100%"
  };

  const SHORT_DEFAULT_NAMES = {
    "Guerreiro Anão": "Anão",
    "Arqueira Elfa": "Arqueira",
    "Bruxo Tiefling": "Tiefling"
  };

  const HERO_COORDS = {
    paladino: [0.14, 0.81],
    ladino: [0.25, 0.88],
    mago: [0.37, 0.81],
    anao: [0.48, 0.86],
    arqueira: [0.61, 0.80],
    tiefling: [0.72, 0.85],
    clerigo: [0.78, 0.79],
    barbaro: [0.90, 0.82]
  };

  const TARGET_COORDS = {
    correntes: [0.5, 0.27],
    santa: [0.5, 0.48],
    duendes: [0.25, 0.58],
    renas: [0.77, 0.55],
    grupo: [0.5, 0.82]
  };

  const TARGET_LABELS = {
    auto: "Auto",
    santa: "Chefe",
    correntes: "Correntes",
    duendes: "Duendes",
    renas: "Renas"
  };

  let config = null;
  let state = null;
  let telegraphOpen = false;
  let activeHeroId = null;

  // Pause-on-tap controller
  let waitCtrl = null;

  // Collectible Hero Card mini-VFX loop
  let dossierHero = null;
  let dossierRaf = null;
  let dossierParticles = [];

  const $ = (id) => document.getElementById(id);

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function getPortraitsUrl() {
    return $("portraits-src").src;
  }

  function getSceneUrl() {
    return $("scene-img").src;
  }

  function applySpeakerPortrait(speakerId) {
    const el = $("speech-portrait");
    if (PORTRAIT_POS[speakerId]) {
      el.style.backgroundImage = `url("${getPortraitsUrl()}")`;
      el.style.backgroundSize = "400% 200%";
      el.style.backgroundPosition = PORTRAIT_POS[speakerId];
    } else if (speakerId === "dragao") {
      el.style.backgroundImage = `url("${getSceneUrl()}")`;
      el.style.backgroundSize = "340%";
      el.style.backgroundPosition = "35% 23%";
    } else {
      // Evil Santa crop from scene
      el.style.backgroundImage = `url("${getSceneUrl()}")`;
      el.style.backgroundSize = "390%";
      el.style.backgroundPosition = "50% 42%";
    }
  }

  /**
   * Waits for `ms` while animating the golden timer bar.
   * 1st tap -> PAUSES so the player can read calmly.
   * 2nd tap while paused -> RESUMES & ADVANCES immediately!
   */
  function waitPausable(ms) {
    return new Promise((resolve) => {
      const fill = $("action-timer-fill");
      const banner = $("action-banner");
      const hint = $("pause-hint");
      let elapsed = 0;
      let lastTs = performance.now();
      let paused = false;
      let finished = false;
      let raf = null;

      fill.style.transform = "scaleX(1)";
      banner.classList.remove("paused");
      hint.textContent = "toque p/ pausar";

      function done() {
        if (finished) return;
        finished = true;
        if (raf) cancelAnimationFrame(raf);
        banner.classList.remove("paused");
        fill.style.transform = "scaleX(0)";
        waitCtrl = null;
        resolve();
      }

      function step(ts) {
        if (finished) return;
        const dt = ts - lastTs;
        lastTs = ts;
        if (!paused) {
          elapsed += dt;
          const rem = Math.max(0, 1 - elapsed / ms);
          fill.style.transform = `scaleX(${rem})`;
          if (elapsed >= ms) {
            done();
            return;
          }
        }
        raf = requestAnimationFrame(step);
      }

      waitCtrl = {
        togglePause() {
          if (finished) return;
          if (!paused) {
            paused = true;
            banner.classList.add("paused");
            hint.textContent = "⏸ Pausado • toque p/ continuar";
            window.DragaoAudio.click();
          } else {
            window.DragaoAudio.click();
            done();
          }
        }
      };

      raf = requestAnimationFrame(step);
    });
  }

  function displayHeroName(hero) {
    return SHORT_DEFAULT_NAMES[hero.nome] || hero.nome;
  }

  function showFloat(text, xNorm, yNorm, cls = "dmg") {
    const el = document.createElement("div");
    el.className = `float-pop ${cls}`;
    el.textContent = text;
    el.style.left = `${xNorm * 100}%`;
    el.style.top = `${yNorm * 100}%`;
    $("float-layer").appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function setActionBanner(speakerId, speakerName, quote, summary) {
    applySpeakerPortrait(speakerId);
    $("speech-speaker").textContent = speakerName;
    $("speech-text").textContent = quote ? `“${quote}”` : "🎲";
    $("action-summary").textContent = summary;
  }

  function shakeStage() {
    const frame = $("stage-frame");
    frame.classList.remove("shake");
    void frame.offsetWidth;
    frame.classList.add("shake");
  }

  function triggerBossHit() {
    const el = $("boss-layer");
    if (!el) return;
    el.classList.remove("boss-hit");
    void el.offsetWidth;
    el.classList.add("boss-hit");
    setTimeout(() => el.classList.remove("boss-hit"), 340);
  }

  function triggerBossLunge() {
    const el = $("boss-layer");
    if (!el) return;
    el.classList.remove("boss-lunge");
    void el.offsetWidth;
    el.classList.add("boss-lunge");
    setTimeout(() => el.classList.remove("boss-lunge"), 540);
  }

  function triggerDragonRoar() {
    const el = $("dragon-layer");
    if (!el) return;
    el.classList.remove("dragon-roar");
    void el.offsetWidth;
    el.classList.add("dragon-roar");
    setTimeout(() => el.classList.remove("dragon-roar"), 680);
  }

  function triggerHeroLunge(hero) {
    const el = $("hero-lunge-layer");
    if (!el) return;
    const [hx, hy] = HERO_COORDS[hero.id] || [0.5, 0.82];
    const mask = `radial-gradient(ellipse 11% 11% at ${hx * 100}% ${hy * 100}%, #000 58%, transparent 100%)`;
    el.style.webkitMaskImage = mask;
    el.style.maskImage = mask;
    el.style.transformOrigin = `${hx * 100}% ${hy * 100}%`;
    el.style.setProperty("--lunge-color", hero.cor || "#f5c542");
    el.classList.remove("lunging");
    void el.offsetWidth;
    el.classList.add("lunging");
    setTimeout(() => el.classList.remove("lunging"), 500);
  }

  function flashCrit() {
    const flash = $("crit-flash");
    const frame = $("stage-frame");
    flash.classList.add("active");
    frame.classList.add("crit-zoom");
    setTimeout(() => flash.classList.remove("active"), 300);
    setTimeout(() => frame.classList.remove("crit-zoom"), 620);
  }

  const signatures = {
    paladino: { group: true, row: "0%", color: "#ffe17a", sound: "slash" },
    ladino: { group: true, row: "25%", color: "#cf99ff", sound: "slash" },
    mago: { group: true, row: "50%", color: "#77d7ff", sound: "lightning" },
    anao: { group: true, row: "75%", color: "#eba16d", sound: "slash" },
    clerigo: { group: true, row: "100%", color: "#9fffcf", sound: "heal" },
    barbaro: { row: "0%", color: "#ff6846", sound: "slash" },
    arqueira: { row: "50%", color: "#80ffc5", sound: "arrow" },
    tiefling: { row: "100%", color: "#ffac42", sound: "fire" }
  };

  function lightningTargets() {
    const points = [];
    if (state.duendesHp > 0) points.push(TARGET_COORDS.duendes);
    if (state.renasHp > 0) points.push([0.915, 0.565]);
    points.push(TARGET_COORDS.santa);
    return points;
  }

  async function playSignature(hero, target, crit, impact, roll = 20, enemies = lightningTargets()) {
    if (crit) await playCritCutIn(hero, roll);
    const spec = signatures[hero.id];
    // Aim at the reindeer itself, to the right of the HP badge.
    const point = hero.id === "mago" ? TARGET_COORDS.santa :
      target === "renas" ? [0.915, 0.565] : TARGET_COORDS[target];
    const targets = hero.id === "clerigo" ? Object.values(HERO_COORDS) : enemies;
    triggerHeroLunge(hero);
    await new Promise(resolve => {
      window.DragaoFX.signatureAttack(hero.id, HERO_COORDS[hero.id], point, crit, () => {
        window.DragaoAudio.hit(hero.id === "ladino" && target === "correntes" ? "chain" : spec.sound);
        if (crit) flashCrit();
        if (hero.id !== "clerigo" && (hero.id !== "arqueira" || crit)) shakeStage();
        if (target === "santa" || hero.id === "mago") triggerBossHit();
        impact(...point);
        resolve();
      }, targets);
    });
  }

  async function playEnemyAttack(id) {
    const missing = (id === "renas" && !state.renasHp) || (id === "duendes" && !state.duendesHp);
    const interrupted = id === "renas" && state.renasStunned;
    triggerBossLunge();
    if (missing) {
      // The boss improvises if the summoned minions have already fallen.
      await sleep(270);
      window.DragaoFX.burst("slash", .5, .77);
    } else {
      await new Promise(resolve => window.DragaoFX.enemyAttack(id, interrupted, resolve));
    }
    if (interrupted) {
      window.DragaoAudio.hit("arrow");
    } else {
      window.DragaoAudio.bossHit();
      shakeStage();
    }
  }

  let dragonReady = false;
  async function playDragon(id, preview = false) {
    const final = id === 4;
    const frame = $("stage-frame");
    const world = $("scene-world");
    const layer = $("dragon-layer");
    const progress = count => {
      world.dataset.chainsBroken = String(count);
      layer.classList.toggle("dragon-free", count === 3);
    };
    frame.classList.add("dragon-scene");
    progress(id - 1);
    if (final) window.DragaoAudio.dragonRoar();
    try {
      await window.DragonScenes.play(id, () => {
        progress(id);
        window.DragaoAudio.hit("chain");
        triggerDragonRoar();
        shakeStage();
        if (!preview) showFloat(id + "ª CORRENTE QUEBRADA!", .5, .24, "crit");
      }, () => {
        shakeStage();
        if (final) {
          frame.classList.add("festive");
          window.DragaoFX.setFestive(true);
          window.DragaoAudio.hit("fire");
        } else {
          window.DragaoAudio.dragonRoar();
        }
      });
    } finally {
      frame.classList.remove("dragon-scene");
      if (preview) {
        progress(0);
        frame.classList.remove("festive");
        window.DragaoFX.setFestive(false);
      }
    }
  }

  async function playFumble(hero, recovered = 0) {
    const frame = $("stage-frame");
    frame.classList.add("fumble-scene");
    try {
      await window.FumbleScenes.play(hero.id, HERO_COORDS[hero.id], () => {
        window.DragaoAudio.fumble();
        if (recovered > 0) showFloat("+" + recovered + " HP", .5, .73, "heal");
      });
    } finally {
      frame.classList.remove("fumble-scene");
    }
  }

  function holidayQuote(speaker, actionId) {
    return window.DragaoCombat.pickSpeech(window.FalasNatal[speaker], actionId);
  }

  function setupPreview() {
    $("overlay-envelope").classList.add("hidden");
    state.fase = "executando";
    render();
    const panel = document.createElement("div");
    panel.className = "attack-preview";
    $("bottom-hud").replaceChildren(panel);
    const title = document.createElement("strong");
    title.className = "preview-title";
    title.setAttribute("aria-live","polite");
    $("stage-frame").appendChild(title);
    const tabs = document.createElement("div");
    tabs.className = "preview-tabs";
    const choices = document.createElement("div");
    choices.className = "preview-choices";
    panel.append(tabs, choices);

    function chooseMode(mode) {
      const failure = mode === 2;
      const enemies = mode === 3;
      const dragon = mode === 4;
      title.textContent = failure ? "Falhas críticas" : dragon ? "Dragão-Noel" : enemies ? "Papai-Noel Malvado" : "Prévia dos golpes";
      modes.forEach((b,i) => b.setAttribute("aria-pressed", i === mode));
      choices.classList.toggle("enemies",enemies || dragon);
      choices.replaceChildren();
      const roster = dragon ? window.DragonScenes.scenes : enemies ? window.DragaoCombat.enemyAttacks : config.herois;
      for (const entry of roster) {
        const button = document.createElement("button");
        button.style.setProperty("--accent", dragon ? entry.color : enemies ? "#ff947e" : signatures[entry.id].color);
        button.textContent = dragon ? entry.titulo + " · " + entry.name : enemies ? entry.titulo : displayHeroName(entry);
        button.onclick = async () => {
          const buttons = panel.querySelectorAll("button");
          buttons.forEach(b => b.disabled = true);
          button.classList.add("playing");
          if (dragon || enemies) {
            title.textContent = "“" + holidayQuote(dragon ? "dragao" : "santa", entry.id) + "”";
          } else {
            const key = failure ? "falaFalha" : mode === 1 ? "falaCritico" : "falaAtaque";
            title.textContent = "“" + window.DragaoCombat.pickSpeech(entry, key) + "”";
          }
          window.DragaoAudio.click();
          try {
            if (failure) await playFumble(entry);
            else if (dragon) await playDragon(entry.id, true);
            else if (enemies) await playEnemyAttack(entry.id);
            else await playSignature(entry, entry.alvoPadrao, mode === 1, () => {});
            if (!dragon && !failure) await sleep(1050);
          } finally {
            button.classList.remove("playing");
            buttons.forEach(b => b.disabled = false);
          }
        };
        choices.appendChild(button);
      }
    }

    const modes = ["Normal", "Crítico", "Falhas", "Inimigos", "Dragão"].map((label,i) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.className = "preview-mode";
      button.onclick = () => chooseMode(i);
      tabs.appendChild(button);
      return button;
    });
    chooseMode(0);
  }

  async function playCritCutIn(hero, roll) {
    const el = $("crit-cutin");
    const p = $("cutin-portrait");
    const spec = signatures[hero.id];
    el.classList.add("cinematic");
    el.style.setProperty("--accent", spec.color);
    el.querySelector(".cutin-tag").textContent = "🎲 CRÍTICO NATURAL " + roll + "!";
    p.style.backgroundImage = 'url("' + $(spec.group ? "crit-group-src" : "crit-src").src + '")';
    p.style.backgroundSize = spec.group ? "100% 500%" : "100% 300%";
    p.style.backgroundPosition = "center " + spec.row;
    $("cutin-hero").textContent = hero.nome;
    $("cutin-skill").textContent = hero.habilidade;
    el.classList.remove("hidden");
    window.DragaoAudio.crit();
    await sleep(1150);
    el.classList.add("hidden");
  }

  async function animateD20(finalRoll, isCrit) {
    const widget = $("d20-live");
    const num = $("d20-number");
    widget.classList.remove("crit");
    widget.classList.add("rolling");
    window.DragaoAudio.diceRoll();
    for (let i = 0; i < 6; i++) {
      num.textContent = Math.floor(Math.random() * 20) + 1;
      await sleep(50);
    }
    widget.classList.remove("rolling");
    num.textContent = finalRoll;
    if (isCrit) widget.classList.add("crit");
  }

  function renderHeroMarkers() {
    const container = $("hero-markers");
    container.innerHTML = "";
    if (!state) return;

    state.config.herois.forEach((hero) => {
      const [hx, hy] = HERO_COORDS[hero.id] || [0.5, 0.82];
      const selIdx = state.selecionados.indexOf(hero.id);
      const isActing = activeHeroId === hero.id;
      const isSelected = state.fase === "selecao" && selIdx >= 0;

      if (!isActing && !isSelected) return;

      const marker = document.createElement("div");
      marker.className = `hero-marker${isActing ? " acting" : " selected"}`;
      marker.style.left = `${hx * 100}%`;
      marker.style.top = `${hy * 100}%`;
      marker.style.setProperty("--hm-color", hero.cor || "#f5c542");

      if (isActing) {
        marker.innerHTML = `<span class="hm-tag">${HERO_ICONS[hero.id] || "⚔️"} ${escapeHtml(displayHeroName(hero))}</span>`;
      } else {
        marker.innerHTML = `<span class="hm-order">${selIdx + 1}</span>`;
      }
      container.appendChild(marker);
    });
  }

  function renderPartyHealth() {
    // Party HP & badges
    const partyPct = Math.max(0, (state.partyHp / state.partyMaxHp) * 100);
    $("party-hp-fill").style.width = `${partyPct}%`;
    $("party-hp-text").textContent = `${state.partyHp} / ${state.partyMaxHp}`;
    $("party-shield-badge").textContent = `🛡️${state.partyShield}`;
    $("party-shield-badge").classList.toggle("hidden", state.partyShield <= 0);
    $("party-frozen-badge").classList.toggle("hidden", !state.partyFrozen);
  }

  function render() {
    if (!state) return;

    // Visual chain progression on scene-world!
    $("scene-world").dataset.chainsBroken = String(Math.min(3, state.correntesQuebradas));

    // Boss HP
    const bossPct = Math.max(0, (state.santaHp / state.santaMaxHp) * 100);
    $("boss-hp-fill").style.width = `${bossPct}%`;
    $("boss-hp-text").textContent = `${state.santaHp} / ${state.santaMaxHp} HP`;
    $("boss-ice-badge").classList.toggle("hidden", !state.santaIceArmor);

    // Chains
    const pips = $("chain-pips").querySelectorAll(".chain-pip");
    pips.forEach((pip, idx) => {
      const broken = idx < state.correntesQuebradas;
      pip.classList.toggle("broken", broken);
      pip.classList.toggle("intact", !broken);
    });
    $("chain-hp-text").textContent =
      state.correntesQuebradas >= 3
        ? "Livres!"
        : `${state.correnteAtualHp}/${state.correnteMaxHp}`;

    // Compact Telegraph
    $("telegraph-short").textContent = state.telegraph.titulo;
    $("telegraph-detail").textContent = `Próximo golpe: ${state.telegraph.titulo} — ${state.telegraph.detalhe}`;
    $("telegraph-detail").classList.toggle("hidden", !telegraphOpen);

    // Hotspots
    const remChains = Math.max(0, 3 - state.correntesQuebradas);
    $("hs-correntes-val").textContent = remChains;
    $("hs-correntes").classList.toggle("defeated", remChains === 0);
    $("hs-duendes-hp").textContent = state.duendesHp > 0 ? state.duendesHp : "0";
    $("hs-duendes").classList.toggle("defeated", state.duendesHp <= 0);
    $("minion-duendes-down").classList.toggle("hidden", state.duendesHp > 0);
    $("hs-renas-hp").textContent = state.renasHp > 0 ? state.renasHp : "0";
    $("hs-renas").classList.toggle("defeated", state.renasHp <= 0);
    $("minion-renas-down").classList.toggle("hidden", state.renasHp > 0);
    $("boss-layer").classList.toggle("boss-defeated", state.santaHp <= 0);
    $("dragon-layer").classList.toggle("dragon-free", state.correntesQuebradas >= 3);

    document.querySelectorAll(".hotspot").forEach((hs) => {
      hs.classList.toggle("focused", hs.dataset.target === state.alvoFoco);
    });
    $("target-label").textContent = TARGET_LABELS[state.alvoFoco] || "Auto";

    renderPartyHealth();
    $("round-label").textContent = `R${state.rodada}`;

    // Toggle tray collapse + upward scene framing during action + frost vignette when frozen!
    const isActing = state.fase === "executando" || state.fase === "pronto_dragao" || state.fase === "vitoria";
    $("bottom-hud").classList.toggle("is-acting", isActing);
    $("stage-frame").classList.toggle("is-acting", isActing);
    $("stage-frame").classList.toggle("is-frozen", !!state.partyFrozen);
    $("action-banner").classList.toggle("hidden", !isActing);

    // Unleash dragon button
    $("btn-unleash-dragon").classList.toggle("hidden", !dragonReady || state.fase !== "pronto_dragao");

    renderHeroMarkers();

    // Heroes grid with illustrated portraits + Long-Press for collectible Hero Card!
    const grid = $("heroes-grid");
    grid.innerHTML = "";
    const pUrl = getPortraitsUrl();
    state.config.herois.forEach((hero) => {
      const selIdx = state.selecionados.indexOf(hero.id);
      const isSelected = selIdx >= 0;
      const isResting = state.descansando.includes(hero.id);

      const btn = document.createElement("button");
      btn.className = `hero-card${isSelected ? " selected" : ""}${isResting ? " resting" : ""}`;
      btn.title = `${hero.nome} (${hero.classe}) — segure para ver a ficha`;
      btn.innerHTML = `
        ${isSelected ? `<span class="hero-badge">${selIdx + 1}</span>` : ""}
        ${isResting ? `<span class="hero-badge rest">Zz</span>` : ""}
        <div class="hero-avatar" style="background-image:url('${pUrl}');background-position:${PORTRAIT_POS[hero.id] || "0% 0%"};border-color:${hero.cor}"></div>
        <div class="hero-name">${escapeHtml(displayHeroName(hero))}</div>
      `;

      // Long-press (~420ms) opens Hero Card; short tap selects hero!
      let lpTimer = null;
      let lpFired = false;

      btn.addEventListener("pointerdown", () => {
        lpFired = false;
        lpTimer = setTimeout(() => {
          lpFired = true;
          openHeroCard(hero);
        }, 420);
      });

      const cancelLp = () => {
        if (lpTimer) {
          clearTimeout(lpTimer);
          lpTimer = null;
        }
      };

      btn.addEventListener("pointerup", cancelLp);
      btn.addEventListener("pointerleave", cancelLp);
      btn.addEventListener("pointercancel", cancelLp);

      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        cancelLp();
        openHeroCard(hero);
      });

      btn.addEventListener("click", () => {
        if (lpFired) {
          lpFired = false;
          return;
        }
        if (state.fase !== "selecao" || isResting) return;
        const added = window.DragaoCombat.toggleHero(state, hero.id);
        window.DragaoAudio.select(added);
        $("combat-log").textContent = `${hero.nome}: ${hero.habilidade} — ${hero.descricao}`;
        render();
      });

      grid.appendChild(btn);
    });

    // Execute button
    const count = state.selecionados.length;
    $("btn-execute").disabled = !(state.fase === "selecao" && count === 3);
    $("exec-sub").textContent = `${count}/3`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* COLLECTIBLE HERO CARD MODAL + ANIMATED CLASS AURA */
  function openHeroCard(hero) {
    dossierHero = hero;
    window.DragaoAudio.click();
    const card = $("hero-card-modal");
    card.style.setProperty("--card-accent", hero.cor || "#f5c542");

    const portrait = $("dossier-portrait");
    portrait.style.backgroundImage = `url("${getPortraitsUrl()}")`;
    portrait.style.backgroundPosition = PORTRAIT_POS[hero.id] || "0% 0%";

    $("dossier-bonus").textContent = `+${hero.bonus || 5} d20`;
    $("dossier-class").textContent = `${HERO_ICONS[hero.id] || "⚔️"} ${hero.classe}`;
    $("dossier-name").textContent = hero.nome;
    $("dossier-bio").textContent = `“${hero.bio || hero.falaAtaque[0]}”`;
    $("dossier-skill-name").textContent = hero.habilidade;
    $("dossier-skill-desc").textContent = hero.descricao;

    $("overlay-hero-card").classList.remove("hidden");
    startDossierAura(hero.cor || "#f5c542");
  }

  function closeHeroCard() {
    $("overlay-hero-card").classList.add("hidden");
    if (dossierRaf) {
      cancelAnimationFrame(dossierRaf);
      dossierRaf = null;
    }
    dossierParticles = [];
  }

  function startDossierAura(color) {
    const cvs = $("dossier-fx");
    const rect = cvs.parentElement.getBoundingClientRect();
    cvs.width = Math.max(1, Math.floor(rect.width));
    cvs.height = Math.max(1, Math.floor(rect.height));
    const c = cvs.getContext("2d");
    dossierParticles = [];
    for (let i = 0; i < 24; i++) {
      dossierParticles.push({
        x: Math.random() * cvs.width,
        y: Math.random() * cvs.height,
        vx: (Math.random() - 0.5) * 20,
        vy: -18 - Math.random() * 35,
        r: 1.5 + Math.random() * 3,
        a: 0.3 + Math.random() * 0.65,
        color
      });
    }

    if (dossierRaf) cancelAnimationFrame(dossierRaf);
    let last = performance.now();
    function loop(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      c.clearRect(0, 0, cvs.width, cvs.height);
      for (const p of dossierParticles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.burst) {
          p.a -= dt * 1.4;
        } else if (p.y < -8) {
          p.y = cvs.height + 6;
          p.x = Math.random() * cvs.width;
        }
        if (p.a <= 0) continue;
        c.save();
        c.globalAlpha = Math.max(0, p.a);
        c.fillStyle = p.color;
        c.shadowColor = p.color;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      dossierParticles = dossierParticles.filter((p) => !p.burst || p.a > 0);
      dossierRaf = requestAnimationFrame(loop);
    }
    dossierRaf = requestAnimationFrame(loop);
  }

  function triggerDossierSkillPreview() {
    if (!dossierHero) return;
    const soundMap = {
      mago: "lightning",
      tiefling: "fire",
      clerigo: "heal",
      arqueira: "arrow",
      ladino: "chain"
    };
    window.DragaoAudio.hit(soundMap[dossierHero.id] || "slash");
    const wrap = $("dossier-fx").parentElement;
    wrap.classList.remove("pulse");
    void wrap.offsetWidth;
    wrap.classList.add("pulse");
    setTimeout(() => wrap.classList.remove("pulse"), 380);

    const cvs = $("dossier-fx");
    const cx = cvs.width * 0.5;
    const cy = cvs.height * 0.5;
    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 180;
      dossierParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.5 + Math.random() * 4.5,
        a: 1,
        burst: true,
        color: i % 3 === 0 ? "#ffffff" : dossierHero.cor || "#f5c542"
      });
    }
  }

  async function runRound() {
    if (state.fase !== "selecao" || state.selecionados.length !== 3) return;
    telegraphOpen = false;
    state.fase = "executando";
    render();

    const chosenHeroes = state.selecionados
      .map((id) => state.config.herois.find((h) => h.id === id))
      .filter(Boolean);

    for (const hero of chosenHeroes) {
      if (state.fase === "vitoria" || state.fase === "pronto_dragao") break;

      activeHeroId = hero.id;
      setActionBanner(hero.id, hero.nome, null, `Rolando d20 para ${hero.habilidade}...`);
      render();

      const enemies = lightningTargets();
      const previousHp = state.santaHp;
      const partyBefore = state.partyHp;
      const res = window.DragaoCombat.executeHeroAction(state, hero);
      await animateD20(res.roll, res.isCrit);

      const amount = res.target === "santa" && hero.id !== "mago" ? previousHp - state.santaHp : res.damage;
      const summary = res.summary.replace("(-" + res.damage + ")", "(-" + amount + ")");
      setActionBanner(hero.id, hero.nome, res.speech, res.isFumble ? summary : hero.habilidade);
      let impactDelay = 0;

      if (res.isFumble) {
        const recovered = state.partyHp - partyBefore;
        if (hero.id === "clerigo") {
          setActionBanner(hero.id, hero.nome, res.speech,
            summary.replace("+" + res.heal + " HP", "+" + recovered + " HP"));
        }
        render();
        await Promise.all([playFumble(hero, recovered), waitPausable(2700)]);
        continue;
      } else {
        const start = performance.now();
        await playSignature(hero, res.target, res.isCrit, (x, y) => {
          setActionBanner(hero.id, hero.nome, res.speech, summary);
          if (hero.id === "clerigo") {
            showFloat("+" + (state.partyHp - partyBefore) + " HP", x, y - .12, "heal");
          } else {
            const damage = hero.id === "mago" ? previousHp - state.santaHp : amount;
            showFloat((res.isCrit ? "CRÍTICO! -" : "-") + damage, Math.min(x, .83), y - .04, res.isCrit ? "crit" : "dmg");
          }
        }, res.roll, enemies);
        impactDelay = performance.now() - start;
      }

      render();

      if (res.chainEvent && res.chainEvent.brokeChain) {
        await waitPausable(Math.max(1000, 1400 - impactDelay));
        activeHeroId = null;
        const id = state.correntesQuebradas;
        setActionBanner("dragao", "Dragão-Noel", holidayQuote("dragao", id), res.chainEvent.dragonBonusMsg);
        render();
        await Promise.all([playDragon(id), waitPausable(2600)]);
      } else {
        const duration = res.isCrit ? 2700 : 2400;
        const cutInBudget = res.isCrit ? 560 : 0;
        await waitPausable(Math.max(1450, duration + cutInBudget - impactDelay));
      }
    }

    activeHeroId = null;

    if (state.fase === "vitoria") {
      await triggerVictorySequence();
      return;
    }

    if (state.fase === "pronto_dragao") {
      dragonReady = true;
      // Keep the third-chain punchline on screen until the player unleashes the dragon.
      $("action-summary").textContent = "Toque em SOLTAR O DRAGÃO-NOEL!";
      $("action-timer-fill").style.transform = "scaleX(0)";
      $("pause-hint").textContent = "pronto!";
      render();
      return;
    }

    // Enemy turn
    render();
    await sleep(220);
    const attack = state.telegraph;
    const quote = holidayQuote("santa", attack.id);
    setActionBanner("santa", "Papai-Noel Malvado", quote, attack.titulo);
    const attackStart = performance.now();
    await playEnemyAttack(attack.id);
    const enemyRes = window.DragaoCombat.executeEnemyTurn(state);
    if (enemyRes) {
      renderPartyHealth();
      $("stage-frame").classList.toggle("is-frozen", state.partyFrozen);
      $("boss-ice-badge").classList.toggle("hidden", !state.santaIceArmor);
      const extra = enemyRes.notes.length ? ` ${enemyRes.notes.join(" ")}` : "";
      const summary = `Papai-Noel usou ${enemyRes.titulo} (-${enemyRes.danoFinal} HP).${extra}`;
      setActionBanner("santa", "Papai-Noel Malvado", quote, summary);
      $("combat-log").textContent = summary;
      showFloat(
        enemyRes.danoFinal > 0 ? `-${enemyRes.danoFinal} HP` : "BLOQUEADO!",
        0.5,
        0.74,
        enemyRes.danoFinal > 0 ? "dmg" : "heal"
      );
      await waitPausable(Math.max(1700, 2500 - (performance.now() - attackStart)));
      render();
    }

    if (state.fase === "derrota") {
      $("overlay-defeat").classList.remove("hidden");
    }
  }

  async function triggerVictorySequence() {
    activeHeroId = null;
    dragonReady = false;
    setActionBanner(
      "dragao",
      "Dragão-Noel",
      holidayQuote("dragao", 4),
      "Chama festiva derrota o Papai-Noel Malvado!"
    );
    render();

    await playDragon(4);
    window.DragaoAudio.victory();
    populateVictoryCard();
    $("overlay-victory").classList.remove("hidden");
  }

  function populateVictoryCard() {
    $("card-title").textContent = config.tituloCartao;
    $("card-message").textContent = config.mensagemFinal;
    $("card-signature").textContent = config.assinatura;

    // Battle summary pills
    const summary = window.DragaoCombat.getBattleSummary(state);
    const statsEl = $("card-stats");
    statsEl.innerHTML = `
      <span class="stat-pill">⚔️ ${summary.rodadas} ${summary.rodadas === 1 ? "rodada" : "rodadas"}</span>
      <span class="stat-pill">🎲 ${summary.criticos} ${summary.criticos === 1 ? "Crítico 20" : "Críticos 20"}</span>
      <span class="stat-pill">⭐ Destaque: ${escapeHtml(summary.mvpNome)}</span>
    `;

    const list = $("card-heroes-list");
    list.innerHTML = "";
    config.herois.forEach((h) => {
      const chip = document.createElement("span");
      chip.className = "card-hero-chip";
      chip.textContent = `${HERO_ICONS[h.id] || "⚔️"} ${h.nome}`;
      list.appendChild(chip);
    });
  }

  /** Renders a crisp 1080x1920 shareable PNG Christmas Card ("Salvar Lembrança") */
  async function exportMemoryCard() {
    const W = 1080;
    const H = 1920;
    const cvs = document.createElement("canvas");
    cvs.width = W;
    cvs.height = H;
    const c = cvs.getContext("2d");

    // Background artwork
    const img = $("scene-img");
    c.drawImage(img, 0, 0, W, H);

    // Rich dark-gold gradient overlay so card text pops cleanly
    const grad = c.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(6, 10, 18, 0.72)");
    grad.addColorStop(0.32, "rgba(6, 10, 18, 0.22)");
    grad.addColorStop(0.54, "rgba(6, 10, 18, 0.88)");
    grad.addColorStop(1, "rgba(6, 10, 18, 0.96)");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);

    // Ornate golden double frame
    c.strokeStyle = "#f5c542";
    c.lineWidth = 6;
    c.strokeRect(36, 36, W - 72, H - 72);
    c.strokeStyle = "rgba(253, 230, 138, 0.45)";
    c.lineWidth = 2;
    c.strokeRect(52, 52, W - 104, H - 104);

    // Top eyebrow
    c.textAlign = "center";
    c.fillStyle = "#fde68a";
    c.font = "700 28px Inter, sans-serif";
    c.fillText("🐉  O DRAGÃO-NOEL ESTÁ LIVRE!  🎄", W / 2, 126);

    // Card box in lower half
    const summary = window.DragaoCombat.getBattleSummary(state);

    c.fillStyle = "#fde68a";
    c.font = "800 62px Cinzel, Georgia, serif";
    wrapCanvasText(c, config.tituloCartao, W / 2, 1140, W - 180, 72);

    c.fillStyle = "#f1f5f9";
    c.font = "400 34px Inter, sans-serif";
    const msgBottom = wrapCanvasText(c, config.mensagemFinal, W / 2, 1260, W - 190, 48);

    // Stats line
    c.fillStyle = "#f5c542";
    c.font = "700 30px Inter, sans-serif";
    const statsLine = `⚔️ ${summary.rodadas} rodadas   •   🎲 ${summary.criticos} Críticos 20   •   ⭐ Destaque: ${summary.mvpNome}`;
    c.fillText(statsLine, W / 2, msgBottom + 70);

    // Party names
    c.fillStyle = "#cbd5e1";
    c.font = "600 26px Inter, sans-serif";
    const names = config.herois.map((h) => h.nome).join("  •  ");
    const namesBottom = wrapCanvasText(c, names, W / 2, msgBottom + 135, W - 200, 38);

    // Signature
    c.fillStyle = "#f5c542";
    c.font = "700 38px Cinzel, Georgia, serif";
    c.fillText(config.assinatura, W / 2, Math.min(H - 110, namesBottom + 85));

    cvs.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "cartao-dragao-noel.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: config.tituloCartao,
            text: config.assinatura
          });
          return;
        } catch (_) {
          // User canceled or fallback to download
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cartao-dragao-noel.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  function wrapCanvasText(ctx, text, x, startY, maxWidth, lineHeight) {
    const words = String(text).split(/\s+/);
    let line = "";
    let y = startY;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = w;
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function resetBattle() {
    dragonReady = false;
    activeHeroId = null;
    $("stage-frame").classList.remove("festive", "crit-zoom");
    window.DragaoFX.setFestive(false);
    $("overlay-victory").classList.add("hidden");
    $("overlay-defeat").classList.add("hidden");
    telegraphOpen = false;
    state = window.DragaoCombat.createInitialState(config);
    $("combat-log").textContent = "Escolha 3 heróis • segure num herói para ver a ficha!";
    render();
  }

  /* CONFIG MODAL */
  function openConfigModal() {
    $("cfg-titulo").value = config.tituloCartao;
    $("cfg-mensagem").value = config.mensagemFinal;
    $("cfg-assinatura").value = config.assinatura;

    const wrap = $("cfg-heroes-container");
    wrap.innerHTML = "";
    config.herois.forEach((h) => {
      const box = document.createElement("div");
      box.className = "cfg-hero-box";
      box.innerHTML = `
        <div class="cfg-hero-title">${HERO_ICONS[h.id] || "⚔️"} ${escapeHtml(h.classe)} (${escapeHtml(h.habilidade)})</div>
        <label class="field">
          <span>Nome do Amigo / Personagem</span>
          <input data-hero="${h.id}" data-key="nome" type="text" value="${escapeHtml(h.nome)}" />
        </label>
        <label class="field">
          <span>Personalidade / Bio (Card do Herói)</span>
          <input data-hero="${h.id}" data-key="bio" type="text" value="${escapeHtml(h.bio || "")}" />
        </label>
        <label class="field">
          <span>Ataques (uma fala por linha)</span>
          <textarea rows="4" data-hero="${h.id}" data-key="falaAtaque">${escapeHtml(h.falaAtaque.join("\n"))}</textarea>
        </label>
        <label class="field">
          <span>Críticos (uma fala por linha)</span>
          <textarea rows="4" data-hero="${h.id}" data-key="falaCritico">${escapeHtml(h.falaCritico.join("\n"))}</textarea>
        </label>
        <label class="field">
          <span>Falhas críticas (uma fala por linha)</span>
          <textarea rows="4" data-hero="${h.id}" data-key="falaFalha">${escapeHtml(h.falaFalha.join("\n"))}</textarea>
        </label>
      `;
      wrap.appendChild(box);
    });

    $("overlay-config").classList.remove("hidden");
  }

  function readConfigFromModal() {
    const next = JSON.parse(JSON.stringify(config));
    next.tituloCartao = $("cfg-titulo").value.trim() || config.tituloCartao;
    next.mensagemFinal = $("cfg-mensagem").value.trim() || config.mensagemFinal;
    next.assinatura = $("cfg-assinatura").value.trim() || config.assinatura;
    $("cfg-heroes-container")
      .querySelectorAll("[data-hero][data-key]")
      .forEach((inp) => {
        const hero = next.herois.find((h) => h.id === inp.dataset.hero);
        if (hero && inp.value.trim()) {
          hero[inp.dataset.key] = inp.tagName === "TEXTAREA"
            ? [...new Set(inp.value.split("\n").map(line => line.trim()).filter(Boolean))]
            : inp.value.trim();
        }
      });
    return next;
  }

  function populateEnvelope() {
    $("env-from").textContent = config.assinatura;
  }

  function bindEvents() {
    $("btn-open-envelope").addEventListener("click", async () => {
      window.DragaoAudio.crit();
      $("envelope-card").classList.add("opening");
      await sleep(320);
      $("overlay-envelope").classList.add("hidden");
      $("envelope-card").classList.remove("opening");
      $("overlay-start").classList.remove("hidden");
      window.DragaoFX.resize();
    });

    $("btn-env-config").addEventListener("click", () => {
      window.DragaoAudio.click();
      openConfigModal();
    });

    $("btn-start-game").addEventListener("click", () => {
      window.DragaoAudio.click();
      $("overlay-start").classList.add("hidden");
      window.DragaoFX.resize();
    });

    $("btn-start-config").addEventListener("click", () => {
      window.DragaoAudio.click();
      openConfigModal();
    });

    $("btn-open-config").addEventListener("click", () => {
      window.DragaoAudio.click();
      openConfigModal();
    });

    $("btn-victory-config").addEventListener("click", () => {
      window.DragaoAudio.click();
      openConfigModal();
    });

    $("btn-close-config").addEventListener("click", () => {
      $("overlay-config").classList.add("hidden");
    });

    $("btn-save-config").addEventListener("click", () => {
      config = window.DragaoConfig.saveConfig(readConfigFromModal());
      state.config = config;
      populateEnvelope();
      populateVictoryCard();
      render();
      $("overlay-config").classList.add("hidden");
      window.DragaoAudio.click();
    });

    $("btn-export-json").addEventListener("click", () => {
      window.DragaoConfig.exportJson(readConfigFromModal());
    });

    $("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          config = window.DragaoConfig.saveConfig(parsed);
          state.config = config;
          openConfigModal();
          render();
          alert("Grupo importado com sucesso!");
        } catch (_) {
          alert("Arquivo JSON inválido. Verifique o formato e tente novamente.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    $("btn-copy-share").addEventListener("click", async () => {
      const current = window.DragaoConfig.saveConfig(readConfigFromModal());
      config = current;
      state.config = config;
      const url = window.DragaoConfig.buildShareUrl(current);
      try {
        await navigator.clipboard.writeText(url);
        alert("Link personalizado copiado! (Funciona ao hospedar no GitHub Pages.)");
      } catch (_) {
        prompt("Copie o link personalizado:", url);
      }
    });

    $("btn-reset-config").addEventListener("click", () => {
      if (!confirm("Restaurar os nomes das classes, bios e frases padrão?")) return;
      config = window.DragaoConfig.resetConfig();
      state.config = config;
      openConfigModal();
      render();
    });

    $("btn-mute").addEventListener("click", () => {
      const muted = window.DragaoAudio.toggleMute();
      $("btn-mute").textContent = muted ? "🔇" : "🔊";
    });

    $("telegraph-pill").addEventListener("click", () => {
      telegraphOpen = !telegraphOpen;
      window.DragaoAudio.click();
      render();
    });

    // Collectible Hero Card events
    $("btn-close-hero-card").addEventListener("click", closeHeroCard);
    $("btn-dossier-ok").addEventListener("click", closeHeroCard);
    $("overlay-hero-card").addEventListener("click", (e) => {
      if (e.target === $("overlay-hero-card")) closeHeroCard();
    });
    $("btn-test-skill").addEventListener("click", triggerDossierSkillPreview);

    // Tap stage or action banner during execution to PAUSE (1st tap) / CONTINUE (2nd tap)!
    $("scene-world").addEventListener("click", (e) => {
      if (state && state.fase === "executando" && waitCtrl && !e.target.closest("button")) {
        waitCtrl.togglePause();
      }
    });
    $("action-banner").addEventListener("click", () => {
      if (waitCtrl) waitCtrl.togglePause();
    });

    document.querySelectorAll(".hotspot").forEach((hs) => {
      hs.addEventListener("click", () => {
        if (!state || state.fase !== "selecao") return;
        const t = hs.dataset.target;
        state.alvoFoco = state.alvoFoco === t ? "auto" : t;
        window.DragaoAudio.click();
        render();
      });
    });

    $("btn-target-auto").addEventListener("click", () => {
      if (!state || state.fase !== "selecao") return;
      state.alvoFoco = "auto";
      window.DragaoAudio.click();
      render();
    });

    $("btn-execute").addEventListener("click", runRound);

    $("btn-unleash-dragon").addEventListener("click", async () => {
      if (!dragonReady || state.fase !== "pronto_dragao") return;
      window.DragaoCombat.unleashDragon(state);
      await triggerVictorySequence();
    });

    $("btn-save-card-img").addEventListener("click", () => {
      window.DragaoAudio.click();
      exportMemoryCard();
    });

    $("btn-play-again").addEventListener("click", () => {
      window.DragaoAudio.click();
      resetBattle();
    });

    $("btn-retry").addEventListener("click", () => {
      window.DragaoAudio.click();
      resetBattle();
    });
  }

  async function init() {
    const sceneUrl = getSceneUrl();
    $("ambient-bg").style.backgroundImage = `url("${sceneUrl}")`;
    $("dragon-layer").style.backgroundImage = `url("${sceneUrl}")`;
    $("boss-layer").style.backgroundImage = `url("${sceneUrl}")`;
    $("hero-lunge-layer").style.backgroundImage = `url("${sceneUrl}")`;
    config = await window.DragaoConfig.loadConfig();
    state = window.DragaoCombat.createInitialState(config);
    populateEnvelope();
    window.DragaoFX.init($("fx-canvas"));
    if (document.documentElement.hasAttribute("data-preview")) return setupPreview();
    bindEvents();
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
