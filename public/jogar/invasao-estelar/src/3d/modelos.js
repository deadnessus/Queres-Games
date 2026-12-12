// Modelos 3D montados no código (etapa A do plano 3D, issue #31): a nave do jogador (Falcão), a Vespa e a Aranha.
// Sem arquivos de modelo: cada um é feito de esferas, cones e cilindros, como no Caçador de Monstros.
// As partes que não se mexem são juntadas numa forma só, com a cor em cada ponto (uma chamada de desenho só);
// as que se mexem (asas, pernas, ferrão) ficam separadas, cada uma no seu eixo.
// Medidas em px do campo: a Vespa tem uns 60 px de asa a asa, do tamanho do desenho 2D de antes.
import * as THREE from '../../vendor/three-r170/three.module.min.js';

/* ---------- ajudantes ---------- */

const cor = (hex) => new THREE.Color(hex);

// Junta várias formas (cada uma com a sua cor) numa só, com a cor guardada em cada ponto.
// `partes`: [{ geo, cor, mat }] onde `mat` (opcional) é a posição/giro/tamanho da parte.
export function juntar(partes) {
  const pos = [];
  const nor = [];
  const cores = [];
  for (const { geo, cor: c, mat } of partes) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (mat) g.applyMatrix4(mat);
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    if (mat && mat.determinant() < 0) {
      // parte espelhada (o lado esquerdo): desvira os triângulos, senão eles ficam virados para dentro e somem
      for (let t = 0; t < p.length; t += 9) {
        for (let k = 0; k < 3; k++) {
          [p[t + 3 + k], p[t + 6 + k]] = [p[t + 6 + k], p[t + 3 + k]];
          [n[t + 3 + k], n[t + 6 + k]] = [n[t + 6 + k], n[t + 3 + k]];
        }
      }
    }
    const k = c instanceof THREE.Color ? c : cor(c);
    for (let i = 0; i < p.length; i++) {
      pos.push(p[i]);
      nor.push(n[i]);
    }
    for (let i = 0; i < p.length / 3; i++) cores.push(k.r, k.g, k.b);
    g.dispose();
  }
  const saida = new THREE.BufferGeometry();
  saida.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  saida.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  saida.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  saida.computeBoundingSphere();
  return saida;
}

// Matriz de posição, giro (x, y, z) e tamanho (número ou [x, y, z]).
export function mat(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, tam = 1) {
  const m = new THREE.Matrix4();
  const e = Array.isArray(tam) ? tam : [tam, tam, tam];
  m.compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...e));
  return m;
}

// Cilindro de `a` até `b` (pernas, antenas). `raioFim`: mais fino na ponta.
function osso(a, b, raio, raioFim = raio, lados = 7) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const g = new THREE.CylinderGeometry(raioFim, raio, d.length(), lados, 1);
  const m = new THREE.Matrix4().compose(
    va.clone().add(vb).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
    new THREE.Vector3(1, 1, 1),
  );
  g.applyMatrix4(m);
  return g;
}

function bola(raio, lados = 14, aneis = 10) {
  return new THREE.SphereGeometry(raio, lados, aneis);
}

function texturaDeCanvas(larg, alt, pintar, { srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = larg;
  c.height = alt;
  pintar(c.getContext('2d'), larg, alt);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

// Brilho redondo (branco no meio, some nas bordas): usado em todos os brilhos, pintado na cor de cada um.
let brilho = null;
export function texturaDeBrilho() {
  if (!brilho) {
    brilho = texturaDeCanvas(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, 'rgba(255,255,255,.75)');
      gr.addColorStop(0.45, 'rgba(255,255,255,.22)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });
  }
  return brilho;
}

/* ---------- Vespa ---------- */
// Olha para a nave do jogador (+Z, para baixo na tela). Partes que se mexem: as asas (batem rápido), o abdômen com o
// ferrão (se curva para a frente antes de atacar) e os olhos (acendem antes do ataque).

let vespaPronta = null;
function formasDaVespa() {
  if (vespaPronta) return vespaPronta;
  const CASCO = '#1c1910'; // quase preto, com brilho de metal
  const AMARELO = '#f2a20c';
  const PERNA = '#c98a10';
  const OSSO = '#eadbb0';
  const partes = [
    { geo: bola(8.5, 18, 12), cor: CASCO, mat: mat(0, 0, 0, 0, 0, 0, [1, 0.82, 1.12]) }, // tórax
    { geo: bola(6.6, 16, 11), cor: CASCO, mat: mat(0, 1.6, 12, 0, 0, 0, [1.05, 0.85, 0.92]) }, // cabeça
    { geo: bola(3.2, 10, 7), cor: CASCO, mat: mat(0, 0.5, -8.5, 0, 0, 0, [1, 0.8, 1]) }, // cintura
  ];
  for (const s of [-1, 1]) {
    // listras amarelas no tórax, espinho no ombro e a testa brava em cima de cada olho
    partes.push({ geo: bola(3, 10, 7), cor: AMARELO, mat: mat(s * 4.8, 4.6, 1, 0, s * 0.3, 0, [1, 0.35, 1.7]) });
    partes.push({ geo: new THREE.ConeGeometry(1.3, 7, 6), cor: CASCO, mat: mat(s * 6.2, 5.6, -3, -0.7, 0, -s * 0.55) });
    partes.push({ geo: new THREE.BoxGeometry(5.4, 1.3, 2.6), cor: CASCO, mat: mat(s * 3.3, 6.6, 14.2, 0.2, 0, s * 0.42) });
    // pinças grandes, curvadas para dentro
    partes.push({ geo: osso([s * 2.8, -1.4, 16], [s * 5.6, -1.8, 21.5], 1.3, 0.95, 6), cor: OSSO });
    partes.push({ geo: osso([s * 5.6, -1.8, 21.5], [s * 1.6, -2.2, 25.5], 0.95, 0.2, 6), cor: OSSO });
    // antenas
    partes.push({ geo: osso([s * 2.2, 6.5, 15], [s * 7, 13, 23], 0.7, 0.4, 5), cor: CASCO });
    partes.push({ geo: osso([s * 7, 13, 23], [s * 11.5, 11.5, 27.5], 0.45, 0.2, 5), cor: CASCO });
    // três pares de pernas dobradas (amarelas da metade para baixo, como as vespas de verdade)
    for (const dz of [5, 0.5, -4]) {
      partes.push({ geo: osso([s * 6, -3, dz], [s * 14, -1.5, dz + 3], 1.15, 0.9), cor: CASCO });
      partes.push({ geo: osso([s * 14, -1.5, dz + 3], [s * 18.5, -9.5, dz + 7], 0.9, 0.3), cor: PERNA });
    }
  }
  const corpo = juntar(partes);
  const olhos = juntar([-1, 1].map((s) => ({ geo: bola(4.3, 12, 9), cor: '#ffffff', mat: mat(s * 4.5, 3.3, 14.5, 0, s * 0.25, 0, [0.82, 1, 1.18]) })));
  // abdômen listrado: a textura dá as listras (mais nítidas que cor por ponto)
  const abdomen = new THREE.SphereGeometry(10, 22, 16);
  abdomen.applyMatrix4(mat(0, 0, -16.5, Math.PI / 2, 0, 0, [0.88, 1.75, 0.8]));
  const ferrao = new THREE.ConeGeometry(2, 15, 8);
  ferrao.applyMatrix4(mat(0, -0.5, -40.5, -Math.PI / 2, 0, 0));
  // asas: dois pares de cada lado, batendo juntas
  const asa = (k, dz) => {
    const f = new THREE.Shape();
    f.moveTo(0, 0);
    f.bezierCurveTo(10 * k, 10 * k, 30 * k, 6 * k, 36 * k, -4 * k);
    f.bezierCurveTo(26 * k, -10 * k, 8 * k, -7 * k, 0, 0);
    const g = new THREE.ShapeGeometry(f, 10);
    g.applyMatrix4(mat(0, 0, dz, -Math.PI / 2, 0, -0.28));
    return g;
  };
  const asas = juntar([{ geo: asa(1, 2), cor: '#ffffff' }, { geo: asa(0.74, -5), cor: '#ffffff' }]);
  vespaPronta = { corpo, olhos, abdomen, ferrao, asas };
  return vespaPronta;
}

let materiaisVespa = null;
function materiaisDaVespa() {
  if (materiaisVespa) return materiaisVespa;
  const listras = texturaDeCanvas(64, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#120d06' : '#e8920a';
      g.fillRect(0, i * 32, 64, 32);
    }
    // um brilho de lado, como casco envernizado
    const gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.35)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0)');
    gr.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
  });
  materiaisVespa = {
    abdomen: new THREE.MeshStandardMaterial({ map: listras, metalness: 0.25, roughness: 0.32, envMapIntensity: 0.8 }),
    asas: new THREE.MeshStandardMaterial({
      color: '#e8dcb0', emissive: '#4a3a10', emissiveIntensity: 0.5, transparent: true, opacity: 0.36,
      side: THREE.DoubleSide, depthWrite: false, metalness: 0.1, roughness: 0.08,
    }),
  };
  return materiaisVespa;
}

// Cada Vespa tem o próprio material do corpo, dos olhos e do ferrão (para piscar branco e acender sem mexer nas outras).
export function criarVespa() {
  const f = formasDaVespa();
  const m = materiaisDaVespa();
  const raiz = new THREE.Group();
  const corpoMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.26, envMapIntensity: 1.2 });
  const olhosMat = new THREE.MeshStandardMaterial({ color: '#ff2a10', emissive: '#ff1000', emissiveIntensity: 2.4, roughness: 0.15 });
  const ferraoMat = new THREE.MeshStandardMaterial({ color: '#e8e0c8', emissive: '#d4ff3c', emissiveIntensity: 0, metalness: 0.45, roughness: 0.3 });
  const corpo = new THREE.Mesh(f.corpo, corpoMat);
  const olhos = new THREE.Mesh(f.olhos, olhosMat);
  // o abdômen gira na cintura
  const cintura = new THREE.Group();
  cintura.position.set(0, 0.5, -8.5);
  const abdomen = new THREE.Mesh(f.abdomen, m.abdomen);
  const ferrao = new THREE.Mesh(f.ferrao, ferraoMat);
  abdomen.position.z = 8.5; // as formas foram feitas a partir do centro do tórax
  ferrao.position.set(0, -0.5, 8.5);
  cintura.add(abdomen, ferrao);
  const asas = [-1, 1].map((s) => {
    const eixo = new THREE.Group();
    eixo.position.set(s * 4, 8.5, 0);
    const a = new THREE.Mesh(f.asas, m.asas);
    if (s < 0) a.scale.x = -1;
    a.renderOrder = 2;
    eixo.add(a);
    return eixo;
  });
  raiz.add(corpo, olhos, cintura, ...asas);
  return { raiz, cintura, asas, materiais: { corpo: corpoMat, olhos: olhosMat, ferrao: ferraoMat }, olhoBase: 2.4 };
}

/* ---------- Aranha ---------- */
// Oito pernas em arco (sobem até o joelho e descem até a ponta), seis olhos vermelhos e a marca de ampulheta acesa
// nas costas. Antes de atacar, levanta as duas pernas da frente.

const ANGULOS_PERNAS = [0.95, 0.35, -0.25, -0.85]; // da frente para trás

function pontosDaPerna(s, a) {
  const dx = Math.cos(a);
  const dz = Math.sin(a);
  return {
    quadril: [s * (7 * dx + 2), 0, 4 + 7 * dz],
    joelho: [s * (22 * dx + 3), 14, 4 + 22 * dz],
    tornozelo: [s * (35 * dx + 4), 5, 4 + 35 * dz],
    ponta: [s * (41 * dx + 4), -9, 4 + 41 * dz],
  };
}

function formasDaPerna(s, a, menos = [0, 0, 0]) {
  const p = pontosDaPerna(s, a);
  const d = (q) => [q[0] - menos[0], q[1] - menos[1], q[2] - menos[2]];
  const ESCURA = '#1e1330';
  const CLARA = '#6a4aa8';
  const j = d(p.joelho);
  return [
    { geo: osso(d(p.quadril), j, 1.9, 1.5), cor: ESCURA },
    { geo: bola(2.1, 8, 6), cor: CLARA, mat: mat(...j) },
    { geo: new THREE.ConeGeometry(0.8, 4.5, 5), cor: CLARA, mat: mat(j[0], j[1] + 2.6, j[2], 0, 0, -s * 0.35) }, // espinho no joelho
    { geo: osso(j, d(p.tornozelo), 1.5, 1.15), cor: ESCURA },
    { geo: bola(1.4, 8, 6), cor: CLARA, mat: mat(...d(p.tornozelo)) },
    { geo: osso(d(p.tornozelo), d(p.ponta), 1.15, 0.3), cor: ESCURA },
  ];
}

let aranhaPronta = null;
function formasDaAranha() {
  if (aranhaPronta) return aranhaPronta;
  const CASCO = '#2c1a46';
  const ESPINHO = '#4e3480';
  const partes = [
    { geo: bola(9, 20, 13), cor: CASCO, mat: mat(0, 0, 4, 0, 0, 0, [1.05, 0.6, 1.1]) }, // cefalotórax
    { geo: bola(4.5, 12, 8), cor: '#1a0f2a', mat: mat(0, 1.5, 11, 0, 0, 0, [1, 0.7, 0.8]) }, // cabeça
  ];
  // espinhos nas costas (no cefalotórax e no abdômen)
  for (const [x, y, z, rx, rz, alto] of [[0, 5, 1, -0.5, 0, 5], [0, 4.4, 7, -0.4, 0, 4], [-5, 13, -12, -0.6, 0.4, 6], [5, 13, -12, -0.6, -0.4, 6],
    [-8, 10, -20, -0.9, 0.6, 5], [8, 10, -20, -0.9, -0.6, 5], [0, 14, -18, -0.7, 0, 6]]) {
    partes.push({ geo: new THREE.ConeGeometry(1.2, alto, 5), cor: ESPINHO, mat: mat(x, y, z, rx, 0, rz) });
  }
  for (const s of [-1, 1]) {
    // quelíceras grossas com as presas brancas apontando para baixo
    partes.push({ geo: osso([s * 2.4, -0.5, 13.5], [s * 2.9, -2.8, 18.5], 1.7, 1.2, 7), cor: '#1a0f2a' });
    partes.push({ geo: new THREE.ConeGeometry(1.1, 6.5, 6), cor: '#f4ead6', mat: mat(s * 2.7, -5.2, 20, Math.PI - 0.5, 0, s * 0.15) });
    partes.push({ geo: osso([s * 3.5, -1, 13], [s * 8, 2.5, 20], 1.1, 0.6, 6), cor: '#1a0f2a' }); // palpos
  }
  // pernas que balançam juntas (um grupo de cada lado, alternado) e as duas da frente, que levantam
  const grupo = (lado) => {
    const p = [];
    for (let k = 1; k < 4; k++) {
      const s = (k % 2 === 0) === (lado === 0) ? -1 : 1;
      p.push(...formasDaPerna(s, ANGULOS_PERNAS[k]));
    }
    return juntar(p);
  };
  const frente = [-1, 1].map((s) => {
    const q = pontosDaPerna(s, ANGULOS_PERNAS[0]).quadril;
    return { geo: juntar(formasDaPerna(s, ANGULOS_PERNAS[0], q)), quadril: q };
  });
  // oito olhos vermelhos: dois grandes na frente, dois médios e quatro pequenos dos lados
  const olhos = juntar([[-2.2, 4.8, 13, 1.9], [2.2, 4.8, 13, 1.9], [-1, 5.8, 11.4, 1.2], [1, 5.8, 11.4, 1.2],
    [-4.4, 4.4, 11.6, 1.1], [4.4, 4.4, 11.6, 1.1], [-5.2, 3.6, 9.6, 0.9], [5.2, 3.6, 9.6, 0.9]]
    .map(([x, y, z, r]) => ({ geo: bola(r, 10, 7), cor: '#ffffff', mat: mat(x, y, z) })));
  // abdômen: a marca de ampulheta (o meio da textura) fica em cima, comprida no sentido do corpo
  const abdomen = new THREE.SphereGeometry(13.5, 26, 18);
  abdomen.applyMatrix4(mat(0, 3, -17, 0, Math.PI / 2, Math.PI / 2, [0.8, 1.25, 1.05]));
  aranhaPronta = { corpo: juntar(partes), grupos: [grupo(0), grupo(1)], frente, olhos, abdomen };
  return aranhaPronta;
}

let materiaisAranha = null;
function materiaisDaAranha() {
  if (materiaisAranha) return materiaisAranha;
  // marca de ampulheta e manchas: acesas (o resto do abdômen fica escuro)
  const marca = texturaDeCanvas(256, 128, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#ff2240';
    g.beginPath();
    g.moveTo(110, 28); g.lineTo(146, 28); g.lineTo(132, 64); g.lineTo(146, 100); g.lineTo(110, 100); g.lineTo(124, 64);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,60,90,.55)';
    for (const [x, y, r] of [[80, 46, 6], [176, 46, 6], [86, 84, 5], [170, 84, 5]]) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
  materiaisAranha = { marca };
  return materiaisAranha;
}

export function criarAranha() {
  const f = formasDaAranha();
  const m = materiaisDaAranha();
  const raiz = new THREE.Group();
  const corpoMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.26, envMapIntensity: 1.3 });
  const olhosMat = new THREE.MeshStandardMaterial({ color: '#ff2a3a', emissive: '#ff1030', emissiveIntensity: 3, roughness: 0.15 });
  const abdomenMat = new THREE.MeshStandardMaterial({
    color: '#3a2260', metalness: 0.5, roughness: 0.24, emissive: '#ff2240', emissiveMap: m.marca, emissiveIntensity: 2.2, envMapIntensity: 1.3,
  });
  const corpo = new THREE.Mesh(f.corpo, corpoMat);
  const olhos = new THREE.Mesh(f.olhos, olhosMat);
  const abdomen = new THREE.Mesh(f.abdomen, abdomenMat);
  const grupos = f.grupos.map((geo) => new THREE.Mesh(geo, corpoMat));
  const frente = f.frente.map(({ geo, quadril }) => {
    const eixo = new THREE.Group();
    eixo.position.set(...quadril);
    eixo.add(new THREE.Mesh(geo, corpoMat));
    return eixo;
  });
  raiz.add(corpo, olhos, abdomen, ...grupos, ...frente);
  return { raiz, grupos, frente, materiais: { corpo: corpoMat, olhos: olhosMat, abdomen: abdomenMat }, olhoBase: 3 };
}

// Eixo para levantar a perna da frente (perpendicular a ela, na horizontal): girar nele sobe a ponta.
export function eixoDaPernaDaFrente(s) {
  const a = ANGULOS_PERNAS[0];
  const v = new THREE.Vector3(s * Math.cos(a), 0, Math.sin(a));
  return new THREE.Vector3(-v.z, 0, v.x).normalize();
}

/* ---------- monstro de reserva ---------- */
// Os outros 8 monstros ainda são 2D (etapa B): no teste 3D eles não aparecem, mas se aparecerem, viram um disco
// na cor deles, em vez de sumir.
export function criarReserva(corHex) {
  const raiz = new THREE.Group();
  const corpoMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.3 });
  const geo = juntar([
    { geo: bola(16, 18, 8), cor: '#2a2d40', mat: mat(0, 0, 0, 0, 0, 0, [1, 0.35, 1]) },
    { geo: bola(8, 14, 8), cor: corHex, mat: mat(0, 4, 0, 0, 0, 0, [1, 0.6, 1]) },
  ]);
  const olhosMat = new THREE.MeshStandardMaterial({ color: corHex, emissive: corHex, emissiveIntensity: 1.5 });
  raiz.add(new THREE.Mesh(geo, corpoMat));
  const olho = new THREE.Mesh(bola(3, 8, 6), olhosMat);
  olho.position.set(0, 4, 8);
  raiz.add(olho);
  return { raiz, materiais: { corpo: corpoMat, olhos: olhosMat }, olhoBase: 1.5 };
}

/* ---------- nave do jogador (Falcão) ---------- */
// Bico para cima da tela (-Z). Cores da nave escolhida no hangar (CORES_NAVE, em naves.js).

const clarear = (hex, k) => cor(hex).lerp(new THREE.Color('#ffffff'), k);

export function criarFalcao(cores) {
  const casco = clarear(cores.casco, 0.35);
  const asa = cor(cores.asa[1]);
  const asaEscura = cor(cores.asa[2]);
  const faixa = cor(cores.faixa);
  const perfil = [[0, -30], [2.6, -27], [5.8, -16], [7.6, -2], [7.4, 10], [6, 19], [0.5, 22]].map(([r, z]) => new THREE.Vector2(r, z));
  const partes = [
    { geo: new THREE.LatheGeometry(perfil, 18), cor: casco, mat: mat(0, 0, 0, Math.PI / 2, 0, 0, [1, 1, 0.72]) },
    { geo: new THREE.BoxGeometry(2.6, 1, 28), cor: faixa, mat: mat(0, 5.1, 3) },
  ];
  for (const s of [-1, 1]) {
    const f = new THREE.Shape();
    f.moveTo(0, -6); f.lineTo(26, 12); f.lineTo(28.5, 20); f.lineTo(17, 20); f.lineTo(0, 14);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, { depth: 2, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 1, curveSegments: 1 });
    partes.push({ geo: g, cor: asa, mat: mat(s * 5, 1.6, 0, Math.PI / 2, 0, 0, [s, 1, 1]) });
    // detalhe escuro na asa e a ponta com a cor da faixa
    partes.push({ geo: new THREE.BoxGeometry(14, 0.6, 3), cor: asaEscura, mat: mat(s * 16, 2.2, 11, 0, s * -0.6, 0) });
    partes.push({ geo: new THREE.BoxGeometry(2.4, 2.4, 11), cor: faixa, mat: mat(s * 31.5, 1, 15.5) });
    partes.push({ geo: new THREE.CylinderGeometry(3, 3.6, 10, 12), cor: asaEscura, mat: mat(s * 6.5, 0, 21, Math.PI / 2, 0, 0) });
    partes.push({ geo: new THREE.CylinderGeometry(2.2, 2.2, 1, 12), cor: '#ffcf8a', mat: mat(s * 6.5, 0, 26.2, Math.PI / 2, 0, 0) });
    // canhão na asa
    partes.push({ geo: new THREE.CylinderGeometry(0.8, 0.8, 9, 6), cor: '#d8deea', mat: mat(s * 12, 2.6, -4, Math.PI / 2, 0, 0) });
  }
  const raiz = new THREE.Group();
  const corpoMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.28, envMapIntensity: 1.1 });
  const corpo = new THREE.Mesh(juntar(partes), corpoMat);
  const cabine = new THREE.Mesh(
    bola(5, 18, 12),
    new THREE.MeshStandardMaterial({ color: '#59d8ff', emissive: '#0a5a7a', emissiveIntensity: 1.1, metalness: 0.2, roughness: 0.06, envMapIntensity: 1.5 }),
  );
  cabine.scale.set(0.85, 0.68, 1.7);
  cabine.position.set(0, 4.3, -10);
  // chamas dos motores (aditivas: clareiam o que está atrás)
  const chamaGeo = juntar([-1, 1].map((s) => ({ geo: new THREE.ConeGeometry(2.8, 16, 10, 1, true), cor: '#ffffff', mat: mat(s * 6.5, 0, 34, Math.PI / 2, 0, 0) })));
  chamaGeo.translate(0, 0, -26);
  const chamas = new THREE.Mesh(chamaGeo, new THREE.MeshBasicMaterial({
    color: '#ffb347', vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    side: THREE.DoubleSide,
  }));
  chamas.position.z = 26;
  raiz.add(corpo, cabine, chamas);
  return { raiz, chamas, materiais: { corpo: corpoMat }, luzes: cores.luzes };
}

/* ---------- pedaços das explosões ---------- */
export function formaDoPedaco() {
  const g = new THREE.TetrahedronGeometry(1, 0);
  g.scale(1, 0.55, 1.4);
  return g;
}

// Cores dos pedaços de cada monstro (pela posição em INIMIGOS).
export const CORES_PEDACOS = {
  1: ['#1c1910', '#f2a20c', '#1c1910', '#f2a20c', '#eadbb0'],
  5: ['#2c1a46', '#6a4aa8', '#1e1330', '#ff2240', '#4e3480'],
};
