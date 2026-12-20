// Crônicas do Dragão: As Sombras dos Templos. Protótipo do Templo 1.
// Este arquivo junta tudo: cena 3D, missões, diálogos e telas.

import * as THREE from '../vendor/three.module.min.js';
import { iniciarEntrada, lerEntrada, limparEntrada, entrada, soltarTudo, usarToque } from './entrada.js';
import { iniciarSom, som, somFogo, alternarSom, somLigado } from './som.js';
import { Efeitos, cores } from './efeitos.js';
import { criarMundo, PONTOS } from './mundo.js';
import { Heroi, Aliada, Sombra, BolaDeFogo } from './personagens.js';
import { CobraDeMadeira } from './chefao.js';
import { CameraJogo } from './camera.js';
import { hud } from './hud.js';
import { coracaoModelo, coracaoGrandeModelo, orbeModelo, feixeModelo } from './modelos.js';
import { dist2d, girarPara } from './util.js';

const $ = (id) => document.getElementById(id);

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
    if (comKira) l.push(['Kira', 'Ela está corrompida! Quando o chão ficar vermelho, saia de perto ou pule na hora da cabeçada. E se ela der o bote e bater numa coluna, fica tonta!']);
    else l.push(['Você', '(Quando o chão ficar vermelho, é melhor sair de perto... ou pular na hora certa.)']);
    return l;
  },
  fim: [
    ['Voz da Cobra', 'Obrigada, herói. A escuridão saiu da minha madeira.'],
    ['Voz da Cobra', 'Leve o meu Coração de Dragão e o poder deste templo: as Asas de Dragão.'],
    ['Voz da Cobra', 'Dizem que no terceiro templo estão as Asas de Fogo, que voam ainda mais alto...'],
    ['Voz da Cobra', 'Mas cuidado: o Anti-Herói não age sozinho...'],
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
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const cena = new THREE.Scene();
{
  const cv = document.createElement('canvas');
  cv.width = 4;
  cv.height = 256;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#5b83c4');
  g.addColorStop(0.45, '#a8b8d6');
  g.addColorStop(0.75, '#f4c99c');
  g.addColorStop(1, '#f0a872');
  c.fillStyle = g;
  c.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  cena.background = tex;
}
cena.fog = new THREE.Fog('#eec49c', 60, 235);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
const sol = new THREE.DirectionalLight('#ffd3a0', 2.9);
sol.castShadow = true;
sol.shadow.mapSize.set(toqueProvavel ? 1024 : 2048, toqueProvavel ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 160 });
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.04;
cena.add(new THREE.HemisphereLight('#ffe9cc', '#4f6a36', 1.5), new THREE.AmbientLight('#8fa6d6', 0.35), sol, sol.target);
const SOL_OFF = new THREE.Vector3(-34, 42, 26);

// ---------------- Objetos do jogo ----------------
const efeitos = new Efeitos(cena);
const mundo = criarMundo(cena, efeitos);
const cam = new CameraJogo(camera);
const jogo = { cena, efeitos, mundo, cam };
jogo.heroi = new Heroi(cena, jogo);
jogo.kira = new Aliada(cena, jogo);
jogo.chefe = new CobraDeMadeira(cena, jogo, PONTOS.chefe.x, PONTOS.chefe.z);
const heroi = jogo.heroi;

let sombras = [];
let bolas = [];
let coletaveis = [];
let orbe = null;
let premio = null; // Coração de Dragão que o chefão deixa
let timers = [];
let grupos = { g1: false, g2: false, gaiola: false, guarda: false, dicaAlto: false };
let estado = 'carregando';
let tempo = 0;
let ultimo = 0;
let quedaT = 0;
let vitoriaT = 0;
let dicaMostrada = false;

const progNovo = () => ({
  etapa: 0, mortosEstrada: 0, coracoes: [false, false, false], coracaoChefe: false, asas: false,
  kira: false, quedas: 0, tempo: 0,
});
let prog = progNovo();

const agendar = (t, fn) => timers.push({ t, fn });
const VIDA_BASE = 6;
// Vida máxima: 6 corações + 1 por Coração de Dragão (3 no mundo e 1 do chefão).
const vidaDoProg = () => VIDA_BASE + prog.coracoes.filter(Boolean).length + (prog.coracaoChefe ? 1 : 0);

// ---------------- Alvos e dano ----------------
const gaiolaAlvo = {
  pos: mundo.gaiola.pos,
  raio: 1.35,
  ehChefe: false,
  acc: 0,
  atingivel: () => !mundo.gaiola.quebrada,
  receberDano(n) {
    if (n >= 15) this.golpe();
    else {
      this.acc += n;
      if (this.acc >= 22) { this.acc = 0; this.golpe(); }
    }
  },
  golpe() {
    const g = mundo.gaiola;
    if (g.quebrada) return;
    g.vida--;
    g.piscar = 0.15;
    efeitos.faiscas({ x: g.pos.x, y: 1.5, z: g.pos.z }, 10, cores.roxo, cores.roxoEsc, 5);
    som('quebra');
    if (g.vida <= 0) libertarKira();
  },
};

// Ponto de um alvo mais perto de quem ataca. A Cobra é comprida: vale a cabeça ou qualquer gomo do corpo.
const _ponto = { x: 0, z: 0, r: 0 };
function pontoAlvo(a, origem) {
  if (a.pontoPerto) return a.pontoPerto(origem);
  _ponto.x = a.pos.x; _ponto.z = a.pos.z; _ponto.r = a.raio;
  return _ponto;
}

function alvos(incGaiola) {
  const L = [];
  for (const s of sombras) if (s.atingivel()) L.push(s);
  if (jogo.chefe.atingivel()) L.push(jogo.chefe);
  if (incGaiola && gaiolaAlvo.atingivel()) L.push(gaiolaAlvo);
  return L;
}

jogo.maisProximo = (pos, alcance, ang, meia, incGaiola) => {
  let melhor = null, md = Infinity;
  for (const a of alvos(incGaiola)) {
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

function atingidos(origem, ang, alcance, meia, incGaiola) {
  const fx = Math.sin(ang), fz = Math.cos(ang);
  return alvos(incGaiola).filter((a) => {
    const p = pontoAlvo(a, origem);
    const dx = p.x - origem.x, dz = p.z - origem.z;
    const dd = Math.hypot(dx, dz) || 0.001;
    if (dd - p.r > alcance) return false;
    if (dd > p.r + 0.5 && (dx * fx + dz * fz) / dd < Math.cos(meia)) return false;
    return true;
  });
}

jogo.danoArco = (origem, ang, alcance, meia, dano) => {
  const lista = atingidos(origem, ang, alcance, meia, true);
  for (const a of lista) {
    a.receberDano(dano, origem);
    const p = pontoAlvo(a, origem);
    const dx = p.x - origem.x, dz = p.z - origem.z;
    const dd = Math.hypot(dx, dz) || 1;
    efeitos.faiscas({ x: p.x - (dx / dd) * p.r * 0.7, y: a.ehChefe ? 1.4 : 1.1, z: p.z - (dz / dd) * p.r * 0.7 }, 8, cores.branco, a.ehChefe ? cores.madeira : cores.ouro, 5);
  }
  if (lista.length) { som('acerto'); cam.tremer(0.15); }
};

jogo.danoCone = (origem, ang, alcance, meia, dano) => {
  for (const a of atingidos(origem, ang, alcance, meia, true)) {
    a.receberDano(dano, origem);
    if (Math.random() < 0.15) {
      const p = pontoAlvo(a, origem);
      efeitos.faiscas({ x: p.x, y: a.ehChefe ? 1.4 : 1.1, z: p.z }, 2, cores.fogoA, cores.fogoB, 3);
    }
  }
};

jogo.lancarBolaFogo = (origem, alvo, dano) => bolas.push(new BolaDeFogo(cena, jogo, origem, alvo, dano));
jogo.aviso = (t, d) => hud.aviso(t, d);

jogo.aoHeroiFerido = (n) => {
  hud.dano();
  cam.tremer(0.35 + n * 0.2);
};

jogo.aoMorrerSombra = (s) => {
  if (s.grupoId === 'estrada') {
    prog.mortosEstrada++;
    if (prog.mortosEstrada >= 7 && prog.etapa === 1) abrirTemplo();
  }
  if (heroi.vida > 0 && heroi.vida < heroi.vidaMax && Math.random() < 0.35) soltarCoracao(s.pos);
};

jogo.invocarSombras = () => {
  for (const [x, z] of [[-9, -100], [9, -100], [0, -116]]) sombras.push(new Sombra(cena, jogo, x, z, 'chefe'));
  hud.aviso('A Cobra chamou sombras!', 2);
};

jogo.aoChefeCair = () => {
  for (const s of sombras) if (s.grupoId === 'chefe' && s.estado !== 'morto') s.morrer();
};

jogo.aoChefeDesmoronar = (pos) => {
  prog.etapa = 4;
  // o Coração de Dragão cai onde o chefão desmoronou; as asas aparecem na frente do altar
  const cz = Math.abs(pos.x) < 4 && pos.z < -113 ? -110 : pos.z;
  premio = criarBrilhante(coracaoGrandeModelo(), '#ff4a6a', pos.x, cz, 1.3);
  orbe = criarBrilhante(orbeModelo(), '#ffd166', 0, -116.5, 1.4);
  mundo.abrirPorta();
  mundo.purificar();
  agendar(1.6, () => hud.falar(FALAS.fim, () => {
    premio.livre = true;
    orbe.livre = true;
    hud.aviso('Pegue o coração e as asas', 2.5);
  }));
};

// ---------------- Missões ----------------
function spawnGrupo(c, n, id) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    sombras.push(new Sombra(cena, jogo, c.x + Math.cos(a) * 3.2, c.z + Math.sin(a) * 3.2, id));
  }
}

function abrirTemplo() {
  prog.etapa = 2;
  mundo.abrirPorta();
  som('porta');
  cam.tremer(0.4);
  hud.aviso('A porta do templo se abriu!', 3);
}

function libertarKira() {
  mundo.quebrarGaiola();
  prog.kira = true;
  jogo.kira.libertar();
  hud.falar(FALAS.kira, () => {
    som('amizade');
    hud.aviso('Nova amizade: Kira, da linhagem da fênix', 3.2);
  });
}

function ganharCoracao(texto) {
  heroi.vidaMax = vidaDoProg();
  heroi.vida = heroi.vidaMax;
  som('coracao');
  hud.aviso(texto, 3.2);
}

function pegarCoracaoMundo(e) {
  mundo.pegarCoracao(e);
  prog.coracoes[e.i] = true;
  const n = prog.coracoes.filter(Boolean).length;
  ganharCoracao(n === 3 ? 'Achou os 3 Corações de Dragão do mundo! +1 coração' : `Coração de Dragão! +1 coração (${n} de 3)`);
}

function entrarNoTemplo() {
  prog.etapa = 3;
  mundo.fecharPorta();
  som('porta');
  if (prog.kira && !mundo.dentro(jogo.kira.pos)) jogo.kira.colocarPerto(heroi);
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
  prog.coracaoChefe = true;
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

function concluirTemplo() {
  prog.etapa = 5;
  som('vitoria');
  vitoriaT = 3.6;
}

function gatilhos() {
  const h = heroi.pos;
  const m = mundo.mestre;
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
  for (const e of mundo.coracoes) {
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
  if (prog.etapa === 2 && mundo.dentro(h) && h.z < -93.5) entrarNoTemplo();
  if (prog.etapa === 4) {
    if (premio && premio.livre && dist2d(h, premio.pos) < 1.9) pegarCoracaoChefe();
    else if (orbe && orbe.livre && dist2d(h, orbe.pos) < 1.9) pegarAsas();
  }
}

function objetivo() {
  let principal = 'Templo 1 completo!';
  let pos = null;
  switch (prog.etapa) {
    case 0: principal = 'Fale com o Mestre'; pos = mundo.mestre.pos; break;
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
    case 5: principal = 'Templo 1 completo! Voe e explore'; break;
    default: break;
  }
  if (pos) {
    const d = Math.round(dist2d(heroi.pos, pos));
    if (d > 6) principal += ` · ${d} m`;
  }
  const n = prog.coracoes.filter(Boolean).length;
  const sec = [
    `Corações escondidos: ${n}/3`,
    prog.kira ? 'Kira, da linhagem da fênix, está com você' : 'Alguém pede socorro na floresta, perto do templo',
  ];
  if (prog.etapa === 5 && !prog.coracoes[2]) sec.push('Dica: um coração fica no alto de uma rocha');
  return { principal, sec, pos };
}

// ---------------- Ciclo do jogo ----------------
function atualizarJogo(dt) {
  prog.tempo += dt;
  timers = timers.filter((t) => { t.t -= dt; if (t.t <= 0) { t.fn(); return false; } return true; });
  heroi.atualizar(dt, entrada, cam);
  if (!dicaMostrada && (entrada.mx || entrada.my)) { dicaMostrada = true; setTimeout(() => hud.esconderDica(), 2500); }
  jogo.kira.atualizar(dt, heroi, tempo);
  for (const s of sombras) s.atualizar(dt, heroi, sombras);
  sombras = sombras.filter((s) => s.estado !== 'morto');
  jogo.chefe.atualizar(dt, heroi);
  for (const b of bolas) b.atualizar(dt);
  bolas = bolas.filter((b) => !b.fim);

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

  if (!hud.emDialogo()) gatilhos();

  if (heroi.vida <= 0) {
    quedaT += dt;
    if (quedaT > 1.3) cair();
  } else quedaT = 0;
  if (vitoriaT > 0) {
    vitoriaT -= dt;
    if (vitoriaT <= 0) mostrarVitoria();
  }
}

function atualizarHud() {
  hud.vida(heroi.vida, heroi.vidaMax);
  hud.energia(heroi.energia / 100, heroi.cansado);
  const lutando = prog.etapa === 3 && jogo.chefe.ativo();
  hud.chefe(lutando, jogo.chefe.vida / jogo.chefe.vidaMax);
  const o = objetivo();
  hud.missao(o.principal, o.sec, lutando);
  // na etapa 4 o poder já tem o próprio feixe de luz
  mundo.objetivo((estado === 'jogando' || estado === 'pausa') && prog.etapa !== 4 ? o.pos : null);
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

  if (estado === 'titulo' || estado === 'historia') cam.orbitar(tempo, dt);
  else cam.atualizar(dt, heroi.pos, mundo.dentro(heroi.pos));

  const emTitulo = estado === 'titulo' || estado === 'historia' || estado === 'carregando';
  mundo.atualizar(dt, tempo, emTitulo ? null : heroi.pos);
  efeitos.atualizar(dt);

  const foco = emTitulo ? cam.olhar : heroi.pos;
  sol.target.position.set(foco.x, 0, foco.z);
  sol.position.copy(sol.target.position).add(SOL_OFF);

  if (!emTitulo) atualizarHud();
  renderer.render(cena, camera);
  limparEntrada();
}

// ---------------- Telas e estados ----------------
const telas = ['telaTitulo', 'telaHistoria', 'telaPausa', 'telaCaiu', 'telaVitoria'];
function mostrarTela(id) {
  for (const t of telas) $(t).classList.toggle('oculto', t !== id);
  const alvo = id && $(id).querySelector('.bGrande:not(.oculto)');
  if (alvo && !entrada.toque) alvo.focus({ preventScroll: true });
}

function recriarChefe() {
  jogo.chefe.destruir();
  jogo.chefe = new CobraDeMadeira(cena, jogo, PONTOS.chefe.x, PONTOS.chefe.z);
}

function removerSombra(s) {
  if (s.estado !== 'morto') {
    cena.remove(s.grupo);
    s.matCorpo.dispose();
    s.matOlho.dispose();
    s.estado = 'morto';
  }
}

function novoJogo(base) {
  prog = Object.assign(progNovo(), base ? JSON.parse(JSON.stringify(base)) : {});
  if (prog.etapa >= 5) prog = progNovo();
  if (prog.etapa >= 3) { prog.etapa = 2; prog.coracaoChefe = false; prog.asas = false; }
  if (prog.etapa === 1) prog.mortosEstrada = 0;
  for (const s of sombras) removerSombra(s);
  sombras = [];
  for (const b of bolas) cena.remove(b.mesh);
  bolas = [];
  for (const c of coletaveis) cena.remove(c.grupo);
  coletaveis = [];
  if (orbe) { cena.remove(orbe.grupo, orbe.feixe); orbe = null; }
  if (premio) { cena.remove(premio.grupo, premio.feixe); premio = null; }
  timers = [];
  recriarChefe();
  mundo.reiniciar(prog);
  grupos = { g1: prog.etapa >= 2, g2: prog.etapa >= 2, gaiola: prog.kira, guarda: prog.coracoes[1], dicaAlto: false };
  heroi.vidaMax = vidaDoProg();
  heroi.temAsas = !!prog.asas;
  heroi.asasFixas = !!prog.asas;
  if (prog.asas) heroi.ganharAsas(prog.asas);
  const cp = prog.etapa >= 2 ? PONTOS.frenteTemplo : PONTOS.inicio;
  heroi.reiniciar(cp.x, cp.z, cp.ang);
  if (prog.kira) { jogo.kira.libertar(); jogo.kira.colocarPerto(heroi); } else jogo.kira.prender();
  hud.fecharDialogo();
  vitoriaT = 0;
  quedaT = 0;
}

function comecarJogo() {
  estado = 'jogando';
  mostrarTela(null);
  hud.mostrar(true);
  soltarTudo();
  if (!dicaMostrada) {
    hud.dica(entrada.toque
      ? 'Arraste no lado esquerdo para andar. Pular, Garra, Fogo e Esquiva ficam à direita.'
      : 'WASD andar · Espaço pula · J garra · K fogo (segure) · L esquiva');
  }
}

function pausar() {
  estado = 'pausa';
  somFogo(false);
  soltarTudo();
  mostrarTela('telaPausa');
}

function retomar() {
  estado = 'jogando';
  soltarTudo();
  mostrarTela(null);
}

function cair() {
  estado = 'caiu';
  prog.quedas++;
  som('caiu');
  somFogo(false);
  soltarTudo();
  $('caiuTexto').textContent = prog.etapa === 3
    ? 'A Cobra de Madeira venceu desta vez. Quando o chão ficar vermelho, saia de perto, use a esquiva ou pule na hora da cabeçada.'
    : 'As sombras foram mais rápidas desta vez. Use a esquiva e o sopro de fogo!';
  mostrarTela('telaCaiu');
}

function renascer() {
  if (prog.etapa === 3) {
    prog.etapa = 2;
    for (const s of sombras) if (s.grupoId === 'chefe') removerSombra(s);
    sombras = sombras.filter((s) => s.estado !== 'morto');
    recriarChefe();
    mundo.abrirPorta();
  }
  const cp = prog.etapa >= 2 ? PONTOS.frenteTemplo : PONTOS.inicio;
  heroi.reiniciar(cp.x, cp.z, cp.ang);
  for (const s of sombras) s.voltarParaCasa();
  for (const b of bolas) cena.remove(b.mesh);
  bolas = [];
  if (prog.kira) jogo.kira.colocarPerto(heroi);
  cam.atualizar(0.016, heroi.pos, false, true);
  hud.fecharDialogo();
  comecarJogo();
}

function mostrarVitoria() {
  estado = 'vitoria';
  somFogo(false);
  soltarTudo();
  const s = Math.round(prog.tempo);
  const linhas = [
    ['Tempo', `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`],
    ['Corações de Dragão', `${prog.coracoes.filter(Boolean).length} de 3 escondidos + ${prog.coracaoChefe ? 1 : 0} do chefão`],
    ['Vida máxima', `${heroi.vidaMax} corações`],
    ['Kira', prog.kira ? 'libertada' : 'ficou presa na floresta'],
    ['Quedas', String(prog.quedas)],
  ];
  const dl = $('placar');
  dl.textContent = '';
  for (const [k, v] of linhas) {
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    dl.append(dt, dd);
  }
  mostrarTela('telaVitoria');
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
  const salvo = dados.prog && dados.prog.etapa > 0 && dados.prog.etapa < 5 ? dados.prog : null;
  $('bContinuar').classList.toggle('oculto', !salvo);

  iniciarEntrada(tela);
  hud.som(somLigado());

  $('bJogar').addEventListener('click', () => {
    iniciarSom();
    novoJogo();
    estado = 'historia';
    mostrarTela('telaHistoria');
  });
  $('bContinuar').addEventListener('click', () => {
    iniciarSom();
    novoJogo(salvo);
    cam.atualizar(0.016, heroi.pos, false, true);
    comecarJogo();
  });
  $('bComecar').addEventListener('click', () => { iniciarSom(); comecarJogo(); });
  $('bPausa').addEventListener('click', () => { if (estado === 'jogando') pausar(); });
  $('bVoltar').addEventListener('click', retomar);
  $('bReiniciar').addEventListener('click', () => { novoJogo(); comecarJogo(); });
  $('bTentar').addEventListener('click', renascer);
  $('bDeNovo').addEventListener('click', () => { novoJogo(); comecarJogo(); });
  $('bExplorar').addEventListener('click', comecarJogo);
  $('bSom').addEventListener('click', () => { iniciarSom(); hud.som(alternarSom()); });
  for (const b of ['bSom', 'bPausa']) $(b).addEventListener('pointerdown', (e) => e.stopPropagation());

  addEventListener('resize', redimensionar);
  document.addEventListener('visibilitychange', () => { if (document.hidden && estado === 'jogando') pausar(); });
  redimensionar();

  novoJogo(null);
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
    prog: ['jogando', 'pausa', 'caiu'].includes(estado) && prog.etapa > 0 && prog.etapa < 5 ? prog : null,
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
  premioPos() { return { premio: premio && premio.pos, orbe: orbe && orbe.pos }; },
  teleporte(x, z, ang) { heroi.pos.set(x, 0, z); heroi.ant.copy(heroi.pos); if (ang !== undefined) heroi.ang = ang; },
  pular(etapa) {
    if (etapa >= 2 && prog.etapa < 2) { prog.etapa = 1; prog.mortosEstrada = 7; abrirTemplo(); grupos.g1 = grupos.g2 = true; }
  },
};
