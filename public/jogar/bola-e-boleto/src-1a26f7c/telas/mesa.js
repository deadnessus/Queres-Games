// O topo, o menu e a Mesa do Presidente.
import { esc, reais, plural, minuscula, forma, sobraOuFalta, etiquetas, etiquetasDaComissao, clube, nomeDe, comNome, setorDe, emLista, notas, perfil, ESTILO } from './base.js';
import { escudo, icone } from './desenhos.js';
import { estadio } from './cenario.js';
import { meuEstadio, andamento } from './estrutura.js';
import { quantasCabem } from './clube.js';
import { info } from '../motor/clubes.js';
import { disponivel } from '../motor/tecnico.js';
import { SEMANAS, FERIAS_DA_OBRA, preparo } from '../motor/regras.js';
import { classificar, ligaDe, nomeDaLiga } from '../motor/liga.js';
import { PAPEIS, COMISSAO, membro, papel } from '../dados/comissao.js';
import { obra } from '../dados/estrutura.js';
import { modelo } from '../motor/marca.js';
import { recadoDoOlheiro } from './olheiro.js';
import { recadoDasSaidas } from './saidas.js';

export const lugar = (v, id) => { const k = ligaDe(v, id), { tab } = v.ligas[k]; return { k, pos: classificar(tab).indexOf(id) + 1, t: tab[id] }; };
export const pendentes = (v) => (v.propostas ?? []).filter((p) => (p.minha ? p.estado === 'contra' : p.estado === 'aberta')).length;

export function topo(v, prazo = null) {
  const e = v.eu, jogou = v.ligas[ligaDe(v, e.id)].rodada > 0;
  return `<header class="topo"><div><small>Caixa</small><strong class="${e.caixa < 0 ? 'neg' : ''}">${reais(e.caixa)}</strong></div>
<div><small>Série ${e.div}</small><strong>${jogou ? e.pos + 'º lugar' : 'Estreia'}</strong></div><div><small>${prazo ? `Semana ${v.semana}, vira em` : v.temporada}</small><strong id="prazo">${prazo ?? (v.semana < SEMANAS ? `Semana ${v.semana}` : 'Mata-mata')}</strong></div><button type="button" id="btn-ajuda" aria-label="Ajuda e glossário">?</button></header>`;
}
const ABAS = [['mesa', 'Mesa'], ['mercado', 'Mercado'], ['elenco', 'Elenco'], ['tabela', 'Tabela'], ['dinheiro', 'Dinheiro'], ['clube', 'Clube']];
export const menu = (v, aba) => { const n = { mercado: pendentes(v), mesa: v.eu.pronto ? 0 : v.eu.assuntos.filter((a) => a.escolha === null).length }; return `<nav class="menu" aria-label="Áreas do clube">${ABAS.map(([i, t]) => `<button type="button" id="aba-${i}" ${aba === i ? 'aria-current="page"' : ''}>${icone(i)}<span>${t}</span>${n[i] ? `<i class="bolinha" aria-label="${n[i]} para resolver">${n[i]}</i>` : ''}</button>`).join('')}</nav>`; };

function cartaz(v) {
  const e = v.eu, eu = clube(e.id), [j] = e.jogos;
  if (!j) return `<section class="cartaz">${meuEstadio(e)}<div class="duelo"><h1 class="folga">Semana sem jogo</h1><p>${v.semana === SEMANAS ? 'O campeonato do clube acabou. Falta fechar as contas da temporada.' : 'O elenco descansa. As contas, não.'}</p></div></section>`;
  const r = clube(j.rival), [a, b] = j.casa ? [eu, r] : [r, eu];
  const quem = (x) => { const l = lugar(v, x.rival), t = [l.k !== ligaDe(v, e.id) && nomeDaLiga(l.k), l.t.j && `${l.pos}º lugar`].filter(Boolean).join(', '); return `${t ? `<p>${nomeDe(x.rival)}: ${t} ${forma(l.t.forma)}</p>` : ''}${x.tecnico ? `<p>No banco deles: ${esc(x.tecnico)}</p>` : ''}`; };
  const nomes = (l) => { const n = l.map((x) => esc(x.nome)), k = n.length > 4 ? [...n.slice(0, 3), `mais ${n.length - 3}`] : n; return k.length > 1 ? `${k.slice(0, -1).join(', ')} e ${k.at(-1)}` : k[0]; };
  const sem = [e.fora.length && `Você joga sem ${nomes(e.fora)}.`, j.faltam.length && `${comNome('O', j.rival)} joga sem ${nomes(j.faltam)}.`].filter(Boolean).join(' ');
  return `<section class="cartaz">${j.casa ? meuEstadio(e, j.dia === 'quarta') : estadio({ gramado: 80, noite: j.dia === 'quarta', dono: r, nivel: j.arquibancada, iluminacao: j.arquibancada >> 1, cheio: 0.8 })}<div class="duelo"><p>${j.dia === 'quarta' ? 'Quarta' : 'Domingo'}: ${esc(j.nome)}, ${j.casa ? 'em casa' : 'fora'}</p>
<h1><span>${escudo(a, 46)}${esc(a.nome)}</span><i>x</i><span>${escudo(b, 46)}${esc(b.nome)}</span></h1>${quem(j)}${sem ? `<p class="sem">${sem}</p>` : ''}${e.jogos.slice(1).map((x) => `<p class="segundo"><b>${x.dia === 'quarta' ? 'Quarta' : 'Domingo'}:</b> ${esc(x.nome)}, ${x.casa ? 'em casa' : 'fora'}, contra ${nomeDe(x.rival)}</p>`).join('')}</div></section>`;
}

// Técnico, comissão, patrocínio, meta e camisa: escolhas do começo da temporada, sem gastar agenda.
const cartao = (e, acao, nome, feito, txt) => `<button type="button" class="comeco ${feito ? 'feito' : ''}" data-acao="${acao}" ${feito || e.pronto ? 'disabled' : ''}><b>${nome}</b><span>${txt}</span></button>`;
const vagasDaComissao = (e) => PAPEIS.filter((p) => !e.comissao[p.id]);
function comeco(v) {
  const e = v.eu, semTecnico = e.tecnico.id === 'interino', vagas = vagasDaComissao(e);
  if (v.semana > 1) return semTecnico ? `<h2>Falta um técnico</h2><div class="comecos">${cartao(e, 'ver-tecnicos', 'Contratar técnico', false, 'O auxiliar da casa segue no comando. Contratar agora usa um espaço da agenda.')}</div>` : '';
  if (!semTecnico && e.patrocinio && !e.metas && !vagas.length && e.camisa) return '';
  return `<h2>Antes de começar</h2><p class="nota">Escolhas da temporada. Não usam a agenda. As verbas da base e da marca, em Clube, também não usam nesta semana.${v.presidente.carreira.length ? '' : ' Se uma palavra for nova, toque no ? do alto da tela.'}</p><div class="comecos">
${cartao(e, 'ver-tecnicos', 'Técnico', !semTecnico, semTecnico ? 'Quem escala e decide o jogo. Sem contratar, fica o auxiliar da casa.' : esc(e.tecnico.nome))}
${cartao(e, 'ver-comissao', 'Comissão técnica', !vagas.length, vagas.length === PAPEIS.length ? 'Médico, fisioterapeuta, preparador físico, treinador de goleiros e olheiro. Trabalham sozinhos a temporada inteira.' : vagas.length ? `${vagas.length > 1 ? 'Faltam' : 'Falta'} ${emLista(vagas.map((p) => p.nome.toLowerCase()))}.` : 'As cinco vagas estão preenchidas.')}
${cartao(e, 'ver-patrocinios', 'Patrocínio', !!e.patrocinio, e.patrocinio ? esc(e.patrocinio.nome) : 'Três propostas: segura, por vitória ou aposta no acesso.')}
${cartao(e, 'ver-metas', 'Meta do conselho', !e.metas, e.metas ? 'Prometer mais traz verba agora e cobrança depois.' : esc(e.meta.nome))}
${cartao(e, 'ver-camisa', 'Camisa do ano', !!e.camisa, e.camisa ? `${modelo(e.camisa.modelo).nome}, ${reais(e.camisa.preco)}. ${plural(e.camisa.feitas, 'peça', 'peças')}.` : 'Você paga a encomenda agora e recebe conforme vende. Dá para lançar depois.')}</div>`;
}
// A última semana do ano: o que dá para adiantar para o ano que vem. A agenda é maior, e estes são os atalhos.
function fimDeAno(v) {
  const e = v.eu; if (v.semana !== SEMANAS || e.pronto) return '';
  const fim = e.elenco.filter((j) => j.renova && !j.para).length, jovens = e.base.garotos.filter((j) => j.idade >= 17).length, canteiros = ['estadio', 'ct'].filter((x) => !e.obras.some((o) => obra(o.id).onde === x));
  return `<h2>Prepare o ano que vem</h2><p class="nota">${e.jogos.length ? 'Falta o mata-mata, mas já dá para montar o próximo ano.' : 'O campeonato do clube acabou.'} A agenda é maior nesta semana e na próxima.</p><div class="comecos">
${cartao(e, 'preparar-contratos', 'Contratos', !fim, fim ? `${plural(fim, 'jogador fica', 'jogadores ficam')} sem contrato na virada e ${fim > 1 ? 'saem' : 'sai'} de graça. Renovar usa um espaço só, para todos.` : 'Ninguém sai de graça na virada.')}
${cartao(e, 'preparar-reforcos', 'Reforços', false, 'O mercado segue aberto para compras até a virada. Aluguel, só no ano que vem.')}
${jovens ? cartao(e, 'ver-ct', 'Base', false, `${plural(jovens, 'garoto já pode', 'garotos já podem')} subir para o elenco.`) : ''}
${canteiros.length ? cartao(e, 'ver-' + canteiros[0], 'Obras', false, `O que começar agora anda até ${FERIAS_DA_OBRA} semanas nas férias.`) : ''}</div>`;
}
// Depois da estreia, a comissão só aparece aqui quando não há ninguém (quem continua uma carreira antiga, por exemplo) ou quando a falta de alguém está custando caro.
function faltaNaComissao(v) {
  const e = v.eu, c = e.comissao; if (v.semana === 1 || e.pronto || (v.semana === SEMANAS && !e.jogos.length)) return '';
  const fora = e.elenco.filter((j) => j.lesao > 1).length, tit = e.elenco.filter((j) => e.titulares.includes(j.id)), media = tit.reduce((s, j) => s + j.energia, 0) / Math.max(1, tit.length), voltando = e.elenco.filter((j) => j.fragil && !j.lesao).length;
  const [qual, frase] = PAPEIS.every((p) => !c[p.id]) ? [PAPEIS[0].id, 'O clube está sem comissão técnica. Ninguém trata as lesões nem cuida do preparo físico.'] : !c.medico && fora >= 2 ? ['medico', `${fora} jogadores machucados e nenhum médico no clube.`] : !c.preparador && media < 72 ? ['preparador', 'O time está cansado e ninguém cuida da preparação física.'] : !c.fisio && voltando >= 2 ? ['fisio', `${voltando} jogadores voltam de lesão sem fisioterapeuta.`] : [];
  return qual ? `<button type="button" class="alerta amarelo" data-acao="ver-comissao" data-papel="${qual}"><b>${frase}</b><span>Ver quem está disponível</span></button>` : '';
}
// As obras em andamento: cada uma leva à aba dela.
const canteiro = (e) => e.obras.map((o) => { const x = obra(o.id); return `<button type="button" class="canteiro ${o.parada ? 'parada' : ''}" data-acao="${x.onde === 'estadio' ? 'ver-estadio' : 'ver-ct'}"><b>Em obra: ${minuscula(x.niveis[o.para].nome)}</b>${andamento(o)}</button>`; }).join('');
const semGoleiro = (e) => (e.elenco.some((j) => setorDe(j) === 'GOL' && disponivel(j)) || e.pronto ? '' : '<button type="button" class="alerta vermelho" id="btn-buscar-goleiro"><b>Nenhum goleiro disponível. Sem um reforço agora, um jogador de linha vai para o gol.</b><span>Procurar no Mercado</span></button>');
// De qual jogo se está falando. Há semana com um jogo em casa e outro fora: sem isto, a viagem de domingo parece ser do jogo de quarta.
const sobreOJogo = (j) => (j ? `<span class="qualjogo">${j.dia === 'quarta' ? 'Quarta' : 'Domingo'}, ${j.casa ? 'em casa' : 'fora'}, contra ${comNome('o', j.rival)}</span>` : '');
const acaso = (x) => (x ? `<section class="imprevisto"><p class="passo">Imprevisto da semana</p>${sobreOJogo(x.jogo)}<h3>${esc(x.titulo)}</h3><p>${esc(x.texto)}</p><p class="tags">${etiquetas({ ef: x.ef })}</p></section>` : '');

// O caixa até a virada: o que há, o que ainda entra, o que ainda sai e com quanto a semana fecha. Fica sempre no alto da Mesa.
function caixaDaSemana(e) {
  const p = e.previsao, x = p.semanas[0], passo = (nome, valor, cor = '') => `<span><small>${nome}</small><strong class="${cor}">${valor}</strong></span>`;
  return `<button type="button" class="fluxo ${p.cor}" id="btn-ver-dinheiro"><b>${sobraOuFalta(x.saldo)}</b><span class="passos">${passo('Caixa hoje', reais(e.caixa), e.caixa < 0 ? 'neg' : '')}${passo('Ainda entra', reais(p.entra))}${passo('Ainda sai', reais(-p.sai))}${passo('Deve fechar', reais(x.caixa), x.caixa < 0 ? 'neg' : '')}</span><span class="porque">${esc(p.frase)}</span><span class="ver">Ver a conta</span></button>`;
}
// O empréstimo de emergência é o mais caro: quando o caixa já dá para acabar com ele, a Mesa lembra. Se falta dinheiro, ela mostra como diminuir a parcela.
function daParaQuitar(e) {
  const x = !e.pronto && e.emprestimos.find((y) => y.id === 'emergencia'); if (!x) return '';
  if (quantasCabem(e, x) < x.restam) return x.alongado && e.previsao.cor === 'vermelho' ? `<button type="button" class="alerta amarelo" data-acao="ver-alongar" data-id="${x.id}"><b>O empréstimo de emergência está apertando o caixa.</b><span>Dá para diminuir a parcela de ${reais(x.parcela)} para ${reais(x.alongado.parcela)}</span></button>` : '';
  return `<button type="button" class="alerta amarelo" data-acao="ver-divida" data-id="${x.id}"><b>Já dá para quitar o empréstimo de emergência por ${reais(x.quitar)}.</b><span>Economiza ${reais(x.parcela * x.restam - x.quitar)}. Ver as opções</span></button>`;
}
export function mesa(v) {
  const e = v.eu, livre = e.agenda.total - e.agenda.usadas, junto = v.modo !== 'solo', novos = e.avisos.filter((a) => a.s === v.agora);
  return `${cartaz(v)}
<div class="agenda" role="status"><span>${livre ? `Agenda: ${plural(livre, 'espaço livre', 'espaços livres')}` : 'Agenda cheia'}${preparo(v.semana) ? '<small>Maior nesta semana de preparação</small>' : ''}</span><span class="vagas" aria-hidden="true">${Array.from({ length: e.agenda.total }, (_, i) => `<i class="${i < e.agenda.usadas ? 'cheia' : ''}"></i>`).join('')}</span></div>
${e.pronto ? `<div class="recado verde"><strong>Semana encerrada</strong><p>${esperando(v)}</p></div>` : ''}${junto ? presentes(v) : ''}
${caixaDaSemana(e)}${daParaQuitar(e)}
${semGoleiro(e)}${faltaNaComissao(v)}${acaso(e.imprevisto)}
${comeco(v)}${fimDeAno(v)}${canteiro(e)}${recadoDasSaidas(v)}${recadoDoOlheiro(v)}
${novos.length ? `<h2>Recados</h2><ul class="avisos">${novos.map(aviso).join('')}</ul>` : ''}
${e.assuntos.length ? `<h2>Na sua mesa</h2>${e.assuntos.map((x, i) => boleto(e, x, i, livre)).join('')}` : ''}
<h2>Iniciativas</h2><div class="iniciativas">${e.iniciativas.map((i) => `<button type="button" class="opcao" data-acao="iniciativa-${i.id}" data-id="${i.id}" ${i.feita || !livre || e.pronto ? 'disabled' : ''}><b>${i.nome}${i.feita ? ' ✓' : ''}</b>${sobreOJogo(i.jogo)}<span>${i.texto}</span><span class="tags">${etiquetas(i)}</span></button>`).join('')}</div>
<p class="nota">Contratações ficam no Mercado. Ingresso e empréstimos, em Dinheiro. Obras, base, marca e camisa, em Clube. Tudo usa a mesma agenda.</p>
<div class="acao">${junto ? (e.pronto ? '<button type="button" id="btn-reabrir">Reabrir a minha semana</button>' : '<button type="button" class="grande" id="btn-encerrar">Encerrar a minha semana</button>') : `<button type="button" class="grande" id="btn-jogo">${e.jogos.length ? 'Ir para o jogo' : v.semana === SEMANAS ? 'Encerrar a temporada' : 'Passar a semana'}</button>`}</div>`;
}
// Na liga: os escudos de quem já encerrou a semana. É o que mostra se a rodada está perto de virar.
function presentes(v) {
  const outros = v.presidentes.filter((p) => p.clube !== v.eu.id), vale = outros.filter((p) => !p.sumido), foram = vale.filter((p) => p.pronto).length, total = vale.length; if (!outros.length) return '';
  const txt = v.eu.pronto ? '' : !total ? 'Os outros presidentes sumiram. A rodada vira assim que você encerrar.' : foram === total ? 'Só falta você. A rodada vira assim que você encerrar.' : foram ? `${foram} de ${total + 1} presidentes já ${foram === 1 ? 'encerrou' : 'encerraram'} a semana.` : 'Ninguém encerrou a semana ainda.';
  return `<section class="presentes" aria-label="Presidentes da liga"><div>${v.presidentes.map((p) => `<span class="${p.pronto ? 'ok' : p.sumido ? 'fora' : ''}">${escudo(clube(p.clube), 32)}<small>${p.clube === v.eu.id ? 'você' : esc(p.nome ?? info(p.clube).nome)}</small></span>`).join('')}</div>${txt ? `<p>${txt}</p>` : ''}</section>`;
}
export function esperando(v) {
  const faltam = v.presidentes.filter((p) => !p.pronto && !p.sumido).map((p) => nomeDe(p.clube) + (p.nome ? ` (${esc(p.nome)})` : ''));
  return faltam.length ? `A rodada vira quando todos encerrarem. ${faltam.length > 1 ? 'Faltam' : 'Falta'}: ${faltam.join(', ')}.` : 'Todos encerraram. A rodada vira a qualquer momento.';
}
export const aviso = (a) => `<li class="${a.bom === true ? 'bom' : a.bom === false ? 'ruim' : ''}">${esc(a.txt)}</li>`;
function boleto(e, a, i, livre) {
  const f = a.escolha !== null;
  return `<article class="boleto ${f ? 'pago' : ''}"><h3>${esc(a.titulo)}</h3>${sobreOJogo(a.jogo)}${f ? `<p><b>${esc(a.opcoes[a.escolha]?.t ?? 'Sem resposta')}.</b> ${a.resultado ? esc(a.resultado) : ''}</p><p class="tags">${[a.opcoes[a.escolha]?.ef, a.efeito].filter((x) => x && Object.keys(x).length).map((ef) => etiquetas({ ef })).join('')}</p><span class="carimbo">Resolvido</span>`
    : `<p>${esc(a.texto)}</p>${a.opcoes.map((o, k) => `<button type="button" class="opcao" data-acao="assunto-${a.id}" data-i="${i}" data-o="${k}" ${livre && !e.pronto ? '' : 'disabled'}><b>${esc(o.t)}</b><span class="tags">${etiquetas(o)}</span></button>`).join('')}`}<span class="codigo" aria-hidden="true"></span></article>`;
}

// ---------- janelas do começo da temporada ----------
const fichaDoTecnico = (v, t) => `<button type="button" class="ficha" data-acao="contratar-tecnico" data-id="${t.id}" ${t.nao ? 'disabled' : ''}><b>${esc(t.nome)}</b><span>${t.taxa ? `Treina ${comNome('o', t.onde)}. ` : ''}${esc(perfil(t, v.temporada))}</span>${notas(t)}<span class="tags"><span class="tag">estilo ${ESTILO[t.estilo]}</span><span class="tag ruim">${reais(t.salario)} por semana</span>${t.taxa ? `<span class="tag ruim">multa de ${reais(t.taxa)} ${comNome('ao', t.onde)}</span>` : ''}</span>${t.nao ? `<span class="motivo">${esc(t.nao)}</span>` : ''}</button>`;
// Na Série A são dezenas de nomes: vão em grupos que abrem e fecham. Começa aberto o primeiro em que dá para contratar alguém.
const FAIXAS = [45000, 75000];
function gruposDeTecnicos(v, reaisDaA) {
  const livres = reaisDaA.filter((t) => !t.taxa), [a, b] = FAIXAS;
  const g = v.eu.div === 'A' ? [[`Livres, até ${reais(a)} por semana`, livres.filter((t) => t.salario <= a)], [`Livres, de ${reais(a)} a ${reais(b)}`, livres.filter((t) => t.salario > a && t.salario <= b)], [`Livres, acima de ${reais(b)}`, livres.filter((t) => t.salario > b)], ['Em outros clubes, com multa', reaisDaA.filter((t) => t.taxa)]] : [['Livres da Série A', livres]];
  const cheios = g.filter((x) => x[1].length), abre = v.eu.div === 'A' ? Math.max(0, cheios.findIndex((x) => x[1].some((t) => !t.nao))) : -1;
  return cheios.map(([titulo, l], i) => `<details class="grupo" ${i === abre ? 'open' : ''}><summary>${titulo} <small>${l.length}</small></summary>${l.map((t) => fichaDoTecnico(v, t)).join('')}</details>`).join('');
}
export function janelaTecnicos(v) {
  const e = v.eu, k = [...e.tecnicos].filter((t) => t.id !== e.tecnico.id).sort((a, b) => !!a.nao - !!b.nao || a.salario - b.salario), daA = k.filter((t) => t.daA), outros = k.filter((t) => !t.daA);
  return `<h2>Quem vai treinar o time?</h2><p>Ele escala e decide o jogo sozinho. Com "olho" ruim, o melhor jogador pode ficar no banco.</p>${e.tecnico.multa ? `<p class="dica">Demitir ${esc(e.tecnico.nome)} custa ${reais(e.tecnico.multa)} de multa e um espaço da agenda.</p>` : ''}
${e.div === 'A' ? '<p class="nota">Nomes de verdade, com notas calculadas pelo jogo a partir dos resultados de 2012 a 2026.</p>' : ''}${gruposDeTecnicos(v, daA)}${outros.map((t) => fichaDoTecnico(v, t)).join('')}
${e.div === 'A' ? '' : `<p class="nota">Estes são inventados. ${e.div === 'B' ? 'Os da Série A são de verdade, e alguns aceitam vir para a B.' : 'Os da Série A são de verdade. Alguns aceitam conversar quando o clube chega à Série B.'}</p>`}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
// Uma vaga por vez: quem já trabalha no clube, e quem dá para contratar.
export function janelaComissao(v, qual) {
  const e = v.eu, p = papel(qual), atual = e.comissao[qual], x = atual && membro(atual.id), nao = Object.fromEntries(e.profissionais.map((k) => [k.id, k.nao]));
  const chip = PAPEIS.map((k) => `<button type="button" data-acao="ver-comissao" data-papel="${k.id}" ${k.id === qual ? 'aria-current="true"' : ''}>${{ medico: 'Médico', fisio: 'Fisio', preparador: 'Preparador', goleiros: 'Goleiros', olheiro: 'Olheiro' }[k.id]}${e.comissao[k.id] ? ' ✓' : ''}</button>`).join('');
  const lista = COMISSAO.filter((k) => k.papel === qual && k.id !== atual?.id).sort((a, b) => !!nao[a.id] - !!nao[b.id] || a.salario - b.salario);
  return `<h2>${p.nome}</h2><div class="chips vagas-da-comissao" role="group" aria-label="Vagas da comissão técnica">${chip}</div><p>${p.texto} ${x ? '' : p.falta}</p>
${x ? `<div class="ficha atual"><b>${esc(x.nome)}</b><span>${esc(x.frase)}</span><span class="tags">${etiquetasDaComissao(x.ef)}<span class="tag ruim">${reais(atual.salario)} por semana</span></span><button type="button" class="perigo" data-acao="dispensar-membro" data-papel="${qual}">Dispensar: ${reais(atual.multa)}</button></div><p class="dica">Trocar custa a rescisão de ${reais(atual.multa)} e um espaço da agenda, por mais mudanças que você faça na semana.</p>` : ''}
${lista.map((k) => `<button type="button" class="ficha" data-acao="contratar-membro" data-id="${k.id}" ${nao[k.id] ? 'disabled' : ''}><b>${esc(k.nome)}</b><span>${esc(k.frase)}</span><span class="tags">${etiquetasDaComissao(k.ef)}<span class="tag ruim">${reais(k.salario)} por semana</span></span>${nao[k.id] ? `<span class="motivo">${esc(nao[k.id])}</span>` : ''}</button>`).join('')}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
export const vagaAberta = (e) => vagasDaComissao(e)[0]?.id ?? null;
export const janelaPatrocinios = (v) => `<h2>Quem vai patrocinar o clube?</h2><p>Um contrato até o fim da temporada. Segurança ou aposta?</p>${v.eu.ofertas.map((p) => `<button type="button" class="ficha" data-acao="assinar-patrocinio" data-id="${p.id}"><b>${esc(p.nome)}</b><span>${esc(p.frase)}</span><span class="tags"><span class="tag bom">${reais(p.semana)} por semana</span>${p.vitoria ? `<span class="tag bom">${reais(p.vitoria)} por vitória</span>` : ''}${p.acesso ? `<span class="tag bom">${reais(p.acesso)} ${v.eu.div === 'A' ? 'se ficar entre os 4 primeiros' : 'se subir'}</span>` : ''}</span></button>`).join('')}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
export const janelaMetas = (v) => `<h2>O que você promete ao conselho?</h2><p>Meta ousada vem com verba na hora. Se falhar, a confiança despenca. Com confiança zero, você está fora.</p>${v.eu.metas.map((x, n) => `<button type="button" class="ficha" data-acao="combinar-meta" data-n="${n}"><b>${esc(x.nome)}</b><span>${esc(x.texto)}</span><span class="tags"><span class="tag ${x.verba ? 'bom' : ''}">${x.verba ? `${reais(x.verba, true)} agora` : 'sem verba'}</span><span class="tag ${n ? 'ruim' : ''}">${['cobrança leve', 'cobrança média', 'cobrança pesada'][n]}</span></span></button>`).join('')}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;

// O que acontece com cada assunto que ficou na mesa.
function semResposta(assuntos) {
  const v = assuntos.filter((a) => a.escolha === null); if (!v.length) return '<p>Mesa limpa. Agora é com o técnico.</p>';
  const segue = v.map((a) => [a.titulo, a.opcoes.find((o) => o.adiar)?.t]), sos = segue.filter((x) => x[1]), n = segue.length - sos.length;
  return `<p>Há ${v.length === 1 ? 'um assunto' : v.length + ' assuntos'} sem resposta na mesa.${sos.length ? ' Sem você, vale a alternativa de resultado incerto:' : ''}</p>${sos.length ? `<ul class="extrato segue">${sos.map(([t, o]) => `<li><span>${esc(t)}</span><b>${esc(o)}</b></li>`).join('')}</ul>` : ''}${n ? `<p>${sos.length ? (n === 1 ? 'O outro não tem essa saída. ' : 'Os outros não têm essa saída. ') : ''}Ignorar também é uma decisão, e costuma ser a mais cara.</p>` : ''}`;
}
// A última chance de perceber que a conta não fecha, antes de virar a semana.
const fechaEm = (e) => { const p = e.previsao, x = p.semanas[0]; return `<p class="dica ${p.cor === 'vermelho' ? 'furo' : ''}">${sobraOuFalta(x.saldo)}. O caixa deve fechar em <b>${reais(x.caixa)}</b>.${p.cor === 'vermelho' ? ` ${esc(p.frase)}` : ''}</p>`; };
export function dia(v) {
  const e = v.eu, junto = v.modo !== 'solo', escolhas = v.semana === 1 ? [e.tecnico.id === 'interino' && 'técnico', !e.patrocinio && 'patrocínio', e.metas && 'meta'].filter(Boolean) : [];
  const alerta = `${escolhas.length ? `<p class="dica">Você ainda não escolheu: ${escolhas.join(', ')}. Sem escolha, vale a opção mais simples.</p>` : ''}${semResposta(e.assuntos)}${fechaEm(e)}`;
  if (junto) return `<h2>Encerrar a semana?</h2>${alerta}<button type="button" class="grande" id="btn-confirmar-encerrar">Encerrar</button><button type="button" class="texto" id="btn-cancelar">Voltar para a mesa</button>`;
  if (!e.jogos.length) return `<h2>${v.semana === SEMANAS ? 'Encerrar a temporada?' : 'Passar a semana?'}</h2>${alerta}<button type="button" class="grande" id="btn-pular">${v.semana === SEMANAS ? 'Encerrar a temporada' : 'Passar a semana'}</button><button type="button" class="texto" id="btn-cancelar">Voltar para a mesa</button>`;
  return `<div class="diajogo">${escudo(clube(e.id), 54)}<span>x</span>${e.jogos.map((j) => escudo(clube(j.rival), 54)).slice(0, e.jogos[0].rival === e.jogos[1]?.rival ? 1 : 2).join('')}</div><h2>${e.jogos.length > 1 ? 'Dois jogos nesta semana' : 'Dia de jogo'}</h2>${alerta}<button type="button" class="grande" id="btn-assistir">Assistir ao resumo</button><button type="button" id="btn-pular">Pular para o resultado</button><button type="button" class="texto" id="btn-cancelar">Voltar para a mesa</button>`;
}
