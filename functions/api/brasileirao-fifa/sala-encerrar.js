// POST /api/brasileirao-fifa/sala-encerrar { codigo } (precisa estar logado) -> { ok: true }
// Só quem criou a sala pode encerrá-la. Apaga a sala e todos os placares dela.
import { json, semBanco, origemInvalida, lerJson, contaAtual } from '../../_lib/conta.js';
import { prepararSalas, codigoValido, lerSala } from '../../_lib/bf-sala.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return semBanco();
  if (origemInvalida(request)) return json({ erro: 'pedido recusado' }, 403);
  await prepararSalas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  const codigo = String((await lerJson(request)).codigo || '').toUpperCase();
  if (!codigoValido(codigo)) return json({ erro: 'código inválido' }, 400);
  const sala = await lerSala(env.DB, codigo);
  if (!sala) return json({ erro: 'não achei essa sala' }, 404);
  if (sala.dono_id !== conta.id) return json({ erro: 'só quem criou a sala pode encerrar' }, 403);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM bf_placares WHERE codigo = ?').bind(codigo),
    env.DB.prepare('DELETE FROM bf_salas WHERE codigo = ?').bind(codigo),
  ]);
  return json({ ok: true }, 200, conta.setCookie ? { 'set-cookie': conta.setCookie } : {});
}
