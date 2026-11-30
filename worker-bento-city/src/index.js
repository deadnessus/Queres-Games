// Bento City online: Cloudflare Worker + Durable Objects.
//  - "Com amigos": uma sala por código de 4 letras (Durable Object `Sala`), como antes;
//  - LIVE: mundos sempre abertos, sem código, com até 24 pessoas cada (também `Sala`, com o nome live-1, live-2...).
//    O Live 1 enche antes de abrir o Live 2;
//  - um Diretório (Durable Object `Diretorio`) que soma quantas pessoas estão online (o contador do jogo),
//    escolhe o mundo Live com vaga e conta o gasto do Live no dia.
//
// Regras deste servidor (site infantil):
//  - só entra quem está LOGADO na conta do site (cookie qg_sessao); o nome mostrado é o APELIDO da conta,
//    nunca um texto digitado;
//  - NÃO existe chat: cada mensagem é refeita aqui só com números e nomes curtos da lista do jogo
//    (tipos de veículo, roupas, objetos); qualquer outro campo ou texto é descartado;
//  - guarda só o necessário para a sala existir (nada de IP, nome real ou histórico); a sala por código some
//    10 min depois que o último jogador sai;
//  - Live: cada pessoa recebe tudo de quem está perto e, de quem está longe, 2 atualizações por segundo
//    (o celular fica leve); freio diário (LIVE_LIMITE_MENSAGENS) para o Live não gastar sozinho a cota grátis
//    do Cloudflare, que é a mesma de todos os jogos online do site.
//
// Rotas (todas sob /online/bento-city):
//   GET  /saude                     -> { ok: true }
//   GET  /total                     -> { online, live }  (só números: quantas pessoas estão online agora)
//   POST /nova                      -> { codigo }              (precisa de login)
//   GET  /sala/<CODIGO>?modo=criar|entrar   (WebSocket)        (precisa de login)
//   GET  /live                      (WebSocket)                (precisa de login)

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I
const CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
const MAX_JOGADORES = 16; // sala por código
const MAX_LIVE = 24; // cada mundo Live
const MAX_BYTES = 4096;
const SALA_EXPIRA_MS = 10 * 60 * 1000;
const RELATO_MS = 30 * 1000; // cada sala com gente conta ao diretório quantas pessoas tem
const RELATO_VALE_MS = 90 * 1000; // sala que parou de contar sai da soma
const PERTO = 400; // metros: quem está mais perto que isso recebe todas as atualizações (no Live)
const LONGE_MS = 500; // quem está longe recebe 2 por segundo
// Freio do Live por dia (UTC, quando a cota do Cloudflare recomeça; 21h em Brasília): mensagens recebidas.
// O Cloudflare conta 20 mensagens de WebSocket como 1 pedido, e o plano grátis tem 100 mil pedidos por dia para
// TODOS os Durable Objects da conta (Fúria, Turbo Jojo, Infiltrados, Origines...). 1,4 milhão de mensagens = uns
// 70 mil pedidos (70%). Ao chegar nisso o Live não aceita gente nova; 15% depois disso, ele fecha até as 21h.
const LIMITE_PADRAO = 1400000;
const MSG_FECHADO = 'O Live descansou por hoje 😴 Ele volta às 21h (horário de Brasília). Dá para jogar Solo ou Com amigos.';
const BASE = '/online/bento-city';
const DIRETORIO_NOME = 'bento-city';
// Códigos de jogador que podem aparecer no estado de um modo: os do servidor ('u' + 6) e os robôs ('b0'..'b9').
const ID_JOGADOR_RE = /^(u[0-9a-f-]{6}|b[0-9])$/;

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

const diretorio = (env) => (env.DIRETORIO ? env.DIRETORIO.get(env.DIRETORIO.idFromName(DIRETORIO_NOME)) : null);

// Recusa um WebSocket aqui mesmo (sem sala), com uma mensagem que o jogo mostra.
function recusarNoWorker(msg, extra = {}) {
  const { 0: cliente, 1: servidor } = new WebSocketPair();
  servidor.accept();
  servidor.send(JSON.stringify({ t: 'error', msg, ...extra }));
  servidor.close(4000, 'recusado');
  return new Response(null, { status: 101, webSocket: cliente });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith(BASE + '/')) return new Response('Not found', { status: 404 });
    const rota = url.pathname.slice(BASE.length);

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...cors(req, url), 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type' } });
    }
    if (rota === '/saude') return json({ ok: true, banco: !!env.DB }, 200, cors(req, url));

    if (rota === '/total') {
      const dir = diretorio(env);
      if (!dir) return json({ online: null, live: null }, 503, cors(req, url));
      try {
        const r = await dir.fetch('https://diretorio/total');
        const j = await r.json();
        return json({ online: j.online, live: j.live }, 200, cors(req, url));
      } catch { return json({ online: null, live: null }, 503, cors(req, url)); }
    }

    if (rota === '/nova') {
      if (req.method !== 'POST') return json({ erro: 'método' }, 405);
      if (!origemPermitida(req, url)) return json({ erro: 'pedido recusado' }, 403);
      if (!(await contaAtual(req, env))) return json({ erro: 'entre na sua conta' }, 401, cors(req, url));
      return json({ codigo: codigoNovo() }, 200, cors(req, url));
    }

    const sala = /^\/sala\/([A-Za-z0-9]{4})$/.exec(rota);
    if (sala || rota === '/live') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
      if (!origemPermitida(req, url)) return new Response('Forbidden', { status: 403 });
      const conta = await contaAtual(req, env);
      if (!conta) return new Response('Unauthorized', { status: 401 });
      // O Durable Object só aceita quem passou por aqui: a identidade vai em cabeçalhos que o cliente não controla.
      const interno = new Request(req);
      interno.headers.set('x-qg-conta', String(conta.id));
      interno.headers.set('x-qg-apelido', conta.apelido);
      if (sala) {
        const codigo = sala[1].toUpperCase();
        if (!CODIGO_RE.test(codigo)) return new Response('Bad code', { status: 400 });
        interno.headers.set('x-qg-codigo', codigo);
        return env.SALAS.get(env.SALAS.idFromName(codigo)).fetch(interno);
      }
      // Live: o diretório escolhe o mundo com vaga (o Live 1 enche antes de abrir o Live 2).
      let mundo = 1;
      const dir = diretorio(env);
      if (dir) {
        try {
          const j = await (await dir.fetch('https://diretorio/escolher', { method: 'POST' })).json();
          if (j.fechado) return recusarNoWorker(MSG_FECHADO, { fechado: true });
          mundo = Number.isInteger(j.mundo) && j.mundo > 0 ? j.mundo : 1;
        } catch { mundo = 1; }
      }
      interno.headers.set('x-qg-live', String(mundo));
      return env.SALAS.get(env.SALAS.idFromName('live-' + mundo)).fetch(interno);
    }
    return new Response('Not found', { status: 404 });
  },
};

// ---------- Conferência das mensagens: só números e nomes curtos da lista do jogo ----------
const num = (v, lim = 100000) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, Math.round(v * 100) / 100)) : 0);
const inteiro = (v, min, max, d = 0) => (Number.isInteger(v) && v >= min && v <= max ? v : d);
const cor = (v) => (Number.isInteger(v) && v >= 0 && v <= 0xffffff ? v : undefined);
// nomes da lista do jogo: tipos de veículo (sedan, icecream...), objetos (pizza, gem...), roupas (cape, jetpack...)
const NOME_RE = /^[a-z][a-z0-9_]{0,23}$/i;
const nome = (v) => (typeof v === 'string' && NOME_RE.test(v) ? v : '');
// código de um veículo na partida: 'p3' (estacionado), 'u1a2b3c-7' (de um jogador)
const NET_ID_RE = /^[A-Za-z0-9-]{1,24}$/;
const netId = (v) => (typeof v === 'string' && NET_ID_RE.test(v) ? v : null);
const ANIMACOES = new Set(['walk', 'air', 'swim', 'hold', 'spray', 'drive', 'ride', 'ragdoll']);
const CORES_VISUAL = ['shirt', 'pants', 'skin', 'hatColor'];
const PECAS_VISUAL = ['hat', 'suit', 'face', 'neck', 'back'];

// Visual do personagem: cores (números) e peças da lista (ou null/'none' para tirar).
function limparLook(l) {
  const r = {};
  if (!l || typeof l !== 'object' || Array.isArray(l)) return r;
  for (const k of CORES_VISUAL) { const c = cor(l[k]); if (c !== undefined) r[k] = c; }
  for (const k of PECAS_VISUAL) if (l[k] === null || (typeof l[k] === 'string' && NOME_RE.test(l[k]))) r[k] = l[k];
  return r;
}
// Veículo que o jogador está dirigindo, junto da posição (só no Live): [código, tipo, cor, x, y, z, giro, inclinação, rolagem, volante]
function limparVV(a) {
  if (!Array.isArray(a) || a.length !== 10) return null;
  const n = netId(a[0]), ty = nome(a[1]);
  if (!n || !ty) return null;
  return [n, ty, cor(a[2]) ?? null, num(a[3]), num(a[4]), num(a[5]), num(a[6], 100), num(a[7], 100), num(a[8], 100), num(a[9], 100)];
}
function limparS(m) {
  const s = { t: 's', x: num(m.x), y: num(m.y), z: num(m.z), ry: num(m.ry, 100), m: ANIMACOES.has(m.m) ? m.m : 'walk', sp: num(m.sp, 1000), v: netId(m.v), h: nome(m.h) };
  if (Array.isArray(m.rr) && m.rr.length === 3) s.rr = m.rr.map((n) => num(n, 100));
  if (m.vv) { const vv = limparVV(m.vv); if (vv) s.vv = vv; }
  return s;
}
function limparV(m) {
  const n = netId(m.n), ty = nome(m.ty);
  if (!n || !ty) return null;
  const v = { t: 'v', n, ty, x: num(m.x), y: num(m.y), z: num(m.z), ry: num(m.ry, 100), p: num(m.p, 100), r: num(m.r, 100), s: num(m.s, 100) };
  const c = cor(m.c); if (c !== undefined) v.c = c;
  return v;
}
// Estado de um modo (Pega-pega, Esconde-esconde, Infiltrados): só números inteiros e códigos de jogador.
const limparModo = (m) => ({
  t: 'm',
  d: (Array.isArray(m.d) ? m.d.slice(0, 400) : []).map((n) => (typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : 0)),
  ids: (Array.isArray(m.ids) ? m.ids.slice(0, 24) : []).map((x) => (typeof x === 'string' && ID_JOGADOR_RE.test(x) ? x : '')),
});
// Ação de um jogador num modo (nocautear, reportar, alarme, votar, tarefa): dois números pequenos.
const limparAcao = (m) => ({ t: 'ma', a: inteiro(m.a, 0, 20), p: inteiro(m.p, -1, 30, -1) });

export class Sala {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.limites = new WeakMap(); // limite de mensagens por conexão (só em memória)
    this.pos = new WeakMap(); // última posição de cada conexão (o Live manda tudo só para quem está perto)
    this.tLonge = new WeakMap(); // quando a posição de cada um foi para quem está longe pela última vez
    this.tGuardar = new WeakMap(); // quando a posição foi guardada na conexão pela última vez
    this.lista = null; // conexões que já entraram (refeita depois que a sala "dorme")
    this.info = null; // { sala: 'ABCD' | 'live-1', live: 0 | número do mundo }
    this.msgs = 0; // mensagens recebidas desde o último relato ao diretório (só o Live conta)
    this.ultimoTotal = null;
  }

  async lerInfo(nova) {
    if (this.info) return this.info;
    let i = await this.ctx.storage.get('info');
    if (!i && nova) { i = nova; await this.ctx.storage.put('info', i); }
    this.info = i || null;
    return this.info;
  }

  // Conexões que já entraram e não foram recusadas.
  dentro() {
    if (!this.lista) {
      this.lista = new Set();
      for (const w of this.ctx.getWebSockets()) {
        const a = w.deserializeAttachment() || {};
        if (a.entrou && !a.recusado) { this.lista.add(w); if (a.s && !this.pos.has(w)) this.pos.set(w, a.s); }
      }
    }
    return this.lista;
  }

  // Conexões da sala, sem a indicada e sem as que foram recusadas (essas só existem para entregar a mensagem de erro).
  jogadores(menos) {
    return this.ctx.getWebSockets()
      .filter((w) => w !== menos)
      .map((w) => ({ w, a: w.deserializeAttachment() || {} }))
      .filter(({ a }) => !a.recusado);
  }

  enviarTodos(msg, menos) {
    const dados = JSON.stringify(msg);
    for (const w of this.dentro()) if (w !== menos) { try { w.send(dados); } catch { /* conexão caída */ } }
  }

  // Live: quem está perto recebe sempre; quem está longe, no máximo 2 vezes por segundo (ou nunca, se comLonge=false).
  enviarPerto(ws, msg, raio, comLonge) {
    const dados = JSON.stringify(msg);
    const agora = Date.now();
    const paraLonge = comLonge && agora - (this.tLonge.get(ws) || 0) >= LONGE_MS;
    if (paraLonge) this.tLonge.set(ws, agora);
    const eu = this.pos.get(ws);
    for (const w of this.dentro()) {
      if (w === ws) continue;
      const b = this.pos.get(w);
      const perto = eu && b && Math.abs(eu.x - b.x) < raio && Math.abs(eu.z - b.z) < raio;
      if (!perto && !paraLonge) continue;
      try { w.send(dados); } catch { /* conexão caída */ }
    }
  }

  async agendar(ms) {
    const atual = await this.ctx.storage.getAlarm();
    if (!atual || atual > Date.now() + ms) await this.ctx.storage.setAlarm(Date.now() + ms);
  }

  // Conta ao diretório quantas pessoas estão aqui (e o gasto do Live); recebe o total online e manda para todos.
  async relatar() {
    const info = this.info || (await this.lerInfo());
    const dir = diretorio(this.env);
    if (!info || !dir) return;
    const msgs = this.msgs; this.msgs = 0;
    try {
      const r = await dir.fetch('https://diretorio/contar', {
        method: 'POST',
        body: JSON.stringify({ sala: info.sala, live: info.live || 0, n: this.dentro().size, msgs }),
      });
      const j = await r.json();
      if (typeof j.online === 'number' && j.online !== this.ultimoTotal) {
        this.ultimoTotal = j.online;
        this.enviarTodos({ t: 'on', n: j.online, l: j.live });
      }
      if (info.live && j.estado === 'fechado') this.fecharLive();
    } catch { this.msgs += msgs; /* o diretório não respondeu: conta no próximo relato */ }
  }

  // Freio do dia: o Live fecha e cada um continua jogando Solo.
  fecharLive() {
    const dados = JSON.stringify({ t: 'fim', msg: MSG_FECHADO });
    for (const w of this.ctx.getWebSockets()) { try { w.send(dados); } catch { /* conexão caída */ } }
    this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 300)).then(() => {
      for (const w of this.ctx.getWebSockets()) { try { w.close(4002, 'live-fechado'); } catch { /* já fechada */ } }
    }));
  }

  async fetch(req) {
    const conta = req.headers.get('x-qg-conta');
    const apelido = req.headers.get('x-qg-apelido');
    const codigo = req.headers.get('x-qg-codigo');
    const live = Number(req.headers.get('x-qg-live')) || 0;
    if (!conta || !apelido || (!codigo && !live)) return new Response('Forbidden', { status: 403 });
    const modo = new URL(req.url).searchParams.get('modo') === 'criar' ? 'criar' : 'entrar';
    await this.lerInfo(live ? { sala: 'live-' + live, live } : { sala: codigo, live: 0 });

    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    const recusar = (msg, extra = {}) => {
      try {
        servidor.serializeAttachment({ recusado: true });
        servidor.send(JSON.stringify({ t: 'error', msg, ...extra }));
        // fecha um instante depois, para a mensagem de erro chegar antes do fechamento
        this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => { try { servidor.close(4000, 'recusado'); } catch { /* já fechada */ } }));
      } catch { /* ignorar */ }
      return new Response(null, { status: 101, webSocket: cliente });
    };

    const outros = this.jogadores(servidor);
    if (!live) {
      const criada = await this.ctx.storage.get('criada');
      if (modo === 'criar') {
        if (outros.length > 0) return recusar('Esse código já está em uso. Tente criar de novo.');
        await this.ctx.storage.put('criada', { anfitriao: apelido, codigo, em: Date.now() });
      } else if (!criada) {
        return recusar(`Código "${codigo}" não encontrado. Confira com quem criou a partida.`);
      }
    }
    // A mesma conta em outra aba ou aparelho: a conexão antiga sai.
    for (const { w, a } of outros) if (a.conta === conta) { try { w.close(4001, 'outra-aba'); } catch { /* ignorar */ } }
    const presentes = outros.filter(({ a }) => a.conta !== conta).length;
    if (live && presentes >= MAX_LIVE) {
      this.ctx.waitUntil(this.relatar()); // o diretório fica sabendo que este mundo encheu
      return recusar(`O Live ${live} está cheio. Procurando outro mundo...`, { cheio: true });
    }
    if (!live && presentes >= MAX_JOGADORES) return recusar(`Essa partida está cheia (${MAX_JOGADORES} jogadores).`);

    servidor.serializeAttachment({ id: 'u' + crypto.randomUUID().slice(0, 6), conta, name: apelido, look: {}, s: null, entrou: false, anfitriao: !live && modo === 'criar' });
    if (!live) await this.ctx.storage.delete('vazia');
    await this.agendar(RELATO_MS);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > MAX_BYTES) return;
    // no máximo ~60 mensagens por segundo por jogador
    const agora = Date.now();
    const lim = this.limites.get(ws) || { fichas: 90, t: agora };
    lim.fichas = Math.min(90, lim.fichas + ((agora - lim.t) / 1000) * 60); lim.t = agora;
    if (lim.fichas < 1) { this.limites.set(ws, lim); return; }
    lim.fichas -= 1; this.limites.set(ws, lim);

    const info = this.info || (await this.lerInfo());
    const live = !!(info && info.live);
    // A conta fica em memória e vai ao diretório a cada 30 s (alarme), quando alguém entra ou sai e a cada 5 mil
    // mensagens. Se todos ficarem parados (sem mandar nada) a sala pode "dormir" e perder a conta desde o último relato:
    // é pouco, porque o jogo manda ao menos 1 mensagem por segundo enquanto está aberto.
    if (live && ++this.msgs >= 5000) this.ctx.waitUntil(this.relatar());
    let m; try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    const a = ws.deserializeAttachment();
    if (!a || a.recusado) return;

    if (m.t === 'join') {
      if (a.entrou) return;
      a.entrou = true; a.look = limparLook(m.look);
      ws.serializeAttachment(a);
      this.dentro().add(ws);
      const criada = live ? {} : ((await this.ctx.storage.get('criada')) || {});
      const outros = [...this.dentro()].filter((w) => w !== ws).map((w) => w.deserializeAttachment() || {});
      ws.send(JSON.stringify({
        t: 'welcome', id: a.id,
        room: live ? 'Live ' + info.live : (criada.codigo || ''), host: live ? '' : (criada.anfitriao || ''),
        live: live ? info.live : 0, agora: Date.now(), online: this.ultimoTotal,
        players: outros.map((x) => ({ id: x.id, name: x.name, look: x.look, ...(x.s || {}) })),
      }));
      this.enviarTodos({ t: 'join', id: a.id, name: a.name, look: a.look }, ws);
      this.ctx.waitUntil(this.relatar());
      return;
    }
    if (!a.entrou) return;

    let saida = null;
    switch (m.t) {
      case 's': saida = limparS(m); break;
      case 'v': if (!live) saida = limparV(m); break; // no Live o veículo vai junto da posição (vv)
      case 'vdel': { const n = netId(m.n); if (n) saida = { t: 'vdel', n }; break; }
      case 'honk': saida = { t: 'honk' }; break;
      case 'look': a.look = limparLook(m.look); ws.serializeAttachment(a); saida = { t: 'look', look: a.look }; break;
      case 'm': if (!live && a.anfitriao) saida = limparModo(m); break; // só quem criou a sala manda o estado do modo
      case 'ma': if (!live) saida = limparAcao(m); break;
      default: break; // chat ('c') e qualquer outro tipo são descartados
    }
    if (!saida) return;
    saida.id = a.id;
    if (saida.t === 's') {
      const p = { x: saida.x, y: saida.y, z: saida.z };
      this.pos.set(ws, p);
      if (agora - (this.tGuardar.get(ws) || 0) > 1000) { this.tGuardar.set(ws, agora); a.s = p; ws.serializeAttachment(a); }
    }
    if (live && saida.t === 's') return this.enviarPerto(ws, saida, PERTO, true);
    if (live && saida.t === 'honk') return this.enviarPerto(ws, saida, 80, false);
    this.enviarTodos(saida, ws);
  }

  async sair(ws) {
    const a = ws.deserializeAttachment();
    this.dentro().delete(ws);
    if (a && a.recusado) return;
    if (a && a.entrou) this.enviarTodos({ t: 'leave', id: a.id }, ws);
    const info = this.info || (await this.lerInfo());
    const restam = this.jogadores(ws).length;
    if (restam === 0 && info && !info.live) {
      await this.ctx.storage.put('vazia', Date.now());
      await this.ctx.storage.setAlarm(Date.now() + SALA_EXPIRA_MS);
    }
    await this.relatar();
  }
  async webSocketClose(ws) { await this.sair(ws); }
  async webSocketError(ws) { await this.sair(ws); }

  async alarm() {
    const info = this.info || (await this.lerInfo());
    if (this.jogadores().length > 0) {
      await this.relatar();
      await this.ctx.storage.setAlarm(Date.now() + RELATO_MS);
      return;
    }
    if (!info || info.live) { await this.relatar(); return; } // mundo Live vazio: nada a limpar
    const desde = (await this.ctx.storage.get('vazia')) || Date.now();
    if (Date.now() - desde >= SALA_EXPIRA_MS - 1000) {
      await this.relatar();
      await this.ctx.storage.deleteAll();
      this.info = null;
      return;
    }
    await this.ctx.storage.setAlarm(desde + SALA_EXPIRA_MS);
  }
}

// Diretório: um só para o Bento City. Guarda quantas pessoas cada sala tem (cada sala avisa a cada 30 s) e o gasto
// do Live no dia (um número). Só números por sala: nada sobre quem é quem. A lista também vai para o armazenamento
// (quando muda, ou no máximo a cada 20 s), para o diretório lembrar dela se "dormir" entre um relato e outro.
export class Diretorio {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.salas = new Map(); // nome da sala -> { n, live, t }
    this.gasto = null; // { dia: 'AAAA-MM-DD' (UTC), msgs }
    this.carregado = false;
    this.tGuardou = 0;
  }

  async carregar() {
    if (this.carregado) return;
    this.carregado = true;
    const m = await this.ctx.storage.get('salas');
    if (m && typeof m === 'object') for (const [k, v] of Object.entries(m)) if (!this.salas.has(k)) this.salas.set(k, v);
  }

  async guardar(mudou) {
    const agora = Date.now();
    if (!mudou && agora - this.tGuardou < 20000) return;
    this.tGuardou = agora;
    await this.ctx.storage.put('salas', Object.fromEntries(this.vivas()));
  }

  limite() {
    const v = Number(this.env.LIVE_LIMITE_MENSAGENS);
    return Number.isFinite(v) && v > 0 ? v : LIMITE_PADRAO;
  }

  async lerGasto() {
    const dia = new Date().toISOString().slice(0, 10);
    if (!this.gasto) this.gasto = (await this.ctx.storage.get('gasto')) || { dia, msgs: 0 };
    if (this.gasto.dia !== dia) this.gasto = { dia, msgs: 0 };
    return this.gasto;
  }

  estado(g) {
    const L = this.limite();
    return g.msgs >= L * 1.15 ? 'fechado' : g.msgs >= L ? 'sem-entrada' : 'aberto';
  }

  vivas() {
    const agora = Date.now();
    for (const [k, s] of this.salas) if (agora - s.t > RELATO_VALE_MS) this.salas.delete(k);
    return this.salas;
  }

  total() {
    let online = 0, live = 0;
    for (const s of this.vivas().values()) { online += s.n; if (s.live) live += s.n; }
    return { online, live };
  }

  async fetch(req) {
    const url = new URL(req.url);
    await this.carregar();
    if (url.pathname === '/contar' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch { return json({ erro: 'json' }, 400); }
      const sala = typeof b.sala === 'string' ? b.sala.slice(0, 16) : '';
      if (!sala) return json({ erro: 'sala' }, 400);
      const n = inteiro(b.n, 0, 100), live = inteiro(b.live, 0, 10000);
      const antes = this.salas.get(sala);
      if (n > 0) this.salas.set(sala, { n, live, t: Date.now() }); else this.salas.delete(sala);
      await this.guardar(!antes || antes.n !== n);
      const g = await this.lerGasto();
      const msgs = inteiro(b.msgs, 0, 100000000);
      if (msgs) { g.msgs += msgs; await this.ctx.storage.put('gasto', g); }
      return json({ ...this.total(), estado: this.estado(g) });
    }
    if (url.pathname === '/escolher') {
      const g = await this.lerGasto();
      if (this.estado(g) !== 'aberto') return json({ fechado: true });
      const salas = this.vivas();
      for (let k = 1; k <= 500; k++) {
        const s = salas.get('live-' + k);
        // conta a pessoa que está chegando já agora; o relato do mundo corrige o número logo depois
        if (!s || s.n < MAX_LIVE) {
          salas.set('live-' + k, { n: (s ? s.n : 0) + 1, live: k, t: Date.now() });
          await this.guardar(true);
          return json({ mundo: k });
        }
      }
      return json({ fechado: true });
    }
    if (url.pathname === '/total') return json(this.total());
    return json({ erro: 'rota' }, 404);
  }
}
