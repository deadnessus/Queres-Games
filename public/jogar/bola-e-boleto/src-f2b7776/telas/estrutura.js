// O clube fora do campo: as abas Estádio, CT e base, e Marca, e as janelas de obra, verba, garoto e camisa.
import { esc, num, reais, plural, minuscula, barra, semanas, comNome, idade, teto, comparar, seletor, etiquetas, efeitosDaObra, clube } from './base.js';
import { estadio, centro, vitrine, camisa } from './cenario.js';
import { OBRAS, VERBAS, CAMPANHAS, MODELOS, TECIDOS, obra, fama, reacao } from '../dados/estrutura.js';
import { orcamento } from '../motor/obras.js';
import { resumoDoPublico } from '../motor/plateia.js';
import { CLIMAS } from '../motor/partida.js';
import { modelo, tecido, custoDaPeca, efeitoDoPreco } from '../motor/marca.js';
import { ECON, FECHADO_NA_OBRA } from '../motor/regras.js';

const dec = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 }), pct = (x) => `${Math.round(Math.abs(x) * 100)}%`;
const sinal = (x) => (Math.abs(x) < 0.05 ? '0' : (x > 0 ? '+' : '−') + dec(Math.abs(x)));
const tag = (t, cor = '') => `<span class="tag ${cor}">${t}</span>`;

// ---------- desenhos com o que este clube tem ----------
export const meuEstadio = (e, noite = false, letreiro = true) => estadio({ gramado: e.gramado, noite, letreiro, dono: clube(e.id), nivel: e.estrutura.arquibancada, iluminacao: e.estrutura.luz, bar: e.estrutura.lanchonete, loja: e.estrutura.loja, cheio: Math.min(1, e.estadio.procura / e.estadio.total), obra: e.obras.find((o) => obra(o.id).onde === 'estadio')?.id ?? null });
const desenhos = {
  geral: meuEstadio, estadio: meuEstadio,
  ct: (e) => centro({ campos: e.estrutura.campos, academia: e.estrutura.academia, garotos: Math.min(10, e.base.garotos.length), dono: clube(e.id), obras: e.obras.filter((o) => obra(o.id).onde === 'ct').map((o) => o.id) }),
  marca: (e) => vitrine({ modelo: e.camisa?.modelo ?? null, dono: clube(e.id), loja: e.estrutura.loja }),
};
export const desenho = (e, parte) => desenhos[parte](e);

// ---------- obras ----------
const nivelDe = (e, o) => e.estrutura[o.id];
const degraus = (n, total, para) => `<span class="degraus" role="img" aria-label="Nível ${n} de ${total}">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'ok' : i < para ? 'vem' : ''}"></i>`).join('')}</span>`;
export const andamento = (o) => `${barra(o.semanas - o.faltam, o.semanas)}<small class="${o.parada ? 'ruim' : ''}">${o.parada ? `Parada: falta ${reais(o.parcela)} em caixa para a parcela.` : `${o.faltam === 1 ? 'Falta 1' : `Faltam ${o.faltam}`} de ${semanas(o.semanas)}. ${reais(o.parcela)} por semana.`}</small>`;
function cartaoDaObra(e, o) {
  const n = nivelDe(e, o), atual = o.niveis[n], prox = o.niveis[n + 1], feita = e.obras.find((x) => x.id === o.id), tem = efeitosDaObra(o.id, n);
  return `<button type="button" class="ficha obra" data-acao="ver-obra" data-id="${o.id}"><small>${o.nome}</small><b>${atual.nome}</b>${degraus(n, o.niveis.length - 1, feita ? feita.para : 0)}${tem.length ? `<span class="tags">${tem.map((x) => tag(x, 'bom')).join('')}</span>` : ''}
${feita ? `<span class="construindo"><b>Em obra: ${minuscula(prox.nome)}</b>${andamento(feita)}</span>` : prox ? `<span class="proximo">A seguir: ${minuscula(prox.nome)}, ${reais(prox.custo)}</span>` : '<span class="proximo">Não há o que melhorar aqui.</span>'}</button>`;
}
const obrasDe = (e, onde) => OBRAS.filter((o) => o.onde === onde).map((o) => cartaoDaObra(e, o)).join('');
export function janelaObra(v, id) {
  const e = v.eu, o = obra(id), n = nivelDe(e, o), atual = o.niveis[n], prox = o.niveis[n + 1], feita = e.obras.find((x) => x.id === id), nao = e.pronto ? 'A sua semana está encerrada.' : e.naoConstroi[id], c = prox && orcamento(id, n + 1);
  const avisos = c && [id === 'arquibancada' && `Enquanto durar, ${pct(FECHADO_NA_OBRA)} dos lugares ficam fechados.`, 'Sem dinheiro para a parcela, a obra para e espera. Não vira dívida.'].filter(Boolean).join(' ');
  return `<h2>${o.nome}</h2><p>${o.texto}</p><p class="dica"><b>Hoje: ${minuscula(atual.nome)}.</b> ${atual.frase}${id === 'gramado' ? ` O campo está em ${Math.round(e.gramado)} de 100.` : ''}</p>
${feita ? `<h3>Em obra: ${minuscula(prox.nome)}</h3><div class="construindo">${andamento(feita)}</div>` : prox ? `<h3>A seguir: ${minuscula(prox.nome)}</h3><p class="tags">${efeitosDaObra(id, n + 1).map((x) => tag(x, 'bom')).join('')}${prox.manter > atual.manter ? tag(`manutenção +${reais(prox.manter - atual.manter)} por semana`, 'ruim') : ''}</p>
<ul class="numeros"><li><strong>${reais(c.entrada)}</strong><span>de entrada</span></li><li><strong>${reais(c.parcela)}</strong><span>por semana</span></li><li><strong>${c.semanas}</strong><span>semanas</span></li></ul><p class="nota">${avisos}</p>
${nao ? `<p class="dica">${esc(nao)}</p>` : `<button type="button" class="grande" data-acao="comecar-obra" data-id="${id}">Assinar a obra de ${reais(c.custo)}</button>`}` : '<p class="dica">Está no nível mais alto.</p>'}
<h3>O caminho todo</h3><ol class="escada caminho">${o.niveis.slice(1).map((x, i) => `<li class="${i < n ? 'feito' : ''}"><span>${x.nome}<small>${efeitosDaObra(id, i + 1)[0]}</small></span><b>${i < n ? 'pronto' : reais(x.custo)}</b></li>`).join('')}</ol><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}

// ---------- estádio ----------
function comoEstaOEstadio(e) {
  const s = e.estadio, sobra = s.procura - s.total, falta = 1 - s.espaco, v = [];
  if (e.obras.some((o) => o.id === 'arquibancada')) v.push(`Com a obra, ${pct(FECHADO_NA_OBRA)} da arquibancada está fechada.`);
  if (s.alugados) v.push(`A Série ${e.div} exige ${num(ECON[e.div].minimo)} lugares. Os ${num(s.alugados)} que faltam são de arquibancada alugada: ${reais(s.aluguel)} por semana.`);
  v.push(sobra > 0 ? `Num jogo comum, ${num(sobra)} pessoas ficariam de fora.` : s.procura < s.total * 0.5 ? 'Num jogo comum, mais da metade dos lugares fica vazia. Antes de crescer, faltam torcida e vitórias.' : 'Num jogo comum, cabe todo mundo.');
  if (falta > 0.02) v.push(`Com pouco lugar, a torcida cresce ${pct(falta)} mais devagar.`);
  return v.join(' ');
}
const PAGA = 'Você paga 40% ao assinar e o resto em parcelas, uma por semana.';
export function abaEstadio(v) {
  const e = v.eu, s = e.estadio;
  return `<ul class="numeros"><li><strong>${num(s.total)}</strong><span>lugares</span></li><li><strong>${num(s.procura)}</strong><span>querem ir ao jogo</span></li><li><strong>${sinal(s.empurrao)}</strong><span>de força em casa</span></li></ul>
<p class="nota">${comoEstaOEstadio(e)}</p>${cartaoDoPublico(v)}<h2>Obras no estádio</h2><p class="nota">Uma por vez. ${PAGA} A manutenção de tudo custa ${reais(s.custo)} por semana.</p>${obrasDe(e, 'estadio')}`;
}

// ---------- quem foi aos jogos em casa ----------
const vezes = (n) => plural(n, 'jogo', 'jogos'), QUE = { copa: 'Copa do Brasil', mata: 'Mata-mata', liga: '' };
// O resumo, no Estádio e em Dinheiro. A janela tem jogo por jogo.
export function cartaoDoPublico(v) {
  const l = v.eu.plateia; if (!l.length) return '<p class="dica">O público de cada jogo em casa vai aparecer aqui depois do primeiro.</p>';
  const r = resumoDoPublico(l.at(-1)), u = r.jogos.at(-1);
  return `<button type="button" class="ficha publico" id="btn-ver-publico"><small>Público em casa em ${r.ano}</small><b>Média de ${num(r.media)} em ${vezes(r.jogos.length)}</b><span>O último: ${num(u.publico)} contra ${comNome('o', u.rival)}. O maior: ${num(r.maior.publico)}.</span><span class="vermais">Ver jogo por jogo</span></button>`;
}
function linhaDoPublico(j) {
  const nota = [j.lugares && (j.lotou ? `Lotado${j.fora ? `, ${num(j.fora)} de fora` : ''}` : `${Math.round(j.cheio * 100)}% dos ${num(j.lugares)} lugares`), j.preco && `ingresso a R$\u00a0${j.preco}`, CLIMAS[j.clima]?.nome.toLowerCase()].filter(Boolean).join(', ');
  return `<li><p><span>Semana ${j.s}${QUE[j.comp] ? `, ${QUE[j.comp]}` : ''}<b>${j.gf} x ${j.gs} contra ${comNome('o', j.rival)}</b></span><strong>${num(j.publico)}</strong></p>${j.lugares ? barra(j.publico, j.lugares) : ''}${nota ? `<small>${nota}</small>` : ''}</li>`;
}
function anoDoPublico(r) {
  return `<ul class="numeros"><li><strong>${num(r.media)}</strong><span>de média</span></li><li><strong>${num(r.maior.publico)}</strong><span>o maior</span></li>${r.ocupacao === null ? '' : `<li><strong>${Math.round(r.ocupacao * 100)}%</strong><span>de lotação</span></li>`}</ul>
<p class="miudo">${r.lotados ? `Lotou em ${vezes(r.lotados)}. ` : ''}${r.renda ? `Renda dos ingressos: ${reais(r.renda)}.` : ''}</p><ol class="plateia">${[...r.jogos].reverse().map(linhaDoPublico).join('')}</ol>`;
}
export function janelaPublico(v) {
  const [hoje, ...antes] = v.eu.plateia.map(resumoDoPublico).reverse(); if (!hoje) return null;
  return `<h2>Público em casa</h2><p>A barra mostra quanto do estádio encheu. Jogo com o mando vendido não entra.</p><h3>${hoje.ano}, Série ${hoje.div}</h3>${anoDoPublico(hoje)}
${antes.length ? `<h3>Anos anteriores</h3>${antes.map((r) => `<details class="grupo"><summary>${r.ano}, Série ${r.div} <small>média ${num(r.media)}</small></summary>${anoDoPublico(r)}</details>`).join('')}` : ''}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}

// ---------- centro de treinamento e base ----------
const cartaoDaVerba = (e, qual, n, tags) => { const x = VERBAS[qual][n]; return `<button type="button" class="ficha vaga" data-acao="ver-verba" data-qual="${qual}" ${e.pronto ? 'disabled' : ''}><small>${qual === 'base' ? 'Verba da base' : 'Comunicação'}</small><b>${x.nome}</b><span class="tags">${tags(x)}${x.custo ? tag(`${reais(x.custo)} por semana`, 'ruim') : tag('sem custo')}</span></button>`; };
const naBase = (x) => `${tag(`${plural(x.garotos, 'garoto', 'garotos')} por ano`, 'bom')}${tag(`chegam com força ${Math.round(x.forca)}`, 'bom')}${tag(`podem crescer de ${x.futuro[0]} a ${x.futuro[1]}`, 'bom')}`;
const naMarca = (x) => (x.marca ? tag(`marca +${x.marca}`, 'bom') : tag('ninguém cuida da marca'));
export function abaCT(v) {
  const e = v.eu, g = e.base.garotos;
  return `<h2>Obras no centro de treinamento</h2><p class="nota">Uma por vez, separada da obra do estádio. ${PAGA}${e.estadio.ct ? ` A manutenção custa ${reais(e.estadio.ct)} por semana.` : ''}</p>${obrasDe(e, 'ct')}
<h2>Base</h2><p class="nota">Metade dos garotos do ano chega na semana 10 e metade na virada. Treinam sozinhos e não recebem salário. Com 18 anos, quem está pronto sobe para o elenco no fim do ano. Com 19, sobe ou vai embora.</p>${cartaoDaVerba(e, 'base', e.base.verba, naBase)}
<h2>Garotos</h2>${g.length ? `<ul class="lista garotos">${g.map((j) => `<li><span class="forca">${j.forca}</span><span class="quem"><b>${esc(j.nome)}</b><small>${j.pos}, ${idade(j)}</small><span class="tags">${teto(j) ? tag(teto(j), 'bom') : ''}${j.idade >= 17 ? comparar(e, j) : ''}</span></span><button type="button" data-acao="ver-garoto" data-jog="${j.id}" ${j.idade < 17 || e.pronto ? 'disabled' : ''}>${j.idade < 17 ? 'Aos 17' : 'Subir'}</button></li>`).join('')}</ul>` : '<p class="dica">A base está vazia. A turma nova chega na semana 10 e na virada do ano.</p>'}`;
}
export function janelaVerba(v, qual) {
  const e = v.eu, base = qual === 'base', atual = base ? e.base.verba : e.marca.comunicacao, trava = e.pronto || e.naoMudaVerba;
  return `<h2>${base ? 'Quanto vai para a base?' : 'Quem cuida da marca?'}</h2><p>${base ? 'Sai toda semana. O que conta é a média do ano: mudar só na última semana não melhora a turma.' : 'Sai toda semana. A marca muda devagar: a diferença aparece em uns dois meses.'}</p>
<p class="dica">${e.naoMudaVerba ? esc(e.naoMudaVerba) : v.semana === 1 ? 'Nesta semana, mudar não usa a agenda.' : 'Mudar usa um espaço da agenda. Se mudar as duas verbas na mesma semana, continua sendo um só.'}</p>
${VERBAS[qual].map((x, n) => { const dentro = `<b>${x.nome}</b><span>${x.frase}</span><span class="tags">${n === atual ? tag('é o que o clube tem hoje', 'risco') : ''}${(base ? naBase : naMarca)(x)}${x.custo ? tag(`${reais(x.custo)} por semana`, 'ruim') : tag('sem custo')}</span>`; return n === atual ? `<div class="ficha atual">${dentro}</div>` : `<button type="button" class="ficha" data-acao="mudar-verba" data-qual="${qual}" data-n="${n}" ${trava ? 'disabled' : ''}>${dentro}</button>`; }).join('')}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
export function janelaGaroto(v, id) {
  const e = v.eu, j = e.base.garotos.find((x) => x.id === id); if (!j) return null;
  return `<div class="cabeca"><h2>${esc(j.nome)}</h2><p>${j.pos}, ${idade(j)}, força ${j.forca}${teto(j) ? `, ${teto(j)}` : ''}.</p></div><p class="tags centro">${comparar(e, j)}${tag(`${reais(j.salario)} por semana`, 'ruim')}${tag(`contrato até ${v.temporada + 2}`)}</p>
<p>No elenco, ele passa a receber salário, treina com os titulares e joga quando o técnico quiser. Na base, continua crescendo sem custo.</p>${j.nao ? `<p class="dica">${esc(j.nao)}</p>` : `<button type="button" class="grande" data-acao="subir-garoto" data-jog="${j.id}">Subir para o elenco</button>`}<button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}

// ---------- marca, campanhas e camisa ----------
const peso = (x, nome) => (Math.abs(x - 1) < 0.005 ? tag(`${nome}: normal`) : tag(`${nome} ${x > 1 ? '+' : '−'}${pct(x - 1)}`, x > 1 ? 'bom' : 'ruim'));
export function abaMarca(v) {
  const e = v.eu, m = e.marca, c = e.camisa, vai = Math.round(m.alvo) - Math.round(m.valor);
  return `<h2>Camisa de ${v.temporada}</h2>${c ? camisaNaLoja(e) : `<p class="nota">Você escolhe o modelo, o tecido, o preço e quantas fazer. A encomenda é paga na hora, e a venda anda sozinha até o fim do ano.</p>${e.pronto || e.novaCamisa.nao ? `<p class="dica">${esc(e.novaCamisa.nao ?? 'A sua semana está encerrada.')}</p>` : '<button type="button" class="grande largo-todo" data-acao="ver-camisa">Lançar a camisa do ano</button>'}`}
<h2>Marca: ${minuscula(fama(m.valor))}</h2><ul class="medidores"><li><span>Marca</span>${barra(m.valor, 100)}<b>${Math.round(m.valor)}</b></li></ul>
<p class="tags soltas">${peso(m.patrocinio, 'próximo patrocínio')}${peso(m.camisa, 'venda de camisas')}</p>
<p class="nota">O normal na Série ${e.div} é ${m.normal}. ${Math.abs(vai) < 1 ? 'Neste ritmo, fica onde está.' : `Neste ritmo, ${vai > 0 ? 'sobe' : 'desce'} até perto de ${Math.round(m.alvo)}.`} Vitórias, campanhas e camisa na rua ajudam.</p>${cartaoDaVerba(e, 'comunicacao', m.comunicacao, naMarca)}
<h2>Campanhas</h2><div class="iniciativas">${CAMPANHAS.map((x) => { const k = e.campanhas.find((y) => y.id === x.id); return `<button type="button" class="opcao" data-acao="campanha-${x.id}" data-id="${x.id}" ${k.nao || k.feita || e.pronto ? 'disabled' : ''}><b>${x.nome}${k.feita ? ' ✓' : ''}</b><span>${k.feita ? esc(k.resultado ?? 'Feita nesta semana.') : k.nao ? `${esc(k.nao)}.` : x.texto}</span><span class="tags">${etiquetas(k.feita && k.efeito ? { ef: k.efeito } : { ef: k.ef, incerto: k.incerto })}</span></button>`; }).join('')}</div><p class="nota">Cada campanha usa um espaço da agenda.</p>`;
}
function camisaNaLoja(e) {
  const c = e.camisa, k = clube(e.id), lucro = c.receita - c.gasto;
  return `<div class="produto">${camisa(c.modelo, k.cores, k.sigla, 92)}<div><b>${modelo(c.modelo).nome}, tecido ${tecido(c.tecido).nome.toLowerCase()}</b><p>${reacao(c.gosto)}</p><p class="tags">${tag(`${reais(c.preco)} cada`)}${c.faltou ? tag(`${num(c.faltou)} ficaram sem`, 'ruim') : ''}</p></div></div>
<ul class="numeros"><li><strong>${num(c.vendidas)}</strong><span>vendidas</span></li><li><strong>${num(c.estoque)}</strong><span>na loja</span></li><li><strong class="${lucro < 0 ? 'neg' : 'pos'}">${reais(lucro, true)}</strong><span>${lucro < 0 ? 'falta para se pagar' : 'de lucro'}</span></li></ul>
<button type="button" class="largo-todo" data-acao="ver-remessa" ${e.remessa.nao || e.pronto ? 'disabled' : ''}>Pedir mais camisas</button>${e.remessa.nao ? `<p class="nota">${esc(e.remessa.nao)}</p>` : ''}`;
}
const dezena = (n) => Math.round(n / 10) * 10;
// Quantas devem sair no ano com estas escolhas: o pior e o melhor caso do modelo.
export function previsao(e, n) { const q = e.novaCamisa.procura * tecido(n.tecido).vende * efeitoDoPreco(n.preco, e.novaCamisa.referencia); return modelo(n.modelo).gosto.map((g) => dezena(q * g)); }
const pecas = (n) => plural(n, 'camisa', 'camisas');
export function janelaCamisa(v, n) {
  const e = v.eu, k = clube(e.id), [pior, melhor] = previsao(e, n), custo = custoDaPeca(e.div, tecido(n.tecido)) * n.qtd, m = modelo(n.modelo);
  return `<h2>A camisa de ${v.temporada}</h2><div class="modelos" role="group" aria-label="Modelo">${MODELOS.map((x) => `<button type="button" data-acao="camisa-modelo" data-v="${x.id}" ${x.id === n.modelo ? 'aria-current="true"' : ''}>${camisa(x.id, k.cores, k.sigla, 48)}<small>${x.nome}</small></button>`).join('')}</div><p class="frase">${m.frase}</p>
<div class="chips tres" role="group" aria-label="Tecido">${TECIDOS.map((x) => `<button type="button" data-acao="camisa-tecido" data-v="${x.id}" ${x.id === n.tecido ? 'aria-current="true"' : ''}><b>${x.nome}</b><small>${reais(custoDaPeca(e.div, x))} cada</small></button>`).join('')}</div><p class="frase">${tecido(n.tecido).frase}</p>
<h3>Preço na loja</h3>${seletor(n.preco, 'camisa-preco', 'o preço')}<h3>Quantas fazer</h3>${seletor(n.qtd, 'camisa-quantas', 'a quantidade', num(n.qtd))}
<p class="dica">Neste ano, a torcida deve comprar <b>de ${num(pior)} a ${num(melhor)}</b>. ${n.qtd > melhor ? 'Vai sobrar camisa.' : n.qtd < pior ? 'Vai faltar camisa.' : 'Quanto mais ousado o modelo, maior a diferença.'} Se vender todas: ${reais(n.qtd * n.preco - custo, true)} de lucro. O que encalhar volta por um quarto do custo.</p>
${custo > e.livre ? `<p class="dica">O caixa livre é de ${reais(e.livre)}.</p>` : ''}<button type="button" class="grande" data-acao="lancar-camisa" ${custo > e.livre ? 'disabled' : ''}>Encomendar por ${reais(custo)}</button><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
export function janelaRemessa(v, n) {
  const e = v.eu, r = e.remessa, custo = r.peca * n.qtd;
  return `<h2>Mais camisas</h2><p>Há ${pecas(e.camisa.estoque)} na loja. Fora da encomenda do ano, a fábrica cobra mais caro: ${reais(r.peca)} por peça.</p><h3>Quantas pedir</h3>${seletor(n.qtd, 'remessa-quantas', 'a quantidade', num(n.qtd))}
<p class="dica">${r.procura ? `Até o fim do ano, a torcida ainda deve comprar perto de ${num(Math.max(10, dezena(r.procura)))} além dessas.` : 'O que está na loja já deve dar até o fim do ano.'} Caixa livre: ${reais(e.livre)}.</p><button type="button" class="grande" data-acao="confirmar-remessa" ${custo > e.livre ? 'disabled' : ''}>Encomendar por ${reais(custo)}</button><button type="button" class="texto" id="btn-cancelar">Voltar</button>`;
}
