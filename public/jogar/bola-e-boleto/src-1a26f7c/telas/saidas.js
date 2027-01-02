// Quem o presidente pôs à venda ou para alugar, e no que deu. Aparece resumido na Mesa e inteiro no Elenco e no Mercado.
import { esc, reais, plural, comNome, linhaJogador } from './base.js';
import { quando, SEM_ALUGUEL } from '../motor/mercado.js';
import { SEMANAS } from '../motor/regras.js';

const naSemana = (v, s) => (s === v.agora ? 'nesta semana' : s === v.agora - 1 ? 'na semana passada' : `na ${quando(s)}`);
const SAIU = ['vendido', 'emprestado'];
// Uma frase para cada caso, e o que dá para fazer agora.
function situacao(v, x, j) {
  const abre = `<button type="button" data-acao="abrir-jogador" data-jog="${x.jog}">`;
  if (!x.fim && x.tipo === 'venda') {
    const l = v.lotes.find((y) => y.meu && y.j.id === x.jog); if (!l) return ['', '', ''];
    return ['Em leilão', `A partir de ${reais(l.min)}. ${l.chegaram ? `${l.chegaram === 1 ? 'Chegou 1 oferta' : `Chegaram ${l.chegaram} ofertas`}.` : 'Nenhuma oferta até agora.'} Fecha na virada ${l.faltam > 0 ? 'da próxima semana' : 'desta semana'}.`, l.chegaram || v.eu.pronto ? '' : `<button type="button" data-acao="retirar-anuncio" data-id="${l.id}">Tirar do leilão</button>`];
  }
  if (!x.fim) {
    const trava = j?.naoVende ? `Ninguém pode levar agora. ${j.naoVende}` : j?.lesao > 3 ? 'Machucado assim, ninguém leva.' : v.semana > SEM_ALUGUEL ? `Depois da semana ${SEM_ALUGUEL}, os clubes do computador não pegam mais ninguém emprestado neste ano.` : `${x.s && x.s < v.agora ? 'Ninguém levou ainda. ' : ''}Um clube pode levar na virada da semana.`;
    return ['Para alugar', `${x.s ? `Desde a ${quando(x.s)}. ` : ''}${trava}`, v.eu.pronto ? '' : `<button type="button" data-acao="oferecer-aluguel" data-jog="${x.jog}">Não alugar mais</button>`];
  }
  const q = naSemana(v, x.fim), denovo = v.eu.pronto || j?.naoVende || v.semana >= SEMANAS ? '' : `${abre}Tentar de novo</button>`;
  return { vendido: [`Vendido ${comNome('ao', x.para)}`, `por ${reais(x.valor)}, ${q}.`, ''], emprestado: [`Emprestado ${comNome('ao', x.para)}`, `${q}, até o fim da temporada.`, ''],
    nada: ['Ninguém quis', `O leilão a partir de ${reais(x.min)} fechou sem oferta ${q}. Ele continua no clube.`, denovo], cancelado: ['Venda cancelada', `Faltaria gente no elenco ${q}. Ele continua no clube.`, denovo],
    para: ['Fora do mercado', 'Avisou que para de jogar no fim do ano.', ''], ano: ['Ninguém levou', 'O ano acabou, e a oferta de aluguel caiu. Se ainda quiser, ofereça de novo.', denovo] }[x.como];
}
export function listaDeSaidas(v) {
  const l = v.eu.saidas; if (!l.length) return '';
  return `<h2>À venda e para alugar</h2><ul class="lotes saidas">${l.map((x) => { const j = v.eu.elenco.find((y) => y.id === x.jog), [nome, txt, botao] = situacao(v, x, j); return nome ? `<li class="${x.fim ? '' : 'minha'}"><div class="linha3">${j ? linhaJogador(j) : `<b>${esc(x.nome)}</b>`}</div><p class="situacao"><b class="${SAIU.includes(x.como) ? 'foi' : ''}">${nome}${SAIU.includes(x.como) ? '' : '.'}</b> ${txt}</p>${botao}</li>` : ''; }).join('')}</ul>`;
}
// Na Mesa, só os nomes, para lembrar no começo da semana.
export function recadoDasSaidas(v) {
  const l = v.eu.saidas, nomes = (f) => l.filter(f).map((x) => esc(x.nome)), linha = (t, n) => (n.length ? `<span><b>${t}:</b> ${n.length > 3 ? `${n.slice(0, 3).join(', ')} e mais ${n.length - 3}` : n.join(', ')}.</span>` : '');
  const txt = linha('Em leilão', nomes((x) => !x.fim && x.tipo === 'venda')) + linha('Para alugar', nomes((x) => !x.fim && x.tipo === 'aluguel')) + linha('Ninguém quis', nomes((x) => ['nada', 'ano', 'cancelado'].includes(x.como))) + linha('Saíram', nomes((x) => SAIU.includes(x.como)));
  return txt && `<button type="button" class="canteiro" id="btn-ver-saidas"><b>À venda e para alugar</b>${txt}<small>Ver ${plural(l.length, 'jogador', 'jogadores')}</small></button>`;
}
