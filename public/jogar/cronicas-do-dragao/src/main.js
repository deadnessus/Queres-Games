// Crônicas do Dragão: As Sombras dos Templos. Protótipo dos Templos 1 e 2.
// Este arquivo junta tudo: cena 3D, os dois mundos, missões, diálogos e telas.
// Mundo 1: floresta e Templo de Madeira (Cobra de Madeira). Mundo 2: Terras de Lava (Golem de Magma).

import * as THREE from '../vendor/three.module.min.js';
import { iniciarEntrada, lerEntrada, limparEntrada, entrada, soltarTudo, usarToque } from './entrada.js';
import { iniciarSom, som, somFogo, alternarSom, somLigado } from './som.js';
import { Efeitos, cores } from './efeitos.js';
import { criarMundo, PONTOS } from './mundo.js';
import { criarMundoLava, PONTOS2 } from './mundo2.js';
import { Heroi, Aliada, Sombra, BolaDeFogo, ARMAS, RUGIDO } from './personagens.js';
import { Salamandra, atualizarLava, limparLava } from './monstros.js';
import { MiniGolem, SombraQueimada } from './monstros2.js';
import { ArvoreMonstro } from './arvore.js';
import { CobraDeMadeira } from './chefao.js';
import { GolemMagma } from './golem.js';
import { CameraJogo } from './camera.js';
import { hud } from './hud.js';
import { coracaoModelo, coracaoGrandeModelo, orbeModelo, feixeModelo, rugidoModelo, portalModelo, coralModelo } from './modelos.js';
import { dist2d, girarPara } from './util.js';

const $ = (id) => document.getElementById(id);

// ---------------- Se der erro, mostra na tela (para o time tirar uma foto e contar) ----------------
let erroMostrado = false;
function mostrarErro(texto) {
  if (erroMostrado) return;
  erroMostrado = true;
  $('erroTexto').textContent = texto;
  $('erro').classList.remove('oculto');
  $('carregando').classList.add('oculto');
}
addEventListener('error', (e) => mostrarErro(`${e.message || 'erro'} (${(e.filename || '').split('/').pop()}:${e.lineno || '?'})`));
addEventListener('unhandledrejection', (e) => mostrarErro(String((e.reason && e.reason.message) || e.reason)));
$('bRecarregar').addEventListener('click', () => location.reload());

// ---------------- Progresso guardado no aparelho (só o andamento do jogo, nada pessoal) ----------------
const CHAVE_SALVO = 'cronicas-do-dragao:progresso';
function lerSalvoLocal() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(CHAVE_SALVO) || 'null'); } catch (e) { return null; }
  // jogos salvos antes da troca: quem tinha a Couraça de Lava ganha o Rugido do Dragão
  if (p && p.m2 && p.m2.couraca) { p.m2.rugido = true; delete p.m2.couraca; }
  return p;
}

// ---------------- Falas (o time pode reescrever tudo aqui) ----------------
const FALAS = {
  mestre: [
    ['Mestre', 'Você acordou! Seus olhos estão brilhando como brasa...'],
    ['Mestre', 'Então é verdade: você tem sangue de dragão. Poucos humanos ainda carregam essa linhagem.'],
    ['Mestre', 'O Anti-Herói chegou. As sombras dele tomaram a estrada, e ele corrompeu a Cobra de Madeira, a guardiã do templo de madeira ao norte.'],
    ['Mestre', 'Use suas garras e o sopro de fogo. O fogo gasta energia dracônica, mas ela volta sozinha.'],
    ['Mestre', 'Seu sangue de dragão também te faz pular alto. E dizem que quem liberta um templo ganha asas de verdade...'],
    ['Mestre', 'Vença as sombras da estrada e a porta do templo vai se abrir.'],
    ['Mestre', 'Fique de olho na floresta: existem só três Corações de Dragão escondidos pelo mundo. Cada um te deixa mais forte.'],
    ['Mestre', 'E ouvi alguém pedindo socorro perto do templo...'],
  ],
  socorro: [['Voz na floresta', 'Socorro! Alguém me tira desta gaiola!']],
  kira: [
    ['Kira', 'Ufa! Obrigada. As sombras me prenderam aqui.'],
    ['Kira', 'Eu sou Kira, da linhagem da fênix. Senti o seu fogo de longe!'],
    ['Kira', 'Vou com você até o templo. Meu fogo e o seu, juntos!'],
  ],
  chefe(comKira) {
    const l = [
      ['Cobra de Madeira', 'Sssss... QUEM... OUSSSA... ENTRAR...'],
      ['Cobra de Madeira', 'O Anti-Herói me deu um novo dono. Ninguém passsssa por este templo!'],
    ];
    if (comKira) l.push(['Kira', 'Ela está corrompida! Quando o chão ficar vermelho, saia de perto ou pule na hora da cabeçada. E se ela der o bote e bater numa coluna, fica tonta! Ela é de madeira: use o fogo!']);
    else l.push(['Você', '(Quando o chão ficar vermelho, é melhor sair de perto... ou pular na hora certa. E ela é de madeira: o fogo deve queimar bem!)']);
    return l;
  },
  fim: [
    ['Voz da Cobra', 'Obrigada, herói. A escuridão saiu da minha madeira.'],
    ['Voz da Cobra', 'Leve o meu Coração de Dragão e o poder deste templo: as Asas de Dragão.'],
    ['Voz da Cobra', 'Dizem que no terceiro templo estão as Asas de Fogo, que voam ainda mais alto...'],
    ['Voz da Cobra', 'E um portal se abriu na frente do templo. Ele leva para as Terras de Lava...'],
  ],
  // ----- Mundo 2 -----
  ferreiro: [
    ['Velho Ferreiro', 'Ora, ora! Um humano com sangue de dragão... e com asas! Você veio pelo portal do Templo 1?'],
    ['Velho Ferreiro', 'Estas são as Terras de Lava. O Anti-Herói chegou aqui também e corrompeu o Golem de Magma, o guardião do Templo de Lava.'],
    ['Velho Ferreiro', 'Ele trancou a porta do templo com três Selos de Sombra: um no campo dos gêiseres, a leste; um na ilha do lago de lava, a oeste; e um na floresta queimada, ao norte.'],
    ['Velho Ferreiro', 'Cada selo tem um escudo. Vença os guardas e o escudo cai. Aí é só quebrar o cristal!'],
    ['Velho Ferreiro', 'Cuidado com as Salamandras de Lava: elas cospem lava de longe, e o fogo quase não machuca elas.'],
    ['Velho Ferreiro', 'Por isso eu forjei uma coisa para você. Tome: uma Espada de Ferro!'],
    ['Velho Ferreiro', 'E não pise na lava! Use as pontes... ou as suas asas.'],
    ['Velho Ferreiro', 'Ah, e ouvi gritos a oeste, depois da primeira ponte. Parece que as sombras prenderam alguém por lá...'],
    ['Velho Ferreiro', 'Ah: se achar Pedras de Brasa por aí, traga para mim. Elas brilham laranja e têm um feixe de luz em cima. São 8 espalhadas por aí. Com 3 delas, eu forjo uma Espada de Brasa. Com as outras 5, uma Espada de Obsidiana!'],
  ],
  forjaBrasa: [
    ['Velho Ferreiro', 'Três Pedras de Brasa! Espere um pouco...'],
    ['Velho Ferreiro', '(TÃ! TÃ! TÃ!)'],
    ['Velho Ferreiro', 'Pronto: a Espada de Brasa! Ela queima tudo... menos as salamandras, que são feitas de lava. Contra elas, use a de ferro.'],
  ],
  forjaObsidiana: [
    ['Velho Ferreiro', 'Mais cinco Pedras de Brasa! Com elas eu consigo derreter a obsidiana do vulcão...'],
    ['Velho Ferreiro', '(TÃ! TÃ! TÃ!)'],
    ['Velho Ferreiro', 'A Espada de Obsidiana! É pesada e mais lenta, mas bate muito forte e alcança mais longe.'],
  ],
  socorroCoral: [['Voz a oeste', 'Ei! Aqui! Me tira desta gaiola de obsidiana! A lava está secando a minha água!']],
  coral: [
    ['Coral', 'Uau, valeu! Eu sou o Coral, da linhagem do Kraken, o grande polvo dos mares antigos.'],
    ['Coral', 'As sombras do Anti-Herói me prenderam e secaram todas as fontes do meu povo.'],
    ['Coral', 'Mas agora que estou livre, a água vai voltar! A minha água esfria a lava: as Salamandras e o Golem odeiam!'],
    ['Coral', 'Vou com você. E guarde este segredo do meu povo:'],
    ['Coral', '"Onde o sol nasce, perto de onde você chegou, as pedras guardam uma fonte. Quem achar a passagem escondida, ganha a lâmina da água."'],
  ],
  espadaAgua: [
    ['Coral', 'Você achou a fonte secreta! A Espada de Água do meu povo... ela é sua agora.'],
    ['Coral', 'A água dela esfria a lava: as Salamandras e o Golem de Magma levam muito mais dano!'],
  ],
  chefe2(comKira) {
    const l = [
      ['Golem de Magma', 'GRRRMMM... Faz mil anos que eu guardo este templo, feito de pedra e fogo...'],
      ['Golem de Magma', 'E agora a escuridão do Anti-Herói ferve dentro do meu núcleo! Saia daqui, ou vai virar cinza!'],
    ];
    if (comKira) l.push(['Kira', 'Quando ele socar o chão, pule a onda de fogo! E depois que ele joga as pedras de magma, o peito dele abre: acerte o núcleo!']);
    else l.push(['Você', '(Quando ele socar o chão, é melhor pular a onda de fogo...)']);
    if (prog.m2.coral) l.push(['Coral', 'E a minha água esfria o magma dele! Deixa comigo!']);
    return l;
  },
  fim2: [
    ['Voz do Golem', 'Ahhh... o meu magma esfriou. Obrigado, herói.'],
    ['Voz do Golem', 'Leve o meu Coração de Dragão e o poder deste templo: o Rugido do Dragão. Ele vai te ajudar em todos os mundos.'],
    ['Voz do Golem', 'O Anti-Herói fica mais forte a cada templo... O terceiro templo te espera.'],
  ],
};

// ---------------- Renderizador e cena ----------------
const tela = $('tela');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('carregando').textContent = 'Este aparelho não conseguiu abrir o 3D. Tente outro navegador.';
  throw e;
}
const toqueProvavel = matchMedia('(pointer: coarse)').matches;
if (toqueProvavel) usarToque();
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, toqueProvavel ? 1.5 : 1.75));
renderer.shadowMap.enabled = true;
// se o aparelho ficar sem memória para o 3D, avisa em vez de ficar com a tela preta
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  salvarLocal();
  mostrarErro('O aparelho ficou sem memória para o 3D (WebGL context lost).');
});
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 520);
const sol = new THREE.DirectionalLight('#ffd3a0', 2.9);
sol.castShadow = true;
sol.shadow.mapSize.set(toqueProvavel ? 1024 : 2048, toqueProvavel ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 160 });
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.04;
const luzCeu = new THREE.HemisphereLight('#ffe9cc', '#4f6a36', 1.5);
const luzAmb = new THREE.AmbientLight('#8fa6d6', 0.35);
cena.add(luzCeu, luzAmb, sol, sol.target);
const SOL_OFF = new THREE.Vector3(-34, 42, 26);

// Céu, névoa e luzes de cada mundo.
const CLIMA = {
  1: {
    ceu: ['#5b83c4', '#a8b8d6', '#f4c99c', '#f0a872'], nevoa: ['#eec49c', 60, 235],
    ceuLuz: ['#ffe9cc', '#4f6a36', 1.5], amb: ['#8fa6d6', 0.35], sol: ['#ffd3a0', 2.9], exp: 1.05,
  },
  2: {
    ceu: ['#1d0c1a', '#4a1420', '#a8381a', '#e06a2a'], nevoa: ['#5e2416', 45, 260],
    ceuLuz: ['#ffb38a', '#3a1a12', 1.3], amb: ['#ff7a4a', 0.32], sol: ['#ffb07a', 2.3], exp: 1.12,
  },
};
const texCeu = {};
function aplicarClima(n) {
  const c = CLIMA[n];
  if (!texCeu[n]) {
    const cv = document.createElement('canvas');
    cv.width = 4;
    cv.height = 256;
    const g2 = cv.getContext('2d');
    const g = g2.createLinearGradient(0, 0, 0, 256);
    [0, 0.45, 0.75, 1].forEach((p, i) => g.addColorStop(p, c.ceu[i]));
    g2.fillStyle = g;
    g2.fillRect(0, 0, 4, 256);
    texCeu[n] = new THREE.CanvasTexture(cv);
    texCeu[n].colorSpace = THREE.SRGBColorSpace;
  }
  cena.background = texCeu[n];
  cena.fog = new THREE.Fog(...c.nevoa);
  luzCeu.color.set(c.ceuLuz[0]);
  luzCeu.groundColor.set(c.ceuLuz[1]);
  luzCeu.intensity = c.ceuLuz[2];
  luzAmb.color.set(c.amb[0]);
  luzAmb.intensity = c.amb[1];
  sol.color.set(c.sol[0]);
  sol.intensity = c.sol[1];
  renderer.toneMappingExposure = c.exp;
}
aplicarClima(1);

// ---------------- Objetos do jogo ----------------
const efeitos = new Efeitos(cena);
const grupoM1 = new THREE.Group();
cena.add(grupoM1);
const mundo1 = criarMundo(grupoM1, efeitos);
let mundo2 = null;
let grupoM2 = null;
let mundo = mundo1;            // o mundo onde o herói está agora
const cam = new CameraJogo(camera);
const jogo = { cena, efeitos, mundo, cam };
jogo.heroi = new Heroi(cena, jogo);
jogo.kira = new Aliada(cena, jogo);
// Coral, da linhagem do Kraken (Mundo 2): anda do outro lado do herói e joga bolas de água
jogo.coral = new Aliada(cena, jogo, { modelo: coralModelo, chave: 'gaiolaCoral', tipo: 'agua', lado: -1 });
jogo.chefe = new CobraDeMadeira(cena, jogo, PONTOS.chefe.x, PONTOS.chefe.z);
const heroi = jogo.heroi;

// Portal do Mundo 1 (aparece na frente do templo quando o Templo 1 é completado).
const PORTAL1 = { x: -8, z: -84 };
const CHEGADA1 = { x: -8, z: -78.5, ang: 0 };
const portal1 = portalModelo('#ff8a3c');
portal1.grupo.position.set(PORTAL1.x, 0, PORTAL1.z);
portal1.grupo.visible = false;
grupoM1.add(portal1.grupo);

let sombras = [];   // inimigos comuns: sombras e salamandras
let bolas = [];
let coletaveis = [];
let orbe = null;    // o poder do templo (asas ou rugido)
let premio = null;  // Coração de Dragão que o chefão deixa
let timers = [];
let grupos = {};
let estado = 'carregando';
let tempo = 0;
let ultimo = 0;
let quedaT = 0;
let vitoriaT = 0;
let dicaMostrada = false;
let portalArmado = false;   // o portal só funciona depois que o herói se afasta dele
const seguro = new THREE.Vector3();   // último chão seguro (para voltar quando cai na lava)
let seloAlvos = [];

const m2Novo = () => ({
  etapa: 0, selos: [false, false, false], brasas: PONTOS2.pedras.map(() => false),
  coracaoChefe: false, rugido: false, coral: false, quedas: 0, tempo: 0,
});
const progNovo = () => ({
  mundo: 1,
  etapa: 0, mortosEstrada: 0, coracoes: [false, false, false], coracaoChefe: false, asas: false,
  kira: false, quedas: 0, tempo: 0,
  arvores: [false, false],   // Árvores Monstro vencidas (não voltam mais)
  espadas: [], arma: 'garra',
  m2: m2Novo(),
});
let prog = progNovo();

const agendar = (t, fn) => timers.push({ t, fn });
const VIDA_BASE = 6;
// Vida máxima: 6 corações + 1 por Coração de Dragão (3 no Mundo 1 e 1 de cada chefão).
const vidaDoProg = () => VIDA_BASE + prog.coracoes.filter(Boolean).length + (prog.coracaoChefe ? 1 : 0) + (prog.m2.coracaoChefe ? 1 : 0);
const noMundo2 = () => prog.mundo === 2;
jogo.noMundo2 = noMundo2;   // o herói usa para saber o dano dos inimigos (ver DANO)
const etapaAtual = () => (noMundo2() ? prog.m2.etapa : prog.etapa);

// ---------------- Alvos e dano ----------------
const gaiolaAlvo = {
  pos: mundo1.gaiola.pos,
  raio: 1.35,
  ehChefe: false,
  acc: 0,
  atingivel: () => !mundo1.gaiola.quebrada,
  receberDano(n) {
    if (n >= 15) this.golpe();
    else {
      this.acc += n;
      if (this.acc >= 22) { this.acc = 0; this.golpe(); }
    }
  },
  golpe() {
    const g = mundo1.gaiola;
    if (g.quebrada) return;
    g.vida--;
    g.piscar = 0.15;
    efeitos.faiscas({ x: g.pos.x, y: 1.5, z: g.pos.z }, 10, cores.roxo, cores.roxoEsc, 5);
    som('quebra');
    if (g.vida <= 0) libertarKira();
  },
};

// A gaiola do Coral (Mundo 2) também é um alvo.
let gaiolaCoralAlvo = null;
function criarGaiolaCoralAlvo() {
  const g = mundo2.gaiolaCoral;
  gaiolaCoralAlvo = {
    pos: g.pos,
    raio: 1.35,
    ehChefe: false,
    acc: 0,
    atingivel: () => !g.quebrada,
    receberDano(n) {
      if (n >= 15) this.golpe();
      else {
        this.acc += n;
        if (this.acc >= 22) { this.acc = 0; this.golpe(); }
      }
    },
    golpe() {
      if (g.quebrada) return;
      g.vida--;
      g.piscar = 0.15;
      efeitos.faiscas({ x: g.pos.x, y: 1.5, z: g.pos.z }, 10, cores.roxo, cores.roxoEsc, 5);
      som('quebra');
      if (g.vida <= 0) libertarCoral();
    },
  };
}

// Os Selos de Sombra do Mundo 2 também são alvos (com escudo, não levam dano).
function criarSeloAlvos() {
  seloAlvos = mundo2.selos.map((s) => ({
    pos: s.pos,
    raio: 1.5,
    ehChefe: false,
    acc: 0,
    avisoT: -99,
    atingivel: () => !s.quebrado,
    receberDano(n) {
      if (s.escudoAtivo) {
        s.piscar = 0.12;
        if (tempo - this.avisoT > 4) {
          this.avisoT = tempo;
          hud.aviso('Um escudo protege o selo: vença os guardas primeiro!', 2.4);
        }
        return;
      }
      if (n >= 15) this.golpe();
      else {
        this.acc += n;
        if (this.acc >= 22) { this.acc = 0; this.golpe(); }
      }
    },
    golpe() {
      if (s.quebrado) return;
      s.vida--;
      s.piscar = 0.15;
      efeitos.faiscas({ x: s.pos.x, y: 2.6, z: s.pos.z }, 12, cores.roxo, cores.roxoEsc, 5);
      som('quebra');
      if (s.vida <= 0) quebrarSelo(s);
    },
  }));
}

// Ponto de um alvo mais perto de quem ataca. A Cobra é comprida: vale a cabeça ou qualquer gomo do corpo.
const _ponto = { x: 0, z: 0, r: 0 };
function pontoAlvo(a, origem) {
  if (a.pontoPerto) return a.pontoPerto(origem);
  _ponto.x = a.pos.x; _ponto.z = a.pos.z; _ponto.r = a.raio;
  return _ponto;
}

function alvos(incExtras) {
  const L = [];
  for (const s of sombras) if (s.atingivel()) L.push(s);
  if (jogo.chefe.atingivel()) L.push(jogo.chefe);
  if (incExtras) {
    if (noMundo2()) {
      for (const a of seloAlvos) if (a.atingivel()) L.push(a);
      if (gaiolaCoralAlvo.atingivel()) L.push(gaiolaCoralAlvo);
    }
    else if (gaiolaAlvo.atingivel()) L.push(gaiolaAlvo);
  }
  return L;
}

jogo.maisProximo = (pos, alcance, ang, meia, incExtras) => {
  let melhor = null, md = Infinity;
  for (const a of alvos(incExtras)) {
    const p = pontoAlvo(a, pos);
    const dx = p.x - pos.x, dz = p.z - pos.z;
    const dd = Math.hypot(dx, dz) || 0.001;
    const d = dd - p.r;
    if (d > alcance) continue;
    if (ang !== null && ang !== undefined) {
      const cos = (dx * Math.sin(ang) + dz * Math.cos(ang)) / dd;
      if (cos < Math.cos(meia)) continue;
    }
    if (d < md) { md = d; melhor = a; }
  }
  return melhor;
};

function atingidos(origem, ang, alcance, meia, incExtras) {
  const fx = Math.sin(ang), fz = Math.cos(ang);
  return alvos(incExtras).filter((a) => {
    const p = pontoAlvo(a, origem);
    const dx = p.x - origem.x, dz = p.z - origem.z;
    const dd = Math.hypot(dx, dz) || 0.001;
    if (dd - p.r > alcance) return false;
    if (dd > p.r + 0.5 && (dx * fx + dz * fz) / dd < Math.cos(meia)) return false;
    return true;
  });
}

// Golpe de garra ou de espada. "tipo": 'garra', 'corte' ou 'fogo'.
jogo.danoArco = (origem, ang, alcance, meia, dano, tipo = 'garra') => {
  const lista = atingidos(origem, ang, alcance, meia, true);
  const corChefe = noMundo2() ? cores.laranja : cores.madeira;
  const corFaisca = tipo === 'fogo' ? cores.laranja : cores.ouro;
  for (const a of lista) {
    a.receberDano(dano, origem, tipo);
    const p = pontoAlvo(a, origem);
    const dx = p.x - origem.x, dz = p.z - origem.z;
    const dd = Math.hypot(dx, dz) || 1;
    efeitos.faiscas({ x: p.x - (dx / dd) * p.r * 0.7, y: a.ehChefe ? 1.4 : 1.1, z: p.z - (dz / dd) * p.r * 0.7 }, 8, cores.branco, a.ehChefe ? corChefe : corFaisca, 5);
  }
  if (lista.length) { som('acerto'); cam.tremer(0.15); }
};

jogo.danoCone = (origem, ang, alcance, meia, dano) => {
  for (const a of atingidos(origem, ang, alcance, meia, true)) {
    a.receberDano(dano, origem, 'fogo');
    if (Math.random() < 0.15) {
      const p = pontoAlvo(a, origem);
      efeitos.faiscas({ x: p.x, y: a.ehChefe ? 1.4 : 1.1, z: p.z }, 2, cores.fogoA, cores.fogoB, 3);
    }
  }
};

// Rugido do Dragão (poder do Templo 2): empurra e deixa tontos os inimigos em volta.
// No chefão, só machuca um pouco (ele é grande demais para ficar tonto).
jogo.rugido = (origem) => {
  som('rugidoHeroi');
  cam.tremer(0.45);
  efeitos.onda(origem, RUGIDO.raio, '#ffc94a');
  efeitos.faiscas({ x: origem.x, y: origem.y + 1.6, z: origem.z }, 22, cores.ouro, cores.laranja, 7, 0.25);
  let acertou = false;
  for (const a of alvos(false)) {
    const p = pontoAlvo(a, origem);
    const dx = p.x - origem.x, dz = p.z - origem.z;
    const dd = Math.hypot(dx, dz) || 0.001;
    if (dd - p.r > RUGIDO.raio) continue;
    acertou = true;
    if (a.ehChefe) { a.receberDano(RUGIDO.danoChefe, origem, 'rugido'); continue; }
    a.receberDano(RUGIDO.dano, origem, 'rugido');
    if (a.empurrao) a.empurrao.set((dx / dd) * 16, 0, (dz / dd) * 16);
    if (a.atordoar) a.atordoar(RUGIDO.tonto);
  }
  if (acertou) som('acerto');
};

jogo.lancarBolaFogo = (origem, alvo, dano, tipo) => bolas.push(new BolaDeFogo(cena, jogo, origem, alvo, dano, tipo));
jogo.aviso = (t, d) => hud.aviso(t, d);

jogo.aoHeroiFerido = (n) => {
  hud.dano();
  cam.tremer(0.35 + n * 0.2);
};

let apresentouArvore = false;
jogo.apresentarArvore = () => {
  if (apresentouArvore) return;
  apresentouArvore = true;
  hud.aviso('Uma Árvore Monstro! O fogo machuca muito ela. Quando o chão ficar vermelho embaixo de você, saia dali!', 4);
};

jogo.aoMorrerSombra = (s) => {
  if (s.grupoId && s.grupoId.startsWith('arvore')) {
    prog.arvores[Number(s.grupoId.slice(6))] = true;
    hud.aviso('A Árvore Monstro caiu!', 2.2);
    if (heroi.vida > 0 && heroi.vida < heroi.vidaMax) soltarCoracao(s.pos);
    return;
  }
  if (s.grupoId === 'estrada') {
    prog.mortosEstrada++;
    if (prog.mortosEstrada >= 7 && prog.etapa === 1) abrirTemplo();
  }
  // guardas de um Selo: quando o último cai, o escudo do selo some
  if (noMundo2() && s.grupoId && s.grupoId.startsWith('selo')) {
    const selo = mundo2.selos[Number(s.grupoId.slice(4))];
    const vivos = sombras.some((o) => o !== s && o.grupoId === s.grupoId && o.estado !== 'morto' && !o.morrendo);
    if (!vivos && selo && !selo.quebrado && selo.escudoAtivo) {
      mundo2.baixarEscudo(selo);
      som('quebra');
      hud.aviso('O escudo do selo caiu! Quebre o cristal!', 2.8);
    }
  }
  if (heroi.vida > 0 && heroi.vida < heroi.vidaMax && Math.random() < 0.35) soltarCoracao(s.pos);
};

jogo.invocarSombras = () => {
  if (noMundo2()) {
    for (const [x, z] of [[-14.5, -207], [14.5, -227], [-14.5, -227]]) sombras.push(new Salamandra(cena, jogo, x, z, 'chefe'));
    hud.aviso('O Golem chamou Salamandras de Lava!', 2.2);
    return;
  }
  for (const [x, z] of [[-9, -100], [9, -100], [0, -116]]) sombras.push(new Sombra(cena, jogo, x, z, 'chefe'));
  hud.aviso('A Cobra chamou sombras!', 2);
};

jogo.aoChefeCair = () => {
  for (const s of sombras) if (s.grupoId === 'chefe' && s.estado !== 'morto') s.morrer();
};

jogo.aoChefeDesmoronar = (pos) => {
  if (noMundo2()) {
    prog.m2.etapa = 4;
    // o Golem volta devagar para o lugar dele: o coração aparece do lado oposto a ele,
    // perto da porta, e o Rugido do Dragão no altar do fundo
    premio = criarBrilhante(coracaoGrandeModelo(), '#ff4a6a', pos.x <= 0 ? 6.5 : -6.5, -205, 1.3);
    orbe = criarBrilhante(rugidoModelo(), '#ffc94a', 0, -232.5, 1.5);
    mundo2.abrirPorta();
    mundo2.purificar();
    agendar(1.8, () => hud.falar(FALAS.fim2, () => {
      premio.livre = true;
      orbe.livre = true;
      hud.aviso('Pegue o coração e o Rugido do Dragão', 2.5);
    }));
    return;
  }
  prog.etapa = 4;
  // o Coração de Dragão cai onde o chefão desmoronou; as asas aparecem na frente do altar
  const cz = Math.abs(pos.x) < 4 && pos.z < -113 ? -110 : pos.z;
  premio = criarBrilhante(coracaoGrandeModelo(), '#ff4a6a', pos.x, cz, 1.3);
  orbe = criarBrilhante(orbeModelo(), '#ffd166', 0, -116.5, 1.4);
  mundo1.abrirPorta();
  mundo1.purificar();
  agendar(1.6, () => hud.falar(FALAS.fim, () => {
    premio.livre = true;
    orbe.livre = true;
    hud.aviso('Pegue o coração e as asas', 2.5);
  }));
};

// ---------------- Armas ----------------
function atualizarArmaHud() {
  const a = ARMAS[prog.arma] || ARMAS.garra;
  hud.arma(a.curto, prog.espadas.length > 0, prog.arma !== 'garra');
}

function equipar(nome) {
  prog.arma = ARMAS[nome] ? nome : 'garra';
  heroi.equipar(prog.arma);
  atualizarArmaHud();
}

function trocarArma() {
  if (!prog.espadas.length || estado !== 'jogando') return;
  const lista = ['garra', ...prog.espadas];
  const i = lista.indexOf(prog.arma);
  equipar(lista[(i + 1) % lista.length]);
  som('troca');
  hud.aviso(`Arma: ${ARMAS[prog.arma].nome}`, 1.3);
}

function ganharEspada(nome) {
  if (!prog.espadas.includes(nome)) prog.espadas.push(nome);
  equipar(nome);
  som('forja');
  efeitos.faiscas({ x: heroi.pos.x, y: 1.6, z: heroi.pos.z }, 30, cores.branco, cores.ouro, 6, 0.25);
  const comoTrocar = entrada.toque ? 'Toque no botão da arma, lá em cima, para trocar.' : 'Aperte Q para trocar de arma.';
  hud.aviso(`Nova arma: ${ARMAS[nome].nome}! ${comoTrocar}`, 4);
}

// Qual espada o Ferreiro pode forjar agora (pelas Pedras de Brasa)?
const BRASAS_TOTAL = PONTOS2.pedras.length;  // 8 no Mundo 2
// O ferreiro gasta as pedras: 3 para a Espada de Brasa e depois mais 5 para a de Obsidiana (3 + 5 = 8).
const CUSTO = { brasa: 3, obsidiana: 5 };
// Pedras de Brasa que o herói tem e ainda não foram usadas na forja.
function brasasGuardadas() {
  let n = prog.m2.brasas.filter(Boolean).length;
  for (const e of ['brasa', 'obsidiana']) if (prog.espadas.includes(e)) n -= CUSTO[e];
  return Math.max(0, n);
}
function espadaPronta() {
  const n = brasasGuardadas();
  if (!prog.espadas.includes('brasa')) return n >= CUSTO.brasa ? 'brasa' : null;
  if (!prog.espadas.includes('obsidiana')) return n >= CUSTO.obsidiana ? 'obsidiana' : null;
  return null;
}

// ---------------- Missões do Mundo 1 ----------------
function spawnGrupo(c, n, id) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    sombras.push(new Sombra(cena, jogo, c.x + Math.cos(a) * 3.2, c.z + Math.sin(a) * 3.2, id));
  }
}

function abrirTemplo() {
  prog.etapa = 2;
  mundo1.abrirPorta();
  som('porta');
  cam.tremer(0.4);
  hud.aviso('A porta do templo se abriu!', 3);
}

function libertarKira() {
  mundo1.quebrarGaiola();
  prog.kira = true;
  jogo.kira.libertar();
  hud.falar(FALAS.kira, () => {
    som('amizade');
    hud.aviso('Nova amizade: Kira, da linhagem da fênix', 3.2);
  });
}

function libertarCoral() {
  mundo2.quebrarGaiolaCoral();
  prog.m2.coral = true;
  jogo.coral.libertar();
  mundo2.encherFonte();
  hud.falar(FALAS.coral, () => {
    som('amizade');
    hud.aviso('Nova amizade: Coral, da linhagem do Kraken', 3.2);
  });
}

function pegarEspadaAgua() {
  mundo2.pegarEspadaAgua();
  som('agua');
  hud.falar(FALAS.espadaAgua, () => {
    ganharEspada('agua');
    hud.aviso('Você achou a espada secreta: a Espada de Água!', 3.4);
  });
}

function ganharCoracao(texto) {
  heroi.vidaMax = vidaDoProg();
  heroi.vida = heroi.vidaMax;
  som('coracao');
  hud.aviso(texto, 3.2);
}

function pegarCoracaoMundo(e) {
  mundo1.pegarCoracao(e);
  prog.coracoes[e.i] = true;
  const n = prog.coracoes.filter(Boolean).length;
  ganharCoracao(n === 3 ? 'Achou os 3 Corações de Dragão do mundo! +1 coração' : `Coração de Dragão! +1 coração (${n} de 3)`);
}

function entrarNoTemplo() {
  prog.etapa = 3;
  mundo1.fecharPorta();
  som('porta');
  if (prog.kira && !mundo1.dentro(jogo.kira.pos)) jogo.kira.colocarPerto(heroi);
  hud.falar(FALAS.chefe(prog.kira), () => {
    jogo.chefe.acordar();
    hud.aviso('Chão vermelho: saia de perto ou pule!', 3);
  });
}

function soltarCoracao(pos) {
  const g = coracaoModelo();
  g.position.set(pos.x, 0.8, pos.z);
  cena.add(g);
  coletaveis.push({ grupo: g, t: 0 });
}

// Prêmios do chefão: flutuam com um feixe de luz e só podem ser pegos depois da conversa.
function criarBrilhante(grupo, cor, x, z, altura) {
  grupo.position.set(x, altura, z);
  const feixe = feixeModelo(cor, 0.6, 30, 0.25);
  feixe.position.set(x, 0, z);
  cena.add(grupo, feixe);
  return { grupo, feixe, altura, pos: new THREE.Vector3(x, 0, z), t: Math.random() * 3, livre: false };
}

function tirarBrilhante(b, c0, c1) {
  cena.remove(b.grupo, b.feixe);
  efeitos.brilho({ x: b.pos.x, y: 1.5, z: b.pos.z }, 50, c0, c1, 6, 0.4);
}

function pegarCoracaoChefe() {
  tirarBrilhante(premio, cores.branco, cores.rosa);
  premio = null;
  if (noMundo2()) prog.m2.coracaoChefe = true;
  else prog.coracaoChefe = true;
  ganharCoracao('Coração de Dragão do chefão! +1 coração');
  if (!orbe) concluirTemplo();
}

function pegarAsas() {
  tirarBrilhante(orbe, cores.ouro, cores.laranja);
  orbe = null;
  prog.asas = 'dragao';
  heroi.ganharAsas('dragao');
  som('voar');
  hud.aviso('Nova habilidade dracônica: Asas de Dragão!', 3.2);
  if (!premio) concluirTemplo();
  else agendar(3.3, () => hud.aviso('Pule e, no ar, pule de novo para voar', 3));
}

function pegarRugido() {
  tirarBrilhante(orbe, cores.ouro, cores.laranja);
  orbe = null;
  prog.m2.rugido = true;
  heroi.temRugido = true;
  heroi.rugidoCd = 0;
  som('rugidoHeroi');
  hud.aviso('Nova habilidade dracônica: Rugido do Dragão!', 3.4);
  hud.dica(entrada.toque
    ? 'Toque em Rugido: os inimigos em volta são empurrados e ficam tontos. O botão enche de novo sozinho.'
    : 'Aperte E para rugir: os inimigos em volta são empurrados e ficam tontos. Ele recarrega sozinho.', 7);
  if (!premio) concluirTemplo();
}

function concluirTemplo() {
  if (noMundo2()) prog.m2.etapa = 5;
  else {
    prog.etapa = 5;
    portal1.grupo.visible = true;
  }
  som('vitoria');
  vitoriaT = 3.6;
}

function gatilhosMundo1() {
  const h = heroi.pos;
  const m = mundo1.mestre;
  if (dist2d(h, m.pos) < 12) m.grupo.rotation.y = girarPara(m.grupo.rotation.y, Math.atan2(h.x - m.pos.x, h.z - m.pos.z), 0.08);
  if (prog.etapa === 0 && dist2d(h, m.pos) < 4.2) {
    prog.etapa = 1;
    m.placa.visible = false;
    hud.falar(FALAS.mestre, () => hud.aviso('Siga a estrada para o norte', 2.6));
    return;
  }
  if (prog.etapa === 1) {
    if (!grupos.g1 && h.z < -9) { grupos.g1 = true; spawnGrupo(PONTOS.grupo1, 3, 'estrada'); hud.aviso('Sombras do Anti-Herói!', 2); }
    if (!grupos.g2 && h.z < -36) { grupos.g2 = true; spawnGrupo(PONTOS.grupo2, 4, 'estrada'); }
  }
  // Árvores Monstro: aparecem disfarçadas de árvore quando o herói vem chegando
  PONTOS.arvores.forEach((p, i) => {
    const id = 'arvore' + i;
    if (prog.arvores[i] || grupos[id] || dist2d(h, p) > 45) return;
    grupos[id] = true;
    sombras.push(new ArvoreMonstro(cena, jogo, p.x, p.z, id));
  });
  if (!grupos.gaiola && !prog.kira && dist2d(h, PONTOS.gaiola) < 17) {
    grupos.gaiola = true;
    sombras.push(new Sombra(cena, jogo, PONTOS.gaiola.x - 3, PONTOS.gaiola.z + 3, 'gaiola'));
    sombras.push(new Sombra(cena, jogo, PONTOS.gaiola.x + 3, PONTOS.gaiola.z + 3, 'gaiola'));
    hud.falar(FALAS.socorro);
    return;
  }
  // Coração guardado: sombras aparecem quando o herói chega perto
  const cg = PONTOS.coracoes[1];
  if (!grupos.guarda && !prog.coracoes[1] && dist2d(h, cg) < 15) {
    grupos.guarda = true;
    spawnGrupo(cg, 3, 'guarda');
    hud.aviso('Sombras guardam este Coração de Dragão!', 2.4);
  }
  for (const e of mundo1.coracoes) {
    if (e.pega) continue;
    const d = dist2d(h, e.pos);
    // o coração da rocha alta só é pego voando; chegando perto pelo chão, aparece uma dica
    if (e.alto && h.y < 2.2) {
      if (d < 4 && !grupos.dicaAlto) {
        grupos.dicaAlto = true;
        hud.aviso(heroi.temAsas ? 'Está lá no alto: voe até ele!' : 'Está alto demais... só voando!', 2.6);
      }
      continue;
    }
    if (d < 1.9) pegarCoracaoMundo(e);
  }
  if (prog.etapa === 2 && mundo1.dentro(h) && h.z < -93.5) entrarNoTemplo();
  if (prog.etapa === 4) {
    if (premio && premio.livre && dist2d(h, premio.pos) < 1.9) pegarCoracaoChefe();
    else if (orbe && orbe.livre && dist2d(h, orbe.pos) < 1.9) pegarAsas();
  }
  // portal para o Mundo 2
  if (portal1.grupo.visible) {
    const d = dist2d(h, PORTAL1);
    if (d > 3.5) portalArmado = true;
    if (portalArmado && d < 1.6 && h.y < 3) irParaMundo(2);
  }
}

function objetivoMundo1() {
  let principal = 'Templo 1 completo!';
  let pos = null;
  switch (prog.etapa) {
    case 0: principal = 'Fale com o Mestre'; pos = mundo1.mestre.pos; break;
    case 1: {
      principal = `Derrote as sombras na estrada: ${prog.mortosEstrada}/7`;
      const vivas = sombras.filter((s) => s.grupoId === 'estrada' && s.estado !== 'morto');
      if (vivas.length) {
        let x = 0, z = 0;
        for (const s of vivas) { x += s.pos.x; z += s.pos.z; }
        pos = { x: x / vivas.length, z: z / vivas.length };
      } else pos = grupos.g1 ? PONTOS.grupo2 : PONTOS.grupo1;
      break;
    }
    case 2: principal = 'Entre no templo'; pos = PONTOS.porta; break;
    case 3: principal = 'Vença a Cobra de Madeira'; break;
    case 4: {
      principal = premio && orbe ? 'Pegue o coração e as asas' : premio ? 'Pegue o Coração de Dragão' : 'Pegue as Asas de Dragão';
      const alvo = [premio, orbe].filter(Boolean).sort((a, b) => dist2d(heroi.pos, a.pos) - dist2d(heroi.pos, b.pos))[0];
      pos = alvo && alvo.pos;
      break;
    }
    case 5: principal = 'Entre no portal: ele leva para as Terras de Lava'; pos = PORTAL1; break;
    default: break;
  }
  const n = prog.coracoes.filter(Boolean).length;
  const sec = [
    `Corações escondidos: ${n}/3`,
    prog.kira ? 'Kira, da linhagem da fênix, está com você' : 'Alguém pede socorro na floresta, perto do templo',
  ];
  if (prog.etapa === 5 && !prog.coracoes[2]) sec.push('Dica: um coração fica no alto de uma rocha');
  return { principal, sec, pos };
}

// ---------------- Missões do Mundo 2 ----------------
// Monstros: ['s', x, z] = Salamandra de Lava, ['o', x, z] = sombra comum,
// ['q', x, z] = Sombra Queimada, ['m', x, z] = Mini Golem de Magma.
// Guardas de cada Selo:
const GUARDAS = [
  [['s', 70, -54], ['q', 81, -59], ['s', 68, -70], ['q', 79, -69]],
  [['q', -69, -100], ['q', -75, -98], ['q', -72, -103.5], ['s', -50, -94], ['m', -53, -116]],
  [['s', -20, -133], ['m', -37, -147], ['q', -24, -148], ['q', -34, -132]],
];
// Na primeira vez que cada monstro novo aparece, um aviso explica como ele luta.
const APRESENTAR = {
  q: 'Sombra Queimada! O fogo quase não machuca, e quando ela cai, explode: saia de perto!',
  m: 'Mini Golem de Magma! Quando ele ergue os punhos, saia do círculo vermelho ou pule.',
};
const apresentados = {};
function apresentarNovos(lista, atraso = 0) {
  let mostrou = false;
  for (const t of new Set(lista.map((g) => g[0]))) {
    if (!APRESENTAR[t] || apresentados[t]) continue;
    apresentados[t] = true;
    const texto = APRESENTAR[t];
    if (atraso <= 0) hud.aviso(texto, 3.6);
    else agendar(atraso, () => hud.aviso(texto, 3.6));
    atraso += 3.8;
    mostrou = true;
  }
  return mostrou;
}
// Emboscadas pelo caminho (aparecem quando o herói passa pelo lugar).
const EMBOSCADAS = [
  { quando: (h) => h.z < -22 && Math.abs(h.x) < 12, lista: [['s', -9, -43], ['s', 9, -46]], aviso: 'Salamandras de Lava! O fogo quase não machuca elas: use a garra ou a espada!' },
  { quando: (h) => h.z < -84 && h.z > -110 && Math.abs(h.x) < 15, lista: [['q', -3, -98], ['q', 4, -100], ['m', 0, -106]], aviso: 'Sombras do Anti-Herói!' },
  { quando: (h) => h.x > 24 && h.x < 50 && h.z < -66 && h.z > -94, lista: [['s', 44, -70], ['m', 47, -90]] },
];
// Pontos onde o herói volta quando cai (o mais perto de onde ele caiu).
const VOLTAS2 = [PONTOS2.inicio, { x: 0, z: -52, ang: Math.PI }, { x: -1, z: -112, ang: Math.PI }, { x: 46, z: -76, ang: Math.PI }];

function criarMonstro([tipo, x, z], id) {
  if (tipo === 's') return new Salamandra(cena, jogo, x, z, id);
  if (tipo === 'q') return new SombraQueimada(cena, jogo, x, z, id);
  if (tipo === 'm') return new MiniGolem(cena, jogo, x, z, id);
  return new Sombra(cena, jogo, x, z, id);
}

function quebrarSelo(s) {
  mundo2.quebrarSelo(s);
  prog.m2.selos[s.i] = true;
  som('selo');
  cam.tremer(0.6);
  const n = prog.m2.selos.filter(Boolean).length;
  if (n >= 3) {
    prog.m2.etapa = 2;
    mundo2.abrirPorta();
    agendar(0.6, () => { som('porta'); cam.tremer(0.5); });
    hud.aviso('Os três selos caíram! A porta do Templo de Lava se abriu, lá no norte.', 3.6);
  } else hud.aviso(`Selo de Sombra quebrado! (${n} de 3)`, 3);
}

function entrarNoTemplo2() {
  prog.m2.etapa = 3;
  mundo2.fecharPorta();
  som('porta');
  if (prog.kira && !mundo2.dentro(jogo.kira.pos)) jogo.kira.colocarPerto(heroi);
  if (prog.m2.coral && !mundo2.dentro(jogo.coral.pos)) jogo.coral.colocarPerto(heroi);
  hud.falar(FALAS.chefe2(prog.kira), () => {
    jogo.chefe.acordar();
    hud.aviso('Pule a onda de fogo! E acerte o núcleo quando o peito dele abrir.', 3.4);
  });
}

function pegarPedraBrasa(e) {
  mundo2.pegarPedra(e);
  prog.m2.brasas[e.i] = true;
  const n = prog.m2.brasas.filter(Boolean).length;
  som('pegar');
  efeitos.faiscas({ x: e.pos.x, y: (e.alto ? 6 : 1) + 0.5, z: e.pos.z }, 24, cores.fogoA, cores.laranja, 5, 0.25);
  hud.aviso(espadaPronta() ? `Pedra de Brasa! (${n} de ${BRASAS_TOTAL}) Leve ao Ferreiro: ele pode forjar uma espada nova!` : `Pedra de Brasa! (${n} de ${BRASAS_TOTAL})`, 3.2);
}

function forjar(nome) {
  som('forja');
  hud.falar(nome === 'brasa' ? FALAS.forjaBrasa : FALAS.forjaObsidiana, () => {
    ganharEspada(nome);
    const f = mundo2.ferreiro.pos;
    efeitos.faiscas({ x: f.x, y: 1.8, z: f.z }, 40, cores.fogoA, cores.laranja, 7, 0.3);
  });
}

function verificarLava() {
  const h = heroi.pos;
  if (heroi.vida <= 0) return;
  const naLava = h.y < 0.2 && mundo2.naLava(h.x, h.z, 0);
  if (!naLava) {
    if (heroi.noChao && h.y < 0.05 && mundo2.longeDaLava(h.x, h.z)) seguro.set(h.x, 0, h.z);
    return;
  }
  // queimou: perde um coração e volta para o último chão seguro
  efeitos.faiscas({ x: h.x, y: 0.5, z: h.z }, 20, cores.fogoA, cores.fogoB, 6, 0.3);
  efeitos.fumaca({ x: h.x, y: 0.4, z: h.z }, 8);
  som('queimou');
  heroi.invul = 0;
  heroi.esquivaT = 0;
  heroi.tomarDano(1, h.clone(), 'terreno');
  heroi.pos.copy(seguro);
  heroi.ant.copy(seguro);
  heroi.vel.set(0, 0, 0);
  heroi.empurrao.set(0, 0, 0);
  heroi.voando = false;
  heroi.vy = 0;
  heroi.noChao = true;
  if (!grupos.avisoLava) {
    grupos.avisoLava = true;
    hud.aviso('A lava queima! Use as pontes ou voe por cima.', 3);
  }
}

function gatilhosMundo2() {
  const h = heroi.pos;
  const m2 = prog.m2;
  const f = mundo2.ferreiro;
  const dF = dist2d(h, f.pos);
  if (dF < 12) f.grupo.rotation.y = girarPara(f.grupo.rotation.y, Math.atan2(h.x - f.pos.x, h.z - f.pos.z), 0.08);
  const pronta = espadaPronta();
  f.placa.visible = m2.etapa === 0 || !!pronta;
  if (m2.etapa === 0 && dF < 4.2) {
    m2.etapa = 1;
    f.placa.visible = false;
    hud.falar(FALAS.ferreiro, () => {
      ganharEspada('ferro');
      agendar(4.2, () => hud.aviso('Quebre os três Selos de Sombra', 2.6));
    });
    return;
  }
  if (m2.etapa >= 1 && pronta && dF < 4.2) { forjar(pronta); return; }

  // emboscadas pelo caminho
  EMBOSCADAS.forEach((e, i) => {
    if (grupos.emb[i] || !e.quando(h)) return;
    grupos.emb[i] = true;
    for (const g of e.lista) sombras.push(criarMonstro(g, 'emb' + i));
    if (!apresentarNovos(e.lista) && e.aviso) hud.aviso(e.aviso, 3);
  });
  // guardas dos selos aparecem quando o herói chega perto
  for (const s of mundo2.selos) {
    if (s.quebrado || grupos.guardas[s.i]) continue;
    if (dist2d(h, s.pos) < 24) {
      grupos.guardas[s.i] = true;
      for (const g of GUARDAS[s.i]) sombras.push(criarMonstro(g, 'selo' + s.i));
      hud.aviso(s.i === 1 ? 'O selo está na ilha! Vença os guardas da ilha e da margem.' : 'Guardas do Selo de Sombra!', 2.8);
      apresentarNovos(GUARDAS[s.i], 3);
    }
  }
  // Pedras de Brasa
  for (const e of mundo2.pedras) {
    if (e.pega) continue;
    const d = dist2d(h, e.pos);
    if (e.alto && h.y < 2.2) {
      if (d < 4 && !grupos.dicaAlto) {
        grupos.dicaAlto = true;
        hud.aviso(heroi.temAsas ? 'Está lá no alto: voe até ela!' : 'Está alto demais... só voando!', 2.6);
      }
      continue;
    }
    if (d < 1.9) pegarPedraBrasa(e);
  }
  // Coral preso: salamandras guardam a gaiola
  const gc = PONTOS2.gaiolaCoral;
  if (!grupos.gaiolaCoral && !m2.coral && dist2d(h, gc) < 17) {
    grupos.gaiolaCoral = true;
    sombras.push(new Salamandra(cena, jogo, gc.x - 4, gc.z + 4, 'gaiolaCoral'));
    sombras.push(new Salamandra(cena, jogo, gc.x + 4, gc.z + 3, 'gaiolaCoral'));
    hud.falar(FALAS.socorroCoral);
    return;
  }
  // fonte secreta: seca até o Coral ser solto; cheia, a Espada de Água está lá
  const fo = mundo2.fonte;
  const dFo = dist2d(h, fo.pos);
  if (!fo.cheia && dFo < 4 && !grupos.fonteSeca) {
    grupos.fonteSeca = true;
    hud.aviso('Uma fonte seca, escondida entre as pedras... parece que falta água aqui.', 3.4);
  }
  if (fo.cheia && !fo.pega && dFo < 1.9 && h.y < 2.5) { pegarEspadaAgua(); return; }
  // gêiseres jorrando
  for (const g of mundo2.geiseres) {
    if (g.estado === 'jorro' && dist2d(h, g.pos) < 1.9 && h.y < 7) heroi.tomarDano(1, g.pos, 'terreno');
  }
  // dica na ponte quebrada
  const pq = mundo2.ponteQuebrada;
  if (!grupos.avisoPonte && Math.abs(h.x - pq.x) < 5 && h.z < pq.z + 12 && h.z > pq.z + 2 && h.y < 0.5) {
    grupos.avisoPonte = true;
    hud.aviso(heroi.temAsas ? 'A ponte está quebrada! Pule e, no ar, aperte Pular de novo para voar.' : 'A ponte está quebrada... só voando!', 3.4);
  }
  if (m2.etapa === 2 && mundo2.dentro(h) && h.z < PONTOS2.porta.z - 6) entrarNoTemplo2();
  if (m2.etapa === 4) {
    if (premio && premio.livre && dist2d(h, premio.pos) < 1.9) pegarCoracaoChefe();
    else if (orbe && orbe.livre && dist2d(h, orbe.pos) < 1.9) pegarRugido();
  }
  // portal de volta para o Mundo 1
  const dP = dist2d(h, PONTOS2.portal);
  if (dP > 3.5) portalArmado = true;
  if (portalArmado && dP < 1.6 && h.y < 3) irParaMundo(1);
}

function objetivoMundo2() {
  const m2 = prog.m2;
  let principal = 'Templo 2 completo!';
  let pos = null;
  switch (m2.etapa) {
    case 0: principal = 'Fale com o Velho Ferreiro'; pos = mundo2.ferreiro.pos; break;
    case 1: {
      const n = m2.selos.filter(Boolean).length;
      principal = `Quebre os Selos de Sombra: ${n}/3`;
      const resta = mundo2.selos.filter((s) => !s.quebrado).sort((a, b) => dist2d(heroi.pos, a.pos) - dist2d(heroi.pos, b.pos))[0];
      pos = resta && resta.pos;
      break;
    }
    case 2: principal = 'Voe sobre a ponte quebrada e entre no Templo de Lava'; pos = PONTOS2.porta; break;
    case 3: principal = 'Vença o Golem de Magma'; break;
    case 4: {
      principal = premio && orbe ? 'Pegue o coração e o Rugido do Dragão' : premio ? 'Pegue o Coração de Dragão' : 'Pegue o Rugido do Dragão';
      const alvo = [premio, orbe].filter(Boolean).sort((a, b) => dist2d(heroi.pos, a.pos) - dist2d(heroi.pos, b.pos))[0];
      pos = alvo && alvo.pos;
      break;
    }
    case 5: principal = 'Templo 2 completo! Explore as Terras de Lava'; break;
    default: break;
  }
  const n = m2.brasas.filter(Boolean).length;
  const pronta = espadaPronta();
  let brasa = `Pedras de Brasa: ${n}/${BRASAS_TOTAL}`;
  if (pronta) {
    brasa += ' · leve ao Ferreiro: espada nova!';
    if (m2.etapa !== 3 && m2.etapa !== 4) pos = mundo2.ferreiro.pos;
  } else if (!prog.espadas.includes('brasa')) brasa += ` · com ${CUSTO.brasa}, o Ferreiro forja uma espada`;
  else if (!prog.espadas.includes('obsidiana')) {
    const f = CUSTO.obsidiana - brasasGuardadas();
    brasa += ` · ${f === 1 ? 'falta 1' : `faltam ${f}`} para a Espada de Obsidiana`;
  }
  const sec = [brasa];
  if (m2.etapa >= 1 && m2.etapa <= 2) sec.push('A lava queima: use as pontes ou voe');
  if (m2.etapa >= 1) {
    if (!m2.coral) sec.push('Alguém pede socorro a oeste, depois da primeira ponte');
    else if (!prog.espadas.includes('agua')) sec.push('Segredo do Coral: onde o sol nasce, perto de onde você chegou...');
    else sec.push('Coral, da linhagem do Kraken, está com você');
  }
  if (m2.etapa === 5) sec.push('O portal do acampamento leva de volta ao Mundo 1');
  return { principal, sec, pos };
}

// ---------------- Ciclo do jogo ----------------
let salvarT = 0;
function atualizarJogo(dt) {
  if (noMundo2()) prog.m2.tempo += dt; else prog.tempo += dt;
  salvarT += dt;
  if (salvarT > 5) { salvarT = 0; salvarLocal(); }
  timers = timers.filter((t) => { t.t -= dt; if (t.t <= 0) { t.fn(); return false; } return true; });
  if (entrada.trocar) trocarArma();
  heroi.atualizar(dt, entrada, cam);
  if (noMundo2()) verificarLava();
  if (!dicaMostrada && (entrada.mx || entrada.my)) { dicaMostrada = true; setTimeout(() => hud.esconderDica(), 2500); }
  if (jogo.kira.grupo.visible) jogo.kira.atualizar(dt, heroi, tempo);
  if (jogo.coral.grupo.visible) jogo.coral.atualizar(dt, heroi, tempo);
  for (const s of sombras) s.atualizar(dt, heroi, sombras);
  sombras = sombras.filter((s) => s.estado !== 'morto');
  jogo.chefe.atualizar(dt, heroi);
  for (const b of bolas) b.atualizar(dt);
  bolas = bolas.filter((b) => !b.fim);
  atualizarLava(dt, jogo, heroi);

  coletaveis = coletaveis.filter((c) => {
    c.t += dt;
    c.grupo.rotation.y += dt * 2.5;
    c.grupo.position.y = 0.8 + Math.sin(c.t * 3) * 0.15;
    if (heroi.vida > 0 && heroi.vida < heroi.vidaMax && dist2d(heroi.pos, c.grupo.position) < 1.4) {
      heroi.vida++;
      som('pegar');
      efeitos.faiscas(c.grupo.position, 12, cores.branco, cores.rosa, 4);
      cena.remove(c.grupo);
      return false;
    }
    if (c.t > 25) { cena.remove(c.grupo); return false; }
    return true;
  });
  for (const b of [orbe, premio]) {
    if (!b) continue;
    b.t += dt;
    b.grupo.rotation.y += dt * 1.5;
    b.grupo.position.y = b.altura + Math.sin(b.t * 2) * 0.25;
    if (b === orbe && Math.random() < 0.4) efeitos.chama({ x: b.pos.x, y: b.grupo.position.y, z: b.pos.z }, 0.8);
    const perto = Math.min(1, Math.max(0.1, (dist2d(heroi.pos, b.pos) - 3) / 10));
    b.feixe.userData.material.opacity = 0.25 * perto;
  }
  // portal do Mundo 1 girando
  if (portal1.grupo.visible) {
    portal1.disco.rotation.z += dt * 1.2;
    portal1.disco2.rotation.z -= dt * 2;
    portal1.matDisco.opacity = 0.5 + Math.sin(tempo * 3) * 0.15;
  }

  if (!hud.emDialogo() && estado === 'jogando') {
    if (noMundo2()) gatilhosMundo2(); else gatilhosMundo1();
  }

  if (heroi.vida <= 0) {
    quedaT += dt;
    if (quedaT > 1.3) cair();
  } else quedaT = 0;
  if (vitoriaT > 0) {
    vitoriaT -= dt;
    if (vitoriaT <= 0) celebrarTemplo();
  }
}

function atualizarHud() {
  hud.vida(heroi.vida, heroi.vidaMax);
  hud.energia(heroi.energia / 100, heroi.cansado);
  hud.rugido(heroi.temRugido, 1 - heroi.rugidoCd / RUGIDO.cd);
  const lutando = etapaAtual() === 3 && jogo.chefe.ativo();
  hud.chefe(lutando, jogo.chefe.vida / jogo.chefe.vidaMax, noMundo2() ? 'Golem de Magma' : 'Cobra de Madeira');
  const o = noMundo2() ? objetivoMundo2() : objetivoMundo1();
  hud.missao(o.principal, o.sec, lutando);
  // na etapa 4 os prêmios já têm o próprio feixe de luz
  mundo.objetivo((estado === 'jogando' || estado === 'pausa') && etapaAtual() !== 4 ? o.pos : null);
}

function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, Math.max(0, (agora - ultimo) / 1000));
  ultimo = agora;
  tempo += dt;
  lerEntrada(dt);

  if (estado === 'jogando') {
    if (entrada.pausa) pausar();
    else if (hud.emDialogo()) {
      somFogo(false);
      hud.atualizar(dt, entrada.avancar);
    } else {
      hud.atualizar(dt, false);
      atualizarJogo(dt);
    }
  } else {
    hud.atualizar(dt, false);
    if (estado === 'pausa' && entrada.pausa) retomar();
  }

  const emTitulo = estado === 'titulo' || estado === 'historia' || estado === 'carregando';
  if (emTitulo && !noMundo2()) cam.orbitar(tempo, dt);
  else cam.atualizar(dt, heroi.pos, mundo.dentro(heroi.pos));

  mundo.atualizar(dt, tempo, emTitulo && !noMundo2() ? null : heroi.pos);
  efeitos.atualizar(dt);

  const foco = emTitulo && !noMundo2() ? cam.olhar : heroi.pos;
  sol.target.position.set(foco.x, 0, foco.z);
  sol.position.copy(sol.target.position).add(SOL_OFF);

  if (!emTitulo) atualizarHud();
  renderer.render(cena, camera);
  limparEntrada();
}

// ---------------- Telas e estados ----------------
const telas = ['telaTitulo', 'telaHistoria', 'telaPausa', 'telaCaiu'];
function mostrarTela(id) {
  for (const t of telas) $(t).classList.toggle('oculto', t !== id);
  const alvo = id && $(id).querySelector('.bGrande:not(.oculto)');
  if (alvo && !entrada.toque) alvo.focus({ preventScroll: true });
}

function recriarChefe() {
  jogo.chefe.destruir();
  jogo.chefe = noMundo2()
    ? new GolemMagma(cena, jogo, PONTOS2.chefe.x, PONTOS2.chefe.z, PONTOS2.colunas, { x0: -15.5, x1: 15.5, z0: -236.5, z1: -197 })
    : new CobraDeMadeira(cena, jogo, PONTOS.chefe.x, PONTOS.chefe.z);
}

function removerSombra(s) {
  if (s.estado === 'morto') return;
  if (s.remover) { s.remover(); s.estado = 'morto'; return; }
  cena.remove(s.grupo);
  s.matCorpo.dispose();
  s.matOlho.dispose();
  s.estado = 'morto';
}

function garantirMundo2() {
  if (mundo2) return;
  grupoM2 = new THREE.Group();
  grupoM2.visible = false;
  cena.add(grupoM2);
  mundo2 = criarMundoLava(grupoM2, efeitos);
  criarSeloAlvos();
  criarGaiolaCoralAlvo();
}

function limparTudo() {
  for (const s of sombras) removerSombra(s);
  sombras = [];
  for (const b of bolas) cena.remove(b.mesh);
  bolas = [];
  for (const c of coletaveis) cena.remove(c.grupo);
  coletaveis = [];
  if (orbe) { cena.remove(orbe.grupo, orbe.feixe); orbe = null; }
  if (premio) { cena.remove(premio.grupo, premio.feixe); premio = null; }
  limparLava();
  timers = [];
}

// Monta o mundo atual (prog.mundo) a partir do progresso. "chegada" = onde o herói aparece.
function prepararMundo(chegada) {
  if (noMundo2()) garantirMundo2();
  limparTudo();
  mundo = noMundo2() ? mundo2 : mundo1;
  jogo.mundo = mundo;
  grupoM1.visible = !noMundo2();
  if (grupoM2) grupoM2.visible = noMundo2();
  aplicarClima(prog.mundo);
  recriarChefe();
  if (noMundo2()) {
    mundo2.reiniciar(prog);
    grupos = { emb: EMBOSCADAS.map(() => false), guardas: [false, false, false], avisoPonte: false, avisoLava: false, dicaAlto: false, gaiolaCoral: prog.m2.coral, fonteSeca: false };
  } else {
    mundo1.reiniciar(prog);
    grupos = { g1: prog.etapa >= 2, g2: prog.etapa >= 2, gaiola: prog.kira, guarda: prog.coracoes[1], dicaAlto: false };
  }
  portal1.grupo.visible = prog.etapa >= 5;
  heroi.vidaMax = vidaDoProg();
  heroi.temAsas = !!prog.asas;
  heroi.asasFixas = !!prog.asas;
  if (prog.asas) heroi.ganharAsas(prog.asas);
  heroi.temRugido = !!prog.m2.rugido;
  equipar(prog.arma);
  const cp = chegada || pontoDeVolta();
  heroi.reiniciar(cp.x, cp.z, cp.ang);
  seguro.set(cp.x, 0, cp.z);
  portalArmado = false;
  prepararKira();
  hud.fecharDialogo();
  vitoriaT = 0;
  quedaT = 0;
  cam.atualizar(0.016, heroi.pos, mundo.dentro(heroi.pos), true);
}

function prepararKira() {
  const k = jogo.kira;
  k.grupo.visible = !noMundo2() || prog.kira;
  if (prog.kira) { k.libertar(); k.colocarPerto(heroi); } else if (!noMundo2()) k.prender();
  else k.ativa = false;
  // Coral: só existe no Mundo 2 (preso na gaiola até ser solto)
  const c = jogo.coral;
  c.grupo.visible = noMundo2();
  if (noMundo2()) {
    if (prog.m2.coral) { c.libertar(); c.colocarPerto(heroi); } else c.prender();
  } else c.ativa = false;
}

// Onde o herói volta (ao recomeçar ou cair).
function pontoDeVolta(onde) {
  if (!noMundo2()) return prog.etapa >= 2 && prog.etapa < 5 ? PONTOS.frenteTemplo : prog.etapa >= 5 ? CHEGADA1 : PONTOS.inicio;
  if (prog.m2.etapa >= 2 && (!onde || onde.z < -165)) return PONTOS2.frenteTemplo;
  if (!onde) return PONTOS2.inicio;
  return VOLTAS2.slice().sort((a, b) => dist2d(a, onde) - dist2d(b, onde))[0];
}

// Começa do zero (Mundo 1).
function novoJogo() {
  prog = progNovo();
  prepararMundo();
}

// Continua um progresso guardado (quando a página atualiza para uma versão nova).
function continuarJogo(base) {
  prog = Object.assign(progNovo(), JSON.parse(JSON.stringify(base)));
  prog.m2 = Object.assign(m2Novo(), prog.m2 || {});
  if (!Array.isArray(prog.espadas)) prog.espadas = [];
  if (!prog.mundo) prog.mundo = 1;
  if (noMundo2()) {
    if (prog.m2.etapa >= 3 && prog.m2.etapa < 5) { prog.m2.etapa = 2; prog.m2.coracaoChefe = false; prog.m2.rugido = false; }
  } else {
    if (prog.etapa >= 3 && prog.etapa < 5) { prog.etapa = 2; prog.coracaoChefe = false; prog.asas = false; }
    if (prog.etapa === 1) prog.mortosEstrada = 0;
  }
  prepararMundo();
}

// Começa direto no Mundo 2, como quem já completou o Templo 1 (com Kira e as Asas de Dragão).
function jogarMundo2Direto() {
  prog = progNovo();
  Object.assign(prog, { mundo: 2, etapa: 5, asas: 'dragao', coracaoChefe: true, kira: true });
  prepararMundo();
}

// Guarda o progresso no aparelho (quando dá para continuar dele).
// (com o Templo 1 completo também dá: o herói volta perto do portal)
function podeContinuar(p) { return !!p && (p.mundo === 2 || p.etapa > 0); }
// Guarda o progresso (o jogo também guarda sozinho a cada 5 segundos). Devolve true se guardou.
function salvarLocal() {
  try {
    if (podeContinuar(prog)) { localStorage.setItem(CHAVE_SALVO, JSON.stringify(prog)); return true; }
    localStorage.removeItem(CHAVE_SALVO);
  } catch (e) { /* sem espaço ou bloqueado: tudo bem */ }
  return false;
}

// Botão Salvar, no menu de pausa
function salvarPeloBotao() {
  const ok = salvarLocal();
  $('salvoMsg').textContent = ok
    ? 'Jogo salvo! Na tela inicial, toque em Continuar para voltar a este ponto da aventura.'
    : podeContinuar(prog)
      ? 'Não deu para salvar: este navegador não deixa guardar nada.'
      : 'Ainda não tem nada para salvar: fale com o Mestre primeiro.';
  if (ok) som('pegar');
}

// Viaja pelo portal (a tela escurece, troca o mundo e clareia).
// Montar o Mundo 2 pela primeira vez é pesado (no celular pode levar alguns segundos):
// aparece "Abrindo o portal…" e, se der algum erro, o herói fica no mundo onde estava.
function irParaMundo(n) {
  if (estado === 'viajando') return;
  estado = 'viajando';
  somFogo(false);
  soltarTudo();
  som('portal');
  $('fade').classList.add('ver');
  const pesado = n === 2 && !mundo2;
  if (pesado) {
    setTimeout(() => {
      $('carregando').textContent = 'Abrindo o portal…';
      $('carregando').classList.remove('oculto');
    }, 460);
  }
  setTimeout(() => {
    const antes = prog.mundo;
    let foi = true;
    try {
      prog.mundo = n;
      salvarLocal();
      prepararMundo(n === 2 ? PONTOS2.inicio : CHEGADA1);
      // prepara as cores e sombras do mundo novo agora, para o primeiro quadro não travar
      if (pesado) renderer.compile(cena, camera);
    } catch (e) {
      console.error(e);
      foi = false;
      prog.mundo = antes;
      try { prepararMundo(antes === 2 ? PONTOS2.inicio : CHEGADA1); } catch (e2) { console.error(e2); }
    }
    $('carregando').classList.add('oculto');
    mostrarTela(null);
    hud.mostrar(true);
    estado = 'jogando';
    $('fade').classList.remove('ver');
    if (!foi) hud.aviso('O portal falhou desta vez. Tente de novo!', 3);
    else hud.aviso(n === 2 ? 'Mundo 2: Terras de Lava' : 'Mundo 1: a floresta do Templo de Madeira', 2.6);
  }, pesado ? 540 : 520);
}

function comecarJogo() {
  estado = 'jogando';
  mostrarTela(null);
  hud.mostrar(true);
  soltarTudo();
  if (!dicaMostrada) {
    hud.dica(entrada.toque
      ? 'Arraste no lado esquerdo para andar. Pular, Garra, Fogo e Esquiva ficam à direita.'
      : 'WASD andar · Espaço pula · J ataca · K fogo (segure) · L esquiva · Q troca a arma');
  }
}

function pausar() {
  estado = 'pausa';
  somFogo(false);
  soltarTudo();
  $('salvoMsg').textContent = '';
  mostrarTela('telaPausa');
}

function retomar() {
  estado = 'jogando';
  soltarTudo();
  mostrarTela(null);
}

function cair() {
  estado = 'caiu';
  if (noMundo2()) prog.m2.quedas++; else prog.quedas++;
  som('caiu');
  somFogo(false);
  soltarTudo();
  let texto;
  if (noMundo2()) {
    texto = prog.m2.etapa === 3
      ? 'O Golem de Magma venceu desta vez. Pule a onda de fogo, fuja da bola que quica e ataque o núcleo quando o peito dele abrir!'
      : 'Os monstros foram mais rápidos desta vez. Contra as Salamandras de Lava, use a espada ou a garra: o fogo quase não machuca elas.';
  } else {
    texto = prog.etapa === 3
      ? 'A Cobra de Madeira venceu desta vez. Quando o chão ficar vermelho, saia de perto, use a esquiva ou pule na hora da cabeçada.'
      : 'As sombras foram mais rápidas desta vez. Use a esquiva e o sopro de fogo!';
  }
  $('caiuTexto').textContent = texto;
  mostrarTela('telaCaiu');
}

function renascer() {
  const onde = heroi.pos.clone();
  if (etapaAtual() === 3) {
    if (noMundo2()) prog.m2.etapa = 2; else prog.etapa = 2;
    for (const s of sombras) if (s.grupoId === 'chefe') removerSombra(s);
    sombras = sombras.filter((s) => s.estado !== 'morto');
    recriarChefe();
    mundo.abrirPorta();
  }
  const cp = pontoDeVolta(onde);
  heroi.reiniciar(cp.x, cp.z, cp.ang);
  seguro.set(cp.x, 0, cp.z);
  for (const s of sombras) s.voltarParaCasa();
  for (const b of bolas) cena.remove(b.mesh);
  bolas = [];
  limparLava();
  if (prog.kira) jogo.kira.colocarPerto(heroi);
  if (noMundo2() && prog.m2.coral) jogo.coral.colocarPerto(heroi);
  cam.atualizar(0.016, heroi.pos, false, true);
  hud.fecharDialogo();
  comecarJogo();
}

// Templo completo: uma comemoração dentro do jogo (sem tela e sem botão). O jogo continua;
// no Mundo 1, o caminho para o Mundo 2 é o portal na frente do templo.
function celebrarTemplo() {
  salvarLocal();
  if (noMundo2()) {
    hud.aviso('Templo 2 completo! O Golem de Magma está livre, e o Rugido do Dragão é seu.', 4.2);
    agendar(4.4, () => hud.aviso('As Asas de Fogo esperam no Templo 3, que o time ainda vai inventar...', 4.2));
  } else {
    hud.aviso('Templo 1 completo! A Cobra de Madeira está livre.', 3.6);
    agendar(3.8, () => hud.aviso('Um portal se abriu na frente do templo: entre nele quando quiser ir para as Terras de Lava!', 4.6));
  }
}

function mostrarHistoria() {
  $('hTitulo').textContent = 'O sangue acordou';
  $('hTexto1').textContent = 'Você era um humano comum, de uma vila tranquila.';
  $('hTexto2').textContent = 'Até o dia em que o Anti-Herói chegou. As sombras dele tomaram a estrada, a Cobra de Madeira, guardiã do templo, foi corrompida e algo acordou nas suas veias: sangue de dragão.';
  estado = 'historia';
  mostrarTela('telaHistoria');
}

function redimensionar() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  cam.retrato = w < h;
  camera.fov = w < h ? 62 : 50;
  camera.updateProjectionMatrix();
}

// ---------------- Início ----------------
function iniciar(dados) {
  dados = dados || {};
  const p = dados.prog || lerSalvoLocal();
  const salvo = podeContinuar(p) ? p : null;
  $('bContinuar').classList.toggle('oculto', !salvo);

  iniciarEntrada(tela);
  hud.som(somLigado());

  $('bJogar').addEventListener('click', () => {
    iniciarSom();
    novoJogo();
    mostrarHistoria();
  });
  $('bContinuar').addEventListener('click', () => {
    iniciarSom();
    if (salvo && salvo.mundo === 2 && !mundo2) {
      // montar o Mundo 2 é pesado: mostra a tela "carregando" antes
      $('carregando').textContent = 'Abrindo o portal…';
      $('carregando').classList.remove('oculto');
      setTimeout(() => {
        continuarJogo(salvo);
        $('carregando').classList.add('oculto');
        comecarJogo();
      }, 40);
      return;
    }
    continuarJogo(salvo);
    comecarJogo();
  });
  $('bComecar').addEventListener('click', () => { iniciarSom(); comecarJogo(); });
  $('bPausa').addEventListener('click', () => { if (estado === 'jogando') pausar(); });
  $('bArma').addEventListener('click', () => { iniciarSom(); trocarArma(); });
  $('bVoltar').addEventListener('click', retomar);
  $('bSalvar').addEventListener('click', salvarPeloBotao);
  $('bTentar').addEventListener('click', renascer);
  $('bSom').addEventListener('click', () => { iniciarSom(); hud.som(alternarSom()); });
  for (const b of ['bSom', 'bPausa', 'bArma']) $(b).addEventListener('pointerdown', (e) => e.stopPropagation());

  addEventListener('resize', redimensionar);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && estado === 'jogando') { salvarLocal(); pausar(); }
  });
  redimensionar();

  novoJogo();
  cam.orbitar(0, 1);
  renderer.render(cena, camera);
  $('carregando').classList.add('oculto');
  estado = 'titulo';
  mostrarTela('telaTitulo');
  requestAnimationFrame(quadro);
}

// Guarda o progresso quando a página é atualizada para uma versão nova.
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) {
  hot.snapshot(() => ({
    prog: ['jogando', 'pausa', 'caiu'].includes(estado) && podeContinuar(prog) ? prog : null,
  }));
}
if (hot && hot.ready) hot.ready(iniciar);
else iniciar(hot && hot.data ? hot.data : {});

// Ajuda para testes automáticos (não muda nada no jogo).
window.__jogo = {
  jogo,
  renderer,
  get prog() { return prog; },
  get estado() { return estado; },
  get sombras() { return sombras; },
  get mundo2() { return mundo2; },
  get seguro() { return seguro; },
  premioPos() { return { premio: premio && premio.pos, orbe: orbe && orbe.pos }; },
  teleporte(x, z, ang) { heroi.pos.set(x, 0, z); heroi.ant.copy(heroi.pos); seguro.set(x, 0, z); if (ang !== undefined) heroi.ang = ang; },
  pular(etapa) {
    if (etapa >= 2 && prog.etapa < 2) { prog.etapa = 1; prog.mortosEstrada = 7; abrirTemplo(); grupos.g1 = grupos.g2 = true; }
  },
  irParaMundo,
  // começa direto no Mundo 2 (só para testes: no jogo, o caminho é o portal)
  mundo2Direto() { iniciarSom(); jogarMundo2Direto(); comecarJogo(); },
  // Mundo 2: 1 = já falou com o Ferreiro (ganha a Espada de Ferro); 2 = selos quebrados
  pular2(etapa) {
    if (!noMundo2()) return;
    if (prog.m2.etapa === 0 && etapa >= 1) { prog.m2.etapa = 1; mundo2.ferreiro.placa.visible = false; ganharEspada('ferro'); }
    if (etapa >= 2) for (const s of mundo2.selos) if (!s.quebrado) { mundo2.baixarEscudo(s); quebrarSelo(s); }
  },
  pegarBrasas(n) { for (const e of mundo2.pedras.slice(0, n)) if (!e.pega) pegarPedraBrasa(e); },
  gaiolaCoral: () => gaiolaCoralAlvo,
};
