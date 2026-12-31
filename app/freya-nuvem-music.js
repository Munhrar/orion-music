// Freya na nuvem — Orion Music (v1.0.8).
// Freya automática: sem chave, sem conta e sem configuração para o cliente.
// Só age quando o programa chama uma das funções (clique do cliente).
// Envia somente o pedido e nomes de artistas/gêneros: nenhum áudio,
// nenhuma letra completa, nenhuma senha e nenhum token de outro serviço.

(function (global) {
  "use strict";

  // URL publicada do serviço (único lugar).
  const FREYA_NUVEM_URL = "https://orion-freya-nuvem.cmteduandrade.workers.dev/freya";

  const APP = "orion-music";
  const CHAVE_ID = "orion-music-freya-instalacao";
  const CHAVE_ATIVA = "orion-music-freya-nuvem-ativa";
  const TEMPO_LIMITE_MS = 30000;

  const AVISO_PRIVACIDADE_FREYA_MUSIC =
    "A Freya funciona na nuvem do Orion, de graça e sem você configurar nada. " +
    "Só o seu pedido e os nomes de artistas e gêneros são enviados ao serviço " +
    "para gerar a resposta. Nenhuma música, nenhuma letra e nenhuma senha saem " +
    "do seu aparelho, e nada fica guardado no serviço. Você pode desligar a " +
    "Freya na nuvem quando quiser; o Orion Music continua funcionando sem ela.";

  // Armazenamento: localStorage no app (Electron/Capacitor/navegador);
  // memória como reserva (teste em Node ou ambiente sem localStorage).
  const memoria = new Map();
  function ler(chave) {
    try {
      if (typeof localStorage !== "undefined") return localStorage.getItem(chave);
    } catch (e) { /* cai para a memória */ }
    return memoria.has(chave) ? memoria.get(chave) : null;
  }
  function gravar(chave, valor) {
    try {
      if (typeof localStorage !== "undefined") { localStorage.setItem(chave, valor); return; }
    } catch (e) { /* cai para a memória */ }
    memoria.set(chave, valor);
  }

  function idInstalacaoAnonimo() {
    // Gerado uma vez no aparelho; não identifica a pessoa nem conta nenhuma.
    let id = ler(CHAVE_ID);
    if (!id) {
      const aleatorio = (global.crypto && typeof global.crypto.randomUUID === "function")
        ? global.crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2, 14);
      id = "inst-" + aleatorio;
      gravar(CHAVE_ID, id);
    }
    return id;
  }

  // Desligável: padrão ligada, mas só age sob chamada explícita (clique).
  // Desligada, nenhuma função faz pedido de rede.
  function freyaNuvemAtiva() {
    return ler(CHAVE_ATIVA) !== "0";
  }
  function definirFreyaNuvemAtiva(ativa) {
    gravar(CHAVE_ATIVA, ativa ? "1" : "0");
    return freyaNuvemAtiva();
  }

  function limparTexto(valor, maximo) {
    return String(valor == null ? "" : valor).replace(/\s+/g, " ").trim().slice(0, maximo);
  }

  // Aceita textos ("Rock") ou objetos { artista, genero } / { nome, genero }.
  // Qualquer outro campo do objeto (título, letra, url, senha...) é ignorado
  // de propósito: só nome de artista e gênero podem sair do aparelho.
  function montarListaArtistasGeneros(artistasGeneros) {
    if (!Array.isArray(artistasGeneros)) return [];
    const vistos = new Set();
    const lista = [];
    for (const item of artistasGeneros) {
      let rotulo = "";
      if (typeof item === "string") {
        rotulo = limparTexto(item, 80);
      } else if (item && typeof item === "object") {
        const artista = limparTexto(item.artista || item.nome, 80);
        const genero = limparTexto(item.genero || item["gênero"], 40);
        rotulo = artista && genero ? artista + " (" + genero + ")" : (artista || genero);
      }
      const chave = rotulo.toLowerCase();
      if (rotulo && !vistos.has(chave)) { vistos.add(chave); lista.push(rotulo); }
      if (lista.length >= 80) break;
    }
    return lista;
  }

  async function chamarFreya(acao, texto, opcoes) {
    if (!freyaNuvemAtiva()) {
      throw new Error(
        "A Freya na nuvem está desligada. Ligue a opção da Freya para usar " +
        "este recurso — suas músicas e rádios continuam funcionando normalmente."
      );
    }
    const textoLimpo = String(texto || "").trim().slice(0, 4000);
    if (!textoLimpo) {
      throw new Error("Escreva o que você quer pedir para a Freya e tente de novo.");
    }
    const fetchFn = (opcoes && opcoes.fetchFn) || global.fetch;
    if (typeof fetchFn !== "function") {
      throw new Error("Não consegui falar com a Freya na nuvem agora. Confira sua internet e tente de novo — suas músicas continuam tocando normalmente.");
    }

    let controlador = null;
    let relogio = null;
    const pedido = {
      method: "POST",
      headers: { "content-type": "application/json" }, // sem chave, sem senha
      body: JSON.stringify({
        app: APP,
        acao: acao,
        texto: textoLimpo,
        instalacao: idInstalacaoAnonimo(),
      }),
    };
    if (typeof AbortController !== "undefined") {
      controlador = new AbortController();
      pedido.signal = controlador.signal;
      relogio = setTimeout(function () { controlador.abort(); }, TEMPO_LIMITE_MS);
    }

    let respostaHttp;
    try {
      respostaHttp = await fetchFn(FREYA_NUVEM_URL, pedido);
    } catch (e) {
      throw new Error("Não consegui falar com a Freya na nuvem agora. Confira sua internet e tente de novo — suas músicas continuam tocando normalmente.");
    } finally {
      if (relogio) clearTimeout(relogio);
    }

    const dados = await respostaHttp.json().catch(function () { return null; });
    if (!respostaHttp.ok || !dados || !dados.ok) {
      throw new Error(
        (dados && dados.mensagem) ||
        "A Freya não respondeu agora. Tente de novo em alguns instantes — suas músicas continuam tocando normalmente."
      );
    }
    if (typeof dados.resposta !== "string" || !dados.resposta.trim()) {
      throw new Error("A Freya não respondeu agora. Tente de novo em alguns instantes — suas músicas continuam tocando normalmente.");
    }
    return dados.resposta.trim();
  }

  // pedido: ex. "monta uma playlist para treinar" / "algo relaxante anos 80".
  // artistasGeneros: só nomes, ex. ["Legião Urbana", { artista: "X", genero: "rock" }].
  async function montarPlaylistClima(pedido, artistasGeneros, opcoes) {
    const pedidoLimpo = limparTexto(pedido, 500);
    if (!pedidoLimpo) {
      throw new Error("Escreva o clima da playlist (ex.: para treinar, para relaxar, anos 80) e tente de novo.");
    }
    const lista = montarListaArtistasGeneros(artistasGeneros);
    const texto =
      "Pedido: " + pedidoLimpo + "\n" +
      "Artistas e gêneros da minha biblioteca (só nomes): " +
      (lista.length ? lista.join(", ") : "(nenhum informado)");
    return chamarFreya("playlist-clima", texto, opcoes);
  }

  // texto: a recomendação/pedido em palavras do cliente (ex.: "mais parecido
  // com Legião Urbana, menos sertanejo"). Não colar letra de música aqui.
  async function explicarRecomendacao(texto, opcoes) {
    return chamarFreya("explicar-recomendacao", limparTexto(texto, 2000), opcoes);
  }

  // texto: o clima desejado (ex.: "algo animado de Miami"). O programa pode
  // acrescentar só nomes/estilos das rádios do catálogo, nunca endereços de
  // stream com token nem senha.
  async function sugerirRadioClima(texto, opcoes) {
    return chamarFreya("radio-clima", limparTexto(texto, 3000), opcoes);
  }

  const api = {
    FREYA_NUVEM_URL: FREYA_NUVEM_URL,
    AVISO_PRIVACIDADE_FREYA_MUSIC: AVISO_PRIVACIDADE_FREYA_MUSIC,
    montarPlaylistClima: montarPlaylistClima,
    explicarRecomendacao: explicarRecomendacao,
    sugerirRadioClima: sugerirRadioClima,
    freyaNuvemAtiva: freyaNuvemAtiva,
    definirFreyaNuvemAtiva: definirFreyaNuvemAtiva,
    idInstalacaoAnonimo: idInstalacaoAnonimo,
  };

  global.FreyaNuvemMusic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
