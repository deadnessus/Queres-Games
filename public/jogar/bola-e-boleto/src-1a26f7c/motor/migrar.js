import { montarBancos } from './treinadores.js';
import { marcarDeNovo, PRIMEIRO_REAL, ficha } from './jogadores.js';
import { SETOR } from './tecnico.js';
import { MARCA, ARQUIBANCADA_COMUM, agora, agendaDa } from './regras.js';
import { semEstrutura } from './estrutura.js';
import { novaBase } from './base.js';
import { novoRelatorio } from './olheiro.js';
import { avisar, pedidaSalarial } from './mercado.js';
import { comHistoria } from './historico.js';
import { publicoDeAntes } from './plateia.js';
import { IDS, nome } from './clubes.js';
// Mundo salvo numa versão anterior continua de onde parou: aqui ele ganha o que ainda não existia. Usado pelo aparelho (save.js) e pelo servidor (servidor/liga.js).
// Cada passo leva de uma versão para a seguinte. As versões 1 a 3 (testes que começavam em 2027) não têm passo: o jogo passou a
// começar em 2012, com outros clubes e outros jogadores.
// Quem já estava no elenco quando a história passou a ser guardada. A semana da chegada ficou anotada em quem foi contratado; o preço, só se o recado do negócio ainda está guardado.
const RECADO = /^(.+) é seu(?:, vindo d[oa] (.+))?, por R\$ ([\d.,]+)( mil| mi)?\.$/;
function historiaDeAntes(m, t, j) {
  const comeco = agora({ ...m, semana: 1 }), h = comHistoria(m, j, j.emp ? 'aluguel' : 'registro', { de: j.emp ?? null, sal: null }).h; h.ja = [0, 0, 0]; // sem saber o contrário, o que ele fez no ano foi aqui
  if (j.desde === undefined || j.emp) { if (j.antes) h.ja = [0, j.antes, 0]; h.s = null; return; }
  h.s = j.desde; if (j.desde > comeco) { h.ja = [j.jogos, j.gols, j.ass]; h.falta = agora(m); } // chegou no meio deste ano: não dá para separar o que ele fez em cada clube, então a conta começa agora
  if (j.salario === pedidaSalarial(j)) h.sal = j.salario; // ainda é o salário da chegada
  const r = t.avisos.filter((a) => a.s === j.desde).map((a) => RECADO.exec(a.txt)).find((x) => x?.[1] === j.nome); if (!r) return;
  const de = r[2] ? IDS.find((i) => nome(i) === r[2]) ?? null : null; Object.assign(h, { via: r[2] ? 'compra' : 'luvas', de, pago: Math.round(+r[3].replaceAll('.', '').replace(',', '.') * ({ ' mil': 1e3, ' mi': 1e6 }[r[4]] ?? 1)) });
}
const guardarFora = (m, dono, j) => { dono.memoria[j.id] = { ...comHistoria(m, { ...j }, 'registro', { sal: null }).h, s: null, falta: agora(m) }; };
const PASSOS = {
  4(m) { montarBancos(m); m.versao = 5; }, // os clubes da Série A ganham técnicos de verdade
  5(m) { // a lista de jogadores de verdade passou a ter só a Série A: ninguém sai do lugar, e quem já está no mundo não aparece de novo
    const linhas = [...Object.values(m.clubes).flatMap((c) => c.el), ...m.livres, ...m.mercado.lotes.map((l) => l.livre).filter(Boolean)], fichas = Object.values(m.times).flatMap((t) => t.elenco);
    marcarDeNovo(m, [...linhas.map((l) => [l[0], l[1], l[2], l[4]]), ...fichas.map((j) => [j.id, j.nome, j.pos, j.idade])].filter((x) => x[0] < PRIMEIRO_REAL).map(([, nome, pos, idade]) => [nome, SETOR[pos], m.temporada - idade])); m.versao = 6;
  },
  6(m) { // obras, base, marca e camisa: cada clube começa com o estádio que a divisão dele tinha até aqui
    for (const t of Object.values(m.times)) { Object.assign(t, { estrutura: { ...semEstrutura(), arquibancada: ARQUIBANCADA_COMUM[t.div] }, obras: [], marca: MARCA[t.div], comunicacao: 0, campanhas: {}, camisa: null }); novaBase(m, t); }
    m.versao = 7;
  },
  7(m) { // a vaga de olheiro, aberta, e um recado para quem já estava jogando
    for (const t of Object.values(m.times)) { t.comissao.olheiro = null; t.olheiro = novoRelatorio(); avisar(m, t.id, true, 'Abriu uma vaga no clube: olheiro. Ele indica quem trazer, quem vender e por quanto. Veja no Mercado.'); }
    m.versao = 8;
  },
  8(m) { m.versao = 9; }, // casa e fora: mudou só o que cada presidente recebe
  9(m) { // a história de cada jogador no clube: começa agora, com o que ainda dá para saber de quem já estava no elenco
    for (const t of Object.values(m.times)) { t.memoria = {}; for (const j of t.elenco) historiaDeAntes(m, t, j); }
    for (const t of Object.values(m.times)) { // e quem está emprestado: a história fica com o dono
      for (const j of t.elenco) if (j.emp && m.times[j.emp]) guardarFora(m, m.times[j.emp], j);
      for (const c of t.cedidos) { const l = m.clubes[c.para]?.el.find((x) => x[0] === c.id); if (l) guardarFora(m, t, { ...ficha(l), salario: c.salario }); }
    }
    m.versao = 10;
  },
  // Só a regra mudou: o assunto sem resposta segue a alternativa incerta. A versão sobe para a página da liga pedir para recarregar.
  10(m) { m.versao = 11; },
  11(m) { for (const t of Object.values(m.times)) publicoDeAntes(m, t); m.versao = 12; }, // o público de cada jogo em casa
  12(m) { m.versao = 13; }, // pagar parte de um empréstimo: página e servidor precisam ser da mesma versão
  13(m) { m.versao = 14; }, // diminuir a parcela de um empréstimo
  14(m) { // a lista de quem está à venda ou para alugar: começa com o que já está de pé, sem saber desde quando
    for (const t of Object.values(m.times)) t.saidas = t.elenco.flatMap((j) => { const l = m.mercado.lotes.find((x) => x.de === t.id && x.jog === j.id), x = { jog: j.id, nome: j.nome, s: null }; return l ? [{ ...x, tipo: 'venda', min: l.min }] : j.vitrine ? [{ ...x, tipo: 'aluguel' }] : []; });
    m.versao = 15;
  },
  15(m) { for (const t of Object.values(m.times)) t.agenda.total = agendaDa(m.semana); m.versao = 16; }, // agenda maior na preparação: vale já para quem está nela
};
export function migrar(m) { while (m && Object.hasOwn(PASSOS, m.versao)) PASSOS[m.versao](m); return m; }
