// A base: garotos de 16 a 18 anos que treinam à parte, sem salário e sem jogar no time de cima. Crescem a cada ano e, quando estão prontos, sobem sozinhos para o elenco.
// O presidente escolhe quanto investir por semana (VERBAS.base) e pode subir alguém antes da hora. Todos têm nome inventado.
// t.base: { verba, soma e semanas (para a média da verba no ano: trocar de verba só na última semana não adianta), vem (quantos chegam na próxima virada, fora de época), garotos: [listas curtas] }
import { VERBAS } from '../dados/estrutura.js';
import { NIVEL, ELENCO_MAX, MEIO_DO_ANO } from './regras.js';
import { entre, chance, escolher, limitar, normal } from './aleatorio.js';
import { ficha, curta, doPresidente, inventado, pedidaSalarialPadrao } from './jogadores.js';
import { mediaDosTitulares } from './clubes.js';
import { tem } from './estrutura.js';
import { lancar, verba } from './financas.js';
import { usarAgenda, temAgenda } from './mesa.js';
import { avisar, faro } from './mercado.js';
import { comHistoria } from './historico.js';

const DE_GRACA = { D: 0, C: 0.5, B: 1, A: 1.5 }; // clube de divisão maior atrai garoto melhor, mesmo sem investir
export const SOBE_COM = 18, SAI_COM = 19; // com 18 anos sobe quem está pronto; com 19, sobe ou vai embora
const entreNiveis = (v, campo) => { const a = Math.floor(v), b = Math.min(a + 1, VERBAS.base.length - 1); return campo(VERBAS.base[a]) + (campo(VERBAS.base[b]) - campo(VERBAS.base[a])) * (v - a); };
const mediaDaVerba = (t) => (t.base.semanas ? t.base.soma / t.base.semanas : t.base.verba);

function garotoNovo(m, t, idade = 16) {
  const v = Math.max(mediaDaVerba(t), DE_GRACA[t.div]), campos = tem(t, 'campos'); let futuro = entre(m, entreNiveis(v, (x) => x.futuro[0]), entreNiveis(v, (x) => x.futuro[1])) + campos.futuro + faro(t, 'garimpo');
  if (chance(m, 0.1 + v * 0.03)) futuro += entre(m, 6, 14); // de vez em quando aparece uma joia
  const setor = escolher(m, ['GOL', 'DEF', 'DEF', 'DEF', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA']), antes = idade - 16; // quem já estava lá cresceu um pouco
  return curta(inventado(m, setor, entreNiveis(v, (x) => x.forca) + normal(m, 0, 1.5) + antes * 3, idade, futuro - antes * 3, 3));
}
export function novaBase(m, t) { const b = { verba: 0, soma: 0, semanas: 0, vem: 0, garotos: [] }; t.base = b; b.garotos = [garotoNovo(m, t, 17), garotoNovo(m, t, 16)]; return b; }

const lista = (v) => (v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' e ' + v.at(-1));
function chegam(m, t, n) {
  if (n < 1) return []; const v = Array.from({ length: n }, () => garotoNovo(m, t)); t.base.garotos.push(...v);
  avisar(m, t.id, true, n === 1 ? `Um garoto novo na base: ${v[0][1]}.` : `${n} garotos novos na base: ${lista(v.map((l) => l[1]))}.`); return v;
}
const porAno = (t) => Math.round(entreNiveis(mediaDaVerba(t), (x) => x.garotos)); // metade chega no meio do ano, metade na virada
export function semanaDaBase(m, t) {
  const b = t.base; lancar(t, 'Garotos da base', -verba(t, 'base'), 'sai'); b.soma += b.verba; b.semanas++;
  const n = b.vem + (m.semana === MEIO_DO_ANO ? Math.floor(porAno(t) / 2) : 0); b.vem = 0; chegam(m, t, n);
}

// ---------- subir para o elenco ----------
export const salarioDeGaroto = (l) => Math.max(500, Math.round((pedidaSalarialPadrao(ficha(l)) * 0.7) / 50) * 50);
const contratoDeGaroto = (l, m) => comHistoria(m, doPresidente({ ...ficha(l), fim: m.temporada + 2 }, { salario: salarioDeGaroto(l) }), 'base');
export function porQueNaoSobe(m, t, id) {
  const l = t.base.garotos.find((x) => x[0] === id); if (!l) return 'Este garoto não está mais na base.';
  if (l[4] < 17) return 'Tem 16 anos: só sobe a partir dos 17.';
  if (t.assuntos.some((a) => a.alvo === id && a.escolha === null)) return 'Há um assunto sobre ele na Mesa. Resolva antes.';
  if (t.elenco.length >= ELENCO_MAX) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  return temAgenda(t, 'base') ? null : 'Agenda cheia nesta semana.';
}
export function subir(m, t, id) {
  const nao = porQueNaoSobe(m, t, id); if (nao) return nao;
  const l = t.base.garotos.find((x) => x[0] === id); usarAgenda(t, 'base'); t.base.garotos = t.base.garotos.filter((x) => x !== l); t.elenco.push(contratoDeGaroto(l, m)); return null;
}

// Mais um ano (temporada.js): eles crescem, os prontos sobem e chega a turma nova. m.temporada já é a do ano que começa.
export function anoDaBase(m, t) {
  const b = t.base, v = mediaDaVerba(t), campos = tem(t, 'campos'), sobem = [], saem = [], fica = [], corte = mediaDosTitulares(t.elenco) - 9;
  for (const l of b.garotos) {
    const j = ficha(l); j.idade++; if (chance(m, 0.18)) j.pot = Math.max(j.forca + 1, Math.round(j.pot - entre(m, 3, 8))); // nem todo garoto vinga
    let cresce = entre(m, 2, 4) + v * 0.4 + campos.cresce + (t.tecnico.base - 5) * 0.15; if (chance(m, 0.06)) { cresce += 3; j.pot += 3; }
    j.forca = Math.round(limitar(j.forca + cresce, 30, Math.min(j.pot, 88))); const nova = curta(j);
    if (j.idade < SOBE_COM || (j.idade < SAI_COM && j.forca < corte)) fica.push(nova); else if (j.forca >= NIVEL[t.div] - 14) sobem.push(nova); else saem.push(j.nome);
  }
  sobem.sort((x, y) => y[3] - x[3]); const vagas = Math.max(0, 31 - t.elenco.length); saem.push(...sobem.slice(vagas).map((l) => l[1]));
  const subiu = sobem.slice(0, vagas).map((l) => { t.elenco.push(contratoDeGaroto(l, m)); return l[1]; });
  b.garotos = fica; const n = porAno(t), novos = chegam(m, t, n - Math.floor(n / 2)); b.soma = 0; b.semanas = 0;
  return { subiu, saem, novos: novos.length };
}
