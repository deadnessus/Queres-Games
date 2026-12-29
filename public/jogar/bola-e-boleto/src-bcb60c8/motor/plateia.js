// O público de cada jogo em casa, desde que o presidente assumiu o clube. Fica em t.plateia, um item por temporada com jogo em casa.
// t.plateia: [[ano, divisão, [jogo, ...]], ...] e jogo: [semana, comp, rival, público, quantos ficaram de fora, lugares no dia, preço do ingresso, renda dos ingressos (sem a parte do visitante), gols a favor, gols contra, clima].
// Do lugar em diante, nulo quer dizer que não se sabe: jogo de uma carreira salva antes de isto existir.
export function guardarPublico(t, ano, jogo) {
  let a = t.plateia.at(-1); if (a?.[0] !== ano) t.plateia.push(a = [ano, t.div, []]);
  a[2].push(jogo);
}
// Carreira antiga: o que o histórico deste ano ainda sabe.
export function publicoDeAntes(m, t) {
  t.plateia = []; for (const h of t.historico) if (h.casa) guardarPublico(t, m.temporada, [h.s, h.comp, h.rival, h.publico, null, null, null, null, h.gf, h.gs, null]);
}
// O que a tela mostra de um ano. ocupacao só conta os jogos em que se sabe quantos lugares havia.
export function resumoDoPublico([ano, div, lista]) {
  const jogos = lista.map(([s, comp, rival, publico, fora, lugares, preco, renda, gf, gs, clima]) => ({ s, comp, rival, publico, fora, lugares, preco, renda, gf, gs, clima, cheio: lugares ? publico / lugares : null, lotou: !!lugares && publico >= lugares }));
  const soma = (l, k) => l.reduce((x, j) => x + j[k], 0), sabe = jogos.filter((j) => j.lugares);
  return { ano, div, jogos, media: Math.round(soma(jogos, 'publico') / jogos.length), maior: jogos.reduce((a, b) => (b.publico > a.publico ? b : a)), ocupacao: sabe.length ? soma(sabe, 'publico') / soma(sabe, 'lugares') : null, lotados: sabe.filter((j) => j.lotou).length, renda: soma(sabe, 'renda') };
}
