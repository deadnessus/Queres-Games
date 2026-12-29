// O que o clube de um presidente tem de pé e o que isso muda nas contas: lugares, manutenção, consumo, cota de TV. Aqui só se lê; quem constrói é obras.js.
import { OBRAS, obra } from '../dados/estrutura.js';
import { ECON, IDA, ALUGUEL_DO_LUGAR, FECHADO_NA_OBRA } from './regras.js';
import { limitar } from './aleatorio.js';

// O nome da obra no meio de uma frase, sem estragar siglas: "Padrão de TV" vira "padrão de TV", e "CT de ponta" fica como está.
export const minuscula = (s) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
export const semEstrutura = () => Object.fromEntries(OBRAS.map((o) => [o.id, 0]));
export const nivel = (t, id) => t.estrutura[id];
export const tem = (t, id) => obra(id).niveis[nivel(t, id)];
export const emObra = (t, id) => t.obras.find((x) => x.id === id) ?? null;

// Um quarto da arquibancada fecha enquanto ela está em obra. Se a divisão exige mais lugares do que o clube tem, o resto é arquibancada alugada, paga toda semana.
export function assentos(t) {
  const todos = tem(t, 'arquibancada').lugares, proprios = emObra(t, 'arquibancada') ? Math.round(todos * (1 - FECHADO_NA_OBRA)) : todos, alugados = Math.max(0, ECON[t.div].minimo - proprios);
  return { proprios, alugados, total: proprios + alugados, aluguel: alugados * ALUGUEL_DO_LUGAR };
}
export const lugares = (t) => assentos(t).total;
// A bilheteria de quem não é presidente: só faz falta na Copa do Brasil, quando o visitante recebe uma parte.
export const lugaresDaMaquina = (div, arquibancada) => Math.max(ECON[div].minimo, obra('arquibancada').niveis[arquibancada].lugares);
const manter = (t, onde) => OBRAS.reduce((s, o) => s + (o.onde === onde ? tem(t, o.id).manter : 0), 0);
export const custoDoEstadio = (t) => manter(t, 'estadio');
export const custoDoCT = (t) => manter(t, 'ct');
export const consumo = (t) => ECON[t.div].consumo + tem(t, 'lanchonete').consumo;
export const cotaDeTV = (t) => ECON[t.div].cota * (1 + tem(t, 'luz').cota);
// Quem não consegue entrar no estádio não vira torcedor: com pouco lugar para a torcida que tem, ela cresce mais devagar. 1 é sem freio.
export const espacoParaCrescer = (t) => limitar(lugares(t) / (t.torcida * IDA), 0.35, 1);
export const nomeDaObra = (o) => `Obra: ${minuscula(obra(o.id).niveis[o.para].nome)}`;
