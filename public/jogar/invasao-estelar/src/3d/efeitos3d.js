// Tiros, cápsulas, meteoros, escudo, portais e explosões em 3D (etapa B do plano 3D, issue #32).
// Tudo só desenho: as posições vêm do motor (o mesmo do jogo 2D). Para o celular aguentar, cada tipo de coisa é uma
// forma só repetida (InstancedMesh: uma chamada de desenho para todos os tiros do mesmo tipo).
//   - lasers: raios de luz (um miolo branco e o rastro azul);
//   - tiros dos inimigos: bolas acesas com rastro, cada tipo com a sua forma (plasma, ferrão, bomba, estilhaço, teia,
//     tiro guiado), como no 2D, para continuar fácil de reconhecer;
//   - cápsulas: de vidro, girando, com o símbolo aceso dentro;
//   - meteoros: pedras com rachaduras de lava e cauda de fogo;
//   - escudo da nave: uma bolha de energia em hexágonos;
//   - portais: de onde os monstros saem no começo da onda;
//   - explosões: os monstros quebram em pedaços de verdade (do próprio modelo), que giram, caem e queimam, e uma onda
//     de choque deitada no chão da batalha.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=20';
import { CORES_CAPSULA } from '../efeitos.js?v=20';
import { iconeCapsula } from '../desenho.js?v=20';
import { paraMundo, INCLINACAO } from './espaco.js?v=20';
import { texturaDeCanvas, texturaDeBrilho, materialDoCorpo, juntar, mat, bola, partirEmPedacos } from './modelos.js?v=20';
import { materialDeEscudo } from './monstros.js?v=20';

const PI = Math.PI;
const SEN = Math.sin(INCLINACAO);
const COS = Math.cos(INCLINACAO);
export const ALTURA_TIROS = 28; // acima dos monstros: os tiros ficam na frente deles

/* ---------- texturas (desenhadas no código) ---------- */

const texturas = {};
function textura(nome, pintar, larg = 64, alt = 64) {
  if (!texturas[nome]) texturas[nome] = texturaDeCanvas(larg, alt, pintar);
  return texturas[nome];
}

// raio de luz: miolo forte no meio, sumindo dos lados e nas pontas
const texturaDeFeixe = () => textura('feixe', (g, w, h) => {
  const lado = g.createLinearGradient(0, 0, w, 0);
  lado.addColorStop(0, 'rgba(255,255,255,0)');
  lado.addColorStop(0.35, 'rgba(255,255,255,.35)');
  lado.addColorStop(0.5, 'rgba(255,255,255,1)');
  lado.addColorStop(0.65, 'rgba(255,255,255,.35)');
  lado.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = lado;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const ponta = g.createLinearGradient(0, 0, 0, h);
  ponta.addColorStop(0, 'rgba(0,0,0,0)');
  ponta.addColorStop(0.18, 'rgba(0,0,0,1)');
  ponta.addColorStop(0.82, 'rgba(0,0,0,1)');
  ponta.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = ponta;
  g.fillRect(0, 0, w, h);
}, 32, 128);

// anel (ondas de choque, borda dos portais)
const texturaDeAnel = () => textura('anel', (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.62, 'rgba(255,255,255,0)');
  gr.addColorStop(0.8, 'rgba(255,255,255,1)');
  gr.addColorStop(0.9, 'rgba(255,255,255,.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, w);
}, 128, 128);

// redemoinho do portal
const texturaDeEspiral = () => textura('espiral', (g, w) => {
  const c = w / 2;
  g.translate(c, c);
  for (let braco = 0; braco < 4; braco++) {
    for (let i = 0; i < 70; i++) {
      const u = i / 70;
      const a = braco * (PI / 2) + u * 5.2;
      const r = 4 + u * (c - 8);
      g.fillStyle = `rgba(255,255,255,${(1 - u) * 0.55})`;
      g.beginPath();
      g.arc(Math.cos(a) * r, Math.sin(a) * r, 2 + u * 5, 0, PI * 2);
      g.fill();
    }
  }
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, c);
  gr.addColorStop(0, 'rgba(255,255,255,.9)');
  gr.addColorStop(0.25, 'rgba(255,255,255,.25)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(-c, -c, w, w);
}, 128, 128);

// teia da aranha (roda de fios, como no 2D)
const texturaDeTeia = () => textura('teia', (g, w) => {
  const c = w / 2;
  g.translate(c, c);
  g.strokeStyle = 'rgba(255,255,255,.95)';
  g.lineWidth = 2.6;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2;
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * (c - 3), Math.sin(a) * (c - 3));
  }
  g.stroke();
  g.lineWidth = 2.1;
  for (const r of [0.4, 0.75]) {
    g.beginPath();
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * PI * 2;
      const x = Math.cos(a) * r * (c - 3);
      const y = Math.sin(a) * r * (c - 3);
      if (k) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
  }
}, 64, 64);

/* ---------- sprites: quadrados que somam luz, de frente para a câmera ou deitados no chão ---------- */

// `deitado`: no plano da batalha (as ondas de choque aparecem achatadas pela câmera inclinada).
// `profundidade`: some atrás do que estiver na frente (rastros e auras ficam atrás dos tiros e dos monstros).
export function criarSprites(cena, tex, max, { deitado = false, profundidade = false, ordem = 10 } = {}) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: profundidade, toneMapped: false,
  });
  const malha = new THREE.InstancedMesh(geo, mat, max);
  malha.frustumCulled = false;
  malha.renderOrder = ordem;
  malha.setColorAt(0, new THREE.Color(0, 0, 0));
  malha.count = 0;
  cena.add(malha);
  const base = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), deitado ? -PI / 2 : -INCLINACAO);
  const eixoZ = new THREE.Vector3(0, 0, 1);
  const qAng = new THREE.Quaternion();
  const q = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const e = new THREE.Vector3();
  const c = new THREE.Color();
  const w = [0, 0, 0];
  let n = 0;
  return {
    comecar() { n = 0; },
    // (x, y) do campo, altura `h`, tamanho `larg` x `alt` em px, giro `ang` (na tela), cor e força
    por(x, y, h, larg, alt, ang, cor, forca = 1) {
      if (n >= max || forca <= 0.01) return;
      paraMundo(x, y, h, w);
      p.set(w[0], w[1], w[2]);
      qAng.setFromAxisAngle(eixoZ, ang);
      q.multiplyQuaternions(base, qAng);
      e.set(larg, alt, 1);
      m.compose(p, q, e);
      malha.setMatrixAt(n, m);
      c.set(cor).multiplyScalar(forca);
      malha.setColorAt(n, c);
      n++;
    },
    terminar() {
      malha.count = n;
      malha.visible = n > 0;
      malha.instanceMatrix.needsUpdate = true;
      if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
    },
  };
}

// Brilhos redondos sempre na frente (olhos, motores, explosões): por(x, y, tam, cor, forca).
export function criarBrilhos(cena, max) {
  const s = criarSprites(cena, texturaDeBrilho(), max, { ordem: 10 });
  return {
    comecar: s.comecar,
    por: (x, y, tam, cor, forca = 1) => s.por(x, y, 40, tam, tam, 0, cor, forca),
    terminar: s.terminar,
  };
}

/* ---------- formas repetidas (uma chamada de desenho por tipo) ---------- */

function repetidas(cena, geo, material, max) {
  const malha = new THREE.InstancedMesh(geo, material, max);
  malha.frustumCulled = false;
  malha.count = 0;
  cena.add(malha);
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const e = new THREE.Vector3();
  const w = [0, 0, 0];
  let n = 0;
  return {
    comecar() { n = 0; },
    por(x, y, h, q, tam, tamY = tam, tamZ = tam) {
      if (n >= max) return;
      paraMundo(x, y, h, w);
      p.set(w[0], w[1], w[2]);
      e.set(tam, tamY, tamZ);
      m.compose(p, q, e);
      malha.setMatrixAt(n++, m);
    },
    terminar() {
      malha.count = n;
      malha.visible = n > 0;
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

const brilhoBasico = (cor) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false });

// Pedra da lua da chuva de pedras do Colosso Lunar (etapa F): rocha cinza com rachaduras azuis acesas.
function formaDaPedraLunar() {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position;
  const cores = [];
  const luz = [];
  const azul = new THREE.Color('#6fe0ff');
  const escura = new THREE.Color('#5b5e69');
  const clara = new THREE.Color('#a6a9b3');
  const k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = 0.2 * Math.sin(3.4 * x + 0.7) * Math.sin(2.9 * y + 1.9) * Math.sin(3.1 * z + 0.3) + 0.08 * Math.sin(8 * x) * Math.sin(7 * z + 1);
    p.setXYZ(i, x * (1 + r), y * (1 + r), z * (1 + r));
    const fenda = r < -0.1;
    k.copy(fenda ? azul : escura).lerp(fenda ? azul : clara, fenda ? 0 : 0.5 + r * 2);
    cores.push(k.r, k.g, k.b);
    luz.push(fenda ? 2 : 0, 0, 0);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  g.setAttribute('aLuz', new THREE.Float32BufferAttribute(luz, 3));
  g.setAttribute('aOnda', new THREE.Float32BufferAttribute(new Float32Array(p.count * 2), 2));
  g.computeVertexNormals();
  return g;
}

/* ---------- tiros ---------- */

const COR = {
  laser: new THREE.Color('#6eebff'),
  laserMiolo: new THREE.Color('#e8fdff'),
  rival: new THREE.Color('#ff6e96'),
  rivalMiolo: new THREE.Color('#ffe0ea'),
  plasma: new THREE.Color('#9dff3c'),
  plasmaMiolo: new THREE.Color('#f4ffd8'),
  ferrao: new THREE.Color('#d4ff3c'),
  bomba: new THREE.Color('#ffb02e'),
  bombaLuz: new THREE.Color('#ff3b3b'),
  estilhaco: new THREE.Color('#ff9a3c'),
  teia: new THREE.Color('#f0f0ff'),
  guiado: new THREE.Color('#ff5fd2'),
  agulha: new THREE.Color('#ff3355'), // o tiro do atirador (etapa D)
  pedra: new THREE.Color('#6fe0ff'), // a chuva de pedras do Colosso Lunar (etapa F)
  drone: new THREE.Color('#7dff9a'), // o laser do drone da oficina (etapa E)
  droneMiolo: new THREE.Color('#eaffee'),
  fogo: new THREE.Color('#ff8a3a'),
  fogoClaro: new THREE.Color('#ffd27a'),
};

export function criarTiros3d(cena, brilhos, rastros) {
  const feixes = criarSprites(cena, texturaDeFeixe(), 90, { ordem: 11 });
  const teias = criarSprites(cena, texturaDeTeia(), 16, { ordem: 9, profundidade: true });
  const orbes = repetidas(cena, new THREE.IcosahedronGeometry(1, 1), brilhoBasico('#f0ffd0'), 40);
  const dardoGeo = new THREE.OctahedronGeometry(1, 0);
  dardoGeo.scale(0.55, 0.55, 2.3);
  const dardos = repetidas(cena, dardoGeo, brilhoBasico('#e4ff7a'), 16);
  const bombaGeo = juntar([
    { geo: bola(1, 12, 8), cor: '#4b3a28', mat: mat(0, 0, 0, 0, 0, 0, [1, 1, 1.15]) },
    { geo: new THREE.TorusGeometry(1.02, 0.14, 6, 16), cor: '#ffb02e', mat: mat(0, 0, 0.2), luz: [1.2] },
    { geo: new THREE.BoxGeometry(0.12, 0.9, 0.8), cor: '#a87a3c', mat: mat(0, 0, -1.1) },
    { geo: new THREE.BoxGeometry(0.9, 0.12, 0.8), cor: '#a87a3c', mat: mat(0, 0, -1.1) },
  ]);
  const bombas = repetidas(cena, bombaGeo, materialDoCorpo({ metalness: 0.6, roughness: 0.35 }), 12);
  const estilhacos = repetidas(cena, new THREE.TetrahedronGeometry(1, 0), brilhoBasico('#ffc04d'), 40);
  const guiadoGeo = new THREE.OctahedronGeometry(1, 0);
  guiadoGeo.scale(1, 1.3, 1);
  const guiados = repetidas(cena, guiadoGeo, brilhoBasico('#ff8ae0'), 16);
  const aneisGuiados = repetidas(cena, new THREE.TorusGeometry(1, 0.08, 5, 24), brilhoBasico('#ffd1f2'), 16);
  // agulha do atirador (etapa D): fina, comprida e vermelha, com um rastro longo (é o tiro mais rápido)
  const agulhaGeo = new THREE.OctahedronGeometry(1, 0);
  agulhaGeo.scale(0.32, 0.32, 3.4);
  const agulhas = repetidas(cena, agulhaGeo, brilhoBasico('#ffe0e6'), 12);
  // pedra da lua (a chuva de pedras do Colosso Lunar, etapa F)
  const pedras = repetidas(cena, formaDaPedraLunar(), materialDoCorpo({ metalness: 0.05, roughness: 0.9, envMapIntensity: 0.5, flatShading: true }), 12);
  const todos = [feixes, teias, orbes, dardos, bombas, estilhacos, guiados, aneisGuiados, agulhas, pedras];

  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const eixo = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const FRENTE = new THREE.Vector3(0, 0, 1);
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);

  // rastro: brilhos cada vez menores atrás do tiro (no sentido contrário ao movimento)
  function rastro(x, y, vx, vy, cor, tam, quantos, passo, forca) {
    const v = Math.hypot(vx, vy) || 1;
    for (let i = 1; i <= quantos; i++) {
      const k = 1 - i / (quantos + 1);
      rastros.por(x - (vx / v) * passo * i, y - (vy / v) * passo * i, ALTURA_TIROS - 2, tam * (0.45 + 0.55 * k), tam * (0.45 + 0.55 * k), 0, cor, forca * k);
    }
  }

  // um laser: o miolo e o rastro comprido para trás (`desce`: o do rival no duelo, que vem de cima). `grosso`: quanto
  // mais largo (o laser largo da oficina) ou mais fino (o laser do drone) que o de sempre.
  function laser(x, y, vx, desce, cor, miolo, grosso = 1) {
    const ang = vx ? (desce ? 1 : -1) * Math.atan2(vx, L.VEL_TIRO) : 0;
    const atras = desce ? -1 : 1;
    const comp = grosso < 1 ? 0.7 : 1;
    feixes.por(x + Math.sin(ang) * 26 * atras * comp, y + 26 * atras * comp, ALTURA_TIROS, 9 * grosso, 66 * comp, ang, cor, 0.55);
    feixes.por(x, y, ALTURA_TIROS, 6.5 * grosso, 26, ang, miolo, 1.25);
    brilhos.por(x, y - 4 * atras, 30 * Math.sqrt(grosso), cor, 0.55);
  }

  function desenhar(p, t, alfa, nivel) {
    for (const x of todos) x.comecar();
    const comRastro = nivel <= 2;
    // lasers do jogador (e dos colegas do esquadrão): miolo branco, brilho azul e o rastro comprido
    for (const tiro of p.tiros) {
      laser(L.entre(tiro.xa, tiro.x, alfa), L.entre(tiro.ya, tiro.y, alfa), tiro.vx, false, COR.laser, COR.laserMiolo, 1 + (tiro.largo || 0) * 0.08);
    }
    // os lasers dos drones da oficina: verdes e mais finos
    if (p.tirosDrone) for (const tiro of p.tirosDrone) laser(L.entre(tiro.xa, tiro.x, alfa), L.entre(tiro.ya, tiro.y, alfa), 0, false, COR.drone, COR.droneMiolo, 0.7);
    if (p.aliados) {
      for (const a of p.aliados) {
        if (a.caido) continue;
        for (const tiro of a.tiros) laser(L.entre(tiro.xa, tiro.x, alfa), L.entre(tiro.ya, tiro.y, alfa), tiro.vx, false, COR.laser, COR.laserMiolo);
      }
    }
    // duelo: os lasers do rival descem (rosa), já na posição de agora
    if (p.tirosDoRival) for (const s of p.tirosDoRival) laser(s.x, s.y, s.vx, true, COR.rival, COR.rivalMiolo);
    // tiros dos inimigos
    for (const s of p.disparos) {
      const x = L.entre(s.xa, s.x, alfa);
      const y = L.entre(s.ya, s.y, alfa);
      const giro = t * 9 + s.x * 0.1;
      switch (s.tipo) {
        case 'ferrao': {
          dir.set(s.vx, 0, s.vy / SEN).normalize();
          q.setFromUnitVectors(FRENTE, dir);
          dardos.por(x, y, ALTURA_TIROS, q, 4.6);
          brilhos.por(x, y, 26, COR.ferrao, 0.65);
          if (comRastro) rastro(x, y, s.vx, s.vy, COR.ferrao, 12, 3, 6, 0.55);
          break;
        }
        case 'bomba': {
          const falta = L.clamp((s.estoura - y) / 300, 0, 1);
          const pisca = Math.sin(t * (10 + 40 * (1 - falta))) > 0;
          q.setFromAxisAngle(X, 0.5).multiply(q2.setFromAxisAngle(FRENTE, t * 3));
          bombas.por(x, y, ALTURA_TIROS, q, 9);
          brilhos.por(x, y, 40, COR.bomba, 0.4);
          if (pisca) brilhos.por(x, y - 7, 22, COR.bombaLuz, 1);
          if (comRastro) rastro(x, y, 0, 1, COR.bomba, 14, 3, 8, 0.3);
          break;
        }
        case 'estilhaco': {
          eixo.set(Math.sin(s.x), 1, Math.cos(s.y)).normalize();
          q.setFromAxisAngle(eixo, giro * 1.6);
          estilhacos.por(x, y, ALTURA_TIROS, q, 5.5);
          brilhos.por(x, y, 22, COR.estilhaco, 0.7);
          break;
        }
        case 'teia': {
          teias.por(x, y, ALTURA_TIROS, 26 * (0.75 + 0.25 * Math.cos(t * 3)), 26, t * 1.5, COR.teia, 0.95);
          brilhos.por(x, y, 30, COR.teia, 0.25);
          break;
        }
        case 'agulha': {
          dir.set(s.vx, 0, s.vy / SEN).normalize();
          q.setFromUnitVectors(FRENTE, dir);
          agulhas.por(x, y, ALTURA_TIROS, q, 5);
          brilhos.por(x, y, 30, COR.agulha, 0.9);
          if (comRastro) rastro(x, y, s.vx, s.vy, COR.agulha, 11, 5, 7, 0.7);
          break;
        }
        case 'pedra': {
          // a pedra gira devagar caindo, com poeira azul subindo atrás
          eixo.set(Math.sin(s.x * 0.37), 1, Math.cos(s.x * 0.21)).normalize();
          q.setFromAxisAngle(eixo, t * 1.8 + s.x);
          pedras.por(x, y, ALTURA_TIROS, q, 14);
          brilhos.por(x, y, 34, COR.pedra, 0.24);
          if (comRastro) rastro(x, y, 0, 1, COR.pedra, 18, 4, 10, 0.28);
          break;
        }
        case 'guiado': {
          q.setFromAxisAngle(Y, t * 3);
          guiados.por(x, y, ALTURA_TIROS, q, 5.2);
          q.setFromAxisAngle(X, PI / 2 - 0.6).multiply(q2.setFromAxisAngle(FRENTE, t * 4));
          aneisGuiados.por(x, y, ALTURA_TIROS, q, 10);
          brilhos.por(x, y, 34, COR.guiado, 0.75);
          if (comRastro) rastro(x, y, s.vx || 0, s.vy || 1, COR.guiado, 14, 4, 6, 0.5);
          break;
        }
        default: {
          // plasma (reto, duplo, leque): bola acesa com rastro verde
          const pulsa = 1 + 0.15 * Math.sin(t * 30 + s.x);
          q.setFromAxisAngle(Y, giro);
          orbes.por(x, y, ALTURA_TIROS, q, 4.4 * pulsa);
          brilhos.por(x, y, 38 * pulsa, COR.plasma, 0.95);
          if (comRastro) rastro(x, y, s.vx || 0, s.vy || 1, COR.plasma, 16, 3, 7, 0.65);
        }
      }
    }
    for (const x of todos) x.terminar();
  }
  return { desenhar };
}

/* ---------- cápsulas ---------- */

function texturaDoIcone(tipo, corHex) {
  return textura(`icone-${tipo}`, (g, w) => {
    g.translate(w / 2, w / 2);
    g.scale(3.4, 3.4);
    g.shadowColor = corHex;
    g.shadowBlur = 10;
    iconeCapsula(g, tipo, '#ffffff');
    g.shadowBlur = 0;
    iconeCapsula(g, tipo, '#ffffff');
  }, 64, 64);
}

export function criarCapsulas3d(cena, brilhos, atras) {
  const vidroGeo = new THREE.CapsuleGeometry(8.5, 13, 6, 18);
  vidroGeo.rotateZ(PI / 2); // deitada, de lado a lado
  const aneisGeo = juntar([-1, 1].map((s) => ({ geo: new THREE.TorusGeometry(8.7, 1.3, 8, 24), cor: '#ffffff', mat: mat(s * 6.8, 0, 0, 0, PI / 2, 0) })));
  const iconeGeo = new THREE.PlaneGeometry(17, 17);
  const materiais = new Map();
  function materiaisDe(tipo) {
    if (!materiais.has(tipo)) {
      const corHex = CORES_CAPSULA[tipo] || '#ffffff';
      materiais.set(tipo, {
        cor: new THREE.Color(corHex),
        vidro: new THREE.MeshStandardMaterial({
          color: corHex, transparent: true, opacity: 0.34, emissive: corHex, emissiveIntensity: 0.45, metalness: 0.1, roughness: 0.05,
          envMapIntensity: 1.8, depthWrite: false,
        }),
        aneis: new THREE.MeshStandardMaterial({ color: corHex, metalness: 0.85, roughness: 0.22, emissive: corHex, emissiveIntensity: 0.35, vertexColors: true }),
        icone: new THREE.MeshBasicMaterial({ map: texturaDoIcone(tipo, corHex), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
      });
    }
    return materiais.get(tipo);
  }
  const lista = [];
  function nova() {
    const raiz = new THREE.Group();
    const gira = new THREE.Group();
    const vidro = new THREE.Mesh(vidroGeo, null);
    vidro.renderOrder = 4;
    const aneis = new THREE.Mesh(aneisGeo, null);
    gira.add(vidro, aneis);
    const icone = new THREE.Mesh(iconeGeo, null);
    icone.rotation.x = -INCLINACAO; // de frente para a câmera
    icone.renderOrder = 12;
    raiz.add(gira, icone);
    cena.add(raiz);
    const c = { raiz, gira, vidro, aneis, icone, tipo: '' };
    lista.push(c);
    return c;
  }
  const w = [0, 0, 0];
  function desenhar(p, t, alfa) {
    let i = 0;
    for (const cap of p.capsulas) {
      const c = lista[i] || nova();
      i++;
      if (c.tipo !== cap.tipo) {
        const m = materiaisDe(cap.tipo);
        c.vidro.material = m.vidro;
        c.aneis.material = m.aneis;
        c.icone.material = m.icone;
        c.tipo = cap.tipo;
      }
      const x = L.entre(cap.xa, cap.x, alfa);
      const y = L.entre(cap.ya, cap.y, alfa) + Math.sin(t * 5 + cap.x) * 1.5;
      paraMundo(x, y, 16, w);
      c.raiz.position.set(w[0], w[1], w[2]);
      c.gira.rotation.set(t * 2.6 + cap.x, 0, Math.sin(t * 1.7 + cap.x) * 0.25);
      c.raiz.visible = true;
      const cor = materiais.get(cap.tipo).cor;
      brilhos.por(x, y, 44, cor, 0.35 + 0.15 * Math.sin(t * 8));
      atras.por(x, y, 0, 60, 60, 0, cor, 0.35);
    }
    for (; i < lista.length; i++) lista[i].raiz.visible = false;
  }
  return { desenhar };
}

/* ---------- meteoros ---------- */

function formaDaPedra() {
  const g = new THREE.IcosahedronGeometry(1, 2); // já vem com os pontos separados (cada triângulo com os seus)
  const p = g.attributes.position;
  const ruido = (x, y, z) => 0.22 * Math.sin(3.1 * x + 1.3) * Math.sin(2.7 * y + 0.4) * Math.sin(3.3 * z + 2.1)
    + 0.09 * Math.sin(7 * x + 2) * Math.sin(6 * y + 1) * Math.sin(5 * z);
  const cores = [];
  const luz = [];
  const lava = new THREE.Color('#ff5a14');
  const escura = new THREE.Color('#4a3628');
  const clara = new THREE.Color('#8a6a52');
  const k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = ruido(x, y, z);
    const f = 1 + r;
    p.setXYZ(i, x * f, y * f, z * f);
    const fenda = r < -0.12;
    k.copy(fenda ? lava : escura).lerp(fenda ? lava : clara, fenda ? 0 : 0.5 + r * 2);
    cores.push(k.r, k.g, k.b);
    luz.push(fenda ? 2.2 : 0, 0, 0);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  g.setAttribute('aLuz', new THREE.Float32BufferAttribute(luz, 3));
  g.setAttribute('aOnda', new THREE.Float32BufferAttribute(new Float32Array(p.count * 2), 2));
  g.computeVertexNormals();
  return g;
}

export function criarMeteoros3d(cena, brilhos, rastros) {
  const pedras = repetidas(cena, formaDaPedra(), materialDoCorpo({ metalness: 0.05, roughness: 0.9, envMapIntensity: 0.5, flatShading: true }), 16);
  const fogo = criarSprites(cena, texturaDeFeixe(), 40, { profundidade: true, ordem: 8 });
  const q = new THREE.Quaternion();
  const eixo = new THREE.Vector3();
  function desenhar(p, t, alfa) {
    pedras.comecar();
    fogo.comecar();
    for (const m of p.meteoros) {
      if (m.aviso > 0) continue; // o aviso (a setinha piscando) é do 2D
      const x = L.entre(m.xa, m.x, alfa);
      const y = L.entre(m.ya, m.y, alfa);
      eixo.set(0.4, 1, 0.25).normalize();
      q.setFromAxisAngle(eixo, m.giro);
      pedras.por(x, y, 20, q, m.r * 1.05);
      // cauda de fogo para trás do movimento
      const v = Math.hypot(m.vx, m.vy) || 1;
      const ux = m.vx / v;
      const uy = m.vy / v;
      const ang = Math.atan2(ux, -uy) + PI;
      const comp = m.r * 4.2;
      fogo.por(x - ux * comp * 0.45, y - uy * comp * 0.45, 12, m.r * 2.4, comp, -ang, COR.fogo, 0.9);
      fogo.por(x - ux * comp * 0.3, y - uy * comp * 0.3, 14, m.r * 1.3, comp * 0.6, -ang, COR.fogoClaro, 0.8);
      brilhos.por(x, y, m.r * 3.2, COR.fogo, 0.3);
    }
    // duelo: as pedras do meio (para se esconder), girando devagar, sem cauda de fogo
    if (p.pedras) {
      for (const a of p.pedras) {
        eixo.set(0.35, 1, 0.2).normalize();
        q.setFromAxisAngle(eixo, a.giro);
        pedras.por(a.x, a.y, 14, q, a.r * 1.08);
        brilhos.por(a.x, a.y, a.r * 2.4, COR.fogo, 0.1);
      }
    }
    pedras.terminar();
    fogo.terminar();
  }
  return { desenhar };
}

/* ---------- escudo da nave do jogador (bolha de energia) ---------- */

// Também serve para as naves dos colegas do esquadrão e a do rival no duelo (desenharEm, uma bolha para cada).
export function criarBolha(cena) {
  const material = materialDeEscudo('#8fa8ff', { forca: 0.9, repeticao: [14, 6] });
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(33, 32, 20), material);
  bolha.renderOrder = 5;
  bolha.visible = false;
  cena.add(bolha);
  let estouro = 0; // segundos que faltam da bolha estourando (o escudo segurou um tiro)
  const w = [0, 0, 0];
  // `ativo`: a nave está com o escudo; (x, y): onde ela está no campo
  function desenharEm(ativo, x, y, t, dt) {
    estouro = Math.max(0, estouro - dt);
    bolha.visible = ativo || estouro > 0;
    if (!bolha.visible) return;
    paraMundo(x, y, 6, w);
    bolha.position.set(w[0], w[1], w[2]);
    const k = estouro / 0.4;
    bolha.scale.set(1, 0.72, 1.05).multiplyScalar(ativo ? 1 + 0.03 * Math.sin(t * 5) : 1 + (1 - k) * 0.5);
    material.uniforms.uTempo.value = t;
    material.uniforms.uForca.value = ativo ? 0.75 + 0.2 * Math.sin(t * 5) : 1.8 * k;
    material.uniforms.uRacha.value = ativo ? 0 : 1 - k;
  }
  return {
    estourar() { estouro = 0.4; },
    desenharEm,
    desenhar(p, t, alfa, dt) {
      const ativo = p.poderes.escudo && !p.caido && p.estado === 'jogando';
      desenharEm(ativo, L.entre(p.jxAntes, p.jx, alfa), p.yJogador || L.Y_JOGADOR, t, dt);
    },
    esconder() {
      estouro = 0;
      bolha.visible = false;
    },
  };
}

/* ---------- portais (de onde os monstros saem na entrada da onda) ---------- */

export function criarPortais(cena) {
  const espirais = criarSprites(cena, texturaDeEspiral(), 4, { ordem: 1, profundidade: true });
  const aneis = criarSprites(cena, texturaDeAnel(), 4, { ordem: 1, profundidade: true });
  const brilhos = criarSprites(cena, texturaDeBrilho(), 4, { ordem: 1, profundidade: true });
  const cor = new THREE.Color();
  const BRANCO = new THREE.Color('#ffffff');
  const LUGARES = [[24, 40], [336, 40]]; // os cantos de cima (logo abaixo do painel): os monstros entram por ali
  return {
    // `abertura` (0 a 1): quanto o portal está aberto; `corHex`: a cor do monstro da onda
    desenhar(abertura, corHex, t) {
      espirais.comecar();
      aneis.comecar();
      brilhos.comecar();
      if (abertura > 0.01) {
        cor.set(corHex).lerp(BRANCO, 0.1);
        for (let i = 0; i < 2; i++) {
          const [x, y] = LUGARES[i];
          const tam = 110 * abertura;
          const lado = i ? -1 : 1;
          espirais.por(x, y, -30, tam, tam, lado * t * 4, cor, 0.9);
          espirais.por(x, y, -30, tam * 0.7, tam * 0.7, -lado * t * 6, BRANCO, 0.2);
          aneis.por(x, y, -30, tam * 1.05, tam * 1.05, 0, cor, 0.9);
          brilhos.por(x, y, -30, tam * 1.5, tam * 1.5, 0, cor, 0.3);
        }
      }
      espirais.terminar();
      aneis.terminar();
      brilhos.terminar();
    },
  };
}

/* ---------- ondas de choque (deitadas no chão da batalha) ---------- */

export function criarOndas(cena) {
  const sprites = criarSprites(cena, texturaDeAnel(), 24, { deitado: true, ordem: 9 });
  const lista = [];
  return {
    soltar(x, y, raio, corHex, dur = 0.45) {
      if (lista.length >= 24) lista.shift();
      lista.push({ x, y, raio, cor: new THREE.Color(corHex), t: 0, dur });
    },
    atualizar(dt) {
      sprites.comecar();
      for (let i = lista.length - 1; i >= 0; i--) {
        const o = lista[i];
        o.t += dt;
        if (o.t >= o.dur) {
          lista.splice(i, 1);
          continue;
        }
        const k = o.t / o.dur;
        const r = o.raio * (0.25 + 0.75 * Math.sqrt(k)) * 2;
        sprites.por(o.x, o.y, 4, r, r, 0, o.cor, (1 - k) * 1.2);
      }
      sprites.terminar();
    },
    limpar() { lista.length = 0; },
  };
}

/* ---------- destroços: os monstros quebram em pedaços do próprio modelo ---------- */

export function criarDestrocos(cena, brilhos, maximo = 48) {
  const malhas = [];
  const vivos = [];
  const materiais = new Map(); // um por tipo de monstro (metal quente, as partes acesas continuam acesas)
  const pedacosDe = new Map(); // os pedaços de cada modelo, feitos uma vez
  const v = new THREE.Vector3();
  const centro = new THREE.Vector3();
  const eixo = new THREE.Vector3();
  const FOGO = new THREE.Color('#ff7a2a');
  function materialDe(chave) {
    if (!materiais.has(chave)) {
      const m = materialDoCorpo({ metalness: 0.6, roughness: 0.4, envMapIntensity: 1 });
      m.emissive.set('#ff4a10');
      m.emissiveIntensity = 0.35;
      materiais.set(chave, m);
    }
    return materiais.get(chave);
  }
  function pedacosDoModelo(chave, modelo, setores, aneis) {
    if (!pedacosDe.has(chave)) {
      const lista = partirEmPedacos(modelo.formaDosPedacos, setores, 2, aneis);
      for (const extra of modelo.extrasDosPedacos || []) lista.push(...partirEmPedacos(extra, 2, 1));
      pedacosDe.set(chave, lista);
    }
    return pedacosDe.get(chave);
  }
  function malhaLivre() {
    let m = malhas.find((x) => !x.visible);
    if (!m && malhas.length < maximo) {
      m = new THREE.Mesh(undefined, undefined);
      m.visible = false;
      cena.add(m);
      malhas.push(m);
    }
    return m;
  }
  return {
    // `modelo`: o monstro (ou a nave) na hora em que explodiu; `quantos`: no máximo quantos pedaços (pela qualidade);
    // `setores` e `aneis`: em quantas fatias o corpo é cortado (os chefões, que são grandes, em mais)
    soltar(chave, modelo, quantos, forca, rand, setores = 4, aneis = 1) {
      if (!modelo.formaDosPedacos || quantos <= 0) return;
      const raiz = modelo.raiz;
      raiz.updateMatrixWorld(true);
      const pedacos = pedacosDoModelo(chave, modelo, setores, aneis);
      const passo = Math.max(1, pedacos.length / quantos);
      raiz.getWorldPosition(centro);
      for (let i = 0; i < pedacos.length; i += passo) {
        const pd = pedacos[Math.floor(i)];
        const m = malhaLivre();
        if (!m) return;
        m.geometry = pd.geo;
        m.material = materialDe(chave);
        v.copy(pd.centro).applyMatrix4(raiz.matrixWorld);
        m.position.copy(v);
        raiz.getWorldQuaternion(m.quaternion);
        raiz.getWorldScale(m.scale);
        m.visible = true;
        const sai = v.sub(centro);
        sai.y = 0;
        if (sai.lengthSq() < 0.01) sai.set(rand() - 0.5, 0, rand() - 0.5);
        sai.normalize();
        eixo.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
        vivos.push({
          m, vx: sai.x * forca * (0.6 + rand() * 0.7), vy: 70 + rand() * 120, vz: sai.z * forca * (0.6 + rand() * 0.7),
          eixo: eixo.clone(), va: 3 + rand() * 8, vida: 0.95 + rand() * 0.55, tam: m.scale.x,
        });
      }
    },
    atualizar(dt) {
      for (let i = vivos.length - 1; i >= 0; i--) {
        const o = vivos[i];
        o.vida -= dt;
        if (o.vida <= 0) {
          o.m.visible = false;
          vivos.splice(i, 1);
          continue;
        }
        o.vy -= 320 * dt;
        o.m.position.x += o.vx * dt;
        o.m.position.y += o.vy * dt;
        o.m.position.z += o.vz * dt;
        o.vx *= 1 - dt * 0.6;
        o.vz *= 1 - dt * 0.6;
        o.m.rotateOnWorldAxis(o.eixo, o.va * dt);
        o.m.scale.setScalar(o.tam * Math.min(1, o.vida / 0.35));
        // o pedaço queima enquanto cai (o brilho fica na frente dele, na tela)
        const X = o.m.position.x + L.LARGURA / 2;
        const Y = L.ALTURA / 2 - (o.m.position.y * COS - o.m.position.z * SEN);
        brilhos.por(X, Y, 16 * Math.min(1, o.vida), FOGO, 0.5 * Math.min(1, o.vida / 0.6));
      }
    },
    limpar() {
      for (const o of vivos) o.m.visible = false;
      vivos.length = 0;
    },
  };
}
