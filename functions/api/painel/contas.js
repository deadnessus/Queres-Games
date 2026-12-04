// GET /api/painel/contas[?dias=30]  -> tempo jogado por CONTA (apelido), por jogo e por dia, e o quanto cada conta VOLTA.
// Protegido pela mesma chave do painel (Authorization: Bearer <PAINEL_CHAVE>). Uso HUMANO, do dono: ao contrário de
// /api/painel/resumo (só somas), aqui aparece o apelido gerado de cada conta. Rotinas automáticas NÃO devem puxar isto.
// Dados: tabela tel_conta_dia (só de quem estava logado; segundos ativos e sessões por conta, jogo e dia; guardada por
// 180 dias). Nada de cliques, erros ou eventos. Ver CLAUDE.md, seção "Telemetria".
import {
  chaveConfigurada, chaveValida, DIA_ATIVO_MINIMO_S, diaBrasilia, FUSO, json, prepararBanco, RETENCAO_CONTA_DIAS,
} from '../../_lib/telemetria.js';

const NOTAS = [
  'Só entram contas que estavam LOGADAS enquanto jogavam. Quem joga sem entrar na conta não aparece aqui (continua só nos números somados).',
  'Os dados começam no dia em que esta função foi ligada (04/12/2026): "primeira vez vista" é a primeira vez que a conta aparece AQUI, não necessariamente a primeira vez que ela jogou.',
  `Dia ativo = a conta jogou pelo menos ${DIA_ATIVO_MINIMO_S} s (tempo ativo: aba visível e com toque, clique, tecla ou rolagem nos últimos 30 s) naquele dia, somando todos os jogos. Dia no horário de Brasília.`,
  'Voltas = quantos dias ativos a conta teve DEPOIS do primeiro (voltou em 3 dias diferentes = 3 voltas). Intervalo médio = dias entre um dia ativo e o seguinte. Sequência = dias ativos seguidos.',
  'Situação: nova (1º dia ativo hoje ou ontem) · fiel (ativa em 4 ou mais dos últimos 7 dias) · voltando (voltou, mas menos que isso) · esfriando (última vez há 3 a 7 dias) · sumida (8 dias ou mais) · só veio 1 dia (um único dia ativo, já faz mais de 1 dia) · menos de 1 min (nunca chegou a 1 min num dia).',
  'Retorno por semana de chegada: agrupa as contas pela segunda-feira da semana da primeira vista e mostra quantas voltaram no dia seguinte, em até 7 dias e em até 30 dias. Só conta contas para as quais essa janela já terminou.',
  'Aderência = média de contas ativas por dia (últimos 30 dias) dividida pelas contas ativas no mês: quanto mais perto de 100%, mais a turma joga todo dia.',
  `Tudo mais antigo que ${RETENCAO_CONTA_DIAS} dias é apagado sozinho. Com poucas contas, nenhum número aqui é conclusão: é pista.`,
];

const diaNum = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const numDia = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);
const arred = (n) => Math.round(n * 10) / 10;

// Segunda-feira da semana de um dia (para agrupar as contas por semana de chegada).
function segundaDe(n) {
  const dow = new Date(n * 86400000).getUTCDay(); // 0 = domingo
  return n - ((dow + 6) % 7); // número do dia da segunda-feira
}

function situacaoDe(c, hoje) {
  if (!c.ativos.length) return 'sem_dia_ativo';
  const desdeUltima = hoje - c.ultimo;
  if (c.ativos.length === 1) return c.ultimo >= hoje - 1 ? 'nova' : 'nunca_voltou';
  if (desdeUltima >= 8) return 'sumida';
  if (desdeUltima >= 3) return 'esfriando';
  return c.ativos7 >= 4 ? 'fiel' : 'voltando';
}

export async function onRequestGet({ request, env }) {
  if (!chaveConfigurada(env) || !env.DB) return json({ erro: 'painel não configurado' }, 503);
  if (!(await chaveValida(request, env))) return json({ erro: 'chave inválida' }, 401, { 'www-authenticate': 'Bearer' });

  const url = new URL(request.url);
  const dias = Math.min(RETENCAO_CONTA_DIAS, Math.max(1, Math.trunc(Number(url.searchParams.get('dias') || 30)) || 30));
  const diaHoje = diaBrasilia();
  const hoje = diaNum(diaHoje);
  const deNum = hoje - (dias - 1);
  const de = numDia(deNum);

  await prepararBanco(env.DB);
  // Todo o histórico guardado (até 180 dias): precisa dele para saber a primeira vez, a última e as sequências.
  const { results } = await env.DB.prepare(
    `SELECT t.conta_id, c.apelido, c.criada_em, t.jogo, t.dia, t.tempo_s, t.sessoes
       FROM tel_conta_dia t JOIN contas c ON c.id = t.conta_id
      WHERE t.dia >= ?1`,
  ).bind(diaBrasilia(Date.now() - RETENCAO_CONTA_DIAS * 86400 * 1000)).all();

  // ---- agrupa por conta ----
  const porConta = new Map();
  for (const l of results) {
    let c = porConta.get(l.conta_id);
    if (!c) {
      c = { apelido: l.apelido, criada: diaBrasilia(l.criada_em * 1000), dias: new Map(), jogosPeriodo: new Map(), ativos: [] };
      porConta.set(l.conta_id, c);
    }
    const n = diaNum(l.dia);
    const d = c.dias.get(n) || { total: 0, jogos: {} };
    d.total += l.tempo_s;
    d.jogos[l.jogo] = (d.jogos[l.jogo] || 0) + l.tempo_s;
    c.dias.set(n, d);
  }

  const jogosStat = new Map(); // jogo -> { contas, diasPorConta: Map(conta -> Set de dias com >= 1 min do jogo), tempo }
  const contas = [];
  for (const [id, c] of porConta) {
    c.ativos = [...c.dias.entries()].filter(([, d]) => d.total >= DIA_ATIVO_MINIMO_S).map(([n]) => n).sort((a, b) => a - b);
    c.primeiro = c.ativos[0];
    c.ultimo = c.ativos[c.ativos.length - 1];
    c.ativos7 = c.ativos.filter((n) => hoje - n <= 6).length;
    const noPeriodo = c.ativos.filter((n) => n >= deNum);

    // sequência atual (dias seguidos até hoje ou ontem) e maior sequência
    let atual = 0;
    if (c.ativos.length && hoje - c.ultimo <= 1) {
      atual = 1;
      for (let i = c.ativos.length - 1; i > 0 && c.ativos[i] - c.ativos[i - 1] === 1; i--) atual++;
    }
    let maior = c.ativos.length ? 1 : 0, corrente = 1;
    for (let i = 1; i < c.ativos.length; i++) {
      corrente = c.ativos[i] - c.ativos[i - 1] === 1 ? corrente + 1 : 1;
      if (corrente > maior) maior = corrente;
    }
    let maiorPausa = 0;
    for (let i = 1; i < c.ativos.length; i++) maiorPausa = Math.max(maiorPausa, c.ativos[i] - c.ativos[i - 1] - 1);

    // período: tempo por dia e por jogo
    const porDia = {};
    const porJogo = {};
    let tempo = 0;
    for (const [n, d] of c.dias) {
      if (n < deNum) continue;
      porDia[numDia(n)] = { t: d.total, j: d.jogos };
      tempo += d.total;
      for (const [jogo, s] of Object.entries(d.jogos)) {
        porJogo[jogo] = (porJogo[jogo] || 0) + s;
        const g = jogosStat.get(jogo) || { contas: new Set(), dias: new Map(), tempo: 0 };
        g.tempo += s;
        if (s >= DIA_ATIVO_MINIMO_S) {
          g.contas.add(id);
          const set = g.dias.get(id) || new Set();
          set.add(n);
          g.dias.set(id, set);
        }
        jogosStat.set(jogo, g);
      }
    }
    const jogoPrincipal = Object.entries(porJogo).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    contas.push({
      apelido: c.apelido,
      criada: c.criada,
      primeiro_dia: c.ativos.length ? numDia(c.primeiro) : null,
      ultimo_dia: c.ativos.length ? numDia(c.ultimo) : null,
      dias_desde_ultima: c.ativos.length ? hoje - c.ultimo : null,
      dias_ativos_periodo: noPeriodo.length,
      dias_ativos_total: c.ativos.length,
      sequencia_atual: atual,
      maior_sequencia: maior,
      voltas: Math.max(0, c.ativos.length - 1),
      maior_pausa_dias: maiorPausa,
      intervalo_medio_dias: c.ativos.length > 1 ? arred((c.ultimo - c.primeiro) / (c.ativos.length - 1)) : null,
      tempo_periodo_s: tempo,
      media_por_dia_ativo_s: noPeriodo.length ? Math.round(tempo / noPeriodo.length) : null,
      jogo_principal: jogoPrincipal,
      situacao: situacaoDe(c, hoje),
      por_jogo: porJogo,
      por_dia: porDia,
      _c: c,
    });
  }

  // ---- resumo geral ----
  const ativaEm = (c, ini, fim) => c.ativos.some((n) => n >= ini && n <= fim);
  const lista = contas.map((x) => x._c);
  const ativasHoje = lista.filter((c) => c.ativos.includes(hoje)).length;
  const ativas7 = lista.filter((c) => ativaEm(c, hoje - 6, hoje)).length;
  const ativas30 = lista.filter((c) => ativaEm(c, hoje - 29, hoje)).length;
  let somaDiaria = 0;
  for (let n = hoje - 29; n <= hoje; n++) somaDiaria += lista.filter((c) => c.ativos.includes(n)).length;
  const resumo = {
    contas_com_dados: contas.length,
    ativas_hoje: ativasHoje,
    ativas_7_dias: ativas7,
    ativas_30_dias: ativas30,
    novas_7_dias: lista.filter((c) => c.ativos.length && c.primeiro >= hoje - 6).length,
    voltaram_7_dias: lista.filter((c) => c.ativos.length && c.primeiro < hoje - 6 && ativaEm(c, hoje - 6, hoje)).length,
    aderencia_pct: ativas30 ? pct(somaDiaria / 30, ativas30) : null,
  };
  const situacoes = {};
  for (const x of contas) situacoes[x.situacao] = (situacoes[x.situacao] || 0) + 1;

  // ---- por jogo: quantas contas e quantas VOLTARAM (2 ou mais dias com 1 min do jogo) ----
  const jogos = [...jogosStat.entries()]
    .map(([jogo, g]) => {
      const voltaram = [...g.dias.values()].filter((set) => set.size >= 2).length;
      return { jogo, contas: g.contas.size, contas_voltaram: voltaram, tempo_s: g.tempo, tempo_medio_por_conta_s: g.contas.size ? Math.round(g.tempo / g.contas.size) : null };
    })
    .sort((a, b) => b.tempo_s - a.tempo_s);

  // ---- retorno por semana de chegada ----
  const semanas = new Map();
  for (const c of lista) {
    if (!c.ativos.length) continue;
    const chave = segundaDe(c.primeiro);
    const s = semanas.get(chave) || { contas: 0, d1: [0, 0], d7: [0, 0], d30: [0, 0] };
    s.contas++;
    const tem = (a, b) => c.ativos.some((n) => n >= c.primeiro + a && n <= c.primeiro + b);
    for (const [campo, janela, a, b] of [['d1', 1, 1, 1], ['d7', 7, 1, 7], ['d30', 30, 1, 30]]) {
      if (hoje - c.primeiro > janela) { s[campo][1]++; if (tem(a, b)) s[campo][0]++; } // só conta se a janela já terminou
    }
    semanas.set(chave, s);
  }
  const coortes = [...semanas.entries()].sort((a, b) => b[0] - a[0]).slice(0, 12).map(([chave, s]) => ({
    semana: numDia(chave),
    contas: s.contas,
    voltou_em_1_dia: { voltaram: s.d1[0], elegiveis: s.d1[1] },
    voltou_em_7_dias: { voltaram: s.d7[0], elegiveis: s.d7[1] },
    voltou_em_30_dias: { voltaram: s.d30[0], elegiveis: s.d30[1] },
  }));

  const saida = contas
    .map(({ _c, ...x }) => x)
    .sort((a, b) => b.tempo_periodo_s - a.tempo_periodo_s || (a.apelido < b.apelido ? -1 : 1))
    .slice(0, 400);

  return json({
    gerado_em: new Date().toISOString(), fuso: FUSO, periodo: { de, ate: diaHoje, dias },
    retencao_dias: RETENCAO_CONTA_DIAS, dia_ativo_minimo_s: DIA_ATIVO_MINIMO_S,
    notas: NOTAS, resumo, situacoes, jogos, coortes, contas: saida,
  });
}
