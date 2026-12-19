// Brasileirão FIFA: salas de campeonato por código de 4 letras (Cloudflare Pages Functions + D1, binding "DB").
// Quem cria a sala (com conta) define o nome, o formato e os jogadores; quem tiver o código (com conta) abre a sala e lança
// os placares. A sala vale 7 dias depois do último placar e depois some, com os placares.
// EXCEÇÃO À REGRA "sem texto livre", AUTORIZADA PELO DONO: os nomes do campeonato e dos jogadores (e o time no FIFA) são
// digitados. Só aparecem para quem tem o código da sala (nunca em ranking nem em lista pública) e passam por uma conferência
// curta (letras, números, espaço, hífen, apóstrofo e ponto; até 20 letras; sem endereço de site).
// O jogo (deadnessus/Jojo-game-FIFA-Brasileir-o, index.html) gera as rodadas com makeRounds, igual ao `makeRounds` abaixo:
// se um mudar, o outro tem que mudar junto (as rodadas só dependem da ordem dos jogadores e de ser ida e volta ou não).
import { prepararBanco } from './conta.js';

export const SALA_DIAS = 7;
export const DIA_MS = 86400000;
export const MIN_JOGADORES = 2;
export const MAX_JOGADORES = 20;
export const MAX_SALAS_POR_DIA = 10; // salas novas por conta por dia
export const MAX_SALAS_ATIVAS = 20; // salas abertas ao mesmo tempo por conta
export const MAX_PLACARES_POR_MINUTO = 60; // placares gravados por conta por minuto
export const MAX_GOLS = 99;

const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // sem I, L e O, que se confundem com números
export const codigoValido = (c) => typeof c === 'string' && /^[A-Z]{4}$/.test(c);
export function codigoNovo() {
  const limite = 256 - (256 % ALFABETO.length); // evita viés no sorteio
  let codigo = '';
  while (codigo.length < 4) {
    const [b] = crypto.getRandomValues(new Uint8Array(1));
    if (b < limite) codigo += ALFABETO[b % ALFABETO.length];
  }
  return codigo;
}

let salasProntas = false;
export async function prepararSalas(db) {
  await prepararBanco(db);
  if (salasProntas) return;
  await db.batch([
    // jogadores: JSON [{ nome, time }] na ordem do sorteio; as rodadas saem dessa ordem
    db.prepare(
      'CREATE TABLE IF NOT EXISTS bf_salas (codigo TEXT PRIMARY KEY, dono_id INTEGER NOT NULL, nome TEXT NOT NULL, dupla INTEGER NOT NULL, jogadores TEXT NOT NULL, versao INTEGER NOT NULL, criada_em INTEGER NOT NULL, atualizada_em INTEGER NOT NULL, expira_em INTEGER NOT NULL)',
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS bf_salas_dono ON bf_salas (dono_id, criada_em)'),
    db.prepare('CREATE INDEX IF NOT EXISTS bf_salas_expira ON bf_salas (expira_em)'),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS bf_placares (codigo TEXT NOT NULL, jogo TEXT NOT NULL, gh INTEGER NOT NULL, ga INTEGER NOT NULL, conta_id INTEGER NOT NULL, atualizado_em INTEGER NOT NULL, PRIMARY KEY (codigo, jogo))',
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS bf_placares_conta ON bf_placares (conta_id, atualizado_em)'),
  ]);
  salasProntas = true;
}

// Apaga as salas vencidas (e os placares delas).
export async function limparVencidas(db, agora = Date.now()) {
  await db.batch([
    db.prepare('DELETE FROM bf_placares WHERE codigo IN (SELECT codigo FROM bf_salas WHERE expira_em < ?)').bind(agora),
    db.prepare('DELETE FROM bf_salas WHERE expira_em < ?').bind(agora),
  ]);
}

// ---------- conferência do texto digitado ----------
const PERMITIDO = /^[\p{L}\p{N} '.\-]+$/u;
// Devolve o texto limpo, '' (se vazio e opcional) ou null (inválido).
export function limparTexto(valor, max, opcional = false) {
  if (typeof valor !== 'string') return opcional && (valor === undefined || valor === null) ? '' : null;
  const t = valor.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!t) return opcional ? '' : null;
  if ([...t].length > max) return null;
  if (!PERMITIDO.test(t)) return null;
  if (/[\p{L}\p{N}]\.[\p{L}\p{N}]/u.test(t)) return null; // nada de endereço de site ("exemplo.com")
  return t;
}

// Confere o corpo de sala-criar. Devolve { nome, dupla, jogadores } ou { erro }.
export function conferirSala(corpo) {
  const nome = limparTexto(corpo.nome, 30);
  if (!nome) return { erro: 'nome do campeonato inválido (até 30 letras, sem símbolos)' };
  if (typeof corpo.dupla !== 'boolean') return { erro: 'formato inválido' };
  const lista = corpo.jogadores;
  if (!Array.isArray(lista) || lista.length < MIN_JOGADORES || lista.length > MAX_JOGADORES) {
    return { erro: `use de ${MIN_JOGADORES} a ${MAX_JOGADORES} jogadores` };
  }
  const vistos = new Set();
  const jogadores = [];
  for (const j of lista) {
    if (!j || typeof j !== 'object') return { erro: 'jogador inválido' };
    const n = limparTexto(j.nome, 20);
    const time = limparTexto(j.time, 20, true);
    if (!n) return { erro: 'nome de jogador inválido (até 20 letras, sem símbolos)' };
    if (time === null) return { erro: `time de ${n} inválido (até 20 letras, sem símbolos)` };
    const chave = n.toLowerCase();
    if (vistos.has(chave)) return { erro: `tem dois jogadores com o nome "${n}"` };
    vistos.add(chave);
    jogadores.push({ nome: n, time });
  }
  return { nome, dupla: corpo.dupla, jogadores };
}

// ---------- calendário (o mesmo makeRounds do index.html do jogo) ----------
export function makeRounds(ids, double) {
  let arr = ids.slice();
  if (arr.length % 2) arr.push(null);
  const m = arr.length, turno = [];
  for (let r = 0; r < m - 1; r++) {
    const ms = [];
    for (let i = 0; i < m / 2; i++) {
      let a = arr[i], b = arr[m - 1 - i];
      if (a === null || b === null) { ms.push({ bye: a === null ? b : a }); continue; }
      if (i === 0 && r % 2 === 1) [a, b] = [b, a];
      ms.push({ id: r + '_' + i, h: a, a: b });
    }
    turno.push(ms);
    arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)];
  }
  if (!double) return turno;
  const returno = turno.map((ms, r) => ms.map((x, i) => (x.bye ? { bye: x.bye } : { id: (r + m - 1) + '_' + i, h: x.a, a: x.h })));
  return turno.concat(returno);
}

// Os ids de jogo que existem numa sala com n jogadores (sem as folgas).
export function jogosDaSala(n, dupla) {
  const ids = Array.from({ length: n }, (_, i) => 'p' + i);
  const jogos = new Set();
  makeRounds(ids, dupla).forEach((ms) => ms.forEach((x) => { if (!x.bye) jogos.add(x.id); }));
  return jogos;
}

export const golValido = (g) => Number.isInteger(g) && g >= 0 && g <= MAX_GOLS;

export async function lerSala(db, codigo) {
  return db.prepare('SELECT codigo, dono_id, nome, dupla, jogadores, versao, expira_em FROM bf_salas WHERE codigo = ?').bind(codigo).first();
}
