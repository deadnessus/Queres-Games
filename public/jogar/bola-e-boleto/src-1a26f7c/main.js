// Liga as telas ao motor. Nenhuma regra do jogo mora aqui.
import { novoMundo } from './motor/mundo.js';
import { com } from './motor/clubes.js';
import { ligaDe } from './motor/liga.js';
import { abrir, apagar, tinhaAntigo } from './motor/save.js';
import { fonteLocal } from './fonte.js';
import { membro } from './dados/comissao.js';
import * as Online from './online.js';
import { abrirJanela, fecharJanela, recado, passoDe, reais } from './telas/base.js';
import { abertura, escolherClube, fichaDoClube, telaTemporada, telaSemClube, confirmar } from './telas/inicio.js';
import { topo, menu, mesa, dia, janelaTecnicos, janelaComissao, vagaAberta, janelaPatrocinios, janelaMetas } from './telas/mesa.js';
import { mercado, janelaOferta, janelaNegocio, janelaPedir, janelaClube, FILTRO } from './telas/mercado.js';
import { elenco, janelaJogador, janelaDivida, janelaAlongar, quantasCabem, tabela, dinheiro, clubeTela } from './telas/clube.js';
import { janelaObra, janelaPublico, janelaVerba, janelaGaroto, janelaCamisa, janelaRemessa, previsao } from './telas/estrutura.js';
import { FAIXA_DE_PRECO, PEDIDO_MINIMO, PEDIDO_MAXIMO } from './motor/marca.js';
import { telaVirou, telaResumo, rodarResumo, telaResultado, plantao } from './telas/jogo.js';
import { telaOnline, telaSala, telaEntrar, telaPausada } from './telas/online.js';
import { janelaAjuda, conteudoDaAjuda } from './telas/ajuda.js';

const app = document.getElementById('app'), $ = (id) => document.getElementById(id);
let f = null;                                   // a fonte: deste aparelho ou online
let aba = 'mesa', parte = null, lado = 'geral', liga = 'D1', ordem = 'posicao', filtro = { ...FILTRO }, achados = null; // parte: do Mercado (null: a do olheiro, se houver um); lado: do Clube
let passo = null, parar = null, negocio = null; // passo do relatório da semana; resumo em andamento; janela de valor aberta
let escolha = null, sala = null;                // escolha do clube em andamento; a liga online aberta

// ---------- desenhar ----------
const marca = (el) => (el?.id ? '#' + el.id : el?.dataset?.acao ? `[data-acao="${el.dataset.acao}"]${el.dataset.id ? `[data-id="${el.dataset.id}"]` : ''}${el.dataset.jog ? `[data-jog="${el.dataset.jog}"]` : ''}` : null);
function mostrar(html, sobe = true) {
  parar?.(); parar = null; const foco = sobe ? null : marca(document.activeElement);
  app.innerHTML = html; if (sobe) scrollTo(0, 0); else if (foco) app.querySelector(foco)?.focus({ preventScroll: true });
}
const inicio = () => { Online.parar(); f = sala = escolha = null; mostrar(abertura({ solo: abrir(), antigo: tinhaAntigo() })); };
function jogo(sobe = true) {
  const v = f.v;
  if (!v.eu) return mostrar(telaSemClube(v), sobe);
  if (v.eu.rel) return relatorio();
  passo = null;
  const tela = { mesa, mercado: (x) => mercado(x, { parte: parte ?? (x.eu.olheiro ? 'olheiro' : 'leiloes'), filtro, achados }), elenco: (x) => elenco(x, ordem), tabela: (x) => tabela(x, liga), dinheiro, clube: (x) => clubeTela(x, lado) }[aba](v);
  mostrar(`${topo(v, f.prazo?.() ?? null)}<main class="aba tela-${aba}">${tela}${f.salvou === false ? '<p class="dica">Este navegador não deixou guardar o jogo. Se fechar a página, a carreira se perde.</p>' : ''}</main>${menu(v, aba)}`, sobe);
  if (aba === 'mercado' && parte === 'procurar' && !achados) buscar();
}
async function buscar() { const dono = f; achados = await dono.procurar(filtro).catch(() => []); if (dono === f && aba === 'mercado' && parte === 'procurar' && f.v.eu && !f.v.eu.rel) jogo(false); }
function relatorio() { // o que aconteceu na semana que virou: resumo, resultado e, no fim do ano, o balanço
  const v = f.v, r = v.eu.rel; passo ??= f.modo === 'solo' ? 'resultado' : 'virou';
  if (passo === 'virou') return mostrar(telaVirou(v));
  if (passo === 'resumo') return assistir(r.jogos, () => { passo = 'resultado'; relatorio(); });
  if (passo === 'temporada') return mostrar(telaTemporada(v));
  mostrar(telaResultado(v));
}
function assistir([u, ...resto], fim) { if (!u) return fim(); const outros = plantao(f.v, u); mostrar(telaResumo(u, outros)); parar = rodarResumo(u, () => { parar = null; if (resto.length) assistir(resto, fim); else fim(); }, outros); }

// ---------- decidir ----------
const minhaLiga = () => (f.v.eu && ligaDe(f.v, f.v.eu.id)) || 'D1';
const zerar = () => { aba = 'mesa'; parte = null; lado = 'geral'; liga = minhaLiga(); achados = passo = null; };
async function pedir(a) { // manda a decisão; se a liga online mudou de semana ou parou no meio, a tela acompanha e a resposta é null
  const dona = f, antes = f.v.agora, erro = await f.agir(a); if (dona !== f) return null;
  if (f.modo !== 'online' || (f.r.estado === 'jogo' && f.v.agora === antes)) return erro ?? '';
  fecharJanela(); if (f.r.estado !== 'jogo') receber(f.r); else { zerar(); jogo(); } if (erro) recado(erro); return null;
}
// Online, o motivo da recusa pode ser a decisão de outra pessoa: a mesa ou a lista que está aberta passa a mostrar a situação de agora.
function refazer(a) {
  if (!$('janela').open) return jogo(false);
  if (a.t === 'tecnico') abrirJanela(janelaTecnicos(f.v), 'alta'); else if (a.t === 'comissao') abrirJanela(janelaComissao(f.v, membro(a.id).papel), 'alta');
}
async function agir(a, { ok = null } = {}) {
  const erro = await pedir(a); if (erro === null) return false;
  if (erro) { if (f.modo === 'online') refazer(a); recado(erro); return false; }
  achados = null; negocio = null; fecharJanela(); jogo(false); if (ok) recado(ok, true); return true;
}
async function virarSozinho(verResumo) { // carreira solo: encerra e joga na hora
  fecharJanela(); await f.agir({ t: 'pronto' }); f.virar(); zerar(); passo = verResumo ? 'resumo' : 'resultado';
  if (!f.v.eu && verResumo) return assistir(f.v.presidente.saida?.rel?.jogos ?? [], () => jogo()); // perdeu o clube nesta semana: ainda assim vê o jogo
  jogo();
}
async function encerrar() { // liga online: a rodada vira quando todos encerram ou quando o prazo acaba
  fecharJanela(); const erro = await pedir({ t: 'pronto' }); if (erro === null) return; if (erro) return recado(erro);
  jogo();
}
async function viu() { const erro = await pedir({ t: 'visto' }); if (erro === null) return; if (erro) return recado(erro); passo = null; aba = 'mesa'; jogo(); }

// ---------- janelas com valor (oferta em leilão, proposta, pedido) ----------
function janelaDeValor() {
  const v = f.v, n = negocio;
  if (n.que === 'oferta') { const l = v.lotes.find((x) => x.id === n.id); return l ? abrirJanela(janelaOferta(v, l, n.valor)) : fecharJanela(); }
  if (n.que === 'pedido') { const p = v.propostas.find((x) => x.id === n.id); return p ? abrirJanela(janelaPedir(v, p, n.valor)) : fecharJanela(); }
  abrirJanela(janelaNegocio(v, n.dados, n));
}
function mudarValor(d) { const n = negocio, p = passoDe(n.valor); n.valor = Math.max(n.min, Math.min(n.max ?? 1e9, Math.round((n.valor + d * p) / 100) * 100)); janelaDeValor(); }
async function negociar(jog, tipo = 'compra') { const dados = await f.negociacao(jog); if (!f) return; if (!dados) return recado('Este jogador não está mais disponível.'); const base = tipo === 'compra' ? dados.valor : dados.aluguel; negocio = { que: 'proposta', dados, tipo, valor: dados.palpite?.[tipo] ?? base, min: Math.max(500, Math.round(base * 0.3 / 100) * 100), max: dados.humano && tipo === 'compra' ? dados.valor * 2.5 : base * 4 }; janelaDeValor(); }
function fazerOferta(id) { const l = f.v.lotes.find((x) => x.id === id); if (!l) return; negocio = { que: 'oferta', id, min: l.min, max: l.humano ? l.j.valor * 2.5 : undefined, valor: Math.max(l.min, Math.min(l.palpite ?? l.j.valor, Math.floor(f.v.eu.livre / 100) * 100)) }; janelaDeValor(); } // abre num valor que cabe no caixa
const valorPronto = (d) => { negocio.valor = +d.v; janelaDeValor(); };

// ---------- a camisa do ano: modelo, tecido, preço e quantidade mudam na mesma janela ----------
const redondo = (n, passo) => Math.round(n / passo) * passo, limite = (n, [de, ate]) => Math.max(de, Math.min(ate, n)), PEDIDO = [PEDIDO_MINIMO, PEDIDO_MAXIMO];
const passoDePecas = (n) => passoDe(n, 10, 0.1), arredondar = (n) => limite(redondo(n, passoDePecas(n)), PEDIDO);
const sugestao = (n) => { const [a, b] = previsao(f.v.eu, n); return arredondar((a + b) / 2); };
function janelaDaCamisa() { const e = f.v.eu; if (negocio?.que === 'remessa') return abrirJanela(janelaRemessa(f.v, negocio)); if (e.novaCamisa.nao) return recado(e.novaCamisa.nao); abrirJanela(janelaCamisa(f.v, negocio), 'alta'); }
function lancarCamisa() { const n = { que: 'camisa', modelo: 'listras', tecido: 'oficial', preco: f.v.eu.novaCamisa.referencia, meu: false }; negocio = { ...n, qtd: sugestao(n) }; janelaDaCamisa(); }
function mudarCamisa(campo, valor) { // enquanto a pessoa não mexe na quantidade, o jogo sugere a do meio
  negocio[campo] = valor; if (campo === 'qtd') negocio.meu = true; else if (!negocio.meu) negocio.qtd = sugestao(negocio); janelaDaCamisa();
}
const maisPecas = (d) => mudarCamisa('qtd', arredondar(negocio.qtd + d * passoDePecas(negocio.qtd)));
const maisPreco = (d) => { const ref = f.v.eu.novaCamisa.referencia; mudarCamisa('preco', limite(negocio.preco + d * 5, FAIXA_DE_PRECO.map((x) => Math.round(ref * x)))); };

// ---------- começar ----------
const semente = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
function escolher() {
  const online = escolha.modo === 'online';
  mostrar(escolherClube({ titulo: online ? 'Liga online' : 'Carreira solo', regiao: escolha.regiao, tomados: escolha.tomados, voltar: online ? 'btn-voltar-sala' : 'btn-inicio' }));
}
function comecar(modo, tomados = []) { escolha = { modo, tomados, regiao: 'Sudeste' }; escolher(); }
function pegarClube(id) {
  const daLiga = escolha.modo === 'online'; fecharJanela(); escolha = null; if (daLiga) return online(Online.entrar(sala.codigo, id));
  f = fonteLocal(novoMundo({ semente: semente(), presidentes: [{ id: 'p1', clube: id }] })); zerar(); jogo();
}
const abrirComissao = (papel) => { fecharJanela(); abrirJanela(janelaComissao(f.v, papel), 'alta'); }; // fecha antes para começar do alto
const perguntar = (titulo, texto, sim, acao, bom) => abrirJanela(confirmar({ titulo, texto, sim, acao, bom }));
function contratarTecnico(id) { // com multa a pagar, pergunta antes
  const e = f.v.eu, x = e.tecnicos.find((t) => t.id === id), minha = e.tecnico.multa, deles = x?.taxa; if (!x) return null;
  if (!minha && !deles) return agir({ t: 'tecnico', id }, { ok: 'Contrato assinado.' });
  const custos = [minha && `Romper com ${e.tecnico.nome} custa ${reais(minha)}.`, deles && `${com('O', x.onde)} recebe ${reais(deles)} de multa.`].filter(Boolean).join(' ');
  negocio = { que: 'tecnico', id }; return perguntar(`Contratar ${x.nome}?`, `${custos} O dinheiro sai do caixa agora, e a troca usa um espaço da agenda.`, 'Contratar', 'confirmar-tecnico', true);
}

// ---------- online ----------
async function online(pedido) { const r = await pedido; if (r.codigo) receber(r); if (r.erro) recado(r.erro); }
function receber(r, sobe = true) { // tudo o que chega do servidor passa por aqui e decide a tela
  sala = r;
  if (r.estado !== 'jogo' || !r.membro) { f = null; return mostrar(r.estado === 'pausada' && r.membro ? telaPausada(r) : r.estado === 'espera' ? telaSala(r) : telaEntrar(r), sobe); }
  if (f?.modo !== 'online' || f.codigo !== r.codigo) { f = Online.fonte(r); zerar(); return jogo(); }
  const antes = f.v.agora; f.receber(r);
  if (f.v.agora !== antes) { fecharJanela(); zerar(); return jogo(); }
  if (!parar && !f.v.eu?.rel && !$('janela').open) jogo(false); // no meio do resumo, do resultado ou de uma janela, nada se mexe
}
Online.aoChegar((r) => { if (sala && !escolha) receber(r, false); });
Online.aoMudar((estado) => { Online.parar(); f = sala = escolha = negocio = null; fecharJanela(); mostrar(telaOnline({ estado })); }); // o jogo e o servidor em versões diferentes
async function entradaOnline() { Online.parar(); f = sala = escolha = null; mostrar(telaOnline({ estado: 'abrindo' })); const tela = app.firstElementChild, e = await Online.situacao(); if (app.firstElementChild === tela) mostrar(telaOnline(e)); }
setInterval(() => { const el = $('prazo'); if (el && f?.prazo) el.textContent = f.prazo(); }, 15000);

const ondeEstou = () => (f?.v.eu ? (aba === 'clube' && lado !== 'geral' ? 'obras' : aba) : app.innerHTML.includes('class="abertura"') ? 'abertura' : 'online'); // a ajuda abre no assunto da tela
const PRECO = (d) => agir({ t: 'preco', v: f.v.eu.preco + d });
const ACOES = {
  // entrada
  'btn-inicio': inicio,
  'btn-continuar-solo': () => { f = fonteLocal(abrir()); zerar(); jogo(); },
  'btn-solo': () => (abrir() ? perguntar('Começar outra carreira?', 'A carreira solo atual será apagada deste aparelho.', 'Apagar e começar', 'confirmar-solo') : comecar('solo')),
  'confirmar-solo': () => { fecharJanela(); apagar(); comecar('solo'); },
  regiao: (d) => { escolha.regiao = d.regiao; escolher(); },
  'ver-clube-inicial': (d) => abrirJanela(fichaDoClube(d.clube)),
  'assumir-inicial': (d) => pegarClube(d.clube),
  'btn-cancelar': () => { negocio = null; fecharJanela(); }, 'btn-fechar': () => { negocio = null; fecharJanela(); },
  'btn-ajuda': () => abrirJanela(janelaAjuda(ondeEstou()), 'alta'),
  // sem clube: assumir outro ou, online, só olhar a rodada
  'btn-so-olhar': () => entradaOnline(),
  assumir: async (d) => { const erro = await pedir({ t: 'assumir', clube: d.clube }); if (erro === null) return; if (erro) return recado(erro); zerar(); jogo(); recado(`Você assumiu ${com('o', d.clube)}.`, true); },
  // semana
  ...Object.fromEntries(['mesa', 'mercado', 'elenco', 'tabela', 'dinheiro', 'clube'].map((a) => ['aba-' + a, () => { aba = a; jogo(); }])),
  'btn-jogo': () => abrirJanela(dia(f.v)), 'btn-encerrar': () => abrirJanela(dia(f.v)),
  'btn-assistir': () => virarSozinho(true), 'btn-pular': () => virarSozinho(false), 'btn-confirmar-encerrar': encerrar,
  'btn-ver-dinheiro': () => { aba = 'dinheiro'; jogo(); },
  'btn-reabrir': () => agir({ t: 'pronto', v: false }),
  'btn-ver-resumo': () => { passo = 'resumo'; relatorio(); }, 'btn-ver-resultado': () => { passo = 'resultado'; relatorio(); },
  'btn-proxima': () => { if (!f.v.eu.rel.fimDeTemporada) return viu(); passo = 'temporada'; return relatorio(); },
  'btn-nova-temporada': () => { liga = minhaLiga(); return viu(); },
  // começo da temporada
  'ver-tecnicos': () => abrirJanela(janelaTecnicos(f.v), 'alta'), 'ver-patrocinios': () => abrirJanela(janelaPatrocinios(f.v), 'alta'), 'ver-metas': () => abrirJanela(janelaMetas(f.v), 'alta'),
  'contratar-tecnico': (d) => contratarTecnico(d.id), 'confirmar-tecnico': () => agir({ t: 'tecnico', id: negocio.id }, { ok: 'Contrato assinado.' }), 'assinar-patrocinio': (d) => agir({ t: 'patrocinio', id: d.id }), 'combinar-meta': (d) => agir({ t: 'meta', n: +d.n }),
  // comissão técnica: contratou, a janela já mostra a próxima vaga aberta
  'ver-comissao': (d) => abrirComissao(d.papel ?? vagaAberta(f.v.eu) ?? 'medico'),
  'contratar-membro': async (d) => { const troca = f.v.eu.comissao[membro(d.id).papel]; if (!(await agir({ t: 'comissao', id: d.id }, { ok: 'Contrato assinado.' }))) return; const vaga = troca || aba === 'mercado' ? null : vagaAberta(f.v.eu); if (vaga) abrirComissao(vaga); }, // quem veio do Mercado quer ver o relatório do olheiro, e não a próxima vaga
  'dispensar-membro': (d) => { const x = f.v.eu.comissao[d.papel]; if (!x) return; negocio = { que: 'comissao', papel: d.papel }; perguntar(`Dispensar ${membro(x.id).nome}?`, 'A rescisão sai do caixa agora e usa um espaço da agenda. A vaga fica aberta.', 'Dispensar', 'confirmar-dispensa-membro'); },
  'confirmar-dispensa-membro': () => agir({ t: 'dispensarComissao', papel: negocio.papel }),
  'btn-buscar-goleiro': () => { aba = 'mercado'; parte = 'procurar'; filtro = { ...FILTRO, setor: 'GOL', onde: 'livres' }; achados = null; jogo(); },
  // mercado
  ...Object.fromEntries(['olheiro', 'leiloes', 'procurar', 'propostas', 'jornal'].map((p) => ['mercado-' + p, () => { parte = p; jogo(false); }])),
  'fazer-oferta': (d) => fazerOferta(+d.id), 'oferta-minima': valorPronto, 'oferta-mercado': valorPronto, 'oferta-alta': valorPronto, 'confirmar-oferta': () => agir({ t: 'oferta', id: negocio.id, v: negocio.valor }, { ok: 'Oferta enviada.' }),
  'retirar-anuncio': (d) => agir({ t: 'retirar', id: +d.id }), valor: (d) => mudarValor(+d.d),
  ...Object.fromEntries([['todos', null], ['gol', 'GOL'], ['def', 'DEF'], ['mei', 'MEI'], ['ata', 'ATA']].map(([k, s]) => ['filtro-' + k, () => { filtro.setor = s; achados = null; jogo(false); }])),
  'preparar-contratos': () => { aba = 'elenco'; ordem = 'contrato'; jogo(); }, 'preparar-reforcos': () => { aba = 'mercado'; parte = f.v.eu.olheiro ? 'olheiro' : 'procurar'; achados = null; jogo(); },
  'btn-ver-saidas': () => { aba = 'elenco'; jogo(); },
  'btn-ver-olheiro': () => { aba = 'mercado'; parte = 'olheiro'; jogo(); },
  ...Object.fromEntries(['time', 'promessa', 'barato'].map((k) => ['olheiro-' + k, () => agir({ t: 'olheiro', foco: k, setor: f.v.eu.olheiro.setor })])),
  ...Object.fromEntries([['todos', null], ['gol', 'GOL'], ['def', 'DEF'], ['mei', 'MEI'], ['ata', 'ATA']].map(([k, setor]) => ['olheiro-setor-' + k, () => agir({ t: 'olheiro', foco: f.v.eu.olheiro.foco, setor })])),
  'ver-jogador': (d) => negociar(+d.jog, d.tipo), 'valor-palpite': valorPronto, 'valor-garantido': valorPronto, 'tipo-compra': () => negociar(negocio.dados.j.id, 'compra'), 'tipo-aluguel': () => negociar(negocio.dados.j.id, 'aluguel'),
  'mandar-proposta': () => agir({ t: 'propor', jog: negocio.dados.j.id, tipo: negocio.tipo, v: negocio.valor }, { ok: 'Proposta enviada.' }), 'assinar-livre': (d) => agir({ t: 'assinar', jog: +d.jog }, { ok: 'Jogador contratado.' }),
  'aceitar-proposta': (d) => agir({ t: 'responder', id: +d.id, r: 'aceitar' }, { ok: 'Negócio fechado.' }), 'recusar-proposta': (d) => agir({ t: 'responder', id: +d.id, r: 'recusar' }), 'desistir-proposta': (d) => agir({ t: 'responder', id: +d.id, r: 'recusar' }), 'pagar-pedido': (d) => agir({ t: 'responder', id: +d.id, r: 'aceitar' }, { ok: 'Negócio fechado.' }),
  'pedir-mais': (d) => { const p = f.v.propostas.find((x) => x.id === +d.id); if (!p) return; const alto = p.j.valor * 2.5; negocio = { que: 'pedido', id: p.id, min: p.valor + 100, max: alto, valor: Math.min(alto, p.palpite?.pede ?? Math.round(p.valor * 1.15 / 100) * 100) }; janelaDeValor(); }, 'confirmar-pedido': () => agir({ t: 'responder', id: negocio.id, r: 'pedir', v: negocio.valor }, { ok: 'Pedido enviado.' }),
  // elenco e tabela
  ...Object.fromEntries(['posicao', 'forca', 'energia', 'salario', 'contrato', 'gols'].map((o) => ['ordem-' + o, () => { ordem = o; jogo(false); }])),
  'abrir-jogador': (d) => { const j = f.v.eu.elenco.find((x) => x.id === +d.jog); if (j) abrirJanela(janelaJogador(f.v, j)); },
  renovar: (d) => agir({ t: 'renovar', jog: +d.jog }, { ok: 'Contrato renovado.' }), 'oferecer-aluguel': (d) => agir({ t: 'vitrine', jog: +d.jog }),
  ...Object.fromEntries(['barato', 'justo', 'caro'].map((p) => ['anunciar-' + p, (d) => agir({ t: 'anunciar', jog: +d.jog, fator: +d.fator }, { ok: 'Leilão aberto.' })])),
  dispensar: (d) => { const j = f.v.eu.elenco.find((x) => x.id === +d.jog); negocio = { que: 'dispensa', id: j.id }; perguntar(`Dispensar ${j.nome}?`, 'A rescisão sai do caixa agora, e ele fica livre para assinar com qualquer clube.', 'Dispensar', 'confirmar-dispensa'); },
  'confirmar-dispensa': () => agir({ t: 'dispensar', jog: negocio.id }),
  ...Object.fromEntries(['A', 'B', 'C', 'D', 'copa'].map((d) => ['liga-' + d.toLowerCase(), () => { liga = d === 'D' ? (minhaLiga()[0] === 'D' ? minhaLiga() : 'D1') : d; jogo(false); }])), 'grupo-1': () => { liga = 'D1'; jogo(false); }, 'grupo-2': () => { liga = 'D2'; jogo(false); },
  'ver-clube': async (d) => { const c = await f.clube(d.clube); if (c) abrirJanela(janelaClube(f.v, c), 'alta'); },
  // dinheiro
  'btn-preco-menos': () => PRECO(-1), 'btn-preco-mais': () => PRECO(1),
  'ver-divida': (d) => { const x = f.v.eu.emprestimos.find((y) => y.id === d.id); if (!x) return; negocio = { que: 'divida', id: x.id, n: Math.max(1, quantasCabem(f.v.eu, x)), max: x.restam }; abrirJanela(janelaDivida(f.v, negocio)); },
  'divida-quantas': (d) => { negocio.n = Math.min(negocio.max, Math.max(1, negocio.n + +d.d)); abrirJanela(janelaDivida(f.v, negocio)); }, 'divida-tudo': () => { negocio.n = negocio.max; abrirJanela(janelaDivida(f.v, negocio)); },
  'ver-alongar': (d) => { const h = janelaAlongar(f.v, d.id); if (h) abrirJanela(h); }, 'alongar-divida': (d) => agir({ t: 'alongar', id: d.id }, { ok: 'A parcela diminuiu.' }),
  'pagar-divida': () => agir({ t: 'quitar', id: negocio.id, n: negocio.n }, { ok: negocio.n === negocio.max ? 'Empréstimo quitado.' : 'Parcelas pagas.' }),
  ...Object.fromEntries(['giro', 'longo', 'emergencia'].map((id) => ['emprestimo-' + id, () => agir({ t: 'emprestimo', id }, { ok: 'O dinheiro já está no caixa.' })])),
  // clube: obras, base, marca e camisa
  ...Object.fromEntries(['geral', 'estadio', 'ct', 'marca'].map((p) => ['clube-' + p, () => { lado = p; jogo(false); }])),
  'ver-estadio': () => { aba = 'clube'; lado = 'estadio'; jogo(); }, 'ver-ct': () => { aba = 'clube'; lado = 'ct'; jogo(); },
  'btn-ver-publico': () => abrirJanela(janelaPublico(f.v), 'alta'),
  'ver-obra': (d) => abrirJanela(janelaObra(f.v, d.id), 'alta'), 'comecar-obra': (d) => agir({ t: 'obra', id: d.id }, { ok: 'Obra contratada.' }),
  'ver-verba': (d) => abrirJanela(janelaVerba(f.v, d.qual), 'alta'), 'mudar-verba': (d) => agir({ t: 'verba', qual: d.qual, n: +d.n }, { ok: 'Verba combinada.' }),
  'ver-garoto': (d) => { const h = janelaGaroto(f.v, +d.jog); if (h) abrirJanela(h); }, 'subir-garoto': (d) => agir({ t: 'subir', jog: +d.jog }, { ok: 'Já está no elenco.' }),
  'ver-camisa': lancarCamisa, 'camisa-modelo': (d) => mudarCamisa('modelo', d.v), 'camisa-tecido': (d) => mudarCamisa('tecido', d.v), 'camisa-preco': (d) => maisPreco(+d.d), 'camisa-quantas': (d) => maisPecas(+d.d),
  'lancar-camisa': () => { const { modelo, tecido, preco, qtd } = negocio; return agir({ t: 'camisa', modelo, tecido, preco, qtd }, { ok: 'Camisa na loja.' }); },
  'ver-remessa': () => { negocio = { que: 'remessa', qtd: arredondar(Math.max(PEDIDO_MINIMO, f.v.eu.remessa.procura)) }; janelaDaCamisa(); }, 'remessa-quantas': (d) => maisPecas(+d.d), 'confirmar-remessa': () => agir({ t: 'remessa', qtd: negocio.qtd }, { ok: 'Encomenda feita.' }),
  // sair
  'btn-renunciar': () => (f.modo === 'solo' ? perguntar('Abandonar a carreira?', 'Ela será apagada deste aparelho.', 'Abandonar', 'confirmar-abandono') : perguntar('Renunciar ao cargo?', 'O clube volta para o computador, e a liga segue sem esperar por você. Dá para assumir outro clube da Série D.', 'Renunciar', 'confirmar-renuncia')),
  'confirmar-abandono': () => { fecharJanela(); apagar(); inicio(); }, 'confirmar-renuncia': () => agir({ t: 'renunciar' }),
  // liga online
  'btn-online': entradaOnline, 'btn-voltar-online': entradaOnline, 'btn-recarregar': () => location.reload(), 'btn-conta': async () => { await Online.conta(); return entradaOnline(); },
  'btn-criar-liga': () => online(Online.criar()), 'abrir-liga': (d) => online(Online.abrir(Online.codigoDa(+d.i))),
  'btn-entrar-codigo': () => { const c = $('codigo-liga').value.trim().toUpperCase(); return /^[A-HJ-NP-Z2-9]{4}$/.test(c) ? online(Online.abrir(c)) : recado('O código tem 4 letras ou números, sem 0, 1, I nem O.'); },
  'btn-copiar-codigo': async () => { try { await navigator.clipboard.writeText(sala.codigo); recado('Código copiado.', true); } catch { recado('Não deu para copiar. Anote as 4 letras.'); } },
  'btn-escolher-clube': () => comecar('online', sala.presidentes.map((p) => p.clube).filter(Boolean)), 'btn-voltar-sala': () => { escolha = null; receber(sala); },
  'entrar-no-meio': (d) => online(Online.entrar(sala.codigo, d.clube)), 'btn-comecar-liga': () => online(Online.comecar(sala.codigo)), 'btn-retomar': () => online(Online.retomar(sala.codigo)),
  'btn-sair-sala': () => perguntar('Sair da liga?', 'Você deixa de participar. Dá para voltar depois com o código, se houver clube disponível.', 'Sair', 'confirmar-saida'),
  'confirmar-saida': async () => { fecharJanela(); const r = await Online.sair(sala.codigo); if (r.erro) return recado(r.erro); return entradaOnline(); },
};
let ocupado = false; // um toque por vez: dois toques rápidos não valem por dois. Ação que fala com o servidor precisa devolver a promessa (return)
document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('button'); if (!b || b.disabled || ocupado) return;
  const qual = b.dataset.acao ?? '', a = qual.startsWith('iniciativa-') ? (d) => agir({ t: 'iniciativa', id: d.id }) : qual.startsWith('campanha-') ? (d) => agir({ t: 'campanha', id: d.id }) : qual.startsWith('assunto-') ? (d) => agir({ t: 'decidir', i: +d.i, o: +d.o }) : ACOES[b.id] ?? ACOES[qual]; if (!a) return;
  ocupado = true; const demora = setTimeout(() => document.body.classList.add('enviando'), 350); // só aparece quando a internet demora
  try { await a(b.dataset); } catch (erro) { recado('Algo deu errado. Tente de novo.'); throw erro; } finally { ocupado = false; clearTimeout(demora); document.body.classList.remove('enviando'); }
});
document.addEventListener('change', (ev) => {
  const { id, value, checked } = ev.target; if (id === 'filtro-onde') filtro.onde = value; else if (id === 'filtro-ordem') filtro.ordem = value; else if (id === 'filtro-cabe') filtro.cabe = checked; else return;
  achados = null; jogo(false);
});
document.addEventListener('input', (ev) => { if (ev.target.id === 'busca-ajuda') $('lista-ajuda').innerHTML = conteudoDaAjuda(ondeEstou(), ev.target.value); });
$('janela').addEventListener('click', (ev) => { if (ev.target.id === 'janela') { negocio = null; fecharJanela(); } });
$('janela').addEventListener('close', () => document.body.append($('recado'))); // o recado volta para a página

inicio();
