// Tabela em turno único, classificação da CBF (pontos, vitórias, saldo, gols marcados) e mata-mata do acesso.
import { LIGAS } from './regras.js';
// Em que tabela o clube está: A, B, C, D1 ou D2 (os dois grupos da Série D). Vale para o mundo e para o que a tela recebe.
export const ligaDe = (m, id) => LIGAS.find((k) => m.ligas[k]?.tab[id]) ?? null;
export const nomeDaLiga = (k) => (k.length > 1 ? `Série D, grupo ${k[1]}` : `Série ${k}`);
export function montarRodadas(ids) {
  const v = [...ids], n = v.length, rodadas = [];
  if (n % 2) throw new Error('número ímpar de clubes');
  for (let r = 0; r < n - 1; r++) {
    const jogos = [];
    for (let i = 0; i < n / 2; i++) {
      const a = v[i], b = v[n - 1 - i], casa = i === 0 ? r % 2 === 0 : i % 2 === 1;
      jogos.push(casa ? [a, b] : [b, a]);
    }
    rodadas.push(jogos);
    v.splice(1, 0, v.pop());
  }
  return rodadas;
}
const cache = new Map();
export function rodadas(liga) { const k = liga.ordem.join(); if (!cache.has(k)) { if (cache.size > 40) cache.clear(); cache.set(k, montarRodadas(liga.ordem)); } return cache.get(k); }
export const linhaVazia = () => ({ p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, forma: '' });
export const novaLiga = (ordem) => ({ ordem, tab: Object.fromEntries(ordem.map((i) => [i, linhaVazia()])), rodada: 0, ultima: [] });
export function anotar(tab, casa, fora, gc, gf) {
  const um = (t, f, c) => {
    t.j++; t.gp += f; t.gc += c;
    const r = f > c ? 'V' : f < c ? 'D' : 'E';
    if (r === 'V') { t.v++; t.p += 3; } else if (r === 'E') { t.e++; t.p++; } else t.d++;
    t.forma = (t.forma + r).slice(-5);
  };
  um(tab[casa], gc, gf); um(tab[fora], gf, gc);
}
export function classificar(tab) {
  return Object.keys(tab).sort((x, y) => {
    const a = tab[x], b = tab[y];
    return b.p - a.p || b.v - a.v || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || (x < y ? -1 : 1);
  });
}
// O mata-mata do acesso, ida e volta. O melhor colocado decide em casa e passa se empatar na soma.
// B e C: os dois primeiros já subiram; 3º x 6º e 4º x 5º. D: os quatro primeiros de um grupo contra os do outro, e quem ganha sobe.
const duelo = (melhor, pior) => ({ melhor, pior, jogos: [] });
export function montarMata(ordem) {
  const { B, C, D1, D2 } = ordem, um = (v) => [duelo(v[2], v[5]), duelo(v[3], v[4])];
  return { B: um(B), C: um(C), D: [duelo(D1[0], D2[3]), duelo(D1[1], D2[2]), duelo(D2[0], D1[3]), duelo(D2[1], D1[2])] };
}
export const noMata = (m, id) => Object.values(m.mata ?? {}).flat().find((x) => x.melhor === id || x.pior === id) ?? null;
export function vencedor(c) {
  if (c.jogos.length < 2) return null;
  const melhor = c.jogos[0].gf + c.jogos[1].gc, pior = c.jogos[0].gc + c.jogos[1].gf; // ida: pior em casa; volta: melhor em casa
  return melhor >= pior ? c.melhor : c.pior;
}
