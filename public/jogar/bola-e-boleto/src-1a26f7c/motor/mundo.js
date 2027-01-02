// O mundo do jogo: um só, para um presidente contra os clubes da máquina ou para a liga online.
// A tela e o servidor usam quatro portas: novoMundo, visao (o que um presidente pode ver), agir (uma decisão) e virarSemana.
import { VERSAO, ANO0, SEMANAS, RODADAS, DIVS, LIGAS, ECON, NIVEL, COPA_FASES, COPA_PREMIO, COPA_TITULO, RENDA_DO_VISITANTE, CAIXA_INICIAL, TORCIDA_INICIAL, TORCIDA_ESPERADA, IDA, MARCA, FALTAS_PARA_NAO_ESPERAR, ENTRADA_POSICAO, COMISSAO_DA_MAQUINA, DESPEDIDA, agora, rodadaDa, faseDaCopa } from './regras.js';
import { sorteio, entre, chance, escolher, normal, limitar, fixo } from './aleatorio.js';
import { escalar, setores, injustica, setorFraco, moralAlvo } from './tecnico.js';
import { partidaCompleta, penaltis, resumir, sortearClima, CLIMAS } from './partida.js';
import { lesaoDe, LESOES, depoisDaPartida, semanaDoCorpo, mudarFase } from './corpo.js';
import { PRIMEIRO_GAROTO, ficha, curta, doPresidente, valorDe, pedidaSalarialPadrao, origemDe, avisouQuePara, vaiParar, chanceDeParar } from './jogadores.js';
import { info, nome, com, flexao, inicial, divDe, arquibancadaDe, criarClube, equipe, ladoDaMaquina, desfalques, montarElenco, montarLigas, completar, mediaDosTitulares, receber } from './clubes.js';
import { rodadas, anotar, classificar, ligaDe, nomeDaLiga, montarMata } from './liga.js';
import { novaCopa, avancarCopa, jogoNaCopa } from './copa.js';
import { lancar, folha, custoDaComissao, publicoEsperado, atracaoDoJogo, econ, embalo, mexerTorcida, indicadores, rotina } from './financas.js';
import { semEstrutura, tem, assentos, lugares, lugaresDaMaquina, consumo, cotaDeTV, custoDoEstadio, custoDoCT, espacoParaCrescer } from './estrutura.js';
import { preverCaixa } from './previsao.js';
import { comHistoria, voltouDoEmprestimo } from './historico.js';
import { guardarPublico } from './plateia.js';
import * as Mesa from './mesa.js';
import * as Mercado from './mercado.js';
import * as Gestao from './gestao.js';
import * as Comissao from './comissao.js';
import * as Olheiro from './olheiro.js';
import * as Obras from './obras.js';
import * as Base from './base.js';
import * as Marca from './marca.js';
import { virarTemporada } from './temporada.js';
import { montarBancos, trocarTecnico, ficarCom, comando } from './treinadores.js';
import { porId } from '../dados/assuntos.js';
import { OBRAS } from '../dados/estrutura.js';

export { VERSAO, agora, info, nome };
export const presidente = (m, pid) => m.presidentes.find((p) => p.id === pid);
export const timeDe = (m, pid) => m.times[presidente(m, pid)?.clube] ?? null;

// ---------- começo ----------
export function novoMundo({ semente, modo = 'solo', presidentes }) {
  const m = { versao: VERSAO, modo, semente, rng: semente | 0, temporada: ANO0, semana: 1, seq: PRIMEIRO_GAROTO, presidentes: [], times: {}, clubes: {}, ligas: {}, copa: null, mata: null, fase: {}, livres: [], usados: [], mercado: Mercado.novoMercado(), noticias: [], gols: { A: {}, B: {}, C: {}, D: {} }, historia: [] };
  const gente = presidentes.map((p) => p.clube);
  if (!gente.length || new Set(gente).size !== gente.length || gente.some((c) => info(c)?.div !== 'D')) throw new Error('escolha de clubes inválida');
  for (const c of gente) m.times[c] = { div: 'D', elenco: [] }; // reserva o lugar antes de sortear os outros
  for (const d of DIVS) for (const c of inicial(d)) if (!m.times[c]) criarClube(m, c, d);
  montarLigas(m);
  for (const c of Object.keys(m.clubes)) m.fase[c] = Math.round(normal(m, 0, 2) * 10) / 10; // cada mundo tem uma surpresa diferente
  for (const p of presidentes) { m.presidentes.push({ id: p.id, nome: p.nome ?? null, clube: null, faltas: 0, escada: {}, carreira: [], saida: null }); assumirClube(m, p.id, p.clube, montarElenco(m, p.clube, 'D')); }
  montarBancos(m); Mercado.renovarLivres(m); novaCopa(m); m.noticias = []; Mercado.abrirLotes(m);
  for (const t of Object.values(m.times)) Mesa.prepararMesa(m, t);
  return m;
}
// elenco mais forte vem com mais torcida, folha maior e caixa menor; elenco fraco vem com dinheiro para investir
const caixaInicial = (geral) => Math.round(limitar(CAIXA_INICIAL - (geral - 46.5) * 17000, 220000, 440000) / 10000) * 10000;
const torcidaInicial = (geral) => Math.round(TORCIDA_INICIAL * limitar(1 + (geral - 46.5) * 0.035, 0.9, 1.4) / 100) * 100;
export function previaDoClube(id) { const { forca } = info(id); return { forca, caixa: caixaInicial(forca), torcida: torcidaInicial(forca) }; }
function assumirClube(m, pid, id, elenco) {
  const geral = mediaDosTitulares(elenco), p = presidente(m, pid), tinha = m.clubes[id]?.est; // o que outro presidente construiu aqui continua de pé
  const t = m.times[id] = { id, div: 'D', pres: pid, rng: Math.floor(fixo(`${m.semente}|${pid}|${id}|${agora(m)}`) * 2 ** 31), desde: { temporada: m.temporada, semana: m.semana },
    caixa: caixaInicial(geral), torcida: torcidaInicial(geral), moral: 60, gramado: 72, preco: ECON.D.ingresso, conselho: 60,
    tecnico: { ...Gestao.INTERINO, desde: agora(m) }, comissao: Comissao.semComissao(), olheiro: Olheiro.novoRelatorio(), treino: null, seguro: 0, imprevisto: null, patrocinio: null, ofertas: [], meta: null, emprestimos: [], semanais: [], mods: {}, vistos: {}, agendados: [], agenda: { usadas: 0, feitas: [] }, assuntos: [], extrato: [], avisos: [], historico: [], plateia: [], cedidos: [], saidas: [], memoria: {}, forma: m.ligas[ligaDe(m, id)]?.tab[id].forma ?? '', pronto: false, rel: null, visto: 0,
    estrutura: { ...semEstrutura(), ...tinha?.estrutura }, obras: [], base: null, marca: tinha?.marca ?? MARCA.D, comunicacao: 0, campanhas: {}, camisa: null,
    elenco: elenco.map((j) => { const dono = Object.values(m.times).find((x) => x.cedidos?.some((c) => c.id === j.id)); // quem estava aqui emprestado por outro presidente continua sendo dele
      if (!dono) return comHistoria(m, doPresidente(j, { salario: pedidaSalarialPadrao(j) }), 'antes'); const c = dono.cedidos.find((x) => x.id === j.id); dono.cedidos = dono.cedidos.filter((x) => x !== c); return comHistoria(m, doPresidente(j, { salario: c.salario, emp: dono.id }), 'aluguel', { de: dono.id }); }) };
  Base.novaBase(m, t); t.ofertas = Gestao.propostasDePatrocinio(m, t); delete m.clubes[id]; delete m.fase[id];
  Object.assign(p, { clube: id, faltas: 0, saida: null }); return t;
}
// Clubes da Série D sem presidente, da metade de baixo de cada grupo: para quem chega depois ou perdeu o cargo.
export function clubesVagos(m, pid) {
  const saiu = presidente(m, pid)?.saida?.clube;
  return m.semana === SEMANAS ? [] : ['D1', 'D2'].flatMap((k) => classificar(m.ligas[k].tab).filter((id, i) => m.clubes[id] && id !== saiu && (m.semana === 1 || i + 1 >= ENTRADA_POSICAO)));
}
export function entrarNoMundo(m, pid, apelido, clube) {
  if (!clubesVagos(m, pid).includes(clube)) return 'Este clube não está disponível.';
  if (!presidente(m, pid)) m.presidentes.push({ id: pid, nome: apelido ?? null, clube: null, faltas: 0, escada: {}, carreira: [], saida: null });
  if (presidente(m, pid).clube) return 'Você já tem um clube.';
  const el = completar(m, m.clubes[clube].el.map(ficha), 44, 'D'); Mercado.sairDoMercado(m, clube);
  const t = assumirClube(m, pid, clube, el); Mesa.prepararMesa(m, t); Mercado.noticia(m, `${nome(clube)} tem novo presidente.`, [clube]); return null;
}
export function perderClube(m, t, tipo) { // falência, demissão ou saída: o clube volta para a máquina
  const p = presidente(m, t.pres); Mercado.sairDoMercado(m, t.id);
  for (const j of t.elenco.filter((x) => x.emp)) { const dono = m.times[j.emp], c = m.clubes[j.emp]; if (dono) dono.elenco.push(voltouDoEmprestimo(m, dono, { ...j, emp: undefined, antes: j.gols }, t.id)); else if (c) receber(m, c, curta(j)); }
  const el = completar(m, [...t.elenco.filter((x) => !x.emp), ...t.cedidos.map((c) => Mercado.trazerDeVolta(m, c)).filter(Boolean)].map((j) => ficha(curta(j))), NIVEL[t.div] - 4, t.div).sort((a, b) => b.forca - a.forca);
  for (let i = el.length - 1; el.length > 30; i--) if (el[i].pos !== 'GOL') el.splice(i, 1);
  m.clubes[t.id] = { div: t.div, el: el.map(curta), alvo: 0, est: { estrutura: t.estrutura, marca: t.marca } }; m.clubes[t.id].alvo = Math.round(equipe(m, t.id).setores.geral * 10) / 10; m.fase[t.id] = 0; ficarCom(m, t.id, t.tecnico.id);
  delete m.times[t.id];
  p.clube = null; p.saida = { tipo, clube: t.id, div: t.div, ano: m.temporada, semana: m.semana, caixa: t.caixa, conselho: t.conselho, torcida: t.torcida, rel: t.rel };
  if (tipo !== 'saida') p.carreira.push({ ano: m.temporada, clube: t.id, div: t.div, pos: null, evento: tipo });
  Mercado.noticia(m, tipo === 'falencia' ? `${nome(t.id)} quebra e o presidente deixa o cargo.` : tipo === 'demissao' ? `O conselho ${com('do', t.id)} derruba o presidente.` : `O presidente ${com('do', t.id)} deixa o cargo.`, [t.id]);
}

// Sai de vez da liga online: o clube volta para a máquina e o nome some do mundo.
export function sairDoMundo(m, pid) { const t = timeDe(m, pid); if (t) perderClube(m, t, 'saida'); m.presidentes = m.presidentes.filter((p) => p.id !== pid); }

// ---------- decisões ----------
const inteiroDe = (v) => { v = Math.round(+v); return Number.isFinite(v) ? v : NaN; };
const nao = (ok, msg = 'Não deu para fazer isso agora.') => (ok ? null : msg);
const ACOES = {
  decidir: (m, t, a) => nao(Mesa.decidir(m, t, inteiroDe(a.i), inteiroDe(a.o)), 'Agenda cheia ou assunto já resolvido.'),
  iniciativa: (m, t, a) => nao(Mesa.tomarIniciativa(m, t, a.id), 'Agenda cheia ou iniciativa já usada.'),
  preco: (m, t, a) => nao(Number.isFinite(+a.v) && Mesa.mudarPreco(t, +a.v), 'Agenda cheia ou preço no limite.'),
  oferta: (m, t, a) => Mercado.ofertar(m, t, inteiroDe(a.id), inteiroDe(a.v)),
  anunciar: (m, t, a) => Mercado.anunciar(m, t, inteiroDe(a.jog), +a.fator || 1),
  retirar: (m, t, a) => Mercado.retirarAnuncio(m, t, inteiroDe(a.id)),
  propor: (m, t, a) => (inteiroDe(a.v) > 0 ? Mercado.propor(m, t, inteiroDe(a.jog), a.tipo, inteiroDe(a.v)) : 'Valor inválido.'),
  responder: (m, t, a) => Mercado.responder(m, t, inteiroDe(a.id), a.r, inteiroDe(a.v)),
  vitrine: (m, t, a) => Mercado.vitrine(m, t, inteiroDe(a.jog)),
  renovar: (m, t, a) => Mercado.renovar(m, t, inteiroDe(a.jog)),
  dispensar: (m, t, a) => Mercado.dispensar(m, t, inteiroDe(a.jog)),
  assinar: (m, t, a) => Mercado.assinar(m, t, inteiroDe(a.jog)),
  tecnico: (m, t, a) => Gestao.contratarTecnico(m, t, a.id),
  comissao: (m, t, a) => Comissao.contratar(m, t, a.id),
  dispensarComissao: (m, t, a) => Comissao.dispensar(m, t, a.papel),
  olheiro: (m, t, a) => Olheiro.pedir(m, t, a),
  emprestimo: (m, t, a) => Gestao.pegarEmprestimo(m, t, a.id),
  quitar: (m, t, a) => Gestao.quitar(m, t, a.id, a.n),
  alongar: (m, t, a) => Gestao.alongar(m, t, a.id),
  patrocinio: (m, t, a) => Gestao.escolherPatrocinio(t, a.id),
  meta: (m, t, a) => Gestao.escolherMeta(t, inteiroDe(a.n)),
  obra: (m, t, a) => Obras.construir(m, t, a.id),
  verba: (m, t, a) => Marca.mudarVerba(m, t, a.qual, inteiroDe(a.n)),
  subir: (m, t, a) => Base.subir(m, t, inteiroDe(a.jog)),
  campanha: (m, t, a) => Marca.fazerCampanha(m, t, a.id),
  camisa: (m, t, a) => Marca.lancarCamisa(m, t, a),
  remessa: (m, t, a) => Marca.novaRemessa(m, t, inteiroDe(a.qtd)),
};
// Devolve null se deu certo ou uma frase com o motivo. Nunca lança erro por causa do que veio de fora.
export function agir(m, pid, a) {
  const p = presidente(m, pid); if (!p || typeof a?.t !== 'string') return 'Decisão desconhecida.';
  if (a.t === 'pular') return p.clube ? 'Você já tem um clube.' : null; // as páginas de antes ainda mandam isto; quem está sem clube já não é esperado
  if (a.t === 'assumir') return p.clube ? 'Você já tem um clube.' : entrarNoMundo(m, pid, p.nome, a.clube);
  const t = m.times[p.clube]; if (!t) return 'Você está sem clube.';
  if (a.t === 'visto') { t.visto = agora(m); return null; }
  if (a.t === 'pronto') { t.pronto = a.v !== false; p.faltas = 0; return null; }
  if (a.t === 'renunciar') { perderClube(m, t, 'saida'); return null; }
  if (t.pronto) return 'A sua semana está encerrada. Reabra para mudar alguma coisa.';
  const f = Object.hasOwn(ACOES, a.t) ? ACOES[a.t] : null; if (!f) return 'Decisão desconhecida.';
  const erro = f(m, t, a) ?? null; if (!erro) p.faltas = 0; return erro;
}
// A liga só espera quem tem clube e não sumiu. Quem está sem clube é como se não estivesse no jogo, até assumir outro. Com todos prontos, a semana vira na hora.
export const sumiu = (p) => p.faltas >= FALTAS_PARA_NAO_ESPERAR;
export const todosProntos = (m) => { const v = m.presidentes.filter((p) => p.clube && !sumiu(p)); return v.length > 0 && v.every((p) => m.times[p.clube].pronto); };

// ---------- dia de jogo ----------
// Estádio cheio empurra o time: conta quanta gente deve ir, comparada com um jogo comum da divisão.
const empurrao = (t) => limitar((Math.min(lugares(t), publicoEsperado(t)) / (TORCIDA_ESPERADA[t.div] * IDA) - 1) * 0.35, -0.3, 0.9);
function ladoDoPresidente(m, t, casa) {
  const esc = escalar(t.tecnico, t.elenco), ef = Comissao.efeitos(t), forcas = setores(esc), recem = agora(m) - t.tecnico.desde < 3 && t.tecnico.id !== 'interino' && m.semana > 3 ? -0.8 : 0;
  forcas.gol += ef.gol; forcas.defesa += 0.28 * ef.gol; // o goleiro bem treinado
  const bonus = (t.tecnico.tatica - 6) * 0.55 + (t.moral - 60) * 0.085 + (t.mods.forca ?? 0) + ef.forca + (t.treino?.forca ?? 0) + recem + (casa ? (t.gramado - 65) * 0.02 + empurrao(t) : 0) + normal(m, 0, 1.6);
  return { id: t.id, humano: true, setores: forcas, estilo: esc.estilo, bonus, time: esc.time.map((x) => x.j), banco: esc.banco, esc, elenco: t.elenco, ef, risco: casa && t.gramado < 45 ? 0.008 : 0 };
}
const lado = (m, id, casa) => (m.times[id] ? ladoDoPresidente(m, m.times[id], casa) : ladoDaMaquina(m, id));
function gol(m, d, l, clube) { const g = m.gols[d]; if (g[l.id]) { g[l.id][0]++; g[l.id][2] = clube; } else g[l.id] = [1, l.nome, clube]; }
// Todo jogo do país passa por aqui, com presidente ou sem: escalação, cartões, lesões, trocas e gols. A diferença é que só o presidente tem contas a pagar.
function disputar(m, casa, fora, { comp, rotulo, decide = false }, fatos) {
  const dono = m.times[casa], vendido = comp === 'copa' && !!dono?.mods.mando, x = lado(m, casa, !vendido), y = lado(m, fora, false), d = divDe(m, casa), clima = (vendido ? null : dono?.mods.clima) ?? sortearClima(m);
  if (dono && !vendido) delete dono.mods.clima; // a previsão vale para o próximo jogo em casa, e só para ele
  const jogo = partidaCompleta(m, x, y, { chances: !!(x.humano || y.humano), clima, trocas: m.temporada >= 2020 ? 5 : 3 }), { gc, gf } = jogo;
  if (comp === 'liga') for (const l of jogo.lances) if (l.tipo === 'gol') gol(m, d, l, l.lado === 'casa' ? casa : fora);
  const pen = decide && gc === gf ? penaltis(m, x, y) : null, v = gc > gf || (pen && pen[0] > pen[1]) ? casa : gc < gf || pen ? fora : null;
  const renda = x.humano || y.humano ? bilheteria(m, casa, x, y, comp, clima, vendido) : null;
  for (const [eu, ele, meu] of [[x, y, 'casa'], [y, x, 'fora']]) {
    depoisDaPartida(m, eu, jogo, meu, CLIMAS[clima].gasto);
    if (eu.humano) contasDoJogo(m, m.times[eu.id], eu, ele, jogo, meu, { comp, rotulo, pen, v, renda }); else m.clubes[eu.id].el = eu.elenco.map(curta);
  }
  contarHistoria(jogo, d, fatos); return { gc, gf, pen, v, f: resumir(jogo) };
}
// O que merece jornal: três gols de um jogador só, goleada e lesão séria.
const EXTENSO = ['', '', '', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
function contarHistoria({ casa, fora, gc, gf, lances }, d, fatos) {
  const gols = new Map(); for (const l of lances) if (l.tipo === 'gol') gols.set(l.id, { l, n: (gols.get(l.id)?.n ?? 0) + 1 });
  for (const { l, n } of gols.values()) if (n >= 3) { const meu = l.lado === 'casa', [a, b] = meu ? [casa, fora] : [fora, casa], ganhou = meu ? gc > gf : gf > gc; fatos.push({ p: 3 + n, d, c: [a, b], txt: ganhou ? `${l.nome} faz ${EXTENSO[n]} gols na vitória ${com('do', a)} sobre ${com('o', b)}.` : `${l.nome} faz ${EXTENSO[n]} gols, mas ${com('o', a)} não vence ${com('o', b)}.` }); }
  if (Math.abs(gc - gf) >= 5) fatos.push({ p: 4, d, c: [casa, fora], txt: `Goleada: ${nome(casa)} ${gc} x ${gf} ${nome(fora)}.` });
  for (const l of lances) if (l.tipo === 'lesao' && l.semanas >= 6) { const id = l.lado === 'casa' ? casa : fora; fatos.push({ p: 2 + l.semanas / 10, d, c: [id], lesao: true, txt: `${l.nome}, ${com('do', id)}, sofre ${LESOES[l.ferida - 1].nome} e fica ${l.semanas} semanas fora.` }); }
}
// O que o técnico inventado diz depois do jogo. Gente de verdade não ganha fala inventada: com um técnico real, vai o que se viu no vestiário (CENAS).
const FALAS = {
  V3: ['Hoje foi aula. Pode mandar emoldurar.', 'Quando encaixa, ninguém segura.'], V: ['Ganhamos no detalhe e na vontade.', 'Três pontos na conta. É isso que importa.', 'O grupo entendeu o que eu pedi.'],
  E: ['Empate com gosto de pouco. Dava para mais.', 'Faltou capricho no último passe.', 'Eles se fecharam bem, temos que reconhecer.'],
  D3: ['Hoje não deu nada certo. A culpa é minha.', 'Vamos esquecer este jogo e trabalhar.'], D: ['Perdemos nos detalhes.', 'O time correu, mas a bola não entrou.', 'Preciso de mais opções no elenco, presidente.'],
  P: ['Jogo de copa é isto. Agora é descansar a perna e a cabeça.', 'Passamos. Bonito fica para a próxima.'], N: ['Caímos de pé. Mas caímos.', 'Mata-mata não perdoa.'],
};
const CENAS = {
  V3: ['Vestiário com música até tarde. Deu tudo certo.', 'Do primeiro lance ao último, um time só em campo.'], V: ['Vestiário leve e três pontos na conta.', 'Vitória no detalhe, das que valem no fim do ano.', 'O time fez em campo o que treinou na semana.'],
  E: ['Vestiário em silêncio. Dava para mais.', 'Faltou capricho no último passe.', 'O adversário se fechou bem, e o placar não saiu do lugar.'],
  D3: ['Nada funcionou. A semana vai ser longa.', 'Ninguém ligou o som no vestiário.'], D: ['O jogo se perdeu nos detalhes.', 'O time correu, mas a bola não entrou.', 'Olhando para o banco, faltavam opções.'],
  P: ['Vaga na mão. Bonito fica para a próxima.', 'Classificação garantida e perna pesada.'], N: ['Caiu de pé. Mas caiu.', 'Mata-mata não perdoa.'],
};
// Quanta gente foi e como os ingressos se dividem. No Brasileiro, tudo é do mandante. Na Copa do Brasil, uma parte é do visitante. Com o mando vendido, quem comprou o jogo fica com a parte da casa.
function bilheteria(m, casa, x, y, comp, clima, vendido) {
  const t = m.times[casa], d = divDe(m, casa), atracao = atracaoDoJogo(t, d, y.setores.geral, comp), tempo = CLIMAS[clima].publico, acaso = 0.93 + sorteio(m) * 0.14;
  const querem = Math.round((t ? publicoEsperado(t, atracao, (t.mods.publico ?? 1) * tempo) : TORCIDA_ESPERADA[d] * IDA * atracao * tempo) * acaso), publico = Math.min(t ? lugares(t) : lugaresDaMaquina(d, arquibancadaDe(m, casa)), querem);
  const total = publico * (t?.preco ?? ECON[d].ingresso), visitante = comp === 'copa' ? Math.round(total * RENDA_DO_VISITANTE) : 0; return { publico, fora: querem - publico, total, visitante, vendido };
}
function contasDoJogo(m, t, eu, ele, jogo, meu, { comp, rotulo, pen, v, renda }) {
  const casa = meu === 'casa', gf = casa ? jogo.gc : jogo.gf, gs = casa ? jogo.gf : jogo.gc, res = gf > gs ? 'V' : gf < gs ? 'D' : 'E', dif = Math.abs(gf - gs), decide = comp === 'copa', passou = decide ? v === t.id : null, c = econ(t);
  // público e dinheiro
  let publico = 0, fora = 0, vendido = false;
  if (casa && !renda.vendido) {
    const campo = tem(t, 'gramado'); ({ publico, fora } = renda); guardarPublico(t, m.temporada, [m.semana, comp, ele.id, publico, fora, lugares(t), t.preco, renda.total - renda.visitante, gf, gs, jogo.clima]);
    lancar(t, 'Bilheteria', renda.total, 'entra'); lancar(t, 'Parte do visitante na bilheteria', -renda.visitante, 'sai'); lancar(t, 'Bares e lanchonete', publico * consumo(t), 'entra'); t.gramado = limitar(t.gramado - campo.desgaste + CLIMAS[jogo.clima].gramado * campo.chuva, 5, 100);
  } else { vendido = casa; lancar(t, 'Viagem', -c.viagem, 'sai'); if (!casa) lancar(t, 'Bilheteria: parte de visitante', renda.visitante, 'entra'); }
  if (decide) { lancar(t, 'Cota da Copa do Brasil', COPA_PREMIO[m.copa.fase], 'entra'); if (passou && m.copa.fase === 6) lancar(t, 'Título da Copa do Brasil', COPA_TITULO, 'entra'); }
  if (res === 'V' && t.patrocinio?.vitoria) lancar(t, 'Bônus por vitória', t.patrocinio.vitoria, 'entra');
  // torcida e moral
  mexerTorcida(t, (res === 'V' ? 0.018 + 0.003 * dif : res === 'E' ? 0.002 : -0.01 - 0.002 * dif) - Math.max(0, t.preco / c.ingresso - 1.5) * 0.012);
  t.moral = limitar(t.moral + (res === 'V' ? 4 : res === 'E' ? 0 : -4) + (passou ? 3 : 0), 5, 100); Marca.marcaDoJogo(t, res, passou);
  const inj = injustica(eu.esc), fala = escolher(m, (t.tecnico.real ? CENAS : FALAS)[passou ? 'P' : passou === false ? 'N' : res === 'E' ? 'E' : res + (dif >= 3 ? 3 : '')]);
  t.rel.jogos.push({ ...jogo, meu, res, fiz: gf, levei: gs, publico, ficaramFora: fora, vendido, // gc e gf continuam sendo os gols de quem jogou em casa e fora
    comp, nome: rotulo, rival: ele.id, pen, passou, formacao: eu.esc.formacao, ids: eu.time.map((j) => j.id), fala, real: !!t.tecnico.real, dica: inj ? { banco: inj.banco.nome, titular: inj.titular.nome } : null });
  t.historico.push({ s: m.semana, comp, r: res, gf, gs, pen, passou, rival: ele.id, casa: casa && !vendido, publico });
}
function jogarCopa(m, fatos) {
  const f = m.copa.fase, rotulo = `Copa do Brasil: ${COPA_FASES[f].toLowerCase()}`;
  for (const j of m.copa.jogos) Object.assign(j, disputar(m, j.casa, j.fora, { comp: 'copa', rotulo, decide: true }, fatos));
  if (f >= 4) for (const j of m.copa.jogos) Mercado.noticia(m, f === 6 ? `${nome(j.v)} é ${flexao('campeão', j.v)} da Copa do Brasil.` : `${nome(j.v)} está na ${COPA_FASES[f + 1].toLowerCase()} da Copa do Brasil.`, [j.v]);
  avancarCopa(m);
}
function jogarLigas(m, fatos) {
  const r = rodadaDa(m.semana);
  for (const k of LIGAS) {
    const lg = m.ligas[k]; lg.ultima = [];
    for (const [a, b] of rodadas(lg)[r - 1]) { const { gc, gf, f } = disputar(m, a, b, { comp: 'liga', rotulo: `${nomeDaLiga(k)}: rodada ${r}` }, fatos); anotar(lg.tab, a, b, gc, gf); lg.ultima.push([a, b, gc, gf, f]); }
    lg.rodada = r; for (const t of Object.values(m.times)) if (lg.tab[t.id]) t.forma = lg.tab[t.id].forma;
  }
}
function jogarMata(m, fatos) {
  for (const volta of [false, true]) for (const d of ['B', 'C', 'D']) for (const c of m.mata[d]) {
    const [casa, fora] = volta ? [c.melhor, c.pior] : [c.pior, c.melhor], { gc, gf, f } = disputar(m, casa, fora, { comp: 'mata', rotulo: `Mata-mata do acesso: ${volta ? 'volta' : 'ida'}` }, fatos);
    c.jogos.push({ casa, fora, gc, gf, f });
  }
}

// ---------- a virada da semana ----------
function contasDaSemana(m, t) {
  const c = econ(t);
  if (m.semana < SEMANAS) lancar(t, 'Cota de TV', cotaDeTV(t) / RODADAS, 'entra');
  if (t.patrocinio) lancar(t, t.patrocinio.nome, t.patrocinio.semana, 'entra');
  Marca.semanaDasCamisas(m, t);
  for (const s of t.semanais) { lancar(t, s.nome, s.valor, s.valor > 0 ? 'entra' : 'sai'); s.semanas--; } t.semanais = t.semanais.filter((s) => s.semanas > 0);
  for (const x of t.emprestimos) { lancar(t, `Parcela: ${x.nome}`, -x.parcela, 'banco'); x.restam--; } t.emprestimos = t.emprestimos.filter((x) => x.restam > 0);
  lancar(t, 'Salários dos jogadores', -folha(t), 'sai'); lancar(t, 'Salário do técnico', -t.tecnico.salario, 'sai'); lancar(t, 'Comissão técnica', -custoDaComissao(t), 'sai');
  if (t.seguro > 0) { t.seguro--; lancar(t, 'Seguro pagou salários', t.elenco.reduce((x, j) => x + (j.lesao ? j.salario : 0), 0), 'entra'); } // só de quem está machucado
  lancar(t, 'Manutenção do estádio', -custoDoEstadio(t), 'sai'); lancar(t, 'Arquibancada alugada', -assentos(t).aluguel, 'sai'); lancar(t, 'Centro de treinamento', -custoDoCT(t), 'sai'); lancar(t, 'Escritório', -c.escritorio, 'sai');
  Base.semanaDaBase(m, t); Marca.semanaDaMarca(t); t.gramado = Math.min(100, t.gramado + tem(t, 'gramado').volta);
  Obras.semanaDasObras(m, t); // por último: a obra só anda com o dinheiro que sobrou
  if (t.caixa < 0) lancar(t, 'Juros do banco', t.caixa * 0.03, 'sai');
}
// O que a comissão técnica fez na semana, sozinha. Vira o boletim do relatório.
const semanas = (n) => (n === 1 ? '1 semana' : `${n} semanas`);
function semanaDoElenco(m, t) {
  const ef = Comissao.efeitos(t), b = [], poe = (bom, txt) => b.push({ bom, txt }), gols = {};
  const corta = (x) => (x.sem > x.semanas ? ` Sem o médico, seriam ${x.sem}.` : '');
  for (const u of t.rel.jogos) for (const l of u.lances) if (l.lado === u.meu) { if (l.tipo === 'gol') gols[l.id] = (gols[l.id] ?? 0) + 1; if (l.tipo === 'lesao') poe(false, `${l.nome}${l.outra ? ' sentiu de novo' : ''}: ${LESOES[l.ferida - 1].nome}, ${semanas(l.semanas)} fora.${corta(l)}`); }
  const prox = m.semana + 1, vem = prox > SEMANAS ? 0 : (rodadaDa(prox) ? 1 : 0) + (faseDaCopa(prox) >= 0 && jogoNaCopa(m, t.id) ? 1 : 0), jogaram = new Set(t.rel.jogos.flatMap((u) => u.ids)), quem = t.elenco.filter((j) => jogaram.has(j.id) && !j.lesao);
  const grupo = quem.length ? quem : t.elenco.filter((j) => !j.lesao), media = () => { const v = grupo.filter((j) => !j.lesao); return Math.round(v.reduce((s, j) => s + j.energia, 0) / Math.max(1, v.length)); }; // quem jogou; sem jogo, o elenco todo
  const antes = media(), plano = Comissao.planoDaSemana(t, quem.length ? antes : 100, vem);
  for (const j of t.elenco) {
    const h = semanaDoCorpo(m, j, ef, { energia: plano.energia });
    if (h?.tipo === 'treino') poe(false, `${j.nome} ${h.outra ? 'sentiu de novo no treino' : 'se machucou no treino'}: ${lesaoDe(j).nome}, ${semanas(h.semanas)} fora.${corta(h)}`);
    if (h?.tipo === 'voltou') poe(!h.perdeu, `${j.nome} está recuperado: ${h.lesao}.${h.perdeu ? ` Voltou mais fraco: ${h.perdeu} de força a menos.` : ''}`);
    if (h?.tipo === 'evoluiu') poe(true, `${j.nome} evoluiu nos treinos: força de ${h.de} para ${h.para}.`);
    const d = mudarFase(m, j, gols[j.id]); if (d > 0 && j.fase === 2) poe(true, `${j.nome} vive grande fase.`); if (d < 0 && j.fase === -2) poe(false, `${j.nome} caiu de rendimento.`);
  }
  for (const u of t.rel.jogos) delete u.ids; // só servia aqui
  t.treino = plano; t.rel.boletim = b; t.rel.treino = { carga: plano.carga, dois: !!plano.dois, jogou: quem.length > 0, antes, depois: media(), forca: plano.forca };
}
// O mesmo para quem não tem presidente: quase cem clubes, com a comissão padrão da divisão, e quem está sem clube.
const DEMITE = { derrotas: 0.35, embaixo: 0.14 }; // chance por semana: depois de três derrotas seguidas e, na Série A, entre os quatro últimos depois de uma derrota
const PARADO = { cura: 0, sequela: 0, evita: 0, recaida: 0, volta: 0, energia: 0, folego: 0, jovem: 0, luva: 0 };
function semanaDosOutros(m, fatos) {
  const naA = classificar(m.ligas.A.tab);
  const sozinho = (l) => { const j = ficha(l); semanaDoCorpo(m, j, PARADO, { treina: false }); return curta(j); };
  for (const [id, c] of Object.entries(m.clubes)) {
    const ef = COMISSAO_DA_MAQUINA[c.div], el = c.el.map(ficha), tab = m.ligas[ligaDe(m, id)]?.tab[id];
    for (const j of el) { const h = semanaDoCorpo(m, j, ef); if (h?.tipo === 'treino' && h.semanas >= 6) fatos.push({ p: 2 + h.semanas / 10, d: c.div, c: [id], lesao: true, txt: `${j.nome}, ${com('do', id)}, se machuca no treino: ${lesaoDe(j).nome}, ${semanas(h.semanas)} fora.` }); }
    c.el = el.map(curta);
    // a fase do clube também anda sozinha; quem só perde troca de técnico
    m.fase[id] = Math.round(limitar((m.fase[id] ?? 0) * 0.96 + normal(m, 0, 0.5), -5, 5) * 10) / 10;
    const n = /D*$/.exec(tab?.forma ?? '')[0].length, pos = naA.indexOf(id) + 1, risco = n >= 3 ? DEMITE.derrotas : n && c.prof && m.semana > 6 && pos > 16 ? DEMITE.embaixo : 0;
    if (risco && m.semana > 4 && m.semana < SEMANAS - 2 && (c.tec ?? 0) - (c.tecAno ?? 0) < 2 && chance(m, risco)) {
      const [sai, entra] = c.prof ? trocarTecnico(m, id) : []; c.tec = (c.tec ?? 0) + 1; m.fase[id] = Math.round(limitar(m.fase[id] + entre(m, 0.5, 2.5), -3, 4) * 10) / 10;
      const troca = entra ? `troca ${sai.nome} por ${entra.nome}` : 'troca de técnico';
      fatos.push({ p: 3, d: c.div, c: [id], txt: n >= 3 ? `${nome(id)} ${troca} depois de ${EXTENSO[n] ?? n} derrotas seguidas.` : `Em ${pos}º lugar, ${com('o', id)} ${troca}.` });
    }
  }
  m.livres = m.livres.map(sozinho); for (const l of m.mercado.lotes) if (l.livre) l.livre = sozinho(l.livre);
}
// O jornal tem espaço para poucas: primeiro as divisões em que há presidente, e só duas lesões por edição.
function publicar(m, fatos) {
  const minhas = new Set(Object.values(m.times).map((t) => t.div)), peso = (f) => f.p + (minhas.has(f.d) ? 4 : f.d === 'A' ? 1 : 0); let lesoes = 0;
  for (const f of fatos.sort((a, b) => peso(b) - peso(a)).filter((x) => !x.lesao || ++lesoes < 3).slice(0, 5).reverse()) Mercado.noticia(m, f.txt, f.c);
}
// Semana DESPEDIDA: os veteranos que vão parar no fim do ano avisam. Vale para todos os clubes.
function despedidas(m) {
  const v = [];
  for (const t of Object.values(m.times)) for (const j of t.elenco) if (vaiParar(m, j)) { v.push([j.nome, Math.floor(j.idade), t.id, j.forca]); Mercado.avisar(m, t.id, null, `${j.nome}, ${Math.floor(j.idade)} anos, avisou que para de jogar no fim do ano.`); }
  for (const [id, c] of Object.entries(m.clubes)) for (const j of c.el.map(ficha)) if (vaiParar(m, j)) v.push([j.nome, Math.floor(j.idade), id, j.forca]);
  Mercado.tirarQuemPara(m); if (!v.length) return;
  const maiores = v.sort((a, b) => b[3] - a[3]).slice(0, 4); Mercado.noticia(m, `${v.length === 1 ? 'Um jogador avisa que para' : `${v.length} jogadores avisam que param`} no fim do ano. Entre eles, ${maiores.map((x) => `${x[0]}, ${com('do', x[2])} (${x[1]} anos)`).join('; ')}.`, [...new Set(maiores.map((x) => x[2]))]);
}
export function virarSemana(m) {
  const times = Object.values(m.times), ano = m.temporada, semana = m.semana, fatos = [];
  for (const p of m.presidentes) if (p.clube && !m.times[p.clube].pronto) p.faltas++;
  for (const t of times) {
    if (!t.patrocinio) t.patrocinio = t.ofertas[0]; if (t.meta === null) Gestao.escolherMeta(t, 0); // quem não escolheu fica com a opção segura
    const previsto = preverCaixa(m, t).semanas[0].caixa, mesa = Mesa.fecharMesa(m, t); t.rel = { id: agora(m), ano, semana, div: t.div, jogos: [], extrato: [], fimDeTemporada: null, previsto, mesa };
  }
  Mercado.virarMercado(m);
  if (semana === SEMANAS) jogarMata(m, fatos);
  else { if (faseDaCopa(semana) >= 0) jogarCopa(m, fatos); jogarLigas(m, fatos); }
  const pos = Object.fromEntries(LIGAS.map((k) => [k, classificar(m.ligas[k].tab)]));
  for (const t of times) {
    contasDaSemana(m, t);
    t.moral = Math.round((t.moral + (moralAlvo(t.tecnico) - t.moral) * 0.14) * 10) / 10;
    semanaDoElenco(m, t);
    t.rel.pos = pos[ligaDe(m, t.id)].indexOf(t.id) + 1; t.rel.conselho = Gestao.semanaNoConselho(m, t, t.rel.jogos, t.rel.pos);
    const h = t.historico.filter((x) => x.s === semana); for (const x of h) x.pos = t.rel.pos; (t.caixas ??= []).push(t.caixa); if (t.caixas.length > SEMANAS) t.caixas.shift();
  }
  semanaDosOutros(m, fatos); if (semana < SEMANAS) { Mercado.socorrer(m, fatos); Mercado.negociarEntreSi(m, fatos); }
  publicar(m, fatos);
  if (semana === SEMANAS - 1) m.mata = montarMata(pos);
  if (semana === SEMANAS) virarTemporada(m);
  for (const t of times) { t.rel.extrato = t.extrato; t.rel.saldo = t.extrato.reduce((s, x) => s + x.valor, 0); t.rel.caixa = t.caixa; t.rel.avisos = t.avisos.filter((x) => x.s === t.rel.id); }
  if (semana < SEMANAS) m.semana++;
  if (m.semana === DESPEDIDA) despedidas(m);
  for (const t of times) if (t.caixa < ECON[t.div].falencia) perderClube(m, t, 'falencia'); else if (t.conselho <= 0) perderClube(m, t, 'demissao');
  if (m.semana === 1) { Mercado.renovarLivres(m); Mercado.abrirLotes(m); } else Mercado.abrirMercado(m);
  for (const t of Object.values(m.times)) { Mesa.prepararMesa(m, t); Olheiro.relatar(m, t, true); }
}

// Vira a semana com rede de proteção: se algo falhar no meio, volta ao estado de antes e tenta com outra sorte.
// Devolve o mundo que vale daqui para a frente.
export function virar(m) {
  const antes = JSON.stringify(m);
  for (let k = 1; ; k++) { try { virarSemana(m); return m; } catch (e) { if (k > 3) throw e; m = JSON.parse(antes); m.rng = (m.rng + 7919 * k) | 0; } }
}

// ---------- o que cada um vê ----------
const publicoDoElenco = (m, j, extra) => ({ id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, fim: j.fim, pot: j.pot, origem: origemDe(j), valor: valorDe(j, m.temporada), jogos: j.jogos, gols: j.gols, ass: j.ass, ...(j.lesao ? { lesao: j.lesao, tipo: j.tipo } : {}), ...(j.suspenso ? { suspenso: 1 } : {}), ...(avisouQuePara(m, j) ? { para: true } : {}), ...extra });
const quemTreina = (m, id) => { const x = comando(m, id); return x && { id: x.id, nome: x.nome, nasc: x.nasc ?? null, olho: x.olho, tatica: x.tatica, motivacao: x.motivacao, base: x.base, estilo: x.estilo }; };
export function verClube(m, id) { // elenco de outro clube: público, sem caixa, moral nem decisões
  const t = Object.hasOwn(m.times, id) && m.times[id], c = Object.hasOwn(m.clubes, id) && m.clubes[id]; if (!t && !c) return null;
  const el = t ? t.elenco : c.el.map(ficha), tit = t ? [] : equipe(m, id).time.map((j) => j.id), lotes = new Set(m.mercado.lotes.map((l) => l.jog));
  return { id, div: divDe(m, id), presidente: t ? presidente(m, t.pres).nome : null, humano: !!t, lugares: t ? lugares(t) : null, marca: t ? Math.round(t.marca) : null, arquibancada: arquibancadaDe(m, id), tecnico: quemTreina(m, id), elenco: [...el].sort((a, b) => b.forca - a.forca).map((j) => publicoDoElenco(m, j, { titular: tit.includes(j.id), leilao: lotes.has(j.id), emp: j.emp ?? null, vitrine: !!j.vitrine })) };
}
// Estádio, centro de treinamento, base, marca e camisa. Nomes, preços e frases a tela lê de dados/estrutura.js.
const foraDoCampo = (m, t) => ({
  estrutura: t.estrutura, obras: t.obras, naoConstroi: Object.fromEntries(OBRAS.map((o) => [o.id, Obras.porQueNaoConstroi(m, t, o.id)])),
  estadio: { ...assentos(t), procura: Math.round(t.torcida * IDA * embalo(t)), espaco: espacoParaCrescer(t), empurrao: empurrao(t), custo: custoDoEstadio(t), ct: custoDoCT(t) },
  base: { verba: t.base.verba, garotos: t.base.garotos.map((l) => { const j = ficha(l); return { id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, pot: j.pot, salario: Base.salarioDeGaroto(l), nao: Base.porQueNaoSobe(m, t, j.id) }; }).sort((a, b) => b.pot - a.pot) },
  marca: { valor: t.marca, alvo: Marca.alvoDaMarca(t), normal: Marca.marcaNormal(t), patrocinio: Marca.pesoNoPatrocinio(t), camisa: Marca.pesoNaCamisa(t), comunicacao: t.comunicacao }, naoMudaVerba: Marca.porQueNaoMudaVerba(m, t), campanhas: Marca.listaDeCampanhas(m, t),
  camisa: t.camisa, novaCamisa: { nao: Marca.porQueNaoLanca(m, t), procura: Marca.procuraDaCamisa(t, m.semana), referencia: econ(t).camisa }, remessa: t.camisa && { nao: Marca.porQueNaoRepoe(m, t), peca: Marca.custoDaRemessa(t), procura: Marca.faltaVender(m, t) },
});
export const artilharia = (m, d, n = 10) => Object.values(m.gols[d]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).slice(0, n).map(([gols, quem, clube]) => ({ gols, nome: quem, clube }));
export function visao(m, pid) {
  const p = presidente(m, pid), t = m.times[p?.clube] ?? null, semanas = Math.max(0, SEMANAS - m.semana);
  const v = { versao: m.versao, modo: m.modo, temporada: m.temporada, semana: m.semana, agora: agora(m), presidente: { id: p.id, nome: p.nome, escada: p.escada, carreira: p.carreira, saida: p.saida }, eu: null, vagos: t ? null : clubesVagos(m, pid),
    presidentes: m.presidentes.filter((x) => x.clube).map((x) => ({ id: x.id, nome: x.nome, clube: x.clube, div: divDe(m, x.clube), pos: Mesa.posicao(m, x.clube), pronto: m.times[x.clube].pronto, sumido: sumiu(x), jogos: m.times[x.clube].historico.filter((h) => h.s === m.semana - 1) })),
    semClube: [], // ninguém espera quem está sem clube; as páginas de antes ainda leem este campo
    ligas: m.ligas, copa: m.copa, mata: m.mata, noticias: m.noticias, historia: m.historia, artilheiros: Object.fromEntries(DIVS.map((d) => [d, artilharia(m, d)])) };
  if (!t) return v;
  const esc = escalar(t.tecnico, t.elenco), titulares = esc.time.map((x) => x.j.id), lotes = new Map(m.mercado.lotes.map((l) => [l.jog, l.id]));
  // a oferta é fechada: cada um vê só a sua, e quem vende sabe apenas quantas chegaram
  const verLote = (l) => { const j = Mercado.jogadorDoLote(m, l), meu = l.de === t.id, minha = l.ofertas[t.id] ?? null; return j && { id: l.id, j: publicoDoElenco(m, j, { salario: Mercado.pedidaSalarial(j) }), de: l.de, min: l.min, faltam: l.ate - agora(m), meu, minha, humano: !meu && !!m.times[l.de], chegaram: meu ? Object.keys(l.ofertas).length : null, nao: meu || minha ? null : Mercado.porQueNaoOferta(m, t, l), palpite: meu || minha ? null : Olheiro.palpiteNoLeilao(m, t, l, j) }; };
  const previsao = preverCaixa(m, t), dura = previsao.furo === null ? null : previsao.furo - m.semana; // dura: semanas até o caixa ficar negativo
  v.eu = { id: t.id, div: t.div, pos: Mesa.posicao(m, t.id), caixa: t.caixa, livre: Mercado.livreEmCaixa(m, t), reservado: Mercado.reservado(m, t), torcida: t.torcida, moral: t.moral, gramado: t.gramado, preco: t.preco, conselho: t.conselho, forma: t.forma, pronto: t.pronto,
    agenda: { usadas: t.agenda.usadas, total: Mesa.agendaTotal(t), preco: Mesa.temAgenda(t, 'preco'), contratos: Mesa.temAgenda(t, 'contratos') }, assuntos: t.assuntos.map((a) => Mesa.assunto(m, t, a)), iniciativas: Mesa.iniciativas(m, t), imprevisto: Mesa.verImprevisto(t, m), jogos: Mesa.jogosDaSemana(m, t.id).map((j) => ({ ...j, faltam: desfalques(m, j.rival), tecnico: comando(m, j.rival)?.nome ?? null, arquibancada: arquibancadaDe(m, j.casa ? t.id : j.rival) })),
    comissao: Object.fromEntries(Object.entries(t.comissao).map(([k, x]) => [k, x && { ...x, multa: Comissao.multaDoMembro(x) }])), olheiro: Olheiro.ver(m, t, (j, mais) => publicoDoElenco(m, j, mais)), profissionais: Comissao.listaDaComissao(m, t), treino: t.treino, seguro: t.seguro,
    tecnico: { ...t.tecnico, multa: Gestao.multaDoTecnico(t) }, formacao: esc.formacao, titulares, fora: desfalques(m, t.id), pede: setorFraco(esc), tecnicos: Gestao.listaDeTecnicos(m, t),
    patrocinio: t.patrocinio, ofertas: t.patrocinio ? null : t.ofertas, meta: t.meta === null ? null : Gestao.METAS[t.div][t.meta], metas: t.meta === null ? Gestao.METAS[t.div] : null,
    banco: Gestao.linhasDoBanco(m, t), emprestimos: t.emprestimos.map((x) => ({ ...x, quitar: Gestao.paraQuitar(x), alongado: Gestao.alongado(x) })),
    previsao, financas: { ...indicadores(t, semanas), dura, rotina: rotina(t), lugares: lugares(t), consumo: consumo(t), referencia: econ(t).ingresso, falencia: econ(t).falencia, folha$: folha(t), semanas }, semanais: t.semanais, extrato: t.extrato, caixas: t.caixas ?? [], historico: t.historico, plateia: t.plateia,
    elenco: t.elenco.map((j) => ({ ...j, origem: origemDe(j), valor: valorDe(j, m.temporada), renova: j.fim === m.temporada && !j.emp ? { ...Mercado.proposta(t, j, m.temporada), nao: Mercado.porQueNaoRenova(m, t, j) } : null, lote: lotes.get(j.id) ?? null, naoVende: Mercado.porQueNaoVende(m, t, j), chances: Olheiro.chances(m, t, j), naoSai: Mercado.porQueNaoSai(m, t, j), rescisao: Mercado.custoDispensa(m, j), para: avisouQuePara(m, j), risco: chanceDeParar(j) })),
    saidas: Mercado.verSaidas(m, t), cedidos: t.cedidos.map((c) => { const l = m.clubes[c.para]?.el.find((x) => x[0] === c.id), j = l && ficha(l); return j && { nome: j.nome, pos: j.pos, forca: j.forca, para: c.para, jogos: j.jogos, gols: j.gols, lesao: j.lesao, tipo: j.tipo }; }).filter(Boolean),
    ...foraDoCampo(m, t), rel: t.rel && t.visto < agora(m) ? t.rel : null, avisos: t.avisos.filter((x) => x.s >= agora(m) - 2) };
  v.lotes = m.mercado.lotes.map(verLote).filter(Boolean); v.livres = m.livres.map(ficha).map((j) => publicoDoElenco(m, j, { luvas: Mercado.luvasDe(j, m.temporada), salario: Mercado.pedidaSalarial(j), nao: Mercado.porQueNaoAssina(m, t, j) })).sort((a, b) => !!a.nao - !!b.nao || b.forca - a.forca).slice(0, 40);
  v.propostas = m.mercado.propostas.filter((x) => x.de === t.id || x.para === t.id).map((x) => { const a = Mercado.achar(m, x.jog); return a && { id: x.id, j: publicoDoElenco(m, a.j), de: x.de, para: x.para, tipo: x.tipo, valor: x.valor, estado: x.estado, pede: x.pede, faltam: x.ate - agora(m), minha: x.de === t.id, humano: !!m.times[x.de === t.id ? x.para : x.de], palpite: Olheiro.opinar(m, t, x, a.j) }; }).filter(Boolean);
  return v;
}
export const procurar = (m, pid, filtro) => { const t = timeDe(m, pid); return t ? Mercado.procurar(m, t, filtro ?? {}).map((j) => ({ ...j, pede: Olheiro.palpite(m, t, j.clube, j, 'compra') })) : []; }; // pede: quanto o clube aceita, pelo olheiro
// O que dá para propor por um jogador: usado pela janela de proposta.
export function negociacao(m, pid, jog) {
  const t = timeDe(m, pid), a = t && Mercado.achar(m, jog); if (!a) return null;
  return { j: publicoDoElenco(m, a.j, { salario: a.j.salario ?? Mercado.pedidaSalarial(a.j) }), clube: a.clube, humano: a.humano, valor: valorDe(a.j, m.temporada), aluguel: Mercado.taxaDeAluguel(a.j, m.temporada), naoCompra: Mercado.porQueNaoPropor(m, t, a, 'compra', 0), naoAluga: Mercado.porQueNaoPropor(m, t, a, 'aluguel', 0), livre: Mercado.livreEmCaixa(m, t), palpite: { compra: Olheiro.palpite(m, t, a.clube, a.j, 'compra'), aluguel: Olheiro.palpite(m, t, a.clube, a.j, 'aluguel') } };
}
export { porId };
