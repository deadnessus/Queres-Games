// A história do jogador no clube de um presidente: quando e como chegou, quanto custou, quanto ganhava e o que fez em cada temporada. Fica em j.h e só o dono vê.
// j.h: { s: semana em que chegou (agora), via, de: clube de onde veio, pago: preço, luvas ou taxa, sal: salário ao chegar, ja: [jogos, gols, passes] que ele já tinha no ano ao chegar,
//        anos: [[ano, onde, jogos, gols, passes, força, salário]] (onde: a divisão do clube ou, se estava emprestado, o clube em que jogou), ev: [[semana, salário novo, luvas]] }
// via: 'antes' (já estava no clube quando o presidente assumiu), 'compra', 'luvas' (estava sem clube), 'aluguel', 'base' ou 'registro' (carreira salva antes de isto existir: falta informação).
// falta: só em carreira antiga, a semana em que a contagem deste ano começou. Nulo quer dizer que não se sabe. Quando ele sai emprestado, a história fica guardada com o dono, em t.memoria, e volta com ele.
import { agora } from './regras.js';

const numeros = (j) => [j.jogos ?? 0, j.gols ?? 0, j.ass ?? 0];
const aqui = (j) => numeros(j).map((x, i) => Math.max(0, x - (j.h.ja[i] ?? 0)));
export const chegada = (m, j, via, { de = null, pago = null, sal = j.salario ?? null } = {}) => ({ s: agora(m), via, de, pago, sal, ja: numeros(j), anos: [], ev: [] });
export function comHistoria(m, j, via, mais) { j.h = chegada(m, j, via, mais); return j; }
export function novoSalario(m, j, luvas = 0) { j.h?.ev.push([agora(m), j.salario, luvas]); }

// Uma linha por ano e lugar: o que ele jogou antes e depois de um empréstimo, no mesmo ano, soma na mesma linha.
function somar(anos, ano, onde, [jogos, gols, ass], forca, salario) {
  const l = anos.find((x) => x[0] === ano && x[1] === onde); if (l) { l[2] += jogos; l[3] += gols; l[4] += ass; l[5] = forca; l[6] = salario; return anos; }
  if (jogos || !anos.some((x) => x[0] === ano)) anos.push([ano, onde, jogos, gols, ass, forca, salario]); return anos;
}
export function fecharAno(m, t, j) { if (!j.h) return; if (!j.emp) somar(j.h.anos, m.temporada, t.div, aqui(j), j.forca, j.salario); j.h.ja = [0, 0, 0]; } // antes de zerar os números do ano
export function saiuEmprestado(m, t, j) { if (!j.h) return; if (aqui(j)[0]) somar(j.h.anos, m.temporada, t.div, aqui(j), j.forca, j.salario); j.h.ja = numeros(j); (t.memoria ??= {})[j.id] = j.h; }
export function voltouDoEmprestimo(m, t, j, onde) {
  const h = t.memoria?.[j.id]; if (!h) return comHistoria(m, j, 'antes', { sal: null }); // quem emprestou foi o presidente anterior
  delete t.memoria[j.id]; j.h = h; if (aqui(j)[0]) somar(h.anos, m.temporada, onde, aqui(j), j.forca, j.salario); h.ja = numeros(j); return j;
}

// O que a ficha mostra. Os anos fechados mais o que está correndo, e a soma do que ele fez por este clube.
export function resumo(j, ano, div) {
  const h = j.h; if (!h) return null;
  const anos = somar(h.anos.map((x) => [...x]), ano, div, aqui(j), j.forca, j.salario).map(([a, onde, jogos, gols, ass, forca, salario]) => ({ ano: a, onde, fora: onde.length > 1, jogos, gols, ass, forca, salario }));
  const soma = (k) => anos.reduce((s, x) => s + (x.fora ? 0 : x[k]), 0);
  return { ...h, anos: anos.reverse(), jogos: soma('jogos'), gols: soma('gols'), ass: soma('ass'), agora: aqui(j) };
}
