// A mesa do presidente: assuntos da semana, iniciativas e preço do ingresso. Tudo aqui mexe só no clube dele (t) e usa o sorteio dele,
// então a decisão de um presidente nunca muda a sorte de outro. A exceção é o técnico que outro clube leva: ele vai mesmo para lá.
import { ASSUNTOS, porId } from '../dados/assuntos.js';
import { IMPREVISTOS, imprevisto } from '../dados/imprevistos.js';
import { membro } from '../dados/comissao.js';
import { INTERINO } from '../dados/tecnicos.js';
import { sorteio, inteiro, embaralhar, escolher, limitar, chance, pesado } from './aleatorio.js';
import { AGENDA, agendaDa, SEMANAS, RODADAS, IMPREVISTO, agora, rodadaDa, faseDaCopa, COPA_FASES } from './regras.js';
import { disponivel } from './tecnico.js';
import { ficha, avisouQuePara, valorDe, redondo } from './jogadores.js';
import { lancar, econ, mexerTorcida } from './financas.js';
import { rodadas, classificar, ligaDe, noMata } from './liga.js';
import { jogoNaCopa } from './copa.js';
import { nome, com, divDe } from './clubes.js';
import { levar, multaDe } from './treinadores.js';
import { orcamento } from './obras.js';
import { minuscula } from './estrutura.js';
import { obra } from '../dados/estrutura.js';
import { mexerMarca } from './marca.js';
import { noticia } from './mercado.js';
import { novoSalario } from './historico.js';

// ---------- o que vem pela frente ----------
export function jogosDaSemana(m, id) {
  const v = [], d = divDe(m, id), lg = m.ligas[ligaDe(m, id)], f = faseDaCopa(m.semana), c = f >= 0 ? jogoNaCopa(m, id) : null;
  if (c) v.push({ comp: 'copa', nome: `Copa do Brasil: ${COPA_FASES[f].toLowerCase()}`, dia: 'quarta', casa: c.casa === id && !m.times[id]?.mods?.mando, rival: c.casa === id ? c.fora : c.casa }); // com o mando vendido, o jogo é fora
  const r = rodadaDa(m.semana);
  if (r) { const j = rodadas(lg)[r - 1].find((x) => x.includes(id)); v.push({ comp: 'liga', nome: `Série ${d}: rodada ${r} de ${RODADAS}`, dia: 'domingo', casa: j[0] === id, rival: j[0] === id ? j[1] : j[0] }); }
  const k = m.semana === SEMANAS ? noMata(m, id) : null;
  if (k) { const melhor = k.melhor === id, rival = melhor ? k.pior : k.melhor; v.push({ comp: 'mata', nome: 'Mata-mata do acesso: ida', dia: 'quarta', casa: !melhor, rival }, { comp: 'mata', nome: 'Mata-mata do acesso: volta', dia: 'domingo', casa: melhor, rival }); }
  return v;
}
// O jogo de que um assunto, um imprevisto ou uma iniciativa está falando: o primeiro da semana em casa ou fora.
const jogoDe = (jogos, onde) => (onde ? jogos.find((x) => x.casa === (onde === 'casa')) ?? null : null);
const cabe = (x, c) => (!x.onde || c[x.onde]) && (!x.cond || x.cond(c));
export const posicao = (m, id) => classificar(m.ligas[ligaDe(m, id)].tab).indexOf(id) + 1; // na Série D, dentro do grupo

// ---------- textos ----------
export const palavras = (m, t) => ({
  sonho: t.div === 'A' ? 'título' : 'acesso', div: t.div, tec: t.tecnico.id === 'interino' ? 'O auxiliar' : t.tecnico.nome, Outro: 'O outro clube',
});
const trocar = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? '');
export const comK = (ef, k) => { if (!ef) return ef; const x = { ...ef }, mil = (v) => { const a = Math.abs(v * k), p = a >= 20000 ? 1000 : a >= 2000 ? 500 : 100; return Math.sign(v) * Math.round(a / p) * p; }; if (x.caixa) x.caixa = mil(x.caixa); if (x.semanal) x.semanal = { ...x.semanal, valor: mil(x.semanal.valor) }; return x; };
// Quanto o preço de um assunto cresce com a divisão: tudo, menos (medio) ou nada (fixo).
const tamanho = (x, k) => (k <= 1 || !x.preco ? k : x.preco === 'fixo' ? 1 : Math.sqrt(k));
const reais = (v) => 'R$ ' + v.toLocaleString('pt-BR');
export function assunto(m, t, a) {
  const d = porId[a.id], j = d.alvo === 'comissao' ? { nome: membro(a.quem)?.nome, salario: a.paga ?? 0 } : t.elenco.find((x) => x.id === a.alvo);
  const p = { ...palavras(m, t), j: a.nome ?? j?.nome ?? (d.alvo === 'comissao' ? 'o profissional' : 'o jogador'), s: j ? reais(j.salario) : '', obra: a.obra ?? '', Orival: a.rival ? com('O', a.rival) : '' };
  return { id: a.id, jogo: jogoDe(jogosDaSemana(m, t.id), d.onde), titulo: trocar(d.titulo, p), texto: trocar(d.texto, p), opcoes: d.opcoes.map((o) => ({ t: trocar(o.t, p), ef: valores(t, a, o.ef), incerto: !!o.sorte, volta: !!o.depois, ...(o.adiar ? { adiar: true } : {}) })), escolha: a.escolha, resultado: a.resultado, efeito: a.efeito ?? null };
}
// O efeito em números de verdade: o tamanho da divisão, a parte do orçamento da obra e o que o mercado paga pelo garoto da base. A tela mostra e o motor aplica a mesma coisa.
function valores(t, a, ef) {
  if (!ef) return ef; const x = comK(ef, tamanho(porId[a.id], econ(t).k)), soma = (v) => { x.caixa = (x.caixa ?? 0) + v; };
  if (x.custoDaObra) soma(-Math.round((a.custo * x.custoDaObra) / 100) * 100);
  if (x.garoto?.vende) soma(redondo(a.vale * x.garoto.vende));
  return x;
}

// ---------- a semana na mesa ----------
export function contexto(m, t) {
  const jogos = jogosDaSemana(m, t.id), copa = jogos.find((x) => x.comp === 'copa');
  const ultimo = t.historico.at(-1);
  return { casa: jogos.some((x) => x.casa), fora: jogos.some((x) => !x.casa), joga: jogos.length > 0, livre: !jogos.some((x) => x.casa), quarta: jogos.some((x) => x.dia === 'quarta'), voltou: !!ultimo && !ultimo.casa && ultimo.s === m.semana - 1, semana: m.semana, gramado: t.gramado, caixa: t.caixa / econ(t).k, forma: t.forma, conselho: t.conselho, pos: posicao(m, t.id),
    tecnicoFixo: t.tecnico.id !== 'interino', gigante: !!copa?.casa && t.div !== 'A' && divDe(m, copa.rival) === 'A', rival: copa?.rival,
    nivel: t.estrutura, obra: t.obras.some(emAndamento), garotos: t.base.garotos.length, comunicacao: t.comunicacao, camisa: !!t.camisa, estoque: t.camisa?.estoque ?? 0, tecido: t.camisa?.tecido };
}
const emAndamento = (o) => o.faltam >= 2 && !o.parada;
function alvoPara(m, t, tipo) {
  if (tipo === 'comissao') { const v = Object.keys(t.comissao).filter((k) => t.comissao[k] && !membro(t.comissao[k].id).sempre); return v.length ? { id: escolher(t, v) } : null; }
  if (tipo === 'obra') { const v = t.obras.filter(emAndamento), o = v.length ? escolher(t, v) : null; return o && { id: o.id, obra: minuscula(obra(o.id).niveis[o.para].nome), custo: orcamento(o.id, o.para).custo }; }
  if (tipo === 'garoto') { const l = [...t.base.garotos].sort((a, b) => b[6] - a[6])[0]; return l ? { id: l[0], nome: l[1], vale: valorDe({ ...ficha(l), fim: m.temporada + 1 }, m.temporada) } : null; } // o de mais futuro
  if (tipo === 'adeus') return t.elenco.filter((j) => !j.emp && avisouQuePara(m, j)).sort((a, b) => b.forca - a.forca)[0] ?? null;
  const v = t.elenco.filter((j) => disponivel(j) && !j.emp);
  if (tipo === 'bom') return escolher(t, [...v].sort((a, b) => b.forca - a.forca).slice(0, 8));
  if (tipo === 'jovem') { const j = v.filter((x) => x.idade <= 24 && x.forca < x.pot); return j.length ? escolher(t, j) : null; }
  return v.filter((x) => x.energia < 68).sort((a, b) => b.forca - a.forca)[0] ?? null;
}
// O acaso da semana: já chega com o efeito aplicado. Usa a sorte do próprio clube.
function sortearImprevisto(m, t, c) {
  t.imprevisto = null; if (m.semana === 1 || !chance(t, IMPREVISTO)) return;
  const hoje = agora(m), podem = IMPREVISTOS.filter((x) => cabe(x, c) && !(hoje - (t.vistos['i:' + x.id]?.s ?? -99) < 10)), x = pesado(t, podem, (y) => y.peso), alvo = x.alvo ? alvoPara(m, t, x.alvo) : null; if (x.alvo && !alvo) return;
  t.vistos['i:' + x.id] = { n: 1, s: hoje }; t.imprevisto = { id: x.id, alvo: alvo?.id ?? null }; const y = verImprevisto(t); aplicar(t, y.ef, y.titulo, y.alvo);
}
export function verImprevisto(t, m = null) {
  const x = t.imprevisto && imprevisto(t.imprevisto.id); if (!x) return null;
  const p = { ...palavras(null, t), j: t.elenco.find((j) => j.id === t.imprevisto.alvo)?.nome ?? t.base.garotos.find((l) => l[0] === t.imprevisto.alvo)?.[1] ?? 'Um jogador' }; return { titulo: trocar(x.titulo, p), texto: trocar(x.texto, p), ef: comK(x.ef, tamanho(x, econ(t).k)), alvo: t.imprevisto.alvo, jogo: m && jogoDe(jogosDaSemana(m, t.id), x.onde) };
}
const temCondicao = (a) => !!(a.cond || a.onde);
export function prepararMesa(m, t) {
  const hoje = agora(m), c = contexto(m, t);
  const emCasa = t.historico.some((h) => h.s === m.semana - 1 && h.casa), { publico } = t.mods ?? {};
  t.mods = publico && !emCasa && m.semana > 1 ? { publico } : {}; // o que chama gente ao estádio espera até haver jogo em casa
  t.agenda = { usadas: 0, feitas: [], total: agendaDa(m.semana) }; t.assuntos = []; t.extrato = []; t.pronto = false; sortearImprevisto(m, t, c);
  const serve = (a) => (!a.de || m.temporada >= a.de) && (!a.ate || m.temporada <= a.ate) && cabe(a, c) && (!a.se || a.se(c)); // de e ate: assuntos que só existem em certa época
  const guarda = (a, alvo) => (a.id === 'gigante' ? { rival: c.rival } : a.alvo === 'comissao' ? { quem: t.comissao[alvo.id].id, paga: t.comissao[alvo.id].salario } : a.alvo === 'garoto' ? { nome: alvo.nome, vale: alvo.vale } : a.alvo === 'obra' ? { obra: alvo.obra, custo: alvo.custo } : null); // o que o texto vai citar, do jeito que está hoje
  const chega = (a, alvo = null) => { t.assuntos.push({ id: a.id, alvo: alvo?.id ?? null, escolha: null, resultado: null, ...guarda(a, alvo) }); t.vistos[a.id] = { n: (t.vistos[a.id]?.n ?? 0) + 1, s: hoje }; };
  // primeiro, o que foi deixado para depois e venceu nesta semana (no máximo 2 por vez). O que depende de jogo em casa espera por um
  const vencidos = t.agendados.filter((x) => x.s <= hoje && serve(porId[x.id])).slice(0, 2);
  t.agendados = t.agendados.filter((x) => !vencidos.includes(x)); for (const x of vencidos) if (!t.assuntos.some((y) => y.id === x.id)) chega(porId[x.id]);
  const quantos = m.semana === 1 ? 2 : m.semana === SEMANAS ? 2 : inteiro(t, 3, 4); // na semana 1 já há técnico, patrocínio e meta para escolher
  const podem = embaralhar(t, ASSUNTOS.filter((a) => {
    if (a.so || t.assuntos.some((x) => x.id === a.id) || t.agendados.some((x) => x.id === a.id)) return false;
    const v = t.vistos[a.id]; if (v && (v.n >= (a.max ?? 99) || hoje - v.s < (a.cada ?? 4))) return false;
    return serve(a);
  })).sort((a, b) => (b.id === 'gigante') - (a.id === 'gigante') || temCondicao(b) - temCondicao(a));
  let comCondicao = 0;
  for (const a of podem) {
    if (t.assuntos.length >= quantos) break;
    if (temCondicao(a) && comCondicao >= 2) continue;
    const alvo = a.alvo ? alvoPara(m, t, a.alvo) : null; if (a.alvo && !alvo) continue;
    if (alvo && t.assuntos.some((x) => x.alvo === alvo.id)) continue;
    if (temCondicao(a)) comCondicao++;
    chega(a, alvo);
  }
  t.assuntos = embaralhar(t, t.assuntos);
}

export function aplicar(t, ef, titulo, alvoId) {
  if (!ef) return;
  if (ef.caixa) lancar(t, titulo, ef.caixa, 'decisao');
  if (ef.torcida) mexerTorcida(t, ef.torcida);
  if (ef.moral) t.moral = limitar(t.moral + ef.moral, 5, 100);
  if (ef.conselho) t.conselho = limitar(t.conselho + ef.conselho, 1, 100);
  if (ef.gramado) t.gramado = limitar(t.gramado + ef.gramado, 5, 100);
  if (ef.energia) for (const j of t.elenco) j.energia = limitar(j.energia + ef.energia, 20, 100);
  if (ef.publico) t.mods.publico = (t.mods.publico ?? 1) * ef.publico;
  if (ef.forca) t.mods.forca = (t.mods.forca ?? 0) + ef.forca;
  if (ef.semanal) t.semanais.push({ ...ef.semanal });
  if (ef.marca) mexerMarca(t, ef.marca);
  if (ef.obra) { const o = t.obras.find((x) => x.id === alvoId); if (o) { const falta = o.parcela * o.faltam, antes = o.faltam; o.faltam = Math.max(1, o.faltam + ef.obra); o.semanas += o.faltam - antes; o.parcela = Math.ceil(falta / o.faltam / 100) * 100; } } // semanas a mais ou a menos; o total a pagar é o mesmo
  if (ef.camisa) t.mods.camisa = (t.mods.camisa ?? 1) * ef.camisa; // multiplica a venda desta semana
  if (ef.desconto) t.mods.desconto = ef.desconto;
  if (ef.estoque && t.camisa) t.camisa.estoque = Math.round(t.camisa.estoque * (1 + ef.estoque));
  if (ef.vem) t.base.vem += ef.vem; // garotos que chegam à base na próxima virada
  if (ef.turma) for (const l of t.base.garotos) l[6] = Math.min(92, Math.max(l[3], l[6] + ef.turma));
  if (ef.garoto) t.base.garotos = t.base.garotos.flatMap((l) => { if (l[0] !== alvoId) return [l]; if (ef.garoto.sai || ef.garoto.vende) return []; const x = [...l]; x[6] = Math.min(92, Math.max(x[3], x[6] + (ef.garoto.pot ?? 0))); return [x]; });
  if (ef.tecnico?.salario) t.tecnico.salario = Math.round(t.tecnico.salario * (1 + ef.tecnico.salario) / 50) * 50;
  if (ef.tecnico?.sai) t.tecnico = { ...INTERINO, desde: -9 };
  if (ef.mando) t.mods.mando = true;
  if (ef.clima) t.mods.clima = ef.clima;
  if (ef.seguro) t.seguro = Math.max(t.seguro ?? 0, ef.seguro);
  if (ef.membro && t.comissao[alvoId]) { if (ef.membro.sai) t.comissao[alvoId] = null; else t.comissao[alvoId].salario = Math.round(t.comissao[alvoId].salario * (1 + ef.membro.salario) / 50) * 50; }
  const j = t.elenco.find((x) => x.id === alvoId);
  if (ef.alvo && j) {
    if (ef.alvo.forca) { j.forca = Math.min(92, j.forca + ef.alvo.forca); j.pot = Math.max(j.pot, j.forca); }
    if (ef.alvo.energia) j.energia = limitar(j.energia + ef.alvo.energia, 20, 100);
    if (ef.alvo.fase) j.fase = ef.alvo.fase;
    if (ef.alvo.salario) j.salario = Math.round(j.salario * (1 + ef.alvo.salario) / 50) * 50;
  }
}
// Um assunto que aumenta o salário do jogador também entra na história dele.
function aplicarAssunto(m, t, ef, titulo, alvo) { aplicar(t, ef, titulo, alvo); const j = ef?.alvo?.salario && t.elenco.find((x) => x.id === alvo); if (j) novoSalario(m, j); }
const agendar = (m, t, d) => { if (d && !t.agendados.some((x) => x.id === d.id)) t.agendados.push({ id: d.id, s: agora(m) + d.em }); };
export const agendaTotal = (t) => t.agenda.total ?? AGENDA, agendaLivre = (t) => agendaTotal(t) - t.agenda.usadas;
// Gasta um espaço da agenda. Com chave, o mesmo tema na mesma semana só gasta uma vez (cobrir de novo o mesmo leilão, por exemplo).
export function usarAgenda(t, chave = null) {
  if (chave && t.agenda.feitas.includes(chave)) return true;
  if (agendaLivre(t) < 1) return false;
  t.agenda.usadas++; if (chave) t.agenda.feitas.push(chave); return true;
}
export const temAgenda = (t, chave) => agendaLivre(t) > 0 || (!!chave && t.agenda.feitas.includes(chave));

export function decidir(m, t, i, o) {
  const a = t.assuntos[i], op = a && porId[a.id].opcoes[o]; if (!op || a.escolha !== null || !usarAgenda(t)) return false;
  resolver(m, t, a, o); return true;
}
function resolver(m, t, a, o) {
  const op = porId[a.id].opcoes[o], titulo = assunto(m, t, a).titulo;
  a.escolha = o; aplicarAssunto(m, t, valores(t, a, op.ef), titulo, a.alvo); agendar(m, t, op.depois);
  if (op.sorte) {
    let r = sorteio(t); const s = op.sorte.find((x) => (r -= x.p) <= 0) ?? op.sorte[op.sorte.length - 1];
    const p = palavras(m, t); a.efeito = valores(t, a, s.ef);
    if (s.ef.tecnico?.sai) { // quem leva paga a multa do contrato
      a.efeito.caixa = multaDe(t.tecnico); const para = levar(m, t); if (para) { p.Outro = com('O', para); noticia(m, `${nome(para)} paga a multa e tira ${t.tecnico.nome} ${com('do', t.id)}.`, [para, t.id]); }
    }
    a.resultado = trocar(s.texto, p); aplicarAssunto(m, t, a.efeito, titulo, a.alvo); agendar(m, t, s.depois);
  }
}
// O que ficou sem resposta segue sozinho: pela opção de resultado incerto (adiar) ou, se o assunto não tem uma, pelo preço de ignorar.
// Devolve o que o resultado da semana conta ao presidente.
export function fecharMesa(m, t) {
  const v = [], tem = (ef) => ef && Object.keys(ef).length > 0;
  for (const a of t.assuntos) if (a.escolha === null) {
    const d = porId[a.id], o = d.opcoes.findIndex((x) => x.adiar), { titulo, opcoes } = assunto(m, t, a);
    if (o >= 0) { resolver(m, t, a, o); v.push({ titulo, opcao: opcoes[o].t, resultado: a.resultado, efs: [opcoes[o].ef, a.efeito].filter(tem) }); continue; }
    const ef = valores(t, a, d.ignorar); aplicarAssunto(m, t, ef, titulo, a.alvo); agendar(m, t, d.ignorarDepois); a.escolha = -1; if (tem(ef)) v.push({ titulo, efs: [ef], ...(d.ignorarDepois ? { volta: true } : {}) });
  }
  return v;
}

// ---------- iniciativas: o que o presidente resolve por conta própria, uma vez por semana cada ----------
// onde: 'casa' ou 'fora': só existe em semana com jogo em casa (ou fora). Nas outras semanas nem aparece.
export const INICIATIVAS = [
  { id: 'divulgar', nome: 'Divulgar o jogo', texto: 'Mídia local, carro de som e redes.', ef: { caixa: -5000, publico: 1.22 }, onde: 'casa' },
  { id: 'aviao', nome: 'Viajar de avião', texto: 'O time chega descansado.', ef: { caixa: -14000, energia: 7, moral: 1 }, onde: 'fora' },
  { id: 'gramado', nome: 'Cuidar do gramado', texto: 'Manutenção além da rotina.', ef: { caixa: -6000, gramado: 16 }, onde: 'casa' },
  { id: 'conversa', nome: 'Reunir o elenco', texto: 'Conversa de presidente, porta fechada.', ef: { moral: 3 } },
  { id: 'bairro', nome: 'Ação no bairro', texto: 'Presença do clube fora do estádio.', ef: { caixa: -4500, torcida: 0.018 } },
  { id: 'conselheiros', nome: 'Almoço com o conselho', texto: 'Prestação de contas entre a salada e a sobremesa.', ef: { caixa: -1500, conselho: 2 } },
];
export function iniciativas(m, t) {
  const jogos = jogosDaSemana(m, t.id), { k } = econ(t);
  return INICIATIVAS.filter((i) => !i.onde || jogoDe(jogos, i.onde)).map((i) => ({ id: i.id, nome: i.nome, texto: i.texto, jogo: jogoDe(jogos, i.onde), ef: comK(i.ef, k), feita: t.agenda.feitas.includes(i.id) }));
}
export function tomarIniciativa(m, t, id) {
  const i = iniciativas(m, t).find((x) => x.id === id);
  if (!i || i.feita || !usarAgenda(t, id)) return false;
  aplicar(t, i.ef, i.nome); return true;
}
export function mudarPreco(t, preco) {
  preco = limitar(Math.round(preco), 5, econ(t).ingresso * 4);
  if (preco === t.preco || !usarAgenda(t, 'preco')) return false;
  t.preco = preco; return true;
}
