// O Mercado: o relatório do olheiro, leilões, busca de reforço, propostas e o jornal. O mercado é o mesmo para todos os presidentes.
import { esc, num, reais, plural, clube, nomeDe, comNome, idade, teto, comparar, seletor, seDerCerto, noAno, avisosDe, baixa, ela, anosDoTecnico, notasPorExtenso, linhaJogador } from './base.js';
import { escudo } from './desenhos.js';
import { pendentes } from './mesa.js';
import { listaDeSaidas } from './saidas.js';
import { abaOlheiro, indicado, naOferta, naProposta, naPropostaDeles, olheiroDo } from './olheiro.js';
import { ELENCO_MAX, SEMANAS, ANO0 } from '../motor/regras.js';
import { ligaDe, nomeDaLiga } from '../motor/liga.js';
import { tecnico } from '../motor/treinadores.js';
import { ehReal } from '../motor/jogadores.js';
import { contratoNovo } from '../motor/mercado.js';

const PARTES = [['olheiro', 'Olheiro'], ['leiloes', 'Leilões'], ['procurar', 'Busca'], ['propostas', 'Propostas'], ['jornal', 'Jornal']];
// Só quem existe de verdade tem aviso na ficha. Sem origem: veio de uma carreira salva com a lista antiga.
export const deOnde = (j) => (j.origem ? ` Jogador de verdade: em ${j.origem.ano}, estava ${comNome('no', j.origem.clube)}.` : ehReal(j) ? ' Jogador de verdade.' : '');
const tagDoAno = (j) => (j.jogos ? `<span class="tag">${noAno(j)}${j.ass ? `, ${plural(j.ass, 'assistência', 'assistências')}` : ''} no ano</span>` : '');
const doClube = (id) => (id ? comNome('do', id) : 'sem clube');

export function mercado(v, { parte = 'leiloes', filtro, achados }) {
  const e = v.eu, n = pendentes(v), corpo = { olheiro: abaOlheiro, leiloes, procurar: () => procurar(v, filtro, achados), propostas, jornal }[parte](v);
  return `<h1 class="titulo">Mercado</h1><div class="abas5 soltas" role="group" aria-label="Partes do mercado">${PARTES.map(([i, t]) => `<button type="button" id="mercado-${i}" ${i === parte ? 'aria-current="true"' : ''}>${t}${i === 'propostas' && n ? `<i class="bolinha" aria-label="${n} para responder">${n}</i>` : ''}</button>`).join('')}</div>
<p class="nota">Caixa livre: <b>${reais(e.livre)}</b>${e.reservado ? ` (${reais(e.reservado)} presos em ofertas e propostas)` : ''}. Elenco: ${e.elenco.length} de ${ELENCO_MAX}. ${ela(e) ? 'A técnica' : 'O técnico'} pede reforço para ${{ GOL: 'o gol', DEF: 'a defesa', MEI: 'o meio-campo', ATA: 'o ataque' }[e.pede]}.</p>${corpo}`;
}

function leiloes(v) {
  const regra = '<p class="nota">Cada clube manda uma oferta só por jogador, sem ver as outras. Na virada da semana, a maior leva. O dinheiro fica reservado e volta para o caixa se você perder.</p>';
  if (!v.lotes.length) return `${regra}<p class="dica">Nenhum leilão aberto. Toda semana aparecem jogadores novos.</p>`;
  const ordem = [...v.lotes].sort((a, b) => !!b.minha - !!a.minha || b.meu - a.meu || !!a.nao - !!b.nao || b.humano - a.humano || b.j.forca - a.j.forca);
  return `${regra}<ul class="lotes">${ordem.map((l) => lote(v, l)).join('')}</ul>`;
}
function lote(v, l) {
  const chegaram = v.presidentes.length < 2 ? 'Os outros clubes respondem na virada.' : l.chegaram ? `${l.chegaram === 1 ? 'Chegou 1 oferta fechada' : `Chegaram ${l.chegaram} ofertas fechadas`}.` : 'Nenhuma oferta até agora.';
  return `<li class="${l.minha ? 'minha' : ''}"><div class="linha3">${linhaJogador(l.j, `, ${doClube(l.de)}`)}<span class="dados"><small>${l.minha ? 'sua oferta' : 'oferta mínima'}</small><strong>${reais(l.minha ?? l.min)}</strong></span></div>
<p class="tags">${indicado(v, l.j.id)}${comparar(v.eu, l.j)}${avisosDe(l.j)}${tagDoAno(l.j)}<span class="tag">vale ${reais(l.j.valor)}</span><span class="tag">pede ${reais(l.j.salario)}/semana</span>${teto(l.j) ? `<span class="tag bom">${teto(l.j)}</span>` : ''}${l.humano ? '<span class="tag risco">de outro presidente</span>' : ''}<span class="tag">fecha ${l.faltam > 0 ? 'na próxima semana' : 'nesta semana'}</span></p>
${l.meu ? `<p class="situacao">Você está vendendo. ${chegaram}</p>${l.chegaram || v.eu.pronto ? '' : `<button type="button" data-acao="retirar-anuncio" data-id="${l.id}">Tirar do leilão</button>`}` : l.minha ? `<p class="situacao bom">Oferta enviada. O resultado sai na virada ${l.faltam > 0 ? 'da próxima semana' : 'da semana'}.</p>` : l.nao || v.eu.pronto ? `<p class="situacao">${esc(l.nao ?? 'A sua semana está encerrada.')}</p>` : `<button type="button" class="grande" data-acao="fazer-oferta" data-id="${l.id}">Fazer a minha oferta</button>`}</li>`;
}
const FICA = '<p class="dica">Quem chega só pode ser vendido ou emprestado depois de um ano no clube.</p>'; // regras.js, ANO_DE_CLUBE
export function janelaOferta(v, l, valor) {
  const vale = Math.max(l.min, l.j.valor), op = [[l.min, 'Mínima'], [vale, 'Valor de mercado'], [Math.round(vale * 1.2 / 100) * 100, '20% acima']].filter(([x], i, t) => t.findIndex((y) => y[0] === x) === i);
  return `<h2>Oferta por ${esc(l.j.nome)}</h2><p>${l.j.pos}, força ${l.j.forca}, ${idade(l.j)}. Vale ${reais(l.j.valor)} no mercado.</p>${seletor(valor, 'valor', 'a oferta')}
<div class="chips ofertas" role="group" aria-label="Valores prontos">${op.map(([x, t], i) => `<button type="button" data-acao="oferta-${['minima', 'mercado', 'alta'][t === 'Mínima' ? 0 : t === '20% acima' ? 2 : 1]}" data-v="${x}" ${x === valor ? 'aria-current="true"' : ''}>${t}<small>${reais(x)}</small></button>`).join('')}</div>${naOferta(v, l, valor)}
<p class="dica">É uma oferta só: depois de enviada, não muda nem volta. ${v.presidentes.length < 2 ? 'Os outros clubes' : 'Os outros presidentes e clubes'} não ficam sabendo do valor. Caixa livre: ${reais(v.eu.livre)}.</p>${seDerCerto(v.eu, valor, l.j.salario)}${FICA}<button type="button" class="grande" data-acao="confirmar-oferta" ${valor > v.eu.livre ? 'disabled' : ''}>Enviar oferta de ${reais(valor)}</button><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}

// ---------- busca ----------
export const FILTRO = { setor: null, onde: 'todos', ordem: 'forca', cabe: true };
function procurar(v, f = FILTRO, achados) {
  const op = (l, atual) => l.map(([k, t]) => `<option value="${k}" ${k === atual ? 'selected' : ''}>${t}</option>`).join('');
  return `<div class="chips" role="group" aria-label="Setor">${[[null, 'Todos'], ['GOL', 'Goleiro'], ['DEF', 'Defesa'], ['MEI', 'Meio'], ['ATA', 'Ataque']].map(([k, t]) => `<button type="button" data-acao="filtro-${(k ?? 'todos').toLowerCase()}" data-setor="${k ?? ''}" ${k === f.setor ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div>
<div class="filtros"><label>Onde<select id="filtro-onde">${op([['todos', 'Todos os clubes'], ['livres', 'Sem clube'], ...(v.presidentes.length > 1 ? [['presidentes', 'Outros presidentes']] : []), ['D', 'Série D'], ['C', 'Série C'], ['B', 'Série B'], ['A', 'Série A']], f.onde)}</select></label><label>Ordem<select id="filtro-ordem">${op([['forca', 'Mais fortes'], ['preco', 'Mais baratos'], ['promessa', 'Promessas'], ['idade', 'Mais novos']], f.ordem)}</select></label></div>
<label class="caber"><input type="checkbox" id="filtro-cabe" ${f.cabe ? 'checked' : ''}> Só quem cabe no caixa livre</label>
${!achados ? '<p class="dica">Procurando...</p>' : achados.length ? `<ul class="lista achados">${achados.map((j) => `<li><button type="button" data-acao="ver-jogador" data-jog="${j.id}">${linhaJogador(j, `, ${doClube(j.clube)}`)}<span class="dados"><strong>${reais(j.valor)}</strong><small>${reais(j.salario)}/sem.</small></span><span class="tags">${indicado(v, j.id)}${comparar(v.eu, j)}${avisosDe(j)}${tagDoAno(j)}${j.pede ? `<span class="tag">aceitam perto de ${reais(j.pede)}</span>` : ''}${j.titular && !j.pede ? '<span class="tag">titular lá</span>' : ''}${j.aluga ? '<span class="tag bom">aceita alugar</span>' : ''}${j.humano ? '<span class="tag risco">de outro presidente</span>' : ''}${teto(j) ? `<span class="tag bom">${teto(j)}</span>` : ''}</span></button></li>`).join('')}</ul><p class="nota">${achados.length === 40 ? 'Só os 40 primeiros aparecem. ' : ''}A lista mostra quem aceita jogar na Série ${v.eu.div} e pode ser liberado.</p>` : '<p class="dica">Ninguém com esse filtro. Tente outro setor ou desmarque a caixa acima.</p>'}`;
}
// Janela de negociação: comprar, alugar ou contratar quem está sem clube.
export function janelaNegocio(v, n, { tipo, valor }) {
  const j = n.j, e = v.eu, compra = tipo === 'compra', nao = !n.clube ? n.naoCompra : compra ? n.naoCompra : n.naoAluga, livre = v.livres.find((x) => x.id === j.id);
  const topo = `<div class="cabeca"><h2>${esc(j.nome)}</h2><p>${j.pos}, ${idade(j)}, força ${j.forca}. ${n.clube ? `Joga ${comNome('no', n.clube)}, com contrato até ${j.fim}.` : 'Está sem clube.'}${deOnde(j)}</p></div><p class="tags centro">${comparar(e, j)}${avisosDe(j)}${tagDoAno(j)}${teto(j) ? `<span class="tag bom">${teto(j)}</span>` : ''}<span class="tag">vale ${reais(n.valor)}</span><span class="tag">${reais(j.salario)} por semana</span></p>`;
  const fim = '<button type="button" class="texto" id="btn-cancelar">Voltar</button>';
  if (!n.clube) return `${topo}<p>Assina na hora, com contrato até ${contratoNovo(j, v.temporada)}. As luvas saem do caixa hoje.</p>${livre && !livre.nao && !e.pronto ? seDerCerto(e, livre.luvas, j.salario) : ''}${FICA}${livre && !livre.nao && !e.pronto ? `<button type="button" class="grande" data-acao="assinar-livre" data-jog="${j.id}">Contratar: ${reais(livre.luvas)} de luvas</button>` : `<p class="dica">${esc(livre?.nao ?? 'Não dá para contratar agora.')}</p>`}${fim}`;
  const dica = compra ? `O preço de mercado é ${reais(n.valor)}. Titular costuma custar mais; reserva, menos.` : `O aluguel vai até o fim da temporada e você paga o salário. A taxa costuma ficar perto de ${reais(n.aluguel)}.`;
  return `${topo}<div class="chips dois" role="group" aria-label="Tipo de proposta"><button type="button" data-acao="tipo-compra" ${compra ? 'aria-current="true"' : ''}>Comprar</button><button type="button" data-acao="tipo-aluguel" ${compra ? '' : 'aria-current="true"'}>Alugar</button></div>
${nao || e.pronto ? `<p class="dica">${esc(nao ?? 'A sua semana está encerrada.')}</p>` : `${seletor(valor, 'valor', 'a proposta')}${naProposta(v, n, tipo, valor)}<p class="dica">${dica} ${n.humano ? 'Quem responde é o outro presidente.' : 'O clube responde na virada da semana.'} Caixa livre: ${reais(n.livre)}.</p>${seDerCerto(e, valor, j.salario)}${compra ? FICA : ''}<button type="button" class="grande" data-acao="mandar-proposta" ${valor > n.livre ? 'disabled' : ''}>Propor ${reais(valor)}</button>`}${fim}`;
}

// ---------- propostas ----------
function propostas(v) {
  const e = v.eu, minhas = v.propostas.filter((p) => p.minha), deles = v.propostas.filter((p) => !p.minha), trava = e.pronto ? 'disabled' : '';
  const quem = (id) => `${nomeDe(id)}${v.presidentes.some((p) => p.clube === id) ? ' (presidente)' : ''}`;
  const verbo = (p) => (p.tipo === 'compra' ? '' : ' de aluguel');
  const card = (p, txt, botoes) => `<li><div class="linha3">${linhaJogador(p.j, `, vale ${reais(p.j.valor)}`)}<span class="dados"><small>${p.estado === 'contra' ? 'pedido' : 'oferta'}${verbo(p)}</small><strong>${reais(p.estado === 'contra' ? p.pede : p.valor)}</strong></span></div><p class="situacao">${txt}</p>${botoes}</li>`;
  const limite = (p) => (p.faltam <= 0 ? 'Vale só até o fim desta semana.' : `Vale por mais ${plural(p.faltam, 'semana', 'semanas')}.`);
  return `<h2>Querem os seus jogadores</h2>${deles.length ? `<ul class="lotes">${deles.map((p) => (p.estado === 'aberta' ? card(p, `${quem(p.de)} quer ${p.tipo === 'compra' ? 'comprar' : 'alugar até o fim da temporada'}. ${e.titulares.includes(p.j.id) ? 'Ele é titular. ' : ''}${limite(p)}`, `${naPropostaDeles(v, p)}<div class="acao tripla"><button type="button" class="grande" data-acao="aceitar-proposta" data-id="${p.id}" ${trava}>Aceitar</button><button type="button" data-acao="pedir-mais" data-id="${p.id}" ${trava}>Pedir mais</button><button type="button" data-acao="recusar-proposta" data-id="${p.id}" ${trava}>Recusar</button></div>`) : card(p, `Você pediu mais. Falta ${quem(p.de)} responder.`, ''))).join('')}</ul>` : '<p class="dica">Nenhuma proposta pelos seus jogadores agora.</p>'}
${listaDeSaidas(v)}
<h2>Você quer contratar</h2>${minhas.length ? `<ul class="lotes">${minhas.map((p) => (p.estado === 'contra' ? card(p, `${quem(p.para)} não aceitou ${reais(p.valor)} e pediu este valor. ${limite(p)}`, `<div class="acao dupla"><button type="button" class="grande" data-acao="pagar-pedido" data-id="${p.id}" ${trava}>Pagar ${reais(p.pede)}</button><button type="button" data-acao="desistir-proposta" data-id="${p.id}" ${trava}>Desistir</button></div>`) : card(p, `Esperando ${quem(p.para)}. ${p.humano ? limite(p) : 'A resposta chega na virada da semana.'}`, `<button type="button" data-acao="desistir-proposta" data-id="${p.id}" ${trava}>Desistir</button>`))).join('')}</ul>` : '<p class="dica">Você não tem proposta na mesa. Veja a Busca ou o relatório do olheiro.</p>'}`;
}
export const janelaPedir = (v, p, valor) => `<h2>Quanto você quer por ${esc(p.j.nome)}?</h2><p>${nomeDe(p.de)} ofereceu ${reais(p.valor)}. O preço de mercado é ${reais(p.j.valor)}.</p>${seletor(valor, 'valor', 'o pedido')}${p.palpite?.pede ? `<p class="situacao olho">${olheiroDo(v.eu).chama} acha que eles chegam a ${reais(p.palpite.pede)}.</p>` : ''}<p class="dica">Pedir muito acima da oferta costuma acabar com a conversa.</p><button type="button" class="grande" data-acao="confirmar-pedido">Pedir ${reais(valor)}</button><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;

function jornal(v) {
  if (!v.noticias.length) return '<p class="dica">O jornal ainda não tem notícia. Volte depois da primeira rodada.</p>';
  const por = new Map(); for (const n of v.noticias) por.set(n.s, [...(por.get(n.s) ?? []), n]);
  const data = (s) => { const a = ANO0 + Math.floor((s - 1) / SEMANAS), w = ((s - 1) % SEMANAS) + 1; return `${s === v.agora ? 'Nesta semana' : `Semana ${w}`}${a !== v.temporada ? ` de ${a}` : ''}`; };
  return [...por].map(([s, l]) => `<h2>${data(s)}</h2><ul class="avisos">${l.map((n) => `<li class="${n.c.includes(v.eu.id) ? 'nosso' : ''}">${esc(n.txt)}</li>`).join('')}</ul>`).join('');
}

// ---------- elenco de outro clube ----------
export function janelaClube(v, c) {
  const d = clube(c.id), k = ligaDe(v, c.id), l = v.ligas[k].tab[c.id];
  return `<div class="cabeca">${escudo(d, 56)}<h2>${esc(d.nome)}</h2><p>${[`${esc(d.cidade)}, ${d.uf}`, nomeDaLiga(k), l.j ? `${l.p} pontos em ${plural(l.j, 'jogo', 'jogos')}` : ''].filter(Boolean).join('. ')}.${c.humano ? ` Tem presidente${c.presidente ? `: ${esc(c.presidente)}` : ''}. Estádio para ${num(c.lugares)} pessoas, marca ${c.marca} de 100.` : ''}</p>${c.tecnico ? `<p><b>${tecnico(c.tecnico.id)?.f ? 'Técnica' : 'Técnico'}: ${esc(c.tecnico.nome)}</b>${anosDoTecnico(c.tecnico, v.temporada) ? `, ${anosDoTecnico(c.tecnico, v.temporada)}` : ''}. ${notasPorExtenso(c.tecnico)}.</p>` : ''}</div>
<ul class="lista achados">${c.elenco.map((j) => `<li><button type="button" data-acao="ver-jogador" data-jog="${j.id}" ${c.id === v.eu.id ? 'disabled' : ''}>${linhaJogador(j, `, contrato até ${j.fim}`)}<span class="dados"><strong>${reais(j.valor)}</strong><small class="${baixa(j) || j.para ? 'ruim' : ''}">${j.lesao ? `fora ${j.lesao} sem.` : j.suspenso ? 'suspenso' : j.para ? 'para no fim do ano' : j.titular ? 'titular' : j.leilao ? 'em leilão' : j.emp ? 'emprestado' : j.vitrine ? 'para alugar' : ''}</small></span>${j.jogos || j.lesao ? `<span class="rodape">${j.jogos ? `<small>${noAno(j)} no ano</small>` : ''}${j.lesao ? `<small class="ruim">${esc(baixa(j))}</small>` : ''}</span>` : ''}</button></li>`).join('')}</ul><button type="button" class="texto" id="btn-cancelar">Fechar</button>`;
}
