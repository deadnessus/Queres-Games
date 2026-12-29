// Sorteio com semente. O estado do sorteio mora no save (campo rng): recarregar a página não muda o que vem.
export function sorteio(e) {
  e.rng = (e.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(e.rng ^ (e.rng >>> 15), 1 | e.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const inteiro = (e, a, b) => a + Math.floor(sorteio(e) * (b - a + 1));
export const entre = (e, a, b) => a + sorteio(e) * (b - a);
export const chance = (e, p) => sorteio(e) < p;
export const escolher = (e, lista) => lista[Math.floor(sorteio(e) * lista.length)];
export const normal = (e, media, desvio) => media + desvio * Math.sqrt(-2 * Math.log(1 - sorteio(e))) * Math.cos(2 * Math.PI * sorteio(e));
export function poisson(e, media) { const L = Math.exp(-media); let k = 0, p = 1; do { k++; p *= sorteio(e); } while (p > L); return k - 1; }
export function embaralhar(e, lista) { const v = [...lista]; for (let i = v.length - 1; i > 0; i--) { const j = inteiro(e, 0, i); [v[i], v[j]] = [v[j], v[i]]; } return v; }
export function pesado(e, lista, peso) {
  const ps = lista.map(peso), soma = ps.reduce((a, b) => a + b, 0);
  let r = sorteio(e) * soma;
  for (let i = 0; i < lista.length; i++) { r -= ps[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}
// Número fixo entre 0 e 1 para um texto. Serve para o que não pode mudar se alguém tentar de novo:
// a "opinião" do técnico sobre um jogador, o preço que um clube pede, a semente de cada presidente.
export function fixo(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
export const opiniao = (texto) => fixo(texto) * 2 - 1;
export const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
