// POST /api/brasileirao-fifa/sala-placar { codigo, jogo, gh, ga } (precisa estar logado) -> { versao }
// Grava o placar de um jogo da sala (gh e ga de 0 a 99). Com gh e ga nulos, apaga o placar. Qualquer conta com o código
// pode lançar. Cada gravação renova os 7 dias da sala. No máximo 60 placares por conta por minuto.
import { json, semBanco, origemInvalida, lerJson, contaAtual } from '../../_lib/conta.js';
import {
  prepararSalas, codigoValido, lerSala, jogosDaSala, golValido, SALA_DIAS, DIA_MS, MAX_PLACARES_POR_MINUTO,
} from '../../_lib/bf-sala.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return semBanco();
  if (origemInvalida(request)) return json({ erro: 'pedido recusado' }, 403);
  await prepararSalas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  const corpo = await lerJson(request);
  const codigo = String(corpo.codigo || '').toUpperCase();
  if (!codigoValido(codigo)) return json({ erro: 'código inválido' }, 400);
  const apagar = corpo.gh === null && corpo.ga === null;
  if (!apagar && !(golValido(corpo.gh) && golValido(corpo.ga))) return json({ erro: 'placar inválido (de 0 a 99)' }, 400);
  const sala = await lerSala(env.DB, codigo);
  if (!sala) return json({ erro: 'não achei essa sala' }, 404);
  const agora = Date.now();
  if (sala.expira_em < agora) return json({ erro: 'essa sala expirou' }, 410);
  const n = JSON.parse(sala.jogadores).length;
  if (typeof corpo.jogo !== 'string' || !jogosDaSala(n, !!sala.dupla).has(corpo.jogo)) return json({ erro: 'jogo inválido' }, 400);
  const recentes = await env.DB.prepare('SELECT COUNT(*) AS n FROM bf_placares WHERE conta_id = ? AND atualizado_em > ?').bind(conta.id, agora - 60000).first();
  if (recentes.n >= MAX_PLACARES_POR_MINUTO) return json({ erro: 'muitos placares seguidos; espere um pouco' }, 429);
  const gravar = apagar
    ? env.DB.prepare('DELETE FROM bf_placares WHERE codigo = ? AND jogo = ?').bind(codigo, corpo.jogo)
    : env.DB.prepare(
      'INSERT INTO bf_placares (codigo, jogo, gh, ga, conta_id, atualizado_em) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(codigo, jogo) DO UPDATE SET gh = excluded.gh, ga = excluded.ga, conta_id = excluded.conta_id, atualizado_em = excluded.atualizado_em',
    ).bind(codigo, corpo.jogo, corpo.gh, corpo.ga, conta.id, agora);
  await env.DB.batch([
    gravar,
    env.DB.prepare('UPDATE bf_salas SET versao = versao + 1, atualizada_em = ?, expira_em = ? WHERE codigo = ?').bind(agora, agora + SALA_DIAS * DIA_MS, codigo),
  ]);
  return json({ versao: sala.versao + 1 }, 200, conta.setCookie ? { 'set-cookie': conta.setCookie } : {});
}
