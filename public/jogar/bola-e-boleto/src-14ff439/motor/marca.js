// A marca do clube, a comunicação, as campanhas e a camisa do ano. Marca vale dinheiro em dois lugares: nas propostas de patrocínio e na venda de camisas.
import { VERBAS, CAMPANHAS, MODELOS, TECIDOS, reacao } from '../dados/estrutura.js';
import { ECON, MARCA, TORCIDA_ESPERADA, VENDA_DE_CAMISA, SEMANAS, agora } from './regras.js';
import { sorteio, entre, limitar } from './aleatorio.js';
import { tem } from './estrutura.js';
import { lancar, embalo, verba } from './financas.js';
import { usarAgenda, temAgenda, contexto, comK, aplicar } from './mesa.js';
import { livreEmCaixa, avisar, dinheiro } from './mercado.js';

// ---------- a marca, de 0 a 100 ----------
export const marcaNormal = (t) => MARCA[t.div]; // subir de divisão muda a régua: o que era muito na D é pouco na C
const acima = (t) => t.marca - marcaNormal(t);
export const pesoNoPatrocinio = (t) => limitar(1 + acima(t) * 0.015, 0.75, 1.5);
export const pesoNaCamisa = (t) => limitar(1 + acima(t) * 0.02, 0.6, 1.8);
// Ganhar marca fica mais difícil quanto mais ela já passou do normal da divisão; perder é sempre igual.
export function mexerMarca(t, v) { if (v > 0) v *= limitar(1.2 - acima(t) / 30, 0.1, 1.4); t.marca = limitar(Math.round((t.marca + v) * 100) / 100, 0, 100); }
// Para onde a marca caminha sozinha: o normal da divisão, mais o trabalho da comunicação e o tamanho da torcida.
export const alvoDaMarca = (t) => limitar(marcaNormal(t) + VERBAS.comunicacao[t.comunicacao].marca + limitar((t.torcida / TORCIDA_ESPERADA[t.div] - 1) * 6, -4, 8), 0, 100);
export function semanaDaMarca(t) { lancar(t, 'Comunicação', -verba(t, 'comunicacao'), 'sai'); t.marca += (alvoDaMarca(t) - t.marca) * 0.06; }
export const marcaDoJogo = (t, res, passou) => mexerMarca(t, (res === 'V' ? 0.25 : res === 'D' ? -0.15 : 0) + (passou ? 0.6 : 0));
export const marcaDoAno = (t, { subiu, caiu, campeao, copa }) => mexerMarca(t, (subiu ? 6 : 0) + (caiu ? -5 : 0) + (campeao ? 5 : 0) + (copa ? 10 : 0));

// ---------- verbas: base e comunicação ----------
// Mudar uma verba ou as duas na mesma semana gasta um espaço só da agenda. Na primeira semana do ano, nenhum.
export const porQueNaoMudaVerba = (m, t) => (m.semana > 1 && !temAgenda(t, 'verbas') ? 'Agenda cheia nesta semana.' : null);
export function mudarVerba(m, t, qual, n) {
  if (!Object.hasOwn(VERBAS, qual) || !VERBAS[qual][n]) return 'Verba desconhecida.';
  if (n === (qual === 'base' ? t.base.verba : t.comunicacao)) return null;
  const nao = porQueNaoMudaVerba(m, t); if (nao) return nao;
  if (m.semana > 1) usarAgenda(t, 'verbas');
  if (qual === 'base') t.base.verba = n; else t.comunicacao = n; return null;
}

// ---------- campanhas ----------
function porQueNao(m, t, c, x) {
  if (c.cond && !c.cond(x)) return c.falta;
  const faltam = c.cada - (agora(m) - (t.campanhas[c.id]?.s ?? -99)); if (faltam > 0) return faltam === 1 ? 'De novo só na semana que vem' : `De novo só em ${faltam} semanas`;
  if (-(comK(c.ef, ECON[t.div].k).caixa ?? 0) > livreEmCaixa(m, t)) return 'O caixa livre não cobre';
  return temAgenda(t, 'campanha:' + c.id) ? null : 'Agenda cheia nesta semana';
}
export function listaDeCampanhas(m, t) {
  const x = contexto(m, t), k = ECON[t.div].k;
  return CAMPANHAS.map((c) => { const u = t.campanhas[c.id]; return { id: c.id, ef: comK(c.ef, k), incerto: !!c.sorte, feita: u?.s === agora(m), resultado: u?.s === agora(m) ? u.r ?? null : null, efeito: u?.s === agora(m) ? u.ef ?? null : null, nao: porQueNao(m, t, c, x) }; });
}
export function fazerCampanha(m, t, id) {
  const c = CAMPANHAS.find((x) => x.id === id); if (!c) return 'Campanha desconhecida.';
  const nao = porQueNao(m, t, c, contexto(m, t)); if (nao) return nao + '.';
  const k = ECON[t.div].k, u = t.campanhas[id] = { s: agora(m) }; usarAgenda(t, 'campanha:' + id); aplicar(t, comK(c.ef, k), c.nome);
  if (c.sorte) { let r = sorteio(t); const s = c.sorte.find((x) => (r -= x.p) <= 0) ?? c.sorte.at(-1); u.r = s.texto; u.ef = comK(s.ef, k); aplicar(t, u.ef, c.nome); }
  return null;
}

// ---------- a camisa do ano ----------
const RITMO = [3, 2, 1.5], ritmo = (k) => RITMO[k] ?? 1; // vende mais no lançamento
const soma = (de, ate) => { let s = 0; for (let k = de; k < ate; k++) s += ritmo(k); return s; }, ANO = soma(0, SEMANAS);
export const modelo = (id) => MODELOS.find((x) => x.id === id), tecido = (id) => TECIDOS.find((x) => x.id === id);
export const custoDaPeca = (div, tec) => Math.round(ECON[div].camisa * tec.custo);
export const efeitoDoPreco = (preco, ref) => Math.exp(-(preco - ref) / (ref * 0.9)); // quem cobra mais vende menos
const NOVA_REMESSA = 1.2, ENCALHE = 0.25; // a segunda encomenda sai mais cara; o que sobra no fim do ano vale um quarto do que custou
export const PEDIDO_MINIMO = 50, PEDIDO_MAXIMO = 60000, FAIXA_DE_PRECO = [0.5, 2.5];
// Quantas pessoas comprariam num ano inteiro uma camisa de tecido oficial, no preço comum e que ninguém amasse nem odiasse.
const interessados = (t) => t.torcida * VENDA_DE_CAMISA * tem(t, 'loja').vende * pesoNaCamisa(t);
export const procuraDaCamisa = (t, semana) => (interessados(t) * soma(0, SEMANAS - semana + 1)) / ANO; // o mesmo, para quem lança nesta semana
const porSemana = (t, k) => { const c = t.camisa; return (interessados(t) * ritmo(k) * tecido(c.tecido).vende * c.gosto * efeitoDoPreco(c.preco, ECON[t.div].camisa) * limitar(embalo(t), 0.75, 1.3)) / ANO; };
// Média para as contas da semana: quanto entra e por quanto tempo o estoque dura.
export function vendaDeCamisas(t) { const c = t.camisa; if (!c?.estoque) return null; const n = Math.max(0.5, porSemana(t, RITMO.length)); return { valor: Math.min(n, c.estoque) * c.preco, semanas: Math.ceil(c.estoque / n) }; }

// Quanto a loja deve vender nesta semana (k = 0) ou daqui a k semanas, com as que já saíram até lá. Devolve [peças, dinheiro].
export function vendaPrevista(m, t, k, sairam = 0) { const c = t.camisa; if (!c) return [0, 0]; const n = Math.min(c.estoque - sairam, porSemana(t, m.semana - c.semana + k) * (k ? 1 : t.mods.camisa ?? 1)); return [n, n * c.preco * (k ? 1 : 1 - (t.mods.desconto ?? 0))]; }
// Quantas a torcida ainda deve comprar até o fim do ano, além do que já está na loja.
export const faltaVender = (m, t) => Math.max(0, Math.round(porSemana(t, m.semana - t.camisa.semana) * (SEMANAS - m.semana + 1)) - t.camisa.estoque);

export function porQueNaoLanca(m, t) {
  if (t.camisa) return 'A camisa deste ano já está na loja.';
  if (m.semana > SEMANAS - 3) return 'O ano acabou para a fábrica. Agora, só na próxima temporada.';
  return m.semana > 1 && !temAgenda(t, 'camisa') ? 'Agenda cheia nesta semana.' : null; // na primeira semana do ano, não ocupa a agenda
}
export function lancarCamisa(m, t, a) {
  const nao = porQueNaoLanca(m, t); if (nao) return nao;
  const mod = modelo(a.modelo), tec = tecido(a.tecido), ref = ECON[t.div].camisa, preco = Math.round(+a.preco), qtd = Math.round(+a.qtd), [de, ate] = FAIXA_DE_PRECO.map((x) => Math.round(ref * x));
  if (!mod || !tec) return 'Escolha o modelo e o tecido.';
  if (!(preco >= de && preco <= ate)) return `O preço vai de ${dinheiro(de)} a ${dinheiro(ate)}.`;
  if (!(qtd >= PEDIDO_MINIMO && qtd <= PEDIDO_MAXIMO)) return `A fábrica aceita de ${PEDIDO_MINIMO} a ${PEDIDO_MAXIMO.toLocaleString('pt-BR')} peças.`;
  const custo = custoDaPeca(t.div, tec) * qtd; if (custo > livreEmCaixa(m, t)) return 'O caixa livre não cobre a encomenda.';
  if (m.semana > 1) usarAgenda(t, 'camisa');
  lancar(t, 'Camisa do ano: encomenda', -custo, 'decisao'); const gosto = Math.round(entre(t, ...mod.gosto) * 100) / 100;
  t.camisa = { modelo: mod.id, tecido: tec.id, preco, estoque: qtd, feitas: qtd, vendidas: 0, receita: 0, gasto: custo, gosto, semana: m.semana, faltou: 0 };
  mexerMarca(t, tec.marca); avisar(m, t.id, gosto >= 0.95, `Camisa nova na loja. ${reacao(gosto)}`); return null;
}
export const custoDaRemessa = (t) => Math.round(custoDaPeca(t.div, tecido(t.camisa.tecido)) * NOVA_REMESSA);
export function porQueNaoRepoe(m, t) { return !t.camisa ? 'Lance a camisa do ano primeiro.' : m.semana >= SEMANAS ? 'O campeonato acabou.' : !temAgenda(t, 'camisa') ? 'Agenda cheia nesta semana.' : null; }
export function novaRemessa(m, t, qtd) {
  const nao = porQueNaoRepoe(m, t); if (nao) return nao;
  if (!(qtd >= PEDIDO_MINIMO && qtd <= PEDIDO_MAXIMO)) return `A fábrica aceita de ${PEDIDO_MINIMO} a ${PEDIDO_MAXIMO.toLocaleString('pt-BR')} peças.`;
  const custo = custoDaRemessa(t) * qtd; if (custo > livreEmCaixa(m, t)) return 'O caixa livre não cobre a encomenda.';
  usarAgenda(t, 'camisa'); lancar(t, 'Camisa do ano: nova remessa', -custo, 'decisao'); const c = t.camisa; c.estoque += qtd; c.feitas += qtd; c.gasto += custo; c.faltou = 0; return null;
}
export function semanaDasCamisas(m, t) {
  const c = t.camisa; if (!c) return;
  const quer = Math.round(porSemana(t, m.semana - c.semana) * (t.mods.camisa ?? 1) * entre(m, 0.9, 1.1)), n = Math.min(c.estoque, quer), v = Math.round(n * c.preco * (1 - (t.mods.desconto ?? 0)));
  lancar(t, 'Camisas', v, 'entra'); c.vendidas += n; c.estoque -= n; c.receita += v; mexerMarca(t, (n / t.torcida) * 20); t.rel.camisas = n;
  if (quer > n) { if (!c.faltou) avisar(m, t.id, false, `A camisa esgotou: ${quer - n} ${quer - n === 1 ? 'pessoa saiu' : 'pessoas saíram'} da loja sem a sua nesta semana.`); c.faltou += quer - n; }
}
export function fecharCamisa(t) { // fim da temporada, antes de mudar de divisão
  const c = t.camisa; if (!c) return null;
  const volta = Math.round(c.estoque * custoDaPeca(t.div, tecido(c.tecido)) * ENCALHE); lancar(t, 'Camisas encalhadas', volta, 'entra'); t.camisa = null;
  return { modelo: c.modelo, vendidas: c.vendidas, sobraram: c.estoque, faltou: c.faltou, lucro: c.receita + volta - c.gasto };
}
