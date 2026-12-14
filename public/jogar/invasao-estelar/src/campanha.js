// Campanha (etapa F, issue #36): o que muda numa partida de missão. A missão começa na primeira onda dela, com 3 naves,
// no cenário do planeta, e acaba ao vencer a última onda (cumprida, com as estrelas) ou ao perder todas as naves.
// Na campanha não há ameaça, oficina, ranking nem experiência do piloto: o prêmio são as estrelas. As regras das
// estrelas e de quando cada missão abre ficam em campanha-regras.js (as mesmas do servidor).
import * as L from './logica.js?v=20';
import { CAMPANHA, CHEFES } from './dados.js?v=20';
import { missaoDe, estrelasDaMissao, NUM_MISSOES } from './campanha-regras.js?v=20';

// O chefão do 4º planeta (a Lua partida): o Colosso Lunar, que só aparece na campanha.
export const CHEFE_DA_LUA = CHEFES.findIndex((d) => d.id === 'colosso');

// A missão de número `indice` (0 a 19), com o que a partida vai conferindo para as estrelas.
export function novaCampanha(indice) {
  const m = missaoDe(L.clamp(Math.floor(indice) || 0, 0, NUM_MISSOES - 1));
  return { ...m, perdeu: false, atingido: false, venceu: false, estrelas: 0 };
}

// Os números da onda numa missão: menos monstros nas missões mais longas (dados.js, CAMPANHA), o chefão novo no 4º
// planeta, com a barra de energia dele, e, na caçada, mais elites douradas.
export function ajustarMissao(p, o) {
  const c = p.campanha;
  const menos = CAMPANHA.monstros[c.id];
  if (menos && o.naves) o.naves = Math.max(4, Math.round(o.naves * menos[c.planeta]));
  if (c.id === 'chefe' && c.planeta === 3) {
    o.chefe = CHEFE_DA_LUA;
    o.energia = CHEFES[CHEFE_DA_LUA].energia;
  }
  if (c.id === 'elites' && o.espertos) o.espertos = { ...o.espertos, elite: true, elites: CAMPANHA.elites[c.planeta] };
}

// Levou um tiro (mesmo no escudo) ou perdeu uma nave: a missão não vale mais 3 (ou 2) estrelas.
export function anotarDano(p, perdeuNave) {
  const c = p.campanha;
  if (!c) return;
  c.atingido = true;
  if (perdeuNave) c.perdeu = true;
}

// A última onda da missão foi vencida: missão cumprida, com as estrelas.
export function cumprirMissao(p) {
  const c = p.campanha;
  c.venceu = true;
  c.estrelas = estrelasDaMissao(c);
  p.estado = 'fim';
  p.eventos.push({ tipo: 'missao', x: L.LARGURA / 2, y: 300, estrelas: c.estrelas });
}
