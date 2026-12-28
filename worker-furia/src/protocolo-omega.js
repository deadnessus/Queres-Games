// Protocolo Ômega online: sala por código de 4 letras para até 4 soldados jogarem juntos na mesma cidade.
// Roda DENTRO do Worker do Fúria (furia-online), que já está publicado e é atualizado sozinho a cada merge na
// main; o index.js do Fúria manda para cá tudo o que chega em /online/protocolo-omega/. Salas próprias
// (Durable Object SalaOmega, ligação SALAS_PO): nada é dividido com os outros jogos.
// O arquivo original fica no repositório do jogo (jojo8/servidor/protocolo-omega.js).
//
// Regras deste servidor (site infantil):
//  - só entra quem está LOGADO na conta do site (cookie qg_sessao); o nome mostrado é o APELIDO da conta,
//    nunca um texto digitado;
//  - NÃO existe chat: a mensagem "m" (o próprio soldado, os aliens que ele controla e os acontecimentos) só
//    pode ter NÚMEROS; qualquer texto faz a mensagem ser descartada. Os sinais rápidos são números de uma
//    lista do jogo;
//  - o servidor só repassa: guarda na memória a última posição de cada um, para quem chegar depois ver a sala
//    na hora. Dá para entrar com o jogo em andamento;
//  - guarda só o necessário para a sala existir (nada de IP, nome real ou histórico); a sala some 10 min
//    depois que o último jogador sai.
//
// Rotas (todas sob /online/protocolo-omega):
//   GET  /saude                              -> { ok: true, banco: true|false }
//   POST /nova                               -> { codigo }              (precisa de login)
//   GET  /sala/<CODIGO>?modo=criar|entrar    (WebSocket)                (precisa de login)

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I
const CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
const MAX_JOGADORES = 4;
const MAX_BYTES = 16 * 1024;
const MAX_SOLDADO = 60;     // posição, armadura, arma, vida...
const MAX_NUMEROS = 1500;   // soldado + aliens + acontecimentos de um envio
const MAX_NIVEL = 4;        // listas dentro de listas
const FICHAS_MAX = 30, FICHAS_POR_S = 14; // o jogo manda no máximo 8 por segundo
const SALA_EXPIRA_MS = 10 * 60 * 1000;
const BASE = '/online/protocolo-omega';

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

export async function fetchOmega(req, env) {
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
    interno.headers.set('x-qg-apelido', encodeURIComponent(conta.apelido));
    interno.headers.set('x-qg-codigo', codigo);
    return env.SALAS_PO.get(env.SALAS_PO.idFromName(codigo)).fetch(interno);
  }
  return new Response('Not found', { status: 404 });
}

// Só números (em listas de até MAX_NIVEL níveis). Devolve a quantidade de números, ou -1 se houver qualquer outra coisa.
function contarNumeros(v, nivel = 0) {
  if (typeof v === 'number') return Number.isFinite(v) ? 1 : -1;
  if (!Array.isArray(v) || nivel >= MAX_NIVEL) return -1;
  let n = 0;
  for (const x of v) { const c = contarNumeros(x, nivel + 1); if (c < 0) return -1; n += c; }
  return n;
}

export class SalaOmega {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.limites = new WeakMap(); // limite de mensagens por conexão (só em memória)
    this.ultimas = new Map();     // id -> última posição do soldado (só em memória)
  }

  conexoes(menos) {
    return this.ctx.getWebSockets()
      .filter((w) => w !== menos)
      .map((w) => ({ w, a: w.deserializeAttachment() || {} }))
      .filter(({ a }) => a.id && !a.recusado);
  }
  jogadores(menos) { return this.conexoes(menos).filter(({ a }) => a.entrou); }
  enviar(w, msg) { try { w.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); } catch { /* conexão caída */ } }
  enviarTodos(msg, menos) {
    const dados = typeof msg === 'string' ? msg : JSON.stringify(msg);
    for (const { w } of this.jogadores(menos)) this.enviar(w, dados);
  }

  async fetch(req) {
    const conta = req.headers.get('x-qg-conta');
    const apelido = req.headers.get('x-qg-apelido');
    const codigo = req.headers.get('x-qg-codigo');
    if (!conta || !apelido || !codigo) return new Response('Forbidden', { status: 403 });
    const modo = new URL(req.url).searchParams.get('modo') === 'criar' ? 'criar' : 'entrar';

    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    const recusar = (motivo) => {
      servidor.serializeAttachment({ recusado: true });
      this.enviar(servidor, { t: 'error', n: motivo });
      this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => { try { servidor.close(4000, 'recusado'); } catch { /* já fechada */ } }));
      return new Response(null, { status: 101, webSocket: cliente });
    };

    // motivos: 1 código já usado, 2 sala não existe, 3 sala cheia (o texto fica no jogo)
    const outros = this.conexoes(servidor);
    const criada = await this.ctx.storage.get('criada');
    if (modo === 'criar') {
      if (outros.length > 0 || criada) return recusar(1);
      await this.ctx.storage.put('criada', { codigo });
    } else if (!criada) return recusar(2);
    // A mesma conta em outra aba (ou voltando depois de cair): a conexão antiga sai.
    for (const { w, a } of outros) {
      if (a.conta !== conta) continue;
      await this.sair(w);
      try { w.close(4001, 'outra-aba'); } catch { /* ignorar */ }
    }
    if (outros.filter(({ a }) => a.conta !== conta).length >= MAX_JOGADORES) return recusar(3);

    const ordem = ((await this.ctx.storage.get('ordem')) || 0) + 1; // número de cada jogador nesta sala
    await this.ctx.storage.put('ordem', ordem);
    servidor.serializeAttachment({ id: ordem, conta, codigo, name: decodeURIComponent(apelido), entrou: false });
    await this.ctx.storage.deleteAlarm();
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > MAX_BYTES) return;
    const agora = Date.now();
    const lim = this.limites.get(ws) || { fichas: FICHAS_MAX, t: agora };
    lim.fichas = Math.min(FICHAS_MAX, lim.fichas + ((agora - lim.t) / 1000) * FICHAS_POR_S); lim.t = agora;
    this.limites.set(ws, lim);
    if (lim.fichas < 1) return;
    lim.fichas -= 1;

    let m; try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    const a = ws.deserializeAttachment();
    if (!a || a.recusado) return;
    if (m.t === 'join') return this.entrar(ws, a);
    if (!a.entrou || m.t !== 'm') return;

    // d = [soldado, aliens, acontecimentos]
    if (!Array.isArray(m.d) || m.d.length !== 3 || !m.d.every(Array.isArray) || m.d[0].length > MAX_SOLDADO) return;
    const n = contarNumeros(m.d);
    if (n < 0 || n > MAX_NUMEROS) return;
    if (m.d[0].length) this.ultimas.set(a.id, m.d[0]);
    this.enviarTodos(JSON.stringify({ t: 'm', id: a.id, d: m.d }), ws);
  }

  entrar(ws, a) {
    if (a.entrou) return;
    a.entrou = true;
    ws.serializeAttachment(a);
    this.enviar(ws, { t: 'welcome', id: a.id, room: a.codigo, players: this.jogadores().map(({ a: x }) => ({ id: x.id, name: x.name })) });
    this.enviarTodos({ t: 'join', id: a.id, name: a.name }, ws);
    for (const { a: x } of this.jogadores(ws)) {
      const u = this.ultimas.get(x.id);
      if (u) this.enviar(ws, { t: 'm', id: x.id, d: [u, [], []] });
    }
  }

  async sair(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.recusado || !a.id) return;
    const entrou = a.entrou;
    a.entrou = false; a.recusado = true;
    try { ws.serializeAttachment(a); } catch { /* conexão já fechada */ }
    this.ultimas.delete(a.id);
    if (entrou) this.enviarTodos({ t: 'leave', id: a.id }, ws);
    if (this.conexoes(ws).length === 0) await this.ctx.storage.setAlarm(Date.now() + SALA_EXPIRA_MS);
  }
  async webSocketClose(ws) { try { ws.close(1000, 'tchau'); } catch { /* já fechada */ } await this.sair(ws); }
  async webSocketError(ws) { await this.sair(ws); }

  async alarm() {
    if (this.conexoes().length === 0) await this.ctx.storage.deleteAll();
  }
}
