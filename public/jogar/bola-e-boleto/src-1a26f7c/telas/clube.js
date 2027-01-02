// Elenco, Tabela, Dinheiro e Clube.
import { esc, num, reais, plural, barra, forma, clube, nomeDe, comNome, idade, teto, setorDe, NOME_SETOR, FASE, baixa, noAno, semanas, jogoDoPais, etiquetasDaComissao, ela, perfil, ESTILO, linhaJogador, sobraOuFalta, seletor } from './base.js';
import { escudo } from './desenhos.js';
import { desenho, abaEstadio, abaCT, abaMarca, cartaoDoPublico } from './estrutura.js';
import { listaDeSaidas } from './saidas.js';
import { carreira } from './inicio.js';
import { deOnde } from './mercado.js';
import { noJogador } from './olheiro.js';
import { classificar, vencedor, ligaDe } from '../motor/liga.js';
import { lesaoDe } from '../motor/corpo.js';
import { PAPEIS, membro } from '../dados/comissao.js';
import { publicoEsperado } from '../motor/financas.js';
import { paraAdiantar, DESCONTO } from '../motor/gestao.js';
import { resumo } from '../motor/historico.js';
import { PRECO_DE_SAIDA, quando } from '../motor/mercado.js';
import { COPA_FASES, COPA_PREMIO, COPA_SEMANAS, RODADAS, SEMANAS, ANO0, TORCIDA_ESPERADA } from '../motor/regras.js';
import { fama } from '../dados/estrutura.js';

// ---------- elenco ----------
const ORDENS = { posicao: ['Posição', null], forca: ['Força', (a, b) => b.forca - a.forca], energia: ['Energia', (a, b) => a.energia - b.energia], salario: ['Salário', (a, b) => b.salario - a.salario], contrato: ['Contrato', (a, b) => !!a.emp - !!b.emp || a.fim - b.fim || b.forca - a.forca], gols: ['Gols', (a, b) => b.gols - a.gols || b.ass - a.ass] };
export function elenco(v, ordem = 'posicao') {
  const e = v.eu, n = e.elenco.length, media = (f) => (e.elenco.reduce((s, j) => s + f(j), 0) / n).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), vencem = e.elenco.filter((j) => j.fim === v.temporada && !j.emp).length;
  const linha = (j) => `<li class="${e.titulares.includes(j.id) ? 'titular' : ''}"><button type="button" data-acao="abrir-jogador" data-jog="${j.id}">${linhaJogador(j)}<span class="dados">${j.lesao ? `<b class="ruim">Fora ${j.lesao} sem.</b>` : j.suspenso ? '<b class="ruim">Suspenso</b>' : `<small>energia ${Math.round(j.energia)}</small>${barra(j.energia, 100, j.energia < 60 ? 'baixa' : '')}`}</span>
<span class="rodape"><small>${reais(j.salario)}/sem.</small><small class="${j.fim === v.temporada && !j.emp ? 'ruim' : ''}">${j.emp ? `emprestado ${comNome('pelo', j.emp)}` : `contrato até ${j.fim}`}</small>${j.jogos ? `<small>${noAno(j)}</small>` : ''}${j.lesao ? `<small class="ruim">${lesaoDe(j).nome}</small>` : ''}${j.fase ? `<small class="${j.fase > 0 ? 'bom' : 'ruim'}">${FASE[j.fase]}</small>` : ''}${j.para ? '<small class="ruim">para no fim do ano</small>' : ''}${j.lote ? '<small class="ruim">em leilão</small>' : j.vitrine ? '<small>oferecido para aluguel</small>' : ''}</span></button></li>`;
  const f = ORDENS[ordem]?.[1], fora = e.elenco.filter((j) => baixa(j)), t = e.treino, p = membro(e.comissao.preparador?.id);
  return `<h1 class="titulo">Elenco</h1><ul class="numeros"><li><strong>${media((j) => j.forca)}</strong><span>força média</span></li><li><strong>${n}</strong><span>jogadores</span></li><li><strong>${reais(e.financas.folha$)}</strong><span>folha semanal</span></li></ul>
<p class="nota">${esc(e.tecnico.nome)} deve ir de ${e.formacao}. A escalação é decisão ${ela(e) ? 'dela' : 'dele'}. A faixa laranja marca os prováveis titulares. Toque em um jogador para ver a história dele no clube, renovar, vender ou alugar.${p && t?.carga ? ` Treino desta semana: carga ${t.carga}, por conta de ${esc(p.nome)}.` : ''}</p>
${fora.length ? `<p class="dica">Fora do próximo jogo: ${fora.map((j) => `${esc(j.nome)} (${esc(baixa(j))})`).join('; ')}.</p>` : ''}
${vencem ? `<p class="dica">${vencem === 1 ? 'Um contrato acaba' : `${vencem} contratos acabam`} no fim desta temporada. Quem não renovar sai de graça.</p>` : ''}
${listaDeSaidas(v)}${e.saidas.length ? '<h2>Todo o elenco</h2>' : ''}<div class="chips tres" role="group" aria-label="Ordenar o elenco">${Object.entries(ORDENS).map(([k, [t]]) => `<button type="button" id="ordem-${k}" ${k === ordem ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div>
${f ? `<ul class="lista toque">${[...e.elenco].sort(f).map(linha).join('')}</ul>` : ['GOL', 'DEF', 'MEI', 'ATA'].map((s) => `<h2>${NOME_SETOR[s]}</h2><ul class="lista toque">${e.elenco.filter((j) => setorDe(j) === s).sort((a, b) => b.forca - a.forca).map(linha).join('')}</ul>`).join('')}
${e.cedidos.length ? `<h2>Emprestados a outros clubes</h2><ul class="extrato">${e.cedidos.map((c) => `<li><span>${esc(c.nome)}, ${c.pos}, força ${c.forca}<small>${[noAno(c), baixa(c)].filter(Boolean).join('. ') || 'ainda não jogou'}</small></span><b>${nomeDe(c.para)}</b></li>`).join('')}</ul><p class="nota">Voltam no fim da temporada.</p>` : ''}`;
}
// O que ele fez aqui desde que chegou: quando veio, quanto custou, quanto ganhava e os números de cada temporada.
const VEIO = { compra: (h) => (h.de ? `Comprado ${comNome('do', h.de)}` : 'Comprado'), luvas: () => 'Estava sem clube', aluguel: (h) => `Emprestado ${comNome('pelo', h.de)}`, base: () => 'Subiu da base', antes: () => 'Já estava no clube quando você assumiu', registro: () => 'Chegou antes de o jogo guardar o histórico' };
const PAGOU = { compra: 'Preço pago', luvas: 'Luvas pagas', aluguel: 'Taxa do aluguel', registro: 'Quanto custou' }, SEM = '<i>sem registro</i>';
function historia(v, j) {
  const h = resumo(j, v.temporada, v.eu.div); if (!h) return '';
  const linha = (nome, valor, mais = '') => `<li><span>${nome}${mais ? `<small>${mais}</small>` : ''}</span><b>${valor}</b></li>`, chegou = h.via === 'antes' ? `antes d${h.s ? `a ${quando(h.s)}` : 'e você'}` : h.s ? quando(h.s) : SEM;
  const sabe = h.via !== 'registro' || h.s; // de quem já estava em uma carreira antiga, às vezes não se sabe nada
  const linhas = [linha('Chegada', chegou, VEIO[h.via](h)), PAGOU[h.via] && sabe && (h.pago !== null || h.via !== 'aluguel') && linha(PAGOU[h.via], h.pago === null ? SEM : reais(h.pago), h.pago !== null && !j.emp ? `Hoje vale ${reais(j.valor)}` : ''),
    sabe && linha(h.via === 'antes' ? 'Salário quando você assumiu' : 'Salário ao chegar', h.sal === null ? SEM : `${reais(h.sal)}/sem.`, h.sal !== null && h.sal !== j.salario ? `Hoje ganha ${reais(j.salario)}` : ''),
    ...h.ev.map(([s, sal, luvas]) => linha(luvas ? 'Renovou o contrato' : 'Teve aumento', `${reais(sal)}/sem.`, `${quando(s).replace(/^s/, 'S')}${luvas ? `, com ${reais(luvas)} de luvas` : ''}`))].filter(Boolean);
  const antes = h.ja[0] && !h.falta && h.s && quando(h.s).endsWith(v.temporada) ? `Em ${v.temporada}, antes de chegar, ele já tinha ${plural(h.ja[0], 'jogo', 'jogos')}${h.ja[1] ? ` e ${plural(h.ja[1], 'gol', 'gols')}` : ''}. Não entram na conta.` : h.falta && h.falta > (v.temporada - ANO0) * SEMANAS ? `Os números de ${v.temporada} contam a partir da ${quando(h.falta)}: antes disso o jogo não separava o que ele fez em cada clube.` : '';
  const anos = `<table class="tabela anos"><thead><tr><th class="esq">Ano</th><th>Jogos</th><th>Gols</th><th>Assist.</th><th>Força</th><th>Salário</th></tr></thead><tbody>${h.anos.map((x) => `<tr><td class="esq"><b>${x.ano}</b><small>${x.fora ? comNome('no', x.onde) : `Série ${x.onde}`}</small></td><td>${x.jogos}</td><td>${x.gols}</td><td>${x.ass}</td><td>${x.forca}</td><td>${reais(x.salario)}</td></tr>`).join('')}</tbody></table>`;
  return `<h3>História no clube</h3><ul class="numeros"><li><strong>${num(h.jogos)}</strong><span>${h.jogos === 1 ? 'jogo' : 'jogos'}</span></li><li><strong>${num(h.gols)}</strong><span>${h.gols === 1 ? 'gol' : 'gols'}</span></li><li><strong>${num(h.ass)}</strong><span>${h.ass === 1 ? 'assistência' : 'assistências'}</span></li></ul><ul class="extrato">${linhas.join('')}</ul>${antes ? `<p class="miudo">${antes}</p>` : ''}${h.anos.length > 1 ? `<details class="grupo" ${h.anos.length < 4 ? 'open' : ''}><summary>Ano a ano <small>${h.anos.length}</small></summary>${anos}</details>` : ''}`;
}
export function janelaJogador(v, j) {
  const e = v.eu, r = j.renova, trava = e.pronto, cheia = e.agenda.usadas >= e.agenda.total, olho = noJogador(v, j), preco = (f) => reais(Math.round(j.valor * f / 100) * 100);
  const partes = [`<div class="cabeca"><h2>${esc(j.nome)}</h2><p>${j.pos}, ${idade(j)}, força ${j.forca}${teto(j) ? `, ${teto(j)}` : ''}.${deOnde(j)}</p></div>
<ul class="numeros"><li><strong>${reais(j.valor)}</strong><span>valor</span></li><li><strong>${reais(j.salario)}</strong><span>por semana</span></li><li><strong>${j.fim}</strong><span>fim do contrato</span></li></ul>`];
  const ano = [plural(j.jogos, 'jogo', 'jogos'), (j.gols || j.pos !== 'GOL') && plural(j.gols, 'gol', 'gols'), j.ass && plural(j.ass, 'assistência', 'assistências'), j.amarelos && plural(j.amarelos, 'amarelo', 'amarelos')].filter(Boolean).join(', '), corpo = [
    j.lesao ? `Machucado: ${lesaoDe(j).nome}. Volta em ${semanas(j.lesao)}.` : j.suspenso ? 'Suspenso: não joga a próxima.' : `Energia ${Math.round(j.energia)} de 100.${j.fragil ? ' Voltou de lesão há pouco: o risco de sentir de novo é maior.' : ''}`,
    j.fase ? `Vive ${FASE[j.fase]}.` : '', j.para ? 'Avisou que para de jogar no fim do ano.' : j.risco ? `Aos ${Math.floor(j.idade)} anos, pode parar de jogar no fim da temporada.` : ''].filter(Boolean).join(' ');
  partes.push(`<p><b>Nesta temporada:</b> ${ano}. ${corpo}</p>${trava ? '' : olho.conselho}`, historia(v, j));
  if (trava) partes.push('<p class="dica">A sua semana está encerrada.</p>');
  else if (j.emp) partes.push(`<p class="dica">Emprestado ${comNome('pelo', j.emp)} até o fim da temporada. Não dá para vender nem renovar.</p>`);
  else if (j.lote) partes.push('<p class="dica">Está em leilão. Acompanhe no Mercado.</p>');
  else {
    if (r) partes.push(`<h3>Renovar até ${r.fim}</h3><p>Ele pede ${reais(r.salario)} por semana e ${reais(r.luvas)} de luvas.</p>${r.nao ? `<p class="dica">${esc(r.nao)}</p>` : `<button type="button" class="grande" data-acao="renovar" data-jog="${j.id}">Renovar contrato</button>`}`);
    if (j.naoVende) partes.push(`<p class="dica">Não dá para negociar. ${esc(j.naoVende)}</p>${j.naoSai ? '' : `<button type="button" class="perigo" data-acao="dispensar" data-jog="${j.id}">Dispensar: ${reais(j.rescisao)}</button>`}`);
    else partes.push(`<h3>Pôr em leilão</h3><p>Escolha o preço de saída. Barato atrai mais clubes.</p><div class="acao tripla">${Object.entries(PRECO_DE_SAIDA).map(([k, f]) => `<button type="button" data-acao="anunciar-${k}" data-jog="${j.id}" data-fator="${f}" ${cheia ? 'disabled' : ''}><b>${{ barato: 'Barato', justo: 'Justo', caro: 'Caro' }[k]}</b><small>${preco(f)}</small>${olho.chance(k)}</button>`).join('')}</div>
<h3>Outras saídas</h3>${j.vitrine ? '' : '<p>Oferecido para aluguel, ele pode sair já na virada da semana, até o fim da temporada. Quem recebe paga o salário.</p>'}<div class="acao dupla"><button type="button" data-acao="oferecer-aluguel" data-jog="${j.id}">${j.vitrine ? 'Não alugar mais' : 'Oferecer para aluguel'}</button><button type="button" class="perigo" data-acao="dispensar" data-jog="${j.id}">Dispensar: ${reais(j.rescisao)}</button></div>`);
  }
  return partes.join('') + '<button type="button" class="texto" id="btn-cancelar">Voltar</button>';
}

// ---------- tabela ----------
const SOBE = 'Os 2 primeiros sobem. Do 3º ao 6º, mata-mata por mais duas vagas. Os 4 últimos caem.', REGRA = { A: 'Quem somar mais pontos é o campeão. Os 4 últimos caem.', B: SOBE, C: SOBE, D: 'Os 4 primeiros de cada grupo fazem mata-mata com os do outro, e quem vence sobe. O título é da melhor campanha entre os quatro que subiram. Os 4 últimos dão lugar a outros clubes, menos os que têm presidente.' };
// qual: A, B, C, D1, D2 (os grupos da Série D) ou copa.
export function tabela(v, qual) {
  const d = qual[0] === 'D' ? 'D' : qual, gente = new Set(v.presidentes.map((p) => p.clube)), abas = `<h1 class="titulo">Campeonatos</h1><div class="abas5" role="group" aria-label="Campeonatos">${['A', 'B', 'C', 'D', 'copa'].map((x) => `<button type="button" id="liga-${x.toLowerCase()}" ${x === d ? 'aria-current="true"' : ''}>${x === 'copa' ? 'Copa' : 'Série ' + x}</button>`).join('')}</div>${d === 'D' ? `<div class="chips dois" role="group" aria-label="Grupos da Série D">${[1, 2].map((g) => `<button type="button" id="grupo-${g}" ${qual === 'D' + g ? 'aria-current="true"' : ''}>Grupo ${g}</button>`).join('')}</div>` : ''}`;
  if (d === 'copa') return abas + copa(v, gente);
  const lg = v.ligas[qual], ordem = classificar(lg.tab), n = ordem.length, arti = v.artilheiros[d], cor = (id) => (id === v.eu.id ? 'eu' : gente.has(id) ? 'gente' : '');
  const zona = (id, i) => (!lg.rodada ? '' : i >= n - 4 ? (d === 'D' && gente.has(id) ? '' : 'cai') : d === 'A' ? (i === 0 ? 'sobe' : '') : d === 'D' ? (i < 4 ? 'mata' : '') : i < 2 ? 'sobe' : i < 6 ? 'mata' : '');
  return `${abas}<p class="nota">${REGRA[d]} Rodada ${lg.rodada} de ${RODADAS}.${gente.size > 1 ? ' Em azul, os outros presidentes.' : ''} Toque em um clube para ver o elenco.</p>
<table class="tabela"><thead><tr><th></th><th class="esq">Clube</th><th>P</th><th>J</th><th>V</th><th>SG</th><th class="largo">Últimos</th></tr></thead><tbody>${ordem.map((id, i) => { const t = lg.tab[id], c = clube(id); return `<tr class="${cor(id)}"><td><span class="lugar ${zona(id, i)}">${i + 1}</span></td><td class="esq"><button type="button" class="nomeclube" data-acao="ver-clube" data-clube="${id}">${escudo(c, 20)}${esc(c.nome)}</button></td><td><b>${t.p}</b></td><td>${t.j}</td><td>${t.v}</td><td>${String(t.gp - t.gc).replace('-', '−')}</td><td class="largo">${forma(t.forma)}</td></tr>`; }).join('')}</tbody></table>
${v.mata?.[d] ? `<h2>Mata-mata do acesso</h2>${v.mata[d].map((c) => `<ul class="placares"><li><b>${nomeDe(c.melhor)} x ${nomeDe(c.pior)}${vencedor(c) ? `: passou ${nomeDe(vencedor(c))}` : ''}</b></li>${c.jogos.map((j) => jogoDoPais({ ...j, placar: `${j.gc} x ${j.gf}` }, cor(j.casa) || cor(j.fora))).join('')}</ul>`).join('')}` : ''}
${lg.ultima.length ? `<h2>Última rodada</h2><ul class="placares pais">${lg.ultima.map(([casa, fora, x, y, f]) => jogoDoPais({ casa, fora, placar: `${x} x ${y}`, f }, cor(casa) || cor(fora))).join('')}</ul>` : ''}
${arti.length ? `<h2>Artilheiros da Série ${d}</h2><ol class="arti">${arti.map((a) => `<li class="${cor(a.clube)}"><b>${a.gols}</b><span>${esc(a.nome)}<small>${nomeDe(a.clube)}</small></span></li>`).join('')}</ol>` : ''}`;
}
function copa(v, gente) {
  const c = v.copa, cor = (id) => (id === v.eu.id ? 'eu' : gente.has(id) ? 'gente' : ''), meu = (j) => gente.has(j.casa) || gente.has(j.fora), ordenar = (l) => [...l].sort((a, b) => (b.casa === v.eu.id || b.fora === v.eu.id) - (a.casa === v.eu.id || a.fora === v.eu.id) || meu(b) - meu(a));
  const jogo = (j, i, l) => jogoDoPais({ casa: j.casa, fora: j.fora, placar: j.v ? `${j.gc} x ${j.gf}${j.pen ? ` (${j.pen[0]} a ${j.pen[1]})` : ''}` : 'x', f: l.length <= 8 || meu(j) ? j.f : null }, cor(j.casa) || cor(j.fora)), semana = COPA_SEMANAS[c.fase];
  const lista = (l) => `<ul class="placares pais">${ordenar(l).map(jogo).join('')}</ul>`;
  return `<p class="nota">Jogo único, na casa do clube da divisão mais baixa. Empatou, pênaltis. Os 100 clubes jogam: a Série A e os 8 mais fortes da B entram na 2ª fase.</p>
${c.campeao ? `<div class="recado verde"><strong>${nomeDe(c.campeao)}</strong><p>Campeão da Copa do Brasil de ${v.temporada}</p></div>` : `<h2>${COPA_FASES[c.fase]}, na semana ${semana}</h2><p class="nota">Cada clube recebe ${reais(COPA_PREMIO[c.fase])} por jogar esta fase.</p>${lista(c.jogos)}`}
${c.anterior ? `<h2>${COPA_FASES[c.anterior.fase]}: resultados</h2>${lista(c.anterior.jogos)}` : ''}`;
}

// ---------- dinheiro ----------
// A conta desta semana, linha por linha, e como o caixa deve ficar nas próximas, com os jogos marcados.
function semanaDoCaixa(v) {
  const e = v.eu, p = e.previsao, [x, ...depois] = p.semanas, linha = (l) => `<li><span>${esc(l.nome)}${l.de === undefined ? '' : `<small>${l.valor ? `de ${reais(l.de)} a ${reais(l.ate)}` : `até ${reais(l.ate, true)}`}</small>`}</span><b class="${l.valor < 0 ? 'neg' : 'pos'}">${l.valor ? reais(l.valor, true) : '?'}</b></li>`;
  const jogo = (y) => (y.jogos.length ? y.jogos.map((j) => `${j.casa ? 'em casa' : 'fora'}, contra ${comNome('o', j.rival)}${j.comp === 'copa' ? ' (Copa)' : ''}`).join('; ') : 'sem jogo marcado'), ordem = [...p.linhas].sort((a, b) => (b.valor >= 0) - (a.valor >= 0) || Math.abs(b.valor) - Math.abs(a.valor));
  return `<h2>${x.s === SEMANAS ? 'A última semana' : 'A conta desta semana'}</h2><p class="nota">O que ainda entra e sai até a virada: ${jogo(x)}.</p>
<ul class="extrato"><li><span>Caixa hoje</span><b class="${e.caixa < 0 ? 'neg' : ''}">${reais(e.caixa)}</b></li>${ordem.map(linha).join('')}<li class="total"><span>Deve fechar em${x.pior !== x.melhor ? `<small>de ${reais(x.pior)} a ${reais(x.melhor)}, conforme o público${p.linhas.some((l) => l.nome === 'Bônus se vencer') ? ' e o resultado' : ''}</small>` : ''}</span><b class="${x.caixa < 0 ? 'neg' : ''}">${reais(x.caixa)}</b></li></ul>
<p class="nota">${p.preso ? `Você tem ${reais(p.preso)} em ofertas e propostas. Se tudo der certo, a semana fecha perto de ${reais(x.caixa - p.preso)}. ` : ''}Não entram na conta: vendas ainda não fechadas, imprevistos${x.s === SEMANAS ? ', prêmios do fim da temporada' : ''} e assuntos sem resposta na Mesa.</p>
${depois.length ? `<h2>As próximas semanas</h2><ul class="extrato proximas">${depois.slice(0, 5).map((y) => `<li class="${y.caixa < 0 ? 'furou' : ''}"><span>Semana ${y.s}<small>${jogo(y)}</small></span><b><span class="${y.saldo < 0 ? 'neg' : 'pos'}">${reais(y.saldo, true)}</span><small>caixa ${reais(y.caixa)}</small></b></li>`).join('')}</ul><p class="nota">Com o elenco e os contratos de hoje. Fase da Copa que o clube ainda não garantiu fica de fora.</p>` : ''}`;
}
// Os empréstimos em aberto. Dá para pagar antes, e a janela explica quando o dinheiro não chega.
const cadaParcela = (x) => `${reais(x.parcela)} por semana, ${x.restam === 1 ? 'última parcela' : `faltam ${x.restam} parcelas`}`;
const dividas = (e) => (e.emprestimos.length ? `<h2>O que você deve ao banco</h2><ul class="lotes dividas">${e.emprestimos.map((x) => `<li><p><b>${esc(x.nome)}</b></p><p class="situacao">${cadaParcela(x)}: ${reais(x.parcela * x.restam)} no total.</p><button type="button" data-acao="ver-divida" data-id="${x.id}" ${e.pronto ? 'disabled' : ''}>Pagar antes, com desconto</button>${x.alongado ? `<button type="button" data-acao="ver-alongar" data-id="${x.id}" ${e.pronto ? 'disabled' : ''}>Diminuir a parcela para ${reais(x.alongado.parcela)}</button>` : ''}</li>`).join('')}</ul>${e.pronto ? '<p class="nota">Você já encerrou a semana. Para mexer nos empréstimos, reabra a semana na Mesa.</p>' : ''}` : '');
// Com quanto a semana fecha se ele pagar n parcelas agora. Quitando tudo, a parcela desta semana também deixa de sair.
const fechaPagando = (e, x, n) => e.previsao.semanas[0].caixa - e.previsao.preso - paraAdiantar(x, n) + (n === x.restam ? x.parcela : 0);
// Quantas parcelas cabem sem deixar a semana no vermelho.
export function quantasCabem(e, x) { let n = x.restam; while (n > 0 && (paraAdiantar(x, n) > e.livre || fechaPagando(e, x, n) < 0)) n--; return n; }
export function janelaDivida(v, { id, n }) {
  const e = v.eu, x = e.emprestimos.find((y) => y.id === id); if (!x) return null;
  const custa = paraAdiantar(x, n), fica = fechaPagando(e, x, n), falta = custa - e.livre, sobram = x.restam - n;
  return `<h2>Pagar antes</h2><p><b>${esc(x.nome)}:</b> ${cadaParcela(x)}. Pagando antes, o banco tira ${Math.round(DESCONTO[x.id] * 100)}%. Não usa a agenda.</p><h3>Quantas parcelas</h3>${seletor(n, 'divida-quantas', 'a quantidade de parcelas', `${n} de ${x.restam}`)}${n < x.restam ? '<button type="button" data-acao="divida-tudo">Escolher todas</button>' : ''}
<ul class="numeros"><li><strong>${reais(custa)}</strong><span>paga agora</span></li><li><strong>${reais(x.parcela * n - custa)}</strong><span>economiza</span></li><li><strong>${sobram}</strong><span>${sobram === 1 ? 'ainda falta' : 'ainda faltam'}</span></li></ul>
${falta > 0 ? `<p class="dica furo">Caixa livre: ${reais(e.livre)}.${e.reservado > 0 ? ` Outros ${reais(e.reservado)} estão guardados para as suas ofertas no Mercado.` : ''} ${n > 1 ? `Faltam ${reais(falta)} para pagar ${n} parcelas. Escolha menos ou volte quando houver dinheiro.` : `Uma parcela custa ${reais(custa)}. ${x.alongado ? 'Sem dinheiro agora, dá para diminuir a parcela.' : 'Por enquanto, a dívida segue sendo paga uma parcela por semana.'}`}</p>` : `<p class="dica ${fica < 0 ? 'furo' : ''}">O caixa fecha esta semana perto de <b>${reais(fica)}</b>.${fica < 0 ? ' No vermelho, o clube paga juros.' : ''}</p>`}
<button type="button" class="grande" data-acao="pagar-divida" ${falta > 0 ? 'disabled' : ''}>${sobram ? `Pagar ${n === 1 ? '1 parcela' : `${n} parcelas`} por ${reais(custa)}` : `Quitar tudo por ${reais(custa)}`}</button>${x.alongado && sobram ? `<button type="button" data-acao="ver-alongar" data-id="${x.id}">Diminuir a parcela para ${reais(x.alongado.parcela)}</button>` : ''}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
// Para quem não tem dinheiro para pagar antes: a mesma dívida em mais semanas.
export function janelaAlongar(v, id) {
  const e = v.eu, x = e.emprestimos.find((y) => y.id === id), a = x?.alongado; if (!a) return null; const hoje = x.parcela * x.restam, novo = a.parcela * a.restam, fica = e.previsao.semanas[0].caixa - e.previsao.preso + x.parcela - a.parcela;
  return `<h2>Diminuir a parcela</h2><p><b>${esc(x.nome)}.</b> O banco divide o que falta em mais semanas e cobra um pouco mais no total. Não precisa pagar nada agora e não usa a agenda.</p>
<ul class="extrato"><li><span>Parcela por semana<small>hoje ${reais(x.parcela)}</small></span><b class="pos">${reais(a.parcela)}</b></li><li><span>Parcelas que faltam<small>hoje ${x.restam}</small></span><b>${a.restam}</b></li><li><span>Total a pagar<small>hoje ${reais(hoje)}</small></span><b class="neg">${reais(novo)}</b></li></ul>
<p class="dica">O caixa fecha esta semana perto de <b>${reais(fica)}</b>. Só dá para fazer isso uma vez por empréstimo. Depois, ainda dá para pagar antes, com desconto.</p>
<button type="button" class="grande" data-acao="alongar-divida" data-id="${x.id}">Diminuir para ${reais(a.parcela)} por semana</button><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
export function dinheiro(v) {
  const e = v.eu, f = e.financas, r = f.rotina, h = e.caixas, max = Math.max(1, ...h.map(Math.abs), Math.abs(e.caixa)), k = Math.abs(f.falencia) / 280000, pode = e.agenda.preco && !e.pronto;
  const est = Math.min(f.lugares, publicoEsperado({ torcida: e.torcida, forma: e.forma, preco: e.preco, div: e.div }));
  const linha = (n, x) => `<li><span>${esc(n)}</span><b class="${x < 0 ? 'neg' : 'pos'}">${reais(x, true)}</b></li>`;
  const indicador = (nome, x, cor, txt) => `<li class="${cor}"><span>${nome}</span><strong>${x}</strong><small>${txt}</small></li>`;
  return `<h1 class="titulo">Dinheiro</h1><div class="recado ${e.previsao.cor}"><strong>${reais(e.caixa)}</strong><p><b>${sobraOuFalta(e.previsao.semanas[0].saldo)}.</b> ${esc(e.previsao.frase)}</p></div>${dividas(e)}${semanaDoCaixa(v)}
${h.length > 1 ? `<h2>O caixa, semana a semana</h2><div class="caixas" role="img" aria-label="Caixa das últimas ${h.length} semanas, de ${reais(h[0])} a ${reais(h.at(-1))}">${h.map((x) => `<span><i class="${x < 0 ? 'neg' : ''}" style="height:${Math.max(3, (Math.abs(x) / max) * 100)}%"></i></span>`).join('')}</div>` : ''}
${e.emprestimos.length < e.banco.length ? '<h2>Pegar empréstimo</h2>' : ''}
${e.banco.filter((l) => !e.emprestimos.some((x) => x.id === l.id)).map((l) => `<button type="button" class="ficha" data-acao="emprestimo-${l.id}" data-id="${l.id}" ${l.nao || e.pronto ? 'disabled' : ''}><b>${l.nome}: ${reais(l.valor)}</b><span>${l.texto}</span><span class="tags"><span class="tag ruim">${reais(l.parcela)} por semana, ${l.semanas} vezes</span><span class="tag">devolve ${reais(l.total)}</span></span>${l.nao ? `<span class="motivo">${esc(l.nao)}</span>` : ''}</button>`).join('')}
<h2>Preço do ingresso</h2><div class="preco"><button type="button" id="btn-preco-menos" aria-label="Baixar o ingresso" ${pode ? '' : 'disabled'}>−</button><strong>R$ ${e.preco}</strong><button type="button" id="btn-preco-mais" aria-label="Aumentar o ingresso" ${pode ? '' : 'disabled'}>+</button></div>
<p class="nota">Com esse preço, espere perto de ${num(est)} pessoas por jogo em casa (cabem ${num(f.lugares)}) e ${reais(est * e.preco)} de bilheteria.${est >= f.lugares ? ' Vai lotar: dá para cobrar um pouco mais ou fazer obra na arquibancada, em Clube.' : ''} O preço comum na Série ${e.div} é R$ ${f.referencia}.</p>${cartaoDoPublico(v)}
<h2>Indicadores</h2><ul class="indicadores">${indicador('Folha sobre a receita', `${Math.round(f.folha * 100)}%`, f.folha > 0.95 ? 'ruim' : f.folha > 0.8 ? 'medio' : 'bom', 'Quanto da receita semanal vai para jogadores, técnico e comissão. Acima de 80% sobra pouco para o resto.')}${indicador('Fôlego do caixa', e.caixa < 0 ? 'no vermelho' : f.dura === null ? 'até o fim' : f.dura < 1 ? 'esta semana' : plural(f.dura, 'semana', 'semanas'), e.caixa < 0 || (f.dura !== null && f.dura < 6) ? 'ruim' : f.dura === null ? 'bom' : 'medio', f.dura === null ? 'Sem gasto novo, o caixa chega ao fim da temporada sem ficar negativo.' : 'Até o caixa ficar negativo, com os jogos que faltam e sem gasto novo.')}${indicador('Público de equilíbrio', num(f.empate), f.empate > f.lugares ? 'ruim' : f.empate > est ? 'medio' : 'bom', `Por jogo em casa, a R$ ${e.preco}. Hoje a previsão é ${num(est)}.${f.empate > f.lugares ? ' Não cabe no estádio: só bilheteria não resolve.' : ''}`)}${indicador('Parcelas assumidas', reais(Math.abs(f.compromissos)), f.compromissos > 80000 * k ? 'ruim' : f.compromissos > 0 ? 'medio' : 'bom', 'O que ainda vai sair em empréstimos, obras, acordos e contratos semanais.')}${indicador('Limite da dívida', reais(f.falencia), e.caixa < f.falencia / 2 ? 'ruim' : e.caixa < 0 ? 'medio' : 'bom', 'Abaixo disso, é falência e você perde o clube.')}</ul>
<h2>Uma semana comum</h2><ul class="extrato">${r.linhas.filter((x) => Math.round(x[1])).map(([n, x]) => linha(n, x)).join('')}${r.temporarias.map(([n, x, s]) => linha(`${n} (${s} sem.)`, x)).join('')}<li class="total"><span>Sobra ou falta</span><b class="${r.saldo < 0 ? 'neg' : 'pos'}">${reais(r.saldo, true)}</b></li></ul>
${e.extrato.length ? `<h2>O que você já decidiu nesta semana</h2><ul class="extrato">${e.extrato.map((x) => linha(x.nome, x.valor)).join('')}</ul>` : ''}`;
}

// ---------- clube ----------
const ESCADA = [['fez', 'Completar uma temporada'], ['C', 'Subir para a Série C'], ['B', 'Subir para a Série B'], ['A', 'Subir para a Série A'], ['fica', 'Ficar na Série A'], ['copa', 'Ganhar a Copa do Brasil'], ['titulo', 'Ser campeão brasileiro']];
const PARTES = [['geral', 'Geral'], ['estadio', 'Estádio'], ['ct', 'CT e base'], ['marca', 'Marca']];
// O desenho muda com a aba: o estádio, o centro de treinamento ou a loja, do jeito que este clube tem hoje.
export function clubeTela(v, parte = 'geral') {
  const e = v.eu, c = clube(e.id), titulo = { geral: c.nome, estadio: c.estadio, ct: 'Centro de treinamento', marca: fama(e.marca.valor) }[parte];
  return `<section class="capaclube">${desenho(e, parte)}<div>${escudo(c, 72)}<h1>${esc(titulo)}</h1></div></section>
<div class="abas4" role="group" aria-label="Partes do clube">${PARTES.map(([i, t]) => `<button type="button" id="clube-${i}" ${i === parte ? 'aria-current="true"' : ''}>${t}</button>`).join('')}</div>${{ geral, estadio: abaEstadio, ct: abaCT, marca: abaMarca }[parte](v)}`;
}
function geral(v) {
  const e = v.eu, t = e.tecnico, nota = (n, x) => `<li><span>${n}</span>${barra(x, 10)}<b>${x}</b></li>`;
  const medidor = (n, x, txt, alerta = true) => `<li><span>${n}</span>${barra(x, 100, alerta && x < 40 ? 'baixa' : '')}<b>${txt}</b></li>`, conselho = Math.round(e.conselho);
  return `<ul class="medidores">${medidor('Conselho', e.conselho, conselho)}${medidor('Moral do elenco', e.moral, Math.round(e.moral))}${medidor('Gramado', e.gramado, Math.round(e.gramado))}${medidor('Torcida', Math.min(100, (e.torcida / (TORCIDA_ESPERADA[e.div] * 3)) * 100), num(e.torcida), false)}</ul>
<h2>Conselho</h2><p class="nota">${e.meta ? `Meta combinada: ${esc(e.meta.nome.toLowerCase())}. ${esc(e.meta.texto)}` : 'A meta desta temporada ainda não foi combinada.'} ${conselho < 25 ? 'A confiança está perto de zero: mais tropeços e você perde o cargo.' : 'Se a confiança chegar a zero, você perde o cargo.'}</p>
<h2>${ela(e) ? 'Técnica' : 'Técnico'}: ${esc(t.nome)}</h2><p class="nota">${esc(perfil(t, v.temporada))} Estilo ${ESTILO[t.estilo]}, ${reais(t.salario)} por semana.</p><ul class="medidores">${nota('Olho', t.olho)}${nota('Tática', t.tatica)}${nota('Motivação', t.motivacao)}${nota('Base', t.base)}</ul>
<button type="button" class="largo-todo" data-acao="ver-tecnicos" ${e.pronto ? 'disabled' : ''}>${t.id === 'interino' ? 'Contratar um técnico' : 'Trocar de técnico'}</button>
<h2>Comissão técnica</h2><p class="nota">Depois de contratados, trabalham sozinhos toda semana. Preencher uma vaga não usa a agenda.${e.seguro ? ` O seguro contra lesões vale por mais ${semanas(e.seguro)}.` : ''}</p>${PAPEIS.map((p) => { const m = e.comissao[p.id], x = m && membro(m.id); return `<button type="button" class="ficha vaga" data-acao="ver-comissao" data-papel="${p.id}" ${e.pronto ? 'disabled' : ''}><small>${x?.f ? p.ela : p.nome}</small><b>${x ? esc(x.nome) : 'Vaga aberta'}</b>${x ? `<span class="tags">${etiquetasDaComissao(x.ef)}<span class="tag ruim">${reais(m.salario)} por semana</span></span>` : `<span>${p.falta}</span>`}</button>`; }).join('')}
${e.patrocinio ? `<h2>Patrocinador: ${esc(e.patrocinio.nome)}</h2><p class="nota">${esc(e.patrocinio.frase)} ${reais(e.patrocinio.semana)} por semana${e.patrocinio.vitoria ? `, ${reais(e.patrocinio.vitoria)} por vitória` : ''}${e.patrocinio.acesso ? `, ${reais(e.patrocinio.acesso)} ${e.div === 'A' ? 'se ficar entre os 4 primeiros' : 'se subir'}` : ''}.</p>` : ''}
${v.presidentes.length > 1 || v.modo !== 'solo' ? `<h2>Presidentes desta liga</h2><ul class="extrato presidentes">${v.presidentes.map((p) => `<li class="${p.clube === e.id ? 'eu' : ''}"><span>${escudo(clube(p.clube), 24)}${nomeDe(p.clube)}${p.nome ? `<small>${esc(p.nome)}</small>` : ''}</span><b>${p.pos}º na ${p.div}${p.sumido ? ', sumiu' : p.pronto ? ', encerrou' : ''}</b></li>`).join('')}</ul>` : ''}
<h2>Até onde você já chegou</h2><ol class="escada">${ESCADA.map(([k, n]) => `<li class="${v.presidente.escada[k] ? 'feito' : ''}"><span>${n}</span><b>${v.presidente.escada[k] ?? ''}</b></li>`).join('')}</ol>
${v.presidente.carreira.length ? `<h2>Temporadas</h2>${carreira(v.presidente.carreira)}` : ''}
${e.historico.length ? `<h2>Jogos desta temporada</h2><ul class="placares">${[...e.historico].reverse().map((h) => `<li><span>${{ copa: 'Copa', mata: 'Mata-mata', liga: '' }[h.comp]} ${h.casa ? 'casa' : 'fora'}</span><b class="r${h.r}">${h.gf} x ${h.gs}</b><span>${nomeDe(h.rival)}</span></li>`).join('')}</ul>` : ''}
<h2>Sobre os dados</h2><p class="nota"><b>De verdade:</b> os clubes, que são os das quatro divisões de 2012, e os jogadores e técnicos da Série A, de 2012 a 2026. Cada jogador entra no ano em que chegou a ela, e a ficha dele avisa.</p>
<p class="nota"><b>Inventados:</b> os jogadores e técnicos das Séries B, C e D e os poucos que faltaram na A, os garotos da base, a comissão técnica, os patrocinadores e tudo o que acontece na gestão dos clubes, como obras, camisas e o tamanho do estádio. Um jogador real só aparece em outra divisão se o clube dele cair ou se ele mudar de time.</p>
<p class="nota"><b>Conta ou sorteio do jogo:</b> notas, força, salários e valores são contas nossas, não avaliação oficial. Transferências, demissões, lesões, cartões e aposentadorias são sorteio e não dizem nada sobre as pessoas de verdade. O jogo não tem ligação com os clubes, com a CBF, com os técnicos nem com os jogadores.</p>
<div class="acao"><button type="button" id="btn-inicio">Voltar ao início</button><button type="button" class="perigo" id="btn-renunciar">${v.modo === 'solo' ? 'Abandonar a carreira' : 'Renunciar ao cargo'}</button></div>`;
}
