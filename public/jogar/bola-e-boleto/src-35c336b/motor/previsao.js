// A previsão do caixa: o que ainda vai entrar e sair até a virada desta semana e das próximas, com os jogos que estão marcados de verdade.
// É a mesma conta da virada (contasDaSemana e contasDoJogo, em mundo.js), sem sorteio: no lugar do acaso, o valor do meio, o pior e o melhor. Conta nova na virada pede uma linha aqui.
// O que ela não adivinha fica de fora e a tela avisa: leilões e vendas por fechar, assuntos sem resposta, imprevistos, prêmios do fim do ano e fases da Copa que dependem de passar.
import { SEMANAS, RODADAS, ECON, IDA, TORCIDA_ESPERADA, RENDA_DO_VISITANTE, COPA_PREMIO, FERIAS_DA_OBRA, faseDaCopa } from './regras.js';
import { folha, custoDaComissao, publicoEsperado, atracaoDoJogo, econ, verba } from './financas.js';
import { assentos, lugares, lugaresDaMaquina, consumo, cotaDeTV, custoDoEstadio, custoDoCT, nomeDaObra } from './estrutura.js';
import { divDe, equipe, arquibancadaDe } from './clubes.js';
import { escalar, setores } from './tecnico.js';
import { CLIMAS } from './partida.js';
import { jogosDaSemana } from './mesa.js';
import { jogoNaCopa } from './copa.js';
import { vendaPrevista } from './marca.js';
import { reservado } from './mercado.js';

const TEMPO = { meio: 0.97, pior: CLIMAS.chuva.publico, melhor: 1 }, ACASO = { meio: 1, pior: 0.93, melhor: 1.07 }, CASOS = ['meio', 'pior', 'melhor'];
const forcaDe = (m, id) => (m.times[id] ? setores(escalar(m.times[id].tecnico, m.times[id].elenco)) : equipe(m, id).setores).geral;
const jogosDe = (m, t, k) => jogosDaSemana({ ...m, semana: m.semana + k }, t.id).filter((j) => j.comp !== 'copa' || faseDaCopa(m.semana + k) === m.copa.fase); // fase seguinte da Copa depende de passar

// Um jogo, em três casos. chama: o que foi feito para levar gente ao próximo jogo em casa.
function contaDoJogo(m, t, j, { chama, clima }, poe) {
  const c = econ(t), vendido = j.comp === 'copa' && !!t.mods.mando && jogoNaCopa(m, t.id)?.casa === t.id, cada = (f) => Object.fromEntries(CASOS.map((x) => [x, f(x)]));
  const tempo = (x) => (clima ? CLIMAS[clima].publico : TEMPO[x]);
  if (j.casa) {
    const atrai = atracaoDoJogo(t, t.div, forcaDe(m, j.rival), j.comp), gente = cada((x) => Math.min(lugares(t), publicoEsperado(t, atrai, chama * tempo(x)) * ACASO[x])), fica = j.comp === 'copa' ? 1 - RENDA_DO_VISITANTE : 1;
    poe(j.comp === 'copa' ? 'Bilheteria, a sua parte' : 'Bilheteria', cada((x) => gente[x] * t.preco * fica)); poe('Bares e lanchonete', cada((x) => gente[x] * consumo(t)));
  } else {
    poe('Viagem', cada(() => -c.viagem));
    if (j.comp === 'copa' && !vendido) { // a parte de visitante sai do público deles, que só se conhece por alto
      const d = divDe(m, j.rival), atrai = atracaoDoJogo(null, d, forcaDe(m, t.id), 'copa');
      poe('Bilheteria: parte de visitante', cada((x) => Math.min(lugaresDaMaquina(d, arquibancadaDe(m, j.rival)), TORCIDA_ESPERADA[d] * IDA * atrai * TEMPO[x] * ACASO[x]) * ECON[d].ingresso * RENDA_DO_VISITANTE * { meio: 1, pior: 0.7, melhor: 1.4 }[x]));
    }
  }
  if (j.comp === 'copa') poe('Cota da Copa do Brasil', cada(() => COPA_PREMIO[m.copa.fase]));
}

export function preverCaixa(m, t) {
  const semanas = [], contrato = t.patrocinio ?? t.ofertas[0], caixa = { meio: t.caixa, pior: t.caixa, melhor: t.caixa }, obras = t.obras.map((o) => ({ ...o })); let camisas = 0, chama = t.mods.publico ?? 1, linhas = null;
  for (let k = 0; m.semana + k <= SEMANAS; k++) {
    const s = m.semana + k, jogos = jogosDe(m, t, k), v = [], poe = (nome, x) => { // junta o que tem o mesmo nome, como no extrato
      const y = typeof x === 'number' ? { meio: x, pior: x, melhor: x } : x; if (!Math.round(y.meio) && !Math.round(y.melhor)) return;
      const l = v.find((z) => z.nome === nome); if (l) for (const c of CASOS) l[c] += y[c]; else v.push({ nome, ...y }); };
    let clima = k ? null : t.mods.clima ?? null; for (const j of jogos) { contaDoJogo(m, t, j, { chama, clima }, poe); if (j.casa) clima = null; } if (jogos.some((j) => j.casa)) chama = 1;
    if (contrato?.vitoria && jogos.length) poe('Bônus se vencer', { meio: 0, pior: 0, melhor: contrato.vitoria * jogos.length });
    if (s < SEMANAS) poe('Cota de TV', cotaDeTV(t) / RODADAS); if (contrato) poe(contrato.nome, contrato.semana);
    const [n, vale] = vendaPrevista(m, t, k, camisas); camisas += n; poe('Camisas', { meio: vale, pior: vale * 0.85, melhor: vale * 1.15 });
    for (const x of t.semanais) if (x.semanas > k) poe(x.nome, x.valor);
    for (const x of t.emprestimos) if (x.restam > k) poe(`Parcela: ${x.nome}`, -x.parcela);
    poe('Salários dos jogadores', -folha(t)); poe('Salário do técnico', -t.tecnico.salario); poe('Comissão técnica', -custoDaComissao(t));
    if (t.seguro > k) poe('Seguro paga salários', t.elenco.reduce((x, j) => x + (j.lesao > k ? j.salario : 0), 0));
    poe('Manutenção do estádio', -custoDoEstadio(t)); poe('Arquibancada alugada', -assentos(t).aluguel); poe('Centro de treinamento', -custoDoCT(t)); poe('Escritório', -econ(t).escritorio); poe('Garotos da base', -verba(t, 'base')); poe('Comunicação', -verba(t, 'comunicacao'));
    const soma = (c) => v.reduce((x, l) => x + l[c], 0), antes = { ...caixa }; for (const c of CASOS) caixa[c] += soma(c);
    const parou = []; // a obra só anda com o dinheiro que sobrou; nas férias, anda várias semanas de uma vez
    const andar = (o) => { if (o.faltam < 1) return; if (caixa.meio < o.parcela) { if (!parou.includes(nomeDaObra(o))) parou.push(nomeDaObra(o)); return; } o.faltam--; poe(nomeDaObra(o), -o.parcela); for (const c of CASOS) caixa[c] -= o.parcela; };
    for (const o of obras) andar(o);
    if (caixa.meio < 0) poe('Juros do banco', caixa.meio * 0.03); for (const c of CASOS) if (caixa[c] < 0) caixa[c] *= 1.03;
    if (s === SEMANAS) for (const o of obras) for (let i = 0; i < FERIAS_DA_OBRA; i++) andar(o);
    if (!k) linhas = v.map((l) => ({ nome: l.nome, valor: Math.round(l.meio), ...(l.pior !== l.melhor ? { de: Math.round(l.pior), ate: Math.round(l.melhor) } : {}) }));
    semanas.push({ s, jogos: jogos.map(({ comp, dia, casa, rival }) => ({ comp, dia, casa, rival })), saldo: Math.round(caixa.meio - antes.meio), caixa: Math.round(caixa.meio), pior: Math.round(caixa.pior), melhor: Math.round(caixa.melhor), ...(parou.length ? { parou } : {}) });
  }
  const preso = reservado(m, t), entra = linhas.reduce((s, l) => s + Math.max(0, l.valor), 0), sai = linhas.reduce((s, l) => s + Math.min(0, l.valor), 0), furo = semanas.find((x) => x.caixa < 0)?.s ?? null;
  return { linhas, entra, sai, preso, furo, semanas, ...veredito(m, t, semanas, preso, furo) };
}

// O que dizer ao presidente, do mais grave para o mais leve. cor: vermelho pede ação agora; amarelo é para saber; verde está em paz.
const mil = (v) => { const a = Math.abs(v); return `R$ ${a >= 999500 ? (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : a >= 10000 ? Math.round(a / 1000) + ' mil' : Math.round(a).toLocaleString('pt-BR')}`; };
const PERTO = 4; // semanas de antecedência que ainda pedem ação agora
function veredito(m, t, [x, ...depois], preso, furo) {
  const limite = econ(t).falencia, diz = (cor, frase) => ({ cor, frase });
  if (x.caixa < limite) return diz('vermelho', `Se nada mudar, a dívida passa do limite de ${mil(limite)} nesta semana e o clube quebra.`);
  if (x.pior < limite) return diz('vermelho', `Se o público for fraco, a dívida passa do limite de ${mil(limite)} nesta semana e o clube quebra.`);
  if (t.caixa < 0) return diz('vermelho', x.caixa >= 0 ? 'O clube está no vermelho, mas deve sair dele nesta semana.' : `O clube está no vermelho e paga 3% de juros por semana. Com mais de ${mil(limite)} de dívida, quebra.`);
  if (x.caixa < 0) return diz('vermelho', 'O dinheiro não paga esta semana: o caixa vai ficar negativo, com juros de 3% por semana.');
  if (preso && x.caixa < preso) return diz('vermelho', `Se você levar tudo o que ofereceu (${mil(preso)}), o caixa fica negativo nesta semana.`);
  if (x.pior < 0) return diz('vermelho', 'Se o público for fraco, o caixa fica negativo nesta semana.');
  if (x.parou) return diz('amarelo', 'O dinheiro não dá para a parcela da obra: ela vai parar nesta semana.');
  if (furo) return diz(furo - m.semana <= PERTO ? 'vermelho' : 'amarelo', `Se nada mudar, o caixa fica negativo ${furo === m.semana + 1 ? 'na semana que vem' : `na semana ${furo}`}.`);
  if (x.saldo >= 0) return diz('verde', 'Esta semana se paga.');
  const casa = depois.slice(0, 3).find((y) => y.saldo > 0); // a semana ruim costuma ser a do jogo fora: a do jogo em casa cobre?
  if (casa && depois.slice(0, 3).reduce((s, y) => s + y.saldo, x.saldo) >= 0) return diz('amarelo', `Sai mais do que entra. O dinheiro volta na semana ${casa.s}.`);
  return diz('amarelo', depois.length ? 'Sai mais do que entra, e as próximas semanas não cobrem a diferença.' : 'Sai mais do que entra nesta semana.');
}
