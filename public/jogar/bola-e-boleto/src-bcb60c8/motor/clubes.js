// Quem é cada clube e que time ele põe em campo. Clubes reais em dados/clubes.js; jogadores reais em dados/elencos.js.
// m.clubes: clubes da máquina { div, el: [listas curtas], alvo, tec (quantas vezes trocou de técnico), prof (o técnico, só na Série A: treinadores.js) }. m.times: clubes de presidente. Quem não está em nenhum dos dois
// é da reserva: disputa só o estadual e entra na Série D quando abre vaga.
import { CLUBES } from '../dados/clubes.js';
import { NIVEL, COMISSAO_DA_MAQUINA, FIRMEZA, VAGAS, ARQUIBANCADA_COMUM } from './regras.js';
import { embaralhar, entre, fixo, normal, chance, limitar } from './aleatorio.js';
import { SETOR, escalar, setores, disponivel } from './tecnico.js';
import { ficha, curta, evoluir, chanceDeParar, doArquivo, doId, idsEntre, anoDe, jaUsado, usar, ehReal, contar, garoto, profissional, futuro, MINIMO } from './jogadores.js';
import { novaLiga } from './liga.js';
import { tecnico, efeito } from './treinadores.js';

export const info = (id) => CLUBES[id];
export const nome = (id) => CLUBES[id]?.nome ?? '';
// Quase todo clube é "o"; estes são "a", como fala a imprensa. com('do', 'ponte-preta') = 'da Ponte Preta'.
const ELAS = new Set(['chapecoense', 'ponte-preta', 'ferroviaria', 'inter-de-limeira', 'portuguesa', 'portuguesa-rj', 'tuna-luso', 'aparecidense', 'juazeirense', 'abecat', 'caldense', 'desportiva']);
const NO_FEMININO = { o: 'a', O: 'A', do: 'da', no: 'na', ao: 'à', pelo: 'pela', campeão: 'campeã', 'campeão brasileiro': 'campeã brasileira', 'o campeão brasileiro': 'a campeã brasileira' };
export const flexao = (palavra, id) => (ELAS.has(id) ? NO_FEMININO[palavra] : palavra);
export const com = (palavra, id) => `${flexao(palavra, id)} ${nome(id)}`;
export const IDS = Object.keys(CLUBES);
export const inicial = (d) => IDS.filter((i) => CLUBES[i].div === d); // quem começa em cada divisão em 2012; 'R' é a reserva
export const divDe = (m, id) => (m.times[id] ?? m.clubes[id])?.div ?? null;
export const doMundo = (m) => [...Object.keys(m.times), ...Object.keys(m.clubes)];
// O tamanho do estádio. Clube da máquina não faz obra: vale o comum da divisão dele ou o que um presidente deixou pronto lá.
export const arquibancadaDe = (m, id) => m.times[id]?.estrutura.arquibancada ?? Math.max(ARQUIBANCADA_COMUM[divDe(m, id)], m.clubes[id].est?.estrutura.arquibancada ?? 0);
const media11 = (el) => { const v = el.map((l) => l[3] ?? l.forca).sort((a, b) => b - a).slice(0, 11); return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length); };
export const mediaDosTitulares = (elenco) => media11(elenco);

// ---------- as divisões ----------
// A Série D tem dois grupos. Os presidentes ficam juntos no grupo 1, com os clubes mais próximos deles, para se enfrentarem. Sem presidente na D, o corte é por região.
const MAPA = ['RS', 'SC', 'PR', 'SP', 'RJ', 'ES', 'MG', 'MS', 'GO', 'DF', 'MT', 'BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA', 'TO', 'PA', 'AP', 'AM', 'RR', 'AC', 'RO'], lugar = (id) => MAPA.indexOf(CLUBES[id].uf);
export function montarLigas(m) {
  const de = (d) => embaralhar(m, doMundo(m).filter((i) => divDe(m, i) === d)), d = de('D'), meus = d.filter((i) => m.times[i]), longe = (i) => (meus.length ? Math.min(...meus.map((x) => Math.abs(lugar(x) - lugar(i)))) : lugar(i));
  d.sort((a, b) => !!m.times[b] - !!m.times[a] || longe(a) - longe(b));
  m.ligas = { A: novaLiga(de('A')), B: novaLiga(de('B')), C: novaLiga(de('C')), D1: novaLiga(embaralhar(m, d.slice(0, VAGAS))), D2: novaLiga(embaralhar(m, d.slice(VAGAS))) };
}

// ---------- gente que aparece ----------
function anosDepois(m, j, desde, para = false) { for (let a = desde; a < m.temporada; a++) { if (para && chance(m, chanceDeParar(j))) return null; evoluir(m, j); } if (j.fim < m.temporada) j.fim = m.temporada; return j; }
// Jogador de verdade que chegou à Série A há pouco tempo e ainda não entrou neste mundo: não coube no elenco do clube dele.
function daReserva(m, n, { setor, de = 0, ate = 99, idade = 99 } = {}) {
  const v = idsEntre(m.temporada - 3, m.temporada).filter((id) => { if (jaUsado(m, id)) return false; const l = doId(id); return (!setor || SETOR[l[2]] === setor) && l[3] >= de && l[3] <= ate && l[4] + m.temporada - anoDe(id) <= Math.min(idade, l[2] === 'GOL' ? 41 : 37); });
  return embaralhar(m, v).slice(0, n).map((id) => { usar(m, id); return anosDepois(m, ficha(doId(id)), anoDe(id)); });
}
// Gente que chega ao mundo pelo mercado (disponiveis) ou às pressas (reforcos). Só clube da Série A acha jogador de verdade, enquanto houver na reserva; nas outras divisões, nome e números são inventados.
export function disponiveis(m, setor, n, de, ate, div) { const v = div === 'A' ? daReserva(m, n, { setor, de, ate }) : []; while (v.length < n) v.push(profissional(m, setor, entre(m, de, ate), div)); return v; }
export function reforcos(m, setor, n, nivel, div) {
  const v = div === 'A' ? daReserva(m, n, { setor, de: nivel - 3, ate: nivel + 4 }) : [];
  while (v.length < n) v.push(garoto(m, setor, nivel - 1 + normal(m, 0, 1.5), futuro(m, div, 4, 16, 0.5)));
  return v;
}
export function completar(m, elenco, nivel, div, minimo = MINIMO) {
  const tem = contar(elenco);
  for (const s of Object.keys(minimo)) if (tem[s] < minimo[s]) elenco.push(...reforcos(m, s, minimo[s] - tem[s], nivel, div));
  return elenco;
}

// ---------- o elenco com que um clube entra no jogo ----------
// Na Série A, primeiro os reais (em 2012, os daquele ano; depois, quem apareceu ali nos últimos anos). Nas outras divisões, todo mundo é inventado, com a força que falta para o clube ficar no nível dele.
const TITULARES = { GOL: 1, DEF: 4, MEI: 3, ATA: 3 }, TAMANHO = { A: { GOL: 3, DEF: 9, MEI: 9, ATA: 7 }, B: { GOL: 3, DEF: 9, MEI: 9, ATA: 7 }, C: MINIMO, D: MINIMO };
function reaisDe(m, id, quantos) {
  const v = [], n = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  for (let ano = m.temporada; ano > m.temporada - 3; ano--) for (const l of doArquivo(id, ano).sort((a, b) => b[3] - a[3])) {
    const s = SETOR[l[2]]; if (jaUsado(m, l[0]) || n[s] >= quantos[s]) continue;
    usar(m, l[0]); const j = anosDepois(m, ficha(l), ano, true); if (j) { v.push(j); n[s]++; }
  }
  return v;
}
export function montarElenco(m, id, div) {
  const alvo = Math.min(CLUBES[id].forca, NIVEL[div] + 6); // clube grande que volta pela Série D entra como time de Série D
  const quantos = TAMANHO[div], v = div === 'A' ? reaisDe(m, id, quantos) : [];
  for (const s of Object.keys(quantos)) {
    for (let k = v.filter((j) => SETOR[j.pos] === s && j.forca >= alvo - 4).length; k < TITULARES[s]; k++) v.push(profissional(m, s, alvo + normal(m, 0, 1.6), div));
    while (contar(v)[s] < quantos[s]) v.push(profissional(m, s, alvo - entre(m, 4, 11), div));
  }
  for (let k = 0; k < 6; k++) { // ajuste fino: a média dos 11 melhores bate com a força do clube
    const falta = alvo - media11(v), onze = [...v].sort((a, b) => b.forca - a.forca).slice(0, 11).filter((j) => !ehReal(j)); if (Math.abs(falta) < 0.2 || !onze.length) break;
    const passo = limitar((falta * 11) / onze.length, -3, 3); for (const j of onze) { const f = Math.round(limitar(j.forca + passo, 32, 84)); j.pot = Math.max(j.pot + f - j.forca, f); j.forca = f; }
  }
  return enxugar(v, div === 'A' || div === 'B' ? 30 : 27);
}
// Elenco grande demais: saem os mais fracos, sem deixar setor vazio.
export function enxugar(elenco, maximo) {
  const v = [...elenco].sort((a, b) => b.forca - a.forca), n = contar(v);
  for (let i = v.length - 1; i >= 0 && v.length > maximo; i--) { const s = SETOR[v[i].pos]; if (n[s] > MINIMO[s]) { n[s]--; v.splice(i, 1); } }
  return v;
}

// ---------- clube da máquina ----------
export function criarClube(m, id, div) {
  m.clubes[id] = { div, el: [], alvo: 0 }; m.clubes[id].el = montarElenco(m, id, div).map(curta); m.clubes[id].alvo = Math.round(equipe(m, id).setores.geral * 10) / 10; return m.clubes[id];
}
const ESTILOS = ['equilibrado', 'ofensivo', 'equilibrado', 'retranqueiro'];
export const tecnicoDaMaquina = (id, n = 0) => { const k = id + (n ? '-' + n : ''); return { id: 't-' + k, olho: 8, tatica: 6, motivacao: 6, base: 5, estilo: ESTILOS[Math.floor(fixo('estilo|' + k) * 4)] }; };
const treinador = (m, id) => tecnico(m.clubes[id].prof) ?? tecnicoDaMaquina(id, m.clubes[id].tec);
const cache = new WeakMap(); // a chave é a própria lista do elenco: quem mexe no elenco troca a lista inteira, nunca edita no lugar
export function equipe(m, id) { // o time ideal, com todo mundo inteiro: serve ao mercado e à força do clube
  const c = m.clubes[id]; let q = cache.get(c.el);
  if (!q) { const tec = treinador(m, id), esc = escalar(tec, c.el.map((l) => ficha(l.slice(0, 7)))); q = { setores: setores(esc), estilo: tec.estilo, time: esc.time.map((x) => x.j), banco: esc.banco }; cache.set(c.el, q); }
  return q;
}
export function ladoDaMaquina(m, id) { // o time de hoje: sem lesionado, sem suspenso e com o cansaço de cada um
  const c = m.clubes[id], tec = treinador(m, id), elenco = c.el.map(ficha), esc = escalar(tec, elenco);
  return { id, setores: setores(esc), estilo: tec.estilo, time: esc.time.map((x) => x.j), banco: esc.banco, elenco, ef: COMISSAO_DA_MAQUINA[c.div], bonus: (m.fase[id] ?? 0) + FIRMEZA[c.div] + (c.prof ? efeito(tec) : 0) + normal(m, 0, 1.6) };
}
// Titulares que não podem jogar hoje. É público: sai no jornal.
export function desfalques(m, id) {
  const t = m.times[id], el = t ? t.elenco : m.clubes[id].el.map(ficha), ideal = t ? new Set(escalar(t.tecnico, el.map((j) => ({ ...j, energia: 100, lesao: 0, suspenso: 0, fase: 0 }))).time.map((x) => x.j.id)) : new Set(equipe(m, id).time.map((j) => j.id));
  return el.filter((j) => ideal.has(j.id) && !disponivel(j)).sort((a, b) => b.forca - a.forca).map((j) => ({ nome: j.nome, pos: j.pos, lesao: j.lesao, tipo: j.tipo }));
}

// Quem um presidente emprestou a um clube da máquina joga lá de verdade, mas ninguém pode vender nem mandar embora.
export const emprestados = (m) => new Set(Object.values(m.times).flatMap((t) => (t.cedidos ?? []).map((c) => c.id)));
// Um clube da máquina recebe um jogador. Com o elenco cheio, o mais fraco fica sem clube (menos goleiro, emprestado e quem está em leilão).
export function receber(m, c, linha) {
  let el = [...c.el, linha];
  if (el.length > 32) { const preso = new Set([...emprestados(m), ...m.mercado.lotes.map((l) => l.jog)]), v = el.filter((x) => x[2] !== 'GOL' && x !== linha && !preso.has(x[0])), sai = v.reduce((a, b) => (b[3] < a[3] ? b : a)); el = el.filter((x) => x !== sai); m.livres.push(sai); }
  c.el = el;
}
