// Camada 3D da partida (etapas A e B do plano 3D, issues #31 e #32). Só desenha: o motor continua decidindo tudo
// em 2D (posições, tiros, acertos), então a partida é a mesma do jogo 2D, com a mesma semente.
//
// O desenho de cada quadro tem três camadas, de trás para a frente:
//   1. o cenário (orbita.js), com perspectiva;
//   2. a batalha, com a câmera inclinada sem perspectiva (espaco.js), para cada coisa ficar exatamente onde o motor
//      diz: os 10 monstros (modelos.js e monstros.js), a nave do hangar (naves3d.js), os tiros, as cápsulas, os
//      meteoros, o escudo, os portais e os pedaços das explosões (efeitos3d.js);
//   3. o canvas 2D de sempre, por cima: faíscas, fumaça, pontos, o brilho do aviso de ataque (o corpo de cada
//      monstro também avisa, em 3D), o raio da sentinela e o painel.
// O Three.js fica guardado no jogo (vendor/three-r170/) e só é carregado no Teste 3D.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=15';
import { INIMIGOS } from '../dados.js?v=15';
import { TIPOS, CORES_NAVE } from '../naves.js?v=15';
import { paraMundo, paraTela, camera as cameraDaVista, DENSIDADE_3D } from './espaco.js?v=15';
import { texturaDeBrilho, formaDoPedaco, CORES_PEDACOS } from './modelos.js?v=15';
import { criarMonstro, TAMANHO_MONSTRO, TAMANHO_FILHOTE } from './monstros.js?v=15';
import { criarNave3d } from './naves3d.js?v=15';
import {
  criarSprites, criarBrilhos, criarTiros3d, criarCapsulas3d, criarMeteoros3d, criarBolha, criarPortais, criarOndas, criarDestrocos,
} from './efeitos3d.js?v=15';
import { criarOrbita } from './orbita.js?v=15';

const ALTURA_INIMIGO = 12; // altura acima do plano da batalha (não muda onde aparecem na tela)
const ALTURA_NAVE = 6;
const TAMANHO_NAVE = 0.74;
const MAX_POR_TIPO = 18; // modelos guardados de cada monstro (uma onda tem no máximo 12; o esquadrão, 16)
const MAX_BRILHOS = 320;
const MAX_PEDACOS = 240;
const PREPARADOS_POR_TIPO = 12; // modelos de cada monstro preparados antes da partida
const BATIDA_SEG = 0.32; // quanto tempo o monstro balança depois de levar um tiro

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
  let emUso = new Map(); // nave do motor → modelo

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
    nave.chave = `nave-${naveId}`;
    cena.add(nave.raiz);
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
    for (const m of guardar) m.raiz.visible = true;
    // um tiro de cada, uma cápsula de cada e um meteoro, para os programas deles também ficarem prontos
    const amostra = amostraParaPreparar();
    desenharCoisas(amostra, 0, 1);
    if (renderer.compileAsync) {
      await renderer.compileAsync(cena, cam);
      await renderer.compileAsync(orbita.cena, orbita.camera);
    } else {
      renderer.compile(cena, cam);
      renderer.compile(orbita.cena, orbita.camera);
    }
    for (const m of guardar) devolverModelo(m);
    desenharCoisas(amostraVazia(), 0, 1);
  }

  function comecar(corId, naveId = 'padrao') {
    montarNave(naveId, corId);
    for (const m of emUso.values()) devolverModelo(m);
    emUso.clear();
    pedacos.limpar();
    destrocos.limpar();
    ondas.limpar();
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
    for (const [n, m] of emUso) {
      if (n.tipo !== tipo || !!n.vivo !== vivo) continue;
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
      const cores = CORES_PEDACOS[ev.nave] || [TIPOS[ev.nave].cor, '#2a2236'];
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
      if (nave) destrocos.soltar(nave.chave, nave, Math.round(PEDACOS_GRANDES[nivel] * 1.2), 200, rand);
      const c = CORES_NAVE.find((k) => k.id === corDaNave) || CORES_NAVE[0];
      pedacos.soltar(ev.x, ev.y, ALTURA_NAVE, [c.casco, c.asa[1], c.faixa, '#c9d4ff'], Math.round(16 * f), 210, 1.1, rand);
      ondas.soltar(ev.x, ev.y, 90, '#ff8a3c', 0.6);
      acenderLuz(ev.x, ev.y, 1500, 0.6);
    } else if (ev.tipo === 'escudo_gasto') {
      bolha.estourar();
      ondas.soltar(ev.x, ev.y, 50, '#8fa8ff', 0.35);
    } else if (ev.tipo === 'meteoro_quebrou') {
      pedacos.soltar(ev.x, ev.y, 20, ['#4a3628', '#8a6a52', '#ff5a14'], Math.round(9 * f), 150, (ev.r || 14) / 16, rand);
      ondas.soltar(ev.x, ev.y, (ev.r || 14) * 3, '#ff8a3a', 0.4);
      acenderLuz(ev.x, ev.y, 500, 0.3);
    } else if (ev.tipo === 'fase') {
      orbita.clarao(true); // uma nave grande explode ao fundo quando a onda acaba
    } else if (ev.tipo === 'salto') {
      orbita.saltar();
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
  function aviso(n) {
    const a = n.ataque;
    if (!a || a.fase !== 'aviso') return -1;
    const total = n.filhote ? 0.35 : INIMIGOS[n.tipo].aviso;
    return L.clamp(1 - a.t / total, 0, 1);
  }

  function pintarCorpo(m, n) {
    const mat = m.materiais.corpo;
    if (n.flash > 0) {
      mat.emissive.copy(BRANCO);
      mat.emissiveIntensity = 1.6 * Math.min(1, n.flash / 0.08);
    } else if (n.furia) {
      mat.emissive.copy(VERMELHO);
      mat.emissiveIntensity = 0.4;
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
      let m = emUso.get(n);
      if (!m) m = pegarModelo(n.tipo, n.filhote);
      emUso.delete(n);
      vivos.set(n, m);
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
      const escala = (n.filhote ? TAMANHO_FILHOTE : TAMANHO_MONSTRO[n.tipo]) * (0.15 + 0.85 * cresce * cresce * (3 - 2 * cresce));
      paraMundo(x, y, ALTURA_INIMIGO + Math.sin(t * 3 + n.i) * 2.2, w);
      const r = m.raiz;
      r.position.set(w[0], w[1], w[2]);
      r.rotation.set(0, n.inclina * 0.5, -n.inclina * 1.3 + (b > 0 ? Math.sin(t * 55) * 0.35 * b * m.lado : 0));
      r.scale.setScalar(escala);
      r.visible = true;
      pintarCorpo(m, n);
      m.animar(n, t, k, { jx, x, y, dt });
      r.updateMatrixWorld(true);
      escalaAtual = escala;
      xAtual = x;
      yAtual = y;
      if (m.brilhar) m.brilhar(n, t, k, B);
      if (n.furia) brilhos.por(x, y, 70, COR_FURIA, 0.2 + 0.08 * Math.sin(t * 9));
      // aura atrás do monstro: ouro na onda bônus, a cor dele nas outras (só nas qualidades mais altas)
      if (bonus) atras.por(x, y, -20, 96, 96, 0, COR_OURO, 0.55 + 0.15 * Math.sin(t * 6 + n.i));
      else if (nivel <= 1) atras.por(x, y, -20, 76, 76, 0, n.filhote ? COR_FILHOTE : coresDosTipos[n.tipo], 0.13);
      if (cresce < 1) brilhos.por(x, y, 60 * (1 - cresce), BRANCO, (1 - cresce) * 0.8);
    }
    for (const m of emUso.values()) devolverModelo(m); // os que morreram ou eram da onda de antes
    emUso = vivos;
    const corDoPortal = p.naves.length ? (p.naves[0].filhote ? '#ff7aa4' : TIPOS[p.naves[0].tipo].cor) : '#ffffff';
    portais.desenhar(aberturaDoPortal(p), bonus ? '#ffd45e' : corDoPortal, t);
  }

  /* ---------- nave do jogador ---------- */
  function desenharNave(p, t, alfa) {
    const r = nave.raiz;
    const pisca = p.invulneravel > 0 && Math.floor(p.invulneravel * 14) % 2 === 0;
    r.visible = !p.caido && !pisca && p.estado === 'jogando';
    if (!r.visible) return;
    const jx = L.entre(p.jxAntes, p.jx, alfa);
    paraMundo(jx, L.Y_JOGADOR, ALTURA_NAVE + Math.sin(t * 2.2) * 1.2, w);
    r.position.set(w[0], w[1], w[2]);
    const lado = L.clamp(p.vx / L.VEL_MAX_JOGADOR, -1, 1);
    r.rotation.set(0, -lado * 0.08, -lado * 0.55); // inclina para o lado em que anda
    const fogo = 0.85 + Math.random() * 0.3;
    nave.chamas.scale.set(0.9 + 0.1 * Math.sin(t * 50), 0.9 + 0.1 * Math.sin(t * 50), fogo);
    r.updateMatrixWorld(true);
    escalaAtual = TAMANHO_NAVE;
    // brilhos dos motores, das luzes das pontas das asas e um brilho azul embaixo
    if (nivel <= 1) brilhos.por(jx, L.Y_JOGADOR, 100, '#5ac8ff', 0.16);
    for (const [x, y, z] of nave.motores) B.em(r, x, y, z + 3, 40, '#ffa040', 0.85 * fogo);
    const acesa = Math.floor(t * 2) % 2 === 0;
    nave.pontas.forEach(([x, y, z], i) => B.em(r, x, y, z, 19, nave.luzes[i], (i === 0) === acesa ? 1 : 0.35));
  }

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
    desenharNave(p, t, alfa);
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
    orbita.atualizar(t, dt, tremor);

    renderer.info.reset();
    renderer.clear();
    renderer.render(orbita.cena, orbita.camera);
    renderer.clearDepth();
    renderer.render(cena, cam);
  }

  return {
    preparar, comecar, ajustar, reagir, desenhar,
    info: () => ({ chamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
  };
}

// Uma partida de mentira com um tiro de cada tipo, uma cápsula de cada e um meteoro (só para preparar os programas).
function amostraParaPreparar() {
  const p = amostraVazia();
  const tipos = ['reto', 'ferrao', 'bomba', 'estilhaco', 'teia', 'guiado'];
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
