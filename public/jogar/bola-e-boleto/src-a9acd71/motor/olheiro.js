// O olheiro: toda semana, sozinho, ele olha o mercado e entrega um relatório com quem trazer, quem vender e por quanto. Quem decide é o presidente.
// Ele só usa o que é público (elencos, contratos, leilões abertos, jogadores sem clube) e o que sabe de preço, com o erro dele. O que outro presidente
// decidiu em segredo, como uma oferta fechada, nunca passa por aqui. Nada é sorteado: a conta usa números fixos, então pedir outro relatório não muda a sorte de ninguém.
// t.olheiro: { foco, setor, compras: [{ jog, de, via, preco }], vendas: [{ jog, porque, preco, depois }], antes: [quem ele indicou em cada uma das últimas semanas, da mais nova para a mais velha] }
// via: leilao, livre, compra ou aluguel. porque: renova, sai, acaba, cai, banco, caixa ou empresta. As frases quem escreve é a tela (telas/olheiro.js).
import { membro } from '../dados/comissao.js';
import { SEMANAS, DIVS, NIVEL, ELENCO_MIN, EMPRESTADOS_MAX, ECON } from './regras.js';
import { opiniao } from './aleatorio.js';
import { SETOR, escalar, setorFraco } from './tecnico.js';
import { ficha, valorDe, valorNoAnoQueVem, redondo, avisouQuePara } from './jogadores.js';
import { equipe, emprestados } from './clubes.js';
import { indicadores } from './financas.js';
import * as Mercado from './mercado.js';

export const FOCOS = ['time', 'promessa', 'barato']; // o que o presidente pede: gente para jogar já, gente para crescer ou gente que custa pouco
export const novoRelatorio = () => ({ foco: 'time', setor: null, compras: [], vendas: [], antes: [] });
export const olheiroDe = (t) => membro(t.comissao.olheiro?.id);

// ---------- o que ele sabe de preço ----------
const errar = (o, v, chave) => Math.max(500, Math.round((v * (1 + opiniao(`${o.id}|${chave}`) * o.ef.erro)) / 100) * 100); // o erro é sempre o mesmo para a mesma pessoa e o mesmo jogador
export const paraGarantir = (preco, erro) => Math.ceil((preco + 50) / (1 - erro) / 100) * 100; // o máximo que o clube pode querer, se o olheiro tiver errado tudo o que costuma errar
export const alcanca = (t, o, div) => o.ef.raio >= 2 || Math.abs(DIVS.indexOf(div) - DIVS.indexOf(t.div)) <= o.ef.raio;
// Quanto um clube da máquina aceita para vender ou alugar. Clube fora da área dele e outro presidente: ele não sabe.
export function palpite(m, t, clube, j, tipo) {
  const o = olheiroDe(t), c = clube && m.clubes[clube]; if (!o || !c || !alcanca(t, o, c.div)) return null;
  return errar(o, Mercado.quantoQuerem(m, t, clube, j, tipo), `${j.id}|${m.temporada}|${tipo}`);
}
// Num leilão: quanto ele acha que os clubes da máquina dão pelo jogador. A chance sai daí (mercado.js, chanceDeLevar).
export function palpiteNoLeilao(m, t, l, j) { const o = olheiroDe(t); return o ? errar(o, valorDe(j, m.temporada) * (1 + Mercado.faro(m.times[l.de], 'venda')), `${j.id}|${m.temporada}|leilao`) : null; }
// Pôr em leilão um jogador do clube: quantos clubes da máquina podem querer e a chance de vender em cada preço de saída, de 0 a 1.
const vendaDe = (m, t, o, j) => errar(o, valorDe(j, m.temporada) * (1 + (o.ef.venda ?? 0)), `${j.id}|${m.temporada}|venda`);
export function chances(m, t, j) {
  const o = olheiroDe(t); if (!o || Mercado.porQueNaoVende(m, t, j)) return null; const querem = Mercado.interessados(m, j, t.id).length, base = vendaDe(m, t, o, j), v = { querem };
  for (const [k, parte] of Object.entries(Mercado.PRECO_DE_SAIDA)) v[k] = querem ? 1 - Mercado.chanceDeLevar(redondo(valorDe(j, m.temporada) * parte), base) : 0; return v;
}
// Uma proposta por um jogador do presidente: se o valor é bom e até onde dá para pedir. Ele nunca manda pedir demais: na dúvida, fala menos.
export function opinar(m, t, p, j) {
  const o = olheiroDe(t); if (!o || p.para !== t.id || p.estado !== 'aberta') return null;
  const justo = p.tipo === 'compra' ? valorDe(j, m.temporada) : Mercado.taxaDeAluguel(j, m.temporada), k = p.valor / justo, sobe = m.clubes[p.de] ? Math.floor((Mercado.ateQuanto(p) * (1 + (opiniao(`${o.id}|sobe|${p.id}`) - 1) * o.ef.erro)) / 100) * 100 : 0;
  return { nota: k >= 0.98 ? 'boa' : k >= 0.82 ? 'justa' : 'baixa', pede: sobe >= p.valor * 1.03 ? sobe : null };
}

// ---------- quem trazer ----------
const PESA = { GOL: 1.2, DEF: 0.9, MEI: 0.95, ATA: 1.25 }; // quanto um ponto a mais num jogador de cada setor mexe no time
const CURTO = { GOL: 2, DEF: 6, MEI: 6, ATA: 4 };          // com menos gente inteira do que isto, o setor precisa até de reserva
function olharParaCasa(t) {
  const hoje = escalar(t.tecnico, t.elenco), ideal = escalar(t.tecnico, t.elenco.map((j) => ({ ...j, energia: 100, lesao: 0, suspenso: 0, fase: 0 }))).time.map((x) => x.j), pior = {}, tem = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  for (const j of ideal) pior[SETOR[j.pos]] = Math.min(pior[SETOR[j.pos]] ?? 99, j.forca);
  for (const j of t.elenco) if (!(j.lesao > 1)) tem[SETOR[j.pos]]++;
  return { titulares: new Set([...ideal, ...hoje.time.map((x) => x.j)].map((j) => j.id)), pior, tem, pede: setorFraco(hoje) };
}
// Primeiro, quem interessa ao pedido. É a conta mais barata, e tira quase todo mundo da frente.
const interessa = (m, t, casa, foco, { forca, pot, idade, pos }) => {
  if (foco === 'promessa') return idade <= 22.5 && pot >= Math.max(NIVEL[t.div], forca) + 5 && forca >= NIVEL[t.div] - 14;
  const s = SETOR[pos], ganho = forca - (casa.pior[s] ?? 0); return ganho >= 1 || (casa.tem[s] < CURTO[s] && ganho >= -4);
};
function candidatos(m, t, o, casa, foco, setor) { // todo mundo que ele conhece, interessa e aceita vir, com o que custa cada jeito de trazer
  const v = [], lotes = new Set(m.mercado.lotes.map((l) => l.jog)), preso = emprestados(m), aluga = foco !== 'promessa' && t.elenco.filter((j) => j.emp).length < EMPRESTADOS_MAX;
  const serve = (j) => (!setor || SETOR[j.pos] === setor) && interessa(m, t, casa, foco, j) && !(j.lesao > 3) && Mercado.quer(j, t.div) && !avisouQuePara(m, j), poe = (j, de, via, preco) => v.push({ j, de, via, preco, salario: j.salario ?? Mercado.pedidaSalarial(j) });
  for (const l of m.mercado.lotes) { const j = l.de === t.id || l.ofertas[t.id] ? null : Mercado.jogadorDoLote(m, l); if (j && serve(j)) poe(j, l.de, 'leilao', Math.max(l.min, palpiteNoLeilao(m, t, l, j))); }
  for (const l of m.livres) { const j = ficha(l); if (serve(j)) poe(j, null, 'livre', Mercado.luvasDe(j, m.temporada)); }
  if (m.semana >= SEMANAS) return v; // na última semana só dá para contratar quem está sem clube
  for (const [id, c] of Object.entries(m.clubes)) if (alcanca(t, o, c.div)) for (const l of c.el) {
    const j = ficha(l); if (!serve(j) || lotes.has(j.id) || preso.has(j.id) || !Mercado.podeSair(c.el, j)) continue;
    poe(j, id, 'compra', palpite(m, t, id, j, 'compra')); if (aluga && Mercado.podeAlugar(m, id, j)) poe(j, id, 'aluguel', palpite(m, t, id, j, 'aluguel'));
  }
  for (const x of Object.values(m.times)) if (x !== t && alcanca(t, o, x.div)) for (const j of x.elenco) if (serve(j) && !lotes.has(j.id) && !Mercado.porQueNaoVende(m, x, j)) { // de outro presidente: ele só chuta pelo valor de mercado
    poe(j, x.id, 'compra', redondo(valorDe(j, m.temporada) * 1.15)); if (aluga && j.vitrine) poe(j, x.id, 'aluguel', Mercado.taxaDeAluguel(j, m.temporada));
  }
  return v;
}
const LEMBRA = 3, visto = (t, j) => { const k = t.olheiro.antes.findIndex((v) => v.includes(j.id)); return k < 0 ? 0 : LEMBRA - k; }; // quem ele indicou há pouco perde a vez para gente nova, cada semana um pouco menos
// A nota de cada um. O preço e metade dos salários até o fim do ano pesam na medida do caixa: clube sem dinheiro ouve primeiro sobre quem custa pouco.
function avaliar(m, t, casa, foco, livre, { j, via, preco, salario, de }) {
  const s = SETOR[j.pos], anos = j.idade - (s === 'GOL' ? 4 : 0), custo = (preco + salario * (SEMANAS - m.semana + 1) * 0.5) / Math.max(livre, -ECON[t.div].falencia * 0.25);
  const contra = (via === 'aluguel' ? (m.semana > 14 ? 5 : 1.2) : 0) + (de && m.times[de] ? 2 : 0) + (j.lesao ?? 0) + Math.max(0, anos - 30) * 0.5 + Math.max(0, anos - 33) + visto(t, j);
  if (foco === 'promessa') return (j.pot - NIVEL[t.div]) * 0.5 + (j.forca - NIVEL[t.div]) * 0.25 - (j.idade - 17) * 0.3 - custo * 12 - contra;
  const nota = Math.min(j.forca - (casa.pior[s] ?? j.forca - 10), 12) * PESA[s] + (casa.tem[s] < CURTO[s] ? 3 : 0) + (j.idade <= 23 ? Math.min(10, j.pot - j.forca) * 0.15 : 0) - contra;
  return foco === 'barato' ? nota * 0.8 - custo * 30 : nota + (s === casa.pede ? 2.5 : 0) - custo * 10;
}
function escolher(v, quantos, setor, tem = []) { // os melhores, sem repetir gente e sem deixar a lista toda com a mesma cara
  const fica = [...tem], meio = Math.ceil(quantos / 2), n = (f) => fica.filter(f).length;
  const varia = (x) => (setor || n((y) => SETOR[y.j.pos] === SETOR[x.j.pos]) < meio) && n((y) => y.via === x.via) < meio && (!x.de || n((y) => y.de === x.de) < 2);
  for (const passa of [varia, () => true]) for (const x of v) if (fica.length < quantos && passa(x) && !fica.some((y) => y.j.id === x.j.id)) fica.push(x); return fica;
}
function quemTrazer(m, t, o, casa) {
  const { foco, setor } = t.olheiro, { nomes } = o.ef, livre = Mercado.livreEmCaixa(m, t), lista = (f) => candidatos(m, t, o, casa, f, setor).filter((x) => x.preco <= livre).map((x) => ({ ...x, nota: avaliar(m, t, casa, f, livre, x) })).sort((a, b) => b.nota - a.nota || a.j.id - b.j.id);
  let v = escolher(lista(foco), nomes, setor); if (v.length < nomes && foco !== 'promessa') v = escolher(lista('promessa'), nomes, setor, v); // ninguém melhora o time de hoje? Então, gente para o futuro
  return v.map(({ j, de, via, preco }) => ({ jog: j.id, de, via, preco }));
}

// ---------- quem vender ----------
function quemVender(m, t, o, casa) {
  const ano = m.temporada, { dura } = indicadores(t, Math.max(0, SEMANAS - m.semana)), curto = t.caixa < 0 || (dura !== null && !!t.patrocinio), v = [], n = casa.tem, comum = valorDe({ forca: NIVEL[t.div], pot: NIVEL[t.div], idade: 26, fim: ano + 2 }, ano); // comum: quanto vale um titular qualquer da divisão
  for (const j of t.elenco) {
    if (j.emp || m.mercado.lotes.some((l) => l.jog === j.id) || m.mercado.propostas.some((p) => p.jog === j.id)) continue;
    const s = SETOR[j.pos], vale = valorDe(j, ano), titular = casa.titulares.has(j.id), acaba = j.fim <= ano, pode = !Mercado.porQueNaoVende(m, t, j), promessa = j.idade <= 23 && j.pot >= j.forca + 5;
    const troca = !titular || t.elenco.some((x) => x !== j && !casa.titulares.has(x.id) && SETOR[x.pos] === s && x.forca >= j.forca - 3), querem = pode && Mercado.interessados(m, j, t.id).length > 0; // troca: o time quase não sente
    const depois = acaba ? 0 : valorNoAnoQueVem(j, ano), velho = valorNoAnoQueVem({ ...j, fim: ano + 3 }, ano) / valorDe({ ...j, fim: ano + 3 }, ano); // velho: quanto sobra do preço só pela idade, sem contar o contrato
    const poe = (porque, peso, dinheiro, mais = {}) => v.push({ jog: j.id, porque, peso: peso + Math.min(4, (dinheiro / comum) * 4), preco: Math.round(vendaDe(m, t, o, j) * 0.0092) * 100, ...mais }); // num leilão a preço baixo, a maior oferta fica por aí
    if (acaba && !avisouQuePara(m, j)) {
      if (!Mercado.quer({ ...j, forca: j.forca - 2 }, t.div)) { if (querem) poe('sai', 5 + m.semana * 0.1, vale); } // não renova nesta divisão: ou vende, ou sai de graça
      else if (titular || promessa) { if (m.semana >= 12) poe('renova', 4 + m.semana * 0.2, vale); } // antes disso, renovar só faria o aumento começar mais cedo
      else if (querem && m.semana >= 5) poe('acaba', 2 + m.semana * 0.1, vale);
    } else if (querem && velho < 0.72 && (troca || m.semana >= 14)) poe('cai', 3, vale - depois, { depois });
    else if (querem && !titular && !promessa && j.idade >= 23 && n[s] > CURTO[s]) poe('banco', 1 + j.salario / Mercado.pedidaSalarial({ ...j, forca: NIVEL[t.div] }), vale * 0.4);
    if (curto && querem && troca && !promessa && !acaba) poe('caixa', 4, vale);
    if (promessa && !titular && j.idade <= 21.5 && !j.vitrine && pode && m.semana <= SEMANAS - 6 && j.jogos < m.semana / 3 && Mercado.interessados(m, { ...j, forca: j.forca + 2 }, t.id).length) poe('empresta', 3.5, 0, { preco: Mercado.taxaDeAluguel(j, ano) });
  }
  const fica = [], cabe = Math.max(0, t.elenco.length - ELENCO_MIN - 1), quantos = Math.ceil(o.ef.nomes / 2);
  for (const x of v.sort((a, b) => b.peso - a.peso || a.jog - b.jog)) if (fica.length < quantos && !fica.some((y) => y.jog === x.jog) && (x.porque === 'renova' || fica.filter((y) => y.porque !== 'renova').length < cabe) && fica.filter((y) => y.porque === x.porque).length < (x.porque === 'empresta' ? 1 : 2)) fica.push(x);
  return fica.map(({ peso, ...x }) => x);
}

// ---------- o relatório ----------
export function relatar(m, t, nova = false) { // nova: a semana virou
  const o = olheiroDe(t), r = t.olheiro; if (nova) r.antes = [r.compras.map((x) => x.jog), ...r.antes].slice(0, LEMBRA); if (!o) { r.compras = []; r.vendas = []; return; }
  const casa = olharParaCasa(t); r.compras = quemTrazer(m, t, o, casa); r.vendas = quemVender(m, t, o, casa);
}
export function pedir(m, t, { foco, setor = null }) { // não usa a agenda: é só dizer a ele o que procurar
  if (!olheiroDe(t)) return 'O clube está sem olheiro.';
  if (!FOCOS.includes(foco) || !(setor === null || Object.hasOwn(CURTO, setor))) return 'Pedido desconhecido.';
  Object.assign(t.olheiro, { foco, setor }); relatar(m, t); return null;
}
// Para a tela: só o que ainda vale. Quem já fechou com alguém, saiu do leilão ou renovou some da lista.
export function ver(m, t, publico) {
  const o = olheiroDe(t); if (!o) return null; const { foco, setor } = t.olheiro, compras = [], vendas = [];
  for (const c of t.olheiro.compras) {
    const a = Mercado.achar(m, c.jog), lote = m.mercado.lotes.find((l) => l.jog === c.jog); if (!a || a.clube !== c.de || !!lote !== (c.via === 'leilao')) continue;
    const feito = lote ? !!lote.ofertas[t.id] : m.mercado.propostas.some((p) => p.de === t.id && p.jog === c.jog), nao = lote ? Mercado.porQueNaoOferta(m, t, lote, c.preco) : c.via === 'livre' ? Mercado.porQueNaoAssina(m, t, a.j) : Mercado.porQueNaoPropor(m, t, a, c.via, c.preco);
    compras.push({ j: publico(a.j, { salario: a.j.salario ?? Mercado.pedidaSalarial(a.j) }), de: c.de, humano: a.humano, via: c.via, preco: c.preco, lote: lote?.id ?? null, titular: !!c.de && !a.humano && equipe(m, c.de).time.some((x) => x.id === c.jog), feito, nao: feito ? null : nao });
  }
  for (const x of t.olheiro.vendas) { const j = t.elenco.find((y) => y.id === x.jog); if (j && !(['renova', 'acaba', 'sai'].includes(x.porque) && j.fim > m.temporada) && !(x.porque === 'empresta' && j.vitrine) && !m.mercado.lotes.some((l) => l.jog === j.id) && !m.mercado.propostas.some((p) => p.jog === j.id)) vendas.push(x); }
  return { foco, setor, compras, vendas };
}
