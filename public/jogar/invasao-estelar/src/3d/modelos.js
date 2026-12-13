// Modelos 3D montados no código: as ajudas de montar (este arquivo), a Vespa e a Aranha (etapa A do plano 3D, issue
// #31). Os outros 8 monstros estão em monstros.js e as 5 naves do hangar em naves3d.js (etapa B, issue #32).
// Sem arquivos de modelo: cada um é feito de esferas, cones e cilindros, como no Caçador de Monstros.
// As partes que não se mexem são juntadas numa forma só, com a cor em cada ponto (uma chamada de desenho só);
// as que se mexem (asas, pernas, ferrão) ficam separadas, cada uma no seu eixo.
// Medidas em px do campo: a Vespa tem uns 60 px de asa a asa, do tamanho do desenho 2D de antes.
//
// Cada monstro é um objeto { raiz, materiais, u, animar(n, t, k, c), brilhar(n, t, k, B) }:
//   - `animar` mexe as partes a cada quadro (n: a nave do motor; k: quanto do aviso de ataque já passou, 0 a 1, ou -1;
//     c: { jx (onde está a nave do jogador), x, y, dt });
//   - `brilhar` acende os brilhos daquele quadro (B.em: num ponto do modelo; B.campo: perto do monstro, em px);
//   - `u`: as luzes da forma (uBrilho: o que fica sempre aceso; uAviso: o que acende no aviso; uDano: o que acende
//     ferido) e o balanço dos tentáculos (uTempo, uOnda).
import * as THREE from '../../vendor/three-r170/three.module.min.js';

/* ---------- ajudantes ---------- */

const cor = (hex) => new THREE.Color(hex);

// Junta várias formas (cada uma com a sua cor) numa só, com a cor guardada em cada ponto.
// `partes`: [{ geo, cor, mat, luz, onda }] onde `mat` (opcional) é a posição/giro/tamanho da parte;
// `luz` (opcional): [sempre, no aviso, ferido], quanto a parte acende (na cor dela) com materialDoCorpo;
// `onda` (opcional): [quanto, fase] — a parte balança (tentáculos); `quanto` pode ser uma função da posição
// (de 0 na raiz até 1 na ponta).
export function juntar(partes) {
  const pos = [];
  const nor = [];
  const cores = [];
  const luzes = [];
  const ondas = [];
  for (const { geo, cor: c, mat, luz = null, onda = null } of partes) {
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
    const [l0, l1, l2] = luz || [0, 0, 0];
    for (let i = 0; i < p.length / 3; i++) {
      cores.push(k.r, k.g, k.b);
      luzes.push(l0, l1 || 0, l2 || 0);
      if (!onda) ondas.push(0, 0);
      else ondas.push(typeof onda[0] === 'function' ? onda[0](p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) : onda[0], onda[1] || 0);
    }
    g.dispose();
  }
  const saida = new THREE.BufferGeometry();
  saida.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  saida.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  saida.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  saida.setAttribute('aLuz', new THREE.Float32BufferAttribute(luzes, 3));
  saida.setAttribute('aOnda', new THREE.Float32BufferAttribute(ondas, 2));
  saida.computeBoundingSphere();
  return saida;
}

// A armadura dourada da elite (etapa D): mistura a cor do monstro com dourado (uOuro 0 = a cor dele, 1 = dourado),
// guardando o claro e o escuro do desenho para os detalhes continuarem aparecendo.
const MISTURA_DE_OURO = `float ouroL = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.74, 0.24) * (0.55 + 1.1 * ouroL), uOuro);`;

// A mesma armadura nos materiais simples (o corpo da Vespa e da Aranha, que não usam materialDoCorpo).
function comArmaduraDeOuro(m) {
  const u = { uOuro: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOuro = u.uOuro;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_pars_fragment>', `#include <color_pars_fragment>
uniform float uOuro;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${MISTURA_DE_OURO}`);
  };
  m.customProgramCacheKey = () => 'ie-ouro-1';
  return m;
}

// Material das formas juntadas: metal ou casca, com a cor de cada ponto, mais as partes que acendem (olhos, bordas,
// canhões: o atributo aLuz) e os tentáculos que balançam (aOnda). Um programa só da placa de vídeo para todos os
// monstros; cada monstro tem o seu material (para piscar branco e acender sem mexer nos outros).
export function materialDoCorpo({ metalness = 0.6, roughness = 0.3, envMapIntensity = 1.2, ...resto } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness, roughness, envMapIntensity, ...resto });
  // uOuro: a armadura dourada da elite (etapa D), de 0 (a cor do monstro) a 1 (dourado, com os detalhes do desenho)
  const u = { uBrilho: { value: 1 }, uAviso: { value: 0 }, uDano: { value: 0 }, uTempo: { value: 0 }, uOnda: { value: 0 }, uOuro: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <color_pars_vertex>', `#include <color_pars_vertex>
attribute vec3 aLuz;
attribute vec2 aOnda;
uniform float uTempo;
uniform float uOnda;
varying vec3 vLuz;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
float ondaK = aOnda.x * uOnda;
transformed.x += sin(uTempo * 3.1 + aOnda.y) * ondaK;
transformed.y += cos(uTempo * 2.3 + aOnda.y * 1.7) * ondaK * 0.7;
vLuz = aLuz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_pars_fragment>', `#include <color_pars_fragment>
uniform float uBrilho;
uniform float uAviso;
uniform float uDano;
uniform float uOuro;
varying vec3 vLuz;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${MISTURA_DE_OURO}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += vColor * (vLuz.x * uBrilho + vLuz.y * uAviso + vLuz.z * uDano);`);
  };
  m.customProgramCacheKey = () => 'ie-corpo-2';
  return m;
}

// Quebra uma forma juntada em pedaços (fatias em volta do meio, em cima e embaixo), para a explosão: cada pedaço
// vem com o próprio meio (`centro`), já no lugar certo para girar em volta dele. `aneis`: as fatias também são
// cortadas do meio para a borda (para os chefões, que são largos).
export function partirEmPedacos(geo, setores = 4, camadas = 2, aneis = 1) {
  const pos = geo.attributes.position.array;
  geo.computeBoundingBox();
  const c = geo.boundingBox.getCenter(new THREE.Vector3());
  const raio = Math.hypot(geo.boundingBox.max.x - c.x, geo.boundingBox.max.z - c.z) || 1;
  const grupos = new Map();
  for (let t = 0; t < pos.length / 9; t++) {
    const x = (pos[t * 9] + pos[t * 9 + 3] + pos[t * 9 + 6]) / 3 - c.x;
    const y = (pos[t * 9 + 1] + pos[t * 9 + 4] + pos[t * 9 + 7]) / 3 - c.y;
    const z = (pos[t * 9 + 2] + pos[t * 9 + 5] + pos[t * 9 + 8]) / 3 - c.z;
    const setor = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * setores) % setores;
    const anel = Math.min(aneis - 1, Math.floor((Math.hypot(x, z) / raio) * aneis));
    const chave = (setor * aneis + anel) * camadas + (camadas > 1 && y > 0 ? 1 : 0);
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(t);
  }
  const nomes = Object.keys(geo.attributes);
  const pedacos = [];
  for (const tris of grupos.values()) {
    if (tris.length < 8) continue;
    const g = new THREE.BufferGeometry();
    for (const nome of nomes) {
      const a = geo.attributes[nome];
      const tam = a.itemSize;
      const dados = new Float32Array(tris.length * 3 * tam);
      tris.forEach((t, i) => dados.set(a.array.subarray(t * 3 * tam, (t + 1) * 3 * tam), i * 3 * tam));
      g.setAttribute(nome, new THREE.BufferAttribute(dados, tam));
    }
    g.computeBoundingBox();
    const centro = g.boundingBox.getCenter(new THREE.Vector3());
    g.translate(-centro.x, -centro.y, -centro.z);
    g.computeBoundingSphere();
    pedacos.push({ geo: g, centro });
  }
  return pedacos;
}

// Divide os triângulos maiores que `maxLado` (pela metade do lado maior, até ficarem pequenos), para uma forma
// grande (o casco da Nave-mãe) quebrar em pedaços de tamanho bom. Só para os pedaços: o desenho usa a forma de sempre.
export function dividirTriangulos(geo, maxLado) {
  const nomes = Object.keys(geo.attributes);
  const saida = Object.fromEntries(nomes.map((n) => [n, []]));
  const pos = geo.attributes.position;
  const lado = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // um vértice = os valores de todos os atributos dele
  const vertice = (i) => Object.fromEntries(nomes.map((n) => {
    const a = geo.attributes[n];
    return [n, Array.from(a.array.subarray(i * a.itemSize, (i + 1) * a.itemSize))];
  }));
  const meio = (a, b) => Object.fromEntries(nomes.map((n) => [n, a[n].map((v, k) => (v + b[n][k]) / 2)]));
  const pilha = [];
  for (let t = 0; t < pos.count / 3; t++) pilha.push([vertice(t * 3), vertice(t * 3 + 1), vertice(t * 3 + 2)]);
  while (pilha.length) {
    const [a, b, c] = pilha.pop();
    const ab = lado(a.position, b.position);
    const bc = lado(b.position, c.position);
    const ca = lado(c.position, a.position);
    const maior = Math.max(ab, bc, ca);
    if (maior <= maxLado) {
      for (const v of [a, b, c]) for (const n of nomes) saida[n].push(...v[n]);
    } else if (maior === ab) {
      const m = meio(a, b);
      pilha.push([a, m, c], [m, b, c]);
    } else if (maior === bc) {
      const m = meio(b, c);
      pilha.push([a, b, m], [a, m, c]);
    } else {
      const m = meio(c, a);
      pilha.push([a, b, m], [m, b, c]);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const n of nomes) g.setAttribute(n, new THREE.Float32BufferAttribute(saida[n], geo.attributes[n].itemSize));
  return g;
}

// Matriz de posição, giro (x, y, z) e tamanho (número ou [x, y, z]).
export function mat(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, tam = 1) {
  const m = new THREE.Matrix4();
  const e = Array.isArray(tam) ? tam : [tam, tam, tam];
  m.compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...e));
  return m;
}

// Cilindro de `a` até `b` (pernas, antenas). `raioFim`: mais fino na ponta.
export function osso(a, b, raio, raioFim = raio, lados = 7) {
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

export function bola(raio, lados = 14, aneis = 10) {
  return new THREE.SphereGeometry(raio, lados, aneis);
}

export const cone = (raio, alto, lados = 8) => new THREE.ConeGeometry(raio, alto, lados);
export const caixa = (l, a, p) => new THREE.BoxGeometry(l, a, p);

// Tubo curvo passando pelos pontos (chifres, tentáculos). `raioFim`: mais fino na ponta.
export function tubo(pontos, raio, raioFim = raio, lados = 7, partes = 12) {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curva, partes, raio, lados, false);
  if (raioFim !== raio) {
    // afina do começo para a ponta: cada anel do tubo fica mais perto da curva
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    const centro = new THREE.Vector3();
    for (let i = 0; i <= partes; i++) {
      const u = i / partes;
      curva.getPointAt(u, centro);
      const k = (raio + (raioFim - raio) * u) / raio;
      for (let j = 0; j <= lados; j++) {
        const idx = i * (lados + 1) + j;
        v.fromBufferAttribute(pos, idx).sub(centro).multiplyScalar(k).add(centro);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
  }
  return g;
}

// Placa com o contorno `pontos` ([x, z], vista de cima), com `espessura` na altura (asas, lâminas, portas).
export function placa(pontos, espessura = 1.6, chanfro = 0.5) {
  const f = new THREE.Shape();
  pontos.forEach(([x, z], i) => (i ? f.lineTo(x, -z) : f.moveTo(x, -z)));
  f.closePath();
  const g = new THREE.ExtrudeGeometry(f, {
    depth: Math.max(0.1, espessura - 2 * chanfro), bevelEnabled: chanfro > 0, bevelSize: chanfro, bevelThickness: chanfro,
    bevelSegments: 1, curveSegments: 4,
  });
  g.translate(0, 0, -Math.max(0.1, espessura - 2 * chanfro) / 2);
  g.rotateX(-Math.PI / 2); // o contorno fica deitado (y do desenho vira -z, e volta a ser z)
  return g;
}

// Quanto cada ponto balança ao longo de um tentáculo de `a` até `b`: nada na raiz, tudo na ponta.
export function ondaAoLongo(a, b, forca = 1, fase = 0) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
  return [(x, y, z) => {
    const u = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2));
    return u * u * forca;
  }, fase];
}

export function texturaDeCanvas(larg, alt, pintar, { srgb = true } = {}) {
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
    abdomenOuro: comArmaduraDeOuro(new THREE.MeshStandardMaterial({ map: listras, metalness: 0.85, roughness: 0.24, envMapIntensity: 1.2 })),
    asas: new THREE.MeshStandardMaterial({
      color: '#e8dcb0', emissive: '#4a3a10', emissiveIntensity: 0.5, transparent: true, opacity: 0.36,
      side: THREE.DoubleSide, depthWrite: false, metalness: 0.1, roughness: 0.08,
    }),
  };
  materiaisVespa.abdomenOuro.userData.u.uOuro.value = 1; // a elite (etapa D): listras douradas
  return materiaisVespa;
}

// Cada Vespa tem o próprio material do corpo, dos olhos e do ferrão (para piscar branco e acender sem mexer nas outras).
export function criarVespa() {
  const f = formasDaVespa();
  const mv = materiaisDaVespa();
  const raiz = new THREE.Group();
  const corpoMat = comArmaduraDeOuro(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.26, envMapIntensity: 1.2 }));
  const olhosMat = new THREE.MeshStandardMaterial({ color: '#ff2a10', emissive: '#ff1000', emissiveIntensity: 2.4, roughness: 0.15 });
  const ferraoMat = new THREE.MeshStandardMaterial({ color: '#e8e0c8', emissive: '#d4ff3c', emissiveIntensity: 0, metalness: 0.45, roughness: 0.3 });
  const corpo = new THREE.Mesh(f.corpo, corpoMat);
  const olhos = new THREE.Mesh(f.olhos, olhosMat);
  // o abdômen gira na cintura
  const cintura = new THREE.Group();
  cintura.position.set(0, 0.5, -8.5);
  const abdomen = new THREE.Mesh(f.abdomen, mv.abdomen);
  const ferrao = new THREE.Mesh(f.ferrao, ferraoMat);
  abdomen.position.z = 8.5; // as formas foram feitas a partir do centro do tórax
  ferrao.position.set(0, -0.5, 8.5);
  cintura.add(abdomen, ferrao);
  const asas = [-1, 1].map((s) => {
    const eixo = new THREE.Group();
    eixo.position.set(s * 4, 8.5, 0);
    const a = new THREE.Mesh(f.asas, mv.asas);
    if (s < 0) a.scale.x = -1;
    a.renderOrder = 2;
    eixo.add(a);
    return eixo;
  });
  raiz.add(corpo, olhos, cintura, ...asas);
  const m = { raiz, cintura, asas, materiais: { corpo: corpoMat, olhos: olhosMat, ferrao: ferraoMat }, olhoBase: 2.4 };
  m.partesDeOuro = [(elite) => { abdomen.material = elite ? mv.abdomenOuro : mv.abdomen; }];
  m.formaDosPedacos = f.corpo;
  m.extrasDosPedacos = [pedacoDoAbdomen(f.abdomen, '#e8920a')];
  // asas batendo rápido; antes de atacar, o ferrão vem para a frente e acende, e os olhos ficam mais fortes
  m.animar = (n, t, k) => {
    const fase = t + n.i * 1.37;
    for (let s = 0; s < 2; s++) asas[s].rotation.z = (s ? 1 : -1) * (0.3 + Math.sin(fase * 46) * 0.55);
    const v = n.investida;
    let curva = 0;
    if (k >= 0) curva = k * 0.95;
    if (v) curva = v.atirou ? 0.95 * (1 - v.u) * 2 : 0.95;
    cintura.rotation.x = -Math.min(0.95, curva) + Math.sin(fase * 3) * 0.06;
    raiz.rotation.x = v ? Math.sin(v.u * Math.PI) * 0.45 : 0;
    ferraoMat.emissiveIntensity = k >= 0 ? k * 3.2 : v && !v.atirou ? 3.2 : 0;
    olhosMat.emissiveIntensity = m.olhoBase + (k >= 0 ? k * 3.4 * (0.7 + 0.3 * Math.sin(t * 40)) : 0);
  };
  m.brilhar = (n, t, k, B) => {
    if (B.nivel <= 1) B.campo(0, 7, 26, COR_OLHO_VESPA, olhosMat.emissiveIntensity / 6);
  };
  return m;
}
const COR_OLHO_VESPA = new THREE.Color('#ff3a14');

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
  const ma = materiaisDaAranha();
  const raiz = new THREE.Group();
  const corpoMat = comArmaduraDeOuro(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.26, envMapIntensity: 1.3 }));
  const olhosMat = new THREE.MeshStandardMaterial({ color: '#ff2a3a', emissive: '#ff1030', emissiveIntensity: 3, roughness: 0.15 });
  const abdomenMat = new THREE.MeshStandardMaterial({
    color: '#3a2260', metalness: 0.5, roughness: 0.24, emissive: '#ff2240', emissiveMap: ma.marca, emissiveIntensity: 2.2, envMapIntensity: 1.3,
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
  const m = { raiz, grupos, frente, materiais: { corpo: corpoMat, olhos: olhosMat, abdomen: abdomenMat }, olhoBase: 3 };
  m.partesDeOuro = [(elite) => { abdomenMat.color.set(elite ? '#b8841e' : '#3a2260'); }];
  m.formaDosPedacos = f.corpo;
  m.extrasDosPedacos = [pedacoDoAbdomen(f.abdomen, '#3a2260'), f.grupos[0]];
  // as pernas andam em dois grupos alternados; antes de cuspir a teia, levanta as duas da frente
  m.animar = (n, t, k) => {
    const fase = t * 10 + n.i * 1.9;
    const passo = Math.sin(fase);
    grupos[0].position.y = passo * 1.3;
    grupos[1].position.y = -passo * 1.3;
    grupos[0].rotation.y = passo * 0.05;
    grupos[1].rotation.y = -passo * 0.05;
    const sobe = k >= 0 ? k * 1.05 : 0;
    for (let s = 0; s < 2; s++) frente[s].quaternion.setFromAxisAngle(EIXOS_FRENTE[s], sobe + Math.sin(fase + 1 + s * 3) * 0.1);
    olhosMat.emissiveIntensity = m.olhoBase + (k >= 0 ? k * 4 : 0);
    abdomenMat.emissiveIntensity = 2 + Math.sin(t * 3 + n.i) * 0.3 + (k >= 0 ? k * 3 : 0);
  };
  m.brilhar = (n, t, k, B) => {
    if (B.nivel <= 1) B.campo(0, 6.5, 24, COR_OLHO_ARANHA, olhosMat.emissiveIntensity / 6);
  };
  return m;
}
const COR_OLHO_ARANHA = new THREE.Color('#ff2a3a');

// Eixo para levantar a perna da frente (perpendicular a ela, na horizontal): girar nele sobe a ponta.
function eixoDaPernaDaFrente(s) {
  const a = ANGULOS_PERNAS[0];
  const v = new THREE.Vector3(s * Math.cos(a), 0, Math.sin(a));
  return new THREE.Vector3(-v.z, 0, v.x).normalize();
}
const EIXOS_FRENTE = [eixoDaPernaDaFrente(-1), eixoDaPernaDaFrente(1)];

/* ---------- pedaços das explosões ---------- */

// O abdômen (com textura) vira um pedaço de uma cor só na explosão.
const abdomens = new Map();
function pedacoDoAbdomen(geo, corHex) {
  if (!abdomens.has(geo)) abdomens.set(geo, juntar([{ geo, cor: corHex }]));
  return abdomens.get(geo);
}

export function formaDoPedaco() {
  const g = new THREE.TetrahedronGeometry(1, 0);
  g.scale(1, 0.55, 1.4);
  return g;
}

// Cores dos pedaços de cada monstro (pela posição em INIMIGOS).
export const CORES_PEDACOS = {
  0: ['#3c4262', '#7a82a2', '#14172a', '#ff4d5e', '#3c4262'],
  1: ['#1c1910', '#f2a20c', '#1c1910', '#f2a20c', '#eadbb0'],
  2: ['#2a3250', '#8a9cc4', '#38e8ff', '#141a30', '#9ff8ff'],
  3: ['#7a3aa8', '#3a1660', '#f4ead6', '#ff3040', '#b866e6'],
  4: ['#6e7686', '#3a404e', '#ffb02e', '#20242e', '#ffd04a'],
  5: ['#2c1a46', '#6a4aa8', '#1e1330', '#ff2240', '#4e3480'],
  6: ['#5a6284', '#2a3048', '#ff5a3c', '#14172a', '#ff9a4c'],
  7: ['#ff7aa4', '#a3345e', '#ffd1e0', '#5a1030', '#ff5a8a'],
  8: ['#e8dcc0', '#a89878', '#5a4e3a', '#ff6a20', '#fff4dc'],
  9: ['#3c4a24', '#f0f0e0', '#b0e01c', '#8a2a4a', '#1c2410'],
};
