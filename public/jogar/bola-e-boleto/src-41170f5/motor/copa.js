// Copa do Brasil: 7 fases de jogo único, com os 100 clubes. A 1ª é da Série D, da C e de 12 da B; na 2ª chegam os 20 da A e os 8 mais fortes da B.
// O clube da divisão mais baixa joga em casa.
import { embaralhar, chance } from './aleatorio.js';
import { DIVS } from './regras.js';
import { divDe, mediaDosTitulares } from './clubes.js';

const nivel = (m, id) => DIVS.indexOf(divDe(m, id));
function emparelhar(m, pares) {
  return pares.map(([a, b]) => { const x = nivel(m, a), y = nivel(m, b), aCasa = x === y ? chance(m, 0.5) : x > y; return { casa: aCasa ? a : b, fora: aCasa ? b : a, gc: null, gf: null, pen: null, v: null }; });
}
const emPares = (v) => Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[2 * i + 1]]);
// Quem chega antes encara quem sobrou: primeiro grandes contra pequenos, depois os pequenos que restaram entre si.
const misturar = (grandes, pequenos) => [...grandes.map((x, i) => [x, pequenos[i]]), ...emPares(pequenos.slice(grandes.length))];
const forca = (m, id) => m.clubes[id]?.alvo ?? mediaDosTitulares(m.times[id].elenco);
export function novaCopa(m) {
  const l = m.ligas, fortesDaB = [...l.B.ordem].sort((a, b) => forca(m, b) - forca(m, a)).slice(0, 8), b = l.B.ordem.filter((i) => !fortesDaB.includes(i));
  m.copa = { fase: 0, jogos: emparelhar(m, misturar(embaralhar(m, [...b, ...l.C.ordem]), embaralhar(m, [...l.D1.ordem, ...l.D2.ordem]))), entram: [...l.A.ordem, ...fortesDaB], campeao: null };
}
export function avancarCopa(m) {
  const passou = embaralhar(m, m.copa.jogos.map((j) => j.v)); m.copa.anterior = { fase: m.copa.fase, jogos: m.copa.jogos };
  if (passou.length === 1) { m.copa.campeao = passou[0]; m.copa.jogos = []; return; }
  m.copa.fase++; m.copa.jogos = emparelhar(m, m.copa.fase === 1 ? misturar(embaralhar(m, m.copa.entram), passou) : emPares(passou));
}
export const jogoNaCopa = (m, id) => m.copa?.jogos.find((j) => !j.v && (j.casa === id || j.fora === id)) ?? null;
