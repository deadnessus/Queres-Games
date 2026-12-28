// Conversa com o servidor da liga online. Só existe no queres.games, e só para quem entrou na conta do site.
// Nada de texto livre: vão o código da liga, o clube escolhido e as decisões (números e palavras do próprio jogo).
import { VERSAO } from './motor/regras.js';
const local = ['localhost', '127.0.0.1'].includes(location.hostname), teste = new URLSearchParams(location.search).get('online') ?? '';
const SERVIDOR = (local && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(teste) ? teste : '') + '/online/bola-e-boleto';
const existe = local || /(^|\.)queres\.games$/.test(location.hostname);

// O jogo e o servidor usam as mesmas regras. Se o site foi atualizado com o jogo aberto, um dos dois ficou para trás: a tela avisa, em vez de misturar as duas versões.
let mudou = () => {}, visita = 0; export const aoMudar = (f) => { mudou = f; }; // visita: a resposta que chega depois que a pessoa saiu da liga não mexe na tela
const atrasado = (versao) => (versao > VERSAO ? 'jogo-antigo' : versao < VERSAO ? 'servidor-antigo' : null);
async function pedir(rota, corpo) { // devolve sempre um objeto; se algo deu errado, ele traz "erro" em português
  const corta = new AbortController(), t = setTimeout(() => corta.abort(), 15000), esta = visita;
  try {
    const r = await fetch(SERVIDOR + rota, { credentials: 'include', cache: 'no-store', signal: corta.signal, ...(corpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) } : {}) });
    const d = await r.json().catch(() => null), quem = atrasado(d?.versao); if (quem) { if (esta === visita) mudou(quem); return { erro: '' }; }
    if (d && (r.ok || d.erro)) return d;
    return { erro: 'O servidor não respondeu direito. Tente de novo.' };
  } catch { return { erro: 'Sem conexão com o servidor. Confira a internet e tente de novo.' }; } finally { clearTimeout(t); }
}

// ---------- conta do site ----------
let contaPronta = null;
const carregarConta = () => (contaPronta ??= window.QGConta ? Promise.resolve() : new Promise((ok) => { const s = document.createElement('script'); s.src = '/conta.js?v=2'; s.onload = s.onerror = () => ok(); document.head.append(s); }));
export async function conta() { await carregarConta(); return window.QGConta ? QGConta.entrar() : null; }

// ---------- as ligas em que esta pessoa entrou neste aparelho (só os códigos) ----------
const CHAVE = 'bb_ligas';
const codigos = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE)); return Array.isArray(v) ? v.filter((c) => /^[A-HJ-NP-Z2-9]{4}$/.test(c)).slice(0, 8) : []; } catch { return []; } };
const guardar = (v) => { try { localStorage.setItem(CHAVE, JSON.stringify(v.slice(0, 8))); } catch { /* sem armazenamento: é só digitar o código de novo */ } };
const lembrar = (c) => guardar([c, ...codigos().filter((x) => x !== c)]), esquecer = (c) => guardar(codigos().filter((x) => x !== c));
let lista = [];
export const codigoDa = (i) => lista[i]?.codigo; // os botões levam só o número da linha, nunca o código

export async function situacao() {
  const s = existe ? await pedir('/saude') : {}; if (s.ok !== true) return { estado: 'sem-servidor' }; if (s.versao !== VERSAO) return { estado: 'servidor-antigo' }; // até a versão 7, o servidor não dizia a dele
  await carregarConta(); const eu = window.QGConta ? await QGConta.me() : null;
  if (!eu) return { estado: 'sem-servidor' }; if (!eu.logado) return { estado: 'sem-conta' };
  const v = await Promise.all(codigos().map(async (c) => ({ c, r: await pedir(`/liga/${c}/resumo`) })));
  for (const { c, r } of v) if (r.sumiu) esquecer(c);
  lista = v.map((x) => x.r).filter((r) => r.codigo); for (const r of lista) acertar(r);
  return { estado: 'pronto', apelido: eu.apelido, ligas: lista };
}

// ---------- a liga aberta na tela ----------
let atual = null, chegou = () => {}, relogio = 0, timer = 0, falhas = 0;
export const aoChegar = (f) => { chegou = f; };
const acertar = (r) => { if (r.agora) relogio = r.agora - Date.now(); }; // o relógio que vale é o do servidor
function receber(r) { // só aceita novidade: uma resposta atrasada não volta a tela no tempo
  if (!r?.codigo) return r; acertar(r); if (atual?.codigo === r.codigo && r.v < atual.v) return { ...r, ...atual, erro: r.erro };
  const { erro, ...limpo } = r; atual = limpo; if (r.membro) lembrar(r.codigo); vigiar(); return r;
}
const rota = (c, resto = '') => `/liga/${c}${resto}`;
export const criar = async () => receber(await pedir('/nova', {}));
export const abrir = async (c) => receber(await pedir(rota(c)));
export const entrar = async (c, clube) => receber(await pedir(rota(c, '/entrar'), { clube }));
export const comecar = async (c) => receber(await pedir(rota(c, '/comecar'), {}));
export const retomar = async (c) => receber(await pedir(rota(c, '/retomar'), {}));
export async function sair(c) { const r = await pedir(rota(c, '/sair'), {}); if (r.saiu) { esquecer(c); parar(); } return r; }
export function parar() { clearTimeout(timer); atual = null; visita++; }

export const faltam = (ate) => { // tempo até a rodada virar, para ler depois de "vira em"
  const s = Math.max(0, Math.round((ate - Date.now() - relogio) / 1000)), h = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60);
  return s < 60 ? 'instantes' : h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`;
};
export function fonte(r) {
  const f = {
    modo: 'online', codigo: r.codigo, v: r.visao, r,
    receber(x) { f.r = x; if (x.visao) f.v = x.visao; }, prazo: () => faltam(f.r.prazo),
    // "s" é a semana que a pessoa está vendo: se a rodada virou antes, o servidor recusa em vez de aplicar na semana errada
    async agir(a) { const x = receber(await pedir(rota(f.codigo, '/acao'), { a, s: f.v.agora })); if (x.codigo) f.receber(x); return x.erro ?? null; },
    async clube(id) { return (await pedir(rota(f.codigo, `/clube/${id}`))).clube ?? null; },
    async procurar(q) { return (await pedir(rota(f.codigo, `/procurar?${new URLSearchParams({ setor: q.setor ?? '', onde: q.onde, ordem: q.ordem, cabe: q.cabe ? 1 : 0 })}`))).lista ?? []; },
    async negociacao(jog) { return (await pedir(rota(f.codigo, `/negociacao/${jog}`))).negociacao ?? null; },
  };
  return f;
}
// Pergunta por novidades: a cada 20 segundos com a pessoa mexendo (6 na sala de espera), a cada minuto se ela largou o aparelho, e nada com a aba escondida.
let mexeu = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { mexeu = Date.now(); }, { passive: true });
function vigiar(ms) {
  clearTimeout(timer); if (!atual) return;
  const calma = Date.now() - mexeu > 5 * 60000 ? 60000 : atual.estado === 'espera' ? 6000 : 20000, vira = atual.prazo ? atual.prazo - Date.now() - relogio + 1500 : Infinity;
  timer = setTimeout(perguntar, ms ?? Math.max(1500, Math.min(calma * (1 + Math.min(falhas, 5)), vira > 0 ? vira : 5000)));
}
async function perguntar() {
  if (!atual || document.hidden) return; const c = atual.codigo, r = await pedir(rota(c, `?v=${atual.v}`));
  if (atual?.codigo !== c) return; falhas = r.erro ? falhas + 1 : 0; if (r.igual) acertar(r);
  if (!r.codigo || r.igual) return vigiar(); const antes = atual.v; receber(r); if (atual.v !== antes) chegou(atual);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && atual) vigiar(300); });
