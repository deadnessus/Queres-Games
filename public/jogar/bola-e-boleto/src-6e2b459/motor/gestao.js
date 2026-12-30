// As decisões grandes de um presidente: técnico, banco, patrocínio e o acordo com o conselho.
import { TECNICOS, PATROCINIOS, INTERINO } from '../dados/tecnicos.js';
import { tecnico, ondeTreina, mercadoDe, noMercado, trocarTecnico, multaDe } from './treinadores.js';
import { DIVS, ECON, TORCIDA_ESPERADA, agora } from './regras.js';
import { embaralhar, entre, limitar } from './aleatorio.js';
import { nome, com } from './clubes.js';
import { lancar } from './financas.js';
import { usarAgenda, temAgenda } from './mesa.js';
import { pesoNoPatrocinio } from './marca.js';
import { livreEmCaixa, noticia, avisar, dinheiro } from './mercado.js';

// ---------- técnico ----------
// Na Série A, o mercado é o dos técnicos reais, e dá para tirar um deles de outro clube pagando a multa. Quem aceita a Série B ganha menos lá. Nas outras divisões, os inventados.
const pedida = (x, div) => (x.daA && div !== 'A' ? Math.round((x.salario * 0.42) / 100) * 100 : x.salario);
const taxaPara = (m, id) => { const c = ondeTreina(m, id); return c && m.clubes[c] ? multaDe(tecnico(id)) : 0; };
export const multaDoTecnico = (t) => multaDe(t.tecnico);
const semAgenda = (m, t) => m.semana === 1 && t.tecnico.id === 'interino'; // a primeira contratação da temporada não ocupa a agenda
export function porQueNaoContrata(m, t, id) {
  const x = tecnico(id), c = ondeTreina(m, id); if (!x || id === 'interino') return 'Técnico não encontrado.';
  if (t.tecnico.id === id) return 'Já trabalha para você.';
  if (c && (m.times[c] || t.div !== 'A')) return `Trabalha ${com('no', c)}.`;
  if (DIVS.indexOf(t.div) > DIVS.indexOf(x.ate)) return `Só aceita trabalhar na Série ${x.ate} ou acima.`;
  if (m.longe?.[id] === m.temporada) return 'Foi para outro clube. Volta ao mercado no ano que vem.';
  if (x.antigo || (x.daA ? !noMercado(m, id) : t.div === 'A')) return 'Não está no mercado agora.';
  const taxa = taxaPara(m, id); if (multaDoTecnico(t) + taxa + pedida(x, t.div) > livreEmCaixa(m, t)) return taxa ? 'O caixa livre não cobre as multas.' : 'O caixa livre não cobre a multa do atual.';
  if (!semAgenda(m, t) && !temAgenda(t, 'tecnico')) return 'Agenda cheia nesta semana.';
  return null;
}
export function contratarTecnico(m, t, id) {
  const nao = porQueNaoContrata(m, t, id); if (nao) return nao;
  const x = tecnico(id), saiu = t.tecnico, multa = multaDoTecnico(t), de = ondeTreina(m, id), taxa = taxaPara(m, id); if (!semAgenda(m, t)) usarAgenda(t, 'tecnico');
  if (multa) lancar(t, `Multa: ${saiu.nome}`, -multa, 'decisao'); if (taxa) lancar(t, `Multa paga ${com('ao', de)}`, -taxa, 'decisao');
  t.tecnico = { ...x, salario: pedida(x, t.div), desde: agora(m) }; t.moral = limitar(t.moral + (saiu.id === 'interino' ? 3 : 1), 5, 100);
  if (de) { const [, novo] = trocarTecnico(m, de); noticia(m, `${nome(t.id)} paga a multa e tira ${x.nome} ${com('do', de)}, que contrata ${novo.nome}.`, [t.id, de]); return null; }
  noticia(m, saiu.id === 'interino' ? `${nome(t.id)} contrata ${x.f ? 'a técnica' : 'o técnico'} ${x.nome}.` : `${nome(t.id)} demite ${tecnico(saiu.id)?.f ? 'a técnica' : 'o técnico'} ${saiu.nome} e contrata ${x.nome}.`, [t.id]);
  return null;
}
export function listaDeTecnicos(m, t) {
  const v = t.div === 'A' ? [] : TECNICOS.filter((x) => !x.antigo), daA = t.div === 'A' || t.div === 'B' ? mercadoDe(m.temporada).map(tecnico) : [];
  return [...v, ...daA].map((x) => ({ ...x, salario: pedida(x, t.div), onde: ondeTreina(m, x.id), taxa: t.div === 'A' ? taxaPara(m, x.id) : 0, nao: porQueNaoContrata(m, t, x.id) }))
    .filter((x) => !x.daA || (t.div === 'A' ? x.onde || noMercado(m, x.id) : !x.onde && x.ate === 'B' && noMercado(m, x.id)));
}

// ---------- banco ----------
// custo: quanto se paga além do valor, somadas todas as parcelas.
const LINHAS = [
  { id: 'giro', nome: 'Capital de giro', texto: 'Pequeno e barato, para atravessar um mês ruim.', valor: 80000, semanas: 12, custo: 0.1 },
  { id: 'longo', nome: 'Financiamento longo', texto: 'Dinheiro para reforçar o time. As parcelas entram na próxima temporada, suba ou não. O conselho precisa concordar.', valor: 240000, semanas: 30, custo: 0.28 },
  { id: 'emergencia', nome: 'Empréstimo de emergência', texto: 'Sai na hora, para quem não tem outra saída. É assim que eles cobram também.', valor: 120000, semanas: 12, custo: 0.45 },
];
const mil = (v) => Math.round(v / 1000) * 1000;
export function linhasDoBanco(m, t) {
  const k = ECON[t.div].k;
  return LINHAS.map((l) => {
    const valor = mil(l.valor * k), parcela = Math.round((valor * (1 + l.custo)) / l.semanas / 10) * 10;
    const nao = t.emprestimos.some((x) => x.id === l.id) ? 'Você já tem este empréstimo.' : l.id === 'longo' && t.conselho < 45 ? 'O conselho não autoriza: a confiança está baixa.' : l.id === 'emergencia' && t.caixa > 60000 * k ? `Só com menos de ${dinheiro(60000 * k)} em caixa.` : t.div !== 'D' && l.id !== 'emergencia' && t.caixa < ECON[t.div].falencia / 2 ? 'O banco não empresta para quem já deve tanto.' : !temAgenda(t, 'banco') ? 'Agenda cheia nesta semana.' : null;
    return { ...l, valor, parcela, total: parcela * l.semanas, nao };
  });
}
export function pegarEmprestimo(m, t, id) {
  const l = linhasDoBanco(m, t).find((x) => x.id === id); if (!l) return 'Linha de crédito desconhecida.'; if (l.nao) return l.nao;
  usarAgenda(t, 'banco'); lancar(t, l.nome, l.valor, 'banco'); t.emprestimos.push({ id: l.id, nome: l.nome, parcela: l.parcela, restam: l.semanas }); return null;
}
// Pagar antes: o presidente escolhe quantas parcelas, e saem as últimas. O desconto são os juros que o banco deixa de cobrar. Mesmo pegando e pagando na hora, custa mais do que entrou.
export const DESCONTO = { giro: 0.05, longo: 0.12, emergencia: 0.15 };
export const paraAdiantar = (x, n) => Math.round((x.parcela * n * (1 - DESCONTO[x.id])) / 10) * 10;
export const paraQuitar = (x) => paraAdiantar(x, x.restam);
export function quitar(m, t, id, n) { // sem n, paga tudo
  const x = t.emprestimos.find((y) => y.id === id); if (!x) return 'Este empréstimo já acabou.';
  n ??= x.restam; if (!Number.isInteger(n) || n < 1 || n > x.restam) return 'Quantidade de parcelas inválida.';
  if (paraAdiantar(x, n) > livreEmCaixa(m, t)) return 'O caixa livre não cobre esse pagamento.';
  lancar(t, `${n === x.restam ? 'Quitação' : 'Parcelas adiantadas'}: ${x.nome}`, -paraAdiantar(x, n), 'banco'); x.restam -= n; t.emprestimos = t.emprestimos.filter((y) => y.restam > 0); return null;
}
// Diminuir a parcela: para quem não tem dinheiro para pagar antes. O que falta é dividido em mais semanas, com 10% a mais. Uma vez por empréstimo.
export const ALONGAR = { vezes: 2.5, custo: 0.1, maximo: 30 };
export function alongado(x) {
  if (x.id === 'longo' || x.longa || x.restam < 2) return null;
  const restam = Math.min(ALONGAR.maximo, Math.ceil(x.restam * ALONGAR.vezes)); return { restam, parcela: Math.ceil((x.parcela * x.restam * (1 + ALONGAR.custo)) / restam / 10) * 10 };
}
export function alongar(m, t, id) {
  const x = t.emprestimos.find((y) => y.id === id); if (!x) return 'Este empréstimo já acabou.'; if (x.longa) return 'A parcela deste empréstimo já foi diminuída.';
  const novo = alongado(x); if (!novo) return 'A parcela deste empréstimo não pode mudar.'; Object.assign(x, novo, { longa: true }); return null;
}

// ---------- patrocínio: três propostas por temporada, uma de cada tipo ----------
const BASE = { fixo: { semana: 22000, vitoria: 0, acesso: 0 }, vitoria: { semana: 14000, vitoria: 20000, acesso: 0 }, acesso: { semana: 15000, vitoria: 4000, acesso: 350000 } };
export function propostasDePatrocinio(m, t) {
  const f = ECON[t.div].patrocinio * limitar(0.7 + 0.3 * t.torcida / TORCIDA_ESPERADA[t.div], 0.75, 1.5) * pesoNoPatrocinio(t), arr = (v) => Math.round(v / 100) * 100;
  return ['fixo', 'vitoria', 'acesso'].map((tipo) => {
    const p = embaralhar(t, PATROCINIOS.filter((x) => x.tipo === tipo))[0], b = BASE[tipo], g = f * entre(t, 0.94, 1.08);
    return { id: p.id, nome: p.nome, tipo, frase: p.frase, semana: arr(b.semana * g), vitoria: arr(b.vitoria * g), acesso: arr(b.acesso * g) };
  });
}
export function escolherPatrocinio(t, id) {
  const p = t.ofertas.find((x) => x.id === id); if (!p) return 'Esta proposta não está na mesa.';
  if (t.patrocinio) return 'O contrato desta temporada já está assinado.'; t.patrocinio = p; return null;
}

// ---------- conselho: a meta da temporada e a confiança ----------
export const METAS = {
  D: [{ nome: 'Campanha segura', texto: 'Terminar entre os 12 primeiros do grupo.', ate: 12, verba: 0 }, { nome: 'Chegar ao mata-mata', texto: 'Terminar entre os 4 primeiros do grupo.', ate: 4, verba: 60000 }, { nome: 'Subir para a Série C', texto: 'Só o acesso serve.', ate: 4, sobe: true, verba: 110000 }],
  C: [{ nome: 'Não cair', texto: 'Terminar entre os 16 primeiros.', ate: 16, verba: 0 }, { nome: 'Metade de cima', texto: 'Terminar entre os 10 primeiros.', ate: 10, verba: 90000 }, { nome: 'Subir para a Série B', texto: 'Só o acesso serve.', ate: 6, sobe: true, verba: 220000 }],
  B: [{ nome: 'Não cair', texto: 'Terminar entre os 16 primeiros.', ate: 16, verba: 0 }, { nome: 'Metade de cima', texto: 'Terminar entre os 9 primeiros.', ate: 9, verba: 240000 }, { nome: 'Subir para a Série A', texto: 'Só o acesso serve.', ate: 6, sobe: true, verba: 600000 }],
  A: [{ nome: 'Não cair', texto: 'Terminar entre os 16 primeiros.', ate: 16, verba: 0 }, { nome: 'Metade de cima', texto: 'Terminar entre os 9 primeiros.', ate: 9, verba: 800000 }, { nome: 'Brigar pelo título', texto: 'Terminar entre os 3 primeiros.', ate: 3, verba: 2000000 }],
};
export function escolherMeta(t, n) {
  const x = METAS[t.div][n]; if (!x) return 'Meta desconhecida.'; if (t.meta !== null) return 'A meta desta temporada já foi combinada.';
  t.meta = n; if (x.verba) lancar(t, 'Verba do conselho', x.verba, 'decisao'); return null;
}
export function semanaNoConselho(m, t, resultados, pos) {
  const antes = t.conselho, x = METAS[t.div][t.meta ?? 0]; let d = (50 - t.conselho) * 0.02;
  for (const r of resultados) d += r.comp === 'copa' ? (r.passou ? 2.5 : 0) : r.res === 'V' ? 1.7 : r.res === 'D' ? -1.7 : 0;
  if (m.semana >= 6) d += pos <= x.ate ? 0.8 : -Math.min(2, 0.4 + (pos - x.ate) * 0.16);
  if (t.caixa < 0) d -= 2.5;
  t.conselho = Math.round(limitar(t.conselho + d, 0, 100) * 10) / 10; return { antes, depois: t.conselho };
}
export function avaliarMeta(t, pos, subiu, primeira) { // fim da temporada
  const n = t.meta ?? 0, x = METAS[t.div][n], ok = x.sobe ? subiu : pos <= x.ate || subiu;
  const d = ok ? [12, 18, 30][n] + (subiu && !x.sobe ? 12 : 0) : -[22, 26, 34][n] * (primeira ? 0.6 : 1);
  t.conselho = Math.round(limitar(t.conselho + d, 0, 100)); return { nome: x.nome, ok, d: Math.round(d), conselho: t.conselho };
}
export { INTERINO, avisar };
