// Reino das Formigas online: sala por código de 4 letras e números, para até 5 pessoas cuidarem do MESMO reino.
// Roda DENTRO do Worker do Fúria (furia-online), que já está publicado e é atualizado sozinho a cada merge na
// main do queres-games; o index.js do Fúria manda para cá tudo o que chega em /online/reino-das-formigas/.
// Salas próprias (Durable Object SalaFormigas, ligação SALAS_RF). O arquivo original fica no repositório do
// jogo (jojo-10/servidor/reino-das-formigas.js).
//
// Regras deste servidor (site infantil):
//  - só entra quem está LOGADO na conta do site (cookie qg_sessao); o nome mostrado é o APELIDO da conta,
//    nunca um texto digitado;
//  - NÃO existe chat: a mensagem "m" só pode ter NÚMEROS; qualquer texto faz a mensagem ser descartada. No
//    jogo, cada número vira uma palavra de uma lista fixa (nomes de formigas, salas, bichos...);
//  - o aparelho de quem CRIOU a sala roda o reino e manda para os outros; o que os amigos mandam (ordens)
//    vai SÓ para ele, que confere cada ordem. O servidor só repassa e não guarda o reino;
//  - se quem criou sair pelo botão, a sala acaba; se só cair a internet dele, os outros esperam ele voltar;
//  - guarda só o necessário para a sala existir (código, número da conta de quem criou); some 10 min depois
//    que o último jogador sai.
//
// Rotas (todas sob /online/reino-das-formigas):
//   GET  /saude                              -> { ok: true, banco: true|false }
//   POST /nova                               -> { codigo }              (precisa de login)
//   GET  /sala/<CODIGO>?modo=criar|entrar    (WebSocket)                (precisa de login)

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I
const CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
const MAX_JOGADORES = 5;
const MAX_BYTES = 48 * 1024, MAX_NUMEROS = 12000;        // de quem criou a sala (o reino inteiro, em pedaços)
const MAX_BYTES_AMIGO = 4 * 1024, MAX_NUMEROS_AMIGO = 700; // de quem entrou (só as ordens e para onde olha)
const MAX_NIVEL = 3;        // listas dentro de listas
const FICHAS_MAX = 60, FICHAS_POR_S = 16; // o jogo manda umas 5 por segundo
const SALA_EXPIRA_MS = 10 * 60 * 1000;
const BASE = '/online/reino-das-formigas';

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

export async function fetchFormigas(req, env) {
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
    return env.SALAS_RF.get(env.SALAS_RF.idFromName(codigo)).fetch(interno);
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

export class SalaFormigas {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.limites = new WeakMap(); // limite de mensagens por conexão (só em memória)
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
    const criar = new URL(req.url).searchParams.get('modo') === 'criar';

    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    const recusar = (motivo) => {
      servidor.serializeAttachment({ recusado: true });
      this.enviar(servidor, { t: 'error', n: motivo });
      this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => { try { servidor.close(4000, 'recusado'); } catch { /* já fechada */ } }));
      return new Response(null, { status: 101, webSocket: cliente });
    };

    // motivos: 1 código já usado, 2 sala não existe, 3 sala cheia, 4 a conta é a de quem criou (o texto fica no jogo)
    const criada = await this.ctx.storage.get('criada');
    if (criar) {
      // quem criou pode voltar para a própria sala depois de cair
      if (criada && criada.conta !== conta) return recusar(1);
      if (!criada) await this.ctx.storage.put('criada', { conta });
    } else {
      if (!criada) return recusar(2);
      if (criada.conta === conta) return recusar(4);
    }
    // A mesma conta em outra aba (ou voltando depois de cair): a conexão antiga sai.
    for (const { w, a } of this.conexoes(servidor)) {
      if (a.conta !== conta) continue;
      await this.sair(w);
      try { w.close(4001, 'outra-aba'); } catch { /* ignorar */ }
    }
    // o lugar de quem criou fica guardado, mesmo se ele caiu
    const amigos = this.conexoes(servidor).filter(({ a }) => !a.dono).length;
    if (!criar && amigos >= MAX_JOGADORES - 1) return recusar(3);

    const ordem = ((await this.ctx.storage.get('ordem')) || 0) + 1; // número de cada jogador nesta sala
    await this.ctx.storage.put('ordem', ordem);
    servidor.serializeAttachment({ id: ordem, conta, codigo, dono: criar, name: decodeURIComponent(apelido), entrou: false });
    await this.ctx.storage.deleteAlarm();
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, bruto) {
    const a = ws.deserializeAttachment();
    if (!a || a.recusado || typeof bruto !== 'string' || bruto.length > (a.dono ? MAX_BYTES : MAX_BYTES_AMIGO)) return;
    const agora = Date.now();
    const lim = this.limites.get(ws) || { fichas: FICHAS_MAX, t: agora };
    lim.fichas = Math.min(FICHAS_MAX, lim.fichas + ((agora - lim.t) / 1000) * FICHAS_POR_S); lim.t = agora;
    this.limites.set(ws, lim);
    if (lim.fichas < 1) return;
    lim.fichas -= 1;

    let m; try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'join') return this.entrar(ws, a);
    if (!a.entrou) return;
    if (m.t === 'fim' && a.dono) return this.acabar(ws);
    if (m.t !== 'm' || !Array.isArray(m.d)) return;
    const n = contarNumeros(m.d);
    if (n < 0 || n > (a.dono ? MAX_NUMEROS : MAX_NUMEROS_AMIGO)) return;

    if (!a.dono) { // as ordens de um amigo só chegam em quem criou a sala
      const dados = JSON.stringify({ t: 'm', id: a.id, d: m.d });
      for (const { w, a: x } of this.jogadores(ws)) if (x.dono) this.enviar(w, dados);
      return;
    }
    const dados = JSON.stringify({ t: 'm', id: a.id, d: m.d });
    for (const { w, a: x } of this.jogadores(ws)) if (!m.para || m.para === x.id) this.enviar(w, dados);
  }

  entrar(ws, a) {
    if (a.entrou) return;
    a.entrou = true;
    ws.serializeAttachment(a);
    this.enviar(ws, { t: 'welcome', id: a.id, room: a.codigo, players: this.jogadores().map(({ a: x }) => ({ id: x.id, name: x.name, dono: !!x.dono })) });
    this.enviarTodos({ t: 'join', id: a.id, name: a.name, dono: !!a.dono }, ws);
  }

  // quem criou apertou "Fechar a sala": acaba para todo mundo e o código deixa de valer
  async acabar(ws) {
    this.enviarTodos({ t: 'fim' }, ws);
    for (const { w, a } of this.conexoes()) {
      a.recusado = true;
      try { w.serializeAttachment(a); w.close(4002, 'fim'); } catch { /* já fechada */ }
    }
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async sair(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.recusado || !a.id) return;
    const entrou = a.entrou;
    a.entrou = false; a.recusado = true;
    try { ws.serializeAttachment(a); } catch { /* conexão já fechada */ }
    if (entrou) this.enviarTodos({ t: 'leave', id: a.id }, ws);
    if (this.conexoes(ws).length === 0) await this.ctx.storage.setAlarm(Date.now() + SALA_EXPIRA_MS);
  }
  async webSocketClose(ws) { try { ws.close(1000, 'tchau'); } catch { /* já fechada */ } await this.sair(ws); }
  async webSocketError(ws) { await this.sair(ws); }

  async alarm() {
    if (this.conexoes().length === 0) await this.ctx.storage.deleteAll();
  }
}
