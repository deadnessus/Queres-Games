// A aba Olheiro do Mercado e o que ele diz nas outras telas. O motor manda só os dados (motor/olheiro.js): as frases nascem aqui, com a situação de agora.
import { esc, reais, comNome, ela, minuscula, setorDe, comparar, teto, avisosDe, linhaJogador, etiquetasDaComissao } from './base.js';
import { membro } from '../dados/comissao.js';
import { chanceDeLevar } from '../motor/mercado.js';
import { paraGarantir } from '../motor/olheiro.js';

// Quem é o olheiro do clube e como as frases o chamam: "Ester acha...", "O motorista da van acha...".
export const olheiroDo = (e) => { const x = membro(e.comissao.olheiro?.id); return x && { ...x, chama: esc(x.chama ?? x.nome.split(' ')[0]) }; };
const perto = (v) => `perto de ${reais(v)}`;
const pcts = (p) => Math.round(p * 20) * 5; // de 5 em 5: é conta de cabeça, não de computador
const chance = (p) => (pcts(p) < 5 ? 'é quase nenhuma' : pcts(p) > 95 ? 'é quase certa' : `é de uns ${pcts(p)}%`);
const chanceCurta = (p) => (pcts(p) < 5 ? 'quase sem chance' : `chance de ${pcts(p)}%`);
export const indicado = (v, id) => (v.eu.olheiro?.compras.some((c) => c.j.id === id) ? '<span class="tag bom">indicação do olheiro</span>' : '');

// ---------- quem trazer ----------
const COMO = { leilao: 'oferta', livre: 'luvas', compra: 'compra', aluguel: 'aluguel' };
const BOTAO = { leilao: 'Fazer a minha oferta', livre: 'Ver contratação', compra: 'Fazer proposta', aluguel: 'Propor aluguel' };
function porqueTrazer(v, { j, de, humano, via, preco, titular, lote }) {
  const e = v.eu, f = [], promessa = j.idade < 23 && j.pot >= j.forca + 5, leilao = via === 'leilao' && v.lotes.find((l) => l.id === lote);
  if (e.olheiro.foco === 'promessa' && promessa) f.push('Aposta para crescer e render depois.');
  if (j.idade >= 33) f.push(`Tem ${Math.floor(j.idade)} anos: resolve agora, mas não dá revenda.`);
  if (humano) f.push(`Quem decide é o outro presidente. ${reais(preco)} é o valor de mercado com uma folga.`);
  else if (leilao) f.push(`Está em leilão. Com ${reais(preco)}, a chance de levar ${chance(chanceDeLevar(preco, leilao.palpite ?? preco))}${v.presidentes.length > 1 ? ', sem contar os outros presidentes' : ''}.`);
  else if (via === 'livre') f.push('Está sem clube e assina na hora.');
  else if (via === 'aluguel') f.push(`${comNome('O', de)} deve emprestar por ${perto(preco)} até o fim do ano. Você paga o salário.`);
  else f.push(`${comNome('O', de)} deve vender por ${perto(preco)}. ${j.fim === v.temporada ? 'O contrato acaba neste ano, e isso baixa o preço.' : titular ? 'Ele é titular lá.' : 'Ele é reserva lá.'}`);
  return f.join(' ');
}
function cartaoDeCompra(v, c, i) {
  const { j } = c, dados = c.via === 'leilao' ? `data-acao="fazer-oferta" data-id="${c.lote}"` : `data-acao="ver-jogador" data-jog="${j.id}" data-tipo="${c.via === 'aluguel' ? 'aluguel' : 'compra'}"`;
  return `<li class="${c.feito ? 'minha' : i ? '' : 'primeiro'}">${i ? '' : '<p class="selo">Indicação da semana</p>'}<div class="linha3">${linhaJogador(j, `, ${c.de ? comNome('do', c.de) : 'sem clube'}`)}<span class="dados"><small>${COMO[c.via]}</small><strong>${reais(c.preco)}</strong></span></div>
<p class="tags">${setorDe(j) === v.eu.pede ? `<span class="tag bom">pedido ${ela(v.eu) ? 'da técnica' : 'do técnico'}</span>` : ''}${comparar(v.eu, j)}${avisosDe(j)}${teto(j) ? `<span class="tag bom">${teto(j)}</span>` : ''}<span class="tag">${reais(j.salario)}/semana</span>${c.humano ? '<span class="tag risco">de outro presidente</span>' : ''}</p><p class="situacao">${porqueTrazer(v, c)}</p>
${c.feito ? `<p class="situacao bom">${c.via === 'leilao' ? 'Oferta enviada.' : 'Proposta enviada.'} ${c.humano && c.via !== 'leilao' ? 'Falta o outro presidente responder.' : 'A resposta sai na virada.'}</p>` : c.nao || v.eu.pronto ? `<p class="situacao aviso">${esc(c.nao ?? 'A sua semana está encerrada.')}</p>` : `<button type="button" ${i ? '' : 'class="grande"'} ${dados}>${BOTAO[c.via]}</button>`}</li>`;
}

// ---------- quem vender, renovar ou emprestar ----------
function conselho(v, x, j) { // o que fazer com ele, por quê e o que a ficha do jogador já mostra: a chance de vender ou o que ele pede
  const e = v.eu, anos = Math.floor(j.idade), vende = j.chances?.querem ? `Em leilão a preço baixo, a chance de vender ${chance(j.chances.barato)}.` : '', folga = `${reais(j.salario)} por semana`;
  if (x.porque === 'empresta') return ['Emprestar', 'Tem futuro, mas quase não joga aqui. Emprestado, ganha jogo, cresce mais e volta no fim do ano.'];
  if (x.porque === 'renova') return ['Renovar', `O contrato acaba neste ano, e ${j.idade <= 23 && j.pot >= j.forca + 5 ? 'ele ainda vai crescer' : 'o time sentiria a falta dele'}.`, `Para ficar até ${j.renova.fim}, ele pede ${reais(j.renova.salario)} por semana e ${reais(j.renova.luvas)} de luvas.${j.renova.nao ? ` Por enquanto não dá: ${esc(minuscula(j.renova.nao))}` : ''}`];
  return ['Vender', { sai: `O contrato acaba neste ano, e ele não renova na Série ${e.div}. Ou você vende, ou ele sai de graça.`, acaba: 'O contrato acaba neste ano, e ele é reserva. Vender rende mais do que deixar sair de graça.', cai: `Aos ${anos} anos, vale ${reais(j.valor)} hoje e deve valer ${perto(x.depois)} no ano que vem.`, banco: `É reserva e ganha ${folga}. Sem ele, o time é o mesmo e a folha cai.`, caixa: `O caixa está apertado, e o time quase não sentiria a falta dele. Ganha ${folga}.` }[x.porque], vende];
}
function cartaoDeVenda(v, x) {
  const j = v.eu.elenco.find((y) => y.id === x.jog); if (!j) return ''; const [que, porque, mais = ''] = conselho(v, x, j), aluga = que === 'Emprestar';
  return `<li><div class="linha3">${linhaJogador(j, `, ${j.lesao ? 'machucado' : j.suspenso ? 'suspenso' : v.eu.titulares.includes(j.id) ? 'titular' : 'reserva'}`)}<span class="dados"><small>${aluga ? 'aluguel' : que === 'Renovar' ? 'vale' : 'deve render'}</small><strong>${reais(que === 'Renovar' ? j.valor : x.preco)}</strong></span></div>
<p class="situacao"><b>${que}.</b> ${porque} ${mais}</p><button type="button" data-acao="abrir-jogador" data-jog="${j.id}">${{ Vender: 'Ver opções de venda', Renovar: 'Ver renovação', Emprestar: 'Ver opções' }[que]}</button></li>`;
}

// ---------- a aba ----------
const FOCO = [['time', 'Reforço para já'], ['promessa', 'Promessas'], ['barato', 'Bom e barato']], SETORES = [[null, 'Todos'], ['GOL', 'Goleiro'], ['DEF', 'Defesa'], ['MEI', 'Meio'], ['ATA', 'Ataque']];
export function abaOlheiro(v) {
  const e = v.eu, o = olheiroDo(e), r = e.olheiro, trava = e.pronto ? 'disabled' : '';
  if (!o) return `<h2>O clube está sem olheiro</h2><p class="nota">Ele procura sozinho e entrega um relatório por semana: quem trazer, quem vender e por quanto. Também calcula quanto o outro clube aceita e a chance de ganhar um leilão.</p>
<div class="acao"><button type="button" class="grande" data-acao="ver-comissao" data-papel="olheiro" ${trava}>Ver olheiros</button></div><p class="nota">Preencher a vaga não usa a agenda, e o primeiro relatório sai na hora.</p>`;
  const vazio = r.foco === 'promessa' ? 'Nenhuma promessa ao alcance do caixa nesta semana.' : 'Ninguém melhor do que o seu time e que caiba no caixa nesta semana.';
  return `<h2>${o.f ? 'Relatório da olheira' : 'Relatório do olheiro'}</h2>
<div class="chips pedidos" role="group" aria-label="O que o olheiro procura">${FOCO.map(([k, t]) => `<button type="button" data-acao="olheiro-${k}" ${k === r.foco ? 'aria-current="true"' : ''} ${trava}>${t}</button>`).join('')}</div>
<div class="chips" role="group" aria-label="Setor">${SETORES.map(([k, t]) => `<button type="button" data-acao="olheiro-setor-${(k ?? 'todos').toLowerCase()}" ${k === r.setor ? 'aria-current="true"' : ''} ${trava}>${t}</button>`).join('')}</div>
<h3>Quem trazer</h3>${r.compras.length ? `<ul class="lotes">${r.compras.map((c, i) => cartaoDeCompra(v, c, i)).join('')}</ul>` : `<p class="dica">${vazio} Tente outro pedido ou outro setor.</p>`}
<h3>No seu elenco</h3>${r.vendas.length ? `<ul class="lotes">${r.vendas.map((x) => cartaoDeVenda(v, x)).join('')}</ul>` : `<p class="dica">${o.chama} não vê ninguém para vender agora.</p>`}
<h3>Quem procura</h3><div class="ficha atual"><b>${esc(o.nome)}</b><span>${esc(o.frase)}</span><span class="tags">${etiquetasDaComissao(o.ef)}<span class="tag ruim">${reais(e.comissao.olheiro.salario)} por semana</span></span><button type="button" data-acao="ver-comissao" data-papel="olheiro" ${trava}>Trocar de olheiro</button></div>
<p class="nota">O relatório muda toda semana. Os preços são palpite, e quem contrata e vende é você. Pedir outra busca não usa a agenda.</p>`;
}
// Na Mesa: a primeira indicação e a primeira venda que ainda dá para fazer. Com uma proposta em aberto para um setor, a indicação passa a ser de outro.
export function recadoDoOlheiro(v) {
  const e = v.eu, o = olheiroDo(e); if (!o || e.pronto) return '';
  const { compras } = e.olheiro, abertos = compras.filter((k) => k.feito).map((k) => setorDe(k.j)), c = compras.find((k) => !k.feito && !k.nao && !abertos.includes(setorDe(k.j))), x = e.olheiro.vendas[0], j = x && e.elenco.find((y) => y.id === x.jog); if (!c && !j) return '';
  return `<button type="button" class="canteiro" id="btn-ver-olheiro"><b>${o.f ? 'Relatório da olheira' : 'Relatório do olheiro'}</b>${c ? `<span><b>Trazer:</b> ${esc(c.j.nome)}, ${c.j.pos}, força ${c.j.forca}. ${{ leilao: 'Oferta', livre: 'Luvas de', compra: 'Compra', aluguel: 'Aluguel' }[c.via]} ${c.via === 'livre' ? reais(c.preco) : perto(c.preco)}.</span>` : ''}${j ? `<span><b>${conselho(v, x, j)[0]}:</b> ${esc(j.nome)}, ${j.pos}, força ${j.forca}.</span>` : ''}<small>Ver o relatório inteiro</small></button>`;
}

// ---------- o que ele diz nas janelas ----------
export function naOferta(v, l, valor) {
  const o = olheiroDo(v.eu); if (!o || !l.palpite) return '';
  return `<p class="situacao olho">${o.chama} calcula que a chance de levar com esta oferta ${chance(chanceDeLevar(valor, l.palpite))}${v.presidentes.length > 1 ? ', sem contar os outros presidentes' : ''}.</p>`;
}
export function naProposta(v, n, tipo, valor) { // valores prontos: o palpite e o que cobre o erro dele
  const o = olheiroDo(v.eu), p = n.palpite?.[tipo]; if (!o || n.humano || !n.clube) return '';
  if (!p) return `<p class="situacao olho">${o.chama} não conhece este clube. O preço fica por sua conta.</p>`;
  const certo = paraGarantir(p, o.ef.erro), chip = (nome, acao, x) => `<button type="button" data-acao="${acao}" data-v="${x}" ${x === valor ? 'aria-current="true"' : ''}>${nome}<small>${reais(x)}</small></button>`;
  return `<div class="chips dois" role="group" aria-label="Valores do olheiro">${chip('Palpite', 'valor-palpite', p)}${chip('Para garantir', 'valor-garantido', certo)}</div><p class="situacao olho">${o.chama} acha que ${comNome('o', n.clube)} aceita ${perto(p)}${o.ef.compra ? ', já com desconto' : ''}. Costuma errar até ${Math.round(o.ef.erro * 100)}%.</p>`;
}
export function naPropostaDeles(v, p) {
  const o = olheiroDo(v.eu); if (!o || !p.palpite) return '';
  return `<p class="situacao olho"><b>${o.chama}:</b> ${{ boa: 'boa oferta, no valor de mercado ou acima', justa: 'oferta justa, um pouco abaixo do valor de mercado', baixa: 'oferta baixa para o que ele vale' }[p.palpite.nota]}.${p.palpite.pede ? ` Dá para pedir ${perto(p.palpite.pede)}.` : p.humano ? '' : ' Não deve subir muito.'}</p>`;
}
export function noJogador(v, j) { // na ficha de quem é do clube: o conselho e a chance de vender em cada preço
  const o = olheiroDo(v.eu), x = v.eu.olheiro?.vendas.find((y) => y.jog === j.id); if (!o) return { conselho: '', chance: () => '' };
  const [que, porque] = x ? conselho(v, x, j) : [];
  return { conselho: que ? `<p class="dica"><b>${o.chama} sugere ${que.toLowerCase()}.</b> ${porque}</p>` : '', chance: (k) => (j.chances ? `<small>${chanceCurta(j.chances[k])}</small>` : '') };
}
