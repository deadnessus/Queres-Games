// Todo dinheiro que entra ou sai passa por lancar(). O extrato da semana e o histórico saem daqui.
import { limitar } from './aleatorio.js';
import { ECON, TORCIDA_ESPERADA, RODADAS, IDA } from './regras.js';
import { VERBAS } from '../dados/estrutura.js';
import { assentos, lugares, consumo, cotaDeTV, custoDoEstadio, custoDoCT, espacoParaCrescer, nomeDaObra } from './estrutura.js';
import { vendaDeCamisas } from './marca.js';

export function lancar(t, nome, valor, tipo) {
  valor = Math.round(valor); if (!valor) return;
  t.caixa += valor;
  const igual = t.extrato.find((x) => x.nome === nome);
  if (igual) igual.valor += valor; else t.extrato.push({ nome, valor, tipo });
}
export const econ = (t) => ECON[t.div];

const FORMA = { V: 0.13, E: 0, D: -0.09 };
export const embalo = (t) => limitar([...(t.forma ?? '')].reduce((s, r) => s + FORMA[r], 1), 0.6, 1.5); // os últimos resultados enchem ou esvaziam o estádio e a loja
export function publicoEsperado(t, atracao = 1, publico = 1) {
  const ref = econ(t).ingresso;
  return t.torcida * IDA * Math.exp(-(t.preco - ref) / (ref * 1.3)) * embalo(t) * atracao * publico;
}
// Ganhar torcida fica mais difícil quanto maior ela já é para a divisão, e quando falta lugar no estádio. Perder é sempre igual.
export function mexerTorcida(t, fracao) { if (fracao > 0) fracao *= limitar(1.6 - t.torcida / (2 * TORCIDA_ESPERADA[t.div]), 0.08, 1.3) * espacoParaCrescer(t); t.torcida = Math.max(500, Math.round(t.torcida * (1 + fracao))); }
export const folha = (t) => t.elenco.reduce((s, j) => s + j.salario, 0);
export const custoDaComissao = (t) => Object.values(t.comissao ?? {}).reduce((s, x) => s + (x?.salario ?? 0), 0); // médico, fisioterapeuta, preparador e treinador de goleiros
export const parcelas = (t) => t.emprestimos.reduce((s, x) => s + x.parcela, 0);
export const verba = (t, qual) => (qual === 'base' ? VERBAS.base[t.base.verba] : VERBAS.comunicacao[t.comunicacao]).custo;

// Uma semana comum, com um jogo em casa a cada duas. É daqui que saem os indicadores.
export function rotina(t) {
  const c = econ(t), gente = Math.min(lugares(t), publicoEsperado(t)), camisas = vendaDeCamisas(t), extras = [['Arquibancada alugada', -assentos(t).aluguel], ['Centro de treinamento', -custoDoCT(t)], ['Garotos da base', -verba(t, 'base')], ['Comunicação', -verba(t, 'comunicacao')]];
  const linhas = [
    ['Cota de TV', cotaDeTV(t) / RODADAS], [t.patrocinio?.nome ?? 'Patrocínio', t.patrocinio?.semana ?? 0], ['Bilheteria e lanches (média)', gente * (t.preco + consumo(t)) * 0.5],
    ['Salários dos jogadores', -folha(t)], ['Salário do técnico', -t.tecnico.salario], ['Comissão técnica', -custoDaComissao(t)], ['Estádio e escritório', -custoDoEstadio(t) - c.escritorio], ['Viagens (média)', -c.viagem / 2],
    ...extras.filter((x) => x[1]),
  ];
  const temporarias = [...t.semanais.map((s) => [s.nome, s.valor, s.semanas]), ...t.emprestimos.map((x) => [x.nome, -x.parcela, x.restam]), ...t.obras.map((o) => [nomeDaObra(o), -o.parcela, o.faltam]), ...(camisas ? [['Venda de camisas', camisas.valor, camisas.semanas]] : [])];
  const base = linhas.reduce((s, x) => s + x[1], 0);
  return { linhas, temporarias, base, saldo: base + temporarias.reduce((s, x) => s + x[1], 0), publico: gente, bilheteria: linhas[2][1], entra: linhas.reduce((s, x) => s + Math.max(0, x[1]), 0), sai: linhas.reduce((s, x) => s + Math.min(0, x[1]), 0) };
}

// Números para quem quer analisar: quanto da receita vai para a folha, até quando o caixa dura e qual público paga as contas.
export function indicadores(t, semanas) {
  const r = rotina(t); let caixa = t.caixa, dura = null;
  for (let k = 0; k < semanas; k++) { caixa += r.base + r.temporarias.filter((x) => x[2] > k).reduce((s, x) => s + x[1], 0); if (caixa < 0 && dura === null) dura = k; }
  const receita = r.entra + r.temporarias.filter((x) => x[1] > 0).reduce((s, x) => s + x[1], 0);
  return {
    folha: (folha(t) + t.tecnico.salario + custoDaComissao(t)) / receita, dura, projecao: caixa,
    empate: Math.max(0, Math.ceil((r.bilheteria - r.saldo) / ((t.preco + consumo(t)) * 0.5))), // público por jogo em casa que zera a conta
    compromissos: -r.temporarias.filter((x) => x[1] < 0).reduce((s, x) => s + x[1] * x[2], 0),
  };
}
// A frase que explica o caixa para quem não quer ler número.
export function diagnostico(t, semanas) {
  const { projecao, dura } = indicadores(t, semanas), limite = -econ(t).falencia, mil = (v) => (Math.abs(v) >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + (Math.abs(v) < 1.95e6 ? ' milhão' : ' milhões') : Math.round(v / 1000).toLocaleString('pt-BR') + ' mil');
  if (t.caixa < 0) return { cor: 'vermelho', frase: `O clube está no vermelho e paga juros toda semana. Com mais de R$ ${mil(limite)} negativos, é falência.` };
  if (dura !== null) return { cor: dura <= 5 ? 'vermelho' : 'amarelo', frase: dura < 1 ? 'Neste ritmo o caixa acaba já nesta semana.' : `Neste ritmo o caixa acaba em ${dura} semana${dura > 1 ? 's' : ''}.` };
  return { cor: projecao > t.caixa * 0.6 ? 'verde' : 'amarelo', frase: `Neste ritmo o clube termina a temporada com cerca de R$ ${mil(projecao)}.` };
}
