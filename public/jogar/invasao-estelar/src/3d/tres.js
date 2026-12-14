// Camada 3D da partida (etapas A, B e C do plano 3D, issues #31, #32 e #33). Só desenha: o motor continua decidindo
// tudo em 2D (posições, tiros, acertos), então a partida é a mesma do jogo 2D, com a mesma semente.
//
// O desenho de cada quadro tem três camadas, de trás para a frente:
//   1. o cenário (orbita.js), com perspectiva;
//   2. a batalha, com a câmera inclinada sem perspectiva (espaco.js), para cada coisa ficar exatamente onde o motor
//      diz: os 10 monstros (modelos.js e monstros.js), os 3 chefões (chefes3d.js), a nave do hangar (naves3d.js), os
//      tiros, as cápsulas, os meteoros, o escudo, os portais e os pedaços das explosões (efeitos3d.js);
//   3. o canvas 2D de sempre, por cima: faíscas, fumaça, pontos, o brilho do aviso de ataque (o corpo de cada
//      monstro também avisa, em 3D), as linhas de aviso e os raios dos chefões, o raio da sentinela e o painel.
// O Three.js fica guardado no jogo (vendor/three-r170/) e só é carregado quando a partida é em 3D.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=20';
import { INIMIGOS, CHEFES } from '../dados.js?v=20';
import { DURACAO_MORTE, RUGIDO } from '../chefes.js?v=20';
import { TIPOS, CORES_NAVE } from '../naves.js?v=20';
import { paraMundo, paraTela, camera as cameraDaVista, DENSIDADE_3D } from './espaco.js?v=20';
import { texturaDeBrilho, formaDoPedaco, CORES_PEDACOS } from './modelos.js?v=20';
import { criarMonstro, TAMANHO_MONSTRO, tamanhoDoFilhote } from './monstros.js?v=20';
import { criarNave3d, criarDrone3d } from './naves3d.js?v=20';
import { criarChefe3d } from './chefes3d.js?v=20';
import { CORES_MELHORIA } from '../desenho-oficina.js?v=20';
import {
  criarSprites, criarBrilhos, criarTiros3d, criarCapsulas3d, criarMeteoros3d, criarBolha, criarPortais, criarOndas, criarDestrocos,
} from './efeitos3d.js?v=20';
import { criarOrbita } from './orbita.js?v=20';

const ALTURA_INIMIGO = 12; // altura acima do plano da batalha (não muda onde aparecem na tela)
const ALTURA_NAVE = 6;
const TAMANHO_NAVE = 0.74;
const MAX_POR_TIPO = 18; // modelos guardados de cada monstro (uma onda tem no máximo 12; o esquadrão, 16)
const MAX_BRILHOS = 320;
const MAX_PEDACOS = 240;
const PREPARADOS_POR_TIPO = 12; // modelos de cada monstro preparados antes da partida
const BATIDA_SEG = 0.32; // quanto tempo o monstro balança depois de levar um tiro
const ALTURA_CHEFE = 14;
const QUEBRA_CHEFE = DURACAO_MORTE * 0.3; // o chefão derrotado se parte em pedaços quando faltar isso da explosão
// cores dos pedacinhos de cada chefão e o tamanho dele (meia largura, meia altura e onde fica o meio, em px), para
// os estouros da explosão final caírem em cima do corpo
const CHEFE_3D = {
  'nave-mae': { cores: ['#4b3d5c', '#a292be', '#ff6a4c', '#2a2236'], area: [118, 26, -12] },
  rainha: { cores: ['#3b1d62', '#7a48c0', '#ffd45e', '#231040'], area: [62, 34, 0] },
  olho: { cores: ['#5e1f36', '#e2d4ba', '#c8f03c', '#33242f'], area: [42, 40, 4] },
  colosso: { cores: ['#81848f', '#a6a9b3', '#6fe0ff', '#2c2e36'], area: [60, 48, -6] },
};

// Ambiente para os metais refletirem: céu azul em cima, roxo no meio e o laranja do planeta de lava embaixo.
function criarAmbiente(renderer) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#1a2a6a');
  gr.addColorStop(0.42, '#3b2a78');
  gr.addColorStop(0.55, '#7a3a6a');
  gr.addColorStop(0.75, '#c8562a');
  gr.addColorStop(1, '#ff8a3a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cena = new THREE.Scene();
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
  cena.add(ceu);
  // dois pontos fortes de luz (viram os reflexos brilhantes no casco)
  for (const [x, y, z, cor, r] of [[-50, 60, 50, '#fff4e0', 9], [60, 20, -60, '#8fe0ff', 7]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: cor }));
    b.position.set(x, y, z);
    cena.add(b);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(cena, 0.03);
  pmrem.dispose();
  tex.dispose();
  return alvo.texture;
}

// Pedacinhos (lascas de metal e de pedra): pequenas pirâmides que giram, voam e caem, todas numa chamada de desenho.
// Saem quando um monstro leva tiro, junto com os pedaços grandes das explosões e quando um meteoro quebra.
function criarPedacos(cena) {
  // um pouco acesos (metal quente), para aparecerem no espaço escuro
  const mat = new THREE.MeshStandardMaterial({ metalness: 0.55, roughness: 0.38, envMapIntensity: 1, emissive: '#ff5a1a', emissiveIntensity: 0.45 });
  const malha = new THREE.InstancedMesh(formaDoPedaco(), mat, MAX_PEDACOS);
  malha.frustumCulled = false;
  malha.setColorAt(0, new THREE.Color(1, 1, 1));
  malha.count = 0;
  cena.add(malha);
  const lista = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const eixo = new THREE.Vector3();
  const p = new THREE.Vector3();
  const e = new THREE.Vector3();
  const w = [0, 0, 0];
  return {
    // `subir`: os pedacinhos de um tiro saem para trás do acerto (para cima da tela)
    soltar(x, y, h, cores, quantos, forca, tam, rand, subir = 0) {
      paraMundo(x, y, h, w);
      for (let i = 0; i < quantos && lista.length < MAX_PEDACOS; i++) {
        const a = rand() * Math.PI * 2;
        const v = forca * (0.35 + rand() * 0.75);
        eixo.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
        lista.push({
          x: w[0], y: w[1], z: w[2],
          vx: Math.cos(a) * v, vy: 50 + rand() * 130, vz: Math.sin(a) * v - subir,
          eixo: eixo.clone(), ang: rand() * 6, va: 5 + rand() * 12,
          tam: tam * (3 + rand() * 3.5), vida: 0.85 + rand() * 0.6,
          cor: new THREE.Color(cores[Math.floor(rand() * cores.length)]),
        });
      }
    },
    atualizar(dt) {
      let n = 0;
      for (let i = lista.length - 1; i >= 0; i--) {
        const o = lista[i];
        o.vida -= dt;
        if (o.vida <= 0) {
          lista.splice(i, 1);
          continue;
        }
        o.vy -= 300 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.z += o.vz * dt;
        o.vx *= 1 - dt * 0.8;
        o.vz *= 1 - dt * 0.8;
        o.ang += o.va * dt;
        const k = Math.min(1, o.vida / 0.35); // encolhe no fim
        q.setFromAxisAngle(o.eixo, o.ang);
        p.set(o.x, o.y, o.z);
        e.setScalar(o.tam * k);
        m.compose(p, q, e);
        malha.setMatrixAt(n, m);
        malha.setColorAt(n, o.cor);
        n++;
      }
      malha.count = n;
      malha.visible = n > 0;
      malha.instanceMatrix.needsUpdate = true;
      if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
    },
    limpar() { lista.length = 0; malha.count = 0; },
  };
}

// A chave do modelo de cada monstro: a própria nave do motor. Na foto do esquadrão (convidado) e no duelo, as naves
// são refeitas a cada quadro: a chave é o número dela na onda (com o tipo, para não trocar de bicho).
const chaveDaNave = (p, n) => (p.foto ? `${p.fase}:${n.i}:${n.tipo}:${n.filhote ? 1 : 0}` : n);

export function suportaWebGL2() {
  return typeof window !== 'undefined' && typeof window.WebGL2RenderingContext !== 'undefined';
}

// Cria a camada 3D no canvas. Devolve null se o aparelho não conseguir abrir o 3D (o jogo continua em 2D).
export function criarCamada3d(canvas, { nivel: nivelInicial = 0 } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  } catch (erro) {
    console.warn('O 3D não abriu neste aparelho:', erro && erro.message);
    return null;
  }
  renderer.autoClear = false;
  renderer.info.autoReset = false; // o quadro tem dois desenhos (cenário e batalha): a conta é zerada uma vez por quadro
  renderer.setClearColor('#04051a', 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const orbita = criarOrbita(nivelInicial);
  const cena = new THREE.Scene();
  cena.environment = criarAmbiente(renderer);
  const cam = new THREE.OrthographicCamera(-180, 180, 320, -320, 10, 3500);
  cena.add(cam);

  // luzes da batalha: o sol (de cima, à esquerda), um contorno azul (de trás) e o laranja do planeta (de baixo)
  cena.add(new THREE.HemisphereLight('#9fb4ff', '#3a1020', 0.75));
  const sol = new THREE.DirectionalLight('#fff0dc', 2.3);
  sol.position.set(-260, 520, 300);
  cena.add(sol);
  const contorno = new THREE.DirectionalLight('#7fd8ff', 2.6);
  contorno.position.set(280, 200, -520);
  cena.add(contorno);
  const baixo = new THREE.DirectionalLight('#ff6a3c', 1.1);
  baixo.position.set(-200, -300, 200);
  cena.add(baixo);
  // luzes das explosões (só na qualidade máxima: sempre as mesmas duas, para não ter que preparar tudo de novo)
  const luzes = [0, 1].map(() => {
    const l = new THREE.PointLight('#ff9a4a', 0, 260, 1.2);
    cena.add(l);
    return { l, t: 9, dur: 0.35, forca: 0 };
  });

  const brilhos = criarBrilhos(cena, MAX_BRILHOS);
  // brilhos que ficam atrás do que estiver na frente: o rastro dos tiros e a aura dos monstros e das cápsulas
  const rastros = criarSprites(cena, texturaDeBrilho(), 160, { profundidade: true, ordem: 8 });
  const atras = criarSprites(cena, texturaDeBrilho(), 64, { profundidade: true, ordem: 1 });
  const pedacos = criarPedacos(cena);
  const destrocos = criarDestrocos(cena, brilhos);
  const tiros = criarTiros3d(cena, brilhos, rastros);
  const capsulas = criarCapsulas3d(cena, brilhos, atras);
  const meteoros = criarMeteoros3d(cena, brilhos, rastros);
  const bolha = criarBolha(cena);
  const portais = criarPortais(cena);
  const ondas = criarOndas(cena);
  const rand = Math.random; // só o desenho (não é o sorteio da partida)

  // modelos guardados de cada monstro: cada onda usa os que precisa, e eles voltam para a reserva no fim
  const reservas = new Map();
  const chaveDo = (tipo, filhote) => (filhote ? `f${tipo}` : String(tipo));
  function modeloNovo(tipo, filhote) {
    const m = criarMonstro(tipo, filhote);
    m.tipo = tipo;
    m.filhote = !!filhote;
    m.chave = chaveDo(tipo, filhote);
    m.batida = 0;
    m.raiz.visible = false;
    cena.add(m.raiz);
    return m;
  }
  function pegarModelo(tipo, filhote) {
    const chave = chaveDo(tipo, filhote);
    let lista = reservas.get(chave);
    if (!lista) reservas.set(chave, (lista = []));
    const m = lista.pop() || modeloNovo(tipo, filhote);
    m.batida = 0;
    if (m.reiniciar) m.reiniciar();
    return m;
  }
  function devolverModelo(m) {
    m.raiz.visible = false;
    const lista = reservas.get(m.chave);
    if (lista.length < MAX_POR_TIPO) lista.push(m);
    else cena.remove(m.raiz);
  }
  let emUso = new Map(); // chave da nave (chaveDaNave) → modelo
  let modoFoto = false; // a partida desenhada é a foto do esquadrão (convidado) ou o duelo
  let meuId = null; // no esquadrão: o meu número de piloto (para saber de quem é cada acontecimento)

  // a nave do jogador (refeita se a nave ou a cor mudarem)
  let nave = null;
  let qualNave = '';
  let corDaNave = '';
  function montarNave(naveId, corId) {
    if (nave && corDaNave === corId && qualNave === naveId) return;
    if (nave) cena.remove(nave.raiz);
    corDaNave = corId;
    qualNave = naveId;
    nave = criarNave3d(naveId, CORES_NAVE.find((c) => c.id === corId) || CORES_NAVE[0]);
    nave.raiz.scale.setScalar(TAMANHO_NAVE);
    nave.chave = `nave-${naveId}-${corId}`; // os pedaços da explosão têm a cor da nave
    nave.cor = corId;
    cena.add(nave.raiz);
  }

  // as naves dos outros pilotos: os colegas do esquadrão e o rival do duelo (refeita se ele trocar de nave ou de cor),
  // cada uma com a sua bolha de escudo
  const outras = new Map(); // id do piloto ('rival' no duelo) → { modelo, naveId, corId, bolha, usada }
  function descartarNave(m) {
    cena.remove(m.raiz);
    m.raiz.children[0].geometry.dispose(); // o casco (as cores da cabine e das chamas são de todas as naves)
    m.chamas.geometry.dispose();
    m.materiais.corpo.dispose();
  }
  function naveDoPiloto(id, naveId, corId) {
    let o = outras.get(id);
    if (!o) {
      o = { modelo: null, naveId: '', corId: '', bolha: criarBolha(cena), usada: false };
      outras.set(id, o);
    }
    if (!o.modelo || o.naveId !== naveId || o.corId !== corId) {
      if (o.modelo) descartarNave(o.modelo);
      o.modelo = criarNave3d(naveId, CORES_NAVE.find((c) => c.id === corId) || CORES_NAVE[0]);
      o.modelo.raiz.scale.setScalar(TAMANHO_NAVE);
      o.modelo.chave = `nave-${naveId}-${corId}`;
      o.modelo.cor = corId;
      o.naveId = naveId;
      o.corId = corId;
      cena.add(o.modelo.raiz);
    }
    o.usada = true;
    return o;
  }
  // a nave de um piloto: a minha (sem piloto, ou o meu número), a de um colega ou a do rival
  function modeloDoPiloto(id) {
    if (id === undefined || id === null || id === meuId) return nave;
    const o = outras.get(id);
    return o ? o.modelo : null;
  }

  let nivel = -1;
  let largura = 0;
  let altura = 0;
  let vistaAtual = null;
  function ajustar(vista, novoNivel = nivel) {
    vistaAtual = vista;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const densidade = Math.min(window.devicePixelRatio || 1, DENSIDADE_3D[Math.max(0, Math.min(3, novoNivel))]);
    if (w !== largura || h !== altura || novoNivel !== nivel) {
      renderer.setPixelRatio(densidade);
      renderer.setSize(w, h, false);
      largura = w;
      altura = h;
    }
    if (novoNivel !== nivel) {
      nivel = novoNivel;
      orbita.definirNivel(nivel);
      for (const x of luzes) x.l.visible = nivel === 0;
    }
    orbita.ajustar(w / h);
  }
  ajustar({ escala: 1, ex: 0, ey: 0, topo: 0 }, nivelInicial);

  // Prepara tudo antes da partida (os programas da placa de vídeo e os modelos), para não engasgar na 1ª onda.
  // Os monstros quase todos usam o mesmo programa (materialDoCorpo): preparar um de cada já vale para todos.
  async function preparar(corId, naveId = 'padrao') {
    montarNave(naveId, corId);
    const guardar = [];
    for (let tipo = 0; tipo < INIMIGOS.length; tipo++) {
      for (let i = 0; i < PREPARADOS_POR_TIPO; i++) guardar.push(pegarModelo(tipo, false));
    }
    for (let i = 0; i < 8; i++) guardar.push(pegarModelo(7, true));
    for (let i = 0; i < 3; i++) guardar.push(pegarModelo(0, true), pegarModelo(5, true)); // filhotes dos chefões
    for (const m of guardar) m.raiz.visible = true;
    prepararDrones(); // os drones da oficina (etapa E)
    for (const d of drones3d) d.raiz.visible = true;
    // os 3 chefões, com todas as partes à mostra (as rachaduras, os tocos dos canhões...)
    const escondidos = [];
    for (const def of CHEFES) {
      const m = modeloDoChefe(def.id);
      m.raiz.traverse((o) => {
        if (!o.visible) {
          escondidos.push(o);
          o.visible = true;
        }
      });
    }
    // um tiro de cada, uma cápsula de cada e um meteoro, para os programas deles também ficarem prontos
    const amostra = amostraParaPreparar();
    desenharCoisas(amostra, 0, 1);
    orbita.mostrarTudo(true); // os 4 cenários, o túnel do salto e o cruzador que explode
    if (renderer.compileAsync) {
      await renderer.compileAsync(cena, cam);
      await renderer.compileAsync(orbita.cena, orbita.camera);
    } else {
      renderer.compile(cena, cam);
      renderer.compile(orbita.cena, orbita.camera);
    }
    orbita.mostrarTudo(false);
    for (const m of guardar) devolverModelo(m);
    for (const d of drones3d) d.raiz.visible = false;
    for (const o of escondidos) o.visible = false;
    for (const m of chefes3d.values()) m.raiz.visible = false;
    desenharCoisas(amostraVazia(), 0, 1);
  }

  function comecar(corId, naveId = 'padrao') {
    montarNave(naveId, corId);
    for (const m of emUso.values()) devolverModelo(m);
    emUso.clear();
    pedacos.limpar();
    destrocos.limpar();
    ondas.limpar();
    for (const m of chefes3d.values()) m.raiz.visible = false;
    chefeNaTela = null;
    bolasDeFogo.length = 0;
    for (const o of outras.values()) {
      if (o.modelo) o.modelo.raiz.visible = false;
      o.bolha.esconder();
    }
    bolha.esconder();
    for (const d of drones3d) d.raiz.visible = false;
    orbita.reiniciar(); // o cenário da 1ª onda aparece na hora, sem escurecer
  }

  /* ---------- acontecimentos da partida (o motor avisa: explosões, acertos, onda nova, salto) ---------- */
  function acenderLuz(x, y, forca, dur) {
    if (nivel !== 0) return;
    const l = luzes.reduce((a, b) => (a.forca * Math.max(0, 1 - a.t / a.dur) < b.forca * Math.max(0, 1 - b.t / b.dur) ? a : b));
    const w = paraMundo(x, y, 45);
    l.l.position.set(w[0], w[1], w[2]);
    l.forca = forca;
    l.dur = dur;
    l.t = 0;
  }

  // o modelo da nave do motor que estava em (x, y): a que acabou de levar tiro ou de explodir
  function modeloEm(x, y, tipo, vivo) {
    let melhor = null;
    let dist = 30;
    for (const m of emUso.values()) {
      const n = m.n;
      // na foto do esquadrão e no duelo, a nave que explodiu ainda estava viva no último desenho
      if (!n || n.tipo !== tipo || (!modoFoto && !!n.vivo !== vivo)) continue;
      const d = Math.abs(n.x - x) + Math.abs(n.y - y);
      if (d < dist) {
        dist = d;
        melhor = m;
      }
    }
    return melhor;
  }

  const fator = () => [1, 0.75, 0.55, 0.4][nivel] || 1;
  const PEDACOS_GRANDES = [10, 8, 6, 4];

  function reagir(ev) {
    const f = fator();
    if (ev.tipo === 'explosao') {
      const cores = ev.elite ? CORES_ELITE : CORES_PEDACOS[ev.nave] || [TIPOS[ev.nave].cor, '#2a2236'];
      if (ev.mini) {
        // o mini-chefão estoura grande (etapa D)
        bolaDeFogo(ev.x, ev.y, 120, 0.6);
        ondas.soltar(ev.x, ev.y, 170, '#ffd45e', 0.7);
        acenderLuz(ev.x, ev.y, 1600, 0.6);
      }
      const m = modeloEm(ev.x, ev.y, ev.nave, false);
      if (m) {
        const quantos = Math.round(PEDACOS_GRANDES[nivel] * (ev.filhote ? 0.5 : ev.grande ? 1.3 : 1));
        destrocos.soltar(m.chave, m, quantos, ev.filhote ? 90 : 150, rand);
      }
      pedacos.soltar(ev.x, ev.y, ALTURA_INIMIGO, cores, Math.round((ev.grande ? 12 : 8) * f), ev.filhote ? 110 : 170, ev.filhote ? 0.6 : 0.9, rand);
      ondas.soltar(ev.x, ev.y, ev.filhote ? 30 : ev.grande ? 70 : 52, ev.filhote ? '#ff7aa4' : TIPOS[ev.nave].cor, ev.grande ? 0.55 : 0.42);
      acenderLuz(ev.x, ev.y, ev.grande ? 900 : 650, 0.35);
    } else if (ev.tipo === 'dano' || ev.tipo === 'furia' || ev.tipo === 'escudo_quebrou') {
      const m = modeloEm(ev.x, ev.y, ev.nave, true);
      if (m) {
        m.batida = BATIDA_SEG;
        m.lado = rand() < 0.5 ? -1 : 1;
        if (ev.tipo === 'escudo_quebrou' && m.quebrarEscudo) m.quebrarEscudo();
      }
      const cores = ev.tipo === 'escudo_quebrou' ? ['#7fe9ff', '#c9f6ff', '#3ab8e0'] : (CORES_PEDACOS[ev.nave] || ['#ffffff']).slice(0, 3);
      pedacos.soltar(ev.x, ev.y + 8, ALTURA_INIMIGO + 6, cores, Math.round(5 * f), 90, 0.5, rand, 60);
      if (ev.tipo === 'furia') ondas.soltar(ev.x, ev.y, 46, '#ff3b3b', 0.4);
    } else if (ev.tipo === 'perdeu') {
      // a nave de quem perdeu (a minha, a de um colega do esquadrão ou a do rival no duelo) se parte em pedaços
      const m = modeloDoPiloto(ev.piloto);
      if (m) destrocos.soltar(m.chave, m, Math.round(PEDACOS_GRANDES[nivel] * 1.2), 200, rand);
      const c = CORES_NAVE.find((k) => k.id === (m ? m.cor : corDaNave)) || CORES_NAVE[0];
      pedacos.soltar(ev.x, ev.y, ALTURA_NAVE, [c.casco, c.asa[1], c.faixa, '#c9d4ff'], Math.round(16 * f), 210, 1.1, rand);
      ondas.soltar(ev.x, ev.y, 90, '#ff8a3c', 0.6);
      acenderLuz(ev.x, ev.y, 1500, 0.6);
    } else if (ev.tipo === 'escudo_gasto') {
      if (ev.piloto === undefined || ev.piloto === null || ev.piloto === meuId) bolha.estourar();
      else if (outras.has(ev.piloto)) outras.get(ev.piloto).bolha.estourar();
      ondas.soltar(ev.x, ev.y, 50, '#8fa8ff', 0.35);
    } else if (ev.tipo === 'meteoro_quebrou') {
      pedacos.soltar(ev.x, ev.y, 20, ['#4a3628', '#8a6a52', '#ff5a14'], Math.round(9 * f), 150, (ev.r || 14) / 16, rand);
      ondas.soltar(ev.x, ev.y, (ev.r || 14) * 3, '#ff8a3a', 0.4);
      acenderLuz(ev.x, ev.y, 500, 0.3);
    } else if (ev.tipo === 'dano_chefe' || ev.tipo === 'parte' || ev.tipo === 'chefe_caiu') {
      // o tiro acertou o chefão: ele é empurrado um pouco e soltam lascas
      batidaDoChefe = 0.2;
      pedacos.soltar(ev.x, ev.y, ALTURA_CHEFE + 6, coresDoChefe(), Math.round(3 * f), 80, 0.45, rand, 60);
    } else if (ev.tipo === 'protecao_quebrou' || ev.tipo === 'protecao_some') {
      // etapa D: o escudo do escudeiro estourou
      pedacos.soltar(ev.x, ev.y, ALTURA_INIMIGO + 6, ['#5ff2ff', '#c9f6ff', '#3ab8e0'], Math.round(6 * f), 110, 0.5, rand, 60);
      ondas.soltar(ev.x, ev.y, 40, '#5ff2ff', 0.3);
    } else if (ev.tipo === 'protecao') {
      ondas.soltar(ev.x, ev.y, 34, '#5ff2ff', 0.3);
    } else if (ev.tipo === 'raiva') {
      ondas.soltar(ev.x, ev.y, 85, '#ff3b3b', 0.4);
    } else if (ev.tipo === 'casco') {
      ondas.soltar(ev.x, ev.y, 16, '#ffb02e', 0.18); // bateu na blindagem e voltou
    } else if (ev.tipo === 'parte_caiu') {
      // um canhão da Nave-mãe caiu: os pedaços dele voam
      const pd = chefeNaTela && chefeNaTela.canhaoPerto ? chefeNaTela.canhaoPerto((o) => distanciaNaTela(o, ev.x, ev.y)) : null;
      if (pd) destrocos.soltar('chefe-canhao', pd, Math.round(PEDACOS_GRANDES[nivel] * 0.8), 170, rand);
      pedacos.soltar(ev.x, ev.y, ALTURA_CHEFE, coresDoChefe(), Math.round(12 * f), 190, 0.9, rand);
      ondas.soltar(ev.x, ev.y, 70, '#ff6a4c', 0.5);
      bolaDeFogo(ev.x, ev.y, 70, 0.45);
      acenderLuz(ev.x, ev.y, 1300, 0.5);
    } else if (ev.tipo === 'chefe_fase2') {
      // 2ª fase: um anel na cor da fúria e lascas da blindagem
      const cor = (CHEFES[ev.chefe] || CHEFES[0]).cor2;
      ondas.soltar(ev.x, ev.y, 210, cor, 0.8);
      ondas.soltar(ev.x, ev.y, 110, '#ffd45e', 0.5);
      pedacos.soltar(ev.x, ev.y, ALTURA_CHEFE + 10, coresDoChefe(), Math.round(14 * f), 220, 0.8, rand);
      acenderLuz(ev.x, ev.y, 1600, 0.7);
    } else if (ev.tipo === 'soco') {
      // o punho do Colosso bateu no chão: anel de choque, pedrinhas da lua e um clarão azul
      ondas.soltar(ev.x, ev.y, 80, '#9fe8ff', 0.45);
      pedacos.soltar(ev.x, ev.y, 10, ['#5e5674', '#77708f', '#6fe0ff'], Math.round(10 * f), 170, 0.8, rand);
      acenderLuz(ev.x, ev.y, 900, 0.35);
    } else if (ev.tipo === 'peito') {
      ondas.soltar(ev.x, ev.y, 70, '#6fe0ff', 0.4); // as placas do peito do Colosso abriram
    } else if (ev.tipo === 'chefe_derrotado') {
      ondas.soltar(ev.x, ev.y, 150, '#ffd45e', 0.6);
      bolaDeFogo(ev.x, ev.y, 150, 0.6);
      acenderLuz(ev.x, ev.y, 1800, 0.6);
    } else if (ev.tipo === 'fase') {
      orbita.explodir(); // um cruzador explode ao fundo quando a onda acaba
    } else if (ev.tipo === 'salto') {
      orbita.saltar(); // depois do chefão: o túnel do hiperespaço
    } else if (ev.tipo === 'oficina') {
      prepararDrones(); // enquanto o piloto escolhe (a partida está parada), os modelos dos drones ficam prontos
    } else if (ev.tipo === 'melhoria') {
      ondas.soltar(ev.x, ev.y, 130, CORES_MELHORIA[ev.melhoria] || '#ffffff', 0.7);
      acenderLuz(ev.x, ev.y, 1400, 0.6);
    } else if (ev.tipo === 'escudo_novo') {
      ondas.soltar(ev.x, ev.y, 60, '#8fa8ff', 0.4);
    }
  }

  /* ---------- monstros ---------- */
  const w = [0, 0, 0];
  const v = new THREE.Vector3();
  const coresDosTipos = INIMIGOS.map((_, i) => new THREE.Color(TIPOS[i].cor));
  const COR_FURIA = new THREE.Color('#ff3b3b');
  const COR_OURO = new THREE.Color('#ffd45e');
  const COR_FILHOTE = new THREE.Color('#ff7aa4');
  const BRANCO = new THREE.Color('#ffffff');
  const VERMELHO = new THREE.Color('#ff2020');
  const PRETO = new THREE.Color('#000000');
  // etapa D: a armadura dourada da elite (o corpo fica dourado e mais metálico) e o tamanho do mini-chefão
  const EMISSAO_ELITE = new THREE.Color('#8a5a00');
  const ESCALA_MINI = 2.1;
  const CORES_ELITE = ['#ffd45e', '#ffb02e', '#fff2b0', '#8a5a10'];

  // brilhos pedidos pelos modelos: num ponto do modelo (B.em) ou perto do monstro, em px do campo (B.campo)
  let escalaAtual = 1;
  let xAtual = 0;
  let yAtual = 0;
  const B = {
    nivel: 0,
    em(obj, lx, ly, lz, tam, cor, forca) {
      v.set(lx, ly, lz);
      obj.localToWorld(v);
      const [x, y] = paraTela(v.x, v.y, v.z);
      brilhos.por(x, y, tam * escalaAtual, cor, forca);
    },
    campo(dx, dy, tam, cor, forca) {
      brilhos.por(xAtual + dx * escalaAtual, yAtual + dy * escalaAtual, tam * escalaAtual, cor, forca);
    },
  };

  // quanto do aviso de ataque já passou (0 a 1), ou -1 se não está avisando
  // (a mira do atirador também conta como aviso; os ataques da etapa D guardam a duração do aviso em `total`)
  function aviso(n) {
    const a = n.ataque;
    if (!a || (a.fase !== 'aviso' && a.fase !== 'mira')) return -1;
    const total = a.total || (n.filhote ? 0.35 : INIMIGOS[n.tipo].aviso);
    return L.clamp(1 - a.t / total, 0, 1);
  }

  function pintarCorpo(m, n, t) {
    const mat = m.materiais.corpo;
    const elite = Boolean(n.elite);
    if (m.elite !== elite) {
      // o mesmo modelo volta para a reserva e é usado de novo: guarda o brilho de antes para voltar a ele
      if (!m.metalOriginal) m.metalOriginal = { metal: mat.metalness, aspereza: mat.roughness };
      m.elite = elite;
      mat.userData.u.uOuro.value = elite ? 1 : 0;
      mat.metalness = elite ? 0.9 : m.metalOriginal.metal;
      mat.roughness = elite ? 0.24 : m.metalOriginal.aspereza;
      // o que cobre o corpo também fica dourado (a pele do Parasita, o abdômen da Vespa e da Aranha)
      for (const parte of m.partesDeOuro || []) parte(elite);
    }
    if (n.flash > 0) {
      mat.emissive.copy(BRANCO);
      mat.emissiveIntensity = 1.6 * Math.min(1, n.flash / 0.08);
    } else if (n.furia || n.raiva > 0) {
      mat.emissive.copy(VERMELHO);
      mat.emissiveIntensity = n.furia ? 0.4 : 0.3 + 0.15 * Math.sin(t * 14);
    } else if (elite) {
      mat.emissive.copy(EMISSAO_ELITE);
      mat.emissiveIntensity = 0.3;
    } else {
      mat.emissive.copy(PRETO);
      mat.emissiveIntensity = 0;
    }
  }

  // os monstros saem de portais nos cantos de cima da tela no começo da onda
  function aberturaDoPortal(p) {
    const vivos = p.naves.length;
    if (!vivos || p.estado !== 'jogando') return 0;
    const fim = (vivos - 1) * L.ATRASO_ENTRADA + L.DURACAO_ENTRADA * 0.6;
    const t = p.tempoFase;
    if (t > fim + 0.45) return 0;
    return Math.min(1, t / 0.2) * (t < fim ? 1 : 1 - (t - fim) / 0.45);
  }

  function desenharInimigos(p, t, alfa, dt) {
    const vivos = new Map();
    const bonus = p.onda && p.onda.especie === 'bonus';
    const jx = L.entre(p.jxAntes, p.jx, alfa);
    B.nivel = nivel;
    for (const n of p.naves) {
      if (!n.vivo) continue;
      const chave = chaveDaNave(p, n);
      let m = emUso.get(chave);
      if (!m) m = pegarModelo(n.tipo, n.filhote);
      emUso.delete(chave);
      vivos.set(chave, m);
      m.n = n;
      let x = L.entre(n.xa, n.x, alfa);
      let y = L.entre(n.ya, n.y, alfa);
      const k = aviso(n);
      if (k >= 0 && n.tipo === 1 && !n.filhote) x += Math.sin(t * 70 + n.i) * 2.6; // a vespa treme antes de se soltar
      // levou tiro: balança e é empurrado para trás
      m.batida = Math.max(0, m.batida - dt);
      const b = m.batida / BATIDA_SEG;
      y -= 5 * b * b;
      // na entrada da onda, cresce saindo do portal
      const entrada = (p.tempoFase - n.i * L.ATRASO_ENTRADA) / L.DURACAO_ENTRADA;
      const cresce = entrada < 1 ? L.clamp((y + 10) / 60, 0, 1) : 1;
      const tamanho = n.filhote ? tamanhoDoFilhote(n.tipo) : TAMANHO_MONSTRO[n.tipo] * (n.mini ? ESCALA_MINI : 1);
      const escala = tamanho * (0.15 + 0.85 * cresce * cresce * (3 - 2 * cresce));
      paraMundo(x, y, ALTURA_INIMIGO + Math.sin(t * 3 + n.i) * 2.2, w);
      const r = m.raiz;
      r.position.set(w[0], w[1], w[2]);
      r.rotation.set(0, n.inclina * 0.5, -n.inclina * 1.3 + (b > 0 ? Math.sin(t * 55) * 0.35 * b * m.lado : 0));
      r.scale.setScalar(escala);
      r.visible = true;
      pintarCorpo(m, n, t);
      m.animar(n, t, k, { jx, x, y, dt });
      r.updateMatrixWorld(true);
      escalaAtual = escala;
      xAtual = x;
      yAtual = y;
      if (m.brilhar) m.brilhar(n, t, k, B);
      if (n.furia) brilhos.por(x, y, 70, COR_FURIA, 0.2 + 0.08 * Math.sin(t * 9));
      else if (n.raiva > 0) brilhos.por(x, y, 64, COR_FURIA, 0.18 + 0.1 * Math.sin(t * 14 + n.i)); // etapa D: raiva
      // aura atrás do monstro: ouro na onda bônus e na elite, a cor dele nas outras (só nas qualidades mais altas)
      if (bonus) atras.por(x, y, -20, 96, 96, 0, COR_OURO, 0.55 + 0.15 * Math.sin(t * 6 + n.i));
      else if (n.aura) atras.por(x, y, -20, 96, 96, 0, n.aura, 0.4 + 0.12 * Math.sin(t * 6 + n.i)); // duelo: a cor da cápsula
      else if (n.elite) atras.por(x, y, -20, 112, 112, 0, COR_OURO, 0.42 + 0.14 * Math.sin(t * 5 + n.i));
      else if (n.mini) atras.por(x, y, -20, 190, 190, 0, coresDosTipos[n.tipo], 0.3 + 0.08 * Math.sin(t * 3));
      else if (nivel <= 1) atras.por(x, y, -20, 76, 76, 0, n.filhote ? COR_FILHOTE : coresDosTipos[n.tipo], 0.13);
      if (cresce < 1) brilhos.por(x, y, 60 * (1 - cresce), BRANCO, (1 - cresce) * 0.8);
    }
    for (const m of emUso.values()) devolverModelo(m); // os que morreram ou eram da onda de antes
    emUso = vivos;
    const corDoPortal = p.naves.length ? (p.naves[0].filhote ? '#ff7aa4' : TIPOS[p.naves[0].tipo].cor) : '#ffffff';
    portais.desenhar(aberturaDoPortal(p), bonus ? '#ffd45e' : corDoPortal, t);
  }

  /* ---------- chefões (etapa C): um modelo de cada, feito antes da partida ---------- */
  const chefes3d = new Map();
  function modeloDoChefe(id) {
    let m = chefes3d.get(id);
    if (!m) {
      m = criarChefe3d(id);
      m.chave = `chefe-${id}`;
      m.raiz.visible = false;
      cena.add(m.raiz);
      chefes3d.set(id, m);
    }
    return m;
  }
  let chefeNaTela = null;
  let batidaDoChefe = 0;
  let quebrou = false; // o chefão derrotado já se partiu em pedaços
  let proximoEstouro = 0;
  const bolasDeFogo = []; // estouros da explosão final (brilhos que crescem e somem)
  const COR_BRASA = new THREE.Color('#ff4a10');
  const COR_FOGO = [new THREE.Color('#ffd45e'), new THREE.Color('#ff8a3a'), new THREE.Color('#ff5a2a')];
  const coresDoChefe = () => (CHEFE_3D[chefeNaTela ? chefeNaTela.id : 'nave-mae'] || CHEFE_3D['nave-mae']).cores;
  const centroNaTela = new THREE.Vector3();
  function distanciaNaTela(obj, x, y) {
    obj.getWorldPosition(centroNaTela);
    const [sx, sy] = paraTela(centroNaTela.x, centroNaTela.y, centroNaTela.z);
    return Math.hypot(sx - x, sy - y);
  }
  function bolaDeFogo(x, y, tam, dur) {
    if (bolasDeFogo.length < 24) bolasDeFogo.push({ x, y, tam, dur, t: 0, cor: COR_FOGO[Math.floor(rand() * 3)] });
  }

  function desenharChefe(p, t, alfa, dt) {
    const c = p.chefe;
    const m = c && (c.vivo || c.morrendo > 0) ? modeloDoChefe(c.id) : null;
    for (const outro of chefes3d.values()) if (outro !== m) outro.raiz.visible = false;
    if (m !== chefeNaTela) {
      chefeNaTela = m;
      batidaDoChefe = 0;
      quebrou = false;
      proximoEstouro = 0;
      if (m && m.reiniciar) m.reiniciar();
    }
    if (!m) return;
    if (c.vivo) quebrou = false;
    const r = m.raiz;
    if (quebrou) {
      r.visible = false;
      return;
    }
    const x = L.entre(c.xa, c.x, alfa);
    const y = L.entre(c.ya, c.y, alfa);
    let dx = 0;
    let dy = 0;
    if (!c.vivo) {
      // derrotado: treme cada vez mais forte, com estouros pelo corpo, e no fim se parte em pedaços
      const k = 1 - c.morrendo / DURACAO_MORTE;
      dx = Math.sin(t * 83) * (2 + 6 * k);
      dy = Math.cos(t * 71) * (1.5 + 3.5 * k);
    } else if (c.rugido > 0) {
      const k = c.rugido / RUGIDO; // rugindo (entrou na 2ª fase): treme no lugar
      dx = Math.sin(t * 70) * 3.5 * k;
      dy = Math.cos(t * 61) * 2.5 * k;
    }
    batidaDoChefe = Math.max(0, batidaDoChefe - dt);
    dy -= 3 * (batidaDoChefe / 0.2) ** 2;
    paraMundo(x + dx, y + dy, ALTURA_CHEFE, w);
    r.position.set(w[0], w[1], w[2]);
    // inclina um pouco para o lado em que anda
    const anda = c.xa !== undefined ? L.clamp((c.x - c.xa) / L.PASSO / 160, -1, 1) : 0;
    r.rotation.set(0, 0, -anda * 0.1);
    r.visible = true;
    m.animar(c, t, { jx: L.entre(p.jxAntes, p.jx, alfa), x, y, dt });
    if (!c.vivo) {
      // em brasa, piscando
      for (const mt of [m.materiais.corpo, ...(m.materiais.outros || [])]) {
        mt.emissive.copy(COR_BRASA);
        mt.emissiveIntensity = 0.12 + 0.38 * Math.abs(Math.sin(t * 23));
      }
    }
    r.updateMatrixWorld(true);
    escalaAtual = 1;
    xAtual = x + dx;
    yAtual = y + dy;
    m.brilhar(c, t, B);
    // brilho na cor do chefão atrás dele (na cor da fúria na 2ª fase)
    if (nivel <= 1) atras.por(x, y, -30, 260, 200, 0, (c.fase2 ? coresDaFuria : coresDosChefes)[c.indice] || BRANCO, c.fase2 ? 0.16 : 0.1);
    if (!c.vivo) explodirChefe(c, m, x, y, dt);
  }
  const coresDosChefes = CHEFES.map((d) => new THREE.Color(d.cor));
  const coresDaFuria = CHEFES.map((d) => new THREE.Color(d.cor2));

  function explodirChefe(c, m, x, y, dt) {
    const { cores, area } = CHEFE_3D[c.id] || CHEFE_3D.olho;
    proximoEstouro -= dt;
    if (proximoEstouro <= 0) {
      proximoEstouro = 0.08 + rand() * 0.08;
      const ex = x + (rand() * 2 - 1) * area[0];
      const ey = y + area[2] + (rand() * 2 - 1) * area[1];
      bolaDeFogo(ex, ey, 40 + rand() * 40, 0.35 + rand() * 0.2);
      ondas.soltar(ex, ey, 22 + rand() * 26, rand() < 0.5 ? '#ffd45e' : '#ff7a2a', 0.32);
      pedacos.soltar(ex, ey, ALTURA_CHEFE + 10, cores, Math.round(4 * fator()), 130, 0.7, rand);
      acenderLuz(ex, ey, 700, 0.25);
    }
    if (c.morrendo <= QUEBRA_CHEFE) {
      // o estouro final: o chefão se parte em pedaços
      quebrou = true;
      destrocos.soltar(m.chave, m, Math.round(PEDACOS_GRANDES[nivel] * 2.4), 230, rand, 8, 3);
      pedacos.soltar(x, y, ALTURA_CHEFE + 10, cores, Math.round(26 * fator()), 260, 1.3, rand);
      ondas.soltar(x, y, 200, '#ffffff', 0.7);
      ondas.soltar(x, y, 120, '#ffd45e', 0.55);
      bolaDeFogo(x, y, 220, 0.7);
      acenderLuz(x, y, 2400, 0.8);
      m.raiz.visible = false;
    }
  }

  function desenharBolasDeFogo(dt) {
    for (let i = bolasDeFogo.length - 1; i >= 0; i--) {
      const b = bolasDeFogo[i];
      b.t += dt;
      const k = b.t / b.dur;
      if (k >= 1) {
        bolasDeFogo.splice(i, 1);
        continue;
      }
      brilhos.por(b.x, b.y, b.tam * (0.45 + 0.75 * Math.sqrt(k)), b.cor, (1 - k) * 1.1);
      if (k < 0.3) brilhos.por(b.x, b.y, b.tam * 0.4, BRANCO, (1 - k / 0.3) * 0.9);
    }
  }

  /* ---------- nave do jogador, dos colegas e do rival ---------- */
  // Põe uma nave em (x, y), inclinada para o lado em que anda, com os brilhos dos motores, das luzes das pontas das
  // asas e um brilho azul embaixo. `deCabeca`: o rival do duelo, lá em cima, com o bico para baixo.
  function posicionarNave(m, x, y, vx, t, deCabeca = false) {
    const r = m.raiz;
    r.scale.setScalar(TAMANHO_NAVE);
    paraMundo(x, y, ALTURA_NAVE + Math.sin(t * 2.2 + (deCabeca ? 1.7 : 0)) * 1.2, w);
    r.position.set(w[0], w[1], w[2]);
    const lado = L.clamp(vx / L.VEL_MAX_JOGADOR, -1, 1);
    if (deCabeca) r.rotation.set(0, Math.PI - lado * 0.08, lado * 0.55);
    else r.rotation.set(0, -lado * 0.08, -lado * 0.55);
    const fogo = 0.85 + Math.random() * 0.3;
    m.chamas.scale.set(0.9 + 0.1 * Math.sin(t * 50), 0.9 + 0.1 * Math.sin(t * 50), fogo);
    r.updateMatrixWorld(true);
    escalaAtual = TAMANHO_NAVE;
    if (nivel <= 1) brilhos.por(x, y, 100, '#5ac8ff', 0.16);
    for (const [mx, my, mz] of m.motores) B.em(r, mx, my, mz + 3, 40, '#ffa040', 0.85 * fogo);
    const acesa = Math.floor(t * 2) % 2 === 0;
    m.pontas.forEach(([px, py, pz], i) => B.em(r, px, py, pz, 19, m.luzes[i], (i === 0) === acesa ? 1 : 0.35));
  }

  // os drones da oficina (etapa E): até 2, voando ao lado da nave, inclinados para o lado em que andam
  const drones3d = [];
  const COR_DRONE = new THREE.Color('#3dff7a');
  const COR_LUZ_DRONE = new THREE.Color('#b8ffd0');
  function prepararDrones() {
    while (drones3d.length < 2) {
      const m = criarDrone3d();
      m.raiz.visible = false;
      cena.add(m.raiz);
      drones3d.push(m);
    }
  }
  function desenharDrones(p, t, alfa) {
    const lista = p.drones && p.estado === 'jogando' ? p.drones : [];
    if (lista.length) prepararDrones();
    for (let i = 0; i < drones3d.length; i++) {
      const m = drones3d[i];
      const dr = lista[i];
      m.raiz.visible = Boolean(dr);
      if (!dr) continue;
      const r = m.raiz;
      const x = L.entre(dr.xa, dr.x, alfa);
      r.scale.setScalar(TAMANHO_NAVE * 1.15);
      paraMundo(x, dr.y, ALTURA_NAVE + 3 + Math.sin(t * 3 + i * 2.1) * 1.4, w);
      r.position.set(w[0], w[1], w[2]);
      const lado = L.clamp((dr.vx || 0) / L.VEL_MAX_JOGADOR, -1, 1);
      r.rotation.set(0.12, -lado * 0.1, -lado * 0.45);
      r.updateMatrixWorld(true);
      escalaAtual = TAMANHO_NAVE * 1.15;
      brilhos.por(x, dr.y, 62, COR_DRONE, 0.3);
      // as luzinhas do anel giram, e o olho brilha
      for (let k = 0; k < 3; k++) {
        const a = t * 3 + (k * Math.PI * 2) / 3;
        B.em(r, Math.cos(a) * m.raioDoAnel, 0, Math.sin(a) * m.raioDoAnel, 7, COR_LUZ_DRONE, 0.9);
      }
      B.em(r, 0, 4, -2.2, 12, COR_DRONE, 0.7);
    }
  }

  function desenharNave(p, t, alfa) {
    const r = nave.raiz;
    const pisca = p.invulneravel > 0 && Math.floor(p.invulneravel * 14) % 2 === 0;
    const festa = p.campanha && p.campanha.venceu; // campanha: a nave fica na tela na festa da missão cumprida
    r.visible = !p.caido && !pisca && (p.estado === 'jogando' || festa);
    if (r.visible) posicionarNave(nave, L.entre(p.jxAntes, p.jx, alfa), p.yJogador || L.Y_JOGADOR, p.vx, t);
  }

  // Esquadrão: as naves dos colegas (com o escudo de cada um) e as cápsulas de resgate. Duelo: a nave do rival.
  function desenharOutras(p, t, alfa, dt) {
    for (const o of outras.values()) o.usada = false;
    const yJ = p.yJogador || L.Y_JOGADOR;
    const jogando = p.estado === 'jogando';
    for (const a of p.aliados || []) {
      const o = naveDoPiloto(a.id, a.nave, a.cor);
      const x = L.entre(a.xa, a.x, alfa);
      const pisca = a.invulneravel > 0 && Math.floor(t * 14) % 2 === 0;
      o.modelo.raiz.visible = !a.caido && !pisca && jogando;
      if (o.modelo.raiz.visible) posicionarNave(o.modelo, x, yJ, a.vx || 0, t);
      o.bolha.desenharEm(Boolean(a.escudo) && !a.caido && jogando, x, yJ, t, dt);
    }
    const rv = p.rival;
    if (rv) {
      const o = naveDoPiloto('rival', rv.nave, rv.cor);
      o.modelo.raiz.visible = rv.visivel && jogando;
      if (o.modelo.raiz.visible) posicionarNave(o.modelo, rv.x, rv.y, rv.vx, t, true);
      o.bolha.desenharEm(rv.escudo && jogando, rv.x, rv.y, t, dt);
    }
    // a cápsula de resgate: a nave de quem caiu, pequena e de motor quase apagado, girando onde caiu
    for (const rg of p.resgates || []) {
      let m = nave;
      if (rg.id !== meuId) {
        const info = (p.esquadrao && p.esquadrao.nomes.get(rg.id)) || { nave: 'padrao', cor: 'azul' };
        const o = outras.get(rg.id) || naveDoPiloto(rg.id, info.nave, info.cor);
        o.usada = true;
        m = o.modelo;
      }
      const r = m.raiz;
      r.visible = jogando;
      if (!jogando) continue;
      const pulso = 0.5 + 0.5 * Math.sin(t * 5 + rg.id);
      paraMundo(rg.x, yJ, ALTURA_NAVE + 4 + Math.sin(t * 2.4 + rg.id) * 2, w);
      r.position.set(w[0], w[1], w[2]);
      r.rotation.set(0.25, t * 1.4 + rg.id, 0);
      r.scale.setScalar(TAMANHO_NAVE * 0.6);
      m.chamas.scale.set(0.4, 0.4, 0.3);
      r.updateMatrixWorld(true);
      brilhos.por(rg.x, yJ, 70 + 14 * pulso, COR_RESGATE, 0.3 + 0.2 * pulso);
    }
    for (const o of outras.values()) {
      if (o.usada) continue;
      if (o.modelo) o.modelo.raiz.visible = false;
      o.bolha.esconder();
    }
  }
  const COR_RESGATE = new THREE.Color('#7dff9a');

  // tiros, cápsulas, meteoros e o escudo (também usado para preparar os programas antes da partida)
  function desenharCoisas(p, t, alfa, dt = 0) {
    tiros.desenhar(p, t, alfa, nivel);
    capsulas.desenhar(p, t, alfa);
    meteoros.desenhar(p, t, alfa);
    bolha.desenhar(p, t, alfa, dt);
  }

  let tAnterior = 0;
  function desenhar(p, t, alfa, tremor) {
    const dt = tAnterior ? L.clamp(t - tAnterior, 0, 0.05) : 0;
    tAnterior = t;
    modoFoto = Boolean(p.foto);
    meuId = p.esquadrao ? p.esquadrao.meuId : null;
    const c = cameraDaVista(vistaAtual, tremor);
    cam.left = c.esquerda;
    cam.right = c.direita;
    cam.top = c.topo;
    cam.bottom = c.base;
    cam.near = c.perto;
    cam.far = c.longe;
    cam.position.set(...c.posicao);
    cam.rotation.set(c.giroX, 0, 0);
    cam.updateProjectionMatrix();

    brilhos.comecar();
    rastros.comecar();
    atras.comecar();
    desenharInimigos(p, t, alfa, dt);
    desenharChefe(p, t, alfa, dt);
    desenharBolasDeFogo(dt);
    desenharNave(p, t, alfa);
    desenharDrones(p, t, alfa);
    desenharOutras(p, t, alfa, dt);
    desenharCoisas(p, t, alfa, dt);
    pedacos.atualizar(dt);
    destrocos.atualizar(dt);
    ondas.atualizar(dt);
    for (const x of luzes) {
      x.t += dt;
      const k = Math.max(0, 1 - x.t / x.dur);
      x.l.intensity = x.forca * k * k;
    }
    brilhos.terminar();
    rastros.terminar();
    atras.terminar();
    orbita.atualizar(t, dt, tremor, p.cenario ?? L.cenarioDaFase(p.fase || 1)); // o duelo escolhe o cenário pela rodada

    renderer.info.reset();
    renderer.clear();
    renderer.render(orbita.cena, orbita.camera);
    renderer.clearDepth();
    renderer.render(cena, cam);
  }

  return {
    preparar, comecar, ajustar, reagir, desenhar,
    definirMenosTremor: (sim) => orbita.definirMenosTremor(sim), // "menos tremor": o clarão do salto fica fraco
    info: () => ({ chamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
  };
}

// Uma partida de mentira com um tiro de cada tipo, uma cápsula de cada e um meteoro (só para preparar os programas).
function amostraParaPreparar() {
  const p = amostraVazia();
  const tipos = ['reto', 'ferrao', 'bomba', 'estilhaco', 'teia', 'guiado', 'agulha', 'pedra'];
  tipos.forEach((tipo, i) => p.disparos.push({ tipo, x: 40 + i * 50, y: 300, xa: 40 + i * 50, ya: 300, vx: 0, vy: 200, estoura: 500 }));
  p.tiros.push({ x: 180, y: 400, xa: 180, ya: 400, vx: 0 });
  ['duplo', 'leque', 'escudo', 'energia', 'lento', 'bomba'].forEach((tipo, i) => p.capsulas.push({ tipo, x: 40 + i * 50, y: 200, xa: 40 + i * 50, ya: 200, t: 0 }));
  p.meteoros.push({ x: 180, y: 250, xa: 180, ya: 250, vx: 30, vy: 120, r: 16, aviso: 0, giro: 0 });
  p.poderes.escudo = true;
  return p;
}

function amostraVazia() {
  return {
    disparos: [], tiros: [], capsulas: [], meteoros: [], naves: [],
    poderes: { escudo: false }, caido: false, estado: 'jogando', jx: 180, jxAntes: 180,
  };
}
