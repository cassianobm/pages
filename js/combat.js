(function () {
  const MAX_PARTY_HP = 120;
  const MAX_SANTA_HP = 260;
  const CHAIN_HP_PER_LINK = 45;
  const MAX_DUENDES_HP = 55;
  const MAX_RENAS_HP = 65;

  const TELEGRAPHS = [
    {
      id: "martelada",
      titulo: "Martelada Glacial",
      detalhe: "Papai-Noel ergue o martelo de gelo! Dano pesado e chance de congelar o grupo.",
      dano: 26,
      congela: true
    },
    {
      id: "renas",
      titulo: "Investida das Renas",
      detalhe: "As Renas Sombrias preparam uma investida brutal! (A Arqueira pode interromper.)",
      dano: 24,
      requerRenas: true
    },
    {
      id: "machado",
      titulo: "Machado de Bengala Giratório",
      detalhe: "Golpe em área sangrento + Escudo de Gelo no Papai-Noel! (Fogo derrete o gelo.)",
      dano: 22,
      ganhaEscudoGelo: true
    },
    {
      id: "duendes",
      titulo: "Sabotagem dos Duendes",
      detalhe: "Os Duendes-Goblins atacam em bando e tentam apertar as correntes do Dragão!",
      dano: 18,
      requerDuendes: true
    }
  ];

  function createInitialState(config) {
    return {
      config,
      rodada: 1,
      fase: "selecao", // selecao | executando | pronto_dragao | vitoria | derrota
      partyHp: MAX_PARTY_HP,
      partyMaxHp: MAX_PARTY_HP,
      partyShield: 0,
      partyFrozen: false,
      santaProvoked: false,
      renasStunned: false,
      santaHp: MAX_SANTA_HP,
      santaMaxHp: MAX_SANTA_HP,
      santaIceArmor: false,
      duendesHp: MAX_DUENDES_HP,
      duendesMaxHp: MAX_DUENDES_HP,
      renasHp: MAX_RENAS_HP,
      renasMaxHp: MAX_RENAS_HP,
      correntesQuebradas: 0,
      correnteAtualHp: CHAIN_HP_PER_LINK,
      correnteMaxHp: CHAIN_HP_PER_LINK,
      selecionados: [], // up to 3 hero ids
      descansando: [], // hero ids resting this round
      alvoFoco: "auto", // auto | santa | correntes | duendes | renas
      telegraph: TELEGRAPHS[0],
      stats: {
        criticos: 0,
        falhas: 0,
        impactoPorHeroi: {}
      },
      log: [
        "O Papai-Noel Malvado bloqueia o salão! Escolha 3 aventureiros para agir nesta rodada."
      ]
    };
  }

  function pickNextTelegraph(state) {
    const candidates = TELEGRAPHS.filter((t) => {
      if (t.requerRenas && state.renasHp <= 0) return false;
      if (t.requerDuendes && state.duendesHp <= 0) return false;
      return true;
    });
    const idx = state.rodada % candidates.length;
    return candidates[idx] || TELEGRAPHS[0];
  }

  function toggleHero(state, heroId) {
    if (state.fase !== "selecao") return false;
    if (state.descansando.includes(heroId)) return false;
    const idx = state.selecionados.indexOf(heroId);
    if (idx >= 0) {
      state.selecionados.splice(idx, 1);
      return false;
    }
    if (state.selecionados.length >= 3) return false;
    state.selecionados.push(heroId);
    return true;
  }

  function resolveTarget(state, hero) {
    if (hero.id === "clerigo") return "grupo";
    if (state.alvoFoco !== "auto") {
      if (state.alvoFoco === "duendes" && state.duendesHp > 0) return "duendes";
      if (state.alvoFoco === "renas" && state.renasHp > 0) return "renas";
      if (state.alvoFoco === "correntes" && state.correntesQuebradas < 3) return "correntes";
      if (state.alvoFoco === "santa") return "santa";
    }
    // Smart default per hero
    if (hero.alvoPadrao === "correntes" && state.correntesQuebradas < 3) return "correntes";
    if (hero.alvoPadrao === "duendes" && state.duendesHp > 0) return "duendes";
    if (hero.alvoPadrao === "renas" && state.renasHp > 0) return "renas";
    if (state.correntesQuebradas < 3 && hero.id === "arqueira" && state.renasHp <= 0) {
      return "correntes";
    }
    return "santa";
  }

  function applyChainDamage(state, dmg) {
    if (state.correntesQuebradas >= 3) {
      state.santaHp = Math.max(0, state.santaHp - dmg);
      return { brokeChain: false, overflowToSanta: true };
    }
    state.correnteAtualHp -= dmg;
    if (state.correnteAtualHp <= 0) {
      state.correntesQuebradas += 1;
      state.correnteAtualHp = state.correntesQuebradas < 3 ? state.correnteMaxHp : 0;
      let dragonBonusMsg = "";
      if (state.correntesQuebradas === 1) {
        state.duendesHp = Math.max(0, state.duendesHp - 18);
        dragonBonusMsg = "1ª Corrente quebrada! O Dragão-Noel ruge e assusta os duendes (-18 HP)!";
      } else if (state.correntesQuebradas === 2) {
        state.santaIceArmor = false;
        state.duendesHp = Math.max(0, state.duendesHp - 25);
        state.renasHp = Math.max(0, state.renasHp - 25);
        dragonBonusMsg = "2ª Corrente quebrada! O Dragão-Noel cospe fogo natalino nos lacaios e derrete o gelo!";
      } else if (state.correntesQuebradas >= 3) {
        dragonBonusMsg = "TODAS AS CORRENTES QUEBRADAS! Clique em SOLTAR O DRAGÃO-NOEL!";
      }
      return { brokeChain: true, dragonBonusMsg };
    }
    return { brokeChain: false };
  }

  // Each speaker and situation has a separate draw pile across rounds.
  const speechPiles = new Map();
  function pickSpeech(speaker, key) {
    const id = speaker.id + "." + key;
    const lines = Array.isArray(speaker[key]) ? speaker[key] : [speaker[key]];
    let pile = speechPiles.get(id);
    if (!pile || pile.lines !== lines || !pile.remaining.length) {
      pile = { lines, remaining: [...new Set(lines)], last: pile?.last };
      speechPiles.set(id, pile);
    }
    const choices = pile.remaining.length > 1
      ? pile.remaining.filter(line => line !== pile.last)
      : pile.remaining;
    const line = choices[Math.floor(Math.random() * choices.length)];
    pile.remaining.splice(pile.remaining.indexOf(line), 1);
    pile.last = line;
    return line;
  }

  function executeHeroAction(state, hero) {
    const roll = Math.floor(Math.random() * 20) + 1;
    const isCrit = roll === 20 || (hero.id === "ladino" && roll >= 19);
    const isFumble = roll === 1;
    if (isCrit) state.stats.criticos += 1;
    if (isFumble) state.stats.falhas += 1;
    const total = roll + (hero.bonus || 5) - (state.partyFrozen ? 2 : 0);
    const target = resolveTarget(state, hero);

    let fxType = "slash";
    let soundType = "slash";
    let damage = 0;
    let heal = 0;
    let summary = "";
    const speech = pickSpeech(hero, isCrit ? "falaCritico" : isFumble ? "falaFalha" : "falaAtaque");
    let chainEvent = null;

    if (hero.id === "clerigo") {
      fxType = "heal";
      soundType = "heal";
      heal = isCrit ? 42 : isFumble ? 12 : 26;
      state.partyHp = Math.min(state.partyMaxHp, state.partyHp + heal);
      const curedFreeze = state.partyFrozen;
      state.partyFrozen = false;
      if (isCrit) state.partyShield = Math.min(35, state.partyShield + 12);
      summary = `${hero.nome} usou ${hero.habilidade}: +${heal} HP${curedFreeze ? " e descongelou o grupo!" : "!"}`;
    } else if (isFumble) {
      fxType = "slash";
      soundType = "fumble";
      summary = `${hero.nome} tirou 1 no d20! Falha crítica cômica — sem dano.`;
    } else {
      const mult = isCrit ? 1.85 : total >= 12 ? 1.0 : 0.65;

      if (hero.id === "paladino") {
        fxType = "holy";
        soundType = "slash";
        damage = Math.round(28 * mult);
        const shieldAdd = isCrit ? 20 : 12;
        state.partyShield = Math.min(35, state.partyShield + shieldAdd);
        summary = `${hero.nome} acertou ${hero.habilidade} (-${damage}) e deu +${shieldAdd} de Escudo!`;
      } else if (hero.id === "ladino") {
        fxType = target === "correntes" ? "chain" : "slash";
        soundType = target === "correntes" ? "chain" : "slash";
        const base = target === "correntes" ? 36 : 24;
        damage = Math.round(base * mult);
        summary = `${hero.nome} desferiu ${hero.habilidade} (-${damage})!`;
      } else if (hero.id === "mago") {
        fxType = "lightning";
        soundType = "lightning";
        damage = Math.round(20 * mult);
        // AoE on minions + boss
        if (state.duendesHp > 0) state.duendesHp = Math.max(0, state.duendesHp - damage);
        if (state.renasHp > 0) state.renasHp = Math.max(0, state.renasHp - damage);
        state.santaHp = Math.max(0, state.santaHp - Math.round(damage * 0.7));
        summary = `${hero.nome} lançou ${hero.habilidade} em todos os inimigos (-${damage})!`;
      } else if (hero.id === "anao") {
        fxType = "slash";
        soundType = "slash";
        damage = Math.round(26 * mult);
        state.santaProvoked = true;
        summary = `${hero.nome} usou ${hero.habilidade} (-${damage}) e enfraqueceu o próximo golpe do chefe!`;
      } else if (hero.id === "arqueira") {
        fxType = "arrow";
        soundType = "arrow";
        damage = Math.round(27 * mult);
        if (target === "renas" && state.renasHp > 0) {
          state.renasStunned = true;
          summary = `${hero.nome} disparou ${hero.habilidade} (-${damage}) e interrompeu as Renas!`;
        } else {
          summary = `${hero.nome} disparou ${hero.habilidade} (-${damage})!`;
        }
      } else if (hero.id === "tiefling") {
        fxType = "fire";
        soundType = "fire";
        damage = Math.round(30 * mult);
        const melted = state.santaIceArmor;
        state.santaIceArmor = false;
        if (state.duendesHp > 0) state.duendesHp = Math.max(0, state.duendesHp - Math.round(damage * 0.6));
        summary = `${hero.nome} lançou ${hero.habilidade} (-${damage})${melted ? " e derreteu o Escudo de Gelo!" : "!"}`;
      } else if (hero.id === "barbaro") {
        fxType = "slash";
        soundType = "slash";
        const lowHpBonus = state.partyHp < state.partyMaxHp * 0.6 ? 12 : 0;
        damage = Math.round((32 + lowHpBonus) * mult);
        summary = `${hero.nome} atacou com ${hero.habilidade} (-${damage})!`;
      }

      // Apply single-target damage (Mago already applied AoE)
      if (hero.id !== "mago" && damage > 0) {
        if (target === "correntes") {
          chainEvent = applyChainDamage(state, damage);
          if (chainEvent.brokeChain) {
            fxType = "chain";
            soundType = "chain";
          }
        } else if (target === "duendes" && state.duendesHp > 0) {
          state.duendesHp = Math.max(0, state.duendesHp - damage);
        } else if (target === "renas" && state.renasHp > 0) {
          state.renasHp = Math.max(0, state.renasHp - damage);
        } else {
          const finalDmg = state.santaIceArmor ? Math.round(damage * 0.7) : damage;
          state.santaHp = Math.max(0, state.santaHp - finalDmg);
        }
      }
    }

    // Track hero contribution for MVP summary
    const contrib = damage + heal + (chainEvent && chainEvent.brokeChain ? 25 : 0);
    state.stats.impactoPorHeroi[hero.id] = (state.stats.impactoPorHeroi[hero.id] || 0) + contrib;

    // Check immediate state transitions
    if (state.correntesQuebradas >= 3 && state.fase !== "vitoria") {
      state.fase = "pronto_dragao";
    }
    if (state.santaHp <= 0) {
      state.correntesQuebradas = 3;
      state.correnteAtualHp = 0;
      state.fase = "vitoria";
    }

    return {
      hero,
      roll,
      total,
      isCrit,
      isFumble,
      target,
      damage,
      heal,
      fxType,
      soundType,
      speech,
      summary,
      chainEvent
    };
  }

  function executeEnemyTurn(state) {
    if (state.fase === "vitoria" || state.fase === "pronto_dragao") {
      return null;
    }

    const t = state.telegraph;
    let rawDmg = t.dano;
    const notes = [];

    if (t.id === "renas" && state.renasStunned) {
      rawDmg = Math.round(rawDmg * 0.35);
      notes.push("Investida das Renas foi interrompida pela Arqueira!");
    } else if (t.id === "renas" && state.renasHp <= 0) {
      rawDmg = 14;
      notes.push("Sem as Renas, o Papai-Noel improvisa um golpe mais fraco!");
    }

    if (state.duendesHp > 0 && t.id === "duendes" && state.correntesQuebradas < 3) {
      state.correnteAtualHp = Math.min(state.correnteMaxHp, state.correnteAtualHp + 8);
      notes.push("Os Duendes apertaram a corrente (+8 HP no elo)!");
    } else if (state.duendesHp > 0) {
      rawDmg += 5;
    }

    if (state.correntesQuebradas >= 1) {
      rawDmg = Math.max(8, rawDmg - 4);
    }
    if (state.santaProvoked) {
      rawDmg = Math.round(rawDmg * 0.6);
      notes.push("Provocação do Anão reduziu o impacto!");
    }

    let absorbed = 0;
    if (state.partyShield > 0) {
      absorbed = Math.min(state.partyShield, rawDmg);
      state.partyShield -= absorbed;
      rawDmg -= absorbed;
    }

    state.partyHp = Math.max(0, state.partyHp - rawDmg);

    if (t.congela && rawDmg > 0) {
      state.partyFrozen = true;
      notes.push("O grupo ficou Congelado (-2 no d20 até o Clérigo curar).");
    }
    if (t.ganhaEscudoGelo) {
      state.santaIceArmor = true;
      notes.push("Papai-Noel ativou Escudo de Gelo!");
    }

    // Prepare next round
    state.descansando = [...state.selecionados];
    state.selecionados = [];
    state.santaProvoked = false;
    state.renasStunned = false;
    state.rodada += 1;
    state.telegraph = pickNextTelegraph(state);

    if (state.partyHp <= 0) {
      state.fase = "derrota";
    } else {
      state.fase = "selecao";
    }

    return {
      titulo: t.titulo,
      danoFinal: rawDmg,
      absorvido: absorbed,
      notes
    };
  }

  function unleashDragon(state) {
    state.santaHp = 0;
    state.duendesHp = 0;
    state.renasHp = 0;
    state.fase = "vitoria";
  }

  function getBattleSummary(state) {
    let mvpHero = state.config.herois[0];
    let bestScore = -1;
    state.config.herois.forEach((h) => {
      const sc = state.stats.impactoPorHeroi[h.id] || 0;
      if (sc > bestScore) {
        bestScore = sc;
        mvpHero = h;
      }
    });
    return {
      rodadas: state.rodada,
      criticos: state.stats.criticos,
      falhas: state.stats.falhas,
      mvpNome: mvpHero ? mvpHero.nome : "Grupo",
      mvpId: mvpHero ? mvpHero.id : "paladino"
    };
  }

  window.DragaoCombat = {
    enemyAttacks: TELEGRAPHS.map(({id, titulo}) => ({id, titulo})),
    createInitialState,
    toggleHero,
    pickSpeech,
    executeHeroAction,
    executeEnemyTurn,
    unleashDragon,
    getBattleSummary
  };
})();
