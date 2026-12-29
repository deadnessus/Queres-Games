// O técnico escala sozinho. Ele não vê a força certa: vê a força com um erro, maior quando o "olho" é ruim.
import { opiniao, limitar } from './aleatorio.js';
export const SETOR = { GOL: 'GOL', ZAG: 'DEF', LD: 'DEF', LE: 'DEF', VOL: 'MEI', MC: 'MEI', MEI: 'MEI', PD: 'ATA', PE: 'ATA', SA: 'ATA', CA: 'ATA' };
export const FORMACAO = { ofensivo: { nome: '4-3-3', DEF: 4, MEI: 3, ATA: 3 }, equilibrado: { nome: '4-4-2', DEF: 4, MEI: 4, ATA: 2 }, retranqueiro: { nome: '5-4-1', DEF: 5, MEI: 4, ATA: 1 } };
const IMPROVISO = 7; // quanto cai quem joga fora do setor

export const forcaHoje = (j) => j.forca * (0.86 + 0.14 * (j.energia ?? 100) / 100) + (j.fase ?? 0);
export const disponivel = (j) => !j.lesao && !j.suspenso;
export const percebida = (tec, j) => forcaHoje(j) + opiniao(tec.id + '|' + j.nome) * (1 + (10 - tec.olho) * 0.95) + (j.idade <= 21.5 ? (tec.base - 5) * 0.7 : 0);

export function escalar(tec, elenco) {
  const f = FORMACAO[tec.estilo], livres = elenco.filter(disponivel);
  const vis = new Map(livres.map((j) => [j, percebida(tec, j)]));
  const time = [], usado = new Set();
  const pegar = (setor, n) => {
    const doSetor = livres.filter((j) => !usado.has(j) && SETOR[j.pos] === setor).sort((a, b) => vis.get(b) - vis.get(a)).slice(0, n);
    for (const j of doSetor) { usado.add(j); time.push({ j, setor, forca: forcaHoje(j) }); }
    return n - doSetor.length;
  };
  const faltam = [['GOL', pegar('GOL', 1)], ['DEF', pegar('DEF', f.DEF)], ['MEI', pegar('MEI', f.MEI)], ['ATA', pegar('ATA', f.ATA)]];
  for (const [setor, n] of faltam) for (let i = 0; i < n; i++) {
    const j = livres.filter((x) => !usado.has(x) && (setor === 'GOL' || SETOR[x.pos] !== 'GOL')).sort((a, b) => vis.get(b) - vis.get(a))[0];
    if (!j) break;
    usado.add(j); time.push({ j, setor, forca: Math.max(25, forcaHoje(j) - (setor === 'GOL' ? 25 : IMPROVISO)), improvisado: true });
  }
  const banco = livres.filter((j) => !usado.has(j)).sort((a, b) => vis.get(b) - vis.get(a)).slice(0, 9);
  return { formacao: f.nome, estilo: tec.estilo, time, banco };
}

const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 35);
export function setores(esc) {
  const de = (s) => esc.time.filter((x) => x.setor === s).map((x) => x.forca);
  const gol = media(de('GOL')), def = media(de('DEF')), mei = media(de('MEI')), ata = media(de('ATA'));
  return { ataque: 0.6 * ata + 0.4 * mei, defesa: 0.28 * gol + 0.5 * def + 0.22 * mei, gol, def, mei, ata, geral: media(esc.time.map((x) => x.forca)) };
}

// Quem o técnico deixou no banco mesmo sendo mais forte que um titular do mesmo setor. É a dica para o presidente.
export function injustica(esc) {
  let pior = null;
  for (const b of esc.banco) for (const t of esc.time) {
    if (SETOR[b.pos] !== t.setor || t.improvisado) continue;
    const d = forcaHoje(b) - t.forca;
    if (d >= 4 && (!pior || d > pior.d)) pior = { banco: b, titular: t.j, d };
  }
  return pior;
}
// O setor em que ele mais quer reforço: o mais fraco em relação aos outros. Goleiro só entra na conta quando faz muita falta.
export function setorFraco(esc) {
  const s = setores(esc), v = [['GOL', s.gol + 3], ['DEF', s.def], ['MEI', s.mei], ['ATA', s.ata]];
  return v.sort((a, b) => a[1] - b[1])[0][0];
}
export const moralAlvo = (tec) => limitar(44 + tec.motivacao * 3, 40, 80);
