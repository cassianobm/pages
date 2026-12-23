(function () {
  const STORAGE_KEY = "dragao_noel_grupo_v1";

  const DEFAULT_CONFIG = {
    tituloCartao: "Feliz Natal, Aventureiros!",
    mensagemFinal:
      "O Dragão-Noel está livre, o Papai-Noel Malvado foi derrotado e os presentes estão a salvo! Que o próximo ano traga muitos críticos naturais, boas rolagens e mesas inesquecíveis para todo o grupo.",
    assinatura: "Com carinho, Cassiano",
    herois: [
      {
        id: "paladino",
        classe: "Paladino",
        nome: "Paladino",
        cor: "#f5c542",
        habilidade: "Golpe Divino",
        descricao: "Dano radiante alto no chefe e aplica Escudo Protetor no grupo.",
        bio: "Sempre o primeiro a se jogar na frente do perigo — e a lembrar o grupo de fazer o que é certo.",
        alvoPadrao: "santa",
        bonus: 5,
        falaAtaque: "Pela luz do Solstício, devolva o Natal!",
        falaCritico: "JULGAMENTO DIVINO! Crítico direto na barba!",
        falaFalha: "Minha armadura congelou... alguém tem óleo?"
      },
      {
        id: "ladino",
        classe: "Ladino",
        nome: "Ladino",
        cor: "#a78bfa",
        habilidade: "Corte Furtivo",
        descricao: "Dano dobrado nas Correntes do Dragão-Noel e alta chance de crítico.",
        bio: "Especialista em abrir fechaduras, cortar correntes e 'guardar' qualquer presente que cair pelo caminho.",
        alvoPadrao: "correntes",
        bonus: 6,
        falaAtaque: "Ninguém olha para as correntes... ótimo.",
        falaCritico: "Um corte cirúrgico! Esse elo já era!",
        falaFalha: "Escorreguei num laço de presente..."
      },
      {
        id: "mago",
        classe: "Mago",
        nome: "Mago",
        cor: "#38bdf8",
        habilidade: "Relâmpago em Cadeia",
        descricao: "Atinge Duendes, Renas e Papai-Noel ao mesmo tempo.",
        bio: "Leu três grimórios sobre o Solstício de Inverno e resolve qualquer discussão com um raio em área.",
        alvoPadrao: "duendes",
        bonus: 5,
        falaAtaque: "Que os pisca-piscas sintam a fúria arcana!",
        falaCritico: "SOBRECARGA DE NATAL! Todo mundo frito!",
        falaFalha: "Soltei apenas faíscas decorativas..."
      },
      {
        id: "anao",
        classe: "Guerreiro Anão",
        nome: "Guerreiro Anão",
        cor: "#fb923c",
        habilidade: "Provocar & Machado",
        descricao: "Golpe pesado no chefe e reduz o próximo ataque inimigo.",
        bio: "Orgulhoso da barba e teimoso como granito. Aceita qualquer desafio que envolva um machado maior.",
        alvoPadrao: "santa",
        bonus: 5,
        falaAtaque: "Ei, velhote! Minha barba é melhor que a tua!",
        falaCritico: "PELA BIGORNA! Esse machado cantou alto!",
        falaFalha: "Bati o machado no gelo e fiquei preso!"
      },
      {
        id: "arqueira",
        classe: "Arqueira Elfa",
        nome: "Arqueira Elfa",
        cor: "#4ade80",
        habilidade: "Flecha Precisa",
        descricao: "Interrompe a investida das Renas ou acerta um elo das Correntes.",
        bio: "Olhos de águia e paciência élfica — nunca erra um alvo em movimento e já viu a armadilha antes de todos.",
        alvoPadrao: "renas",
        bonus: 6,
        falaAtaque: "Na mosca — mesmo no meio da nevasca.",
        falaCritico: "TIRO PERFEITO! Direto no ponto fraco!",
        falaFalha: "A flecha derrubou uma bolinha da árvore..."
      },
      {
        id: "tiefling",
        classe: "Bruxo Tiefling",
        nome: "Bruxo Tiefling",
        cor: "#f97316",
        habilidade: "Bola de Fogo",
        descricao: "Dano em área que derrete o escudo de gelo do Papai-Noel.",
        bio: "Não importa o tamanho da sala nem o quanto está nevando: a resposta certa é sempre Bola de Fogo.",
        alvoPadrao: "santa",
        bonus: 5,
        falaAtaque: "Está frio aqui... deixa eu acender a lareira!",
        falaCritico: "CASTANHAS ASSADAS! Explosão infernal!",
        falaFalha: "Chamusquei só meu próprio cachecol..."
      },
      {
        id: "clerigo",
        classe: "Clérigo",
        nome: "Clérigo",
        cor: "#fde047",
        habilidade: "Cura Radiante",
        descricao: "Recupera HP do grupo e remove efeito de Congelado.",
        bio: "Mantém todo mundo vivo enquanto suspira com as ideias malucas do grupo. Verdadeiro espírito natalino.",
        alvoPadrao: "grupo",
        bonus: 5,
        falaAtaque: "Que o espírito natalino restaure nossas forças!",
        falaCritico: "MILAGRE DE NATAL! Cura total e bênção no grupo!",
        falaFalha: "Rezei o verso errado... mas ainda esquentou!"
      },
      {
        id: "barbaro",
        classe: "Bárbaro",
        nome: "Bárbaro",
        cor: "#f87171",
        habilidade: "Fúria do Solstício",
        descricao: "Dano massivo no Papai-Noel (ainda maior quando o grupo está ferido).",
        bio: "Não usa casaco nem no Polo Norte. Entra em fúria só de ouvir que alguém tentou cancelar a ceia.",
        alvoPadrao: "santa",
        bonus: 5,
        falaAtaque: "NINGUÉM ROUBA O DRAGÃO-NOEL!",
        falaCritico: "FÚRIA MÁXIMA! O trenó inteiro tremeu!",
        falaFalha: "Gritei tão alto que caiu neve na minha cabeça!"
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeWithDefaults(incoming) {
    const base = clone(DEFAULT_CONFIG);
    if (!incoming || typeof incoming !== "object") return base;
    if (typeof incoming.tituloCartao === "string" && incoming.tituloCartao.trim()) {
      base.tituloCartao = incoming.tituloCartao.trim();
    }
    if (typeof incoming.mensagemFinal === "string" && incoming.mensagemFinal.trim()) {
      base.mensagemFinal = incoming.mensagemFinal.trim();
    }
    if (typeof incoming.assinatura === "string" && incoming.assinatura.trim()) {
      base.assinatura = incoming.assinatura.trim();
    }
    if (Array.isArray(incoming.herois)) {
      base.herois = base.herois.map((defHero, idx) => {
        const match =
          incoming.herois.find((h) => h && h.id === defHero.id) ||
          incoming.herois[idx];
        if (!match || typeof match !== "object") return defHero;
        return {
          ...defHero,
          nome: typeof match.nome === "string" && match.nome.trim() ? match.nome.trim() : defHero.nome,
          bio: typeof match.bio === "string" && match.bio.trim() ? match.bio.trim() : defHero.bio,
          falaAtaque:
            typeof match.falaAtaque === "string" && match.falaAtaque.trim()
              ? match.falaAtaque.trim()
              : defHero.falaAtaque,
          falaCritico:
            typeof match.falaCritico === "string" && match.falaCritico.trim()
              ? match.falaCritico.trim()
              : defHero.falaCritico,
          falaFalha:
            typeof match.falaFalha === "string" && match.falaFalha.trim()
              ? match.falaFalha.trim()
              : defHero.falaFalha
        };
      });
    }
    return base;
  }

  async function loadConfig() {
    // 1. Check URL hash ?grupo=<base64> for shared personalized card
    try {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get("grupo");
      if (shared) {
        const jsonStr = decodeURIComponent(escape(atob(shared)));
        return mergeWithDefaults(JSON.parse(jsonStr));
      }
    } catch (_) {
      // Ignore malformed share link
    }

    // 2. Check localStorage edits
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return mergeWithDefaults(JSON.parse(saved));
      }
    } catch (_) {
      // Ignore storage restrictions
    }

    // 3. Check embedded JSON (used in single-HTML build)
    if (window.__EMBEDDED_GRUPO__) {
      return mergeWithDefaults(window.__EMBEDDED_GRUPO__);
    }

    // 4. Try fetching data/grupo.json when served over HTTP(S)
    if (window.location.protocol !== "file:") {
      try {
        const resp = await fetch("data/grupo.json", { cache: "no-store" });
        if (resp.ok) {
          const parsed = await resp.json();
          return mergeWithDefaults(parsed);
        }
      } catch (_) {
        // Fallback to defaults
      }
    }

    return clone(DEFAULT_CONFIG);
  }

  function saveConfig(cfg) {
    const clean = mergeWithDefaults(cfg);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (_) {}
    return clean;
  }

  function resetConfig() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    return clone(DEFAULT_CONFIG);
  }

  function exportJson(cfg) {
    const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "grupo-dragao-noel.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildShareUrl(cfg) {
    const compact = {
      tituloCartao: cfg.tituloCartao,
      mensagemFinal: cfg.mensagemFinal,
      assinatura: cfg.assinatura,
      herois: cfg.herois.map((h) => ({
        id: h.id,
        nome: h.nome,
        bio: h.bio,
        falaAtaque: h.falaAtaque,
        falaCritico: h.falaCritico,
        falaFalha: h.falaFalha
      }))
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
    const base = window.location.origin + window.location.pathname;
    return `${base}?grupo=${encodeURIComponent(encoded)}`;
  }

  window.DragaoConfig = {
    DEFAULT_CONFIG,
    loadConfig,
    saveConfig,
    resetConfig,
    mergeWithDefaults,
    exportJson,
    buildShareUrl
  };
})();
