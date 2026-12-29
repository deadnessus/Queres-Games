// O jogador. Clube da máquina guarda cada um numa lista curta (são quase 3 mil); clube de presidente guarda a ficha inteira.
// Lista curta: [id, nome, posição, força, idade, fim do contrato, potencial, e o que aconteceu no ano: cansaço, jogos, amarelos, gols, passes, suspenso, lesão (semanas), tipo da lesão, frágil]
// Os zeros do fim não são guardados. Assim o que aconteceu com o jogador vai junto com ele para qualquer clube.
// Idade com .5 é estimada (a fonte não tinha a data de nascimento): a tela mostra com "~".
import { entre, chance, inteiro, escolher, fixo, limitar, normal } from './aleatorio.js';
import { SETOR } from './tecnico.js';
import { ANO0, DESPEDIDA } from './regras.js';
import { GERACOES, SOBRENOMES, CONHECIDOS, APELIDOS } from '../dados/nomes.js';
import { ELENCOS, DE_VERDADE } from '../dados/elencos.js';

const simples = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ---------- o arquivo de jogadores reais ----------
// Só a Série A tem jogador de verdade. ELENCOS[ano][clube]: em 2012, quem achamos no elenco de cada clube; de 2013 em diante, só quem chegou à Série A naquele ano.
// O id do jogador real é o lugar dele no arquivo, contado a partir de 10 mil. Quem tem nome inventado começa em 100 mil. Abaixo de 10 mil estão os reais de carreiras
// salvas até a versão 5, quando a lista era outra e tinha as quatro divisões: eles continuam no mundo em que estão.
export const PRIMEIRO_REAL = 10000, PRIMEIRO_GAROTO = 100000;
const PESSOAS = [], LUGAR = {}, FAIXA = []; // LUGAR['2012|remo'] = [primeiro id, quantos]; FAIXA = [[ano, primeiro id, depois do último]]
for (const [ano, clubes] of Object.entries(ELENCOS)) {
  const de = PESSOAS.length;
  for (const [clube, gente] of Object.entries(clubes)) { LUGAR[`${ano}|${clube}`] = [PESSOAS.length, gente.length]; for (const l of gente) PESSOAS.push({ ano: +ano, clube, l }); }
  FAIXA.push([+ano, de, PESSOAS.length]);
}
export const QUANTOS_REAIS = PESSOAS.length;
export const ehReal = (j) => j.id < PRIMEIRO_GAROTO;
export function origemDe(j) { const p = PESSOAS[j.id - PRIMEIRO_REAL]; return p && p.l[0] === j.nome ? { clube: p.clube, ano: p.ano } : null; } // onde ele estava de verdade quando apareceu
export function doId(id) { // a ficha como veio do arquivo, no ano em que ele aparece
  const { ano, clube, l: [nome, pos, nasc, forca, pot] } = PESSOAS[id - PRIMEIRO_REAL], r = fixo('fim|' + clube + nome);
  return [id, nome, pos, forca, ano - nasc, ano + (r < 0.34 ? 0 : r < 0.72 ? 1 : 2), Math.max(pot, forca)];
}
export function doArquivo(clube, ano = ANO0) { const [de, n] = LUGAR[`${ano}|${clube}`] ?? [0, 0]; return Array.from({ length: n }, (_, i) => doId(PRIMEIRO_REAL + de + i)); }
export const clubesDoAno = (ano) => Object.keys(ELENCOS[ano] ?? {});
export function idsEntre(de, ate) { const v = []; for (const [ano, a, b] of FAIXA) if (ano >= de && ano <= ate) for (let i = a; i < b; i++) v.push(PRIMEIRO_REAL + i); return v; }
export const anoDe = (id) => PESSOAS[id - PRIMEIRO_REAL].ano;
// Quem da lista real já entrou neste mundo: um bit por jogador, 30 em cada número. Ninguém aparece duas vezes.
export const jaUsado = (m, id) => { const i = id - PRIMEIRO_REAL; return ((m.usados[Math.floor(i / 30)] ?? 0) >> (i % 30)) & 1; };
export function usar(m, id) { const i = id - PRIMEIRO_REAL, k = Math.floor(i / 30); while (m.usados.length <= k) m.usados.push(0); m.usados[k] |= 1 << (i % 30); }
// Carreira salva com a lista antiga (migrar.js): marca quem já passou da hora de aparecer e quem já está no mundo com o número velho.
export function marcarDeNovo(m, gente) { // gente: [nome, setor, ano de nascimento]
  m.usados = []; const partes = (n) => simples(n).split(' '), cabe = (a, b) => a.every((x) => b.includes(x)), porAno = {};
  for (const [nome, setor, nasc] of gente) (porAno[Math.floor(nasc)] ??= []).push([partes(nome), setor]);
  PESSOAS.forEach(({ ano, l }, i) => { const p = partes(l[0]), n = Math.floor(l[2]); if (ano <= m.temporada || [n - 1, n, n + 1].some((a) => porAno[a]?.some(([q, s]) => s === SETOR[l[1]] && (cabe(p, q) || cabe(q, p))))) usar(m, PRIMEIRO_REAL + i); });
}

export function ficha([id, nome, pos, forca, idade, fim, pot, cansaco = 0, jogos = 0, amarelos = 0, gols = 0, ass = 0, suspenso = 0, lesao = 0, tipo = 0, fragil = 0]) {
  return { id, nome, pos, forca, idade, fim, pot, energia: 100 - cansaco, jogos, amarelos, gols, ass, suspenso, lesao, tipo, fragil };
}
export function curta(j) {
  const v = [j.id, j.nome, j.pos, j.forca, j.idade, j.fim, j.pot, Math.round(100 - (j.energia ?? 100)), j.jogos ?? 0, j.amarelos ?? 0, j.gols ?? 0, j.ass ?? 0, j.suspenso ?? 0, j.lesao ?? 0, j.tipo ?? 0, j.fragil ?? 0];
  while (v.length > 7 && !v[v.length - 1]) v.pop(); return v;
}
export const SUSPENSO = 12, LESAO = 13; // lugar de cada coisa na lista curta
export const redondo = (v) => { if (v < 1000) return Math.round(v / 100) * 100; const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
// Craque é raro: acima de ESTRELA, salário e preço sobem mais depressa. É o que impede um clube rico de juntar todos.
const ESTRELA = 75, raro = (forca, peso) => 1 + Math.max(0, forca - ESTRELA) * peso;
export const salarioDe = (forca) => Math.max(500, Math.round(2550 * Math.exp(0.09 * (forca - 51)) * raro(forca, 0.05) / 50) * 50);
// salário de quem já estava no clube: um pouco acima ou abaixo da tabela, sempre igual para o mesmo jogador
export const pedidaSalarialPadrao = (j) => Math.round(salarioDe(j.forca) * (0.9 + fixo('sal0|' + j.id) * 0.2) / 50) * 50;
// fase: de -2 a 2 pontos de força, muda sozinha. antes: gols que ele já tinha no ano ao chegar.
export const doPresidente = (j, extra = {}) => ({ energia: 100, lesao: 0, tipo: 0, fragil: 0, suspenso: 0, amarelos: 0, jogos: 0, gols: 0, ass: 0, fase: 0, ...j, antes: j.gols ?? 0, salario: salarioDe(j.forca), ...extra });

// Valor de mercado: força pesa muito; idade, potencial e contrato corrigem. Último ano de contrato e lesão longa valem menos.
export function valorDe(j, ano) {
  const i = Math.floor(j.idade), falta = Math.max(0, j.pot - j.forca);
  let v = 60000 * Math.exp(0.12 * (j.forca - 45)) * raro(j.forca, 0.1);
  v *= i <= 20 ? 1.45 : i <= 23 ? 1.28 : i <= 27 ? 1.1 : i <= 30 ? 0.9 : i <= 32 ? 0.65 : i <= 34 ? 0.42 : 0.22;
  if (i <= 24) v *= 1 + Math.min(14, falta) * 0.035;
  if (j.lesao > 3) v *= Math.max(0.55, 1 - j.lesao * 0.03);
  return redondo(v * (j.fim <= ano ? 0.6 : j.fim === ano + 1 ? 1 : 1.15));
}

// Uma temporada a mais: jovem cresce até perto do potencial, veterano perde força. Goleiro envelhece três anos depois.
// De vez em quando sai do previsto: o garoto que estoura e o veterano que cai de uma vez.
export function evoluir(e, j, { jogos = 14, base = 5, ajuste = 0 } = {}) {
  const i = Math.floor(j.idade) - (j.pos === 'GOL' ? 3 : 0), falta = Math.max(0, j.pot - j.forca); // quanto mais longe do potencial, mais rápido ele cresce
  let d;
  if (i <= 24) {
    d = i <= 19 ? entre(e, 1.2, 3.4) : i <= 22 ? entre(e, 0.6, 2.6) : entre(e, 0.2, 1.5);
    d *= (jogos >= 12 ? 1.2 : jogos >= 5 ? 0.95 : 0.6) * (0.85 + base * 0.03);
    if (chance(e, 0.05)) { const salto = inteiro(e, 2, 4); d += salto; j.pot = Math.min(92, j.pot + salto); }
    if (j.forca >= j.pot) d *= 0.15; else d += Math.min(2.4, falta * 0.1);
  } else d = i <= 28 ? entre(e, -0.5, 0.8) + Math.min(2, falta * 0.14) : i <= 30 ? entre(e, -1, 0.3) : i <= 32 ? entre(e, -1.7, -0.3) : i <= 34 ? entre(e, -2.6, -1) : entre(e, -3.6, -1.6);
  if (i >= 31 && chance(e, 0.06)) d -= entre(e, 1.5, 3.5);
  j.forca = Math.round(limitar(j.forca + d + ajuste, 30, 92)); j.idade++;
  if (j.pot < j.forca) j.pot = j.forca;
  return j;
}
// O que esperar de um ano a mais, em média e sem as surpresas de cima. É a conta que o olheiro faz para dizer quanto alguém vai valer.
export function mudancaEsperada(j) {
  const i = Math.floor(j.idade) - (j.pos === 'GOL' ? 3 : 0), falta = Math.max(0, j.pot - j.forca);
  if (i <= 24) return falta ? (i <= 19 ? 2.3 : i <= 22 ? 1.6 : 0.85) + Math.min(2.4, falta * 0.1) : 0.4;
  return i <= 28 ? 0.15 + Math.min(2, falta * 0.14) : i <= 30 ? -0.35 : i <= 32 ? -1.15 : i <= 34 ? -1.95 : -2.75;
}
// Com o contrato que ele tem hoje, que fica um ano mais curto, e contando que ele pode parar de jogar.
export function valorNoAnoQueVem(j, ano) { const forca = Math.max(30, Math.round(j.forca + mudancaEsperada(j))); return redondo(valorDe({ ...j, idade: j.idade + 1, forca, pot: Math.max(j.pot, forca), lesao: 0 }, ano + 1) * (1 - chanceDeParar(j))); }
// Parar de jogar: a chance cresce com a idade, e goleiro dura quatro anos mais. Quem vai parar já está decidido no começo do ano (sempre igual
// para o mesmo mundo), mas ninguém sabe antes da semana DESPEDIDA. Lesão grave em veterano pode encerrar a carreira mesmo sem aviso.
const PARA = [0.05, 0.12, 0.25, 0.42, 0.6, 0.78, 0.92];
export const chanceDeParar = (j) => { const i = Math.floor(j.idade) - (j.pos === 'GOL' ? 4 : 0) - 33; return i < 0 ? 0 : PARA[Math.min(i, PARA.length - 1)]; };
export const vaiParar = (m, j) => fixo(`${m.semente}|parar|${j.id}|${m.temporada}`) < chanceDeParar(j);
export const avisouQuePara = (m, j) => m.semana >= DESPEDIDA && vaiParar(m, j);
export const lesaoEncerra = (m, j) => j.lesao >= 8 && Math.floor(j.idade) - (j.pos === 'GOL' ? 4 : 0) >= 33 && chance(m, 0.45);

// ---------- nomes inventados ----------
// Todo mundo das Séries B, C e D e quem sobe da base. O nome sai do número do jogador, sem sorteio: em cada mundo é outro, e ninguém se repete.
const LISTAS = [];
function nomesDa(g) { // todas as combinações da geração, menos os nomes de gente de verdade
  if (!LISTAS[g]) { const reais = new Set(PESSOAS.map((p) => simples(p.l[0]))); for (const lista of [CONHECIDOS, DE_VERDADE]) for (const [n, v] of Object.entries(lista)) for (const s of v.split(' ')) reais.add(simples(`${n} ${s}`)); LISTAS[g] = SOBRENOMES.flatMap((s) => GERACOES[g].nomes.map((n) => `${n} ${s}`)).filter((n) => !reais.has(simples(n))); }
  return LISTAS[g];
}
const volta = (m, v, k, passo) => v[(k * passo + Math.floor(fixo('nomes|' + m.semente) * v.length)) % v.length]; // o passo é primo e não divide o tamanho da lista: não repete antes de dar a volta
function batizar(m, id, nasc) {
  const k = id - PRIMEIRO_GAROTO, apelido = Math.floor(k / 40); if (k % 40 === 23 && apelido < APELIDOS.length) return volta(m, APELIDOS, apelido, 37); // um em cada quarenta atende só pelo apelido, até a lista acabar
  return volta(m, nomesDa(GERACOES.findIndex((g) => nasc <= g.ate)), k, 7919);
}
const POSICOES = { GOL: ['GOL'], DEF: ['ZAG', 'ZAG', 'LD', 'LE'], MEI: ['VOL', 'MC', 'MEI'], ATA: ['PD', 'PE', 'CA', 'CA'] };
export function inventado(m, setor, forca, idade, sobra = 0, anos = 2) {
  const id = m.seq++, f = Math.round(limitar(forca, 32, 84));
  return { id, nome: batizar(m, id, m.temporada - idade), pos: escolher(m, POSICOES[setor]), forca: f, idade, fim: m.temporada + anos, pot: Math.min(92, Math.round(f + Math.max(0, sobra))) };
}
// Quanto um jovem ainda pode crescer. Na maioria é pouco; de vez em quando aparece uma joia, com futuro de divisão de cima. Quanto mais baixa a divisão, mais gente boa escondida:
// a medida veio dos elencos de verdade de 2012, de quem estava na C e na D e anos depois chegou à Série A.
const JOIA = { A: [0.12, 8, 18], B: [0.16, 10, 22], C: [0.3, 11, 28], D: [0.33, 12, 33] };
export const futuro = (m, div, de, ate, vezes = 1) => { const [p, a, b] = JOIA[div] ?? JOIA.D; return chance(m, p * vezes) ? entre(m, a, b) : entre(m, de, ate); };
export const garoto = (m, setor, forca, sobra) => inventado(m, setor, Math.min(forca, 80), inteiro(m, 17, 19), sobra); // da base
export const profissional = (m, setor, forca, div) => { const idade = Math.round(limitar(normal(m, 26.8, 4.8), 19, setor === 'GOL' ? 39 : 37)), anos = 25 - idade; return inventado(m, setor, forca, idade, idade <= 22 ? futuro(m, div, anos * 0.2, anos * 1.4) : anos * entre(m, 0.2, 1.4), inteiro(m, 0, 2)); };
export const sosia = (m, l) => { const id = m.seq++, v = [...l]; v[0] = id; v[1] = batizar(m, id, m.temporada - Math.floor(l[4])); v[4] = Math.floor(l[4]); v[6] = Math.min(l[6], l[3] + 8); return v; }; // nome inventado no lugar de um de verdade: mesma posição, idade e força
export const contar = (elenco) => { const n = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 }; for (const j of elenco) n[SETOR[Array.isArray(j) ? j[2] : j.pos]]++; return n; };
export const MINIMO = { GOL: 3, DEF: 8, MEI: 8, ATA: 6 };
