// Campanha (etapa F, issue #36): o mapa dos 4 planetas, a missão escolhida (o que fazer e como ganhar as estrelas) e a
// tela do fim da missão. As regras ficam em campanha-regras.js (as mesmas do servidor) e a partida, no motor.
// As estrelas ficam no aparelho e, com a conta, no site (só os 20 números, pela conta-ponte.js). Cada conta tem as
// suas, mesmo num aparelho dividido: sem conta valem as do aparelho; com a conta, as da conta (com uma cópia no
// aparelho, para a missão que acabar sem internet ir para a conta da próxima vez).
import {
  PLANETAS, MISSOES, NUM_MISSOES, MAX_ESTRELAS, ESTRELAS_PARA_ABRIR, missaoDe, indiceDaMissao, estrelasValidas, semEstrelas,
  estrelasAntes, totalDeEstrelas, planetaAberto, missaoAberta, estrelasCoerentes, juntarEstrelas, proximaMissao,
} from './campanha-regras.js?v=20';
import { CAMPANHA, CHEFES, ondaDaFase } from './dados.js?v=20';
import { CHEFE_DA_LUA } from './campanha.js?v=20';
import { campanha as estrelasDaConta, guardarCampanha as guardarNaConta } from './conta-ponte.js?v=20';
import { pintarFundo } from './desenho.js?v=20';
import { TIPOS } from './naves.js?v=20';
import { tocar, vibrar } from './som.js?v=20';
import { tocarMusica } from './musica.js?v=20';

const LS_CAMPANHA = 'invasao_estelar_campanha';
// A cor de cada planeta no mapa, e o pedaço do cenário (altura no campo de 360 x 640) que aparece no cartão dele.
const COR_DO_PLANETA = ['#ff8a4c', '#6fb6ff', '#7dffb0', '#c9b8ff'];
const BRILHO_DO_PLANETA = ['rgba(255,138,76,.35)', 'rgba(111,182,255,.35)', 'rgba(125,255,176,.3)', 'rgba(201,184,255,.35)'];
const RECORTE = [168, 34, 44, 318];
const ALTURA_DO_CARTAO = 130;

// O chefão de cada planeta e a dica dele (o 4º planeta tem o chefão novo, o Colosso Lunar).
const chefeDoPlaneta = (planeta) => (planeta === 3 ? CHEFE_DA_LUA : ondaDaFase(planeta * 8 + 8).chefe);
const DICA_DO_CHEFE = {
  'nave-mae': 'Derrube os 4 canhões primeiro: o núcleo do meio só leva dano depois.',
  rainha: 'Ela anda de um lado para o outro e solta filhotes. Acompanhe e não pare de atirar.',
  olho: 'Atire quando o olho estiver aberto: fechado, o tiro bate e volta.',
  colosso: 'O coração fica atrás das placas de pedra. Depois de cada soco, as placas abrem: é a hora de atirar.',
};
const REGRAS = ['Cumprir a missão', 'Sem perder nenhuma nave', 'Sem levar nenhum tiro (nem no escudo)'];

export function iniciarCampanha(ctx) {
  const { $, elemento } = ctx;
  let estrelas = semEstrelas(); // as que valem agora: as do aparelho, ou as da conta
  let escolhida = null; // a missão aberta na tela (número de 0 a 19)
  const cartoes = []; // o desenho do cenário de cada planeta (feito uma vez só)

  /* ---------- guardar ---------- */
  const chave = () => (ctx.logado() ? `${LS_CAMPANHA}:${ctx.apelido()}` : LS_CAMPANHA);
  function lerDoAparelho() {
    let lista = null;
    try {
      lista = JSON.parse(localStorage.getItem(chave()) || 'null');
    } catch (e) {
      lista = null; // sem armazenamento, ou guardado estragado: começa do zero
    }
    return estrelasValidas(lista) ? lista : semEstrelas();
  }
  function guardarNoAparelho() {
    try { localStorage.setItem(chave(), JSON.stringify(estrelas)); } catch (e) { /* sem armazenamento: fica só nesta visita */ }
  }

  // Com a conta: junta as do aparelho com as da conta (a maior de cada missão) e manda à conta o que ela não tinha.
  // Devolve 'conta' (tudo na conta), 'aparelho' (sem internet: ficou no aparelho) ou '' (sem conta).
  async function sincronizar() {
    if (!ctx.logado()) return '';
    const daConta = await estrelasDaConta();
    if (!daConta) return 'aparelho';
    const juntas = juntarEstrelas(estrelas, daConta);
    const faltam = juntas.some((e, i) => e > (daConta[i] || 0));
    estrelas = juntas;
    guardarNoAparelho();
    if (!faltam) return 'conta';
    if (!estrelasCoerentes(juntas)) return 'aparelho';
    const resposta = await guardarNaConta(juntas);
    if (!resposta) return 'aparelho';
    estrelas = juntarEstrelas(estrelas, resposta);
    guardarNoAparelho();
    return 'conta';
  }

  function textoDaConta(situacao) {
    if (!ctx.temSite()) return '';
    if (!ctx.logado()) return 'Sem conta, as estrelas ficam só neste aparelho. Com a conta, elas ficam guardadas nela.';
    if (situacao === 'aparelho') return 'Sem conexão com a conta agora: as estrelas ficaram neste aparelho e vão para a conta da próxima vez.';
    return `Estrelas da conta ${ctx.apelido()}.`;
  }

  /* ---------- pedaços de tela ---------- */
  // Estrelas desenhadas (cheias até `quantas`).
  function linhaDeEstrelas(quantas, total = MAX_ESTRELAS, classe = 'estrelas') {
    const caixa = elemento('span', { class: classe, 'aria-hidden': 'true' });
    for (let i = 0; i < total; i++) caixa.append(elemento('i', { class: i < quantas ? 'estrela on' : 'estrela' }));
    return caixa;
  }

  function cartaoDoCenario(planeta) {
    if (cartoes[planeta]) return cartoes[planeta];
    const c = elemento('canvas', { class: 'planeta-fundo', 'aria-hidden': 'true' });
    const k = 2; // nitidez
    c.width = 360 * k;
    c.height = ALTURA_DO_CARTAO * k;
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, -RECORTE[planeta] * k);
    pintarFundo(g, 12, { ex: 0, ey: 0, escala: 1, topo: 0 }, planeta, 1);
    cartoes[planeta] = c;
    return c;
  }

  // Por que o planeta ainda está fechado.
  function textoDaTrava(planeta) {
    const anterior = PLANETAS[planeta - 1];
    const chefeVencido = (estrelas[indiceDaMissao(planeta - 1, MISSOES.length - 1)] || 0) > 0;
    const faltam = ESTRELAS_PARA_ABRIR[planeta] - estrelasAntes(estrelas, planeta);
    const partes = [];
    if (!chefeVencido) partes.push(`vença o chefão de ${anterior.nome}`);
    if (faltam > 0) partes.push(`junte mais ${faltam} ${faltam === 1 ? 'estrela' : 'estrelas'}`);
    return `Fechado: ${partes.join(' e ')}.`;
  }

  /* ---------- o mapa ---------- */
  function desenharMapa() {
    const mapa = $('campanha-mapa');
    mapa.replaceChildren();
    const agora = proximaMissao(estrelas);
    for (let pl = 0; pl < PLANETAS.length; pl++) {
      const aberto = planetaAberto(estrelas, pl);
      const doPlaneta = estrelas.slice(pl * MISSOES.length, (pl + 1) * MISSOES.length);
      const cartao = elemento('div', { class: aberto ? 'planeta' : 'planeta fechado', style: `--cor:${COR_DO_PLANETA[pl]};--brilho:${BRILHO_DO_PLANETA[pl]}` });
      cartao.append(cartaoDoCenario(pl));
      const placar = elemento('span', { class: 'planeta-placar' }, linhaDeEstrelas(1, 1), `${totalDeEstrelas(doPlaneta)}/${MISSOES.length * MAX_ESTRELAS}`);
      cartao.append(elemento('div', { class: 'planeta-topo' },
        elemento('div', {}, elemento('small', { text: `Planeta ${pl + 1}` }), elemento('b', { text: PLANETAS[pl].nome })),
        placar));
      const nos = elemento('div', { class: 'missoes-planeta' });
      for (let m = 0; m < MISSOES.length; m++) {
        const i = indiceDaMissao(pl, m);
        const def = MISSOES[m];
        const chefe = def.id === 'chefe';
        const livre = missaoAberta(estrelas, i);
        const classes = ['no-missao'];
        if (chefe) classes.push('chefe');
        if (estrelas[i]) classes.push('feita');
        if (livre && i === agora && !estrelas[i]) classes.push('agora');
        const rotulo = `${chefe ? 'Chefão' : `Missão ${m + 1}`}: ${def.nome}, ${livre ? `${estrelas[i]} de ${MAX_ESTRELAS} estrelas` : 'fechada'}`;
        // data-missao: o nome do botão na medição do site (o tipo da missão, nunca dado de ninguém)
        const no = elemento('button', { class: classes.join(' '), type: 'button', 'data-missao': def.id, 'aria-label': rotulo },
          elemento('span', { class: 'num', text: chefe ? 'CHEFÃO' : String(m + 1) }),
          linhaDeEstrelas(estrelas[i]));
        no.disabled = !livre;
        no.addEventListener('click', () => abrirMissao(i));
        nos.append(no);
      }
      cartao.append(nos);
      if (!aberto) cartao.append(elemento('p', { class: 'planeta-trava', text: textoDaTrava(pl) }));
      mapa.append(cartao);
    }
    const total = totalDeEstrelas(estrelas);
    $('campanha-total').replaceChildren(linhaDeEstrelas(1, 1), `${total} de ${NUM_MISSOES * MAX_ESTRELAS} estrelas`);
  }

  function mostrarMapa(situacao = '') {
    escolhida = null;
    ctx.cenarioDoMenu(null);
    $('campanha-lista').hidden = false;
    $('missao-detalhe').hidden = true;
    desenharMapa();
    $('campanha-conta').textContent = textoDaConta(situacao);
  }

  async function abrirMapa() {
    estrelas = lerDoAparelho();
    ctx.mostrar('tela-campanha');
    ctx.ligarMenu();
    tocarMusica('menu', 0);
    mostrarMapa();
    $('tela-campanha').scrollTop = 0;
    const situacao = await sincronizar();
    if (!$('tela-campanha').hidden && escolhida === null) mostrarMapa(situacao);
  }

  /* ---------- a missão escolhida ---------- */
  function objetivo(i) {
    const m = missaoDe(i);
    switch (m.id) {
      case 'ondas': {
        const nomes = [...new Set([0, 1, 2].map((k) => TIPOS[ondaDaFase(m.primeiraFase + k).tipo].nome))];
        return `Derrube 3 ondas de monstros seguidas (${nomes.join(', ')}).`;
      }
      case 'meteoros': return 'Desvie da chuva de meteoros até o tempo acabar. Cada meteoro que passa vale pontos.';
      case 'mini': return 'Derrube o mini-chefão, um monstro gigante que atira em leque, e os monstros que vêm com ele.';
      case 'elites': return `Derrube todos os monstros, inclusive as ${CAMPANHA.elites[m.planeta]} elites douradas: cada uma aguenta um tiro a mais.`;
      default: return `Derrube o chefão: ${CHEFES[chefeDoPlaneta(m.planeta)].nome}.`;
    }
  }

  function dica(i) {
    const m = missaoDe(i);
    if (m.id === 'chefe') return DICA_DO_CHEFE[CHEFES[chefeDoPlaneta(m.planeta)].id] || '';
    if (m.id === 'meteoros') return 'Os meteoros caem retos: fique no espaço entre eles.';
    if (m.id === 'elites') return 'As elites brilham em dourado. Derrube primeiro as que estão mais perto.';
    if (m.id === 'mini') return 'Os tiros do mini-chefão abrem em leque: fique longe do meio quando ele acender.';
    return 'Se a energia acabar, você perde uma nave e a onda começa de novo.';
  }

  function regras(caixa, feitas, marcar = false) {
    caixa.replaceChildren();
    REGRAS.forEach((texto, k) => {
      const ok = feitas > k;
      const linha = elemento('li', { class: ok ? 'regra ok' : 'regra' }, linhaDeEstrelas(k + 1), elemento('span', { text: texto }));
      if (marcar) linha.append(elemento('b', { class: ok ? 'marca sim' : 'marca nao', text: ok ? '✓' : '✗', 'aria-label': ok ? 'conseguiu' : 'não conseguiu' }));
      caixa.append(linha);
    });
  }

  function abrirMissao(i) {
    if (!missaoAberta(estrelas, i)) return;
    escolhida = i;
    const m = missaoDe(i);
    ctx.cenarioDoMenu(m.planeta); // o fundo do menu mostra o planeta da missão
    $('campanha-lista').hidden = true;
    $('missao-detalhe').hidden = false;
    $('missao-onde').textContent = `Planeta ${m.planeta + 1} · ${PLANETAS[m.planeta].nome}`;
    $('missao-nome').textContent = m.id === 'chefe' ? CHEFES[chefeDoPlaneta(m.planeta)].nome : `Missão ${m.missao + 1}: ${MISSOES[m.missao].nome}`;
    $('missao-objetivo').textContent = `${objetivo(i)} Você tem ${CAMPANHA.naves} naves.`;
    regras($('missao-regras'), estrelas[i]);
    $('missao-melhor').textContent = estrelas[i] ? `Seu melhor: ${estrelas[i]} ${estrelas[i] === 1 ? 'estrela' : 'estrelas'}.` : 'Ainda sem estrelas.';
    $('missao-dica').textContent = `Dica: ${dica(i)}`;
    $('tela-campanha').scrollTop = 0;
  }

  /* ---------- o fim da missão ---------- */
  let animacao = null;
  // `c`: a campanha da partida (motor: venceu, estrelas...); `res`: os números da partida (pontos, naves derrubadas).
  async function fimDaMissao(c, res) {
    const i = c.indice;
    estrelas = lerDoAparelho();
    const antes = estrelas[i] || 0;
    const ganhou = c.venceu ? c.estrelas : 0;
    const planetasAntes = PLANETAS.map((_, pl) => planetaAberto(estrelas, pl));
    if (ganhou > antes) {
      estrelas[i] = ganhou;
      guardarNoAparelho();
    }
    ctx.cenarioDoMenu(c.planeta);
    ctx.mostrar('tela-fim-missao');
    ctx.ligarMenu();
    $('tela-fim-missao').scrollTop = 0;
    $('fim-missao-onde').textContent = `Planeta ${c.planeta + 1} · ${c.id === 'chefe' ? 'Chefão' : `Missão ${c.missao + 1}`}`;
    $('fim-missao-titulo').textContent = c.venceu ? 'Missão cumprida!' : 'Missão não cumprida';
    $('fim-missao-nome').textContent = c.id === 'chefe' ? CHEFES[chefeDoPlaneta(c.planeta)].nome : MISSOES[c.missao].nome;

    // as estrelas aparecem uma por uma, cada uma com um som
    const grandes = $('fim-missao-estrelas');
    grandes.replaceChildren();
    grandes.setAttribute('aria-label', `${ganhou} de ${MAX_ESTRELAS} estrelas`);
    const pecas = [];
    for (let k = 0; k < MAX_ESTRELAS; k++) {
      const e = elemento('i', { class: 'estrela' });
      pecas.push(e);
      grandes.append(elemento('span', { class: 'estrela-grande' }, e));
    }
    clearTimeout(animacao);
    let k = 0;
    const proxima = () => {
      if (k >= ganhou || $('tela-fim-missao').hidden) return;
      pecas[k].classList.add('on');
      tocar('estrela', k);
      vibrar(25);
      k++;
      animacao = setTimeout(proxima, 380);
    };
    animacao = setTimeout(proxima, 350);
    regras($('fim-missao-regras'), ganhou, true);

    // o que mudou: estrelas a mais, planeta novo, campanha completa
    const novidade = $('fim-missao-novidade');
    novidade.hidden = ganhou <= antes;
    novidade.textContent = `+${ganhou - antes} ${ganhou - antes === 1 ? 'estrela' : 'estrelas'}`;
    const textos = [];
    const abriu = PLANETAS.findIndex((_, pl) => !planetasAntes[pl] && planetaAberto(estrelas, pl));
    if (c.venceu && i === NUM_MISSOES - 1) {
      textos.push(antes ? 'Você venceu o Colosso Lunar de novo!' : 'Você derrotou o Colosso Lunar e salvou a galáxia! Campanha completa.');
    } else if (abriu > 0) {
      textos.push(`Planeta aberto: ${PLANETAS[abriu].nome}!`);
    } else if (c.venceu && c.id === 'chefe' && c.planeta + 1 < PLANETAS.length && !planetaAberto(estrelas, c.planeta + 1)) {
      const faltam = ESTRELAS_PARA_ABRIR[c.planeta + 1] - estrelasAntes(estrelas, c.planeta + 1);
      textos.push(`Para abrir ${PLANETAS[c.planeta + 1].nome}, faltam ${faltam} ${faltam === 1 ? 'estrela' : 'estrelas'}. Repita missões para ganhar mais.`);
    }
    if (!c.venceu) textos.push(`Dica: ${dica(i)}`);
    else if (ganhou < MAX_ESTRELAS) textos.push(ganhou === 1 ? 'Para 2 estrelas: termine sem perder nenhuma nave.' : 'Para 3 estrelas: termine sem levar nenhum tiro.');
    $('fim-missao-texto').textContent = textos.join(' ');
    $('fim-missao-detalhe').textContent = `${res.pontos} pontos · ${res.naves} ${res.naves === 1 ? 'nave derrubada' : 'naves derrubadas'}`;

    // botões: a próxima missão (se abriu), repetir e o mapa
    const seguinte = i + 1 < NUM_MISSOES && missaoAberta(estrelas, i + 1) ? i + 1 : null;
    const temProxima = c.venceu && seguinte !== null;
    $('btn-proxima-missao').hidden = !temProxima;
    $('btn-repetir-missao').textContent = c.venceu ? 'Repetir' : 'Tentar de novo';
    $('btn-repetir-missao').classList.toggle('principal', !temProxima);
    $('fim-missao-conta').textContent = '';

    // com a conta: as estrelas vão para ela
    if (ctx.logado() && ganhou > antes) {
      $('fim-missao-conta').textContent = 'Guardando as estrelas na conta...';
      const situacao = await sincronizar();
      $('fim-missao-conta').textContent = situacao === 'conta' ? 'Estrelas guardadas na conta.' : textoDaConta(situacao);
    } else if (ctx.temSite() && !ctx.logado() && ganhou > antes) {
      $('fim-missao-conta').textContent = textoDaConta('');
    }
  }

  function jogarEscolhida() {
    if (escolhida !== null) ctx.jogarMissao(escolhida);
  }

  return {
    abrirMapa,
    abrirMissao,
    fimDaMissao,
    jogarEscolhida,
    mostrarMapa,
    estrelas: () => estrelas,
  };
}
