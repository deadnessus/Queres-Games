// POST /api/brasileirao-fifa/sala-criar { nome, dupla, jogadores: [{ nome, time }] } (precisa estar logado) -> { codigo, expiraEm }
// Cria a sala do campeonato com um código de 4 letras. Os jogadores vêm na ordem do sorteio. A sala vale 7 dias depois do
// último placar. No máximo 10 salas novas por conta por dia e 20 abertas ao mesmo tempo.
import { json, semBanco, origemInvalida, lerJson, contaAtual } from '../../_lib/conta.js';
import {
  prepararSalas, limparVencidas, conferirSala, codigoNovo, SALA_DIAS, DIA_MS, MAX_SALAS_POR_DIA, MAX_SALAS_ATIVAS,
} from '../../_lib/bf-sala.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return semBanco();
  if (origemInvalida(request)) return json({ erro: 'pedido recusado' }, 403);
  await prepararSalas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  const sala = conferirSala(await lerJson(request));
  if (sala.erro) return json({ erro: sala.erro }, 400);
  const agora = Date.now();
  await limparVencidas(env.DB, agora);
  const hoje = await env.DB.prepare('SELECT COUNT(*) AS n FROM bf_salas WHERE dono_id = ? AND criada_em > ?').bind(conta.id, agora - DIA_MS).first();
  if (hoje.n >= MAX_SALAS_POR_DIA) return json({ erro: 'você já criou muitas salas hoje; tente amanhã' }, 429);
  const abertas = await env.DB.prepare('SELECT COUNT(*) AS n FROM bf_salas WHERE dono_id = ?').bind(conta.id).first();
  if (abertas.n >= MAX_SALAS_ATIVAS) return json({ erro: 'você já tem muitas salas abertas; encerre alguma' }, 429);
  const expiraEm = agora + SALA_DIAS * DIA_MS;
  const jogadores = JSON.stringify(sala.jogadores);
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const codigo = codigoNovo();
    const r = await env.DB.prepare(
      'INSERT INTO bf_salas (codigo, dono_id, nome, dupla, jogadores, versao, criada_em, atualizada_em, expira_em) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?) ON CONFLICT(codigo) DO NOTHING',
    ).bind(codigo, conta.id, sala.nome, sala.dupla ? 1 : 0, jogadores, agora, agora, expiraEm).run();
    if (r.meta.changes) return json({ codigo, expiraEm }, 200, conta.setCookie ? { 'set-cookie': conta.setCookie } : {});
  }
  return json({ erro: 'não consegui criar um código agora; tente de novo' }, 503);
}
