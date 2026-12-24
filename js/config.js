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
        falaAtaque: [
          "Pela luz do Solstício, devolva o Natal!",
          "Em nome da luz, largue o saco e solte o dragão!",
          "Jurei proteger os inocentes. O Ladino vem de brinde.",
          "Última chance de entrar na lista dos bonzinhos!"
        ],
        falaCritico: [
          "JULGAMENTO DIVINO! Crítico direto na barba!",
          "Até a minha espada disse amém!",
          "Ouvi um coral. Vocês também ouviram, né?",
          "O céu aprovou. Mandou até recibo em duas vias!"
        ],
        falaFalha: [
          "Minha armadura congelou... alguém tem óleo?",
          "Ó luz divina, descongela primeiro o joelho!",
          "Se alguém me lamber, vai ficar preso também.",
          "A viseira fechou. Quem apagou o Solstício?"
        ]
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
        falaAtaque: [
          "Ninguém olha para as correntes... ótimo.",
          "Se acharem uma carteira, eu já achei primeiro.",
          "Eu distraio. Vocês juram que eu tava na ceia.",
          "Mestre, dá pra fazer isso sem largar o panetone?"
        ],
        falaCritico: [
          "Um corte cirúrgico! Esse elo já era!",
          "Nem eu me vi fazendo isso.",
          "Foi tão limpo que até o Paladino bateu palma!",
          "E ainda deu tempo de trocar as etiquetas dos presentes."
        ],
        falaFalha: [
          "Escorreguei num laço de presente...",
          "Quem foi o gênio que embrulhou o chão?",
          "Continuo furtivo se todo mundo fingir que não viu?",
          "Caí de propósito. Tô procurando uma moeda."
        ]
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
        falaAtaque: [
          "Que os pisca-piscas sintam a fúria arcana!",
          "Pelo meu cálculo, só a árvore corre risco.",
          "Todo mundo de bota de borracha? Tarde demais.",
          "Passei a noite estudando. Agora sei qual fio puxar."
        ],
        falaCritico: [
          "SOBRECARGA DE NATAL! Todo mundo frito!",
          "Acho que acendi a vila inteira.",
          "Anotem isso! Principalmente a parte em que deu certo!",
          "Três anos de academia arcana pra ouvir um belo TZZZÁ!"
        ],
        falaFalha: [
          "Soltei apenas faíscas decorativas...",
          "Quem traduziu “corrente elétrica” como “decoração”?",
          "Tem uma lâmpada queimada. Agora é achar qual.",
          "Eu pedi raios. O grimório entendeu luz ambiente."
        ]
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
        falaAtaque: [
          "Ei, velhote! Minha barba é melhor que a tua!",
          "Essa barba aí é colada. Vem cá que eu provo!",
          "Minha avó quebra gelo assim com o abridor de garrafa.",
          "Se eu ganhar, quero o barril. Se eu perder, também."
        ],
        falaCritico: [
          "PELA BIGORNA! Esse machado cantou alto!",
          "Essa aí meu avô sentiu. E ele mora dentro da montanha!",
          "Esse foi em dó maior. A dó é toda tua!",
          "Agora até a tua barba tá de pé!"
        ],
        falaFalha: [
          "Bati o machado no gelo e fiquei preso!",
          "Não puxa a barba! Puxa o CABO!",
          "Tô só testando a resistência do piso. Passou.",
          "Quem botou uma montanha debaixo desse gelo?"
        ]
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
        falaAtaque: [
          "Na mosca — mesmo no meio da nevasca.",
          "Anão, abaixa a cabeça. Mais um pouquinho. Ótimo.",
          "Vento norte, neve fina e um Bárbaro na frente.",
          "Se essa flecha voltar com um laço, é minha."
        ],
        falaCritico: [
          "TIRO PERFEITO! Direto no ponto fraco!",
          "Acertei bem onde o mestre disse que era impossível.",
          "Podem medir com a régua. Eu espero.",
          "Acertei entre os flocos. Não queria estragar a neve."
        ],
        falaFalha: [
          "A flecha derrubou uma bolinha da árvore...",
          "Em minha defesa, a bolinha se mexeu.",
          "Eu disse que acertava a vermelha. Qual era a dúvida?",
          "Centenas de anos de treino. E lá se vai a herança da vó."
        ]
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
        falaAtaque: [
          "Está frio aqui... deixa eu acender a lareira!",
          "Qual é o raio da sala? Ah, já lancei.",
          "Prometo que dessa vez eu li a parte sobre aliados.",
          "Quem pediu a ceia bem passada?"
        ],
        falaCritico: [
          "CASTANHAS ASSADAS! Explosão infernal!",
          "O peru tá pronto. A assadeira também.",
          "Meu patrono pediu a receita!",
          "Acho que inventei o verão no Polo Norte."
        ],
        falaFalha: [
          "Chamusquei só meu próprio cachecol...",
          "Cheiro de lã queimada... Ah. Sou eu.",
          "Esse cachecol era resistente ao frio. Ao frio.",
          "Meu patrono vai descontar isso do meu salário."
        ]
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
        falaAtaque: [
          "Que o espírito natalino restaure nossas forças!",
          "Fila única! Quem disse “confia” vai pro fim.",
          "Eu vi quem pisou na armadilha. De novo.",
          "Que a luz nos guie. Principalmente na volta da taverna."
        ],
        falaCritico: [
          "MILAGRE DE NATAL! Cura total e bênção no grupo!",
          "Até a dor nas costas do mestre passou!",
          "Quem tava vendo a luz no fim do túnel, pode voltar!",
          "Milagre aprovado! Nem pediram comprovante de fé."
        ],
        falaFalha: [
          "Rezei o verso errado... mas ainda esquentou!",
          "Pedi uma cura quente e veio com canela.",
          "Alguém aqui tem intolerância a milagre com leite?",
          "Página errada. Esse era o livro de receitas da abadia."
        ]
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
        falaAtaque: [
          "NINGUÉM ROUBA O DRAGÃO-NOEL!",
          "EU VOU CONTAR ATÉ TRÊS! UM! TRÊS!",
          "CADÊ QUEM BOTOU UVA-PASSA NO MEU ARROZ?",
          "MESTRE, POSSO ROLAR INTIMIDAÇÃO COM O MACHADO?"
        ],
        falaCritico: [
          "FÚRIA MÁXIMA! O trenó inteiro tremeu!",
          "ISSO FOI COM A MÃO QUE SEGURA O PRATO!",
          "OUVIRAM O ECO? ELE TAMBÉM TÁ COM RAIVA!",
          "AGORA EU ENTENDI O QUE É ESPÍRITO NATALINO!"
        ],
        falaFalha: [
          "Gritei tão alto que caiu neve na minha cabeça!",
          "EU DISSE NEVE ATÉ O JOELHO!",
          "ALGUÉM VIU MEU CORPO?",
          "EU TÔ CALMO. TÔ ATÉ ESFRIANDO."
        ]
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const speechKeys = ["falaAtaque", "falaCritico", "falaFalha"];

  function normalizeLines(value, defaults) {
    // Legacy files store a single line. Keep it alongside the new alternatives.
    const lines = typeof value === "string" && value.trim()
      ? [value, ...defaults.slice(1)]
      : Array.isArray(value) ? value : [];
    const unique = [...new Set(lines.filter(v => typeof v === "string").map(v => v.trim()).filter(Boolean))];
    return unique.length ? unique : defaults;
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
          ...Object.fromEntries(speechKeys.map(key => [key, normalizeLines(match[key], defHero[key])]))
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
      herois: cfg.herois.map(h => {
        const defaults = DEFAULT_CONFIG.herois.find(d => d.id === h.id);
        const changes = { id: h.id };
        for (const key of ["nome", "bio", ...speechKeys]) {
          if (JSON.stringify(h[key]) !== JSON.stringify(defaults[key])) changes[key] = h[key];
        }
        return changes;
      })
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
