// Fora do dia a dia: abertura, escolha do clube, fim de temporada e quando o presidente perde o cargo.
import { esc, num, reais, plural, clube, nomeDe } from './base.js';
import { marca, escudo } from './desenhos.js';
import { estadio } from './cenario.js';
import { meuEstadio } from './estrutura.js';
import { modelo } from '../motor/marca.js';
import { inicial, com, flexao } from '../motor/clubes.js';
import { salarioDe } from '../motor/jogadores.js';
import { classificar, ligaDe } from '../motor/liga.js';
import { previaDoClube } from '../motor/mundo.js';

export function abertura({ solo, antigo }) {
  const p = solo?.presidentes[0];
  return `<main class="abertura"><div class="cena">${estadio({ gramado: 80, noite: true, nivel: 5, iluminacao: 2 })}<div class="heroi">${marca()}</div></div><div class="chamada"><h1>Bola & Boleto</h1><p>O ano é 2012, e você acaba de assumir um clube da Série D. Contrate o técnico, dispute reforços, segure o caixa e tente chegar à Série A.</p>
${solo ? `<button type="button" class="grande" id="btn-continuar-solo">Continuar: ${p.clube ? nomeDe(p.clube) : 'sem clube'}, semana ${solo.semana} de ${solo.temporada}</button>` : ''}
<div class="modos"><button type="button" id="btn-solo"><b>Carreira solo</b><span>Você contra 99 clubes controlados pelo jogo</span></button><button type="button" id="btn-online"><b>Liga online</b><span>Com amigos, cada um no seu celular, 24 horas por rodada</span></button></div>
<button type="button" class="texto claro" id="btn-ajuda">Como se joga e glossário</button>
${antigo ? '<p class="miudo">A carreira da versão anterior não continua: agora o jogo começa em 2012, com outros clubes e outros jogadores.</p>' : ''}
<p class="miudo">Para adolescentes e adultos. Os clubes são reais. Na Série A, jogadores e técnicos têm nome real; nas outras divisões, são inventados. Notas, demissões, lesões e aposentadorias são contas e sorteios do jogo. Sem ligação com os clubes, os técnicos, os jogadores ou a CBF.</p></div></main>`;
}

// ---------- escolha do clube ----------
export const REGIOES = { Norte: ['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'], Nordeste: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'], 'Centro-Oeste': ['DF', 'GO', 'MS', 'MT'], Sudeste: ['ES', 'MG', 'RJ', 'SP'], Sul: ['PR', 'RS', 'SC'] };
const linhaDoClube = (id, tomado, acao = 'ver-clube-inicial') => {
  const c = clube(id), p = previaDoClube(id);
  return `<li><button type="button" class="linha-clube" data-acao="${acao}" data-clube="${id}" ${tomado ? 'disabled' : ''}>${escudo(c, 40)}<span><b>${esc(c.nome)}</b><small>${tomado ? 'Já tem presidente' : `${esc(c.cidade)}, ${c.uf}`}</small></span><span class="direita"><b>força ${p.forca}</b><small>${reais(p.caixa)}</small></span></button></li>`;
};
export function escolherClube({ titulo, regiao, tomados = [], voltar = 'btn-inicio' }) {
  const v = inicial('D').filter((id) => REGIOES[regiao].includes(clube(id).uf)).sort((a, b) => previaDoClube(b).forca - previaDoClube(a).forca || (clube(a).nome < clube(b).nome ? -1 : 1));
  return `<main class="escolha"><p class="passo">${esc(titulo)}</p><h1>Qual clube você vai presidir?</h1><p>São os 40 clubes da Série D de 2012. No fim do ano, quatro sobem.</p>
<div class="chips" role="group" aria-label="Região">${Object.keys(REGIOES).map((r) => `<button type="button" data-acao="regiao" data-regiao="${r}" ${r === regiao ? 'aria-current="true"' : ''}>${r}</button>`).join('')}</div>
<ul class="clubes">${v.map((id) => linhaDoClube(id, tomados.includes(id))).join('')}</ul>
<p class="nota">Elenco mais forte custa mais por semana e vem com menos dinheiro em caixa. Fora da Série A, os jogadores têm nome e números inventados.</p><button type="button" class="texto claro" id="${voltar}">Voltar</button></main>`;
}
// O que esperar de cada clube, medido com presidentes-robô (tools/simular.mjs).
const oQueEsperar = (f) => (f >= 52 ? '<b>Candidato ao acesso, com folha pesada.</b> Começa com menos dinheiro para reforçar.' : f >= 48 ? '<b>Briga da metade da tabela para cima.</b> Com dois ou três reforços certos, entra na disputa.' : '<b>Elenco modesto, caixa bom.</b> Dá para reforçar logo no começo. Sem reforço, o ano é difícil.');
export function fichaDoClube(id, rotulo = 'Assumir a presidência', acao = 'assumir-inicial') {
  const c = clube(id), p = previaDoClube(id), folha = 11 * salarioDe(p.forca) + 16 * salarioDe(p.forca - 7.5); // o elenco só é montado quando a carreira começa: aqui vai a folha comum de um time dessa força
  return `<div class="cabeca">${escudo(c, 64)}<h2>${esc(c.nome)}</h2><p>${esc(c.cidade)}, ${c.uf}. Estádio: ${esc(c.estadio)}.</p></div>
<ul class="numeros"><li><strong>${p.forca}</strong><span>força do time</span></li><li><strong>${reais(p.caixa)}</strong><span>em caixa</span></li><li><strong>${reais(Math.round(folha / 1000) * 1000)}</strong><span>folha semanal</span></li></ul>
<p class="esq">${oQueEsperar(p.forca)}</p>
<button type="button" class="grande" data-acao="${acao}" data-clube="${id}">${rotulo}</button><button type="button" class="texto" id="btn-cancelar">Ver outros</button>`;
}

// ---------- fim de temporada ----------
const DIV = (d) => `Série ${d}`;
function manchete(f, c) {
  if (f.div === 'A' && f.campeao) return [`${c.nome}, ${flexao('campeão brasileiro', c.id)}`, 'Não há divisão acima desta. Alguém vai ter que inventar uma.'];
  if (f.subiu && f.campeao) return [`Campeão da ${DIV(f.div)}`, `Taça na mão e vaga na ${DIV(f.novaDiv)}. Quem não acreditava já está na fila do ingresso.`];
  if (f.subiu && f.mata) return ['Subiu no mata-mata', `Dois jogos, muito sofrimento e a vaga na ${DIV(f.novaDiv)}. A cidade não dorme hoje.`];
  if (f.subiu) return [`Acesso para a ${DIV(f.novaDiv)}`, 'Vaga direta, sem mata-mata. O conselho diz que sempre confiou.'];
  if (f.caiu) return [`Rebaixado para a ${DIV(f.novaDiv)}`, 'A cota de TV encolhe, a folha não. Os próximos meses serão de conta na ponta do lápis.'];
  if (f.mata) return ['Parou no mata-mata', 'O clube brigou pelo acesso até o último jogo. O conselho vai lembrar do dinheiro que ficou na mesa.'];
  if (f.pos <= 10) return ['Metade de cima', 'Campanha organizada, sem taça e sem susto. A torcida já pergunta pelo ano que vem.'];
  return f.div !== 'D' && f.pos >= 15 ? ['Escapou por pouco', 'O clube continua na divisão. Ninguém sabe explicar direito como.'] : ['Temporada sem brilho', f.div === 'D' ? 'Abaixo da Série D não há para onde cair. Já a paciência do conselho acaba.' : 'O clube continua onde estava, e a paciência também tem prazo.'];
}
const nomes = (v) => v.map(esc).join(', ');
export function telaTemporada(v) {
  const f = v.eu.rel.fimDeTemporada, c = clube(v.eu.id), [t, p] = manchete(f, c), bom = f.subiu || f.campeao || f.copa, l = f.linha, gente = v.historia.at(-1);
  const linha = (n, x) => `<li><span>${n}</span><b>${x}</b></li>`, mudou = [f.cresceu.length && `<li><b>Evoluíram:</b> ${f.cresceu.map((j) => `${esc(j.nome)} (${j.de} para ${j.para})`).join(', ')}.</li>`, f.base.length && `<li><b>Subiram da base:</b> ${nomes(f.base)}.</li>`, f.novos && `<li><b>Chegaram à base:</b> ${plural(f.novos, 'garoto', 'garotos')}.</li>`, f.saem?.length && `<li><b>Deixaram a base:</b> ${nomes(f.saem)}.</li>`, f.saiu.length && `<li><b>Saíram sem contrato:</b> ${nomes(f.saiu)}.</li>`, f.parou.length && `<li><b>Pararam de jogar:</b> ${nomes(f.parou)}.</li>`].filter(Boolean).join('');
  const outros = v.presidentes.filter((x) => x.clube !== v.eu.id);
  return `<main class="final ${bom ? 'festa' : ''}"><section>${meuEstadio(v.eu, true, false)}<div class="heroi">${escudo(c, 120)}</div></section><p class="fase">Fim da temporada ${f.ano}</p><h1>${esc(t)}</h1><p>${esc(p)}</p>
<ul class="numeros"><li><strong>${f.pos}º</strong><span>${f.div === 'D' ? 'no grupo' : `na ${DIV(f.div)}`}</span></li><li><strong>${l.p}</strong><span>pontos</span></li><li><strong class="${v.eu.caixa < 0 ? 'neg' : ''}">${reais(v.eu.caixa)}</strong><span>em caixa</span></li></ul>
<ul class="extrato">${linha('Vitórias, empates e derrotas', `${l.v}, ${l.e} e ${l.d}`)}${linha(`Meta: ${esc(f.meta.nome)}`, `${f.meta.ok ? 'cumprida' : 'não cumprida'} (${f.meta.d > 0 ? '+' : '−'}${Math.abs(f.meta.d)})`)}${linha('Confiança do conselho', `${f.meta.conselho} de 100`)}${f.artilheiro?.gols ? linha('Artilheiro do time', `${esc(f.artilheiro.nome)}, ${f.artilheiro.gols}`) : ''}${f.publico ? linha('Maior público', num(f.publico)) : ''}${f.camisa ? linha(`Camisa ${modelo(f.camisa.modelo).nome.toLowerCase()}<small>${plural(f.camisa.vendidas, 'vendida', 'vendidas')}${f.camisa.sobraram ? `, ${plural(f.camisa.sobraram, 'encalhada', 'encalhadas')}` : ''}${f.camisa.faltou ? `, ${plural(f.camisa.faltou, 'pessoa ficou', 'pessoas ficaram')} sem` : ''}</small>`, reais(f.camisa.lucro, true)) : ''}${f.premios.map(([n, x]) => linha(esc(n), reais(x, true))).join('')}</ul>
${mudou ? `<h2>O elenco de ${v.temporada}</h2><ul class="mudancas">${mudou}</ul>` : ''}
<h2>No resto do país</h2><ul class="extrato">${['A', 'B', 'C', 'D'].map((d) => linha(`Campeão da ${DIV(d)}${d === 'A' && gente.mestre ? `<small>Técnico: ${esc(gente.mestre)}</small>` : ''}`, nomeDe(gente.campeoes[d]))).join('')}${linha('Copa do Brasil', nomeDe(gente.copa))}</ul>
${gente.novos.length ? `<h2>Revelações de ${v.temporada}</h2><p class="nota">Jogadores de verdade que chegaram à Série A nesse ano.</p><ul class="extrato">${gente.novos.map(([n, i, c]) => linha(`${esc(n)}, ${i} anos`, nomeDe(c))).join('')}</ul>` : ''}
${gente.fora.length ? `<h2>Foram para o exterior</h2><ul class="extrato">${gente.fora.map(([n, i, c]) => linha(`${esc(n)}, ${i} anos`, nomeDe(c))).join('')}</ul>` : ''}
${gente.parou?.length ? `<h2>Penduraram as chuteiras</h2><p class="nota">${gente.adeus === 1 ? 'Um jogador parou' : `${gente.adeus} jogadores pararam`} de jogar neste ano, entre as quatro divisões.</p><ul class="extrato">${gente.parou.map(([n, i, c]) => linha(`${esc(n)}, ${i} anos`, nomeDe(c))).join('')}</ul>` : ''}
${outros.length ? `<h2>Os outros presidentes</h2><ul class="extrato">${outros.map((x) => linha(nomeDe(x.clube) + (x.nome ? ` (${esc(x.nome)})` : ''), DIV(x.div))).join('')}</ul>` : ''}
<div class="acao"><button type="button" class="grande" id="btn-nova-temporada">Começar ${v.temporada}</button></div></main>`;
}

// ---------- perdeu o cargo ----------
export function telaSemClube(v) {
  const s = v.presidente.saida, c = clube(s.clube), online = v.modo === 'online';
  const [t, p] = { falencia: ['Acabou o dinheiro', `A dívida ${com('do', c.id)} passou do limite, as contas foram bloqueadas e o conselho entregou o clube a uma junta.`], demissao: ['O conselho demitiu você', `A confiança chegou a zero. A nota oficial ${com('do', c.id)} agradece os serviços prestados em duas linhas.`], saida: ['Você deixou o cargo', `${com('O', c.id)} já tem outro presidente, e ele já reclamou da herança.`] }[s.tipo];
  return `<main class="final"><section>${estadio({ gramado: 30, noite: true, dono: c, nivel: 1, cheio: 0.1, letreiro: false })}<div class="heroi">${escudo(c, 120)}</div></section><h1>${t}</h1><p>${esc(p)}</p>
<ul class="numeros"><li><strong>${s.ano}</strong><span>semana ${s.semana}</span></li><li><strong class="${s.caixa < 0 ? 'neg' : ''}">${reais(s.caixa)}</strong><span>em caixa</span></li><li><strong>${Math.max(0, Math.round(s.conselho))}</strong><span>confiança</span></li></ul>
${v.presidente.carreira.length ? `<h2>A sua carreira</h2>${carreira(v.presidente.carreira)}` : ''}
<h2>Recomeçar em outro clube</h2><p>${v.vagos.length ? `Estes clubes da Série D ${v.semana > 1 ? 'estão mal na tabela e ' : ''}aceitam conversar. O mundo continua de onde parou.${online ? ' Enquanto você está sem clube, a liga segue sem esperar por você. Dá para assumir um depois.' : ''}` : 'Nesta semana nenhum clube está contratando. Tente de novo na próxima.'}</p>
<ul class="clubes">${v.vagos.slice(0, 16).map((id) => linhaVago(v, id)).join('')}</ul>
<div class="acao">${v.modo === 'solo' ? '<button type="button" id="btn-solo">Começar outra carreira do zero</button>' : '<button type="button" id="btn-so-olhar">Agora não</button><button type="button" id="btn-sair-sala">Sair da liga</button>'}<button type="button" class="texto claro" id="btn-inicio">Voltar ao início</button></div></main>`;
}
const linhaVago = (v, id) => { const c = clube(id), k = ligaDe(v, id), tab = v.ligas[k].tab, pos = v.semana > 1 ? `${classificar(tab).indexOf(id) + 1}º no grupo ${k[1]}, ${plural(tab[id].p, 'ponto', 'pontos')}` : `${esc(c.cidade)}, ${c.uf}`; return `<li><button type="button" class="linha-clube" data-acao="assumir" data-clube="${id}">${escudo(c, 40)}<span><b>${esc(c.nome)}</b><small>${pos}</small></span><span class="direita"><b>Assumir</b></span></button></li>`; };
const EVENTO = { campeao: 'campeão', subiu: 'subiu', caiu: 'caiu', falencia: 'faliu', demissao: 'demitido' };
export const carreira = (c) => `<ul class="extrato">${[...c].reverse().map((x) => `<li><span>${x.ano}: ${nomeDe(x.clube)}, Série ${x.div}</span><b>${x.pos ? x.pos + 'º' : ''}${x.evento ? `${x.pos ? ', ' : ''}${EVENTO[x.evento]}` : ''}${x.copa ? ', Copa do Brasil' : ''}</b></li>`).join('')}</ul>`;

export const confirmar = ({ titulo, texto, sim, acao, bom = false }) => `<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="acao dupla"><button type="button" id="btn-cancelar">Voltar</button><button type="button" class="${bom ? 'grande' : 'perigo'}" data-acao="${acao}">${esc(sim)}</button></div>`;
