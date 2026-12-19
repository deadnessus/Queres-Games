// GET /api/brasileirao-fifa/sala?codigo=ABCD[&v=N] (precisa estar logado)
//   -> { mesma: true, versao }   se a sala não mudou desde a versão N
//   -> { codigo, nome, dupla, jogadores: [{ nome, time }], placares: { jogo: [gh, ga] }, versao, expiraEm, dono }
// O jogo pergunta a cada poucos segundos. Quem tem o código e uma conta pode ver a sala.
import { json, semBanco, contaAtual } from '../../_lib/conta.js';
import { prepararSalas, codigoValido, lerSala } from '../../_lib/bf-sala.js';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return semBanco();
  await prepararSalas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  const url = new URL(request.url);
  const codigo = String(url.searchParams.get('codigo') || '').toUpperCase();
  if (!codigoValido(codigo)) return json({ erro: 'código inválido' }, 400);
  const sala = await lerSala(env.DB, codigo);
  if (!sala) return json({ erro: 'não achei essa sala' }, 404);
  if (sala.expira_em < Date.now()) return json({ erro: 'essa sala expirou' }, 410);
  const extra = conta.setCookie ? { 'set-cookie': conta.setCookie } : {};
  if (Number(url.searchParams.get('v')) === sala.versao) return json({ mesma: true, versao: sala.versao }, 200, extra);
  const { results } = await env.DB.prepare('SELECT jogo, gh, ga FROM bf_placares WHERE codigo = ?').bind(codigo).all();
  const placares = {};
  for (const l of results) placares[l.jogo] = [l.gh, l.ga];
  return json({
    codigo, nome: sala.nome, dupla: !!sala.dupla, jogadores: JSON.parse(sala.jogadores), placares,
    versao: sala.versao, expiraEm: sala.expira_em, dono: sala.dono_id === conta.id,
  }, 200, extra);
}
