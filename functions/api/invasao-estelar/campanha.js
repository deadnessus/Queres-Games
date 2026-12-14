// GET  /api/invasao-estelar/campanha -> { estrelas: [20 números de 0 a 3] } (as estrelas de cada missão da campanha)
// POST /api/invasao-estelar/campanha { estrelas: [...] } -> junta com as guardadas (a maior de cada missão) e devolve
// Precisa estar logado. Só números de 0 a 3, um para cada missão de ie-campanha.js: nada de texto livre. A lista
// precisa ser possível (nenhuma missão com estrelas sem estar aberta). Só grava quando alguma missão melhorou (no
// máximo 60 vezes por conta: 20 missões × 3 estrelas).
import { json, semBanco, origemInvalida, lerJson, contaAtual } from '../../_lib/conta.js';
import { prepararPartidas, campanhaDa, guardarCampanha } from '../../_lib/invasao-estelar.js';
import { estrelasCoerentes, juntarEstrelas } from '../../_lib/ie-campanha.js';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return semBanco();
  await prepararPartidas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  return json({ estrelas: await campanhaDa(env.DB, conta.id) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return semBanco();
  if (origemInvalida(request)) return json({ erro: 'pedido recusado' }, 403);
  await prepararPartidas(env.DB);
  const conta = await contaAtual(request, env);
  if (!conta) return json({ logado: false }, 401);
  const corpo = await lerJson(request);
  if (!estrelasCoerentes(corpo.estrelas)) return json({ erro: 'estrelas inválidas' }, 422);
  const antes = await campanhaDa(env.DB, conta.id);
  const juntas = juntarEstrelas(antes, corpo.estrelas);
  if (juntas.some((e, i) => e !== antes[i])) await guardarCampanha(env.DB, conta.id, juntas);
  return json({ estrelas: juntas });
}
