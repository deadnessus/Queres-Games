// Caçador de Monstros: Arena online (cada um contra todos). Roda DENTRO do Worker do Fúria (furia-online),
// como o Infiltrados e o Origines: o index.js manda para cá tudo o que chega em /online/cacador-de-monstros/.
// Salas próprias (Durable Object SalaCacador, ligação SALAS_CM).
//
// Regras deste servidor (site infantil):
//  - só entra quem está LOGADO na conta do site (cookie qg_sessao); o nome mostrado é o APELIDO da conta,
//    nunca um texto digitado;
//  - NÃO existe chat: tudo o que os jogadores mandam ("p" = o próprio caçador, "h" = um golpe em alguém,
//    "k" = "fui derrotado por fulano") só pode ter NÚMEROS; qualquer texto faz a mensagem ser descartada;
//  - o servidor só repassa e conta o placar (quem derrotou quem, contado pelo aviso de quem caiu);
//  - até 6 caçadores por sala; dá para entrar a qualquer hora (a arena não tem rodadas);
//  - guarda só o necessário para a sala existir (nada de IP, nome real ou histórico); a sala some 10 min
//    depois que o último jogador sai.
//
// Rotas (todas sob /online/cacador-de-monstros):
//   GET  /saude                              -> { ok: true, banco: true|false }
//   POST /nova                               -> { codigo }              (precisa de login)
//   GET  /sala/<CODIGO>?modo=criar|entrar    (WebSocket)                (precisa de login)

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I
const CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
const MAX_SALA = 6;
const MAX_BYTES = 2048;
const MAX_NUMEROS_P = 16;
const DANO_MAX = 60;
const SALA_EXPIRA_MS = 10 * 60 * 1000;
const BASE = '/online/cacador-de-monstros';

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });

function origemPermitida(req, url) {
  const o = req.headers.get('Origin');
  if (!o) return false;
  try {
    const h = new URL(o).hostname;
    return h === url.hostname || h === 'localhost' || h === '127.0.0.1';
  } catch { return false; }
}
const cors = (req, url) => (origemPermitida(req, url)
  ? { 'access-control-allow-origin': req.headers.get('Origin'), 'access-control-allow-credentials': 'true', vary: 'Origin' }
  : {});

async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Quem está logado? { id, apelido } ou null. Mesma lógica de functions/_lib/conta.js (só leitura).
async function contaAtual(req, env) {
  if (!env.DB) return null;
  const m = /(?:^|; )qg_sessao=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '');
  if (!m) return null;
  const agora = Math.floor(Date.now() / 1000);
  let linha;
  try {
    linha = await env.DB.prepare(
      'SELECT c.id, c.apelido, s.expira_em FROM sessoes s JOIN contas c ON c.id = s.conta_id WHERE s.token_hash = ?',
    ).bind(await sha256Hex(m[1])).first();
  } catch { return null; }
  if (!linha || linha.expira_em < agora) return null;
  return { id: linha.id, apelido: linha.apelido };
}

function codigoNovo() {
  const b = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(b, (x) => ALFABETO[x % ALFABETO.length]).join('');
}

export async function fetchCacador(req, env) {
  const url = new URL(req.url);
  if (!url.pathname.startsWith(BASE + '/')) return new Response('Not found', { status: 404 });
  const rota = url.pathname.slice(BASE.length);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...cors(req, url), 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type' } });
  }
  if (rota === '/saude') return json({ ok: true, banco: !!env.DB }, 200, cors(req, url));

  if (rota === '/nova') {
    if (req.method !== 'POST') return json({ erro: 'método' }, 405);
    if (!origemPermitida(req, url)) return json({ erro: 'pedido recusado' }, 403);
    if (!(await contaAtual(req, env))) return json({ erro: 'entre na sua conta' }, 401, cors(req, url));
    return json({ codigo: codigoNovo() }, 200, cors(req, url));
  }

  const m = /^\/sala\/([A-Za-z0-9]{4})$/.exec(rota);
  if (m) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
    if (!origemPermitida(req, url)) return new Response('Forbidden', { status: 403 });
    const codigo = m[1].toUpperCase();
    if (!CODIGO_RE.test(codigo)) return new Response('Bad code', { status: 400 });
    const conta = await contaAtual(req, env);
    if (!conta) return new Response('Unauthorized', { status: 401 });
    // O Durable Object só aceita quem passou por aqui: a identidade vai em cabeçalhos que o cliente não controla.
    const interno = new Request(req);
    interno.headers.set('x-qg-conta', String(conta.id));
    interno.headers.set('x-qg-apelido', conta.apelido);
    interno.headers.set('x-qg-codigo', codigo);
    return env.SALAS_CM.get(env.SALAS_CM.idFromName(codigo)).fetch(interno);
  }
  return new Response('Not found', { status: 404 });
}

// Lista só de números (sem listas dentro). Devolve a quantidade, ou -1 se houver qualquer outra coisa.
function numeros(v) {
  if (!Array.isArray(v)) return -1;
  for (const x of v) if (typeof x !== 'number' || !Number.isFinite(x)) return -1;
  return v.length;
}

export class SalaCacador {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.limites = new WeakMap(); // limite de mensagens por conexão (só em memória)
    this.ultimas = new Map();     // id -> último "p" de cada jogador (só em memória)
  }

  jogadores(menos) {
    return this.ctx.getWebSockets()
      .filter((w) => w !== menos)
      .map((w) => ({ w, a: w.deserializeAttachment() || {} }))
      .filter(({ a }) => !a.recusado && a.entrou);
  }
  conexoes(menos) {
    return this.ctx.getWebSockets()
      .filter((w) => w !== menos)
      .map((w) => ({ w, a: w.deserializeAttachment() || {} }))
      .filter(({ a }) => !a.recusado);
  }
  enviarTodos(msg, menos) {
    const dados = typeof msg === 'string' ? msg : JSON.stringify(msg);
    for (const { w } of this.jogadores(menos)) { try { w.send(dados); } catch { /* conexão caída */ } }
  }
  enviar(w, msg) { try { w.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); } catch { /* conexão caída */ } }

  async placar() { return (await this.ctx.storage.get('placar')) || {}; }
  // [[id, derrotou, caiu], ...] só de quem está na sala
  listaPlacar(placar) {
    return this.jogadores().map(({ a }) => { const p = placar[a.id] || [0, 0]; return [a.id, p[0], p[1]]; });
  }

  async fetch(req) {
    const conta = req.headers.get('x-qg-conta');
    const apelido = req.headers.get('x-qg-apelido');
    const codigo = req.headers.get('x-qg-codigo');
    if (!conta || !apelido || !codigo) return new Response('Forbidden', { status: 403 });
    const modo = new URL(req.url).searchParams.get('modo') === 'criar' ? 'criar' : 'entrar';

    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    const recusar = (msg) => {
      try {
        servidor.serializeAttachment({ recusado: true });
        servidor.send(JSON.stringify({ t: 'error', msg }));
        this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => { try { servidor.close(4000, 'recusado'); } catch { /* já fechada */ } }));
      } catch { /* ignorar */ }
      return new Response(null, { status: 101, webSocket: cliente });
    };

    const outros = this.conexoes(servidor);
    const criada = await this.ctx.storage.get('criada');
    if (modo === 'criar') {
      if (outros.length > 0 || criada) return recusar('Esse código já está em uso. Tente criar de novo.');
      await this.ctx.storage.put('criada', { codigo, em: Date.now() });
    } else if (!criada) {
      return recusar(`Sala "${codigo}" não encontrada. Confira o código com quem criou.`);
    }
    // A mesma conta em outra aba: a conexão antiga sai.
    for (const { w, a } of outros) if (a.conta === conta) { try { w.close(4001, 'outra-aba'); } catch { /* ignorar */ } }
    const presentes = outros.filter(({ a }) => a.conta !== conta).length;
    if (presentes >= MAX_SALA) return recusar(`Essa arena está cheia (${MAX_SALA} caçadores).`);

    const ordem = ((await this.ctx.storage.get('ordem')) || 0) + 1; // número de cada caçador nesta sala
    await this.ctx.storage.put('ordem', ordem);
    servidor.serializeAttachment({ id: ordem, conta, name: apelido, entrou: false });
    await this.ctx.storage.deleteAlarm();
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > MAX_BYTES) return;
    const agora = Date.now();
    const lim = this.limites.get(ws) || { fichas: 40, t: agora };
    lim.fichas = Math.min(40, lim.fichas + ((agora - lim.t) / 1000) * 25); lim.t = agora;
    if (lim.fichas < 1) { this.limites.set(ws, lim); return; }
    lim.fichas -= 1; this.limites.set(ws, lim);

    let m; try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    const a = ws.deserializeAttachment();
    if (!a || a.recusado) return;

    if (m.t === 'join') {
      if (a.entrou) return;
      a.entrou = true; ws.serializeAttachment(a);
      const criada = (await this.ctx.storage.get('criada')) || {};
      const placar = await this.placar();
      const lista = this.jogadores(ws).map(({ a: x }) => ({ id: x.id, name: x.name }));
      this.enviar(ws, { t: 'welcome', id: a.id, room: criada.codigo || '', max: MAX_SALA, players: lista });
      for (const [id, d] of this.ultimas) if (lista.some((x) => x.id === id)) this.enviar(ws, { t: 'p', id, d });
      this.enviarTodos({ t: 'join', id: a.id, name: a.name }, ws);
      this.enviarTodos({ t: 'placar', d: this.listaPlacar(placar) });
      return;
    }
    if (!a.entrou) return;

    // o próprio caçador (posição, vida, arma...): só números, repassado para os outros
    if (m.t === 'p') {
      const n = numeros(m.d);
      if (n < 1 || n > MAX_NUMEROS_P) return;
      this.ultimas.set(a.id, m.d);
      this.enviarTodos({ t: 'p', id: a.id, d: m.d }, ws);
      return;
    }
    // golpe: [alvo, dano] vai só para o alvo (o dano tem teto)
    if (m.t === 'h') {
      if (numeros(m.d) !== 2) return;
      const alvo = Math.floor(m.d[0]), dano = Math.max(1, Math.min(DANO_MAX, Math.round(m.d[1])));
      if (alvo === a.id) return;
      const destino = this.jogadores(ws).find(({ a: x }) => x.id === alvo);
      if (destino) this.enviar(destino.w, { t: 'h', de: a.id, d: [dano] });
      return;
    }
    // "fui derrotado por [id]": quem caiu avisa; o servidor soma no placar
    if (m.t === 'k') {
      if (numeros(m.d) !== 1) return;
      const quem = Math.floor(m.d[0]);
      const placar = await this.placar();
      const meu = placar[a.id] || [0, 0]; meu[1] += 1; placar[a.id] = meu;
      if (quem !== a.id && this.jogadores().some(({ a: x }) => x.id === quem)) {
        const dele = placar[quem] || [0, 0]; dele[0] += 1; placar[quem] = dele;
      }
      await this.ctx.storage.put('placar', placar);
      this.enviarTodos({ t: 'placar', d: this.listaPlacar(placar), ult: [quem, a.id] });
    }
  }

  async sair(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.recusado || !a.entrou) return;
    this.ultimas.delete(a.id);
    const restantes = this.jogadores(ws);
    if (restantes.length === 0) { await this.ctx.storage.setAlarm(Date.now() + SALA_EXPIRA_MS); return; }
    this.enviarTodos({ t: 'leave', id: a.id }, ws);
  }
  async webSocketClose(ws) { await this.sair(ws); }
  async webSocketError(ws) { await this.sair(ws); }

  async alarm() {
    if (this.jogadores().length === 0) await this.ctx.storage.deleteAll();
  }
}
