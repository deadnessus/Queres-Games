// A carreira solo fica salva só neste aparelho, com uma cópia da semana anterior, caso a atual se perca. As ligas online ficam no servidor.
import { VERSAO } from './regras.js';
import { migrar } from './migrar.js';
const CHAVE = 'bb_solo', COPIA = CHAVE + '_anterior', SOBRAS = ['bb_save', 'bb_aparelho', 'bb_aparelho_anterior']; // sobras: primeira versão de teste e a liga que passava de mão em mão
const loja = () => { try { return globalThis.localStorage; } catch { return null; } }; // alguns navegadores proíbem até perguntar
const ler = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };
const inteiro = (m) => !!m && Array.isArray(m.presidentes) && m.presidentes.length > 0 && !!m.ligas && !!m.times && !!m.clubes && Array.isArray(m.livres) && !!m.mercado && Number.isInteger(m.semana) && Number.isInteger(m.temporada);
const valido = (m) => inteiro(m) && m.versao === VERSAO;
const quando = (m) => m.temporada * 100 + m.semana;
export function guardar(m, s = loja()) {
  if (m.modo !== 'solo') return false;
  try {
    const novo = JSON.stringify(m), velho = ler(s, CHAVE);
    if (valido(velho) && quando(velho) < quando(m)) { try { s.setItem(COPIA, s.getItem(CHAVE)); } catch { s.removeItem(COPIA); } } // sem espaço para a cópia, o jogo atual vale mais
    s.setItem(CHAVE, novo); return true;
  } catch { return false; }
}
export function abrir(s = loja()) {
  for (const k of [CHAVE, COPIA]) { let m = ler(s, k); try { if (inteiro(m)) m = migrar(m); } catch { m = null; } if (valido(m)) return m; }
  return null;
}
export const apagar = (s = loja()) => { try { for (const k of [CHAVE, COPIA, ...SOBRAS]) s.removeItem(k); } catch { /* sem armazenamento */ } };
// Existe carreira de antes de o jogo começar em 2012? Ela não tem como continuar: os clubes e os jogadores eram outros.
export const tinhaAntigo = (s = loja()) => !abrir(s) && [CHAVE, ...SOBRAS].some((k) => !!ler(s, k));
