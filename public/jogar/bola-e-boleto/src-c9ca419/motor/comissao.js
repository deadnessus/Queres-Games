// A comissão técnica de um presidente: quem contratar, quanto custa e o que cada um faz sozinho, toda semana. O trabalho do olheiro está em olheiro.js.
import { PAPEIS, COMISSAO, membro, papel } from '../dados/comissao.js';
import { DIVS } from './regras.js';
import { com, nome } from './clubes.js';
import { tem } from './estrutura.js';
import { lancar } from './financas.js';
import { usarAgenda, temAgenda } from './mesa.js';
import { livreEmCaixa, noticia } from './mercado.js';
import { relatar } from './olheiro.js';

const ZERO = { cura: 0, sequela: 0, evita: 0, recaida: 0, volta: 0, energia: 0, folego: 0, gol: 0, penal: 0, jovem: 0, luva: 0, forca: 0 };
export const semComissao = () => Object.fromEntries(PAPEIS.map((p) => [p.id, null]));
export function efeitos(t) { // o que a comissão e o centro de treinamento fazem pelos jogadores. Os números do olheiro são de outra conta e ficam de fora
  const s = { ...ZERO }; for (const p of PAPEIS) { const x = t.comissao?.[p.id], d = x && membro(x.id); if (d) for (const k of Object.keys(d.ef)) if (k in s) s[k] += d.ef[k]; }
  const { energia, evita } = tem(t, 'academia'); s.energia += energia; s.evita += evita; s.jovem += tem(t, 'campos').jovem; return s;
}
export const ondeTrabalha = (m, id) => (membro(id)?.sempre ? null : Object.values(m.times).find((t) => Object.values(t.comissao).some((x) => x?.id === id))?.id ?? null);
export const multaDoMembro = (x) => (x ? x.salario * 4 : 0);

// Preencher uma vaga vazia não usa a agenda. Trocar ou dispensar usa um espaço, e várias mudanças na mesma semana contam como uma.
export function porQueNaoContrata(m, t, id) {
  const x = membro(id); if (!x) return 'Profissional não encontrado.';
  const atual = t.comissao[x.papel], c = ondeTrabalha(m, id);
  if (atual?.id === id) return 'Já trabalha para você.';
  if (c) return `Trabalha ${com('no', c)}.`;
  if (DIVS.indexOf(t.div) > DIVS.indexOf(x.ate)) return `Só aceita trabalhar na Série ${x.ate} ou acima.`;
  if (multaDoMembro(atual) + x.salario > livreEmCaixa(m, t)) return 'O caixa livre não cobre a contratação.';
  if (atual && !temAgenda(t, 'comissao')) return 'Agenda cheia nesta semana.';
  return null;
}
export function contratar(m, t, id) {
  const nao = porQueNaoContrata(m, t, id); if (nao) return nao;
  const x = membro(id), atual = t.comissao[x.papel];
  if (atual) { usarAgenda(t, 'comissao'); lancar(t, `Rescisão: ${membro(atual.id).nome}`, -multaDoMembro(atual), 'decisao'); }
  t.comissao[x.papel] = { id, salario: x.salario }; if (x.papel === 'olheiro') relatar(m, t); // o primeiro relatório sai na hora
  if (m.modo !== 'solo' && !x.sempre) { const p = papel(x.papel); noticia(m, `${nome(t.id)} contrata ${x.f ? 'a' : 'o'} ${(x.f ? p.ela : p.nome).toLowerCase()} ${x.nome}.`, [t.id]); }
  return null;
}
export function dispensar(m, t, qual) {
  const x = Object.hasOwn(t.comissao, qual) ? t.comissao[qual] : null; if (!x) return 'Esta vaga já está vazia.';
  if (multaDoMembro(x) > livreEmCaixa(m, t)) return 'O caixa livre não cobre a rescisão.';
  if (!usarAgenda(t, 'comissao')) return 'Agenda cheia nesta semana.';
  lancar(t, `Rescisão: ${membro(x.id).nome}`, -multaDoMembro(x), 'decisao'); t.comissao[qual] = null; return null;
}
// Para a tela: só o que muda. Nome, frase e números ela lê de dados/comissao.js.
export const listaDaComissao = (m, t) => COMISSAO.map((x) => ({ id: x.id, nao: porQueNaoContrata(m, t, x.id) }));

// O preparador escolhe a carga da semana sozinho: alivia quando o time está cansado ou joga duas vezes, aperta quando sobra perna. A academia ajuda igual em qualquer semana.
export function planoDaSemana(t, media, jogos) {
  const p = membro(t.comissao.preparador?.id)?.ef.energia ?? 0, casa = tem(t, 'academia').energia;
  if (p <= 0) return { carga: null, energia: casa, forca: 0 };
  if (media < 74 || jogos > 1) return { carga: 'leve', dois: jogos > 1, energia: casa + p * 1.35, forca: 0 };
  return media > 90 ? { carga: 'forte', energia: casa + p * 0.5, forca: Math.round(p * 1.5) / 10 } : { carga: 'normal', energia: casa + p, forca: 0 };
}
