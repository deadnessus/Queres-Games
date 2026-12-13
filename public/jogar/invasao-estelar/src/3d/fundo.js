// Peças dos cenários 3D do fundo (etapa C do plano 3D, issue #33), usadas por orbita.js e cenarios3d.js: o sorteio
// do cenário, texturas, brilhos, onde fica cada ponto da tela na câmera do fundo, os cruzadores (aliados e
// alienígenas), os destroços, as pedras e os raios trocados entre as naves.
// Só desenho: nada daqui muda a partida.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import { texturaDeBrilho, juntar, mat, osso, bola, caixa, tubo, placa, materialDoCorpo } from './modelos.js?v=18';
import { conePara } from './monstros.js?v=18';

const PI = Math.PI;

// Sorteio só do cenário (não é o da partida: o cenário não muda nada no jogo).
export function sorteio(semente) {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function textura(larg, alt, pintar, srgb = true) {
  const c = document.createElement('canvas');
  c.width = larg;
  c.height = alt;
  pintar(c.getContext('2d'), larg, alt);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Brilho redondo que soma luz (fogo, clarões, motores ao longe).
export function brilho(cor, tam, forca = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaDeBrilho(), color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: forca, toneMapped: false,
  }));
  s.scale.set(tam, tam, 1);
  return s;
}

// Nebulosa: várias nuvens macias sobrepostas, numa textura só.
export function texturaDeNebulosa(semente, cores) {
  const r = sorteio(semente);
  return textura(256, 256, (g, w, h) => {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 34; i++) {
      const x = w * (0.2 + r() * 0.6);
      const y = h * (0.2 + r() * 0.6);
      const raio = 20 + r() * 70;
      const c = cores[Math.floor(r() * cores.length)];
      const gr = g.createRadialGradient(x, y, 0, x, y, raio);
      gr.addColorStop(0, `rgba(${c},${0.05 + r() * 0.08})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
  });
}

// Fica sempre atrás de tudo: é desenhada logo depois do céu, antes das naves, da lua e do planeta (que a cobrem).
// Se fosse comparada com a distância de cada coisa, acendia só a borda da lua que fica atrás dela (um anel).
export function nebulosa(semente, cores, pos, tam, giro, forca) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaDeNebulosa(semente, cores), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false,
    transparent: false, opacity: forca, toneMapped: false,
  }));
  s.material.rotation = giro;
  s.renderOrder = -90;
  s.scale.set(tam, tam, 1);
  s.position.set(...pos);
  return s;
}

/* ---------- a câmera do fundo ---------- */
// A câmera do cenário fica em CAMERA e olha para ALVO (orbita.js). `pontoDaTela(sx, sy, dist)`: o ponto que aparece
// em (sx, sy) da tela (-1 a 1, de um celular 360x640) a `dist` de distância da câmera, na direção em que ela olha.
export const CAMERA = new THREE.Vector3(0, 560, 590);
export const ALVO = new THREE.Vector3(0, 0, -60);
export const FOV = 44;
const FRENTE = ALVO.clone().sub(CAMERA).normalize();
const DIREITA = new THREE.Vector3(1, 0, 0);
export const CIMA = new THREE.Vector3().crossVectors(DIREITA, FRENTE); // (0; 0,76; -0,65): "para cima" na tela
const TAN_Y = Math.tan((FOV * PI) / 360);
const TAN_X = TAN_Y * (360 / 640);
export function pontoDaTela(sx, sy, dist, saida = new THREE.Vector3()) {
  return saida.copy(CAMERA)
    .addScaledVector(FRENTE, dist)
    .addScaledVector(DIREITA, sx * TAN_X * dist)
    .addScaledVector(CIMA, sy * TAN_Y * dist);
}
// quantas unidades do mundo cabem em 1 px da tela (de 360 px de largura) a `dist` da câmera
export const unidadesPorPx = (dist) => (2 * TAN_X * dist) / 360;

/* ---------- cruzadores ---------- */
// Feitos de peças simples, com as janelas e os motores acesos (o atributo `luz` de materialDoCorpo). Medidas em
// unidades do mundo, com a frente para +X. Aliado: casco azul-acinzentado, ponte em cima, torres e motores azuis.
// Alienígena: casco verde-escuro comprido e curvo, a proa em forquilha, espinhos acesos de verde e um olho no meio.

// meia largura do casco do cruzador aliado em cada ponto do comprimento (o contorno de baixo)
function meiaLarguraDoAliado(x) {
  if (x < 60) return 30 + (4 * (x + 150)) / 210;
  if (x < 150) return 34 - (22 * (x - 60)) / 90;
  return 12 - (12 * (x - 150)) / 20;
}

let formasDosCruzadores = null;
function formas() {
  if (formasDosCruzadores) return formasDosCruzadores;
  // aliado
  const A = '#6a7cc0';
  const A2 = '#4a5a9c';
  const A3 = '#8c9ce0';
  const ESC = '#1c2244';
  const contorno = [[-150, -30], [60, -34], [150, -12], [170, 0], [150, 12], [60, 34], [-150, 30], [-162, 0]];
  const aliado = [
    { geo: placa(contorno, 30, 4), cor: A2 },
    { geo: placa(contorno.map(([x, z]) => [x * 0.86 - 8, z * 0.7]), 16, 3), cor: A, mat: mat(0, 20, 0) },
    { geo: caixa(70, 22, 30), cor: A3, mat: mat(-30, 36, 0) }, // ponte
    { geo: caixa(34, 12, 22), cor: A, mat: mat(-34, 52, 0) },
    { geo: osso([-40, 58, 0], [-40, 84, 0], 1.6, 0.8, 5), cor: A3 },
    { geo: bola(2.6, 8, 6), cor: '#ff5050', mat: mat(-40, 86, 0), luz: [2.5] },
  ];
  for (const s of [-1, 1]) {
    // torres de canhão
    for (const x of [40, 95]) {
      aliado.push({ geo: new THREE.CylinderGeometry(9, 11, 8, 10), cor: A3, mat: mat(x, 27, s * 14) });
      aliado.push({ geo: osso([x, 30, s * 14], [x + 34, 31, s * 14], 2.2, 2, 6), cor: ESC });
    }
    // fileiras de janelas acesas, no costado
    for (let x = -130; x < 140; x += 9) aliado.push({ geo: caixa(4, 3, 1), cor: '#cfe6ff', mat: mat(x, 4, s * (meiaLarguraDoAliado(x) + 0.2)), luz: [1.8] });
    // motores (atrás, à esquerda)
    aliado.push({ geo: new THREE.CylinderGeometry(13, 15, 28, 12), cor: ESC, mat: mat(-166, 0, s * 15, 0, 0, PI / 2) });
    aliado.push({ geo: new THREE.CylinderGeometry(10, 10, 2, 12), cor: '#8fd8ff', mat: mat(-181, 0, s * 15, 0, 0, PI / 2), luz: [2.4] });
  }
  // alienígena: corpo em gota, com a proa em forquilha (para a frente, +X) e espinhos acesos
  const V = '#4c7a68';
  const V2 = '#284438';
  const VERDE = '#7dff9a';
  const alien = [
    { geo: bola(1, 28, 16), cor: V, mat: mat(-20, 0, 0, 0, 0, 0, [150, 26, 44]) },
    { geo: bola(1, 22, 12), cor: V2, mat: mat(-40, 14, 0, 0, 0, 0, [110, 16, 26]) },
    { geo: bola(10, 16, 12), cor: VERDE, mat: mat(40, 18, 0), luz: [2.6] }, // o olho
  ];
  for (const s of [-1, 1]) {
    alien.push({ geo: conePara([110, 0, s * 18], [196, 0, s * 34], 13, 8), cor: V2 }); // forquilha
    alien.push({ geo: bola(4, 8, 6), cor: '#ff6a4c', mat: mat(196, 0, s * 34), luz: [2.2] });
    // costelas curvas nos lados
    for (const x of [-110, -70, -30, 10, 50]) {
      const pts = [[x, 20, 0], [x + 6, 10, s * 40], [x + 14, -12, s * 42]];
      alien.push({ geo: tubo(pts, 3.2, 1.6, 6, 8), cor: V2 });
    }
    for (let x = -140; x < 100; x += 12) {
      const meia = 44 * Math.sqrt(Math.max(0, 1 - ((x + 20) / 150) ** 2)); // o costado da gota
      alien.push({ geo: caixa(4, 2.4, 1), cor: '#a8ffb8', mat: mat(x, 2, s * (meia + 0.2)), luz: [1.8] });
    }
  }
  for (const [x, alto] of [[-120, 30], [-90, 40], [-60, 46], [-30, 44], [0, 36]]) {
    alien.push({ geo: conePara([x, 22, 0], [x - 14, 22 + alto, 0], 6, 6), cor: '#3f8a66', luz: [0.5] });
    alien.push({ geo: bola(2.6, 6, 4), cor: VERDE, mat: mat(x - 14, 22 + alto, 0), luz: [2.4] });
  }
  formasDosCruzadores = { aliado: juntar(aliado), alien: juntar(alien) };
  return formasDosCruzadores;
}

let materialDoFundo = null;
export function materialDosCruzadores() {
  if (!materialDoFundo) materialDoFundo = materialDoCorpo({ metalness: 0.35, roughness: 0.55, envMapIntensity: 0 });
  return materialDoFundo;
}

// Um cruzador inteiro (um grupo, para girar e andar).
export function cruzador3d(alien, material = materialDosCruzadores()) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(formas()[alien ? 'alien' : 'aliado'], material));
  return g;
}

// Pedaço de um cruzador que partiu ao meio: só a parte da frente (lado 0) ou a de trás (lado 1), com a borda
// arrancada (os triângulos que passam do corte somem) e cabos soltos.
const formasDosDestrocos = new Map();
export function formaDoDestroco(alien, lado) {
  const chave = `${alien}-${lado}`;
  if (formasDosDestrocos.has(chave)) return formasDosDestrocos.get(chave);
  const base = formas()[alien ? 'alien' : 'aliado'];
  const r = sorteio(alien ? 77 + lado : 31 + lado);
  const pos = base.attributes.position.array;
  const fica = [];
  for (let t = 0; t < pos.length / 9; t++) {
    const x = (pos[t * 9] + pos[t * 9 + 3] + pos[t * 9 + 6]) / 3;
    const z = (pos[t * 9 + 2] + pos[t * 9 + 5] + pos[t * 9 + 8]) / 3;
    const corte = -10 + Math.sin(z * 0.15 + (alien ? 1 : 0)) * 16 + Math.sin(z * 0.41) * 7; // em zigue-zague
    if (lado === 0 ? x > corte : x < corte) fica.push(t);
  }
  const g = new THREE.BufferGeometry();
  for (const nome of Object.keys(base.attributes)) {
    const a = base.attributes[nome];
    const n = a.itemSize;
    const dados = new Float32Array(fica.length * 3 * n);
    fica.forEach((t, i) => dados.set(a.array.subarray(t * 3 * n, (t + 1) * 3 * n), i * 3 * n));
    g.setAttribute(nome, new THREE.BufferAttribute(dados, n));
  }
  // cabos e vigas soltos na quebra
  const cabos = [];
  for (let i = 0; i < 5; i++) {
    const z = (r() - 0.5) * 50;
    const y = (r() - 0.5) * 24;
    const sai = lado === 0 ? -1 : 1;
    cabos.push({ geo: tubo([[-10, y, z], [-10 + sai * (14 + r() * 12), y + (r() - 0.5) * 10, z + (r() - 0.5) * 14], [-10 + sai * (24 + r() * 16), y - 6 - r() * 8, z]], 1.4, 0.8, 5, 8), cor: '#1a1622' });
  }
  const juntos = juntar([{ geo: g, cor: '#ffffff' }, ...cabos]);
  // a cor de cada ponto vem do cruzador (o `juntar` pintou de branco): copia de volta
  const cores = juntos.attributes.color.array;
  const luzes = juntos.attributes.aLuz.array;
  cores.set(g.attributes.color.array, 0);
  luzes.set(g.attributes.aLuz.array.map((v, i) => (i % 3 === 0 ? v * 0.5 : v)), 0); // as luzes ficam mais fracas
  formasDosDestrocos.set(chave, juntos);
  return juntos;
}

/* ---------- pedras (asteroides e pedaços da lua) ---------- */

const formasDasPedras = new Map();
// Pedra de raio 1, irregular (`semente` muda o jeito). Sombreada em facetas (flatShading no material).
export function formaDaPedra(semente) {
  if (formasDasPedras.has(semente)) return formasDasPedras.get(semente);
  const r = sorteio(semente);
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const centros = [0, 1, 2].map(() => new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize());
  const esticar = new THREE.Vector3(0.8 + r() * 0.5, 0.7 + r() * 0.3, 0.8 + r() * 0.4);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let k = 1 + (Math.sin(v.x * 4.1 + semente) * Math.cos(v.y * 3.7) * Math.sin(v.z * 4.3 - semente)) * 0.18;
    for (const c of centros) k -= Math.max(0, v.dot(c) - 0.7) * 0.6; // amassados (crateras)
    p.setXYZ(i, v.x * k * esticar.x, v.y * k * esticar.y, v.z * k * esticar.z);
  }
  g.computeVertexNormals();
  formasDasPedras.set(semente, g);
  return g;
}

/* ---------- brilhos do fundo (todos numa chamada de desenho só) ---------- */
// Quadrados que somam luz, sempre de frente para a câmera do fundo: fogo nos cascos, clarões dos acertos, brasas.
// A cada quadro: comecar(), por(ponto, tam, cor, forca) quantas vezes precisar, terminar().
export function criarBrilhosDoFundo(cena, camera, maximo = 96) {
  const malha = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: texturaDeBrilho(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), maximo);
  malha.frustumCulled = false;
  malha.renderOrder = 5;
  malha.setColorAt(0, new THREE.Color(0, 0, 0));
  malha.count = 0;
  cena.add(malha);
  const m = new THREE.Matrix4();
  const e = new THREE.Vector3();
  const c = new THREE.Color();
  let n = 0;
  return {
    comecar() { n = 0; },
    por(ponto, tam, cor, forca = 1) {
      if (n >= maximo || forca <= 0.01) return;
      e.set(tam, tam, 1);
      m.compose(ponto, camera.quaternion, e);
      malha.setMatrixAt(n, m);
      malha.setColorAt(n, c.set(cor).multiplyScalar(forca));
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

/* ---------- raios trocados entre as naves e os clarões dos acertos ---------- */
// Um raio é um cilindro fino e aceso que vai de um ponto a outro e some em 0,25 s; no fim dele, um clarão (nos
// brilhos do fundo).
export function criarRaios(cena, maximo = 6) {
  const geo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const lista = [];
  for (let i = 0; i < maximo; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    m.visible = false;
    m.renderOrder = 4;
    cena.add(m);
    lista.push({ m, t: 9, ate: new THREE.Vector3(), cor: '#ffffff', clarao: '#ffd0a0', tam: 60 });
  }
  const d = new THREE.Vector3();
  const cima = new THREE.Vector3(0, 1, 0);
  const DUR = 0.25;
  const DUR_CLARAO = 0.5;
  return {
    disparar(de, ate, cor, grossura = 3, tam = 70) {
      const x = lista.reduce((a, b) => (a.t > b.t ? a : b));
      d.subVectors(ate, de);
      x.m.position.copy(de).addScaledVector(d, 0.5);
      x.m.scale.set(grossura, d.length(), grossura);
      x.m.quaternion.setFromUnitVectors(cima, d.normalize());
      x.m.material.color.set(cor);
      x.ate.copy(ate);
      x.clarao = cor === '#7dff9a' ? '#ffb070' : '#ffd0a0';
      x.tam = tam;
      x.t = 0;
    },
    atualizar(dt, B) {
      for (const x of lista) {
        x.t += dt;
        const k = x.t / DUR;
        x.m.visible = k < 1;
        if (k < 1) x.m.material.opacity = 1 - k;
        const kc = x.t / DUR_CLARAO;
        if (kc < 1) B.por(x.ate, x.tam * (0.3 + 0.7 * Math.sqrt(kc)), x.clarao, (1 - kc) * (1 - kc));
      }
    },
    esconder() {
      for (const x of lista) {
        x.t = 9;
        x.m.visible = false;
      }
    },
  };
}
