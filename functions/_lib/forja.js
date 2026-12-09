// Forja de Dados 3D: "Mesa dos Amigos" (modo de adultos, escondido atrás de uma senha do grupo).
// Pedido do dono do site (o Pai) em 09/12/2026, para rolar personagens de D&D com os amigos dele.
// É SEPARADO das contas das crianças (tabelas contas/sessoes): aqui o jogador escreve o próprio nome,
// recebe um código de 3 caracteres e todas as rolagens dele ficam num registro que o grupo todo vê.
// Os dados são sorteados AQUI no servidor (crypto.getRandomValues); o jogo só anima o resultado.
// Tabelas D1 (criadas sozinhas): fj_jogadores, fj_sessoes, fj_series, fj_rolagens.
import { json, sha256Hex, codigoAleatorio, normalizarCodigo, codigoValido } from './conta.js';

export { json };

// ---------- senha do grupo ----------
// A senha não fica escrita aqui: só o hash dela (SHA-256 de SAL + ":" + senha em minúsculas, sem espaços nas pontas).
// Uma senha simples pode ser descoberta por quem ler este código público; o dono aceitou ("nada aqui é crítico").
// Para trocar: gere o hash novo com  node -e "..."  (ver docs no repositório Dice-Forge) ou cadastre a variável
// FORJA_SENHA (texto ou segredo) no Cloudflare Pages, que passa a valer no lugar desta.
const SENHA_SAL = 'forja-amigos-2026-12';
const SENHA_HASH = 'e64d35c9e0295a3c723dc2f70244507aac8642e5fcf906f98e3ed8924d4e33fe';

export const normalizarSenha = (s) => String(s ?? '').trim().toLowerCase();

export async function senhaConfere(senha, env) {
  const s = normalizarSenha(senha);
  if (!s || s.length > 100) return false;
  if (env.FORJA_SENHA) return s === normalizarSenha(env.FORJA_SENHA);
  if (!SENHA_HASH) return false;
  return (await sha256Hex(`${SENHA_SAL}:${s}`)) === SENHA_HASH;
}

// ---------- banco ----------
let bancoPronto = false;
export async function prepararBanco(db) {
  if (bancoPronto) return;
  await db.batch([
    db.prepare(
      'CREATE TABLE IF NOT EXISTS fj_jogadores (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, nome_chave TEXT NOT NULL UNIQUE, codigo TEXT NOT NULL, criado_em INTEGER NOT NULL, erros INTEGER NOT NULL DEFAULT 0, bloqueado_ate INTEGER NOT NULL DEFAULT 0)',
    ),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS fj_sessoes (token_hash TEXT PRIMARY KEY, jogador_id INTEGER NOT NULL, criada_em INTEGER NOT NULL, expira_em INTEGER NOT NULL)',
    ),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS fj_series (id INTEGER PRIMARY KEY AUTOINCREMENT, jogador_id INTEGER NOT NULL, regra TEXT NOT NULL, criada_em INTEGER NOT NULL, atualizada_em INTEGER NOT NULL, estado TEXT NOT NULL, feitas INTEGER NOT NULL DEFAULT 0, resultado TEXT)',
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS fj_series_jogador ON fj_series (jogador_id, estado)'),
    db.prepare('CREATE INDEX IF NOT EXISTS fj_series_quando ON fj_series (atualizada_em)'),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS fj_rolagens (id INTEGER PRIMARY KEY AUTOINCREMENT, jogador_id INTEGER NOT NULL, quando INTEGER NOT NULL, tipo TEXT NOT NULL, formula TEXT NOT NULL, regra TEXT NOT NULL, mod INTEGER NOT NULL DEFAULT 0, dados TEXT NOT NULL, total INTEGER NOT NULL, serie_id INTEGER, indice INTEGER)',
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS fj_rolagens_quando ON fj_rolagens (quando)'),
    db.prepare('CREATE INDEX IF NOT EXISTS fj_rolagens_serie ON fj_rolagens (serie_id)'),
  ]);
  bancoPronto = true;
}

// ---------- jogadores ----------
export const MAX_ERROS = 5;
export const BLOQUEIO_SEG = 30 * 60;
export const MAX_JOGADORES_POR_HORA = 30;

// Nome escrito pelo jogador: 2 a 24 caracteres, letras (com acento), números, espaço, ponto, hífen e apóstrofo.
export function limparNome(nome) {
  const n = String(nome ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (n.length < 2 || n.length > 24) return null;
  if (!/^[\p{L}\p{N} .'\-]+$/u.test(n)) return null;
  return n;
}
// "José da Silva" e "jose  DA silva" são o mesmo jogador.
export const chaveDoNome = (nome) =>
  nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

export { codigoAleatorio, normalizarCodigo, codigoValido };

// ---------- sessão (cookie só para /api/forja/) ----------
const COOKIE = 'fj_sessao';
const UM_ANO = 365 * 24 * 3600;

function lerCookie(request) {
  const m = new RegExp(`(?:^|; )${COOKIE}=([0-9a-f]{64})`).exec(request.headers.get('cookie') || '');
  return m ? m[1] : null;
}

export function cookieDeSessao(request, token, segundos = UM_ANO) {
  const seguro = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/api/forja/; Max-Age=${segundos}${seguro}`;
}

export async function criarSessao(env, request, jogadorId) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const agora = Math.floor(Date.now() / 1000);
  await env.DB.prepare('INSERT INTO fj_sessoes (token_hash, jogador_id, criada_em, expira_em) VALUES (?, ?, ?, ?)')
    .bind(await sha256Hex(token), jogadorId, agora, agora + UM_ANO)
    .run();
  return cookieDeSessao(request, token);
}

export async function jogadorAtual(request, env) {
  const token = lerCookie(request);
  if (!token) return null;
  const agora = Math.floor(Date.now() / 1000);
  const linha = await env.DB.prepare(
    'SELECT j.id, j.nome, s.expira_em FROM fj_sessoes s JOIN fj_jogadores j ON j.id = s.jogador_id WHERE s.token_hash = ?',
  ).bind(await sha256Hex(token)).first();
  if (!linha || linha.expira_em < agora) return null;
  return { id: linha.id, nome: linha.nome };
}

export async function apagarSessao(request, env) {
  const token = lerCookie(request);
  if (token) await env.DB.prepare('DELETE FROM fj_sessoes WHERE token_hash = ?').bind(await sha256Hex(token)).run();
}

// ---------- dados ----------
export const LADOS = [4, 6, 8, 10, 12, 20];
export const MAX_DADOS = 12;
export const REGRAS = ['normal', 'adv', 'dis', 'dropLow'];
// Séries de atributos: '7m6' = rola 7 vezes 4d6 e ficam as 6 maiores (padrão); '6' = rola 6 vezes e ficam todas.
export const SERIES = { '7m6': 7, 6: 6 };

export function dado(lados) {
  const limite = 4294967296 - (4294967296 % lados); // sem viés
  for (;;) {
    const [n] = crypto.getRandomValues(new Uint32Array(1));
    if (n < limite) return (n % lados) + 1;
  }
}

// Mesmo cálculo do jogo (triggerRoll em src/app.js): devolve { a, b?, caiu?, total }.
export function rolar(dados, regra, mod) {
  const a = dados.map(dado);
  const soma = (l) => l.reduce((x, y) => x + y, 0);
  if (regra === 'adv' || regra === 'dis') {
    const b = dados.map(dado);
    const sa = soma(a);
    const sb = soma(b);
    const ficaA = regra === 'adv' ? sa >= sb : sa <= sb;
    return { a, b, ficaA, total: (ficaA ? sa : sb) + mod };
  }
  if (regra === 'dropLow' && dados.length >= 2) {
    let caiu = 0;
    a.forEach((v, i) => { if (v < a[caiu]) caiu = i; });
    return { a, caiu, total: soma(a) - a[caiu] + mod };
  }
  return { a, total: soma(a) + mod };
}

export function formula(dados, mod) {
  const partes = LADOS.filter((l) => dados.includes(l)).map((l) => `${dados.filter((d) => d === l).length}d${l}`);
  let f = partes.join(' + ') || '0';
  if (mod > 0) f += ` + ${mod}`;
  else if (mod < 0) f += ` − ${Math.abs(mod)}`;
  return f;
}
