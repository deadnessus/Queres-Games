// Os técnicos. Na Série A são gente de verdade (dados/treinadores.js, de 2012 a 2026). Nas outras divisões, os que um presidente contrata são inventados
// (dados/tecnicos.js), e o clube da máquina tem um técnico sem nome.
// m.clubes[id].prof: quem treina o clube da máquina na Série A. No começo do ano, cada clube fica com o técnico que tinha de verdade naquele ano, se ele estiver livre;
// quando demite, chama o próximo da lista de verdade. Fora disso, alguém livre do nível do clube. foram: quem ele já demitiu neste ano.
// Clube que não estava na Série A naquele ano, ou ano depois da lista: o técnico costuma ficar, mas ESFRIA é a chance de o clube querer outro.
import { TREINADORES, BANCOS } from '../dados/treinadores.js';
import { TECNICOS, INTERINO } from '../dados/tecnicos.js';
import { GERACOES, SOBRENOMES } from '../dados/nomes.js';
import { fixo, pesado, chance } from './aleatorio.js';

// ---------- quem é quem ----------
const ULTIMO = Math.max(...Object.keys(BANCOS).map(Number)); // o último ano da lista de verdade
const ESFRIA = 0.35;
const RECENTE = 2, NOVATOS = 3, IDADE_MAX = 72;              // no mercado: quem treinou na Série A neste ano ou nos dois anteriores. Depois da lista, entram três inventados por ano
export const multaDe = (x) => (x.id === 'interino' ? 0 : x.salario * 8); // romper o contrato custa oito semanas de salário, para qualquer clube
export const nota = (x) => x.olho + 1.5 * x.tatica + 0.8 * x.motivacao + 0.4 * x.base; // quanto vale um técnico, numa conta só
const comPreco = (x) => ({ ...x, daA: true, salario: Math.round(50 * Math.exp(0.14 * (nota(x) - 28.5))) * 1000, ate: nota(x) <= 25 ? 'B' : 'A' });
function novato(id) { // 'novo-2028-1'. Nome com dois sobrenomes: nunca é o de um jogador inventado (jogadores.js, batizar)
  const [, ano, k] = id.split('-'); if (!(+ano > ULTIMO && +ano < 9999 && +k >= 0 && +k < NOVATOS && id === `novo-${+ano}-${+k}`)) return null;
  const n = (t, a, b) => a + Math.floor(fixo(id + '|' + t) * (b - a + 1)), um = (t, v) => v[n(t, 0, v.length - 1)], nasc = +ano - n('idade', 37, 48), a = um('a', SOBRENOMES), b = um('b', SOBRENOMES.filter((x) => x !== a));
  return comPreco({ id, nome: `${um('nome', GERACOES.find((g) => nasc <= g.ate).nomes)} ${a} ${b}`, nasc, olho: n('olho', 5, 9), tatica: n('tatica', 5, 9), motivacao: n('motivacao', 4, 9), base: n('base', 3, 8), estilo: um('estilo', ['equilibrado', 'ofensivo', 'equilibrado', 'retranqueiro']) });
}
const GENTE = new Map([INTERINO, ...TECNICOS].map((x) => [x.id, x]));
for (const [id, [nome, nasc, olho, tatica, motivacao, base, estilo, extra]] of Object.entries(TREINADORES)) GENTE.set(id, comPreco({ id, nome, nasc, olho, tatica, motivacao, base, estilo, real: true, ...(extra?.ate && { fim: extra.ate }), ...(extra?.jogou && { jogou: extra.jogou }) }));
export function tecnico(id) { let x = GENTE.get(id); if (!x && typeof id === 'string' && id.startsWith('novo-') && (x = novato(id))) GENTE.set(id, x); return x ?? null; }

// ---------- o mercado da Série A ----------
const segue = (x, ano) => !(x.fim && ano > x.fim) && !(ano > ULTIMO && ano - x.nasc > IDADE_MAX);
const porAno = new Map();
export function mercadoDe(ano) { // quem trabalha na Série A naquele ano, com ou sem clube
  if (porAno.has(ano)) return porAno.get(ano);
  const fim = Math.min(ano, ULTIMO), v = new Set(); for (let a = fim - RECENTE; a <= fim; a++) for (const l of Object.values(BANCOS[a] ?? {})) for (const id of l.split(' ')) v.add(id);
  for (let a = ULTIMO + 1; a <= ano; a++) for (let k = 0; k < NOVATOS; k++) v.add(`novo-${a}-${k}`);
  const r = [...v].filter((id) => segue(tecnico(id), ano)); porAno.set(ano, r); return r;
}
export const continua = (id, ano) => { const x = tecnico(id); return !x?.daA || segue(x, ano); };
export function ondeTreina(m, id) {
  for (const t of Object.values(m.times)) if (t.tecnico.id === id) return t.id;
  for (const c in m.clubes) if (m.clubes[c].prof === id) return c;
  return null;
}
// Quem ainda joga bola neste mundo não treina clube nenhum (Rogério Ceni, Filipe Luís...).
const aindaJoga = (m, x) => !!x.jogou && (Object.values(m.times).some((t) => t.elenco.some((j) => ele(m, x, j.nome, j.idade))) || Object.values(m.clubes).some((c) => c.el.some((l) => ele(m, x, l[1], l[4]))) || m.livres.some((l) => ele(m, x, l[1], l[4])));
const ele = (m, x, nome, idade) => nome === x.jogou && Math.abs(m.temporada - idade - x.nasc) <= 1.5;
export const noMercado = (m, id) => mercadoDe(m.temporada).includes(id) && !aindaJoga(m, tecnico(id));
function livres(m) { const com = new Set([...Object.values(m.times).map((t) => t.tecnico.id), ...Object.values(m.clubes).map((c) => c.prof)]); return mercadoDe(m.temporada).filter((id) => !com.has(id) && !aindaJoga(m, tecnico(id))); }

// ---------- os clubes da máquina ----------
const daSerieA = (m) => Object.keys(m.clubes).filter((i) => m.clubes[i].div === 'A'), lista = (m, id) => BANCOS[m.temporada]?.[id]?.split(' ') ?? [];
const assume = (m, id, prof) => { const c = m.clubes[id]; c.prof = prof; c.el = [...c.el]; }; // lista nova: o time ideal é outro (clubes.js, equipe)
const nivelDe = (m, id) => 24.5 + (m.clubes[id].alvo - 74) * 0.45, combina = (m, id, x) => Math.exp(-((nota(tecnico(x)) - nivelDe(m, id)) ** 2) / 14); // clube grande procura técnico melhor
function escolher(m, id, saiu = null) {
  const v = livres(m).filter((x) => x !== saiu && !m.clubes[id].foram?.includes(x)); if (!v.length) return undefined;
  const real = lista(m, id), proximo = real.slice(real.indexOf(saiu) + 1).find((x) => v.includes(x)); if (proximo) return proximo;
  const outros = v.filter((x) => !real.includes(x)); return pesado(m, outros.length ? outros : v, (x) => combina(m, id, x));
}
// Começo do ano: três voltas, para o segundo nome de um clube não tomar o primeiro de outro. Devolve quem trocou.
export function montarBancos(m) {
  const antes = {}, daA = daSerieA(m); for (const [i, c] of Object.entries(m.clubes)) { if (c.prof) antes[i] = c.prof; delete c.prof; delete c.foram; }
  const v = new Set(livres(m)), poe = (i, id) => { if (id && v.has(id)) { v.delete(id); assume(m, i, id); } };
  for (const i of daA) poe(i, lista(m, i)[0]);
  for (const i of daA) if (!m.clubes[i].prof) poe(i, lista(m, i).find((x) => v.has(x)) ?? (antes[i] && !chance(m, ESFRIA) ? antes[i] : null));
  for (const i of daA) if (!m.clubes[i].prof) assume(m, i, escolher(m, i));
  return daA.filter((i) => antes[i] && antes[i] !== m.clubes[i].prof);
}
export function trocarTecnico(m, id) { const c = m.clubes[id], saiu = c.prof; c.foram = [...(c.foram ?? []), saiu]; assume(m, id, escolher(m, id, saiu)); return [tecnico(saiu), tecnico(c.prof)]; }
// Outro clube levou o técnico de um presidente. O da Série A vai para um clube da máquina do nível dele, que dispensa quem tinha. O inventado sai do mercado até o fim do ano.
// A sorte é a do presidente (t), como em tudo o que se decide na mesa.
export function levar(m, t) {
  const id = t.tecnico.id, v = tecnico(id)?.daA ? daSerieA(m) : []; if (!v.length) { m.longe = { ...m.longe, [id]: m.temporada }; return null; }
  const para = pesado(t, v, (i) => combina(m, i, id)), c = m.clubes[para]; c.foram = [...(c.foram ?? []), c.prof]; assume(m, para, id); return para;
}
// O clube da Série A que perdeu o presidente fica com o técnico que tinha, se ele for do mercado da Série A.
export function ficarCom(m, id, atual) { const c = m.clubes[id]; if (c.div !== 'A') return; assume(m, id, tecnico(atual)?.daA ? atual : escolher(m, id)); }
export function comando(m, id) { const t = m.times[id], x = t ? t.tecnico : tecnico(m.clubes[id]?.prof); return x && x.id !== 'interino' ? x : null; }

// O quanto o técnico soma ao clube da máquina, em pontos de força. Na média da Série A dá zero: o nome certo ajuda, o errado atrapalha.
const MEDIA = { tatica: 7.2, motivacao: 6.8, olho: 7.1 };
export const efeito = (x) => (x.tatica - MEDIA.tatica) * 0.55 + (x.motivacao - MEDIA.motivacao) * 0.2 + (x.olho - MEDIA.olho) * 0.1;
