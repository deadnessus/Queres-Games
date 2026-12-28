import { montarBancos } from './treinadores.js';
import { marcarDeNovo, PRIMEIRO_REAL } from './jogadores.js';
import { SETOR } from './tecnico.js';
import { MARCA, ARQUIBANCADA_COMUM } from './regras.js';
import { semEstrutura } from './estrutura.js';
import { novaBase } from './base.js';
import { novoRelatorio } from './olheiro.js';
import { avisar } from './mercado.js';
// Mundo salvo numa versão anterior continua de onde parou: aqui ele ganha o que ainda não existia. Usado pelo aparelho (save.js) e pelo servidor (servidor/liga.js).
// Cada passo leva de uma versão para a seguinte. As versões 1 a 3 (testes que começavam em 2027) não têm passo: o jogo passou a
// começar em 2012, com outros clubes e outros jogadores.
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
};
export function migrar(m) { while (m && Object.hasOwn(PASSOS, m.versao)) PASSOS[m.versao](m); return m; }
