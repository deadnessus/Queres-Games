// O mercado é um só para todos: leilões, propostas, aluguel e jogadores sem clube. O que um presidente faz aqui muda o que os outros encontram.
// Regra do leilão: oferta única e fechada. Cada clube manda uma oferta só por jogador e ninguém vê a dos outros. Na virada da semana
// os envelopes são abertos: a maior oferta leva e paga o que ofereceu. Empate: leva quem mandou antes (os clubes da máquina, por último).
import { agora, SEMANAS, ENTRE_PRESIDENTES, ELENCO_MAX, ELENCO_MIN, ANUNCIOS_MAX, EMPRESTADOS_MAX, TETO, NIVEL, ACIMA, DIVS } from './regras.js';
import { sorteio, entre, chance, escolher, embaralhar, normal, fixo, limitar } from './aleatorio.js';
import { SETOR } from './tecnico.js';
import { ficha, curta, doPresidente, valorDe, salarioDe, redondo, contar, avisouQuePara, SUSPENSO, LESAO } from './jogadores.js';
import { nome, com, equipe, disponiveis, receber, reforcos, emprestados } from './clubes.js';
import { lancar } from './financas.js';
import { usarAgenda, temAgenda } from './mesa.js';

export const novoMercado = () => ({ seq: 1, lotes: [], propostas: [] });
const lista = (m) => Object.values(m.times);
const dinheiro = (v) => 'R$ ' + (v >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : v >= 10000 ? Math.round(v / 1000).toLocaleString('pt-BR') + ' mil' : Math.round(v).toLocaleString('pt-BR'));
export function avisar(m, id, bom, txt) { const t = m.times[id]; if (t) t.avisos = [{ s: agora(m), bom, txt }, ...t.avisos].slice(0, 24); }
export function noticia(m, txt, clubes = []) { m.noticias = [{ s: agora(m), txt, c: clubes }, ...m.noticias].slice(0, 40); }

// ---------- contas e limites ----------
export const reservado = (m, t) => m.mercado.lotes.reduce((s, l) => s + (l.ofertas[t.id] ?? 0), 0) + m.mercado.propostas.reduce((s, p) => s + (p.de === t.id ? p.valor : 0), 0);
export const livreEmCaixa = (m, t) => t.caixa - reservado(m, t);
const vagas = (m, t) => ELENCO_MAX - t.elenco.length - m.mercado.lotes.filter((l) => l.ofertas[t.id]).length - m.mercado.propostas.filter((p) => p.de === t.id).length;
export const quer = (j, div) => j.forca <= TETO[div] + Math.round((fixo('quer|' + j.id) - 0.5) * 4);
export const pedidaSalarial = (j) => Math.round(salarioDe(j.forca) * (0.98 + fixo('sal|' + j.id) * 0.2) / 50) * 50;
export const taxaDeAluguel = (j, ano) => Math.max(1500, redondo(valorDe({ ...j, fim: ano + 1 }, ano) * 0.07));
const outros = (m, id) => lista(m).some((t) => t.id !== id); // existe outro presidente para ver o anúncio?

// ---------- quem é o jogador e onde ele está ----------
export function achar(m, id) {
  for (const t of lista(m)) { const j = t.elenco.find((x) => x.id === id); if (j) return { j, clube: t.id, humano: true }; }
  for (const [c, x] of Object.entries(m.clubes)) { const l = x.el.find((y) => y[0] === id); if (l) return { j: ficha(l), clube: c, humano: false }; }
  const l = m.livres.find((y) => y[0] === id); if (l) return { j: ficha(l), clube: null, humano: false };
  const lote = m.mercado.lotes.find((y) => y.livre?.[0] === id); return lote ? { j: ficha(lote.livre), clube: null, humano: false } : null;
}
const noLote = (m, id) => m.mercado.lotes.find((l) => l.jog === id);
const MINIMO_NO_SETOR = { GOL: 2, DEF: 5, MEI: 5, ATA: 3 };
function podeSair(elenco, j) { const n = contar(elenco); return n[SETOR[j.pos]] > MINIMO_NO_SETOR[SETOR[j.pos]]; }
function sair(m, clube, id) { // tira do clube e devolve a ficha limpa
  const t = m.times[clube], c = m.clubes[clube]; let j = null;
  if (t) { j = t.elenco.find((x) => x.id === id); t.elenco = t.elenco.filter((x) => x.id !== id); }
  else if (c) { const l = c.el.find((x) => x[0] === id); if (l) { j = ficha(l); c.el = c.el.filter((x) => x[0] !== id); } }
  else { const l = m.livres.find((x) => x[0] === id); if (l) { j = ficha(l); m.livres = m.livres.filter((x) => x[0] !== id); } }
  m.mercado.propostas = m.mercado.propostas.filter((p) => { if (p.jog !== id) return true; if (p.de !== clube) avisar(m, p.de, false, `${j?.nome ?? 'O jogador'} já fechou com outro clube. A sua proposta caiu.`); return false; });
  return j;
}
export function entrar(m, clube, j, extra = {}) {
  const t = m.times[clube], c = m.clubes[clube], fim = m.temporada + (j.idade >= 33 ? 1 : 2);
  if (t) t.elenco.push(doPresidente({ ...ficha(curta(j)), fase: j.fase ?? 0, fim }, { salario: pedidaSalarial(j), ...extra }));
  else if (c) receber(m, c, curta({ ...j, fim }));
}
function negociar(m, { jog, de, para, valor, luvas = false }) {
  const vende = m.times[de], compra = m.times[para], j = sair(m, de, jog); if (!j) return null;
  if (compra) lancar(compra, `${luvas ? 'Luvas' : 'Compra'}: ${j.nome}`, -valor, 'mercado');
  if (vende) lancar(vende, `Venda: ${j.nome}`, valor, 'mercado');
  entrar(m, para, j);
  avisar(m, para, true, `${j.nome} é seu${de ? `, vindo ${com('do', de)}` : ''}, por ${dinheiro(valor)}.`); avisar(m, de, true, `${j.nome} vendido ${com('ao', para)} por ${dinheiro(valor)}.`);
  if (compra || vende) noticia(m, `${nome(para)} contrata ${j.nome}${de ? `, ex-${nome(de)}` : ', que estava sem clube'}, por ${dinheiro(valor)}.`, [para, de].filter(Boolean));
  return j;
}

// ---------- leilão ----------
export function jogadorDoLote(m, l) { if (l.livre) return ficha(l.livre); const a = l.de && (m.times[l.de]?.elenco.find((j) => j.id === l.jog) ?? m.clubes[l.de]?.el.find((x) => x[0] === l.jog)); return Array.isArray(a) ? ficha(a) : a ?? null; }
export function porQueNaoOferta(m, t, l, valor = l.min) {
  const j = jogadorDoLote(m, l); if (!j) return 'Este leilão acabou.';
  if (l.de === t.id) return 'O jogador já é seu.';
  if (l.ofertas[t.id]) return 'A sua oferta já foi enviada. É uma só por jogador.';
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (!(valor >= l.min)) return `A oferta mínima é ${dinheiro(l.min)}.`;
  if (m.times[l.de] && valor > valorDe(j, m.temporada) * ENTRE_PRESIDENTES[1]) return 'Valor acima do limite entre presidentes.';
  if (valor > livreEmCaixa(m, t)) return 'O caixa livre não cobre a oferta.';
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (!temAgenda(t, 'lote:' + l.id)) return 'Agenda cheia nesta semana.';
  return null;
}
export function ofertar(m, t, id, valor) { // não avisa ninguém: a oferta é fechada
  const l = m.mercado.lotes.find((x) => x.id === id); if (!l) return 'Este leilão acabou.';
  valor = Math.round(valor); const nao = porQueNaoOferta(m, t, l, valor); if (nao) return nao;
  usarAgenda(t, 'lote:' + l.id); l.ofertas[t.id] = valor; return null;
}
export function anunciar(m, t, jog, fator) {
  const j = t.elenco.find((x) => x.id === jog); if (!j) return 'Jogador não encontrado.';
  const nao = porQueNaoVende(m, t, j); if (nao) return nao;
  if (m.mercado.lotes.filter((l) => l.de === t.id).length >= ANUNCIOS_MAX) return `No máximo ${ANUNCIOS_MAX} jogadores em leilão ao mesmo tempo.`;
  if (!usarAgenda(t, 'anuncio')) return 'Agenda cheia nesta semana.';
  const min = redondo(valorDe(j, m.temporada) * limitar(fator, 0.5, 1.5));
  // com outros presidentes, o anúncio fica uma rodada inteira à vista antes de fechar
  m.mercado.lotes.push({ id: m.mercado.seq++, jog, de: t.id, livre: null, min, ofertas: {}, ate: m.semana < SEMANAS && outros(m, t.id) ? agora(m) + 1 : agora(m) });
  j.vitrine = false; noticia(m, `${nome(t.id)} põe ${j.nome} em leilão a partir de ${dinheiro(min)}.`, [t.id]); return null;
}
export function retirarAnuncio(m, t, id) { const l = m.mercado.lotes.find((x) => x.id === id && x.de === t.id); if (!l) return 'Este leilão acabou.'; if (Object.keys(l.ofertas).length) return 'Já tem oferta: agora vale até o fim.'; m.mercado.lotes = m.mercado.lotes.filter((x) => x !== l); return null; }
const PARA = 'Avisou que para de jogar no fim do ano.';
export const porQueNaoVende = (m, t, j) => porQueNaoSai(m, t, j) ?? (avisouQuePara(m, j) ? PARA : null);
export function porQueNaoSai(m, t, j) {
  if (j.emp) return 'É emprestado: não é seu para vender.';
  if (noLote(m, j.id)) return 'Já está em leilão.';
  if (t.elenco.length <= ELENCO_MIN) return `O elenco não pode ficar com menos de ${ELENCO_MIN}.`;
  if (!podeSair(t.elenco, j)) return 'O setor dele ficaria sem gente.';
  return null;
}
function clubeInteressado(m, j, evitar) {
  if (j.lesao > 3 || avisouQuePara(m, j)) return null; // ninguém compra quem não vai jogar
  const v = Object.keys(m.clubes).filter((c) => c !== evitar && Math.abs(NIVEL[m.clubes[c].div] - j.forca) <= 7 && quer(j, m.clubes[c].div));
  return v.length ? escolher(m, v) : null;
}
// Quantos clubes da máquina entram na disputa (de 0 a 3) e quanto cada um oferece. É sorteado só na virada: ninguém tem como saber antes.
const DISPUTA = [0.25, 0.65, 0.9];
function ofertasDaMaquina(m, l, j) {
  const v = valorDe(j, m.temporada), r = sorteio(m), n = DISPUTA.findIndex((x) => r < x), quem = new Set();
  for (let k = n < 0 ? DISPUTA.length : n; k > 0; k--) { const c = clubeInteressado(m, j, l.de); if (c) quem.add(c); }
  return [...quem].map((c) => [c, redondo(v * limitar(normal(m, 0.85, 0.18), 0.4, 1.4))]).filter((x) => x[1] >= l.min);
}
function abrirEnvelopes(m) {
  const hoje = agora(m), fecham = m.mercado.lotes.filter((l) => l.ate <= hoje);
  m.mercado.lotes = m.mercado.lotes.filter((l) => l.ate > hoje);
  for (const l of fecham) {
    const j = jogadorDoLote(m, l); if (!j) continue;
    const dono = m.times[l.de], minhas = Object.entries(l.ofertas), ofertas = [...minhas, ...ofertasDaMaquina(m, l, j)].sort((a, b) => b[1] - a[1]); let venceu = null; // na mesma quantia, vale a ordem de chegada
    if (l.livre) m.livres.push(l.livre); // passa pela lista de livres só para sair dela
    if (dono && ofertas.length && (dono.elenco.length <= ELENCO_MIN || !podeSair(dono.elenco, j))) { for (const c of [l.de, ...minhas.map((x) => x[0])]) avisar(m, c, false, `A venda de ${j.nome} foi cancelada: faltaria gente no elenco ${com('do', l.de)}.`); continue; }
    for (const [c, valor] of ofertas) {
      const t = m.times[c]; if (!t || t.caixa >= valor) { venceu = [c, valor]; break; }
      t.conselho = limitar(t.conselho - 6, 1, 100); avisar(m, c, false, `Faltou dinheiro para pagar a oferta por ${j.nome}. O conselho não gostou.`); noticia(m, `${nome(c)} faz a maior oferta por ${j.nome}, mas não paga.`, [c]);
    }
    if (!venceu) { avisar(m, l.de, false, `Ninguém fez oferta por ${j.nome}. Ele continua no clube.`); continue; }
    const [quem, valor] = venceu; negociar(m, { jog: l.jog, de: l.de, para: quem, valor, luvas: !l.de });
    for (const [c, meu] of minhas) if (c !== quem && meu <= valor) avisar(m, c, false, meu === valor ? `${j.nome} vai para ${com('o', quem)}: as ofertas empataram em ${dinheiro(valor)}, e a de lá chegou antes.` : `${j.nome} vai para ${com('o', quem)} por ${dinheiro(valor)}. A sua oferta era de ${dinheiro(meu)}.`);
  }
}
// Leilões novos toda semana, na medida das divisões em que há presidentes. Cada um dura uma semana só.
export function abrirLotes(m) {
  const h = lista(m), preso = emprestados(m), livre = (x) => !noLote(m, x[0]) && !preso.has(x[0]) && !(x[LESAO] > 3) && !avisouQuePara(m, ficha(x)); if (!h.length || m.semana >= SEMANAS) return;
  for (let i = Math.min(12, 4 + h.length); i > 0; i--) {
    const div = escolher(m, h).div, alvo = NIVEL[div], r = sorteio(m), clubes = (ds) => Object.keys(m.clubes).filter((c) => ds.includes(m.clubes[c].div)); let l = null;
    if (r < 0.2) { // promessa de clube grande
      for (let k = 0; k < 8 && !l; k++) { const c = escolher(m, clubes(['A', 'B', ACIMA[div] ?? 'A'])), v = m.clubes[c].el.filter((x) => x[4] <= 21.5 && x[6] >= alvo + 6 && x[3] >= alvo - 9 && x[3] <= alvo + 5 && livre(x) && podeSair(m.clubes[c].el, ficha(x))); if (v.length) l = { de: c, j: ficha(escolher(m, v)) }; }
    } else if (r < 0.55 && div === 'D') { l = { de: null, j: disponiveis(m, escolher(m, ['GOL', 'DEF', 'DEF', 'DEF', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA']), 1, alvo - 2, alvo + 9, 'D')[0] }; }
    for (let k = 0; k < 10 && !l; k++) { // sobra do elenco de um clube da mesma divisão ou de cima
      const c = escolher(m, clubes([div, ACIMA[div] ?? div])), tit = new Set(equipe(m, c).time.map((x) => x.id)), v = m.clubes[c].el.filter((x) => !tit.has(x[0]) && x[3] >= alvo - 2 && x[3] <= alvo + 8 && livre(x) && quer(ficha(x), div) && podeSair(m.clubes[c].el, ficha(x)));
      if (v.length) l = { de: c, j: ficha(escolher(m, v)) };
    }
    if (!l) continue;
    m.mercado.lotes.push({ id: m.mercado.seq++, jog: l.j.id, de: l.de, livre: l.de ? null : curta(l.j), min: redondo(valorDe(l.j, m.temporada) * (l.de ? entre(m, 0.5, 0.75) : entre(m, 0.3, 0.5))), ofertas: {}, ate: agora(m) });
  }
}

// ---------- propostas diretas: comprar ou alugar ----------
export function pedido(m, clube, j) { // quanto o clube da máquina quer pelo jogador; não muda durante a temporada
  const el = m.clubes[clube].el, lugar = [...el].sort((a, b) => b[3] - a[3]).findIndex((x) => x[0] === j.id), r = fixo(`preco|${j.id}|${m.temporada}`);
  return redondo(valorDe(j, m.temporada) * (lugar < 11 ? 1.3 + r * 0.55 : lugar < 16 ? 1.05 + r * 0.35 : 0.8 + r * 0.3));
}
export const podeAlugar = (m, clube, j) => { const q = equipe(m, clube); return !q.time.some((x) => x.id === j.id) && podeSair(m.clubes[clube].el, j) && (j.idade <= 24.5 || j.forca <= q.setores.geral - 4); };
export function porQueNaoPropor(m, t, a, tipo, valor) {
  const { j, clube, humano } = a, v = valorDe(j, m.temporada);
  if (!clube) return 'Está sem clube: contrate direto.';
  if (clube === t.id) return 'Já é do seu clube.';
  if (m.semana >= SEMANAS) return 'O mercado fecha na última semana.';
  if (j.emp || (!humano && emprestados(m).has(j.id))) return 'Está emprestado: só volta a negociar na próxima temporada.';
  if (avisouQuePara(m, j)) return PARA;
  if (noLote(m, j.id)) return 'Está em leilão: faça a sua oferta por lá.';
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (humano ? !!porQueNaoVende(m, m.times[clube], j) : !podeSair(m.clubes[clube].el, j)) return 'O clube não pode ficar sem ele agora.';
  if (tipo === 'aluguel') { if (!humano && !podeAlugar(m, clube, j)) return 'O clube não empresta titular.'; if (t.elenco.filter((x) => x.emp).length + m.mercado.propostas.filter((p) => p.de === t.id && p.tipo === 'aluguel').length >= EMPRESTADOS_MAX) return `No máximo ${EMPRESTADOS_MAX} emprestados por temporada.`; }
  if (humano && tipo === 'compra' && valor && (valor < v * ENTRE_PRESIDENTES[0] || valor > v * ENTRE_PRESIDENTES[1])) return `Entre presidentes, o preço vai de ${dinheiro(v * ENTRE_PRESIDENTES[0])} a ${dinheiro(v * ENTRE_PRESIDENTES[1])}.`;
  if (valor && valor > livreEmCaixa(m, t)) return 'O caixa livre não cobre a proposta.';
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (m.mercado.propostas.some((p) => p.de === t.id && p.jog === j.id)) return 'Você já tem uma proposta na mesa.';
  if (!temAgenda(t, 'prop:' + j.id)) return 'Agenda cheia nesta semana.';
  return null;
}
export function propor(m, t, jog, tipo, valor) {
  const a = achar(m, jog); if (!a) return 'Jogador não encontrado.';
  tipo = tipo === 'aluguel' ? 'aluguel' : 'compra'; valor = Math.max(500, Math.round(valor)); const nao = porQueNaoPropor(m, t, a, tipo, valor); if (nao) return nao;
  usarAgenda(t, 'prop:' + jog);
  m.mercado.propostas.push({ id: m.mercado.seq++, jog, nome: a.j.nome, de: t.id, para: a.clube, tipo, valor, estado: 'aberta', pede: null, ate: agora(m) + (a.humano ? 1 : 0) });
  if (a.humano) avisar(m, a.clube, null, `${nome(t.id)} quer ${tipo === 'compra' ? 'comprar' : 'alugar'} ${a.j.nome} por ${dinheiro(valor)}.`);
  return null;
}
function fecharProposta(m, p, valor) {
  const c = m.times[p.de], j = achar(m, p.jog); if (!j || j.clube !== p.para) return 'O negócio caiu: o jogador já saiu.';
  if (c && c.caixa < valor) return 'Quem fez a proposta não tem mais o dinheiro.';
  if (c && c.elenco.length >= ELENCO_MAX) return 'O elenco de quem comprou está cheio.';
  if (m.times[p.para]) { const nao = porQueNaoVende(m, m.times[p.para], j.j); if (nao) return nao; }
  m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p);
  if (p.tipo === 'compra') negociar(m, { jog: p.jog, de: p.para, para: p.de, valor }); else emprestar(m, p.jog, p.para, p.de, valor);
  return null;
}
// O dono (presidente) responde; ou quem propôs responde ao preço pedido de volta.
export function responder(m, t, id, r, valor) {
  const p = m.mercado.propostas.find((x) => x.id === id); if (!p) return 'Esta proposta não está mais na mesa.';
  if (p.de === t.id) {
    if (r === 'recusar') { m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p); avisar(m, p.para, null, `${nome(t.id)} desistiu de ${p.nome}.`); return null; }
    if (r !== 'aceitar' || p.estado !== 'contra') return 'Ainda não há resposta.';
    if (p.pede > livreEmCaixa(m, t) + p.valor) return 'O caixa livre não cobre o preço pedido.';
    return fecharProposta(m, p, p.pede);
  }
  if (p.para !== t.id) return 'Esta proposta não é sua.';
  if (r === 'aceitar') { if (p.estado !== 'aberta') return 'Você já pediu mais: agora a resposta é deles.'; return fecharProposta(m, p, p.valor); }
  if (r === 'recusar') { m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p); avisar(m, p.de, false, `${nome(t.id)} recusou a proposta por ${p.nome}.`); return null; }
  if (r === 'pedir') {
    const j = achar(m, p.jog)?.j; if (!j || p.estado !== 'aberta') return 'Você já pediu mais.';
    const v = p.tipo === 'compra' ? valorDe(j, m.temporada) : taxaDeAluguel(j, m.temporada);
    valor = Math.round(valor); if (!(valor > p.valor && valor <= v * ENTRE_PRESIDENTES[1])) return `Peça entre ${dinheiro(p.valor)} e ${dinheiro(v * ENTRE_PRESIDENTES[1])}.`;
    p.estado = 'contra'; p.pede = valor; p.ate = agora(m) + 1; avisar(m, p.de, null, `${nome(t.id)} pede ${dinheiro(valor)} por ${p.nome}.`); return null;
  }
  return 'Resposta desconhecida.';
}
function respostasDaMaquina(m) {
  const hoje = agora(m);
  // várias propostas pelo mesmo jogador: a melhor é atendida primeiro
  for (const p of [...m.mercado.propostas].sort((a, b) => b.valor - a.valor)) {
    if (!m.mercado.propostas.includes(p)) continue;
    const tira = () => { m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p); };
    if (m.clubes[p.para]) {
      if (p.estado === 'contra') { if (p.ate <= hoje) { tira(); avisar(m, p.de, false, `O prazo para fechar com ${p.nome} acabou.`); } continue; }
      const a = achar(m, p.jog); if (!a || a.clube !== p.para) { tira(); continue; }
      const quanto = p.tipo === 'compra' ? pedido(m, p.para, a.j) : redondo(taxaDeAluguel(a.j, m.temporada) * (0.8 + fixo(`aluguel|${p.jog}|${m.temporada}`) * 0.5));
      if (p.valor >= quanto) { const erro = fecharProposta(m, p, p.valor); if (erro) { tira(); avisar(m, p.de, false, `${p.nome}: ${erro}`); } }
      else if (p.valor >= quanto * 0.6 && m.semana < SEMANAS - 1) { p.estado = 'contra'; p.pede = quanto; p.ate = hoje + 1; avisar(m, p.de, null, `${nome(p.para)} pede ${dinheiro(quanto)} por ${p.nome}.`); }
      else { tira(); avisar(m, p.de, false, `${nome(p.para)} recusou a proposta por ${p.nome}. Ficou longe do que eles querem.`); }
    } else if (m.clubes[p.de] && p.estado === 'contra') { // clube da máquina decide se paga o que o presidente pediu
      if (p.pede <= p.valor * (1.04 + fixo('sobe|' + p.id) * 0.32)) { const erro = fecharProposta(m, p, p.pede); if (erro) tira(); } else { tira(); avisar(m, p.para, false, `${nome(p.de)} achou caro e desistiu de ${p.nome}.`); }
    } else if (p.ate <= hoje) { tira(); avisar(m, p.de, false, `Sem resposta sobre ${p.nome}. A proposta venceu.`); avisar(m, p.para, false, `A proposta ${com('do', p.de)} por ${p.nome} venceu sem resposta.`); }
  }
}
function assediar(m) { // clubes da máquina querem os jogadores dos presidentes
  if (m.semana >= SEMANAS - 1) return;
  for (const t of lista(m)) {
    if (m.mercado.propostas.filter((p) => p.para === t.id && m.clubes[p.de]).length >= 2 || !chance(m, t.caixa < 0 ? 0.4 : 0.17)) continue;
    const v = t.elenco.filter((j) => j.lesao <= 3 && !porQueNaoVende(m, t, j) && !m.mercado.propostas.some((p) => p.jog === j.id)).sort((a, b) => b.forca - a.forca).slice(0, 14); if (!v.length) continue;
    const j = escolher(m, v), c = clubeInteressado(m, j, t.id); if (!c) continue;
    const valor = redondo(valorDe(j, m.temporada) * entre(m, 0.65, 1.12));
    m.mercado.propostas.push({ id: m.mercado.seq++, jog: j.id, nome: j.nome, de: c, para: t.id, tipo: 'compra', valor, estado: 'aberta', pede: null, ate: agora(m) + 2 });
    avisar(m, t.id, null, `${nome(c)} oferece ${dinheiro(valor)} por ${j.nome}.`);
  }
}

// ---------- aluguel (empréstimo de jogador até o fim da temporada; quem recebe paga o salário) ----------
// O jogador vai de verdade: joga, faz gol, cansa e se machuca no outro clube, e volta no fim do ano com o que aconteceu.
// Quando quem recebe é da máquina, o dono guarda em `cedidos` com quem ele está e o salário.
function emprestar(m, jog, de, para, taxa) {
  const dono = m.times[de], recebe = m.times[para], j = sair(m, de, jog); if (!j) return;
  if (dono) lancar(dono, `Aluguel: ${j.nome}`, taxa, 'mercado');
  if (recebe) { lancar(recebe, `Aluguel: ${j.nome}`, -taxa, 'mercado'); recebe.elenco.push(doPresidente({ ...ficha(curta(j)), fase: j.fase ?? 0 }, { salario: j.salario ?? pedidaSalarial(j), emp: de })); }
  else { dono.cedidos.push({ id: j.id, nome: j.nome, para, salario: j.salario }); receber(m, m.clubes[para], curta(j)); }
  avisar(m, para, true, `${j.nome} chega emprestado ${com('do', de)} até o fim da temporada.`); avisar(m, de, true, `${j.nome} vai emprestado ${com('ao', para)} até o fim da temporada.`);
  noticia(m, `${nome(para)} pega ${j.nome} emprestado ${com('do', de)}.`, [para, de]);
}
export function vitrine(m, t, jog) { // oferecer para aluguel: a máquina ou outro presidente pode levar
  const j = t.elenco.find((x) => x.id === jog); if (!j) return 'Jogador não encontrado.';
  if (!j.vitrine) { const nao = porQueNaoVende(m, t, j); if (nao) return nao; }
  j.vitrine = !j.vitrine; return null;
}
function alugarDaVitrine(m) {
  if (m.semana > SEMANAS - 6) return;
  for (const t of lista(m)) for (const j of t.elenco.filter((x) => x.vitrine)) {
    if (porQueNaoVende(m, t, j) || !chance(m, 0.5)) continue;
    const c = clubeInteressado(m, { ...j, forca: j.forca + 2 }, t.id); if (c) emprestar(m, j.id, t.id, c, taxaDeAluguel(j, m.temporada));
  }
}
export function trazerDeVolta(m, c) { // tira do clube da máquina quem estava lá emprestado por um presidente
  const x = m.clubes[c.para], l = x?.el.find((y) => y[0] === c.id); if (!l) return null;
  x.el = x.el.filter((y) => y !== l); return ficha(l);
}
export function devolverEmprestados(m) { // fim da temporada: cada um volta para o dono
  for (const t of lista(m)) for (const j of t.elenco.filter((x) => x.emp)) {
    t.elenco = t.elenco.filter((x) => x !== j); const dono = m.times[j.emp];
    if (dono) dono.elenco.push({ ...j, emp: undefined, antes: j.gols }); else if (m.clubes[j.emp]) receber(m, m.clubes[j.emp], curta(j));
  }
  for (const t of lista(m)) { for (const c of t.cedidos) { const j = trazerDeVolta(m, c); if (j) t.elenco.push(doPresidente(j, { salario: c.salario })); } t.cedidos = []; }
}

// ---------- contratos e jogadores sem clube ----------
export function proposta(t, j, ano) { // o que ele pede para renovar
  const salario = Math.round(Math.max(j.salario * 1.05, salarioDe(j.forca) * (1.04 + Math.min(10, j.pot - j.forca) * 0.02)) / 50) * 50;
  return { salario, luvas: salario * 4, fim: ano + (j.idade >= 33 ? 1 : 2) };
}
export function porQueNaoRenova(m, t, j) {
  if (j.emp) return 'É emprestado.';
  if (avisouQuePara(m, j)) return PARA;
  if (j.fim > m.temporada) return `Tem contrato até ${j.fim}.`;
  if (noLote(m, j.id)) return 'Está em leilão.';
  if (!quer({ ...j, forca: j.forca - 2 }, t.div)) return `Não quer renovar na Série ${t.div}: venda agora ou ele sai de graça.`;
  if (proposta(t, j, m.temporada).luvas > livreEmCaixa(m, t)) return 'O caixa livre não cobre as luvas.';
  if (!temAgenda(t, 'contratos')) return 'Agenda cheia nesta semana.';
  return null;
}
export function renovar(m, t, jog) {
  const j = t.elenco.find((x) => x.id === jog); if (!j) return 'Jogador não encontrado.';
  const nao = porQueNaoRenova(m, t, j); if (nao) return nao;
  const p = proposta(t, j, m.temporada); usarAgenda(t, 'contratos'); lancar(t, 'Renovações de contrato', -p.luvas, 'mercado'); j.salario = p.salario; j.fim = p.fim; return null;
}
export const custoDispensa = (m, j) => j.salario * Math.min(8, Math.max(2, SEMANAS - m.semana + 1));
export function dispensar(m, t, jog) {
  const j = t.elenco.find((x) => x.id === jog); if (!j) return 'Jogador não encontrado.';
  const nao = porQueNaoSai(m, t, j); if (nao) return nao;
  if (custoDispensa(m, j) > livreEmCaixa(m, t)) return 'O caixa livre não cobre a rescisão.';
  if (!usarAgenda(t, 'contratos')) return 'Agenda cheia nesta semana.';
  lancar(t, 'Rescisões', -custoDispensa(m, j), 'mercado'); sair(m, t.id, jog); m.livres.push(curta(j)); return null;
}
export const luvasDe = (j) => pedidaSalarial(j) * 5;
export function porQueNaoAssina(m, t, j) {
  if (avisouQuePara(m, j)) return PARA;
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (luvasDe(j) > livreEmCaixa(m, t)) return 'O caixa livre não cobre as luvas.';
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (!temAgenda(t, 'livre:' + j.id)) return 'Agenda cheia nesta semana.';
  return null;
}
export function assinar(m, t, jog) {
  const l = m.livres.find((x) => x[0] === jog); if (!l) return 'Outro clube chegou antes.';
  const j = ficha(l), nao = porQueNaoAssina(m, t, j); if (nao) return nao;
  usarAgenda(t, 'livre:' + jog); negociar(m, { jog, de: null, para: t.id, valor: luvasDe(j), luvas: true }); return null;
}
export function renovarLivres(m, meta = 36) { // gente entra e sai da lista toda semana
  if (m.livres.length > meta + 24) m.livres = m.livres.slice(-(meta + 24));
  m.livres = embaralhar(m, m.livres).slice(Math.min(m.livres.length, Math.max(0, m.livres.length - meta) + 2));
  const n = contar(m.livres), vazia = !m.livres.length; for (const [s, q] of [['GOL', 4], ['DEF', 11], ['MEI', 11], ['ATA', 9]]) if (n[s] < q) m.livres.push(...disponiveis(m, s, vazia ? q : Math.min(4, q - n[s]), 38, 53, 'D').map(curta));
}

// ---------- busca de reforço ----------
export function procurar(m, t, { setor = null, onde = 'todos', ordem = 'forca', cabe = true } = {}) {
  const v = [], caixa = livreEmCaixa(m, t), lotes = new Set([...m.mercado.lotes.map((l) => l.jog), ...emprestados(m)]);
  const olha = (j, clube, humano) => {
    if ((setor && SETOR[j.pos] !== setor) || lotes.has(j.id) || !quer(j, t.div) || avisouQuePara(m, j)) return;
    const valor = clube ? valorDe(j, m.temporada) : luvasDe(j); if (cabe && valor > caixa) return;
    v.push({ id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, fim: j.fim, valor, salario: j.salario ?? pedidaSalarial(j), clube, humano, vitrine: !!j.vitrine, pot: j.pot, jogos: j.jogos, gols: j.gols, lesao: j.lesao, tipo: j.tipo });
  };
  if (onde !== 'livres') for (const [c, x] of Object.entries(m.clubes)) { if (onde !== 'todos' && onde !== x.div) continue; for (const l of x.el) olha(ficha(l), c, false); }
  if (onde === 'todos' || onde === 'presidentes') for (const x of lista(m)) if (x.id !== t.id) for (const j of x.elenco) if (!j.emp) olha(j, x.id, true);
  if (onde === 'todos' || onde === 'livres') for (const l of m.livres) olha(ficha(l), null, false);
  const por = { forca: (a, b) => b.forca - a.forca || a.valor - b.valor, preco: (a, b) => a.valor - b.valor, idade: (a, b) => a.idade - b.idade || b.forca - a.forca, promessa: (a, b) => (b.pot - b.forca) - (a.pot - a.forca) || b.forca - a.forca };
  // só entra na lista quem o clube pode liberar
  const pode = (x) => !x.clube || (x.humano ? !porQueNaoVende(m, m.times[x.clube], m.times[x.clube].elenco.find((j) => j.id === x.id)) : podeSair(m.clubes[x.clube].el, x)), lista40 = [];
  for (const x of v.sort(por[ordem] ?? por.forca)) { if (lista40.length === 40) break; if (pode(x)) lista40.push(x); }
  return lista40.map((x) => { const j = { ...x }; if (x.clube && !x.humano) { const f = { ...x }; j.aluga = podeAlugar(m, x.clube, f); } else j.aluga = !!x.vitrine; j.titular = !!x.clube && !x.humano && equipe(m, x.clube).time.some((y) => y.id === x.id); return j; });
}

// ---------- os outros clubes também se mexem ----------
const PRECISA = { GOL: 1, DEF: 4, MEI: 3, ATA: 2 }, NOS = { GOL: 'sem goleiro', DEF: 'com a defesa desfalcada', MEI: 'sem gente no meio-campo', ATA: 'sem atacante' };
// Lesão e suspensão esvaziaram um setor: o clube busca alguém sem contrato. É o mesmo jogador que um presidente poderia ter contratado.
export function socorrer(m, fatos) {
  for (const [id, c] of Object.entries(m.clubes)) {
    const n = contar(c.el.filter((l) => !l[SUSPENSO] && !l[LESAO]));
    for (const setor of Object.keys(PRECISA)) if (n[setor] < PRECISA[setor]) {
      const l = m.livres.filter((x) => SETOR[x[2]] === setor && !x[LESAO] && !x[SUSPENSO] && x[3] >= NIVEL[c.div] - 9 && quer(ficha(x), c.div)).sort((a, b) => b[3] - a[3])[0], j = l ? ficha(l) : reforcos(m, setor, 1, NIVEL[c.div] - 5, c.div)[0];
      if (l) m.livres = m.livres.filter((x) => x !== l);
      receber(m, c, curta({ ...j, fim: m.temporada })); fatos.push({ p: 5, d: c.div, c: [id], txt: `${nome(id)} fica ${NOS[setor]} e contrata ${j.nome}${l ? ', que estava sem clube' : ' às pressas'}.` });
    }
  }
}
// Clube da máquina compra reserva de clube da máquina, para o setor mais fraco.
export function negociarEntreSi(m, fatos) {
  if (m.semana > SEMANAS - 5) return;
  const ids = Object.keys(m.clubes), preso = emprestados(m), nego = new Set([...m.mercado.lotes, ...m.mercado.propostas].map((x) => x.jog));
  for (let k = 0; k < 4; k++) {
    if (!chance(m, 0.5)) continue;
    const c = escolher(m, ids), d = m.clubes[c].div, q = equipe(m, c), s = q.setores, setor = [['GOL', s.gol + 3], ['DEF', s.def], ['MEI', s.mei], ['ATA', s.ata]].sort((a, b) => a[1] - b[1])[0][0];
    const de = escolher(m, ids.filter((x) => x !== c && [d, ACIMA[d]].includes(m.clubes[x].div) && m.clubes[x].el.length > 21)); if (!de) continue;
    const tit = new Set(equipe(m, de).time.map((j) => j.id)), pior = Math.min(...q.time.filter((j) => SETOR[j.pos] === setor).map((j) => j.forca), 99);
    const l = m.clubes[de].el.filter((x) => SETOR[x[2]] === setor && !tit.has(x[0]) && x[3] > pior && !x[LESAO] && !preso.has(x[0]) && !nego.has(x[0]) && quer(ficha(x), d) && !avisouQuePara(m, ficha(x)) && podeSair(m.clubes[de].el, ficha(x))).sort((a, b) => b[3] - a[3])[0]; if (!l) continue;
    const j = sair(m, de, l[0]), preco = redondo(valorDe(j, m.temporada) * entre(m, 0.8, 1.2)); entrar(m, c, j);
    fatos.push({ p: 2, d, c: [c, de], txt: `${nome(c)} compra ${j.nome}, reserva ${com('do', de)}, por ${dinheiro(preco)}.` });
  }
}
// Quem avisou que vai parar sai do mercado na hora.
export function tirarQuemPara(m) {
  for (const l of [...m.mercado.lotes]) { const j = jogadorDoLote(m, l); if (!j || !avisouQuePara(m, j)) continue; m.mercado.lotes = m.mercado.lotes.filter((x) => x !== l); if (l.livre) m.livres.push(l.livre); for (const c of [...Object.keys(l.ofertas), l.de]) avisar(m, c, false, `O leilão de ${j.nome} foi cancelado: ele vai parar de jogar no fim do ano.`); }
  m.mercado.propostas = m.mercado.propostas.filter((p) => { const a = achar(m, p.jog); if (a && !avisouQuePara(m, a.j)) return true; if (a) for (const c of [p.de, p.para]) avisar(m, c, false, `O negócio por ${a.j.nome} caiu: ele vai parar de jogar no fim do ano.`); return false; });
}

// ---------- a virada da semana ----------
export function virarMercado(m) { abrirEnvelopes(m); respostasDaMaquina(m); alugarDaVitrine(m); }
export function abrirMercado(m) { renovarLivres(m); assediar(m); abrirLotes(m); }
export function fecharMercado(m) { for (const l of m.mercado.lotes) if (l.livre) m.livres.push(l.livre); m.mercado.lotes = []; m.mercado.propostas = []; for (const t of lista(m)) for (const j of t.elenco) j.vitrine = false; }
export function sairDoMercado(m, clube) { // o clube deixou de ter presidente
  m.mercado.lotes = m.mercado.lotes.filter((l) => l.de !== clube); for (const l of m.mercado.lotes) delete l.ofertas[clube];
  m.mercado.propostas = m.mercado.propostas.filter((p) => p.de !== clube && p.para !== clube);
}
export { dinheiro, DIVS };
