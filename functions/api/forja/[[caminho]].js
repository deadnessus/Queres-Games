// Forja de Dados 3D: Mesa dos Amigos (ver functions/_lib/forja.js e a seção no CLAUDE.md).
// Toda rota (menos /senha) exige o cabeçalho x-forja-senha com a senha do grupo.
//   POST /api/forja/senha            { senha }            -> { ok } ou 401
//   GET  /api/forja/me                                     -> { jogador: { nome } | null, serie }
//   POST /api/forja/conta/criar      { nome }             -> { nome, codigo } + cookie
//   POST /api/forja/conta/entrar     { nome, codigo }     -> { nome } + cookie
//   POST /api/forja/conta/sair
//   POST /api/forja/serie/nova       { regra, abandonar } -> { serie }  (continua a aberta, se houver e abandonar != true)
//   POST /api/forja/rolar            { tipo: 'livre', dados, regra, mod } | { tipo: 'atributo', serie }
//   GET  /api/forja/registro                               -> { rolagens, series } (do grupo todo)
import {
  json, senhaConfere, prepararBanco, limparNome, chaveDoNome, codigoAleatorio, normalizarCodigo, codigoValido,
  criarSessao, jogadorAtual, apagarSessao, cookieDeSessao, rolar, formula,
  LADOS, MAX_DADOS, REGRAS, SERIES, MAX_ERROS, BLOQUEIO_SEG, MAX_JOGADORES_POR_HORA,
} from '../../_lib/forja.js';
import { origemInvalida, lerJson } from '../../_lib/conta.js';

const agoraSeg = () => Math.floor(Date.now() / 1000);

export async function onRequest({ request, env, params }) {
  const rota = (params.caminho || []).join('/');
  const metodo = request.method;
  if (!env.DB) return json({ erro: 'banco não configurado' }, 503);
  if (metodo === 'POST' && origemInvalida(request)) return json({ erro: 'pedido recusado' }, 403);

  if (rota === 'senha' && metodo === 'POST') {
    const { senha } = await lerJson(request);
    return (await senhaConfere(senha, env)) ? json({ ok: true }) : json({ erro: 'senha errada' }, 401);
  }
  if (!(await senhaConfere(request.headers.get('x-forja-senha'), env))) return json({ erro: 'senha' }, 401);

  await prepararBanco(env.DB);
  const corpo = metodo === 'POST' ? await lerJson(request) : {};

  if (rota === 'me' && metodo === 'GET') {
    const jogador = await jogadorAtual(request, env);
    return json({ jogador: jogador && { nome: jogador.nome }, serie: jogador && (await serieAberta(env, jogador.id)) });
  }
  if (rota === 'conta/criar' && metodo === 'POST') return criarConta(request, env, corpo);
  if (rota === 'conta/entrar' && metodo === 'POST') return entrar(request, env, corpo);
  if (rota === 'conta/sair' && metodo === 'POST') {
    await apagarSessao(request, env);
    return json({ ok: true }, 200, { 'set-cookie': cookieDeSessao(request, '', 0) });
  }
  if (rota === 'registro' && metodo === 'GET') return registro(env);

  const jogador = await jogadorAtual(request, env);
  if (!jogador) return json({ erro: 'entre com seu nome e código' }, 401);
  if (rota === 'serie/nova' && metodo === 'POST') return novaSerie(env, jogador, corpo);
  if (rota === 'rolar' && metodo === 'POST') return rolarDados(env, jogador, corpo);
  return json({ erro: 'rota desconhecida' }, 404);
}

async function criarConta(request, env, { nome }) {
  const limpo = limparNome(nome);
  if (!limpo) return json({ erro: 'nome inválido: use de 2 a 24 letras, números ou espaços' }, 400);
  const agora = agoraSeg();
  const recentes = await env.DB.prepare('SELECT COUNT(*) AS n FROM fj_jogadores WHERE criado_em > ?').bind(agora - 3600).first();
  if (recentes.n >= MAX_JOGADORES_POR_HORA) return json({ erro: 'muitas contas novas agora, tente daqui a pouco' }, 429);
  const codigo = codigoAleatorio();
  let id;
  try {
    const r = await env.DB.prepare('INSERT INTO fj_jogadores (nome, nome_chave, codigo, criado_em) VALUES (?, ?, ?, ?) RETURNING id')
      .bind(limpo, chaveDoNome(limpo), codigo, agora).first();
    id = r.id;
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return json({ erro: 'já existe alguém com esse nome; entre com o código ou escolha outro nome' }, 409);
    throw e;
  }
  return json({ nome: limpo, codigo }, 201, { 'set-cookie': await criarSessao(env, request, id) });
}

async function entrar(request, env, { nome, codigo }) {
  const limpo = limparNome(nome);
  const cod = normalizarCodigo(codigo);
  if (!limpo || !codigoValido(cod)) return json({ erro: 'nome ou código errado' }, 400);
  const j = await env.DB.prepare('SELECT id, nome, codigo, erros, bloqueado_ate FROM fj_jogadores WHERE nome_chave = ?')
    .bind(chaveDoNome(limpo)).first();
  if (!j) return json({ erro: 'nome ou código errado' }, 401);
  const agora = agoraSeg();
  if (j.bloqueado_ate > agora) return json({ erro: 'muitas tentativas erradas; espere meia hora' }, 429);
  if (j.codigo !== cod) {
    const erros = j.erros + 1;
    await env.DB.prepare('UPDATE fj_jogadores SET erros = ?, bloqueado_ate = ? WHERE id = ?')
      .bind(erros >= MAX_ERROS ? 0 : erros, erros >= MAX_ERROS ? agora + BLOQUEIO_SEG : 0, j.id).run();
    return json({ erro: 'nome ou código errado' }, 401);
  }
  if (j.erros) await env.DB.prepare('UPDATE fj_jogadores SET erros = 0 WHERE id = ?').bind(j.id).run();
  return json({ nome: j.nome }, 200, { 'set-cookie': await criarSessao(env, request, j.id) });
}

// ---------- séries de atributos ----------
async function rolagensDaSerie(env, serieId) {
  const { results } = await env.DB.prepare('SELECT indice, dados, total FROM fj_rolagens WHERE serie_id = ? ORDER BY indice')
    .bind(serieId).all();
  return results.map((r) => ({ indice: r.indice, ...JSON.parse(r.dados), total: r.total }));
}

function resumoSerie(s, rolagens) {
  return {
    id: s.id, regra: s.regra, estado: s.estado, feitas: s.feitas, de: SERIES[s.regra],
    criada_em: s.criada_em, atualizada_em: s.atualizada_em,
    resultado: s.resultado ? JSON.parse(s.resultado) : null, rolagens,
  };
}

async function serieAberta(env, jogadorId) {
  const s = await env.DB.prepare("SELECT * FROM fj_series WHERE jogador_id = ? AND estado = 'aberta' ORDER BY id DESC LIMIT 1")
    .bind(jogadorId).first();
  return s ? resumoSerie(s, await rolagensDaSerie(env, s.id)) : null;
}

async function novaSerie(env, jogador, { regra, abandonar }) {
  if (!(regra in SERIES)) regra = '7m6';
  const agora = agoraSeg();
  const aberta = await env.DB.prepare("SELECT * FROM fj_series WHERE jogador_id = ? AND estado = 'aberta' ORDER BY id DESC LIMIT 1")
    .bind(jogador.id).first();
  if (aberta) {
    if (aberta.feitas === 0) {
      // ainda não rolou nada: só troca a regra
      await env.DB.prepare('UPDATE fj_series SET regra = ?, atualizada_em = ? WHERE id = ?').bind(regra, agora, aberta.id).run();
      return json({ serie: resumoSerie({ ...aberta, regra, atualizada_em: agora }, []) });
    }
    // Já começou: continua (ninguém "rola de novo" recarregando a página), a não ser que peça para abandonar.
    // A série abandonada continua no registro do grupo, com o que já saiu.
    if (abandonar !== true) return json({ serie: resumoSerie(aberta, await rolagensDaSerie(env, aberta.id)), continuando: true });
    await env.DB.prepare("UPDATE fj_series SET estado = 'abandonada', atualizada_em = ? WHERE id = ?").bind(agora, aberta.id).run();
  }
  const s = await env.DB.prepare(
    "INSERT INTO fj_series (jogador_id, regra, criada_em, atualizada_em, estado) VALUES (?, ?, ?, ?, 'aberta') RETURNING *",
  ).bind(jogador.id, regra, agora, agora).first();
  return json({ serie: resumoSerie(s, []) }, 201);
}

function fecharSerie(regra, somas) {
  let fora = null;
  if (somas.length > 6) {
    fora = 0;
    somas.forEach((v, i) => { if (v < somas[fora]) fora = i; });
  }
  const atributos = somas.filter((_, i) => i !== fora).sort((x, y) => y - x);
  return { somas, fora, atributos };
}

// ---------- rolar ----------
async function rolarDados(env, jogador, corpo) {
  const agora = agoraSeg();
  if (corpo.tipo === 'atributo') {
    const s = await env.DB.prepare("SELECT * FROM fj_series WHERE id = ? AND jogador_id = ? AND estado = 'aberta'")
      .bind(Number(corpo.serie) || 0, jogador.id).first();
    if (!s) return json({ erro: 'essa série de atributos não está mais aberta' }, 409);
    const de = SERIES[s.regra];
    const r = rolar([6, 6, 6, 6], 'dropLow', 0);
    const indice = s.feitas + 1;
    // Só grava se a série ainda estiver com o mesmo número de rolagens (dois toques ao mesmo tempo não viram duas).
    const upd = await env.DB.prepare('UPDATE fj_series SET feitas = ?, atualizada_em = ? WHERE id = ? AND feitas = ?')
      .bind(indice, agora, s.id, s.feitas).run();
    if (!upd.meta || upd.meta.changes !== 1) return json({ erro: 'tente de novo' }, 409);
    await env.DB.prepare(
      "INSERT INTO fj_rolagens (jogador_id, quando, tipo, formula, regra, mod, dados, total, serie_id, indice) VALUES (?, ?, 'atributo', '4d6', 'dropLow', 0, ?, ?, ?, ?)",
    ).bind(jogador.id, agora, JSON.stringify({ a: r.a, caiu: r.caiu }), r.total, s.id, indice).run();
    let serie = { ...s, feitas: indice, atualizada_em: agora };
    if (indice >= de) {
      const rolagens = await rolagensDaSerie(env, s.id);
      const resultado = JSON.stringify(fecharSerie(s.regra, rolagens.map((x) => x.total)));
      await env.DB.prepare("UPDATE fj_series SET estado = 'completa', resultado = ? WHERE id = ?").bind(resultado, s.id).run();
      serie = { ...serie, estado: 'completa', resultado };
      return json({ ...r, serie: resumoSerie(serie, rolagens) });
    }
    return json({ ...r, serie: resumoSerie(serie, await rolagensDaSerie(env, s.id)) });
  }

  // rolagem livre
  const dados = Array.isArray(corpo.dados) ? corpo.dados.map(Number) : [];
  if (dados.length < 1 || dados.length > MAX_DADOS || !dados.every((d) => LADOS.includes(d))) return json({ erro: 'dados inválidos' }, 400);
  const regra = REGRAS.includes(corpo.regra) ? corpo.regra : 'normal';
  const mod = Math.max(-20, Math.min(30, Math.trunc(Number(corpo.mod) || 0)));
  const r = rolar(dados, regra, mod);
  const guardado = { l: dados, a: r.a };
  if (r.b) { guardado.b = r.b; guardado.ficaA = r.ficaA; }
  if (r.caiu !== undefined) guardado.caiu = r.caiu;
  await env.DB.prepare(
    "INSERT INTO fj_rolagens (jogador_id, quando, tipo, formula, regra, mod, dados, total) VALUES (?, ?, 'livre', ?, ?, ?, ?, ?)",
  ).bind(jogador.id, agora, formula(dados, mod), regra, mod, JSON.stringify(guardado), r.total).run();
  return json(r);
}

// ---------- registro do grupo ----------
async function registro(env) {
  const [livres, series] = await Promise.all([
    env.DB.prepare(
      "SELECT r.id, r.quando, r.formula, r.regra, r.mod, r.dados, r.total, j.nome FROM fj_rolagens r JOIN fj_jogadores j ON j.id = r.jogador_id WHERE r.tipo = 'livre' ORDER BY r.id DESC LIMIT 80",
    ).all(),
    env.DB.prepare(
      'SELECT s.*, j.nome FROM fj_series s JOIN fj_jogadores j ON j.id = s.jogador_id WHERE s.feitas > 0 ORDER BY s.atualizada_em DESC, s.id DESC LIMIT 30',
    ).all(),
  ]);
  const ids = series.results.map((s) => s.id);
  const porSerie = new Map(ids.map((id) => [id, []]));
  if (ids.length) {
    const { results } = await env.DB.prepare(
      `SELECT serie_id, indice, dados, total, quando FROM fj_rolagens WHERE serie_id IN (${ids.map(() => '?').join(',')}) ORDER BY indice`,
    ).bind(...ids).all();
    for (const r of results) porSerie.get(r.serie_id).push({ indice: r.indice, ...JSON.parse(r.dados), total: r.total, quando: r.quando });
  }
  return json({
    agora: agoraSeg(),
    rolagens: livres.results.map((r) => ({
      id: r.id, quando: r.quando, nome: r.nome, formula: r.formula, regra: r.regra, mod: r.mod, total: r.total, ...JSON.parse(r.dados),
    })),
    series: series.results.map((s) => ({ ...resumoSerie(s, porSerie.get(s.id)), nome: s.nome })),
  });
}
