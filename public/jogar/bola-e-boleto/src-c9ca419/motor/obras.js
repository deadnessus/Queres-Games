// As obras do estádio e do centro de treinamento. O presidente assina; daí em diante a obra anda sozinha, uma semana por vez, enquanto houver dinheiro para a parcela.
import { obra, LUGAR } from '../dados/estrutura.js';
import { ENTRADA_DA_OBRA, FERIAS_DA_OBRA, agora } from './regras.js';
import { nivel, tem, nomeDaObra, minuscula } from './estrutura.js';
import { com } from './clubes.js';
import { lancar } from './financas.js';
import { usarAgenda, temAgenda } from './mesa.js';
import { livreEmCaixa, avisar, noticia, dinheiro } from './mercado.js';

const centena = (v) => Math.round(v / 100) * 100;
export function orcamento(id, para) {
  const { custo, semanas } = obra(id).niveis[para], entrada = centena(custo * ENTRADA_DA_OBRA); return { custo, semanas, entrada, parcela: centena((custo - entrada) / semanas) };
}
export function porQueNaoConstroi(m, t, id) {
  const o = obra(id); if (!o) return 'Obra desconhecida.';
  if (nivel(t, id) >= o.niveis.length - 1) return 'Já está no nível mais alto.';
  if (t.obras.some((x) => obra(x.id).onde === o.onde)) return `Uma obra por vez no ${LUGAR[o.onde]}.`;
  const { entrada } = orcamento(id, nivel(t, id) + 1); if (entrada > livreEmCaixa(m, t)) return `O caixa livre não cobre a entrada de ${dinheiro(entrada)}.`;
  if (!temAgenda(t, 'obra')) return 'Agenda cheia nesta semana.';
  return null;
}
export function construir(m, t, id) {
  const nao = porQueNaoConstroi(m, t, id); if (nao) return nao;
  const para = nivel(t, id) + 1, { semanas, entrada, parcela } = orcamento(id, para), o = { id, para, semanas, faltam: semanas, parcela, parada: false };
  usarAgenda(t, 'obra'); t.obras.push(o); lancar(t, nomeDaObra(o), -entrada, 'decisao');
  if (id === 'arquibancada') noticia(m, `Começa a obra no estádio ${com('do', t.id)}: ${minuscula(obra(id).niveis[para].nome)}.`, [t.id]);
  return null;
}
// Uma semana de obra. Sem dinheiro para a parcela, ninguém aparece para trabalhar: a obra fica parada e não vira dívida.
function andar(m, t, o) {
  if (t.caixa < o.parcela) { if (!o.parada) avisar(m, t.id, false, `${nomeDaObra(o)} parou por falta de pagamento. Volta quando houver ${dinheiro(o.parcela)} em caixa.`); o.parada = true; return; }
  o.parada = false; o.faltam--; lancar(t, nomeDaObra(o), -o.parcela, 'sai'); if (o.faltam > 0) return;
  t.estrutura[o.id] = o.para; const n = tem(t, o.id); avisar(m, t.id, true, `Obra pronta: ${minuscula(n.nome)}. ${n.frase}`);
  if (o.id === 'arquibancada') { noticia(m, `${com('O', t.id)} inaugura a obra do estádio, que agora recebe ${n.lugares.toLocaleString('pt-BR')} pessoas.`, [t.id]); if (!t.agendados.some((x) => x.id === 'inauguracao')) t.agendados.push({ id: 'inauguracao', s: agora(m) + 1 }); }
}
const limpar = (t) => { t.obras = t.obras.filter((o) => o.faltam > 0); };
export function semanaDasObras(m, t) { for (const o of t.obras) andar(m, t, o); limpar(t); }
export function obrasNasFerias(m, t) { // sem jogo, a obra rende: várias semanas de uma vez, com as parcelas delas
  for (const o of t.obras) { const antes = o.faltam; for (let k = 0; k < FERIAS_DA_OBRA && o.faltam > 0; k++) andar(m, t, o); if (o.faltam > 0 && o.faltam < antes) avisar(m, t.id, true, `${nomeDaObra(o)}: andou ${antes - o.faltam === 1 ? 'uma semana' : `${antes - o.faltam} semanas`} durante as férias. ${o.faltam === 1 ? 'Falta 1' : `Faltam ${o.faltam}`}.`); }
  limpar(t);
}
