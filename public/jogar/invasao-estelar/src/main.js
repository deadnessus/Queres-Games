// Invasão Estelar: telas, entrada (toque e teclado), laço do jogo e fluxo de conta/ranking.
import * as L from './logica.js?v=20';
import { novaPartida, avancar, resultado, estatisticas, escolherNaOficina } from './motor.js?v=20';
import { melhoriaPorId } from './oficina.js?v=20';
import { desenharIconeMelhoria, CORES_MELHORIA } from './desenho-oficina.js?v=20';
import { desenharPartida, pintarFundo, definirQualidade, iniciarSalto, definirMenosTremor } from './desenho.js?v=20';
import {
  desenharJogador, desenharInimigo, definirResolucao, TIPOS, CORES_NAVE, definirCorDaNave, corAtualDaNave,
  definirNaveDoJogador, naveAtualDoJogador,
} from './naves.js?v=20';
import { novosEfeitos, reagir, atualizarEfeitos, rastroDoMotor, chefeExplodindo, fumacaDeDano, deslocamentoDoTremor, aproximacaoDoChefe } from './efeitos.js?v=20';
import { INIMIGOS, multDaAmeaca } from './dados.js?v=20';
import {
  temSite, eu, iniciarPartida, enviarPartida, ranking, progresso, escolherNaveECor, desafio, iniciarDesafio, enviarDesafio,
  amigoEnviar,
} from './conta-ponte.js?v=20';
import { iniciarAmigos } from './amigos.js?v=20';
import { iniciarCampanha } from './tela-campanha.js?v=20';
import {
  montarPatente, montarMissoes, montarMedalhas, montarProgressoDoFim, linhaDeRanking, textoDoMeuLugar, iconeNave, faltamPontos,
} from './piloto.js?v=20';
import { NAVES, textoDoRequisito, resumoDoProgresso, progressoNovo } from './progresso.js?v=20';
import { liberarSom, tocar, vibrar, alternarEfeitos, alternarMusica, efeitosLigados, musicaLigada } from './som.js?v=20';
import { tocarMusica, pararMusica, intensidadeDaOnda } from './musica.js?v=20';
import { explodirCruzadorAoFundo, limparAcontecimentos } from './cenario.js?v=20';
import { NIVEIS, novoMedidor, contarQuadro, nivelInicial } from './qualidade.js?v=20';
import { novaMedida, contarQuadro3d, resumoDaMedida, textoDaMedida, pesadoDemais } from './3d/medida.js?v=20';

const $ = (id) => document.getElementById(id);
// Aviso anônimo para a medição do queres.games (nunca dá erro; sem o site, não faz nada). Ver CLAUDE.md.
const evento = (nome, dados) => {
  try { if (window.QG && window.QG.evento) window.QG.evento(nome, dados); } catch (e) { /* medição nunca atrapalha o jogo */ }
};
const LS_RECORDE = 'invasao_estelar_recorde';
const recordeDo = (modo) => (modo === 'recruta' ? `${LS_RECORDE}_recruta` : LS_RECORDE);
const LS_QUALIDADE = 'invasao_estelar_qualidade';
const LS_QUALIDADE_3D = 'invasao_estelar_qualidade_3d'; // o visual 3D tem a própria (não estraga a do 2D)
const LS_VISUAL = 'invasao_estelar_visual'; // '2d' quando a pessoa escolheu o visual 2D nas Opções (o padrão é o 3D)
const LS_COR = 'invasao_estelar_cor';
const LS_NAVE = 'invasao_estelar_nave';
const LS_TREMOR = 'invasao_estelar_menos_tremor';
const TELAS = [
  'tela-inicio', 'tela-ranking', 'tela-desafio', 'tela-piloto', 'tela-hangar', 'tela-opcoes', 'tela-jogo', 'tela-fim',
  'tela-amigos', 'tela-sala', 'tela-codigo', 'tela-fim-online', 'tela-campanha', 'tela-fim-missao',
];
const naveHangar = document.getElementById('nave-hangar');
const gh = naveHangar.getContext('2d');

const canvas = $('campo');
const g = canvas.getContext('2d');
const fundo = $('fundo');
const gf = fundo.getContext('2d');
const naveMenu = $('nave-menu');
const gn = naveMenu.getContext('2d');

let partida = null; // estado do motor
let efeitos = novosEfeitos();
let partidaServidor = null; // id da partida no servidor (só se a pessoa estiver logada)
// null | 'sem-site' (jogo fora do queres.games) | 'sem-servidor' (sem conexão agora) | 'convidado' (jogando sem conta)
// | 'recruta' (o Recruta não vale ranking)
let semRanking = null;
let modoAtual = 'normal'; // 'normal' ou 'recruta'
let parada = 0; // segundos de pausa curtinha num impacto grande (o jogo para, os efeitos continuam)
let rodando = false;
let pausado = false;
let ultimoQuadro = 0;
const relogio = { sobra: 0 }; // tempo que ainda falta andar, em passos fixos de L.PASSO (ver avancar, em motor.js)
let estadoConta = null; // { logado, apelido } ou null (sem servidor)
let progressoConta = null; // patente, medalhas, missões e naves da conta (do servidor), ou null sem conta
let desafioAtual = null; // { dia, semente, oficial } quando a partida é o desafio do dia (ou o treino dele)
let codigoAtual = null; // { codigo, partida } quando a partida é um desafio por código (de um amigo)
let online = null; // partida online (duelo ou esquadrão) rodando: { tocarPausa }
let missaoAtual = null; // a missão da campanha que está sendo jogada (0 a 19), ou null fora da campanha (etapa F)
let fimDaMissaoEm = 0; // missão cumprida: quando foi (a tela das estrelas espera a última explosão)
// Visual 3D (plano 3D, PLANO-3D.md): o padrão desde a etapa C (issue #33), em aparelho com WebGL 2. O 2D continua de
// reserva (aparelho sem 3D, ou quem escolhe "Visual: 2D" nas Opções) e no duelo e no esquadrão, por enquanto.
const temWebGL2 = () => typeof window.WebGL2RenderingContext !== 'undefined';
let visual3d = temWebGL2() && lerTexto(LS_VISUAL) !== '2d'; // a escolha da pessoa (Opções)
let carregando3d = null; // o carregamento do Three.js e da camada 3D (uma vez só): promessa de true (pronto) ou false
let camada3d = null; // a camada 3D (src/3d/tres.js)
let modo3d = false; // a partida atual é desenhada em 3D
let medida3d = null; // quadros por segundo da partida em 3D
const mostrarQps = new URLSearchParams(window.location.search).has('qps'); // ?qps: os quadros por segundo na tela
let desafioDoDia = null; // a situação do desafio de hoje (do servidor)
let escopoDesafio = 'dia';
let escopoRanking = 'geral';
const teclas = { esq: false, dir: false };
const toques = new Map(); // pointerId -> -1 (esquerda) ou 1 (direita)

/* ---------- utilidades ---------- */
function mostrar(id) {
  for (const t of TELAS) $(t).hidden = t !== id;
}

function lerRecorde(modo) {
  try { return Number(localStorage.getItem(recordeDo(modo))) || 0; } catch (e) { return 0; }
}
function guardarRecorde(modo, pontos) {
  try { localStorage.setItem(recordeDo(modo), String(pontos)); } catch (e) { /* sem armazenamento */ }
}

function lerTexto(chave) {
  try { return localStorage.getItem(chave); } catch (e) { return null; }
}
function guardarTexto(chave, valor) {
  try { localStorage.setItem(chave, valor); } catch (e) { /* sem armazenamento */ }
}

/* ---------- menos tremor (acessibilidade): sem balanço de tela nem clarões fortes ---------- */
function reduzirMovimentoDoSistema() {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
}
let menosTremor = lerTexto(LS_TREMOR) ? lerTexto(LS_TREMOR) === 'sim' : reduzirMovimentoDoSistema();
function aplicarTremor() {
  definirMenosTremor(menosTremor);
  efeitos.tremorMax = menosTremor ? 0 : 1;
  if (camada3d) camada3d.definirMenosTremor(menosTremor);
}

/* ---------- qualidade automática (qualidade.js) ---------- */
function lerQualidade(chave = LS_QUALIDADE) {
  try { return localStorage.getItem(chave); } catch (e) { return null; }
}
function guardarQualidade(nivel) {
  try { localStorage.setItem(modo3d ? LS_QUALIDADE_3D : LS_QUALIDADE, String(nivel)); } catch (e) { /* sem armazenamento */ }
}
// Começa um nível melhor que o guardado: se o celular só estava ocupado, o jogo volta a ficar bonito.
// O visual 3D mede à parte (medidor3d); `medidor` é o da partida que está rodando.
const medidor2d = novoMedidor(nivelInicial(lerQualidade()));
let medidor3d = null;
let medidor = medidor2d;
function aplicarQualidade() {
  const q = NIVEIS[medidor.nivel];
  definirQualidade(q);
  efeitos.fator = q.particulas;
}

function elemento(tag, attrs = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v);
  }
  n.append(...filhos);
  return n;
}

/* ---------- tamanho das telas ---------- */
// O campo do jogo é sempre 360 x 640. A tela inteira é usada: o que sobra acima e abaixo (celular comprido)
// mostra mais cenário; o que sobra dos lados (computador) fica escuro.
const vista = { escala: 1, ex: 0, ey: 0, topo: 0 };
const CENARIO_DO_MENU = 1;
let cenarioDoMenu = CENARIO_DO_MENU; // na campanha, o fundo do menu mostra o planeta da missão

function medirVista() {
  const larg = window.innerWidth;
  const alt = window.innerHeight;
  vista.escala = Math.min(larg / L.LARGURA, alt / L.ALTURA);
  vista.ex = (larg / vista.escala - L.LARGURA) / 2;
  vista.ey = (alt / vista.escala - L.ALTURA) / 2;
  // área do topo que o celular reserva (entalhe, barra): o painel fica abaixo dela
  vista.topo = $('sonda-topo').offsetHeight / vista.escala;
}

function ajustarTela(tela, contexto, densidadeMax) {
  const dpr = Math.min(densidadeMax, window.devicePixelRatio || 1);
  tela.width = Math.round(window.innerWidth * dpr);
  tela.height = Math.round(window.innerHeight * dpr);
  const e = vista.escala * dpr;
  contexto.setTransform(e, 0, 0, e, vista.ex * e, vista.ey * e);
  return e;
}

function ajustarCanvas() {
  medirVista();
  definirResolucao(ajustarTela(canvas, g, NIVEIS[medidor.nivel].densidade));
  if (modo3d && camada3d) camada3d.ajustar(vista, medidor.nivel);
}

function ajustarFundo() {
  medirVista();
  ajustarTela(fundo, gf, Math.min(1.5, NIVEIS[medidor.nivel].densidade));
}

function ajustarMenu() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const caixa = naveMenu.getBoundingClientRect();
  naveMenu.width = Math.max(1, Math.round(caixa.width * dpr));
  naveMenu.height = Math.max(1, Math.round(caixa.height * dpr));
  const escala = naveMenu.width / 200;
  gn.setTransform(escala, 0, 0, escala, 0, 0);
  definirResolucao(Math.max(escala * 1.6, 2));
}

/* ---------- fundo animado dos menus ---------- */
let menuRodando = false;
let menuInicio = 0;
function quadroMenu(t) {
  if (!menuRodando) return;
  if (!menuInicio) menuInicio = t;
  const s = (t - menuInicio) / 1000;
  pintarFundo(gf, s, vista, cenarioDoMenu, 0.5);
  // nos menus o cenário fica mais apagado, para o texto e os botões lerem bem
  gf.fillStyle = 'rgba(2,3,12,.45)';
  gf.fillRect(-vista.ex, -vista.ey, L.LARGURA + 2 * vista.ex, L.ALTURA + 2 * vista.ey);
  if (!$('tela-inicio').hidden) {
    gn.clearRect(0, 0, 200, 163);
    desenharJogador(gn, 100, 74 + Math.sin(s * 2) * 4, s, Math.sin(s * 1.3) * 90, 1.7);
  }
  if (!$('tela-hangar').hidden) desenharNaveGirando(s);
  requestAnimationFrame(quadroMenu);
}
function ligarMenu() {
  if (menuRodando) return;
  menuRodando = true;
  menuInicio = 0;
  requestAnimationFrame(quadroMenu);
}
function desligarMenu() {
  menuRodando = false;
}

/* ---------- entrada ---------- */
function ladoDoToque(e) {
  return e.clientX < window.innerWidth / 2 ? -1 : 1;
}

function direcaoDaEntrada() {
  let d = 0;
  for (const v of toques.values()) d += v;
  if (teclas.esq) d -= 1;
  if (teclas.dir) d += 1;
  return L.clamp(d, -1, 1);
}

// o toque no botão de pausa do painel não vale como movimento
function noBotaoDePausa(e) {
  // o painel fica no topo da tela: a posição do toque é medida a partir dele
  const x = e.clientX / vista.escala - vista.ex;
  const y = e.clientY / vista.escala - vista.topo;
  const a = L.AREA_PAUSA;
  return x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!rodando && !online) return;
  e.preventDefault();
  liberarSom();
  if (noBotaoDePausa(e)) {
    if (online) online.tocarPausa(); // no online a partida não para: o botão pergunta se quer sair
    else alternarPausa();
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  toques.set(e.pointerId, ladoDoToque(e));
});
for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(tipo, (e) => toques.delete(e.pointerId));
}

const TECLAS_ESQ = ['ArrowLeft', 'KeyA'];
const TECLAS_DIR = ['ArrowRight', 'KeyD'];
window.addEventListener('keydown', (e) => {
  if (!rodando && !online) return;
  if (TECLAS_ESQ.includes(e.code)) { teclas.esq = true; e.preventDefault(); }
  if (TECLAS_DIR.includes(e.code)) { teclas.dir = true; e.preventDefault(); }
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (online) online.tocarPausa();
    else alternarPausa();
  }
  // na oficina, as teclas 1, 2 e 3 escolhem o cartão
  const opcao = Math.max(['Digit1', 'Digit2', 'Digit3'].indexOf(e.code), ['Numpad1', 'Numpad2', 'Numpad3'].indexOf(e.code));
  if (opcao >= 0 && oficinaAberta && !pausado) {
    const b = $('oficina-cartoes').children[opcao];
    if (b && !b.disabled) b.click();
  }
});
window.addEventListener('keyup', (e) => {
  if (TECLAS_ESQ.includes(e.code)) teclas.esq = false;
  if (TECLAS_DIR.includes(e.code)) teclas.dir = false;
});
document.addEventListener('visibilitychange', () => {
  if (online) amigos.visibilidade(document.hidden);
  else if (document.hidden && rodando && !pausado) alternarPausa();
});
window.addEventListener('resize', () => {
  ajustarFundo();
  if (rodando || online) ajustarCanvas();
  else ajustarMenu();
});

/* ---------- laço do jogo ---------- */
const SONS = {
  tiro: 'tiro', explosao: 'explosao', perdeu: 'perdeu', fase: 'fase', vida: 'vida',
  escudo_gasto: 'escudo', escudo_quebrou: 'vidro', dano: 'dano', furia: 'furia', bomba: 'bomba',
  raio: 'raio', teia: 'teia', meteoro_passou: 'ponto', meteoro_quebrou: 'explosao', bomba_jogador: 'bombaJogador',
  fugiram: 'fugiram', casco: 'casco', parte_caiu: 'parte', chefe_derrotado: 'chefeCaiu', salto: 'salto',
  chefe_fase2: 'rugido', ameaca: 'ameaca',
  // etapa D
  mira: 'mira', travou: 'trava', carga: 'carga', protecao: 'protecao', protecao_quebrou: 'vidro', protecao_some: 'vidro',
  batedor: 'mergulho', dupla: 'dupla', raiva: 'furia', esquiva: 'esquiva', mini: 'miniChega',
  // etapa E (oficina)
  oficina: 'oficina', melhoria: 'melhoria', tiro_drone: 'tiroDrone', escudo_novo: 'escudoNovo',
  // etapa F (o Colosso Lunar)
  soco: 'soco', peito: 'peito',
};

// Música da partida: a do chefão na onda dele; nas outras, mais intensa conforme a onda.
function atualizarMusica() {
  if (!partida) return;
  if (partida.onda.especie === 'chefe') tocarMusica(partida.chefe && partida.chefe.fase2 ? 'furia' : 'chefe', 3);
  else tocarMusica('partida', intensidadeDaOnda(partida.onda));
}

function tratarEventos(t) {
  const tocados = new Set(); // o mesmo som uma vez só por quadro
  const som = (nome, arg) => {
    if (tocados.has(nome)) return;
    tocados.add(nome);
    tocar(nome, arg);
  };
  for (const ev of partida.eventos.splice(0)) {
    parada = Math.max(parada, reagir(efeitos, ev));
    if (modo3d && camada3d) camada3d.reagir(ev);
    if (SONS[ev.tipo]) som(SONS[ev.tipo]);
    if (ev.tipo === 'disparo') som('disparo', ev.tiro);
    if (ev.tipo === 'capsula') som('capsula', ev.capsula);
    if (ev.tipo === 'aviso' && ev.tiro === 'raio') som('carregando');
    if (ev.tipo === 'aviso' && ev.tiro === 'pedra') som('tremor'); // o Colosso vai jogar a chuva de pedras
    if (ev.tipo === 'mini_aviso') som('carregando');
    if (ev.tipo === 'explosao' && ev.mini) som('parte'); // o mini-chefão caiu
    if (ev.tipo === 'dano' && ev.elite) som('casco'); // a armadura da elite segurou
    if (ev.tipo === 'fase') {
      explodirCruzadorAoFundo(t); // ao fundo, um cruzador explode quando a onda acaba
      atualizarMusica();
    }
    if (ev.tipo === 'salto') iniciarSalto(t);
    if (ev.tipo === 'oficina') abrirOficinaNaTela();
    if (ev.tipo === 'melhoria') vibrar(50);
    if (ev.tipo === 'chefe_fase2') {
      atualizarMusica();
      vibrar(60);
    }
    if (ev.tipo === 'chefe_derrotado' && !partida.campanha) evento('chefe', { numero: ev.chefe + 1, resultado: 'venceu' });
    if (ev.tipo === 'missao') {
      // campanha: missão cumprida (a fanfarra no lugar da música)
      pararMusica();
      som('missao');
      vibrar([40, 60, 40]);
    }
    if (ev.tipo === 'explosao' && ev.mult >= 2) som('combo', ev.mult);
    if (ev.tipo === 'perdeu') vibrar(80);
    if (ev.tipo === 'escudo_gasto') vibrar(30);
    if (ev.tipo === 'ameaca') vibrar(40);
  }
}

function quadro(t) {
  if (!rodando) return;
  const dt = ultimoQuadro ? Math.min((t - ultimoQuadro) / 1000, 0.25) : 0;
  ultimoQuadro = t;
  let alfa = L.clamp(relogio.sobra / L.PASSO, 0, 1);
  if (!pausado) {
    if (parada > 0) {
      // pausa curtinha num impacto grande: a partida para, os efeitos continuam
      parada = Math.max(0, parada - dt);
    } else {
      // o jogo anda em passos fixos (L.PASSO): em qualquer celular, a mesma semente e os mesmos toques dão a mesma partida.
      // O desenho fica entre o passo anterior e o atual (alfa), para o movimento sair liso em qualquer tela.
      alfa = avancar(partida, relogio, dt, direcaoDaEntrada());
      tratarEventos(t / 1000);
    }
    const dtVisual = Math.min(dt, 0.05);
    atualizarEfeitos(efeitos, dtVisual);
    const c = partida.chefe;
    if (c && !c.vivo && c.morrendo > 0) chefeExplodindo(efeitos, c.x, c.y, c.id === 'nave-mae' ? 240 : 110, dtVisual);
    if (partida.estado === 'jogando') rastroDoMotor(efeitos, L.entre(partida.jxAntes, partida.jx, alfa), L.Y_JOGADOR, dtVisual);
    // inimigo ferido (aguenta 2 tiros e já levou 1) solta fumaça
    for (const n of partida.naves) if (n.vivo && !n.filhote && n.vida < INIMIGOS[n.tipo].vida) fumacaDeDano(efeitos, n.x, n.y, dtVisual);
    if (contarQuadro(medidor, dt)) {
      guardarQualidade(medidor.nivel);
      aplicarQualidade();
      ajustarCanvas();
      evento('qualidade_reduzida', { nivel: medidor.nivel });
    }
    if (modo3d) contarQuadro3d(medida3d, dt);
  }
  if (partida.oficina) {
    alfa = 1; // a partida está parada esperando a escolha: o desenho fica na posição de agora
    animarCartoes(t / 1000);
  }
  if (modo3d) {
    // o cenário, os monstros e a nave em 3D (atrás); os tiros, os efeitos e o painel no canvas 2D, por cima
    const tremor = { ...deslocamentoDoTremor(efeitos), ...aproximacaoDoChefe(partida, efeitos) };
    camada3d.desenhar(partida, t / 1000, alfa, tremor);
    desenharPartida(g, partida, efeitos, t / 1000, vista, alfa, { por3d: true, tremor });
    if (mostrarQps) desenharQps();
  } else {
    desenharPartida(g, partida, efeitos, t / 1000, vista, alfa);
  }
  if (partida.estado === 'fim') {
    // missão cumprida (campanha): a última explosão e a fanfarra antes da tela das estrelas
    if (partida.campanha && partida.campanha.venceu) {
      if (!fimDaMissaoEm) {
        fimDaMissaoEm = t;
        partida.campanha.festa = t / 1000; // a faixa "MISSÃO CUMPRIDA!" (desenho.js)
      }
      if (t - fimDaMissaoEm < 1400) {
        requestAnimationFrame(quadro);
        return;
      }
    }
    terminar();
    return;
  }
  requestAnimationFrame(quadro);
}

function alternarPausa() {
  if (!rodando) return;
  pausado = !pausado;
  if (pausado) {
    evento('partida_pausada');
    pararMusica();
  } else {
    atualizarMusica();
  }
  $('pausa').hidden = !pausado;
  ultimoQuadro = 0; // não cobra o tempo da pausa (a sobra fica: o desenho não pula ao pausar)
}

// Quadros por segundo no canto de baixo, só no 3D e só com ?qps no endereço (para testar um celular).
function desenharQps() {
  if (!medida3d.ultimo) return;
  g.save();
  g.font = '700 10px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  g.textAlign = 'right';
  g.fillStyle = 'rgba(160,190,255,.8)';
  g.fillText(`${Math.round(medida3d.ultimo)} quadros/s`, L.LARGURA - 8, L.ALTURA + vista.ey - 10);
  g.restore();
}

// Carrega o Three.js e a camada 3D uma vez só (quem joga no visual 2D não baixa nada disso). Começa logo que o jogo
// abre (precarregar3d), para estar pronto quando a pessoa tocar em Jogar. Se não der (aparelho sem 3D, erro), o jogo
// segue em 2D e o erro continua aparecendo para a medição do site.
function carregar3d() {
  if (!carregando3d) {
    carregando3d = (async () => {
      try {
        const m = await import('./3d/tres.js?v=20');
        medidor3d = novoMedidor(nivelInicial(lerQualidade(LS_QUALIDADE_3D)));
        camada3d = m.criarCamada3d($('campo3d'), { nivel: medidor3d.nivel });
        if (camada3d) {
          aplicarTremor();
          await camada3d.preparar(corAtualDaNave(), naveAtualDoJogador());
        }
      } catch (erro) {
        camada3d = null;
        relatarErro(erro);
      }
      return Boolean(camada3d);
    })();
  }
  return carregando3d;
}
function precarregar3d() {
  if (visual3d) carregar3d();
}
// Um erro que não pode parar o jogo, mas que precisa continuar aparecendo (e ser registrado pela medição do site).
function relatarErro(erro) {
  if (typeof window.reportError === 'function') window.reportError(erro);
  else setTimeout(() => { throw erro; });
}

// A partida usa o 3D? Espera o carregamento (só demora na primeira vez, se a pessoa tocar em Jogar muito rápido).
async function prepararVisual() {
  if (!visual3d) return false;
  if (camada3d) return true;
  const aviso = $('aviso-inicio');
  aviso.textContent = 'Carregando o 3D...';
  const ok = await carregar3d();
  aviso.textContent = ok ? '' : 'Este aparelho não conseguiu abrir o 3D: o jogo vai em 2D.';
  return ok;
}

// Começa uma partida (normal, Recruta, desafio do dia, treino ou desafio por código): em 3D, se o visual 3D estiver
// escolhido e pronto; senão, em 2D. O motor é o mesmo nos dois: o ranking, os desafios e os recordes valem igual.
let comecando = false; // evita duas partidas com dois toques enquanto o 3D carrega
async function comecarPartida({ semente, rotulo = '', missao = null } = {}) {
  if (comecando) return;
  comecando = true;
  let usar3d;
  try {
    usar3d = await prepararVisual();
  } finally {
    comecando = false;
  }
  modo3d = usar3d;
  medidor = modo3d ? medidor3d : medidor2d;
  $('campo3d').hidden = !modo3d;
  missaoAtual = missao;
  fimDaMissaoEm = 0;
  partida = novaPartida({ modo: modoAtual, nave: naveAtualDoJogador(), semente, rotulo, missao });
  const modo = codigoAtual ? 'amigo' : desafioAtual ? (desafioAtual.oficial ? 'desafio' : 'treino') : modoAtual;
  const comConta = partidaServidor || codigoAtual || (desafioAtual && desafioAtual.oficial);
  // as partidas da campanha ficam fora destes números (a medição conta os botões do mapa)
  if (missao === null) evento('partida_iniciada', { modo, conta: comConta ? 'sim' : 'nao' });
  $('btn-sair').textContent = missao === null ? 'Sair para o início' : 'Sair para o mapa';
  parada = 0;
  efeitos = novosEfeitos();
  efeitos.pedacos3d = modo3d;
  if (modo3d) {
    camada3d.comecar(corAtualDaNave(), naveAtualDoJogador());
    medida3d = novaMedida();
  }
  aplicarQualidade();
  aplicarTremor();
  limparAcontecimentos();
  atualizarMusica();
  desligarMenu();
  mostrar('tela-jogo');
  ajustarCanvas();
  rodando = true;
  pausado = false;
  $('pausa').hidden = true;
  fecharOficina();
  ultimoQuadro = 0;
  relogio.sobra = 0;
  toques.clear();
  requestAnimationFrame(quadro);
}

/* ---------- oficina (etapa E, issue #35) ---------- */
// Depois do chefão, a partida para (motor.js) e aparecem 3 cartões: cada um com o desenho, o nome, o que faz e o
// nível. Os cartões ficam travados por um instante, para quem estava segurando a tela (movendo a nave) não escolher
// sem querer. O nome de cada cartão para a medição do site é `data-melhoria` (sem dado de ninguém).
let oficinaAberta = false;
let cartoesTravados = null;
const TRAVA_DOS_CARTOES_MS = 700;

function cartaoDeMelhoria(id, i) {
  const m = melhoriaPorId(id);
  const nivel = (partida.melhorias[id] || 0) + 1;
  const tela = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  tela.width = Math.round(64 * dpr);
  tela.height = Math.round(64 * dpr);
  tela.setAttribute('aria-hidden', 'true');
  const texto = m.textos[Math.min(nivel, m.textos.length) - 1];
  const selo = m.max === 0 ? '' : nivel > 1 ? `Nível ${nivel}` : 'Nova';
  const b = elemento('button', { type: 'button', class: 'cartao-melhoria', 'data-melhoria': id },
    tela, elemento('b', { text: m.nome }), elemento('small', { text: texto }), elemento('span', { class: 'cartao-nivel', text: selo }));
  const cor = CORES_MELHORIA[id] || '#5ef2ff';
  b.style.setProperty('--cor', cor);
  b.style.setProperty('--brilho', `rgba(${parseInt(cor.slice(1, 3), 16)},${parseInt(cor.slice(3, 5), 16)},${parseInt(cor.slice(5, 7), 16)},.32)`);
  b.style.animationDelay = `${i * 0.08}s`;
  b.disabled = true;
  b.addEventListener('click', () => escolherNaTela(i));
  return b;
}

function animarCartoes(t) {
  if (!oficinaAberta) return;
  for (const b of $('oficina-cartoes').children) {
    const tela = b.querySelector('canvas');
    const gi = tela.getContext('2d');
    const k = tela.width / 64;
    gi.setTransform(k, 0, 0, k, 0, 0);
    gi.clearRect(0, 0, 64, 64);
    gi.translate(32, 32);
    desenharIconeMelhoria(gi, b.dataset.melhoria, t, 56);
  }
}

function abrirOficinaNaTela() {
  if (!partida || !partida.oficina) return;
  oficinaAberta = true;
  toques.clear(); // quem estava segurando a tela solta a nave
  teclas.esq = false;
  teclas.dir = false;
  const caixa = $('oficina-cartoes');
  caixa.replaceChildren(...partida.oficina.opcoes.map((id, i) => cartaoDeMelhoria(id, i)));
  $('oficina').hidden = false;
  animarCartoes(performance.now() / 1000);
  clearTimeout(cartoesTravados);
  cartoesTravados = setTimeout(() => {
    for (const b of caixa.children) b.disabled = false;
    const primeiro = caixa.children[0];
    if (primeiro && document.activeElement === document.body) primeiro.focus({ preventScroll: true });
  }, TRAVA_DOS_CARTOES_MS);
}

function fecharOficina() {
  oficinaAberta = false;
  clearTimeout(cartoesTravados);
  $('oficina').hidden = true;
  $('oficina-cartoes').replaceChildren();
}

function escolherNaTela(i) {
  if (!oficinaAberta || !partida || !partida.oficina || pausado) return;
  if (!escolherNaOficina(partida, i)) return;
  fecharOficina(); // a melhoria e o salto aparecem no próximo quadro (eventos do motor)
  ultimoQuadro = 0;
}

async function terminar() {
  rodando = false;
  toques.clear();
  if (partida.campanha) {
    terminarMissao();
    return;
  }
  tocar('fim');
  vibrar(200);
  const res = resultado(partida);
  const est = estatisticas(partida);
  const ameaca = partida.ameaca || 0; // a ameaça só sobe: a do fim é a maior da partida
  const melhorias = { ...(partida.melhorias || {}) };
  fecharOficina();
  evento('partida_terminada', { onda: res.fase });
  if (partida.onda.especie === 'chefe') evento('chefe', { numero: partida.onda.chefe + 1, resultado: 'perdeu' });
  pararMusica();
  partida = null;
  mostrar('tela-fim');
  ligarMenu();
  $('fim-pontos').textContent = String(res.pontos);
  const partes = [`${res.naves} ${res.naves === 1 ? 'nave derrubada' : 'naves derrubadas'}`];
  if (est.meteoros) partes.push(`${est.meteoros} ${est.meteoros === 1 ? 'meteoro desviado' : 'meteoros desviados'}`);
  if (est.capsulas) partes.push(`${est.capsulas} ${est.capsulas === 1 ? 'cápsula' : 'cápsulas'}`);
  if (ameaca) partes.push(`ameaça ${ameaca} (pontos ×${multDaAmeaca(ameaca).toFixed(1).replace('.', ',')})`.replace(/ /g, '\u00a0')); // sem quebrar a linha no meio
  $('fim-detalhe').textContent = partes.join(' · ');
  // 3D pesado demais neste aparelho (mesmo na qualidade mais baixa): sugere o visual 2D. Com ?qps, a medida inteira.
  const medida = modo3d ? resumoDaMedida(medida3d) : null;
  const pesado = Boolean(medida && pesadoDemais(medida, medidor.nivel));
  $('fim-3d').hidden = !(pesado || (medida && mostrarQps));
  $('fim-3d').textContent = !medida ? '' : mostrarQps ? textoDaMedida(medida, medidor.nivel)
    : 'O 3D ficou pesado neste aparelho. Se o jogo travou, escolha "Visual: 2D" nas Opções.';
  const recorde = lerRecorde(modoAtual);
  const novoRecorde = res.pontos > recorde && res.pontos > 0;
  if (novoRecorde) guardarRecorde(modoAtual, res.pontos);
  $('fim-recorde').textContent = `${modoAtual === 'recruta' ? 'Recorde do Recruta' : 'Recorde'} neste aparelho: ${Math.max(recorde, res.pontos)}`;
  mostrarEstatisticas(res, est, novoRecorde);
  mostrarMelhorias(melhorias);

  const aviso = $('fim-ranking');
  $('fim-progresso').hidden = true;
  $('btn-placar-codigo').hidden = !codigoAtual;
  $('fim-convite').hidden = semRanking !== 'convidado';
  $('btn-entrar-fim').hidden = false;
  $('fim-convite-texto').textContent = 'Sem conta, este recorde fica só neste aparelho. Entre na conta para aparecer no ranking, ganhar patente, medalhas, missões e naves novas.';
  const desafioOficial = desafioAtual && desafioAtual.oficial;
  if (codigoAtual && codigoAtual.partida) {
    // desafio por código: cada partida conta (vale a melhor de cada piloto)
    const { codigo, partida: id } = codigoAtual;
    codigoAtual = { codigo, partida: null };
    aviso.textContent = 'Salvando no placar do código...';
    const r = await amigoEnviar(id, res, est, est.nave);
    if (r.ok) {
      aviso.textContent = `Desafio ${codigo}: ${r.posicao}º de ${r.total}${r.faltam ? ` · ${faltamPontos(r.faltam, r.posicao - 1)}` : ''}`;
      evento('online', { modo: 'amigo', resultado: r.posicao === 1 ? 'venceu' : 'perdeu' });
      mostrarProgresso(r.progresso);
    } else {
      aviso.textContent = `Não deu para salvar no placar do código: ${r.erro}.`;
    }
  } else if (desafioOficial) {
    const { dia } = desafioAtual;
    desafioAtual = { ...desafioAtual, oficial: false }; // a tentativa vale uma vez; "jogar de novo" vira treino
    aviso.textContent = 'Salvando o desafio...';
    const r = await enviarDesafio(dia, res, est, est.nave);
    if (r.ok) {
      aviso.textContent = `Desafio de hoje: ${r.posicao}º de ${r.total}${r.faltam ? ` · ${faltamPontos(r.faltam, r.posicao - 1)}` : ''}`;
      mostrarProgresso(r.progresso);
    } else {
      aviso.textContent = `Não deu para salvar o desafio: ${r.erro}.`;
    }
  } else if (desafioAtual) {
    aviso.textContent = 'Treino do desafio: não vale ranking.';
  } else if (partidaServidor) {
    const id = partidaServidor;
    partidaServidor = null;
    aviso.textContent = 'Salvando no ranking...';
    const r = await enviarPartida(id, res, est, est.nave);
    if (r.ok) {
      const partes = [];
      if (r.geral.posicao) partes.push(`Geral: ${r.geral.posicao}º de ${r.geral.total}`);
      if (r.mes.posicao) partes.push(`Do mês: ${r.mes.posicao}º de ${r.mes.total}`);
      if (r.geral.faltam) partes.push(faltamPontos(r.geral.faltam, r.geral.posicao - 1));
      aviso.textContent = partes.length ? partes.join(' · ') : 'Salvo no ranking.';
      mostrarProgresso(r.progresso);
    } else {
      aviso.textContent = `Não deu para salvar no ranking: ${r.erro}.`;
    }
  } else if (semRanking === 'sem-servidor') {
    aviso.textContent = 'Sem conexão com o ranking. Esta partida não foi salva lá.';
  } else if (semRanking === 'recruta') {
    aviso.textContent = temSite() ? 'O Recruta é para treinar: não vale ranking.' : '';
  } else {
    aviso.textContent = '';
  }
}

// Tela do fim: as melhorias da oficina que a nave teve (com o nível, ou quantas naves extras).
function mostrarMelhorias(melhorias) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const itens = Object.entries(melhorias).filter(([, n]) => n > 0).map(([id, n]) => {
    const tela = document.createElement('canvas');
    tela.width = Math.round(30 * dpr);
    tela.height = Math.round(30 * dpr);
    const gi = tela.getContext('2d');
    gi.scale(dpr, dpr);
    gi.translate(15, 15);
    desenharIconeMelhoria(gi, id, 0, 28, { halo: false });
    const m = melhoriaPorId(id);
    const quanto = m.max === 0 ? (n > 1 ? ` ×${n}` : '') : n > 1 ? ` ${n}` : '';
    return elemento('div', { class: 'melhoria-fim', title: m.nome }, tela, elemento('span', { text: `${m.nome}${quanto}` }));
  });
  $('fim-oficina').replaceChildren(...itens);
  $('fim-oficina').hidden = itens.length === 0;
}

// Experiência, patente, medalhas novas e missões que completaram nesta partida.
function mostrarProgresso(prog) {
  if (!prog) return;
  montarProgressoDoFim($('fim-progresso'), prog);
  progressoConta = prog.resumo;
  prog.missoes.forEach((i) => evento('missao_concluida', { numero: i + 1 }));
  atualizarHangar();
}

// Tela de resultado: onda, maior combo, precisão e os inimigos derrubados de cada tipo.
function caixaDeNumero(rotulo, valor) {
  return elemento('div', { class: 'numero' }, elemento('span', { class: 'valor', text: valor }), elemento('span', { class: 'rotulo', text: rotulo }));
}

function iconeInimigo(tipo, quantos) {
  const tela = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  tela.width = Math.round(44 * dpr);
  tela.height = Math.round(36 * dpr);
  const gi = tela.getContext('2d');
  gi.scale(dpr, dpr);
  gi.translate(22, 18);
  desenharInimigo(gi, tipo, 0, 0.5);
  return elemento('div', { class: 'inimigo-fim', title: TIPOS[tipo].nome }, tela, elemento('span', { text: `×${quantos}` }));
}

function mostrarEstatisticas(res, est, novoRecorde) {
  $('fim-novo-recorde').hidden = !novoRecorde;
  $('fim-stats').replaceChildren(
    caixaDeNumero('onda', String(res.fase)),
    caixaDeNumero('maior combo', `×${est.maiorCombo}`),
    caixaDeNumero('precisão', `${est.precisao}%`),
  );
  const inimigos = est.porTipo.map((n, tipo) => (n ? iconeInimigo(tipo, n) : null)).filter(Boolean);
  $('fim-inimigos').replaceChildren(...inimigos);
  $('fim-inimigos').hidden = inimigos.length === 0;
}

/* ---------- início, ranking e conta ---------- */
function atualizarBotoesDeConta() {
  const servidor = estadoConta !== null;
  $('btn-conta').hidden = !servidor;
  $('btn-ranking').hidden = !servidor;
  $('btn-desafio').hidden = !servidor;
  $('btn-amigos').hidden = !servidor;
  $('btn-piloto').hidden = !servidor;
  $('dica-conta').hidden = !servidor || estadoConta.logado;
  if (servidor) $('btn-conta').textContent = estadoConta.logado ? `Perfil: ${estadoConta.apelido}` : 'Entrar';
}

// No fim de uma partida sem conta: entrar (ou criar a conta) para a próxima valer no ranking.
async function entrarDepoisDaPartida() {
  const r = await window.QGConta.entrar();
  if (!r) return;
  estadoConta = await eu() || { logado: true, apelido: r.apelido };
  atualizarBotoesDeConta();
  carregarProgresso();
  $('btn-entrar-fim').hidden = true;
  $('fim-convite-texto').textContent = `Pronto, você entrou como ${r.apelido}. A próxima partida já vale para o ranking, a patente e as missões.`;
}

function abrirInicio() {
  cenarioDoMenu = CENARIO_DO_MENU;
  modo3d = false; // os menus são 2D: a qualidade volta a ser a do 2D até a próxima partida
  medidor = medidor2d;
  mostrar('tela-inicio');
  ajustarMenu();
  ligarMenu();
  tocarMusica('menu', 0);
}

/* ---------- progresso da conta (patente, medalhas, missões, naves) ---------- */
const logado = () => Boolean(estadoConta && estadoConta.logado);
const navesLiberadas = () => (progressoConta ? progressoConta.naves : ['padrao']);

// Lê o progresso da conta. A nave e a cor escolhidas antes de entrar (se liberadas) vão para a conta.
async function carregarProgresso() {
  progressoConta = logado() ? await progresso() : null;
  const p = progressoConta;
  if (p) {
    const local = lerTexto(LS_NAVE);
    if (local && local !== p.nave && p.naves.includes(local)) escolherNaveECor({ nave: local });
    else definirNaveDoJogador(p.nave);
    const cor = lerTexto(LS_COR);
    if (cor && cor !== p.cor) escolherNaveECor({ cor });
    else definirCorDaNave(p.cor);
  }
  // sem conta, só a nave inicial e as cores que não são de conta
  if (!navesLiberadas().includes(naveAtualDoJogador())) definirNaveDoJogador('padrao');
  const cor = CORES_NAVE.find((c) => c.id === corAtualDaNave());
  if (!corLiberada(cor)) definirCorDaNave('azul');
  atualizarHangar();
}

/* ---------- hangar: a nave girando, as naves e a cor ---------- */
function corLiberada(cor) {
  return !cor.conta || logado();
}

function montarHangar() {
  $('naves-do-hangar').replaceChildren(...NAVES.map((nave) => {
    const b = elemento('button', { class: 'nave-opcao', type: 'button', role: 'radio', 'data-nave': nave.id, 'aria-label': nave.nome });
    b.append(iconeNave(nave.id, 34), elemento('span', { text: nave.nome }));
    b.addEventListener('click', () => escolherNave(nave.id));
    return b;
  }));
  const lista = $('cores-da-nave');
  lista.replaceChildren(...CORES_NAVE.map((cor) => {
    const b = elemento('button', { class: 'cor', type: 'button', role: 'radio', 'data-cor': cor.id, 'aria-label': cor.nome });
    b.style.setProperty('--cor', `linear-gradient(135deg, ${cor.asa[0]}, ${cor.asa[1]} 60%, ${cor.faixa})`);
    b.addEventListener('click', () => escolherCor(cor.id));
    return b;
  }));
  atualizarHangar();
}

function atualizarHangar() {
  const naveAtual = naveAtualDoJogador();
  const liberadas = navesLiberadas();
  for (const b of document.querySelectorAll('.nave-opcao')) {
    b.setAttribute('aria-checked', String(b.dataset.nave === naveAtual));
    b.disabled = !liberadas.includes(b.dataset.nave);
  }
  const nave = NAVES.find((n) => n.id === naveAtual);
  const bloqueadas = NAVES.filter((n) => !liberadas.includes(n.id));
  $('traco-da-nave').textContent = `${nave.nome}: ${nave.traco.toLowerCase()}.`
    + (bloqueadas.length ? ` ${logado() ? 'Para liberar' : 'Com conta, dá para liberar'}: ${bloqueadas.map((n) => `${n.nome} (${textoDoRequisito(n)})`).join(', ')}.` : '');
  const atual = corAtualDaNave();
  for (const b of document.querySelectorAll('.cor')) {
    const cor = CORES_NAVE.find((c) => c.id === b.dataset.cor);
    b.setAttribute('aria-checked', String(cor.id === atual));
    b.disabled = !corLiberada(cor);
  }
  $('nome-da-cor').textContent = CORES_NAVE.find((c) => c.id === atual).nome;
  const dourada = CORES_NAVE.find((c) => c.conta);
  $('dica-hangar').textContent = corLiberada(dourada)
    ? `A cor ${dourada.nome.toLowerCase()} é um presente para quem tem conta.`
    : `A cor ${dourada.nome.toLowerCase()} é para quem entra na conta do site.`;
}

function escolherCor(id) {
  const cor = CORES_NAVE.find((c) => c.id === id);
  if (!cor || !corLiberada(cor)) return;
  definirCorDaNave(id);
  guardarTexto(LS_COR, id);
  if (logado()) escolherNaveECor({ cor: id });
  tocar('capsula', 'duplo');
  atualizarHangar();
}

function escolherNave(id) {
  if (!navesLiberadas().includes(id)) return;
  definirNaveDoJogador(id);
  guardarTexto(LS_NAVE, id);
  if (logado()) escolherNaveECor({ nave: id });
  tocar('capsula', 'escudo');
  atualizarHangar();
}

/* ---------- tela do piloto: patente, missões da semana e medalhas ---------- */
async function abrirPiloto() {
  mostrar('tela-piloto');
  ligarMenu();
  $('status-piloto').textContent = 'Carregando...';
  await carregarProgresso();
  const resumo = progressoConta || { ...resumoDoProgresso(progressoNovo()), medalhas: [] };
  montarPatente($('piloto-patente'), resumo);
  montarMissoes($('piloto-missoes'), resumo);
  montarMedalhas($('piloto-medalhas'), resumo);
  $('status-piloto').textContent = progressoConta ? '' : 'Entre na conta para ganhar experiência, patente, medalhas, missões e naves novas.';
}

/* ---------- desafio do dia ---------- */
const formatarDia = (dia) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
function formatarEspera(ms) {
  const min = Math.max(1, Math.round(ms / 60000));
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
}

async function abrirDesafio(escopo = escopoDesafio) {
  escopoDesafio = escopo;
  mostrar('tela-desafio');
  ligarMenu();
  for (const b of document.querySelectorAll('[data-desafio]')) b.classList.toggle('on', b.dataset.desafio === escopo);
  const situacao = $('desafio-situacao');
  situacao.textContent = 'Carregando...';
  $('lista-desafio').replaceChildren();
  $('status-desafio').textContent = '';
  const d = await desafio(escopo);
  if (escopo !== escopoDesafio) return;
  $('btn-jogar-desafio').hidden = true;
  $('btn-treinar-desafio').hidden = true;
  if (!d) {
    situacao.textContent = 'O desafio está indisponível agora.';
    return;
  }
  desafioDoDia = d;
  $('desafio-dia').textContent = `Desafio de ${formatarDia(d.dia)} · o próximo começa em ${formatarEspera(d.proximoEm)}`;
  if (!logado()) {
    situacao.textContent = 'Todo mundo joga as mesmas ondas hoje. Entre na conta para jogar: uma tentativa vale ranking, e depois dá para treinar à vontade.';
    $('btn-jogar-desafio').hidden = false;
    $('btn-jogar-desafio').textContent = 'Entrar e jogar';
  } else if (!d.jogou) {
    situacao.textContent = 'Todo mundo joga as mesmas ondas hoje. Você tem uma tentativa que vale ranking; depois dá para treinar à vontade.';
    $('btn-jogar-desafio').hidden = false;
    $('btn-jogar-desafio').textContent = 'Jogar o desafio';
  } else if (d.resultado) {
    situacao.textContent = `Hoje você fez ${d.resultado.pontos.toLocaleString('pt-BR')} pontos (onda ${d.resultado.fase}). Agora é treino à vontade.`;
    $('btn-treinar-desafio').hidden = !d.semente;
  } else {
    situacao.textContent = 'Sua tentativa de hoje começou e não terminou. Dá para treinar à vontade; amanhã tem outro desafio.';
    $('btn-treinar-desafio').hidden = !d.semente;
  }
  const rotuloFase = escopo === 'mes' ? (i) => `${i.dias} ${i.dias === 1 ? 'dia' : 'dias'}` : (i) => `onda ${i.fase}`;
  const lista = $('lista-desafio');
  lista.replaceChildren(...d.top.map((i) => linhaDeRanking(i, { eu: Boolean(d.eu && i.posicao === d.eu.posicao), rotuloFase })));
  if (d.eu && d.eu.posicao > d.top.length) lista.append(elemento('li', { class: 'separador', text: '···' }), linhaDeRanking(d.eu, { eu: true, rotuloFase }));
  $('status-desafio').textContent = d.total
    ? `${d.total} ${d.total === 1 ? 'piloto' : 'pilotos'} ${escopo === 'mes' ? 'neste mês (pontos por posição de cada dia)' : 'hoje'}`
    : `Ninguém jogou ${escopo === 'mes' ? 'neste mês' : 'hoje'} ainda.`;
}

async function jogarDesafio() {
  liberarSom();
  if (!logado()) {
    const r = await window.QGConta.entrar();
    if (!r) return;
    estadoConta = await eu() || { logado: true, apelido: r.apelido };
    atualizarBotoesDeConta();
    await carregarProgresso();
    abrirDesafio('dia');
    return;
  }
  const d = await iniciarDesafio();
  if (d.erro) {
    $('desafio-situacao').textContent = `${d.erro[0].toUpperCase()}${d.erro.slice(1)}.`;
    return;
  }
  desafioAtual = { dia: d.dia, semente: d.semente, oficial: true };
  desafioDoDia = { ...(desafioDoDia || {}), dia: d.dia, semente: d.semente, jogou: true };
  codigoAtual = null;
  modoAtual = 'normal';
  partidaServidor = null;
  semRanking = null;
  evento('desafio_dia');
  comecarPartida({ semente: d.semente, rotulo: 'DESAFIO' });
}

function treinarDesafio() {
  if (!desafioDoDia || !desafioDoDia.semente) return;
  liberarSom();
  desafioAtual = { dia: desafioDoDia.dia, semente: desafioDoDia.semente, oficial: false };
  codigoAtual = null;
  modoAtual = 'normal';
  partidaServidor = null;
  semRanking = 'treino';
  comecarPartida({ semente: desafioDoDia.semente, rotulo: 'TREINO' });
}

function ajustarHangar() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const caixa = naveHangar.getBoundingClientRect();
  naveHangar.width = Math.max(1, Math.round(caixa.width * dpr));
  naveHangar.height = Math.max(1, Math.round(caixa.height * dpr));
  const escala = naveHangar.width / 200;
  gh.setTransform(escala, 0, 0, escala, 0, 0);
  definirResolucao(Math.max(escala * 2.2, 2));
}

// Gira em volta do próprio eixo, como num toca-discos: a largura encolhe e cresce.
function desenharNaveGirando(s) {
  gh.clearRect(0, 0, 200, 200);
  const giro = Math.cos(s * 1.4);
  gh.save();
  gh.translate(100, 104 + Math.sin(s * 2) * 4);
  gh.scale(Math.max(0.06, Math.abs(giro)), 1);
  desenharJogador(gh, 0, 0, s, 0, 2.3);
  gh.restore();
  // brilho passando pela nave
  gh.save();
  gh.globalCompositeOperation = 'lighter';
  const brilho = gh.createRadialGradient(100, 104, 4, 100, 104, 90);
  brilho.addColorStop(0, `rgba(120,200,255,${0.12 + 0.1 * Math.abs(Math.sin(s * 1.4))})`);
  brilho.addColorStop(1, 'rgba(120,200,255,0)');
  gh.fillStyle = brilho;
  gh.fillRect(0, 0, 200, 200);
  gh.restore();
}

function abrirHangar() {
  mostrar('tela-hangar');
  atualizarHangar();
  ajustarHangar();
  ligarMenu();
}

/* ---------- opções ---------- */
function atualizarOpcoes() {
  const m = musicaLigada();
  const e = efeitosLigados();
  $('btn-musica').textContent = m ? 'Música: ligada' : 'Música: desligada';
  $('btn-musica').setAttribute('aria-pressed', String(m));
  $('btn-efeitos').textContent = e ? 'Efeitos: ligados' : 'Efeitos: desligados';
  $('btn-efeitos').setAttribute('aria-pressed', String(e));
  $('btn-visual').textContent = visual3d ? 'Visual: 3D' : 'Visual: 2D (mais leve)';
  $('btn-visual').setAttribute('aria-pressed', String(visual3d));
  $('btn-tremor').textContent = menosTremor ? 'Menos tremor: sim' : 'Menos tremor: não';
  $('btn-tremor').setAttribute('aria-pressed', String(menosTremor));
}

function abrirOpcoes() {
  mostrar('tela-opcoes');
  atualizarOpcoes();
  ligarMenu();
}

async function abrirRanking(escopo = escopoRanking) {
  escopoRanking = escopo;
  evento('ranking_aberto', { escopo });
  mostrar('tela-ranking');
  ligarMenu();
  for (const b of document.querySelectorAll('[data-escopo]')) b.classList.toggle('on', b.dataset.escopo === escopo);
  const lista = $('lista-ranking');
  const status = $('status-ranking');
  lista.replaceChildren();
  status.textContent = 'Carregando...';
  const r = await ranking(escopo);
  if (escopo !== escopoRanking) return; // a pessoa trocou de aba enquanto carregava
  if (!r) {
    status.textContent = 'Ranking indisponível agora.';
    return;
  }
  const linha = (item) => linhaDeRanking(item, { eu: Boolean(logado() && r.eu && item.posicao === r.eu.posicao) });
  lista.replaceChildren(...r.top.map(linha));
  if (r.eu && r.eu.posicao > r.top.length) lista.append(elemento('li', { class: 'separador', text: '···' }), linha(r.eu));
  $('meu-lugar').textContent = logado() ? textoDoMeuLugar(r.eu) : '';
  const onde = escopo === 'mes' ? 'neste mês' : 'no geral';
  status.textContent = r.total ? `${r.total} ${r.total === 1 ? 'piloto' : 'pilotos'} ${onde}` : `Ainda não há partidas ${onde}.`;
}

async function jogar(modo = modoAtual) {
  modoAtual = modo === 'recruta' ? 'recruta' : 'normal';
  desafioAtual = null;
  codigoAtual = null;
  liberarSom();
  partidaServidor = null;
  semRanking = null;
  if (modoAtual === 'recruta') {
    semRanking = 'recruta'; // treino: não abre partida no servidor
  } else if (temSite()) {
    const e = await eu();
    if (e === null) {
      semRanking = 'sem-servidor'; // sem conexão com o servidor: joga, mas não entra no ranking
    } else if (!e.logado) {
      // sem conta, joga normalmente; só o ranking fica de fora (o servidor precisa contar o tempo desde o começo)
      semRanking = 'convidado';
      $('aviso-inicio').textContent = '';
    } else {
      partidaServidor = await iniciarPartida();
      if (!partidaServidor) {
        abrirInicio();
        $('aviso-inicio').textContent = 'Não consegui começar a partida agora. Tente de novo.';
        return;
      }
      $('aviso-inicio').textContent = '';
    }
    estadoConta = await eu() || estadoConta;
    atualizarBotoesDeConta();
  } else {
    semRanking = 'sem-site';
  }
  comecarPartida();
}

function sairParaInicio() {
  if (partida && rodando && !partida.campanha) evento('saiu_da_partida', { onda: partida.fase });
  rodando = false;
  pausado = false;
  partida = null;
  partidaServidor = null;
  $('pausa').hidden = true;
  fecharOficina();
  if (missaoAtual !== null) {
    missaoAtual = null;
    pararMusica();
    campanha.abrirMapa(); // da missão, volta para o mapa da campanha
  } else {
    abrirInicio();
  }
}

async function botaoConta() {
  if (estadoConta && estadoConta.logado) await window.QGConta.perfil();
  else await window.QGConta.entrar();
  estadoConta = await eu();
  atualizarBotoesDeConta();
  await carregarProgresso();
}


/* ---------- jogar com amigos (amigos.js): online e desafio por código ---------- */
const amigos = iniciarAmigos({
  $, elemento, mostrar, ligarMenu, desligarMenu, abrirInicio, evento,
  g, vista,
  logado,
  async entrar() {
    const r = await window.QGConta.entrar();
    if (!r) return false;
    estadoConta = await eu() || { logado: true, apelido: r.apelido };
    atualizarBotoesDeConta();
    await carregarProgresso();
    return logado();
  },
  naveAtual: () => naveAtualDoJogador(),
  naveIndice: () => Math.max(0, NAVES.findIndex((n) => n.id === naveAtualDoJogador())),
  corIndice: () => Math.max(0, CORES_NAVE.findIndex((c) => c.id === corAtualDaNave())),
  menosTremor: () => menosTremor,
  direcaoDaEntrada,
  // a camada 3D, se esta partida online for em 3D (null: em 2D)
  camada3d: () => (modo3d ? camada3d : null),
  // aparelho lento: a qualidade baixa sozinha, como na partida normal (sem o aviso para a medição do site)
  medirQuadro(dt) {
    if (!contarQuadro(medidor, dt)) return;
    guardarQualidade(medidor.nivel);
    aplicarQualidade();
    ajustarCanvas();
  },
  // a tela do jogo passa a ser do online (o duelo e o esquadrão têm laço próprio). Em 3D se o visual 3D estiver
  // escolhido e já carregado (o online começa na hora para todos: não dá para esperar o 3D carregar).
  entrarNoJogo(ganchos) {
    rodando = false;
    pausado = false;
    partida = null;
    online = ganchos;
    modo3d = visual3d && Boolean(camada3d);
    medidor = modo3d ? medidor3d : medidor2d;
    $('campo3d').hidden = !modo3d;
    if (modo3d) camada3d.comecar(corAtualDaNave(), naveAtualDoJogador());
    $('pausa').hidden = true;
    desligarMenu();
    aplicarQualidade();
    aplicarTremor();
    limparAcontecimentos();
    mostrar('tela-jogo');
    ajustarCanvas();
    toques.clear();
  },
  sairDoJogo() {
    online = null;
    toques.clear();
  },
  // desafio por código: uma partida normal com a semente do código (vale o placar do código)
  jogarCodigo({ codigo, semente, partida: id }) {
    modoAtual = 'normal';
    desafioAtual = null;
    partidaServidor = null;
    semRanking = 'codigo';
    codigoAtual = { codigo, partida: id };
    comecarPartida({ semente, rotulo: 'AMIGO' });
  },
});

/* ---------- campanha (tela-campanha.js, etapa F): o mapa, as missões e as estrelas ---------- */
let missaoDoFim = null; // a missão que acabou (para "Repetir" e "Próxima missão")
const campanha = iniciarCampanha({
  $, elemento, mostrar, ligarMenu, temSite, logado,
  apelido: () => (estadoConta && estadoConta.apelido) || '',
  cenarioDoMenu(i) { cenarioDoMenu = i === null || i === undefined ? CENARIO_DO_MENU : i; },
  jogarMissao: (i) => jogarMissao(i),
});

// Uma missão da campanha: sem ranking, sem experiência do piloto e sem o servidor na partida (as estrelas vão para a
// conta no fim, em tela-campanha.js).
function jogarMissao(indice) {
  liberarSom();
  modoAtual = 'normal';
  desafioAtual = null;
  codigoAtual = null;
  partidaServidor = null;
  semRanking = 'campanha';
  comecarPartida({ missao: indice });
}

function terminarMissao() {
  const c = { ...partida.campanha };
  const res = resultado(partida);
  fecharOficina();
  if (!c.venceu) {
    pararMusica();
    tocar('fim');
    vibrar(200);
  }
  partida = null;
  missaoAtual = null;
  missaoDoFim = c.indice;
  campanha.fimDaMissao(c, res);
}

/* ---------- ligar tudo ---------- */
function ligarBotoes() {
  $('btn-jogar').addEventListener('click', () => jogar('normal'));
  // campanha (etapa F)
  $('btn-campanha').addEventListener('click', () => { liberarSom(); campanha.abrirMapa(); });
  $('btn-voltar-campanha').addEventListener('click', abrirInicio);
  $('btn-voltar-missao').addEventListener('click', () => campanha.mostrarMapa());
  $('btn-jogar-missao').addEventListener('click', () => campanha.jogarEscolhida());
  $('btn-mapa-missao').addEventListener('click', () => campanha.abrirMapa());
  $('btn-repetir-missao').addEventListener('click', () => missaoDoFim !== null && jogarMissao(missaoDoFim));
  $('btn-proxima-missao').addEventListener('click', () => missaoDoFim !== null && jogarMissao(missaoDoFim + 1));
  $('btn-recruta').addEventListener('click', () => jogar('recruta'));
  $('btn-ranking').addEventListener('click', () => abrirRanking('geral'));
  $('btn-conta').addEventListener('click', botaoConta);
  $('btn-hangar').addEventListener('click', abrirHangar);
  $('btn-opcoes').addEventListener('click', abrirOpcoes);
  $('btn-voltar-hangar').addEventListener('click', abrirInicio);
  $('btn-voltar-opcoes').addEventListener('click', abrirInicio);
  $('btn-musica').addEventListener('click', () => {
    if (alternarMusica()) tocarMusica('menu', 0);
    else pararMusica();
    atualizarOpcoes();
  });
  $('btn-efeitos').addEventListener('click', () => { alternarEfeitos(); atualizarOpcoes(); tocar('capsula', 'duplo'); });
  $('btn-visual').addEventListener('click', () => {
    visual3d = !visual3d;
    guardarTexto(LS_VISUAL, visual3d ? '3d' : '2d');
    precarregar3d();
    atualizarOpcoes();
  });
  $('btn-tremor').addEventListener('click', () => {
    menosTremor = !menosTremor;
    guardarTexto(LS_TREMOR, menosTremor ? 'sim' : 'nao');
    aplicarTremor();
    atualizarOpcoes();
  });
  // o navegador só toca som depois de um toque: o primeiro toque em qualquer lugar liga a música do menu
  document.addEventListener('pointerdown', () => {
    liberarSom();
    if (!rodando && $('tela-jogo').hidden) tocarMusica('menu', 0);
  });
  $('btn-voltar-ranking').addEventListener('click', abrirInicio);
  for (const b of document.querySelectorAll('[data-escopo]')) b.addEventListener('click', () => abrirRanking(b.dataset.escopo));
  $('btn-continuar').addEventListener('click', alternarPausa);
  $('btn-sair').addEventListener('click', sairParaInicio);
  // depois do desafio do dia (ou do treino dele), "jogar de novo" treina o mesmo desafio; no desafio por código, joga
  // o mesmo código de novo
  $('btn-de-novo').addEventListener('click', () => {
    if (codigoAtual) amigos.jogarCodigo(codigoAtual.codigo);
    else if (desafioAtual) treinarDesafio();
    else jogar(modoAtual);
  });
  $('btn-amigos').addEventListener('click', () => amigos.abrir());
  $('btn-placar-codigo').addEventListener('click', () => codigoAtual && amigos.abrirCodigo(codigoAtual.codigo));
  $('btn-desafio').addEventListener('click', () => abrirDesafio('dia'));
  $('btn-piloto').addEventListener('click', abrirPiloto);
  $('btn-voltar-desafio').addEventListener('click', abrirInicio);
  $('btn-voltar-piloto').addEventListener('click', abrirInicio);
  $('btn-jogar-desafio').addEventListener('click', jogarDesafio);
  $('btn-treinar-desafio').addEventListener('click', treinarDesafio);
  for (const b of document.querySelectorAll('[data-desafio]')) b.addEventListener('click', () => abrirDesafio(b.dataset.desafio));
  $('btn-inicio-fim').addEventListener('click', abrirInicio);
  $('btn-entrar-fim').addEventListener('click', entrarDepoisDaPartida);
  if (window.QGConta) window.QGConta.aoMudar((e) => { estadoConta = e; atualizarBotoesDeConta(); carregarProgresso(); });
}

async function iniciar() {
  aplicarQualidade();
  aplicarTremor();
  definirCorDaNave(lerTexto(LS_COR) || 'azul');
  definirNaveDoJogador(lerTexto(LS_NAVE) || 'padrao');
  ligarBotoes();
  montarHangar();
  ajustarFundo();
  $('btn-visual').hidden = !temWebGL2(); // sem WebGL 2 no aparelho, só existe o visual 2D
  abrirInicio();
  precarregar3d();
  estadoConta = await eu();
  atualizarBotoesDeConta();
  await carregarProgresso(); // naves e cor dourada só com conta
}

iniciar();
