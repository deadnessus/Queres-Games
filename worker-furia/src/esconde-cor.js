// Esconde Cor online: o servidor da sala, para o Worker do Fúria (worker-furia/src/esconde-cor.js no queres-games).
// Feito pelo `npm run servidor` do repositório deadnessus/esconde-esconde, versão d58afe6.
// Não edite aqui: mude servidor/sala.js ou src/rodada/mensagens.js lá e copie de novo (servidor/LEIA-ME.md).

// src/rodada/mensagens.js
var PROTOCOLO = 1;
var casas = (x, c) => Math.round(x * c) / c + 0;
var FERRAMENTAS = ["balao", "punhado", "pichkari", "carimbo", "banho", "encher", "desfazer", "recomeco"];
var CODIGO = Object.freeze(Object.fromEntries(FERRAMENTAS.map((f, i) => [f, i + 1])));
var PADROES = ["folhas", "grama", "madeira", "listras"];
var BRACOS = ["pose", "aberto", "cima"];
var LIMITES = Object.freeze({
  ossos: 40,
  // o contrato do boneco: até 40 ossos
  pontos: 1200,
  // pontos num traço do pichkari (uns 5 m de pano, de 4 em 4 mm)
  poseId: 1e6,
  longe: 1e3,
  // metros
  pitada: 16,
  carga: 8,
  lista: 40,
  // linhas numa mensagem da lista (quem chega recebe a lista em partes)
  parte: 160 * 1024,
  // e até 160 KB de texto em cada parte (o servidor recusa mensagem de mais de 256 KB; um traço
  //                    comprido do pichkari tem uns 70 KB, então cabe sempre pelo menos uma linha)
  linhas: 400,
  // linhas guardadas na lista de quem pinta (o resto, o mais antigo, sai)
  poses: 64
  // poses no andar (as da fábrica)
});
var _a = new Float64Array(16);
var _b = new Float64Array(16);
var finito = (x, lim = LIMITES.longe) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= lim;
var inteiro = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
function vetor(v, n, lim) {
  if (!Array.isArray(v)) return null;
  if (v.length === 0) return [];
  if (v.length !== n) return null;
  for (const x of v) if (!finito(x, lim)) return null;
  return v.slice();
}
var PRECISA = {
  balao: ["pitadas", "direcao", "pose"],
  punhado: ["pitadas", "ponto", "direcao", "pose"],
  carimbo: ["pitadas", "ponto", "direcao", "pose", "cima", "padrao"],
  pichkari: ["pitadas", "direcao", "pose", "pontos"],
  banho: [],
  encher: ["pitadas"]
};
function limparPasso(d, { ossos = LIMITES.ossos } = {}) {
  if (!Array.isArray(d) || !d.length) return null;
  const cod = d[0];
  if (cod === CODIGO.desfazer || cod === CODIGO.recomeco) return d.length === 1 ? [cod] : null;
  if (!inteiro(cod, 1, 6) || d.length !== 13) return null;
  if (!inteiro(d[1], 0, 4294967295) || !finito(d[2], 1) || d[2] < 0) return null;
  const pitadas = vetor(d[3], 8, LIMITES.pitada);
  const ponto = vetor(d[4], 3), normal = vetor(d[5], 3, 2), posicao = vetor(d[6], 3), direcao = vetor(d[7], 3, 2);
  const cima = vetor(d[9], 3, 2);
  if (!pitadas || !ponto || !normal || !posicao || !direcao || !cima) return null;
  if (pitadas.some((p2) => p2 < 0)) return null;
  if (!inteiro(d[8], 0, PADROES.length)) return null;
  if (!(d[10] === -1 || finito(d[10], LIMITES.carga) && d[10] >= 0)) return null;
  const p = d[11];
  if (!Array.isArray(p) || p.length % 7 || p.length > 7 * LIMITES.pontos) return null;
  for (let i = 0; i < p.length; i++) {
    const j = i % 7;
    if (j === 6 ? !(p[i] === 0 || p[i] === 1) : !finito(p[i], j < 3 ? LIMITES.longe : 2)) return null;
  }
  const r = d[12];
  if (!Array.isArray(r) || r.length === 2) return null;
  if (r.length) {
    if (!inteiro(r[0], 1, LIMITES.poseId)) return null;
    const n = (r.length - 1) / 12;
    if (r.length > 1 && (!Number.isInteger(n) || n > ossos)) return null;
    for (let i = 1; i < r.length; i++) if (!finito(r[i])) return null;
  }
  const tem = { pitadas: pitadas.some((x) => x > 0), ponto: ponto.length > 0, direcao: direcao.length > 0, pose: r.length > 0, cima: cima.length > 0, padrao: d[8] > 0, pontos: p.length > 0 };
  for (const coisa of PRECISA[FERRAMENTAS[cod - 1]]) if (!tem[coisa]) return null;
  return [cod, d[1], d[2], pitadas, ponto, normal, posicao, direcao, d[8], cima, d[10], p.slice(), r.slice()];
}
var ANDAR = [
  [0, 1e15, true],
  [-300, 300],
  [-20, 40],
  [-300, 300],
  [-7, 7],
  [-30, 30],
  [-30, 30],
  [-30, 30],
  [0, 7, true],
  [-1.5, 1.5],
  [-1.5, 1.5],
  [0, 10],
  [0, 999, true],
  [0, LIMITES.poses - 1, true],
  [-180, 180],
  [-90, 90],
  [0, 1],
  [-2, 2],
  [-2, 2],
  [0, BRACOS.length - 1, true],
  [0, BRACOS.length - 1, true]
];
function limparAndar(d) {
  if (!Array.isArray(d) || d.length !== ANDAR.length) return null;
  for (let i = 0; i < d.length; i++) {
    const [a, b, int] = ANDAR[i], x = d[i];
    if (typeof x !== "number" || !Number.isFinite(x) || x < a || x > b || int && !Number.isInteger(x)) return null;
  }
  return d.slice();
}
var REGIOES_DO_RESUMO = 7;
function limparResumo(k, r) {
  if (!inteiro(k, 0, 1e7) || !Array.isArray(r) || r.length !== 3 * REGIOES_DO_RESUMO) return null;
  for (const x of r) if (!finito(x, 1) || x < 0) return null;
  return { k, r: r.map((x) => casas(x, 1e3)) };
}

// servidor/sala.js
var ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
var MAX_JOGADORES = 8;
var MAX_BYTES = 256 * 1024;
var SALA_EXPIRA_MS = 10 * 60 * 1e3;
var ANDAR_NO_ANEXO_MS = 1e3;
var FICHAS = { maximo: 60, porSegundo: 30 };
var BASE = "/online/esconde-cor";
var json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
function origemPermitida(req, url) {
  const o = req.headers.get("Origin");
  if (!o) return false;
  try {
    const h = new URL(o).hostname;
    return h === url.hostname || h === "localhost" || h === "127.0.0.1";
  } catch {
    return false;
  }
}
var cors = (req, url) => origemPermitida(req, url) ? { "access-control-allow-origin": req.headers.get("Origin"), "access-control-allow-credentials": "true", vary: "Origin" } : {};
async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function contaAtual(req, env) {
  if (!env.DB) return null;
  const m = /(?:^|; )qg_sessao=([0-9a-f]{64})/.exec(req.headers.get("cookie") || "");
  if (!m) return null;
  const agora = Math.floor(Date.now() / 1e3);
  let linha;
  try {
    linha = await env.DB.prepare(
      "SELECT c.id, c.apelido, s.expira_em FROM sessoes s JOIN contas c ON c.id = s.conta_id WHERE s.token_hash = ?"
    ).bind(await sha256Hex(m[1])).first();
  } catch {
    return null;
  }
  if (!linha || linha.expira_em < agora) return null;
  return { id: linha.id, apelido: linha.apelido };
}
function codigoNovo() {
  const b = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(b, (x) => ALFABETO[x % ALFABETO.length]).join("");
}
async function fetchEscondeCor(req, env) {
  const url = new URL(req.url);
  if (!url.pathname.startsWith(BASE + "/")) return new Response("Not found", { status: 404 });
  const rota = url.pathname.slice(BASE.length);
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...cors(req, url), "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type" } });
  }
  if (rota === "/saude") return json({ ok: true, banco: !!env.DB && !!env.SALAS_EC }, 200, cors(req, url));
  if (rota === "/nova") {
    if (req.method !== "POST") return json({ erro: "m\xE9todo" }, 405);
    if (!origemPermitida(req, url)) return json({ erro: "pedido recusado" }, 403);
    if (!await contaAtual(req, env)) return json({ erro: "entre na sua conta" }, 401, cors(req, url));
    return json({ codigo: codigoNovo() }, 200, cors(req, url));
  }
  const m = /^\/sala\/([A-Za-z0-9]{4})$/.exec(rota);
  if (m) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    if (!origemPermitida(req, url)) return new Response("Forbidden", { status: 403 });
    if (!env.SALAS_EC) return new Response("Unavailable", { status: 503 });
    const codigo = m[1].toUpperCase();
    if (!CODIGO_RE.test(codigo)) return new Response("Bad code", { status: 400 });
    const conta = await contaAtual(req, env);
    if (!conta) return new Response("Unauthorized", { status: 401 });
    const interno = new Request(req);
    interno.headers.set("x-qg-conta", String(conta.id));
    interno.headers.set("x-qg-apelido", conta.apelido);
    interno.headers.set("x-qg-codigo", codigo);
    return env.SALAS_EC.get(env.SALAS_EC.idFromName(codigo)).fetch(interno);
  }
  return new Response("Not found", { status: 404 });
}
var inteiroEntre = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
var SalaEscondeCor = class {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.fichas = /* @__PURE__ */ new WeakMap();
    this.andar = /* @__PURE__ */ new WeakMap();
  }
  conexoes(menos) {
    return this.ctx.getWebSockets().filter((w) => w !== menos).map((w) => ({ w, a: w.deserializeAttachment() || {} })).filter(({ a }) => !a.recusado);
  }
  jogadores(menos) {
    return this.conexoes(menos).filter(({ a }) => a.entrou);
  }
  enviar(w, msg) {
    try {
      w.send(typeof msg === "string" ? msg : JSON.stringify(msg));
    } catch {
    }
  }
  enviarTodos(msg, menos) {
    const dados = typeof msg === "string" ? msg : JSON.stringify(msg);
    for (const { w } of this.jogadores(menos)) this.enviar(w, dados);
  }
  async fetch(req) {
    const conta = req.headers.get("x-qg-conta");
    const apelido = req.headers.get("x-qg-apelido");
    const codigo = req.headers.get("x-qg-codigo");
    if (!conta || !apelido || !codigo) return new Response("Forbidden", { status: 403 });
    const params = new URL(req.url).searchParams;
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    await this.aceitar(servidor, { conta, apelido, codigo, modo: params.get("modo"), versao: Number(params.get("v")) });
    return new Response(null, { status: 101, webSocket: cliente });
  }
  // a ligação nova (já aceita): entra na sala ou é recusada com o motivo (separado do fetch para os testes no Node)
  async aceitar(servidor, { conta, apelido, codigo, modo, versao }) {
    const recusar = (msg) => {
      try {
        servidor.serializeAttachment({ recusado: true });
        servidor.send(JSON.stringify({ t: "erro", msg }));
        this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => {
          try {
            servidor.close(4e3, "recusado");
          } catch {
          }
        }));
      } catch {
      }
      return msg;
    };
    if (versao !== PROTOCOLO) return recusar("O jogo mudou. Atualize a p\xE1gina.");
    const outros = this.conexoes(servidor);
    let sala = await this.ctx.storage.get("sala");
    if (modo === "criar") {
      if (sala || outros.length) return recusar("Esse c\xF3digo j\xE1 est\xE1 em uso. Tente criar de novo.");
      sala = { codigo };
      await this.ctx.storage.put("sala", sala);
    } else if (!sala) return recusar("N\xE3o achei essa sala. Confira o c\xF3digo.");
    for (const { w, a } of outros) {
      if (a.conta !== conta) continue;
      w.serializeAttachment({ ...a, recusado: true, trocado: true });
      try {
        w.close(4001, "outra-aba");
      } catch {
      }
    }
    if (outros.filter(({ a }) => a.conta !== conta).length >= MAX_JOGADORES) return recusar("Essa sala est\xE1 cheia.");
    const numeros = await this.ctx.storage.get("numeros") || {};
    if (!numeros[conta]) {
      numeros[conta] = Object.keys(numeros).length + 1;
      await this.ctx.storage.put("numeros", numeros);
    }
    servidor.serializeAttachment({ n: numeros[conta], conta, apelido, entrou: false });
    await this.ctx.storage.deleteAlarm();
    return null;
  }
  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== "string" || bruto.length > MAX_BYTES) return;
    const agora = Date.now();
    const f = this.fichas.get(ws) || { fichas: FICHAS.maximo, t: agora };
    f.fichas = Math.min(FICHAS.maximo, f.fichas + (agora - f.t) / 1e3 * FICHAS.porSegundo);
    f.t = agora;
    this.fichas.set(ws, f);
    if (f.fichas < 1) return;
    f.fichas -= 1;
    let m;
    try {
      m = JSON.parse(bruto);
    } catch {
      return;
    }
    if (!m || typeof m !== "object" || typeof m.t !== "string") return;
    const a = ws.deserializeAttachment();
    if (!a || a.recusado) return;
    if (m.t === "hora") {
      if (typeof m.c === "number" && Number.isFinite(m.c)) this.enviar(ws, { t: "hora", c: m.c, s: agora });
      return;
    }
    if (m.t === "entrar") return this.entrar(ws, a);
    if (!a.entrou) return;
    if (m.t === "anda") {
      const d = limparAndar(m.d);
      if (!d) return;
      this.andar.set(ws, d);
      if (agora - (a.tAnda || 0) >= ANDAR_NO_ANEXO_MS) ws.serializeAttachment({ ...a, anda: d, tAnda: agora });
      this.enviarTodos({ t: "anda", n: a.n, d }, ws);
      return;
    }
    if (m.t === "po") {
      const d = limparPasso(m.d);
      if (d) this.enviarTodos({ t: "po", n: a.n, d }, ws);
      return;
    }
    if (m.t === "lista") {
      if (!inteiroEntre(m.i, 0, 1e3) || !(m.fim === 0 || m.fim === 1) || !Array.isArray(m.d) || m.d.length > LIMITES.lista) return;
      if (!(m.para === 0 || inteiroEntre(m.para, 1, 1e3))) return;
      const d = [];
      for (const linha of m.d) {
        const l = limparPasso(linha);
        if (!l) return;
        d.push(l);
      }
      const msg = { t: "lista", n: a.n, i: m.i, fim: m.fim, d };
      if (m.para === 0) this.enviarTodos(msg, ws);
      else for (const { w, a: x } of this.jogadores(ws)) if (x.n === m.para) this.enviar(w, msg);
      return;
    }
    if (m.t === "resumo") {
      const r = limparResumo(m.k, m.r);
      if (r) this.enviarTodos({ t: "resumo", n: a.n, k: r.k, r: r.r }, ws);
    }
  }
  async entrar(ws, a) {
    if (a.entrou) return;
    ws.serializeAttachment({ ...a, entrou: true });
    await this.ctx.storage.deleteAlarm();
    const sala = await this.ctx.storage.get("sala");
    const jogadores = this.jogadores(ws).map(({ w, a: x }) => ({ n: x.n, apelido: x.apelido, anda: this.andar.get(w) || x.anda || null }));
    this.enviar(ws, { t: "bemvindo", n: a.n, sala: sala?.codigo ?? null, hora: Date.now(), jogadores });
    this.enviarTodos({ t: "chegou", n: a.n, apelido: a.apelido }, ws);
  }
  async sair(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.saiu) return;
    if (!a.n) {
      ws.serializeAttachment({ recusado: true, saiu: true });
      return;
    }
    ws.serializeAttachment({ ...a, saiu: true, entrou: false, recusado: true });
    if (a.entrou && !a.trocado) this.enviarTodos({ t: "saiu", n: a.n }, ws);
    if (this.jogadores(ws).length === 0) await this.ctx.storage.setAlarm(Date.now() + SALA_EXPIRA_MS);
  }
  async webSocketClose(ws) {
    await this.sair(ws);
    try {
      ws.close(1e3, "tchau");
    } catch {
    }
  }
  async webSocketError(ws) {
    await this.sair(ws);
  }
  async alarm() {
    if (this.jogadores().length === 0) await this.ctx.storage.deleteAll();
  }
};
export {
  MAX_BYTES,
  MAX_JOGADORES,
  SalaEscondeCor,
  fetchEscondeCor
};
