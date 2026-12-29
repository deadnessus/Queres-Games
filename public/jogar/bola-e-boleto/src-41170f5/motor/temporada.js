// A virada de temporada: quem sobe, quem cai, contratos que acabam, gente que envelhece e quem apareceu de verdade no ano novo. Vale para todos os clubes de uma vez.
import { DIVS, LIGAS, ACIMA, ABAIXO, NIVEL, TETO, ECON, agora } from './regras.js';
import { entre, chance, escolher, embaralhar, inteiro, normal, limitar } from './aleatorio.js';
import { SETOR } from './tecnico.js';
import { zerarAno } from './corpo.js';
import { ficha, curta, doPresidente, evoluir, vaiParar, lesaoEncerra, garoto, sosia, futuro, contar, doArquivo, clubesDoAno, jaUsado, usar, ehReal, MINIMO } from './jogadores.js';
import { IDS, info, nome, com, flexao, equipe, criarClube, montarLigas, enxugar, disponiveis, reforcos, mediaDosTitulares, divDe } from './clubes.js';
import { classificar, vencedor, ligaDe, noMata } from './liga.js';
import { novaCopa } from './copa.js';
import { lancar } from './financas.js';
import { comHistoria, fecharAno, novoSalario } from './historico.js';
import { noticia, devolverEmprestados, fecharMercado, pedidaSalarial } from './mercado.js';
import { avaliarMeta, propostasDePatrocinio, avisar, INTERINO } from './gestao.js';
import { tecnico, montarBancos, continua, comando } from './treinadores.js';
import { obrasNasFerias } from './obras.js';
import { anoDaBase } from './base.js';
import { fecharCamisa, marcaDoAno } from './marca.js';

const CRESCE = { C: 1.35, B: 1.5, A: 1.6 }; // a torcida ao subir para cada divisão

function resultadoFinal(m) {
  const ordem = Object.fromEntries(LIGAS.map((k) => [k, classificar(m.ligas[k].tab)])), passou = (d) => m.mata[d].map(vencedor);
  const sobe = { B: [ordem.B[0], ordem.B[1], ...passou('B')], C: [ordem.C[0], ordem.C[1], ...passou('C')], D: passou('D') };
  const cai = Object.fromEntries(['A', 'B', 'C'].map((d) => [d, ordem[d].slice(-4)]));
  // a Série D não tem final: o título é da melhor campanha entre os quatro que subiram
  const daD = classificar(Object.fromEntries(sobe.D.map((i) => [i, m.ligas[ligaDe(m, i)].tab[i]])))[0];
  return { ordem, sobe, cai, campeoes: { A: ordem.A[0], B: ordem.B[0], C: ordem.C[0], D: daD } };
}

// Clube que sobe compra de clube que cai: troca reservas fracos pelos melhores de quem não quer descer. Os nomes continuam reais.
function trocarReforcos(m, sobe, cai) {
  for (const d of ['B', 'C', 'D']) sobe[d].forEach((x, i) => {
    const y = cai[ACIMA[d]][i], a = m.clubes[x], b = m.clubes[y]; if (!a || !b) return;
    const bons = [...b.el].sort((p, q) => q[3] - p[3]).slice(0, 7), vai = [], vem = [];
    for (const g of bons) { const fraco = a.el.filter((p) => !vem.includes(p) && SETOR[p[2]] === SETOR[g[2]]).sort((p, q) => q[3] - p[3])[g[2] === 'GOL' ? 0 : 1]; if (fraco && fraco[3] < g[3]) { vai.push(g); vem.push(fraco); } }
    a.el = [...a.el.filter((p) => !vem.includes(p)), ...vai]; b.el = [...b.el.filter((p) => !vai.includes(p)), ...vem];
  });
}

// Mais um ano para o elenco: quem para, para; os outros mudam de força conforme a idade e o quanto jogaram.
// ajuste: empurrão para o clube da máquina ficar no nível dele. Só vale para nome inventado: a força de gente de verdade ninguém mexe.
function maisUmAno(m, el, clube, adeus, { base, ajuste = 0 } = {}) {
  return el.filter((j) => { if (!vaiParar(m, j) && !lesaoEncerra(m, j)) return true; adeus.push([j.nome, Math.floor(j.idade), clube, j.forca]); return false; }).map((j) => zerarAno(evoluir(m, j, { base, ajuste: ehReal(j) ? 0 : ajuste, jogos: j.jogos })));
}
function envelhecerClube(m, id, c, adeus) {
  const falta = c.alvo - equipe(m, id).setores.geral, v = maisUmAno(m, c.el.map(ficha), id, adeus, { base: tecnico(c.prof)?.base, ajuste: limitar(falta * 0.45, -1.4, 1.4) });
  // contrato vencido: a maioria renova; quem não renova vira jogador sem clube
  c.el = v.filter((j) => { if (j.fim > m.temporada) return true; if (v.length > 22 && chance(m, 0.16)) { m.livres.push(curta(j)); return false; } j.fim = m.temporada + inteiro(m, 1, 3); return true; }).map(curta);
}

// ---------- jogador de verdade só na Série A (dados/elencos.js) ----------
const daSerieA = (m) => Object.keys(m.clubes).filter((i) => m.clubes[i].div === 'A'), real = (l) => ehReal({ id: l[0] });
// O lugar que um jogador de verdade ocupa num destes clubes: o do nome inventado mais parecido com ele, do mesmo setor e de força próxima.
function vaga(m, ids, j) {
  let v = null; for (const id of ids) for (const l of m.clubes[id].el) if (!real(l) && SETOR[l[2]] === SETOR[j.pos]) { const d = Math.abs(l[3] - j.forca); if (!v || d < v.d) v = { id, l, d }; }
  return v;
}
const ocupar = (m, id, sai, j) => { const c = m.clubes[id]; c.el = [...c.el.filter((x) => x !== sai), curta(j)]; };
// Quem chegou à Série A no ano novo. Destaque e promessa vão para o clube deles. O resto, e a turma de um clube que neste mundo está em outra divisão, ocupa a vaga de um nome inventado
// em qualquer clube da Série A. Quem não acha vaga fica na reserva (clubes.js) e ainda pode ser contratado nos três anos seguintes.
function chegadas(m) {
  const a = daSerieA(m), novos = [], resto = [], entra = (id, sai, j) => { usar(m, j.id); ocupar(m, id, sai, j); if (j.idade <= 20.5) novos.push([j.nome, Math.floor(j.idade), id, j.pot]); };
  for (const id of clubesDoAno(m.temporada)) for (const j of doArquivo(id, m.temporada).map(ficha)) {
    if (jaUsado(m, j.id)) continue;
    const v = a.includes(id) ? vaga(m, [id], j) : null; if (v || (a.includes(id) && (j.forca >= m.clubes[id].alvo - 4 || (j.idade <= 22 && j.pot >= 78)))) entra(id, v?.l, j); else resto.push(j);
  }
  for (const j of embaralhar(m, resto)) { const v = vaga(m, a, j); if (v && v.d <= 10) entra(v.id, v.l, j); }
  return novos.sort((x, y) => y[3] - x[3]).slice(0, 6).map((x) => x.slice(0, 3));
}
// Nas outras divisões, jogador de verdade está de passagem: quem desceu com o clube ou foi vendido para baixo sai aos poucos, e no lugar fica um nome inventado igual em posição, idade e força.
// Ele e os dispensados voltam para a Série A onde houver vaga. Dos que não acham, poucos ficam sem clube no país; os outros vão jogar fora.
function voltarParaA(m, soltos) {
  for (const c of Object.values(m.clubes)) if (c.div !== 'A') c.el = c.el.map((l) => { if (!real(l) || chance(m, 0.3)) return l; soltos.push(l); return sosia(m, l); });
  soltos.push(...m.livres.filter(real)); m.livres = m.livres.filter((l) => !real(l)); const a = daSerieA(m), sobra = [];
  for (const l of embaralhar(m, soltos)) { const v = vaga(m, a, ficha(l)); if (v && v.d <= 6) ocupar(m, v.id, v.l, ficha(l)); else sobra.push(l); }
  m.livres.push(...sobra.filter((l) => l[3] <= 62 && l[4] < 34).slice(0, 12));
}
// Fecha o elenco da máquina para a temporada nova: ninguém fica sem gente num setor, e o que sobra sai.
function fecharElenco(m, c, soltos) { // soltos: os de verdade que não couberam
  const v = c.el.map(ficha), n = contar(v), alvo = c.alvo, grande = c.div === 'A' || c.div === 'B', limite = grande ? 28 : 25;
  for (const s of Object.keys(MINIMO)) while (n[s] < MINIMO[s] - (s === 'GOL' ? 1 : 0)) { v.push(...reforcos(m, s, 1, alvo - 3, c.div)); n[s]++; }
  while (v.length < limite) v.push(garoto(m, ['DEF', 'MEI', 'ATA', 'DEF', 'MEI', 'ATA', 'GOL'][inteiro(m, 0, 6)], alvo - entre(m, 5, 12), futuro(m, c.div, 4, 17, 0.5)));
  const fica = enxugar(v, limite + 3), sai = v.filter((j) => !fica.includes(j) && ehReal(j) && j.idade < 33); soltos.push(...sai.map(curta)); c.el = fica.map(curta);
}

// ---------- cada clube no nível dele ----------
// Quem passou do ponto vende os melhores: na Série A, para o exterior (saem do jogo); nas outras, para a divisão de cima, em troca de gente mais modesta. Quem ficou para trás contrata.
function venderParaCima(m, c, l) {
  const x = m.clubes[escolher(m, Object.keys(m.clubes).filter((i) => m.clubes[i].div === ACIMA[c.div]))], troco = x?.el.filter((y) => SETOR[y[2]] === SETOR[l[2]] && y[3] < l[3] && y[3] <= TETO[c.div]).sort((a, b) => real(a) - real(b) || Math.abs(a[3] - c.alvo) - Math.abs(b[3] - c.alvo))[0];
  if (!troco) return; c.el = [...c.el.filter((y) => y !== l), troco]; x.el = [...x.el.filter((y) => y !== troco), l];
}
function venderParaFora(m, id, l, fora) {
  const c = m.clubes[id]; fora.push([l[1], Math.floor(l[4]), id, l[3]]); c.el = [...c.el.filter((y) => y !== l), curta(disponiveis(m, SETOR[l[2]], 1, c.alvo - 6, c.alvo, c.div)[0])];
}
function acertarClubes(m) {
  const fora = [];
  for (const d of ['D', 'C', 'B', 'A']) for (const id of Object.keys(m.clubes).filter((i) => m.clubes[i].div === d)) {
    const c = m.clubes[id];
    for (const l of c.el) if (d === 'A') { if (l[3] >= 78 && l[4] >= 19 && l[4] < 29 && chance(m, 0.22)) venderParaFora(m, id, l, fora); } else if (l[3] > TETO[d]) venderParaCima(m, c, l);
    for (let k = 0; k < 8; k++) {
      const q = equipe(m, id), falta = c.alvo - q.setores.geral; if (Math.abs(falta) < 1.3) break;
      const time = new Set(q.time.map((j) => j.id)), tit = c.el.filter((l) => time.has(l[0])).sort((a, b) => b[3] - a[3]);
      if (falta < 0) { const l = tit.filter((x) => x[4] < 30)[inteiro(m, 0, 2)] ?? tit[0]; if (d === 'A') venderParaFora(m, id, l, fora); else venderParaCima(m, c, l); }
      else { const l = tit[tit.length - 1 - inteiro(m, 0, 2)], s = SETOR[l[2]], reserva = c.el.filter((x) => !time.has(x[0]) && SETOR[x[2]] === s).sort((a, b) => real(a) - real(b) || a[3] - b[3])[0]; c.el = [...c.el.filter((x) => x !== reserva), curta(disponiveis(m, s, 1, c.alvo + 1, Math.min(TETO[d], c.alvo + 6), d)[0])]; }
    }
  }
  return fora.sort((a, b) => b[3] - a[3]);
}

// ---------- clube de presidente ----------
function envelhecerPresidente(m, t, ausente, adeus) {
  const saiu = [], cresceu = [], antes = new Map(t.elenco.map((j) => [j.id, j.forca])), parou = [];
  for (const j of t.elenco) fecharAno(m, t, j);
  t.elenco = maisUmAno(m, t.elenco, t.id, parou, { base: t.tecnico.base });
  for (const j of t.elenco) { if (j.forca - antes.get(j.id) >= 2) cresceu.push({ nome: j.nome, de: antes.get(j.id), para: j.forca }); Object.assign(j, { fase: 0, antes: 0, vitrine: false }); }
  adeus.push(...parou);
  t.elenco = t.elenco.filter((j) => {
    if (j.fim > m.temporada) return true;
    if (ausente) { j.fim = m.temporada + 2; j.salario = Math.max(j.salario, pedidaSalarial(j)); novoSalario(m, j); return true; }
    m.livres.push(curta(j)); saiu.push(j.nome); return false;
  });
  return { saiu, parou: parou.map((x) => x[0]), cresceu: cresceu.sort((a, b) => (b.para - b.de) - (a.para - a.de)).slice(0, 5) };
}
// A base. Na Série A sobem até 3 garotos de verdade: os que chegaram ao clube naquele ano ou, se o clube não estava na Série A de verdade, até 2 de um clube que neste mundo está em outra divisão.
// Depois sobem os que estão prontos na base do clube (base.js). Se ainda faltar gente num setor, o clube completa com garotos da região: ninguém começa a temporada sem time.
function subirDaBase(m, t) {
  const n = contar(t.elenco), base = [], nivel = Math.min(NIVEL[t.div] - 10, mediaDosTitulares(t.elenco) - 8), sobe = (g) => { t.elenco.push(comHistoria(m, doPresidente(g, { salario: Math.round(pedidaSalarial(g) * 0.7 / 50) * 50 }), 'base')); base.push(g.nome); n[SETOR[g.pos]]++; };
  const turmas = t.div === 'A' ? clubesDoAno(m.temporada) : [], meu = turmas.includes(t.id), jovens = (meu ? [t.id] : turmas.filter((i) => divDe(m, i) !== 'A')).flatMap((i) => doArquivo(i, m.temporada).map(ficha)).filter((x) => x.idade <= 21.5 && !jaUsado(m, x.id));
  for (const j of meu ? jovens.sort((a, b) => b.forca - a.forca || b.pot - a.pot).slice(0, 3) : embaralhar(m, jovens).slice(0, 2)) { usar(m, j.id); j.fim = m.temporada + 2; sobe(j); }
  const turma = anoDaBase(m, t); base.push(...turma.subiu); Object.assign(n, contar(t.elenco));
  const novo = (s) => sobe({ ...garoto(m, s, nivel + normal(m, 0, 2), futuro(m, t.div, 3, 12, 0.6)), fim: m.temporada });
  for (const s of Object.keys(MINIMO)) while (n[s] < MINIMO[s] - (s === 'GOL' ? 1 : 2)) novo(s);
  for (const s of ['DEF', 'MEI', 'ATA', 'MEI', 'DEF', 'ATA']) if (t.elenco.length < 20) novo(s);
  return { base, saem: turma.saem, novos: turma.novos };
}

// O tamanho do clube puxa o nível dele para cima ou para baixo da média da divisão. Na Série A a diferença é grande: os doze de sempre brigam na frente
// e o pequeno que sobe sofre para ficar. Nas outras, o grande que caiu costuma voltar logo.
const GRANDES = new Set(['fluminense', 'atletico-mg', 'gremio', 'sao-paulo', 'corinthians', 'vasco', 'botafogo', 'santos', 'cruzeiro', 'internacional', 'flamengo', 'palmeiras']);
function peso(id, d) {
  const tamanho = Math.max(info(id).forca, GRANDES.has(id) ? 78 : 0);
  return d === 'A' ? 2.6 + limitar((tamanho - 75) * 0.8, -3, 4) : limitar((tamanho - NIVEL[d]) * 0.25, -2, 3);
}

// O ano novo no banco de reservas: quem parou de trabalhar sai, e cada clube da Série A busca o seu técnico.
function novosTecnicos(m, times) {
  for (const t of times) if (!continua(t.tecnico.id, m.temporada)) { avisar(m, t.id, false, `O contrato de ${t.tecnico.nome} acabou. O auxiliar assume até você contratar alguém.`); t.tecnico = { ...INTERINO, desde: -9 }; }
  const v = montarBancos(m); if (!v.length) return;
  const quem = v.sort((a, b) => m.clubes[b].alvo - m.clubes[a].alvo).slice(0, 5).map((i) => `${comando(m, i).nome} (${nome(i)})`), resto = v.length - quem.length;
  noticia(m, `${v.length === 1 ? 'Um clube da Série A começa' : `${v.length} clubes da Série A começam`} ${m.temporada} de técnico novo: ${quem.join(', ')}${resto ? ` e mais ${resto}` : ''}.`, v);
}

const ESCADA = { fez: 0, C: 1, B: 2, A: 3, fica: 4, copa: 5, titulo: 6 };
export function virarTemporada(m) {
  const { ordem, sobe, cai, campeoes } = resultadoFinal(m), ano = m.temporada, times = Object.values(m.times), copa = m.copa.campeao;
  const mestre = comando(m, campeoes.A)?.nome ?? null; m.historia.push({ ano, campeoes, copa, sobe, cai, mestre }); const h = m.historia.at(-1);
  noticia(m, `${nome(campeoes.A)} é ${flexao('o campeão brasileiro', campeoes.A)} de ${ano}${mestre ? `, com ${mestre} no comando` : ''}. A Copa do Brasil fica com ${com('o', copa)}.`, [campeoes.A, copa]);
  for (const d of ['B', 'C', 'D']) noticia(m, `Sobem para a Série ${ACIMA[d]}: ${sobe[d].map(nome).join(', ')}.`, sobe[d]);

  // 1. contas e avaliação de cada presidente
  for (const t of times) {
    const d = t.div, k = ligaDe(m, t.id), pos = ordem[k].indexOf(t.id) + 1, subiu = d !== 'A' && sobe[d].includes(t.id), caiu = d !== 'D' && cai[d].includes(t.id), campeao = campeoes[d] === t.id, p = m.presidentes.find((x) => x.id === t.pres);
    const premios = [], ganha = (n, v) => { if (v) { lancar(t, n, v, 'entra'); premios.push([n, v]); } };
    if (campeao) ganha(d === 'A' ? 'Título brasileiro' : `Título da Série ${d}`, ECON[d].campeao);
    if (subiu) ganha('Prêmio pelo acesso', ECON[d].acesso);
    if (t.patrocinio?.acesso && (subiu || (d === 'A' && pos <= 4))) ganha(`Bônus: ${t.patrocinio.nome}`, t.patrocinio.acesso);
    const primeira = t.desde.temporada === ano, meta = avaliarMeta(t, pos, subiu, primeira), meus = (j) => j.gols - (j.antes ?? 0), arti = [...t.elenco].sort((a, b) => meus(b) - meus(a) || b.ass - a.ass)[0]; // só os gols feitos aqui
    t.rel.fimDeTemporada = { ano, div: d, liga: k, pos, subiu, caiu, mata: !!noMata(m, t.id), campeao, copa: copa === t.id, linha: { ...m.ligas[k].tab[t.id] }, meta, premios, artilheiro: arti ? { nome: arti.nome, gols: meus(arti) } : null, publico: Math.max(0, ...t.historico.map((x) => x.publico)), novaDiv: subiu ? ACIMA[d] : caiu ? ABAIXO[d] : d, campeoes, donoDaCopa: copa, camisa: fecharCamisa(t) };
    marcaDoAno(t, { subiu, caiu, campeao, copa: copa === t.id });
    // a escada guarda até onde o presidente já chegou
    const e = p.escada, marca = (x) => { e[x] ??= ano; }; marca('fez'); if (subiu) marca(ACIMA[d]); if (d === 'A' && !caiu) marca('fica'); if (copa === t.id) marca('copa'); if (d === 'A' && campeao) marca('titulo');
    p.carreira.push({ ano, clube: t.id, div: d, pos, evento: campeao ? 'campeao' : subiu ? 'subiu' : caiu ? 'caiu' : '', copa: copa === t.id });
  }

  // 2. gente: volta de empréstimo, troca entre quem sobe e quem cai, idade e contratos
  const adeus = []; fecharMercado(m); devolverEmprestados(m); trocarReforcos(m, sobe, cai);
  m.livres = maisUmAno(m, m.livres.map(ficha), null, []).map(curta); // antes dos clubes: quem perder o contrato hoje faz aniversário lá
  for (const [id, c] of Object.entries(m.clubes)) {
    const d = c.div, novo = d !== 'A' && sobe[d].includes(id) ? ACIMA[d] : d !== 'D' && cai[d].includes(id) ? ABAIXO[d] : d;
    const p = peso(id, novo);
    c.alvo += novo === d ? normal(m, 0, 0.9) + (NIVEL[d] - 0.6 + p - c.alvo) * 0.18 : (NIVEL[novo] + (novo < d ? -3.5 : 1.5) + p * 0.5 - c.alvo) * 0.6; // 'A' < 'B': subiu
    c.div = novo; envelhecerClube(m, id, c, adeus); c.tecAno = c.tec ?? 0;
  }
  for (const t of times) {
    const f = t.rel.fimDeTemporada; Object.assign(f, envelhecerPresidente(m, t, m.presidentes.find((x) => x.id === t.pres).faltas >= 3, adeus));
    if (f.subiu) { t.torcida = Math.round(t.torcida * CRESCE[f.novaDiv]); t.moral = limitar(t.moral + 12, 60, 100); if (t.tecnico.id !== 'interino') t.tecnico.salario = Math.round(t.tecnico.salario * 1.2 / 50) * 50; for (const x of Object.values(t.comissao)) if (x) x.salario = Math.round(x.salario * 1.2 / 50) * 50; }
    if (f.caiu) { t.torcida = Math.round(t.torcida * 0.84); t.moral = 45; }
    if (f.novaDiv !== t.div) { t.preco = Math.round(t.preco * ECON[f.novaDiv].ingresso / ECON[t.div].ingresso); t.div = f.novaDiv; }
  }

  // 3. o ano novo. Na Série D, os 4 últimos de cada grupo voltam a disputar só o estadual (presidente nunca sai), e entram outros clubes reais.
  const vaoEmbora = ['D1', 'D2'].flatMap((k) => ordem[k].filter((i) => m.clubes[i] && !sobe.D.includes(i)).slice(-4));
  const entram = embaralhar(m, IDS.filter((i) => !divDe(m, i) && !(info(i).desde > ano + 1)).sort((a, b) => info(b).forca - info(a).forca).slice(0, 30)).slice(0, vaoEmbora.length);
  m.temporada++; m.semana = 1; m.mata = null; delete m.longe; m.gols = { A: {}, B: {}, C: {}, D: {} };
  vaoEmbora.slice(0, entram.length).forEach((id, i) => { m.livres.push(...[...m.clubes[id].el].sort((a, b) => b[3] - a[3]).slice(0, 3)); delete m.clubes[id]; criarClube(m, entram[i], 'D'); });
  const base = new Map(times.map((t) => [t, subirDaBase(m, t)])), soltos = []; // a base do presidente escolhe primeiro
  h.novos = chegadas(m); for (const c of Object.values(m.clubes)) fecharElenco(m, c, soltos);
  voltarParaA(m, soltos);
  novosTecnicos(m, times); const fora = acertarClubes(m); h.fora = fora.slice(0, 6).map((x) => x.slice(0, 3));
  for (const [t, turma] of base) Object.assign(t.rel.fimDeTemporada, turma);
  h.adeus = adeus.length; h.parou = adeus.sort((a, b) => b[3] - a[3]).slice(0, 8).map((x) => x.slice(0, 3)); // os mais conhecidos vão para a tela do fim da temporada

  montarLigas(m); novaCopa(m);
  m.fase = Object.fromEntries(Object.keys(m.clubes).map((i) => [i, Math.round(normal(m, 0, 2) * 10) / 10]));
  for (const t of times) { obrasNasFerias(m, t); t.ofertas = propostasDePatrocinio(m, t); t.patrocinio = null; t.meta = null; t.treino = null; t.forma = ''; t.historico = []; t.vistos = Object.fromEntries(Object.entries(t.vistos).map(([k, v]) => [k, { n: 0, s: v.s }])); t.moral = limitar(t.moral + (60 - t.moral) * 0.5, 40, 85); t.gramado = Math.max(t.gramado, 72); }
}
export { ESCADA, agora };
