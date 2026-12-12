// Camada 3D da partida (etapa A do plano 3D, issue #31). Só desenha: o motor continua decidindo tudo em 2D
// (posições, tiros, acertos), então a partida é a mesma do jogo 2D, com a mesma semente.
//
// O desenho de cada quadro tem três camadas, de trás para a frente:
//   1. o cenário (orbita.js), com perspectiva;
//   2. a batalha (os monstros, a nave e os pedaços das explosões), com a câmera inclinada sem perspectiva
//      (espaco.js), para cada coisa ficar exatamente onde o motor diz;
//   3. o canvas 2D de sempre, por cima: tiros, faíscas, fumaça, pontos, avisos de ataque e o painel.
// O Three.js fica guardado no jogo (vendor/three-r170/) e só é carregado no Teste 3D.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=14';
import { INIMIGOS } from '../dados.js?v=14';
import { TIPOS, CORES_NAVE } from '../naves.js?v=14';
import { COR_AVISO } from '../desenho.js?v=14';
import { paraMundo, camera as cameraDaVista, DENSIDADE_3D, INCLINACAO } from './espaco.js?v=14';
import {
  criarVespa, criarAranha, criarReserva, criarFalcao, texturaDeBrilho, formaDoPedaco, CORES_PEDACOS, eixoDaPernaDaFrente,
} from './modelos.js?v=14';
import { criarOrbita } from './orbita.js?v=14';

const VESPA = INIMIGOS.findIndex((i) => i.id === 'vespa');
const ARANHA = INIMIGOS.findIndex((i) => i.id === 'aranha');
export const TIPOS_DO_TESTE = [VESPA, ARANHA];

const ALTURA_INIMIGO = 12; // altura acima do plano da batalha (não muda onde aparecem na tela)
const ALTURA_NAVE = 6;
const TAMANHO = { [VESPA]: 0.88, [ARANHA]: 0.8 };
const TAMANHO_NAVE = 0.74;
const MAX_POR_TIPO = 18; // modelos guardados de cada monstro (uma onda tem no máximo 12; o esquadrão, 16)
const MAX_BRILHOS = 160;
const MAX_PEDACOS = 220;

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

// Brilhos (dos olhos, dos motores, das explosões, das auras): todos numa forma só, de frente para a câmera, somando
// luz. Cada quadro escreve os brilhos daquele quadro (uma chamada de desenho para todos).
function criarBrilhos(cena, inclinacao) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-inclinacao); // de frente para a câmera inclinada
  const mat = new THREE.MeshBasicMaterial({
    map: texturaDeBrilho(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false,
  });
  const malha = new THREE.InstancedMesh(geo, mat, MAX_BRILHOS);
  malha.frustumCulled = false;
  malha.renderOrder = 10;
  malha.setColorAt(0, new THREE.Color(0, 0, 0)); // cria a cor por brilho antes do 1º desenho
  malha.count = 0;
  cena.add(malha);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const e = new THREE.Vector3();
  const c = new THREE.Color();
  const w = [0, 0, 0];
  let n = 0;
  return {
    comecar() { n = 0; },
    // (x, y) do campo, `tam` em px, `cor` (THREE.Color ou texto) e `forca` (0 a 1 ou mais)
    por(x, y, tam, cor, forca = 1) {
      if (n >= MAX_BRILHOS || forca <= 0.01) return;
      paraMundo(x, y, 40, w);
      p.set(w[0], w[1], w[2]);
      e.set(tam, tam, tam);
      m.compose(p, q, e);
      malha.setMatrixAt(n, m);
      c.set(cor).multiplyScalar(forca);
      malha.setColorAt(n, c);
      n++;
    },
    terminar() {
      malha.count = n;
      malha.instanceMatrix.needsUpdate = true;
      if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
    },
  };
}

// Pedaços das explosões: pequenas pirâmides de metal que giram, voam e caem (uma chamada de desenho para todos).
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
  const c = new THREE.Color();
  const w = [0, 0, 0];
  return {
    soltar(x, y, cores, quantos, forca, tam, rand) {
      paraMundo(x, y, ALTURA_INIMIGO, w);
      for (let i = 0; i < quantos && lista.length < MAX_PEDACOS; i++) {
        const a = rand() * Math.PI * 2;
        const v = forca * (0.35 + rand() * 0.75);
        eixo.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
        lista.push({
          x: w[0], y: w[1], z: w[2],
          vx: Math.cos(a) * v, vy: 50 + rand() * 130, vz: Math.sin(a) * v,
          eixo: eixo.clone(), ang: rand() * 6, va: 5 + rand() * 12,
          tam: tam * (3 + rand() * 3.5), vida: 0.85 + rand() * 0.6, max: 1.45,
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
        c.copy(o.cor);
        malha.setColorAt(n, c);
        n++;
      }
      malha.count = n;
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

  const brilhos = criarBrilhos(cena, INCLINACAO);
  const pedacos = criarPedacos(cena);
  const rand = Math.random; // só o desenho (não é o sorteio da partida)

  // modelos guardados de cada monstro: cada onda usa os que precisa, e eles voltam para a reserva no fim
  const reservas = new Map();
  function modeloNovo(tipo) {
    const m = tipo === VESPA ? criarVespa() : tipo === ARANHA ? criarAranha() : criarReserva(TIPOS[tipo].cor);
    m.tipo = tipo;
    m.raiz.scale.setScalar(TAMANHO[tipo] || 0.8);
    m.raiz.visible = false;
    cena.add(m.raiz);
    return m;
  }
  function pegarModelo(tipo) {
    let lista = reservas.get(tipo);
    if (!lista) reservas.set(tipo, (lista = []));
    return lista.pop() || modeloNovo(tipo);
  }
  function devolverModelo(m) {
    m.raiz.visible = false;
    const lista = reservas.get(m.tipo);
    if (lista.length < MAX_POR_TIPO) lista.push(m);
    else cena.remove(m.raiz);
  }
  let emUso = new Map(); // nave do motor → modelo

  // a nave do jogador (refeita se a cor mudar)
  let nave = null;
  let corDaNave = '';
  function montarNave(corId) {
    if (nave && corDaNave === corId) return;
    if (nave) cena.remove(nave.raiz);
    corDaNave = corId;
    nave = criarFalcao(CORES_NAVE.find((c) => c.id === corId) || CORES_NAVE[0]);
    nave.raiz.scale.setScalar(TAMANHO_NAVE);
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

  // prepara tudo antes da partida (os programas da placa de vídeo), para não engasgar na 1ª onda
  async function preparar(corId) {
    montarNave(corId);
    const guardar = [];
    for (const tipo of TIPOS_DO_TESTE) for (let i = 0; i < 12; i++) guardar.push(pegarModelo(tipo));
    for (const m of guardar) m.raiz.visible = true;
    if (renderer.compileAsync) {
      await renderer.compileAsync(cena, cam);
      await renderer.compileAsync(orbita.cena, orbita.camera);
    } else {
      renderer.compile(cena, cam);
      renderer.compile(orbita.cena, orbita.camera);
    }
    for (const m of guardar) devolverModelo(m);
  }

  function comecar(corId) {
    montarNave(corId);
    for (const m of emUso.values()) devolverModelo(m);
    emUso.clear();
    pedacos.limpar();
  }

  /* ---------- acontecimentos da partida (o motor avisa: explosões, onda nova, salto) ---------- */
  function acenderLuz(x, y, forca, dur) {
    if (nivel !== 0) return;
    const l = luzes.reduce((a, b) => (a.forca * Math.max(0, 1 - a.t / a.dur) < b.forca * Math.max(0, 1 - b.t / b.dur) ? a : b));
    const w = paraMundo(x, y, 45);
    l.l.position.set(w[0], w[1], w[2]);
    l.forca = forca;
    l.dur = dur;
    l.t = 0;
  }
  function reagir(ev) {
    const fator = [1, 0.75, 0.55, 0.4][nivel] || 1;
    if (ev.tipo === 'explosao') {
      const cores = CORES_PEDACOS[ev.nave] || [TIPOS[ev.nave].cor, '#2a2236'];
      pedacos.soltar(ev.x, ev.y, cores, Math.round((ev.grande ? 18 : 13) * fator), ev.filhote ? 110 : 170, ev.filhote ? 0.6 : 1, rand);
      acenderLuz(ev.x, ev.y, ev.grande ? 900 : 650, 0.35);
    } else if (ev.tipo === 'perdeu') {
      const c = CORES_NAVE.find((k) => k.id === corDaNave) || CORES_NAVE[0];
      pedacos.soltar(ev.x, ev.y, [c.casco, c.asa[1], c.faixa, '#c9d4ff'], Math.round(22 * fator), 210, 1.2, rand);
      acenderLuz(ev.x, ev.y, 1500, 0.6);
    } else if (ev.tipo === 'fase') {
      orbita.clarao(true); // uma nave grande explode ao fundo quando a onda acaba
    } else if (ev.tipo === 'salto') {
      orbita.saltar();
    }
  }

  /* ---------- animação de cada monstro ---------- */
  const w = [0, 0, 0];
  const corOlhoVespa = new THREE.Color('#ff3a14');
  const corOlhoAranha = new THREE.Color('#ff2a3a');
  const corAura = new Map();
  const auraDe = (tipo, furia) => {
    const chave = furia ? 'furia' : tipo;
    if (!corAura.has(chave)) corAura.set(chave, new THREE.Color(furia ? '#ff3b3b' : TIPOS[tipo].cor));
    return corAura.get(chave);
  };
  const coresDoAviso = new Map();
  const corDoAviso = (tiro) => {
    if (!coresDoAviso.has(tiro)) coresDoAviso.set(tiro, new THREE.Color(COR_AVISO[tiro] || '#ffffff'));
    return coresDoAviso.get(tiro);
  };
  const eixos = [eixoDaPernaDaFrente(-1), eixoDaPernaDaFrente(1)];
  const BRANCO = new THREE.Color('#ffffff');
  const VERMELHO = new THREE.Color('#ff2020');
  const PRETO = new THREE.Color('#000000');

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
      mat.emissiveIntensity = 0.55;
    } else {
      mat.emissive.copy(PRETO);
      mat.emissiveIntensity = 0;
    }
  }

  function animarVespa(m, n, t, k) {
    const fase = t + n.i * 1.37;
    for (let s = 0; s < 2; s++) m.asas[s].rotation.z = (s ? 1 : -1) * (0.3 + Math.sin(fase * 46) * 0.55);
    const v = n.investida;
    let curva = 0;
    if (k >= 0) curva = k * 0.95; // o ferrão vem para a frente antes da investida
    if (v) curva = v.atirou ? 0.95 * (1 - v.u) * 2 : 0.95;
    m.cintura.rotation.x = -Math.min(0.95, curva) + Math.sin(fase * 3) * 0.06;
    m.raiz.rotation.x = v ? Math.sin(v.u * Math.PI) * 0.45 : 0;
    m.materiais.ferrao.emissiveIntensity = k >= 0 ? k * 3.2 : v && !v.atirou ? 3.2 : 0;
    m.materiais.olhos.emissiveIntensity = m.olhoBase + (k >= 0 ? k * 3.4 * (0.7 + 0.3 * Math.sin(t * 40)) : 0);
  }

  function animarAranha(m, n, t, k) {
    const fase = t * 10 + n.i * 1.9;
    const passo = Math.sin(fase);
    m.grupos[0].position.y = passo * 1.3;
    m.grupos[1].position.y = -passo * 1.3;
    m.grupos[0].rotation.y = passo * 0.05;
    m.grupos[1].rotation.y = -passo * 0.05;
    const sobe = k >= 0 ? k * 1.05 : 0; // antes de atirar, levanta as pernas da frente
    for (let s = 0; s < 2; s++) m.frente[s].quaternion.setFromAxisAngle(eixos[s], sobe + Math.sin(fase + 1 + s * 3) * 0.1);
    m.materiais.olhos.emissiveIntensity = m.olhoBase + (k >= 0 ? k * 4 : 0);
    m.materiais.abdomen.emissiveIntensity = 2 + Math.sin(t * 3 + n.i) * 0.3 + (k >= 0 ? k * 3 : 0);
  }

  function desenharInimigos(p, t, alfa) {
    const vivos = new Map();
    for (const n of p.naves) {
      if (!n.vivo) continue;
      let m = emUso.get(n);
      if (!m) m = pegarModelo(n.tipo);
      emUso.delete(n);
      vivos.set(n, m);
      let x = L.entre(n.xa, n.x, alfa);
      const y = L.entre(n.ya, n.y, alfa);
      const k = aviso(n);
      if (k >= 0 && n.tipo === VESPA) x += Math.sin(t * 70 + n.i) * 2.6; // a vespa treme antes de se soltar
      paraMundo(x, y, ALTURA_INIMIGO + Math.sin(t * 3 + n.i) * 2.2, w);
      m.raiz.position.set(w[0], w[1], w[2]);
      m.raiz.rotation.z = -n.inclina * 1.3;
      m.raiz.rotation.y = n.inclina * 0.5;
      m.raiz.scale.setScalar((TAMANHO[n.tipo] || 0.8) * (n.filhote ? 0.55 : 1));
      m.raiz.visible = true;
      pintarCorpo(m, n);
      if (n.tipo === VESPA) animarVespa(m, n, t, k);
      else if (n.tipo === ARANHA) animarAranha(m, n, t, k);
      // brilhos: o aviso de ataque (cresce embaixo de quem vai atacar, na cor do tiro), a fúria e os olhos
      if (k >= 0) {
        const tiro = n.filhote ? 'reto' : INIMIGOS[n.tipo].tiro;
        brilhos.por(x, y + 16, 34 + 62 * k, corDoAviso(tiro), 0.75 + 0.25 * Math.sin(t * 32));
      }
      if (n.furia) brilhos.por(x, y, 70, auraDe(n.tipo, true), 0.3 + 0.1 * Math.sin(t * 9));
      if (nivel <= 1) {
        const olho = m.materiais.olhos.emissiveIntensity / 6;
        if (n.tipo === VESPA) brilhos.por(x, y + 7, 26, corOlhoVespa, olho);
        else if (n.tipo === ARANHA) brilhos.por(x, y + 6.5, 24, corOlhoAranha, olho);
      }
    }
    for (const m of emUso.values()) devolverModelo(m); // os que morreram ou eram da onda de antes
    emUso = vivos;
  }

  function desenharNave(p, t, alfa) {
    const r = nave.raiz;
    const pisca = p.invulneravel > 0 && Math.floor(p.invulneravel * 14) % 2 === 0;
    r.visible = !p.caido && !pisca && p.estado === 'jogando';
    if (!r.visible) return;
    const jx = L.entre(p.jxAntes, p.jx, alfa);
    paraMundo(jx, L.Y_JOGADOR, ALTURA_NAVE + Math.sin(t * 2.2) * 1.2, w);
    r.position.set(w[0], w[1], w[2]);
    const lado = L.clamp(p.vx / L.VEL_MAX_JOGADOR, -1, 1);
    r.rotation.z = -lado * 0.55; // inclina para o lado em que anda
    r.rotation.y = -lado * 0.08;
    const fogo = 0.85 + Math.random() * 0.3;
    nave.chamas.scale.set(0.9 + 0.1 * Math.sin(t * 50), 0.9 + 0.1 * Math.sin(t * 50), fogo);
    // brilhos dos motores, das luzes das pontas das asas e um brilho azul embaixo
    const e = TAMANHO_NAVE;
    if (nivel <= 1) brilhos.por(jx, L.Y_JOGADOR, 100, '#5ac8ff', 0.16);
    for (const s of [-1, 1]) brilhos.por(jx + s * 6.5 * e, L.Y_JOGADOR + 29 * e * 0.82, 30, '#ffa040', 0.85 * fogo);
    const acesa = Math.floor(t * 2) % 2 === 0;
    brilhos.por(jx - 31.5 * e, L.Y_JOGADOR + 12, 14, nave.luzes[0], acesa ? 1 : 0.35);
    brilhos.por(jx + 31.5 * e, L.Y_JOGADOR + 12, 14, nave.luzes[1], acesa ? 0.35 : 1);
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
    desenharInimigos(p, t, alfa);
    desenharNave(p, t, alfa);
    pedacos.atualizar(dt);
    for (const x of luzes) {
      x.t += dt;
      const k = Math.max(0, 1 - x.t / x.dur);
      x.l.intensity = x.forca * k * k;
    }
    brilhos.terminar();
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
