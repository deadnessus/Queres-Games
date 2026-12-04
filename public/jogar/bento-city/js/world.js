import * as THREE from 'three';
import { mulberry32, ColliderGrid, canvasTexture, clamp, lerp } from './util.js';
import * as TX from './textures.js';
import { Terrain, materialTerreno, plantarFloresta, mergeGeos } from './terrain.js';
import { espaco } from './space.js';

import { N, BLOCK, CELL, EDGE, MX, MZ, QX, QZ, UX, UZ } from './consts.js';
export { N, BLOCK, CELL, EDGE, MX, MZ, QX, QZ, UX, UZ };
export const bc = (i) => (i - (N - 1) / 2) * CELL; // centro do quarteirão (em relação ao centro da cidade)
export const roadLine = (k) => (k - N / 2) * CELL; // linha do meio da rua k na grade do mundo (Bento City: k = 0..10)
export const BEACH_Z = EDGE + 7;
export const WATER_Z = EDGE + 75;
export const STEP = 0.5;
export const isSpace = (x) => x > 2500; // Lua e Lunópolis (gravidade baixa, empregos que pagam ⭐)
export const isUnder = (x) => x > 4600;
export const zoneOf = (x) => (x > 4600 ? 'under' : x > 2500 ? 'moon' : 'earth');
export const AX = -560; // linha do meio da pista do aeroporto
export const TERRA = { x0: -1390, x1: 2290, z0: -1390, z1: 1400 }; // até onde dá para ir na Terra

// As 3 cidades usam a mesma grade de ruas do mundo (quarteirão de 74 m). k0/m0: primeira rua da cidade.
export const CITIES = {
  bento: { key: 'bento', nome: 'Bento City', ox: 0, oz: 0, k0: 0, m0: 0, zona: 'earth' },
  queres: { key: 'queres', nome: 'Queres City', ox: QX, oz: QZ, k0: 17, m0: 0, zona: 'earth' },
  under: { key: 'under', nome: 'Lunópolis', ox: UX, oz: UZ, k0: 70, m0: 0, zona: 'under' },
};
const CITY_LIST = Object.values(CITIES);
// Os carros andam de cruzamento em cruzamento. Cruzamento (k, m) existe dentro de uma cidade ou na estrada entre Bento City e Queres City.
export function roadNode(k, m) {
  for (const c of CITY_LIST) if (k >= c.k0 && k <= c.k0 + N && m >= c.m0 && m <= c.m0 + N) return true;
  return m === 5 && k > 10 && k < 17;
}
export const highwayNode = (k, m) => m === 5 && k > 10 && k < 17;
export function cityAt(x, z) {
  for (const c of CITY_LIST) if (Math.abs(x - c.ox) <= EDGE + 10 && Math.abs(z - c.oz) <= EDGE + 10) return c;
  return null;
}
export const FAZENDA = { x0: 515, x1: 770, z0: -245, z1: -70 };

const SPECIAL_BENTO = {
  '4,4': 'park', '5,5': 'plaza', '3,6': 'pizzeria', '6,3': 'taxi', '2,3': 'fire',
  '8,8': 'garbage', '7,6': 'moving', '5,6': 'shop', '6,6': 'dealer', '1,5': 'home', '8,2': 'stunt', '1,1': 'rocket', '7,3': 'hospital', '3,3': 'police',
  '4,6': 'arcade2', '6,4': 'cinema2', '2,5': 'clube2', '5,3': 'shopping2', '4,2': 'aquatico2',
  '5,4': 'shopping3', '3,4': 'arcade3', '6,5': 'cinema3', '7,5': 'clube3', 
  '2,2': 'shopping9', '4,7': 'shopping4', '6,7': 'shopping11', '2,4': 'arcade5', '3,7': 'cinema5', '5,7': 'clube5', '6,2': 'aquatico4',
  '7,2': 'arcade6', '7,4': 'cinema6', 
};
const SPECIAL_QUERES = {
  '5,5': 'qplaza', '4,5': 'qpark', '0,4': 'bus', '6,3': 'post', '7,7': 'icecream', '3,7': 'construction', '6,6': 'flowers',
  '8,4': 'stadium', '3,3': 'market', '2,5': 'cinema', '5,2': 'museum',
  '6,5': 'arcade', '4,3': 'shopping', '7,4': 'clube', '4,7': 'aquatico',
  '5,4': 'shopping6', '3,5': 'arcade4', '6,4': 'cinema4', '2,4': 'clube4', '6,2': 'aquatico3',
  '2,2': 'shopping13', '5,6': 'shopping7', '3,6': 'shopping14', '2,6': 'arcade7', '3,2': 'cinema7', '4,2': 'clube6', '5,7': 'aquatico5',
  '7,2': 'arcade8', '7,5': 'cinema8', 
};
// quarteirões especiais que têm um lote inteiro (grama, praça, quadra) por cima da calçada
const LOTES = new Set(['park', 'plaza', 'stunt', 'rocket', 'qplaza', 'qpark', 'stadium', 'construction', 'flowers', 'market', 'museum', 'uplaza', 'elevator', 'upark', 'mushfarm', 'gemmine', 'aquatico', 'aquatico2', 'aquatico3', 'aquatico4', 'aquatico5', 'aquatico6']);
export const LUGARES = ['arcade', 'shopping', 'clube', 'aquatico', 'cinema'];
const NOMES_SHOPPING = { shopping: 'SHOPPING QUERES', shopping2: 'SHOPPING BENTO', shopping3: 'SHOPPING DA PRAÇA', shopping4: 'SHOPPING CENTRAL', shopping5: 'SHOPPING DO PARQUE',
  shopping6: 'SHOPPING DA PREFEITURA', shopping7: 'SHOPPING ESTRELA', shopping8: 'SHOPPING DO SOL',
  shopping9: 'SHOPPING ARCO-ÍRIS', shopping10: 'SHOPPING DA FONTE', shopping11: 'SHOPPING DO LAGO', shopping12: 'SHOPPING NORTE',
  shopping17: 'SHOPPING LUNAR', shopping18: 'SHOPPING CRATERA', shopping19: 'SHOPPING DOS COGUMELOS', shopping20: 'SHOPPING CRISTAL', shopping21: 'SHOPPING ÓRBITA',
  shopping13: 'SHOPPING DO MAR', shopping14: 'SHOPPING DO ESTÁDIO', shopping15: 'SHOPPING DA LUA', shopping16: 'SHOPPING DA PRAIA' };
const SIGNS = {
  pizzeria: ['PIZZARIA', '#c62828', '#fff'], taxi: ['TÁXI', '#fbc02d', '#222'], fire: ['BOMBEIROS', '#b71c1c', '#fff'],
  garbage: ['COLETA DE LIXO', '#2e7d32', '#fff'], moving: ['MUDANÇAS', '#1565c0', '#fff'], shop: ['LOJA DE ROUPAS', '#8e24aa', '#fff'],
  dealer: ['CONCESSIONÁRIA', '#263238', '#ffeb3b'], home: ['MINHA CASA', '#6d4c41', '#fff'],
  hospital: ['✚ HOSPITAL', '#e53935', '#fff'], police: ['POLÍCIA', '#0d47a1', '#fff'],
  bus: ['TERMINAL DE ÔNIBUS', '#00838f', '#fff'], post: ['CORREIOS', '#fdd835', '#0d47a1'], icecream: ['SORVETERIA', '#f06292', '#fff'],
  market: ['MERCADO MUNICIPAL', '#558b2f', '#fff'], flowers: ['FLORICULTURA', '#7cb342', '#fff'], cinema: ['CINEMA', '#311b92', '#ffd54f'],
  museum: ['MUSEU', '#5d4037', '#fff8e1'], construction: ['OBRAS', '#f9a825', '#212121'],
};

// ---------------------------------------------------------------- geometria
// UV em metros: paredes com su x sv metros por repetição, teto/chão com sr metros
export function boxUV(geo, w, h, d, su, sv = su, sr = su) {
  const uv = geo.attributes.uv;
  const dims = [[d / su, h / sv], [d / su, h / sv], [w / sr, d / sr], [w / sr, d / sr], [w / su, h / sv], [w / su, h / sv]];
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
    }
  uv.needsUpdate = true;
  return geo;
}
// Separa uma caixa (já posicionada) em paredes e teto, sem índice
export function splitBox(geo) {
  const ng = geo.toNonIndexed();
  const mk = (faces) => {
    const g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'uv']) {
      const a = ng.attributes[name], n = a.itemSize, arr = new Float32Array(faces.length * 6 * n);
      faces.forEach((f, i) => arr.set(a.array.subarray(f * 6 * n, (f + 1) * 6 * n), i * 6 * n));
      g.setAttribute(name, new THREE.BufferAttribute(arr, n));
    }
    return g;
  };
  return { walls: mk([0, 1, 4, 5]), roof: mk([2, 3]) };
}
export function makeWedge(L, H, W) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(L, 0); shape.lineTo(L, H); shape.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(shape, { depth: W, bevelEnabled: false });
  g.translate(-L / 2, 0, -W / 2);
  return g;
}
// Telhado de duas águas (cumeeira ao longo de x). Devolve as águas (telhas, uv de 2 m) e os oitões (parede).
function telhadoDuasAguas(w, d, rh, beiral = 0.45) {
  const hw = w / 2 + beiral, hd = d / 2 + beiral, len = Math.hypot(hd, rh);
  const pos = [], uv = [];
  const quad = (a, b, c, e, ua, ub, uc, ue) => { pos.push(...a, ...b, ...c, ...a, ...c, ...e); uv.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ue); };
  // água da frente (+z) e de trás (-z)
  quad([-hw, 0, hd], [hw, 0, hd], [hw, rh, 0], [-hw, rh, 0], [0, 0], [w / 2, 0], [w / 2, len / 2], [0, len / 2]);
  quad([hw, 0, -hd], [-hw, 0, -hd], [-hw, rh, 0], [hw, rh, 0], [0, 0], [w / 2, 0], [w / 2, len / 2], [0, len / 2]);
  const t = new THREE.BufferGeometry();
  t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  t.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  t.computeVertexNormals();
  // oitões: pentágono em cada ponta, com uv na parte lisa da parede (sem janela)
  const ye = rh * beiral / hd, gp = [], gu = [];
  for (const s of [-1, 1]) {
    const x = s * w / 2, P = [[x, 0, -d / 2], [x, 0, d / 2], [x, ye, d / 2], [x, rh, 0], [x, ye, -d / 2]];
    const tri = s > 0 ? [[0, 3, 1], [1, 3, 2], [0, 4, 3]] : [[0, 1, 3], [1, 2, 3], [0, 3, 4]];
    for (const tr of tri) for (const k of tr) { gp.push(...P[k]); gu.push((P[k][2] + d / 2) / 8, 0.93 + (P[k][1] / rh) * 0.05); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2));
  g.computeVertexNormals();
  return { telhado: t, oitoes: g };
}

// Telhado em pirâmide (torre): base quadrada `lado`, altura `h`, telhas em metros (2 m por repetição)
export function telhadoPiramide(lado, h) {
  const a = lado / 2, inc = Math.hypot(a, h), pos = [], uv = [];
  const cantos = [[-a, -a], [a, -a], [a, a], [-a, a]];
  for (let k = 0; k < 4; k++) {
    const [x0, z0] = cantos[k], [x1, z1] = cantos[(k + 1) % 4];
    pos.push(x1, 0, z1, x0, 0, z0, 0, h, 0);
    uv.push(lado / 2, 0, 0, 0, lado / 4, inc / 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

export function makeRocket() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, metalness: 0.3, roughness: 0.4 });
  const red = new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.4 });
  const add = (geo, m, y, x = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(2.2, 2.4, 16, 24), white, 9);
  add(new THREE.ConeGeometry(2.2, 6, 24), red, 20);
  add(new THREE.CylinderGeometry(2.25, 2.25, 1, 24), red, 13);
  const win = add(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 20), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x0288d1, emissiveIntensity: 0.4 }), 15, 0, 2.15);
  win.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const f = add(new THREE.BoxGeometry(0.3, 4, 2.4), red, 2.5); const a = i * Math.PI / 2; f.position.x = Math.sin(a) * 2.7; f.position.z = Math.cos(a) * 2.7; f.rotation.y = a; }
  add(new THREE.CylinderGeometry(1.6, 2.2, 1.4, 20), new THREE.MeshStandardMaterial({ color: 0x424242, metalness: 0.6 }), 0.7);
  const flame = add(new THREE.ConeGeometry(2, 9, 16), new THREE.MeshBasicMaterial({ color: 0xffab40, transparent: true, opacity: 0.85 }), -4.5);
  flame.rotation.x = Math.PI; flame.visible = false; flame.castShadow = false;
  g.userData.flame = flame;
  return g;
}

// ---------------------------------------------------------------- ruído para o terreno
function hash2(i, j, s) { let h = (i * 374761393 + j * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z, s) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
export function fbm2(x, z, oct, s) { let v = 0, a = 0.5, t = 0; for (let o = 0; o < oct; o++) { v += vnoise(x, z, s + o * 17) * a; t += a; x *= 2.03; z *= 2.03; a *= 0.5; } return v / t; }
export function ridged(x, z, oct, s) { let v = 0, a = 0.5, t = 0; for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(vnoise(x, z, s + o * 31) * 2 - 1); v += n * n * a; t += a; x *= 2.07; z *= 2.07; a *= 0.5; } return v / t; }
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 1 dentro do retângulo, caindo até 0 a `margem` metros dele
export function plano(x, z, x0, x1, z0, z1, margem) { const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1); return 1 - smooth(0, margem, Math.hypot(dx, dz)); }
function domo(x, z, cx, cz, r, H) { const d = Math.hypot(x - cx, z - cz) / r; if (d >= 1.3) return 0; return H * Math.max(0, 1 - Math.pow(d, 2.6)) + 10 * (1 - smooth(0.85, 1.3, d)); }

// ---------------------------------------------------------------- mundo
export class World {
  constructor(scene, seed = 1337, renderer = null) {
    this.scene = scene;
    this.renderer = renderer;
    this.rng = mulberry32(seed);
    this.grid = new ColliderGrid(16);
    this.buildings = [];
    this.houses = [];                     // casas de Bento City (pizza, mudanças)
    this.cityHouses = { bento: this.houses, queres: [], under: [] };
    this.locations = {};
    this.lugares = {}; // lugares para entrar e pagar (fliperama, shopping, cinema, clube, clube aquático)
    this.pools = [];   // piscinas (água com nível próprio)
    this.portas = [];  // portas dos prédios: tocar nelas entra
    this.parking = [];
    this.gifts = [];
    this.time = 9; // horas
    this.daySpeed = 24 / (14 * 60); // um dia dura 14 minutos de verdade
    this._q = [];
    this._hit = { nx: 0, nz: 0 };
    this.batches = new Map();
    this.zones = { earth: new THREE.Group(), moon: new THREE.Group(), under: new THREE.Group() };
    for (const g of Object.values(this.zones)) scene.add(g);
    this.zona = null;
    this.zonaConstrucao = 'earth';
    this.S = this.zones.earth;
    this.arvores = { earth: [], moon: [], under: [] };
    this.postes = { earth: [], under: [] };
    this.animados = [];
    this.wallMats = [];   // janelas que acendem à noite (Terra)
    this.envMats = [];    // reflexo do céu, mais fraco à noite
    this.makeMaterials();
    this.build();
    this.setupLights();
    TX.limparRuidos();
  }

  // ------------------------------------------------ materiais
  envDe(tipo) {
    this._env = this._env || {};
    if (this._env[tipo] !== undefined) return this._env[tipo];
    let t = null;
    if (this.renderer) {
      try { const pm = new THREE.PMREMGenerator(this.renderer); t = pm.fromEquirectangular(TX.ceuReflexo(tipo)).texture; pm.dispose(); } catch (e) { t = null; }
    }
    this._env[tipo] = t;
    return t;
  }
  matFachada(tipo, cor = 0xffffff, variante = 0, zona = 'earth') {
    this._fach = this._fach || new Map();
    const key = `${tipo}|${cor}|${variante}|${zona}`;
    if (this._fach.has(key)) return this._fach.get(key);
    const f = TX.fachada(tipo, variante);
    const env = this.envDe(zona === 'under' ? 'caverna' : zona === 'moon' ? 'lua' : 'dia');
    const m = new THREE.MeshStandardMaterial({
      map: f.map, normalMap: f.normal, roughnessMap: f.orm, roughness: 1, metalness: 0, color: cor,
      emissive: 0xffffff, emissiveMap: f.em, emissiveIntensity: zona === 'under' ? 0.85 : 0, envMap: env, envMapIntensity: 1,
    });
    m.userData.uv = [8, 8];
    if (zona === 'earth') { this.wallMats.push(m); this.envMats.push(m); }
    this._fach.set(key, m);
    return m;
  }
  matCasa(estilo, cor, tinta = 0xffffff) {
    this._casa = this._casa || new Map();
    const key = `${estilo}|${cor}|${tinta}`;
    if (this._casa.has(key)) return this._casa.get(key);
    const m = new THREE.MeshStandardMaterial({ map: TX.fachadaCasa(estilo, cor), color: tinta, roughness: 0.92, emissive: 0xffe0a0, emissiveIntensity: 0 });
    m.userData.uv = [8, 4];
    this._casa.set(key, m);
    return m;
  }
  matTelha(cor) {
    this._telha = this._telha || {};
    if (!this._telha[cor]) { const t = TX.telhas(cor); this._telha[cor] = new THREE.MeshStandardMaterial({ map: t, normalMap: t.userData.normal, roughness: 0.85, side: THREE.DoubleSide }); }
    return this._telha[cor];
  }
  makeMaterials() {
    const T = THREE;
    this.roofMat = new T.MeshStandardMaterial({ map: TX.laje(), roughness: 0.95 });
    this.roofMatSub = new T.MeshStandardMaterial({ map: TX.laje('sub'), roughness: 0.8, metalness: 0.3 });
    this.capMat = new T.MeshStandardMaterial({ color: 0xd6d3cc, roughness: 0.9 });
    this.meioFio = new T.MeshStandardMaterial({ color: 0xa9a59d, roughness: 0.85, map: TX.concretoLiso() });
    const calc = (estilo) => { const t = TX.calcada(estilo); return new T.MeshStandardMaterial({ map: t, normalMap: t.userData.normal, roughness: 0.95, metalness: estilo === 'metal' ? 0.35 : 0 }); };
    this.sidewalkMat = calc('concreto');
    this.sidewalkQueres = calc('portuguesa');
    this.sidewalkTijolo = calc('tijolo'); this.sidewalkTijolo.userData.uvm = [4, 4];
    this.sidewalkSub = calc('metal');
    const gr = TX.grama('verde');
    this.grassMat = new T.MeshStandardMaterial({ map: gr, normalMap: gr.userData.normal, roughness: 1 });
    const pt = TX.calcada('portuguesa');
    this.plazaMat = new T.MeshStandardMaterial({ map: pt, normalMap: pt.userData.normal, roughness: 0.9 });
    this.darkMat = new T.MeshStandardMaterial({ color: 0x3e2723 });
    this.whiteMat = new T.MeshStandardMaterial({ color: 0xffffff });
    this.concreteMat = new T.MeshStandardMaterial({ map: TX.concretoLiso(), roughness: 0.9 });
    this.waterMat = new T.MeshStandardMaterial({ color: 0x1f8fd0, transparent: true, opacity: 0.86, roughness: 0.08, metalness: 0.1, normalMap: TX.ondasAgua(), envMap: this.envDe('dia'), envMapIntensity: 1.1 });
    this.waterMat.normalMap.repeat.set(1 / 16, 1 / 16);
    this.waterMat.normalScale.set(0.55, 0.55);
    this.envMats.push(this.waterMat);
    this.bulbMat = new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 0 });
    this.bulbSub = new T.MeshStandardMaterial({ color: 0xb2f5ff, emissive: 0x4ae3ff, emissiveIntensity: 2.2 });
    this.poleMat = new T.MeshStandardMaterial({ color: 0x37474f, metalness: 0.5, roughness: 0.5 });
    this.doorMat = new T.MeshStandardMaterial({ map: TX.porta(), roughness: 0.7 });
    this.tankMat = new T.MeshStandardMaterial({ color: 0x4f86c6, roughness: 0.5 });
    this.tankMat2 = new T.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.5 });
    this.acMat = new T.MeshStandardMaterial({ color: 0xcfd2d4, roughness: 0.6, metalness: 0.2 });
    this.metalMat = new T.MeshStandardMaterial({ color: 0xb4bcc4, metalness: 0.6, roughness: 0.4, envMap: this.envDe('dia') });
    this.envMats.push(this.metalMat);
    this.woodMat = new T.MeshStandardMaterial({ map: TX.madeira('clara'), roughness: 0.85 });
    this.woodMat.userData.uvm = [2, 2];
    this.vitrineBento = this.matVitrine('bento');
    this.vitrineQueres = this.matVitrine('queres');
    this.vitrineSub = this.matVitrine('sub');
    this.sebe = new T.MeshStandardMaterial({ map: TX.folhagem('folha'), color: 0x5b8f3a, roughness: 0.95 });
    this.sebe.userData.uvm = [2, 2];
    // estilos de cada cidade: fachadas por anel (centro, meio, fora), casas, calçada, rua
    const F = (tipo, cores, zona) => cores.map((c) => this.matFachada(tipo, c, 0, zona));
    this.estilos = {
      bento: {
        centro: [...F('vidro', [0xd2ecff, 0xd7f3ea, 0xffffff]), ...F('escritorio', [0xffffff, 0xe3e8ee]), ...F('concreto', [0xf2ede2])],
        meio: [...F('concreto', [0xf2ede2, 0xdcd6ca]), ...F('pastilha', [0xb3e5fc, 0xdcedc8, 0xffe0b2]), ...F('tijolo', [0xffffff]), ...F('escritorio', [0xf0f4f8])],
        fora: [...F('reboco', [0xffe0b2, 0xc8e6c9, 0xbbdefb, 0xfff59d, 0xf8bbd0]), ...F('tijolo', [0xffffff, 0xeedad0]), ...F('pastilha', [0xe1bee7])],
        casas: [0, 1, 2, 3].map((c) => this.matCasa('reboco', c % 2, [0xffffff, 0xffe9c7, 0xdff0ff, 0xf3e5f5][c])).concat([this.matCasa('madeira', 1, 0xffffff), this.matCasa('madeira', 1, 0xe8f5e9)]),
        telhas: ['barro', 'barro', 'escuro', 'cinza', 'verde'],
        calcada: this.sidewalkMat, rua: 'bento', vitrine: this.vitrineBento,
      },
      queres: {
        centro: [...F('vidro', [0xf3dcb8, 0xe6d2c4, 0xd2ecff]), ...F('escritorio', [0xfff3e0])],
        meio: [...F('tijolo', [0xffffff, 0xffe8d8]), ...F('pastilha', [0xfff59d, 0xffccbc, 0xb2dfdb]), ...F('reboco', [0xffcc80, 0xb2ebf2])],
        fora: [...F('reboco', [0xfff3e0, 0xffecb3, 0xd1c4e9, 0xc5e1a5]), ...F('tijolo', [0xffffff])],
        casas: [0, 1, 2].map((c) => this.matCasa('colonial', c)),
        telhas: ['barro', 'barro', 'barro', 'escuro'],
        calcada: this.sidewalkQueres, rua: 'queres', vitrine: this.vitrineQueres,
      },
    };
  }
  matVitrine(estilo) {
    const t = TX.vitrines(estilo);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t.userData.em, emissiveIntensity: estilo === 'sub' ? 0.9 : 0 });
    m.userData.uv = [16, 4];
    if (estilo !== 'sub') this.wallMats.push(m);
    return m;
  }

  addCollider(x0, x1, z0, z1, h, y0 = 0, extra = {}) {
    return this.grid.add({ x0, x1, z0, z1, h, y0, zone: this.zonaConstrucao, ...extra });
  }

  batch(mat, geo) {
    let a = this.batches.get(mat); if (!a) { a = []; this.batches.set(mat, a); }
    a.push(geo.index ? geo.toNonIndexed() : geo);
  }
  // junta tudo o que foi guardado por material num desenho só (por cidade, para a câmera poder ignorar o que não vê)
  flushBatches() {
    for (const [mat, list] of this.batches) {
      const m = new THREE.Mesh(mergeGeos(list), mat);
      m.castShadow = true; m.receiveShadow = true;
      this.S.add(m);
    }
    this.batches.clear();
  }

  addBuilding(w, h, d, x, z, mat, opts = {}) {
    const [su, sv] = mat.userData.uv || [8, 8];
    const geo = boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, su, sv, 8);
    const roof = opts.roof || this.roofMat;
    const y0 = opts.y0 ?? 0.15;
    geo.translate(x, y0 + h / 2, z);
    const parts = splitBox(geo);
    this.batch(mat, parts.walls); this.batch(roof, parts.roof);
    const c = this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0 + h, opts.y0 ? y0 : 0); // andar de cima: a colisão começa no y0 (o térreo embaixo pode ser oco)
    if (!opts.noFire) this.buildings.push(c);
    return c;
  }
  addBox(w, h, d, x, y0, z, mat, collide = true, uv = null) {
    const geo = new THREE.BoxGeometry(w, h, d), um = uv || mat.userData.uvm;
    if (um) boxUV(geo, w, h, d, um[0], um[1], um[2] ?? um[0]);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y0 + h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    this.S.add(m);
    if (collide) this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0 + h, y0);
    return m;
  }
  // caixa que vai para o desenho junto (mais leve que um objeto separado)
  bbox(w, h, d, x, y0, z, mat, collide = false, ry = 0, uv = null) {
    const g = new THREE.BoxGeometry(w, h, d), um = uv || mat.userData.uvm;
    if (um) boxUV(g, w, h, d, um[0], um[1], um[2] ?? um[0]);
    if (ry) g.rotateY(ry);
    g.translate(x, y0 + h / 2, z);
    this.batch(mat, g);
    if (collide) this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0 + h, y0);
  }

  makeSign(text, bg, fg, w = 10, h = 2.2) {
    const tex = canvasTexture(512, 112, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 112);
      gr.addColorStop(0, bg); gr.addColorStop(1, bg);
      g.fillStyle = gr; g.fillRect(0, 0, 512, 112);
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, 512, 40);
      g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, 500, 100);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.font = 'bold 64px Arial Black, Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let size = 64; while (g.measureText(text).width > 470 && size > 20) { size -= 4; g.font = `bold ${size}px Arial Black, Arial, sans-serif`; }
      g.fillText(text, 259, 61);
      g.fillStyle = fg; g.fillText(text, 256, 58);
    }, THREE);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  }
  placa(text, bg, fg, x, y, z, ry = 0, w = 10, h = 2.2) { const s = this.makeSign(text, bg, fg, w, h); s.position.set(x, y, z); s.rotation.y = ry; this.S.add(s); return s; }

  // ------------------------------------------------ construção do mundo
  build() {
    const T = THREE;
    // Terra
    this.zonaConstrucao = 'earth'; this.S = this.zones.earth;
    this.buildMarPraia();
    this.buildCity(CITIES.bento, SPECIAL_BENTO, 'bento');
    this.flushBatches();
    this.buildCity(CITIES.queres, SPECIAL_QUERES, 'queres');
    this.buildDetalhesQueres();
    this.flushBatches();
    this.buildHighway();
    this.buildFazenda();
    this.buildAirport();
    this.buildBeachMarket();
    this.buildFarol();
    this.flushBatches();
    this.buildCampo();
    // presentes escondidos: 40 em Bento City, 20 em Queres City (e 10 em Lunópolis, no space.js)
    this.espalharPresentes(CITIES.bento, 40);
    this.espalharPresentes(CITIES.queres, 20);
    // Lua e Lunópolis
    this.zonaConstrucao = 'moon'; this.S = this.zones.moon;
    this.buildMoon();
    this.flushBatches();
    this.zonaConstrucao = 'under'; this.S = this.zones.under;
    this.buildUnder();
    this.flushBatches();
    this.espalharPresentes(CITIES.under, 10);
    // árvores e postes (em pedaços, que somem quando ficam longe)
    this.florestas = {};
    for (const zona of ['earth', 'moon', 'under']) {
      if (!this.arvores[zona].length) continue;
      const f = plantarFloresta(this.arvores[zona], zona.length * 7);
      this.zones[zona].add(f.group); this.florestas[zona] = f;
      for (const [x, y, z, s, tipo] of this.arvores[zona]) {
        const rr = f.raio(tipo) * s; this.zonaConstrucao = zona;
        this.addCollider(x - rr, x + rr, z - rr, z + rr, y + 6 * s, y - 0.5);
      }
    }
    this.zonaConstrucao = 'earth';
    this.plantarPostes('earth', this.bulbMat);
    this.plantarPostes('under', this.bulbSub);
    // limites invisíveis da Terra (o mar fica aberto)
    this.zonaConstrucao = 'earth';
    this.addCollider(TERRA.x0 - 10, TERRA.x0, TERRA.z0, TERRA.z1, 400); this.addCollider(TERRA.x1, TERRA.x1 + 10, TERRA.z0, TERRA.z1, 400);
    this.addCollider(TERRA.x0, TERRA.x1, TERRA.z0 - 10, TERRA.z0, 400);
  }

  plantarPostes(zona, bulbMat) {
    const lista = this.postes[zona]; if (!lista.length) return;
    const T = THREE, mtx = new T.Matrix4();
    // postes em pedaços de 400 m, para o celular não desenhar os de longe
    const blocos = new Map();
    for (const p of lista) { const k = Math.floor(p[0] / 400) + ',' + Math.floor(p[1] / 400); if (!blocos.has(k)) blocos.set(k, []); blocos.get(k).push(p); }
    const poleG = new T.CylinderGeometry(0.1, 0.14, 6, 6); poleG.translate(0, 3, 0);
    const armG = new T.BoxGeometry(0.08, 0.08, 1.1); armG.translate(0, 6.0, 0.45);
    const bulbG = new T.SphereGeometry(0.3, 8, 6); bulbG.scale(1, 0.6, 1); bulbG.translate(0, 5.95, 0.95);
    const pole = mergeGeos([poleG.toNonIndexed(), armG.toNonIndexed()]);
    this.gruposPostes = this.gruposPostes || [];
    for (const arr of blocos.values()) {
      const g = new T.Group();
      const poles = new T.InstancedMesh(pole, this.poleMat, arr.length), bulbs = new T.InstancedMesh(bulbG, bulbMat, arr.length);
      let cx = 0, cz = 0;
      arr.forEach(([lx, lz, ry = 0, y = 0.15], idx) => {
        mtx.makeRotationY(ry); mtx.setPosition(lx, y, lz); poles.setMatrixAt(idx, mtx); bulbs.setMatrixAt(idx, mtx);
        this.zonaConstrucao = zona; this.addCollider(lx - 0.15, lx + 0.15, lz - 0.15, lz + 0.15, y + 6, y);
        cx += lx; cz += lz;
      });
      poles.castShadow = true; poles.computeBoundingSphere(); bulbs.computeBoundingSphere();
      g.add(poles, bulbs); g.userData.centro = [cx / arr.length, cz / arr.length];
      this.zones[zona].add(g); this.gruposPostes.push(g);
    }
  }

  lot(x, z) { return [[x - 13, z - 13], [x + 13, z - 13], [x - 13, z + 13], [x + 13, z + 13]]; }

  // Uma cidade de 10 x 10 quarteirões: chão com ruas, calçadas com meio-fio, prédios, casas e os lugares especiais.
  buildCity(city, specials, estilo) {
    const T = THREE, S = this.S, r = this.rng;
    const st = this.estilos[estilo];
    this.cidade = city; this.estilo = st;
    const roadTex = TX.ladrilhoRua(st.rua);
    roadTex.repeat.set(760 / CELL, 760 / CELL);
    roadTex.offset.set(-10 / CELL, -10 / CELL);
    const grao = TX.graoAsfalto().clone(); grao.needsUpdate = true; grao.repeat.set(760 / 8, 760 / 8);
    const ground = new T.Mesh(new T.PlaneGeometry(760, 760), new T.MeshStandardMaterial({ map: roadTex, normalMap: grao, normalScale: new T.Vector2(0.6, 0.6), roughness: 0.93 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(city.ox, 0, city.oz); ground.receiveShadow = true; S.add(ground);
    const trees = this.arvores[city.zona], postes = this.postes[city.zona];
    const especial = { queres: this.buildSpecialQueres, under: this.buildSpecialUnder }[estilo] || this.buildSpecial;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = city.ox + bc(i), z = city.oz + bc(j);
      const type = specials[`${i},${j}`];
      const d = Math.max(Math.abs(i - 4.5), Math.abs(j - 4.5));
      // calçada e meio-fio (embaixo dos lotes de grama, praça ou quadra a calçada é só uma moldura, sem nada brigando no mesmo lugar)
      const suburbio = !type && (d >= 3.5 || (d >= 3 && r() < 0.5));
      if (suburbio || LOTES.has(type)) {
        for (const [w, dd, ox, oz] of [[BLOCK, 4, 0, 28], [BLOCK, 4, 0, -28], [4, BLOCK - 8, 28, 0], [4, BLOCK - 8, -28, 0]])
          this.batch(st.calcada, boxUV(new T.BoxGeometry(w, 0.3, dd), w, 0.3, dd, 4).translate(x + ox, 0, z + oz));
      } else this.batch(st.calcada, boxUV(new T.BoxGeometry(BLOCK, 0.3, BLOCK), BLOCK, 0.3, BLOCK, 4).translate(x, 0, z));
      for (const [w, dd, ox, oz] of [[BLOCK + 0.3, 0.3, 0, BLOCK / 2], [BLOCK + 0.3, 0.3, 0, -BLOCK / 2], [0.3, BLOCK, BLOCK / 2, 0], [0.3, BLOCK, -BLOCK / 2, 0]])
        this.batch(this.meioFio, boxUV(new T.BoxGeometry(w, 0.34, dd), w, 0.34, dd, 4).translate(x + ox, 0.02, z + oz));
      // postes nos cantos e no meio dos lados (o braço da luz aponta para a rua)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        postes.push([x + sx * 28.6, z + sz * 28.6, sx > 0 ? Math.PI / 2 : -Math.PI / 2]);
        postes.push([x + sx * 14, z + sz * 28.6, sz > 0 ? 0 : Math.PI], [x + sx * 28.6, z + sz * 14, sx > 0 ? Math.PI / 2 : -Math.PI / 2]);
      }
      if (type) { especial.call(this, type, i, j, x, z, trees); continue; }
      if (suburbio) { if (estilo === 'under') this.buildSuburbSub(x, z, trees); else this.buildSuburb(i, j, x, z, trees); }
      else this.buildTowers(x, z, d, trees);
    }
    // vagas para carros parados junto ao meio-fio
    for (let k = 1; k < N; k++) for (let m = 0; m < N; m++) {
      if (r() < 0.75) continue;
      const line = roadLine(k), along = bc(m) + (r() - 0.5) * 30;
      const side = r() < 0.5 ? 1 : -1;
      if (r() < 0.5) this.parking.push({ x: city.ox + line + side * 5.4, z: city.oz + along, ry: side > 0 ? Math.PI : 0, city: city.key });
      else this.parking.push({ x: city.ox + along, z: city.oz + line + side * 5.4, ry: side > 0 ? Math.PI / 2 : -Math.PI / 2, city: city.key });
    }
  }

  espalharPresentes(city, n) {
    const r = this.rng;
    for (let g = 0, tent = 0; g < n && tent < 4000; tent++) {
      const p = g % 3 === 0 ? this.randomSidewalk(r, city) : { x: city.ox + (r() - 0.5) * 2 * (EDGE - 10), z: city.oz + (r() - 0.5) * 2 * (EDGE - 10) };
      if (this.groundAt(p.x, p.z, 100) > 1) continue;
      this.gifts.push(p); g++;
    }
  }

  // prédio com térreo de lojas, platibanda e coisas no telhado (caixa d'água, ar-condicionado, antena)
  addTower(w, h, d, x, z, mat, opts = {}) {
    const r = this.rng, st = this.estilo;
    h = Math.max(8, Math.round(h / 4) * 4);
    const c = this.addBuilding(w, h, d, x, z, mat, { ...opts, roof: st.laje || this.roofMat });
    const y0 = opts.y0 ?? 0.15, topo = y0 + h;
    if (!opts.y0 && !opts.semLojas) {
      const sh = 4.2, gb = boxUV(new THREE.BoxGeometry(w + 0.3, sh, d + 0.3), w + 0.3, sh, d + 0.3, 16, sh).translate(x, 0.15 + sh / 2, z);
      this.batch(st.vitrine, splitBox(gb).walls);
      // marquise
      this.bbox(w + 1.6, 0.18, d + 1.6, x, 4.35, z, this.capMat);
    }
    // platibanda
    const pt = 0.3, ph = 0.9;
    this.bbox(w + 0.1, ph, pt, x, topo, z - d / 2 + pt / 2, this.capMat); this.bbox(w + 0.1, ph, pt, x, topo, z + d / 2 - pt / 2, this.capMat);
    this.bbox(pt, ph, d, x - w / 2 + pt / 2, topo, z, this.capMat); this.bbox(pt, ph, d, x + w / 2 - pt / 2, topo, z, this.capMat);
    if (opts.semTopo) return c;
    // ponto perto da borda do telhado (o meio fica livre para o resgate de helicóptero)
    const borda = (m) => { const a = r() * Math.PI * 2; return [x + Math.cos(a) * Math.max(0, w / 2 - m - r() * w * 0.12), z + Math.sin(a) * Math.max(0, d / 2 - m - r() * d * 0.12)]; };
    // caixa d'água
    if (r() < 0.6) {
      const rad = 1.1 + r() * 0.6, hh = 1.8 + r() * 0.8, [tx, tz] = borda(rad + 1.2);
      this.bbox(rad * 1.6, 0.8, rad * 1.6, tx, topo, tz, this.capMat);
      const cg = new THREE.CylinderGeometry(rad, rad, hh, 12); cg.translate(tx, topo + 0.8 + hh / 2, tz);
      this.batch(r() < 0.5 ? this.tankMat : this.tankMat2, cg);
    }
    // aparelhos de ar-condicionado
    const n = Math.floor(r() * 4);
    for (let k = 0; k < n; k++) { const [ax, az] = borda(1.4); this.bbox(1.4, 1.0, 1.0, ax, topo, az, this.acMat); }
    // casa de máquinas e antena nos prédios altos
    if (h > 30) {
      const [mx, mz] = borda(3); this.bbox(4, 3, 4, mx, topo, mz, this.capMat);
      if (r() < 0.5) { const ag = new THREE.CylinderGeometry(0.08, 0.12, 8, 5); ag.translate(mx, topo + 7, mz); this.batch(this.metalMat, ag); }
    }
    return c;
  }

  buildTowers(x, z, d, trees) {
    const r = this.rng, st = this.estilo;
    const maxH = d < 1.5 ? 75 : d < 2.5 ? 40 : 22;
    const minH = d < 1.5 ? 25 : d < 2.5 ? 12 : 8;
    const lista = d < 1.5 ? st.centro : d < 2.5 ? st.meio : st.fora;
    const mat = () => lista[Math.floor(r() * lista.length)];
    if (r() < 0.25) {
      // um prédio grande
      const w = 34 + r() * 14, dd = 34 + r() * 14, h = minH + r() * (maxH - minH) * 1.1, m = mat();
      const hr = Math.max(8, Math.round(h / 4) * 4);
      this.addTower(w, h, dd, x, z, m, { semTopo: hr > 30 });
      if (hr > 30) this.addTower(w * 0.6, hr * 0.25, dd * 0.6, x, z, m, { y0: hr + 0.15, noFire: true });
    } else {
      for (const [lx, lz] of this.lot(x, z)) {
        if (r() < 0.12) { trees.push([lx, 0.15, lz, 1 + r() * 0.4, st.arvore || 'redonda']); continue; }
        const w = 16 + r() * 7, dd = 16 + r() * 7, h = minH + r() * (maxH - minH);
        this.addTower(w, h, dd, lx, lz, mat());
      }
    }
    for (let k = -1; k <= 1; k += 2) { trees.push([x + k * 20, 0.15, z + 27, 0.7, st.arvore || 'redonda']); trees.push([x + k * 20, 0.15, z - 27, 0.7, st.arvore || 'redonda']); }
  }

  // Casa com paredes de verdade (janelas, porta), telhado de duas águas com telhas e jardim
  addHouse(lx, hz, w, d, h, face, wallMat, roofMat, lista) {
    const T = THREE;
    const geo = boxUV(new T.BoxGeometry(w, h, d), w, h, d, 8, 4).translate(lx, 0.15 + h / 2, hz);
    const parts = splitBox(geo);
    this.batch(wallMat, parts.walls); this.batch(this.capMat, parts.roof);
    const rh = 1.6 + d * 0.13;
    const { telhado, oitoes } = telhadoDuasAguas(w, d, rh);
    telhado.translate(lx, 0.15 + h, hz); oitoes.translate(lx, 0.15 + h, hz);
    this.batch(roofMat, telhado); this.batch(wallMat, oitoes);
    // porta num lugar sem janela (as janelas da textura ficam a 1,3-2,7 m e 5,3-6,7 m de cada 8 m)
    const doorX = face > 0 ? lx - w / 2 + 4.3 : lx + w / 2 - 4.3;
    const doorZ = hz + face * (d / 2 + 0.06);
    this.bbox(1.25, 2.3, 0.12, doorX, 0.15, doorZ, this.doorMat);
    this.bbox(1.9, 0.18, 1.2, doorX, 0.15, doorZ + face * 0.6, this.capMat);
    const c = this.addCollider(lx - w / 2, lx + w / 2, hz - d / 2, hz + d / 2, 0.15 + h + rh * 0.7, 0);
    this.buildings.push(c);
    const casa = { x: doorX, z: doorZ + face * 3, door: { x: doorX, z: doorZ }, face, city: this.cidade.key };
    lista.push(casa);
    return casa;
  }

  buildSuburb(i, j, x, z, trees) {
    const r = this.rng, T = THREE, st = this.estilo, city = this.cidade;
    this.batch(this.grassMat, boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 8).translate(x, 0, z));
    for (const [lx, lz] of this.lot(x, z)) {
      const face = Math.sign(lz - z); // a porta fica virada para a rua (norte ou sul)
      const w = 10 + r() * 4, d = 8 + r() * 3, h = r() < 0.3 ? 7.2 : 3.6;
      const hz = lz - face * 2;
      const wall = st.casas[Math.floor(r() * st.casas.length)];
      const roof = this.matTelha(st.telhas[Math.floor(r() * st.telhas.length)]);
      const casa = this.addHouse(lx, hz, w, d, h, face, wall, roof, this.cityHouses[city.key]);
      // cerca viva na frente do lote (com abertura no caminho da porta)
      const fz = lz + face * 12.2;
      for (const [a, b] of [[lx - 12.5, casa.door.x - 1.6], [casa.door.x + 1.6, lx + 12.5]]) if (b - a > 0.6) this.bbox(b - a, 0.9, 0.7, (a + b) / 2, 0.16, fz, this.sebe);
      // caixa de correio (Queres City tem carteiro)
      if (city.key === 'queres') { this.bbox(0.5, 0.4, 0.4, casa.door.x + 2.2, 1.0, fz - face * 0.2, this.metalMat); this.bbox(0.1, 1.0, 0.1, casa.door.x + 2.2, 0.16, fz - face * 0.2, this.poleMat); casa.caixa = { x: casa.door.x + 2.2, z: fz + face * 1.2 }; }
      if (r() < 0.7) trees.push([lx + (r() < 0.5 ? -1 : 1) * (w / 2 + 2.5), 0.15, lz + face * 5, 0.8 + r() * 0.5, 'redonda']);
    }
  }

  // lugar de trabalho padrão: prédio no fundo, placa, toldo e porta; a área de começar fica na frente
  predioDeTrabalho(type, x, z, h, cor, tipo = 'reboco') {
    const T = THREE, S = this.S;
    const [label, bg, fg] = SIGNS[type];
    const mat = this.matFachada(tipo, cor);
    const topo = this.predioComEntrada(x, z - 10, 40, 26, h, mat, cor, { semTopo: type === 'hospital', semMoveis: type === 'home' });
    const sign = this.makeSign(label, bg, fg); sign.position.set(x, 5.6, z + 3.32); S.add(sign);
    const aw = new T.Mesh(new T.BoxGeometry(14, 0.3, 3), new T.MeshStandardMaterial({ color: new T.Color(bg) }));
    aw.position.set(x, 4.2, z + 4.6); aw.castShadow = true; S.add(aw);
    return topo;
  }

  // Minha Casa por dentro: cama, sofá, TV, mesa com cadeiras, tapete, cozinha e luminária (só cores lisas)
  moveisDaCasa(x, zc) {
    const T = THREE, S = this.S;
    const cor = (c, e = 0.25) => this.corLisa(c, e);
    const m = (w, h, d, cx, y, cz, c, col = true) => this.bbox(w, h, d, cx, y, cz, cor(c), col);
    // quarto (fundo à esquerda)
    m(3.4, 0.6, 5, x - 15, 0.15, zc - 9, 0x8d6e63); m(3.2, 0.25, 4.6, x - 15, 0.75, zc - 9, 0x42a5f5, false);
    m(2.6, 0.3, 0.9, x - 15, 1.0, zc - 10.8, 0xffffff, false); m(3.4, 1.6, 0.3, x - 15, 0.15, zc - 11.6, 0x6d4c41);
    m(1, 0.9, 1, x - 12.3, 0.15, zc - 11, 0xa1887f);
    const abajur = new T.Mesh(new T.ConeGeometry(0.35, 0.5, 12, 1, true), cor(0xfff59d, 0.8)); abajur.position.set(x - 12.3, 1.5, zc - 11); S.add(abajur);
    // sala: tapete, sofá e TV
    m(7, 0.03, 5, x + 9, 0.16, zc - 3, 0xef5350, false);
    m(6, 0.8, 1.6, x + 9, 0.15, zc + 1, 0x5c6bc0); m(6, 1.0, 0.4, x + 9, 0.95, zc + 1.6, 0x5c6bc0, false);
    for (const s of [-1, 1]) m(0.5, 1.2, 1.6, x + 9 + s * 3.2, 0.15, zc + 1, 0x3949ab);
    m(4, 0.7, 1, x + 9, 0.15, zc - 8.5, 0x4e342e);
    const tv = new T.Mesh(new T.BoxGeometry(3.6, 2, 0.15), cor(0x111111, 0)); tv.position.set(x + 9, 2, zc - 8.6); S.add(tv);
    const tela = new T.Mesh(new T.PlaneGeometry(3.3, 1.75), new T.MeshBasicMaterial({ color: 0x4fc3f7 })); tela.position.set(x + 9, 2, zc - 8.52); S.add(tela);
    // mesa com 4 cadeiras
    m(3, 0.1, 2, x - 2, 1.0, zc - 1, 0xa1887f, false); for (const [a, b] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) m(0.12, 0.85, 0.12, x - 2 + a, 0.15, zc - 1 + b, 0x6d4c41, false);
    this.addCollider(x - 3.5, x - 0.5, zc - 2, zc, 1.1);
    for (const [a, b] of [[-0.8, -1.7], [0.8, -1.7], [-0.8, 1.7], [0.8, 1.7]]) { m(0.8, 0.55, 0.8, x - 2 + a, 0.15, zc - 1 + b, 0xffb74d); m(0.8, 0.8, 0.12, x - 2 + a, 0.7, zc - 1 + b + Math.sign(b) * 0.35, 0xffb74d, false); }
    // cozinha (fundo à direita): balcão, fogão e geladeira
    m(6, 1.1, 1.2, x + 12, 0.15, zc - 11.6, 0xeceff1); m(1.4, 0.05, 1, x + 13.5, 1.26, zc - 11.6, 0x212121, false);
    m(1.4, 2.6, 1.3, x + 16.5, 0.15, zc - 11.5, 0xffffff);
    // vasos de planta
    for (const [a, b] of [[-17.5, 0], [17.5, -4]]) { m(0.9, 0.8, 0.9, x + a, 0.15, zc + b, 0x8d6e63); const f = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), cor(0x43a047)); f.position.set(x + a, 1.6, zc + b); S.add(f); }
  }

  // Prédio com a porta aberta: o térreo é oco (dá para entrar andando) e os andares de cima ficam por cima.
  // Por dentro: chão, balcão, prateleiras e vasos, tudo de cor lisa. Devolve a altura do telhado.
  predioComEntrada(x, zc, w, d, h, mat, cor = 0xffffff, opts = {}) {
    const T = THREE, TER = 4.4;
    const clara = new T.Color(cor).lerp(new T.Color(0xffffff), 0.55).getHex();
    const pintura = this.corLisa(clara, 0.35); // por dentro a sombra do prédio deixaria tudo escuro
    const baixo = h - TER < 6; // prédio baixo: o salão ocupa a altura toda
    this.salao(x, zc, w, d, baixo ? h : TER, mat, pintura, 4, false);
    const z0 = zc - d / 2, x0 = x - w / 2, x1 = x + w / 2;
    this.bbox(w - 1, 0.04, d - 1, x, 0.15, zc, opts.chao || this.pisoMat || (this.pisoMat = new T.MeshStandardMaterial({ color: 0xd7ccc8, roughness: 0.9, emissive: 0xd7ccc8, emissiveIntensity: 0.25 })), false);
    const madeira = this.moveisMat || (this.moveisMat = new T.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.8, emissive: 0x8d6e63, emissiveIntensity: 0.3 }));
    const tampo = this.corLisa(new T.Color(cor).multiplyScalar(0.8).getHex(), 0.3);
    if (!opts.semMoveis) {
      this.bbox(12, 1.1, 1.4, x, 0.15, z0 + 4.5, madeira);
      this.bbox(12.3, 0.12, 1.6, x, 1.25, z0 + 4.5, tampo, false);
      for (const sx of [x0 + 1.1, x1 - 1.1]) {
        this.bbox(1.2, 2.6, 9, sx, 0.15, zc - 2, madeira);
        for (const yy of [0.9, 1.7, 2.5]) this.bbox(1.3, 0.08, 9, sx, yy, zc - 2, tampo, false);
      }
      for (const sx of [x0 + 2, x1 - 2]) this.bbox(1, 0.8, 1, sx, 0.15, zc + d / 2 - 2, tampo);
    }
    if (baixo) return 0.15 + h;
    const hh = Math.max(8, Math.round((h - TER) / 4) * 4);
    this.addTower(w, hh, d, x, zc, mat, { y0: 0.15 + TER, noFire: true, semTopo: opts.semTopo });
    return 0.15 + TER + hh;
  }

  buildSpecial(type, i, j, x, z, trees) {
    const T = THREE, r = this.rng, S = this.S;
    const loc = { x, z, zone: { x, z: z + 25 }, spawn: { x: x + 10, z: z + 37 + 3.5, ry: Math.PI / 2 } };
    this.locations[type] = loc;
    // lugares para entrar e pagar (os mesmos de Queres City, com nome terminado em 2)
    if (LUGARES.includes(type.replace(/\d+$/, ''))) {
      const chao = (mat) => { const um = mat.userData.uvm?.[0] || 8; const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, um), mat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g); };
      this.buildLugar(type.replace(/\d+$/, ''), x, z, chao, trees, type);
      return;
    }
    if (type === 'park') {
      const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 8), this.grassMat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g);
      const pond = new T.Mesh(new T.CylinderGeometry(9, 9, 0.34, 32), this.waterMat); pond.position.set(x + 6, 0.02, z - 6); S.add(pond);
      const borda = new T.Mesh(new T.TorusGeometry(9.1, 0.35, 6, 40), this.capMat); borda.rotation.x = -Math.PI / 2; borda.position.set(x + 6, 0.2, z - 6); S.add(borda);
      for (let k = 0; k < 22; k++) {
        const a = r() * Math.PI * 2, rr = 13 + r() * 10;
        trees.push([x + Math.cos(a) * rr, 0.16, z + Math.sin(a) * rr, 0.8 + r() * 0.6, r() < 0.3 ? 'pinho' : 'redonda']);
      }
      for (let k = 0; k < 4; k++) this.addBox(3, 0.5, 0.8, x - 12 + k * 6, 0.15, z + 14, this.woodMat);
      return;
    }
    if (type === 'plaza') {
      const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 8), this.plazaMat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(6, 6.5, 0.9, 32), this.concreteMat); base.position.set(x, 0.45, z); base.receiveShadow = true; S.add(base);
      const w = new T.Mesh(new T.CylinderGeometry(5.5, 5.5, 0.2, 32), this.waterMat); w.position.set(x, 0.9, z); S.add(w);
      const col = new T.Mesh(new T.CylinderGeometry(0.5, 0.8, 3.5, 16), this.concreteMat); col.position.set(x, 2, z); col.castShadow = true; S.add(col);
      const taca = new T.Mesh(new T.CylinderGeometry(1.8, 0.6, 0.5, 20), this.concreteMat); taca.position.set(x, 3.6, z); S.add(taca);
      this.addCollider(x - 5.6, x + 5.6, z - 5.6, z + 5.6, 0.9);
      this.addCollider(x - 0.7, x + 0.7, z - 0.7, z + 0.7, 3.8);
      this.fountain = { x, z };
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; trees.push([x + Math.cos(a) * 18, 0.16, z + Math.sin(a) * 18, 0.9, 'redonda']); }
      this.locations.spawn = { x, z: z + 12 };
      return;
    }
    if (type === 'stunt') {
      const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 8), this.concreteMat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g);
      const rm = new T.MeshStandardMaterial({ color: 0xff7043, roughness: 0.6 });
      const addRamp = (cx, cz, L, H, W, dirName) => {
        const m = new T.Mesh(makeWedge(L, H, W), rm);
        m.rotation.y = { px: 0, nx: Math.PI, pz: -Math.PI / 2, nz: Math.PI / 2 }[dirName];
        m.position.set(cx, 0.15, cz); m.castShadow = true; m.receiveShadow = true; S.add(m);
        const ax = dirName[1] === 'x';
        const hx = ax ? L / 2 : W / 2, hz = ax ? W / 2 : L / 2;
        this.grid.add({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, h: H + 0.15, y0: 0, ramp: true, axis: ax ? 'x' : 'z', dir: dirName[0] === 'p' ? 1 : -1, hMax: H, zone: 'earth' });
      };
      addRamp(x - 13, z - 8, 14, 4, 9, 'px');
      this.addBox(8, 4, 9, x, 0.15, z - 8, new T.MeshStandardMaterial({ color: 0x546e7a }));
      addRamp(x + 13, z - 8, 14, 4, 9, 'nx');
      addRamp(x - 15, z + 15, 10, 2.2, 7, 'nz');
      addRamp(x + 15, z + 15, 10, 2.2, 7, 'pz');
      const sign = this.makeSign('PISTA DE MANOBRAS', '#ff7043', '#fff', 14, 2.6); sign.position.set(x, 6, z - 14); S.add(sign);
      this.addBox(0.4, 5, 0.4, x - 6, 0.15, z - 14, this.concreteMat); this.addBox(0.4, 5, 0.4, x + 6, 0.15, z - 14, this.concreteMat);
      this.locations.stunt = loc;
      return;
    }
    if (type === 'rocket') {
      const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, 8), this.concreteMat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g);
      const pad = new T.Mesh(new T.CylinderGeometry(10, 11, 0.8, 32), new T.MeshStandardMaterial({ color: 0x546e7a, map: TX.concretoLiso() })); pad.position.set(x, 0.4, z - 6); pad.receiveShadow = true; S.add(pad);
      this.addCollider(x - 7.5, x + 7.5, z - 13.5, z + 1.5, 0.8);
      this.addBox(3, 30, 3, x - 9, 0.8, z - 6, new T.MeshStandardMaterial({ color: 0xd32f2f, metalness: 0.4 }));
      for (let k = 0; k < 5; k++) this.addBox(5, 0.4, 0.6, x - 6.5, 6 + k * 5, z - 6, new T.MeshStandardMaterial({ color: 0x9e9e9e }), false);
      this.earthRocket = makeRocket(); this.earthRocket.position.set(x, 0.8, z - 6); S.add(this.earthRocket);
      this.addCollider(x - 2.6, x + 2.6, z - 8.6, z - 3.4, 30);
      const sign = this.makeSign('CENTRO ESPACIAL', '#0d47a1', '#fff', 12, 2.4); sign.position.set(x + 12, 5, z + 6); S.add(sign);
      this.addBox(0.4, 4, 0.4, x + 7, 0.15, z + 6, this.concreteMat); this.addBox(0.4, 4, 0.4, x + 17, 0.15, z + 6, this.concreteMat);
      const tank = new T.Mesh(new T.CylinderGeometry(2, 2, 3, 20), new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.4 })); tank.position.set(x + 10, 1.65, z - 4); S.add(tank);
      this.addCollider(x + 8.4, x + 11.6, z - 5.6, z - 2.4, 3.1);
      this.locations.fuel = { x: x + 10, z: z - 0.5 };
      return;
    }
    // trabalhos, loja, concessionária e casa: prédio no fundo, área de começar na frente
    const pal = { pizzeria: 0xffe0b2, taxi: 0xfff176, fire: 0xef9a9a, garbage: 0xa5d6a7, moving: 0x90caf9, shop: 0xe1bee7, dealer: 0xeceff1, home: 0xffccbc, hospital: 0xfafafa, police: 0x90caf9 };
    const h0 = type === 'home' ? 8 : type === 'hospital' ? 16 : 12;
    const h = this.predioDeTrabalho(type, x, z, h0, pal[type], type === 'hospital' || type === 'dealer' ? 'concreto' : 'reboco') - 0.15;
    if (type === 'home') this.moveisDaCasa(x, z - 10);
    if (type === 'dealer') {
      for (let k = 0; k < 3; k++) { const p = new T.Mesh(new T.CylinderGeometry(3, 3, 0.3, 24), this.whiteMat); p.position.set(x - 14 + k * 14, 0.3, z + 12); S.add(p); }
    }
    if (type === 'hospital') {
      const hp = new T.Mesh(new T.CylinderGeometry(7, 7, 0.1, 32), new T.MeshStandardMaterial({ color: 0x37474f })); hp.position.set(x, h + 0.2, z - 10); S.add(hp);
      const H = this.makeSign('H', '#37474f', '#ffeb3b', 6, 6); H.rotation.x = -Math.PI / 2; H.position.set(x, h + 0.27, z - 10); S.add(H);
      this.locations.helipad = { x, z: z - 10, y: h + 0.15 };
    }
    if (type === 'garbage') {
      for (let k = 0; k < 3; k++) this.addBox(3, 1.6, 2, x - 15 + k * 4, 0.15, z + 9, new T.MeshStandardMaterial({ color: 0x2e7d32 }));
    }
    for (const sx of [-17, 17]) trees.push([x + sx, 0.16, z + 18, 0.9, 'redonda']);
  }

  // ------------------------------------------------ Lugares para entrar e pagar (Queres City)
  // Prédio oco com porta: paredes com fachada por fora e pintura lisa por dentro, teto e uma catraca na porta
  // (a catraca é uma colisão que o jogo abre quando a pessoa paga). Devolve os limites de dentro.
  salao(x, zc, w, d, h, fachada, pintura, portaW = 5, comCatraca = true) {
    const T = THREE, S = this.S, y0 = 0.15, t = 0.5;
    const z0 = zc - d / 2, z1 = zc + d / 2, x0 = x - w / 2, x1 = x + w / 2;
    const uvF = [8, 8];
    const parede = (pw, ph, pd, cx, py, cz) => this.bbox(pw, ph, pd, cx, py, cz, fachada, true, 0, uvF);
    parede(w, h, t, x, y0, z0);                     // fundo
    parede(t, h, d, x0, y0, zc); parede(t, h, d, x1, y0, zc); // lados
    const lado = (w - portaW) / 2;
    parede(lado, h, t, x0 + lado / 2, y0, z1); parede(lado, h, t, x1 - lado / 2, y0, z1); // frente, com a porta no meio
    parede(portaW, h - 3.6, t, x, y0 + 3.6, z1);   // em cima da porta
    // pintura de dentro (sem colisão)
    const pin = (pw, ph, pd, cx, cz) => this.bbox(pw, ph, pd, cx, y0, cz, pintura);
    pin(w - 2 * t, h, 0.04, x, z0 + t / 2 + 0.03); pin(0.04, h, d - t, x0 + t / 2 + 0.03, zc); pin(0.04, h, d - t, x1 - t / 2 - 0.03, zc);
    pin(lado - t / 2, h, 0.04, x0 + lado / 2, z1 - t / 2 - 0.03); pin(lado - t / 2, h, 0.04, x1 - lado / 2, z1 - t / 2 - 0.03);
    // teto: não faz sombra (assim dentro fica claro), mas segura a câmera
    const teto = new T.Mesh(new T.BoxGeometry(w + 0.6, 0.35, d + 0.6), this.roofMat);
    teto.position.set(x, y0 + h + 0.175, zc); teto.receiveShadow = true; S.add(teto);
    const forro = new T.Mesh(new T.PlaneGeometry(w - 0.2, d - 0.2), pintura); forro.rotation.x = Math.PI / 2; forro.position.set(x, y0 + h - 0.01, zc); S.add(forro);
    this.addCollider(x0, x1, z0, z1, y0 + h + 0.35, y0 + h);
    let catraca = null;
    if (comCatraca) {
      const c = this.addCollider(x - portaW / 2, x + portaW / 2, z1 - 0.35, z1 + 0.35, y0 + 3.5, 0);
      const barra = new T.MeshStandardMaterial({ color: 0xe53935, emissive: 0xe53935, emissiveIntensity: 0.6 });
      const g = new T.Group();
      for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(portaW - 0.3, 0.12, 0.12), barra); b.position.set(0, 0.6 + k * 0.4, 0); g.add(b); }
      for (const sx of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.25, 1.4, 0.4), this.metalMat); p.position.set(sx * (portaW / 2 - 0.12), 0.7, 0); g.add(p); }
      g.position.set(x, y0, z1); S.add(g);
      catraca = { c, hAberta: -99, hFechada: c.h, grupo: g, barra, aberta: false };
    }
    const porta = { x, z: z1, fundo: z0 + t, lugar: null };
    this.portas.push(porta);
    return { x0: x0 + t, x1: x1 - t, z0: z0 + t, z1: z1 - t, porta, catraca };
  }
  // A catraca do lugar abre (pagou) ou fecha. Só neste aparelho: cada um paga a sua entrada.
  catraca(lugar, aberta) {
    const k = this.lugares[lugar] && this.lugares[lugar].catraca;
    if (!k || k.aberta === aberta) return;
    k.aberta = aberta; k.c.h = aberta ? k.hAberta : k.hFechada;
    k.grupo.children.forEach((b, i) => { if (i < 3) b.visible = !aberta; });
    k.barra.color.set(aberta ? 0x43a047 : 0xe53935); k.barra.emissive.set(aberta ? 0x43a047 : 0xe53935);
  }
  // Piscina com nível de água próprio (o mar continua sendo o isWater)
  poolAt(x, z) {
    for (const p of this.pools) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p;
    return null;
  }

  buildLugar(type, x, z, chao, trees, id = type) {
    const cena = this.S, grupo = new THREE.Group();
    this.S = grupo;
    try { return this.montarLugar(type, x, z, chao, trees, id); }
    finally { this.S = cena; cena.add(grupo); if (this.lugares[id]) this.lugares[id].grupo = grupo; }
  }

  // Material de cor lisa, um só por cor: as peças da mesma cor viram um desenho só (o celular agradece)
  corLisa(c, e = 0) {
    const k = c + ':' + e; this._cores = this._cores || {};
    return this._cores[k] || (this._cores[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: e ? c : 0, emissiveIntensity: e }));
  }

  montarLugar(type, x, z, chao, trees, id) {
    const T = THREE, S = this.S, r = this.rng;
    const pinta = (c) => this.corLisa(c);
    const caixa = (w, h, d, cx, y, cz, mat, col = true) => this.bbox(w, h, d, cx, y, cz, mat, col);
    const L = { type, id, zones: {} };
    this.lugares[id] = L;

    if (type === 'arcade') {
      // Fliperama com parquinho: 5 videogames, balcão de prêmios, escorregador, cama elástica e piscina de bolinhas
      const s = this.salao(x, z - 5, 44, 30, 7, this.matFachada('reboco', 0x5e35b1), pinta(0x311b92), 5);
      Object.assign(L, s); if (s.catraca) s.porta.lugar = id;
      caixa(43, 0.04, 29, x, 0.15, z - 5, pinta(0x1a1040), false);
      this.placa('FLIPERAMA', '#6a1b9a', '#ffeb3b', x, 7.2, z + 10.3, 0, 12, 2.6);
      L.zones.entrada = { x, z: z + 13 };
      // 5 máquinas encostadas no fundo
      const cores = [0xe53935, 0x1e88e5, 0x43a047, 0xfb8c00, 0xab47bc];
      L.maquinas = [];
      for (let i = 0; i < 5; i++) {
        const cx = x - 19 + i * 4.2, cz = z - 18.6;
        caixa(1.6, 2.5, 1.1, cx, 0.15, cz, pinta(cores[i]));
        caixa(1.7, 0.35, 1.2, cx, 2.65, cz, pinta(0x212121), false);
        caixa(1.2, 0.12, 0.5, cx, 1.15, cz + 0.75, pinta(0x212121), false);
        const tela = new T.Mesh(new T.PlaneGeometry(1.2, 0.95), new T.MeshBasicMaterial({ color: 0x000000 }));
        tela.position.set(cx, 1.95, cz + 0.56); S.add(tela);
        L.maquinas.push({ x: cx, z: cz, tela, zona: { x: cx, z: cz + 2.4 } });
      }
      // balcão de prêmios na parede da esquerda, perto da porta
      caixa(1.3, 1.1, 7, x - 20.2, 0.15, z + 3, pinta(0xffb300));
      caixa(0.2, 2.2, 7, x - 21.0, 1.25, z + 3, pinta(0xff7043), false);
      L.zones.premios = { x: x - 17.6, z: z + 3 };
      // escorregador: escada, plataforma e rampa
      caixa(3, 2.22, 3, x + 18, 0.15, z - 15, pinta(0x29b6f6));
      [0.45, 0.9, 1.35, 1.8].forEach((hh, k) => caixa(3, hh, 0.9, x + 18, 0.15, z - 9.4 - k * 0.9, pinta(0xffee58)));
      const rampa = new T.Mesh(makeWedge(8, 2.2, 1.8), pinta(0xff4081)); rampa.position.set(x + 12.5, 0.15, z - 15); rampa.castShadow = true; S.add(rampa);
      this.grid.add({ x0: x + 8.5, x1: x + 16.5, z0: z - 15.9, z1: z - 14.1, h: 2.35, y0: 0, ramp: true, axis: 'x', dir: 1, hMax: 2.2 });
      L.rampa = { x0: x + 8.5, x1: x + 16.5, z0: z - 15.9, z1: z - 14.1 };
      // cama elástica
      const cama = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 0.5, 28), pinta(0x1565c0)); cama.position.set(x + 15, 0.4, z - 3); S.add(cama);
      const lona = new T.Mesh(new T.CircleGeometry(1.8, 28), pinta(0x212121)); lona.rotation.x = -Math.PI / 2; lona.position.set(x + 15, 0.66, z - 3); S.add(lona);
      this.addCollider(x + 13.4, x + 16.6, z - 4.6, z - 1.4, 0.65);
      L.cama = { x: x + 15, z: z - 3, r: 1.8, y: 0.65 };
      // piscina de bolinhas (as bolinhas o jogo coloca)
      const borda = pinta(0x26a69a);
      caixa(7, 0.95, 0.4, x + 5, 0.15, z - 0.2, borda); caixa(7, 0.95, 0.4, x + 5, 0.15, z + 6.2, borda);
      caixa(0.4, 0.95, 6, x + 1.7, 0.15, z + 3, borda); caixa(0.4, 0.95, 6, x + 8.3, 0.15, z + 3, borda);
      L.bolinhas = { x0: x + 2.2, x1: x + 7.8, z0: z + 0.3, z1: z + 5.7 };
      return true;
    }

    if (type === 'shopping') {
      // Shopping com três lojas (moda, chapelaria, acessórios) e manequins
      const s = this.salao(x, z - 6, 48, 36, 7.5, this.matFachada('vidro', 0xb3e5fc), pinta(0xfafafa), 7, false);
      Object.assign(L, s); if (s.catraca) s.porta.lugar = id;
      this.bbox(47, 0.04, 35, x, 0.15, z - 6, this.plazaMat, false, 0, [8, 8]);
      this.placa(NOMES_SHOPPING[id] || 'SHOPPING', '#00838f', '#ffffff', x, 7.5, z + 12.3, 0, 14, 2.6);
      L.zones.entrada = { x, z: z + 15 };
      L.lojas = [];
      const lojas = [['moda', 'MODA RADICAL', '#e91e63', x - 15], ['chapelaria', 'CHAPELARIA', '#6d4c41', x], ['acessorios', 'ACESSÓRIOS', '#7b1fa2', x + 15]];
      for (const [id, nome, cor, sx] of lojas) {
        caixa(9, 0.04, 6, sx, 0.16, z - 20.5, pinta(new T.Color(cor).getHex()), false);
        caixa(7, 1.1, 1.2, sx, 0.15, z - 17.6, pinta(0xffffff));
        caixa(7.2, 0.15, 1.4, sx, 1.25, z - 17.6, pinta(new T.Color(cor).getHex()), false);
        this.placa(nome, cor, '#ffffff', sx, 4.6, z - 23.2, 0, 8, 1.6);
        L.lojas.push({ id, nome, x: sx, z: z - 17.6, zona: { x: sx, z: z - 15 }, manequins: [{ x: sx - 3, z: z - 21 }, { x: sx + 3, z: z - 21 }] });
      }
      // armário: com E ou a mãozinha, mostra tudo o que a pessoa já tem para vestir
      const ax = x - 22.6, az = z + 4;
      caixa(1.4, 3.2, 3.4, ax, 0.15, az, pinta(0x8d6e63));
      for (const sz of [-0.82, 0.82]) caixa(0.06, 2.8, 1.55, ax + 0.72, 0.35, az + sz, pinta(0xbcaaa4), false);
      for (const sz of [-0.14, 0.14]) caixa(0.08, 0.45, 0.08, ax + 0.78, 1.6, az + sz, pinta(0xffd54f), false);
      L.zones.armario = { x: ax + 3, z: az };
      // praça de alimentação: bancos e vasos
      for (const sx of [-12, 12]) { caixa(4, 0.5, 1, x + sx, 0.15, z + 2, this.woodMat); trees.push([x + sx, 0.16, z - 4, 0.6, 'redonda']); }
      return true;
    }

    if (type === 'clube') {
      // Clube da dança: pista com luz, globo espelhado e cabine do DJ
      const s = this.salao(x, z - 6, 40, 30, 7, this.matFachada('reboco', 0xec407a), pinta(0x1a0e2e), 5);
      Object.assign(L, s); if (s.catraca) s.porta.lugar = id;
      caixa(39, 0.04, 29, x, 0.15, z - 6, pinta(0x120a20), false);
      this.placa('CLUBE DA DANÇA', '#ad1457', '#fff59d', x, 7.2, z + 9.3, 0, 12, 2.4);
      L.zones.entrada = { x, z: z + 12 };
      const pista = new T.InstancedMesh(new T.BoxGeometry(1.9, 0.06, 1.9), new T.MeshBasicMaterial({ color: 0xffffff }), 36);
      const m = new T.Matrix4(), cor = new T.Color();
      for (let i = 0; i < 36; i++) { m.makeTranslation(x - 5 + (i % 6) * 2, 0.19, z - 13 + Math.floor(i / 6) * 2); pista.setMatrixAt(i, m); pista.setColorAt(i, cor.setHSL(i / 36, 0.8, 0.5)); }
      S.add(pista); L.pista = pista; L.zones.pista = { x, z: z - 8 };
      const globo = new T.Mesh(new T.IcosahedronGeometry(0.8, 1), new T.MeshStandardMaterial({ color: 0xeeeeee, metalness: 1, roughness: 0.15, flatShading: true }));
      globo.position.set(x, 6.2, z - 8); S.add(globo); L.globo = globo;
      L.feixes = [];
      for (let k = 0; k < 4; k++) {
        const f = new T.Mesh(new T.ConeGeometry(1.6, 6, 16, 1, true), new T.MeshBasicMaterial({ color: [0xff4081, 0x00e5ff, 0xffea00, 0x76ff03][k], transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }));
        f.position.set(x + (k < 2 ? -9 : 9), 3.4, z + (k % 2 ? -2 : -16)); S.add(f); L.feixes.push(f);
      }
      caixa(6, 1.2, 1.6, x, 0.15, z - 18.5, pinta(0x263238));
      for (const sx of [-1, 1]) caixa(1.6, 2.6, 1.4, x + sx * 6.5, 0.15, z - 19, pinta(0x111111));
      return true;
    }

    if (type === 'aquatico') {
      // Clube Aquático: piscina elevada (com escadinha), trampolim, espreguiçadeiras e guarda-sóis
      chao(this.plazaMat);
      const cerca = pinta(0xeceff1);
      caixa(52, 1.6, 0.3, x, 0.15, z - 26, cerca); caixa(0.3, 1.6, 52, x - 26, 0.15, z, cerca); caixa(0.3, 1.6, 52, x + 26, 0.15, z, cerca);
      caixa(24, 1.6, 0.3, x - 14, 0.15, z + 26, cerca); caixa(24, 1.6, 0.3, x + 14, 0.15, z + 26, cerca);
      const c = this.addCollider(x - 2, x + 2, z + 25.65, z + 26.35, 1.75, 0);
      const barra = new T.MeshStandardMaterial({ color: 0xe53935, emissive: 0xe53935, emissiveIntensity: 0.6 });
      const g = new T.Group(); for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(3.7, 0.12, 0.12), barra); b.position.set(0, 0.5 + k * 0.4, 0); g.add(b); }
      g.position.set(x, 0.15, z + 26); S.add(g);
      L.catraca = { c, hAberta: -99, hFechada: c.h, grupo: g, barra, aberta: false };
      this.portas.push({ x, z: z + 26, fundo: z - 24, lugar: id });
      this.placa('CLUBE AQUÁTICO', '#0277bd', '#ffffff', x, 3.4, z + 26.3, 0, 10, 2);
      for (const sx of [-1.95, 1.95]) caixa(0.3, 3, 0.3, x + sx, 0.15, z + 26, this.poleMat, false);
      L.zones.entrada = { x, z: z + 29 };
      // piscina: dentro de x-12..x+12, z-14..z; paredes até 1,55 m; água em 1,35 m
      const azul = pinta(0x4fc3f7), borda = this.capMat;
      caixa(25.2, 1.4, 0.6, x, 0.15, z - 14.3, borda); caixa(25.2, 1.4, 0.6, x, 0.15, z + 0.3, borda);
      caixa(0.6, 1.4, 14, x - 12.3, 0.15, z - 7, borda); caixa(0.6, 1.4, 14, x + 12.3, 0.15, z - 7, borda);
      caixa(24, 0.25, 14, x, 0.15, z - 7, azul);
      const agua = new T.Mesh(new T.PlaneGeometry(24, 14), this.waterMat); agua.rotation.x = -Math.PI / 2; agua.position.set(x, 1.35, z - 7); S.add(agua);
      this.pools.push({ x0: x - 12, x1: x + 12, z0: z - 14, z1: z, level: 1.35 });
      // escadinha de fora (frente) e de dentro, para entrar e sair
      [1.3, 0.9, 0.45].forEach((hh, k) => caixa(3, hh, 0.8, x, 0.15, z + 1.0 + k * 0.8, borda));
      [1.4, 1.1, 0.75].forEach((hh, k) => caixa(3, hh, 0.8, x, 0.15, z - 0.4 - k * 0.8, azul));
      // trampolim no fundo, com escada por trás
      [0.45, 0.9, 1.35, 1.8].forEach((hh, k) => caixa(1.6, hh, 0.8, x, 0.15, z - 17.6 + k * 0.8, borda));
      caixa(1.1, 0.15, 3.4, x, 1.85, z - 13.1, pinta(0xffffff), true);
      L.trampolim = { x, z: z - 11.6 };
      // espreguiçadeiras e guarda-sóis dos lados
      for (const sz of [-10, -4, 2]) for (const sx of [-1, 1]) {
        const ex = x + sx * 19, ez = z + sz;
        caixa(1.2, 0.35, 2.4, ex, 0.15, ez, pinta(0xffffff));
        const pau = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.6, 8), this.poleMat); pau.position.set(ex + sx * 1.4, 1.45, ez); S.add(pau);
        const sol = new T.Mesh(new T.ConeGeometry(1.6, 0.6, 10), pinta([0xff7043, 0x29b6f6, 0xffee58][(sz + 10) / 6])); sol.position.set(ex + sx * 1.4, 2.9, ez); sol.castShadow = true; S.add(sol);
      }
      for (const sx of [-20, 20]) trees.push([x + sx, 0.16, z + 18, 0.8, 'redonda']);
      return true;
    }

    if (type === 'cinema') {
      // Cinema por dentro: telão, poltronas e catraca (a fachada com o letreiro continua igual)
      const parede = this.matFachada('concreto', 0x9575cd);
      const s = this.salao(x, z - 10, 40, 26, 14, parede, pinta(0x1a1a2e), 5);
      Object.assign(L, s); if (s.catraca) s.porta.lugar = id;
      caixa(39, 0.04, 25, x, 0.15, z - 10, pinta(0x3e2723), false);
      const [label, bg, fg] = SIGNS.cinema;
      const letreiro = this.makeSign(label, bg, fg, 16, 3.4); letreiro.position.set(x, 9.5, z + 3.3); S.add(letreiro);
      const lamp = new T.MeshStandardMaterial({ color: 0xfff59d, emissive: 0xffd54f, emissiveIntensity: 0.6 });
      for (let k = 0; k < 18; k++) { const b = new T.Mesh(new T.SphereGeometry(0.14, 6, 4), lamp); b.position.set(x - 8.2 + k * 0.96, 11.3, z + 3.4); S.add(b); const b2 = b.clone(); b2.position.y = 7.7; S.add(b2); }
      L.zones.entrada = { x, z: z + 6 };
      // telão no fundo
      caixa(19, 11, 0.2, x, 1.2, z - 22.6, pinta(0x111111), false);
      const tela = new T.Mesh(new T.PlaneGeometry(17.6, 9.9), new T.MeshBasicMaterial({ color: 0x000000 }));
      tela.position.set(x, 6.4, z - 22.45); S.add(tela); L.tela = tela;
      // poltronas em fileiras (corredor no meio)
      const vermelho = pinta(0xc62828);
      for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) {
        const cz = z - 15 + k * 3, cx = x + sx * 8;
        caixa(12, 0.6, 1.0, cx, 0.15, cz, vermelho);
        caixa(12, 0.8, 0.2, cx, 0.75, cz + 0.45, vermelho, false);
      }
      L.zones.sentar = { x: x + 15, z: z - 1 }; // no canto, perto da porta: a etiqueta não tapa o telão
      L.assento = { x: x - 2.5, y: 0.75, z: z - 6 };
      for (const sx of [-17, 17]) trees.push([x + sx, 0.16, z + 18, 0.9, 'redonda']);
      return true;
    }
    return false;
  }

  // ------------------------------------------------ Queres City: lugares especiais
  buildSpecialQueres(type, i, j, x, z, trees) {
    const T = THREE, r = this.rng, S = this.S;
    const loc = { x, z, zone: { x, z: z + 25 }, spawn: { x: x + 10, z: z + 37 + 3.5, ry: Math.PI / 2 }, city: 'queres' };
    this.locations[type] = loc;
    const chao = (mat) => { const um = mat.userData.uvm?.[0] || 8; const g = new T.Mesh(boxUV(new T.BoxGeometry(52, 0.32, 52), 52, 0.32, 52, um), mat); g.position.set(x, 0, z); g.receiveShadow = true; S.add(g); };
    if (LUGARES.includes(type.replace(/\d+$/, '')) && this.buildLugar(type.replace(/\d+$/, ''), x, z, chao, trees, type)) return;
    if (type === 'qplaza') {
      // Praça Central com chafariz de dois andares e a Prefeitura com torre do relógio (lá ficam as missões)
      chao(this.plazaMat);
      const base = new T.Mesh(new T.CylinderGeometry(7, 7.5, 0.9, 40), this.concreteMat); base.position.set(x, 0.45, z + 8); S.add(base);
      const w = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 0.2, 40), this.waterMat); w.position.set(x, 0.9, z + 8); S.add(w);
      for (const [rr, y] of [[2.6, 2.4], [1.4, 3.9]]) { const t = new T.Mesh(new T.CylinderGeometry(rr, rr * 0.4, 0.45, 24), this.concreteMat); t.position.set(x, y, z + 8); t.castShadow = true; S.add(t); }
      const col = new T.Mesh(new T.CylinderGeometry(0.4, 0.7, 4.2, 12), this.concreteMat); col.position.set(x, 2.1, z + 8); S.add(col);
      this.addCollider(x - 6.6, x + 6.6, z + 1.4, z + 14.6, 0.9); this.addCollider(x - 0.7, x + 0.7, z + 7.3, z + 8.7, 4.4);
      const prefeitura = this.matFachada('reboco', 0xfff8e1);
      this.addTower(34, 12, 12, x, z - 18, prefeitura, { noFire: true, semTopo: true, semLojas: true });
      this.addTower(7, 32, 7, x, z - 18, prefeitura, { noFire: true, semTopo: true, semLojas: true });
      const telh = new T.Mesh(telhadoPiramide(8, 6), this.matTelha('verde')); telh.position.set(x, 32.15 + 0.9, z - 18); telh.castShadow = true; S.add(telh);
      // relógio que mostra a hora do jogo
      this.relogio = { tex: TX.relogio(), ultimo: -1 };
      for (let k = 0; k < 4; k++) {
        const f = new T.Mesh(new T.CircleGeometry(2.4, 32), new T.MeshStandardMaterial({ map: this.relogio.tex, emissive: 0xfff3c4, emissiveMap: this.relogio.tex, emissiveIntensity: 0.25 }));
        const a = k * Math.PI / 2; f.position.set(x + Math.sin(a) * 3.56, 26, z - 18 + Math.cos(a) * 3.56); f.rotation.y = a; S.add(f);
      }
      this.placa('PREFEITURA', '#1b5e20', '#fff8e1', x, 9.6, z - 10.75, 0, 14, 2.4);
      this.bbox(3.4, 4, 0.2, x, 0.15, z - 11.95, this.doorMat);
      for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) this.bbox(0.9, 11, 0.9, x + sx * (5 + k * 4.5), 0.15, z - 11.4, this.capMat);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; trees.push([x + Math.cos(a) * 19, 0.16, z + 8 + Math.sin(a) * 14, 0.9, 'redonda']); }
      for (const sx of [-1, 1]) this.addBox(3, 0.5, 0.8, x + sx * 12, 0.15, z + 20, this.woodMat);
      this.locations.cityhall = { x, z: z - 18, zone: { x, z: z - 8.5 }, city: 'queres' };
      this.fountainQueres = { x, z: z + 8 };
      return;
    }
    if (type === 'qpark') {
      // parque com lago e roda-gigante
      chao(this.grassMat);
      const lago = new T.Mesh(new T.CylinderGeometry(10, 10, 0.34, 40), this.waterMat); lago.scale.set(1.3, 1, 0.8); lago.position.set(x - 8, 0.02, z + 10); S.add(lago);
      const rg = new T.Group(); rg.position.set(x + 10, 0, z - 10); S.add(rg);
      const branco = new T.MeshStandardMaterial({ color: 0xf5f5f5, metalness: 0.4, roughness: 0.4 });
      for (const sx of [-1.6, 1.6]) for (const a of [-0.35, 0.35]) { const p = new T.Mesh(new T.CylinderGeometry(0.25, 0.35, 16.5, 8), branco); p.position.set(sx, 8.25 * Math.cos(a), 8.25 * Math.sin(a)); p.rotation.x = -a; p.castShadow = true; rg.add(p); }
      const roda = new T.Group(); roda.position.set(0, 15.5, 0); rg.add(roda);
      const aro = new T.Mesh(new T.TorusGeometry(12, 0.25, 8, 48), branco); aro.rotation.y = Math.PI / 2; roda.add(aro);
      const aro2 = aro.clone(); aro2.position.x = 1.2; roda.add(aro2); aro.position.x = -1.2;
      const cabs = [];
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        const raio = new T.Mesh(new T.BoxGeometry(0.15, 12, 0.15), branco); raio.position.set(0, Math.sin(a) * 6, Math.cos(a) * 6); raio.rotation.x = Math.PI / 2 - a; roda.add(raio);
        const piv = new T.Group(); piv.position.set(0, Math.sin(a) * 12, Math.cos(a) * 12); roda.add(piv);
        const cab = new T.Mesh(new T.BoxGeometry(1.8, 1.6, 1.6), new T.MeshStandardMaterial({ color: new T.Color().setHSL(k / 12, 0.75, 0.55), roughness: 0.5 }));
        cab.position.y = -1.1; cab.castShadow = true; piv.add(cab); cabs.push(piv);
      }
      this.animados.push((dt, t) => { roda.rotation.x = t * 0.08; for (const p of cabs) p.rotation.x = -roda.rotation.x; });
      this.addCollider(x + 7, x + 13, z - 17, z - 3, 16);
      for (let k = 0; k < 16; k++) { const a = r() * Math.PI * 2, rr = 16 + r() * 8; trees.push([x + Math.cos(a) * rr, 0.16, z + Math.sin(a) * rr, 0.8 + r() * 0.5, 'redonda']); }
      for (let k = 0; k < 3; k++) this.addBox(3, 0.5, 0.8, x - 16 + k * 6, 0.15, z - 4, this.woodMat);
      return;
    }
    if (type === 'stadium') {
      // estádio de futebol (missão Gol de Placa)
      chao(this.concreteMat);
      const campo = new T.Mesh(new T.PlaneGeometry(40, 26), new T.MeshStandardMaterial({ map: TX.campoFutebol(), roughness: 0.95 }));
      campo.rotation.x = -Math.PI / 2; campo.position.set(x, 0.17, z); campo.receiveShadow = true; S.add(campo);
      const cad = new T.MeshStandardMaterial({ map: TX.arquibancada(), roughness: 0.8 });
      for (const sz of [-1, 1]) for (let k = 0; k < 4; k++) {
        this.bbox(46, 1.0, 1.6, x, 0.15 + k * 1.0, z + sz * (15.5 + k * 1.6), cad, false, 0, [8, 4]);
        this.addCollider(x - 23, x + 23, z + sz * (15.5 + k * 1.6) - 0.8, z + sz * (15.5 + k * 1.6) + 0.8, 0.15 + (k + 1) * 1.0);
      }
      for (const sx of [-1, 1]) {
        // gol: travessão e traves brancas (a rede é uma caixa leve, para a bola não atravessar)
        const gx = x + sx * 20.6;
        this.bbox(0.15, 2.4, 0.15, gx, 0.17, z - 3.66, this.whiteMat, true); this.bbox(0.15, 2.4, 0.15, gx, 0.17, z + 3.66, this.whiteMat, true);
        this.bbox(0.15, 0.15, 7.5, gx, 2.5, z, this.whiteMat);
        const rede = new T.Mesh(new T.BoxGeometry(1.8, 2.4, 7.3), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, roughness: 1, depthWrite: false })); rede.position.set(gx + sx * 0.9, 1.4, z); S.add(rede);
        this.addCollider(gx + sx * 1.75 - 0.1, gx + sx * 1.75 + 0.1, z - 3.7, z + 3.7, 2.6); // fundo da rede
        for (const sz of [-1, 1]) {
          const tor = new T.Mesh(new T.CylinderGeometry(0.25, 0.35, 18, 8), this.metalMat); tor.position.set(x + sx * 25, 9, z + sz * 25); S.add(tor);
          this.bbox(3, 1.6, 0.6, x + sx * 25, 18, z + sz * 25, this.bulbMat);
        }
      }
      this.placa('ESTÁDIO QUERES', '#1b5e20', '#ffffff', x, 8, z - 22.5, 0, 14, 2.4);
      this.locations.stadium = { x, z, zone: { x: x - 14, z: z + 13 }, goals: [{ x: x - 20.7, z, dir: -1 }, { x: x + 20.7, z, dir: 1 }], city: 'queres' };
      return;
    }
    if (type === 'construction') {
      // canteiro de obras: tapume, guindaste, prédio que cresce (emprego de Construtor) e depósito de materiais
      chao(new T.MeshStandardMaterial({ map: TX.terraBatida(), roughness: 1 }));
      const tap = new T.MeshStandardMaterial({ map: TX.tapume(), roughness: 0.8 });
      for (const [w, d, ox, oz] of [[50, 0.2, 0, -25], [50, 0.2, 0, 25], [0.2, 50, -25, 0], [0.2, 50, 25, 0]]) {
        if (oz === 25) { this.bbox(19, 2.4, 0.2, x - 15.5, 0.15, z + 25, tap, true, 0, [8, 2.4]); this.bbox(19, 2.4, 0.2, x + 15.5, 0.15, z + 25, tap, true, 0, [8, 2.4]); continue; }
        this.bbox(w, 2.4, d, x + ox, 0.15, z + oz, tap, true, 0, [8, 2.4]);
      }
      // guindaste
      const am = new T.MeshStandardMaterial({ map: TX.trelica(), color: 0xffc107, roughness: 0.6, transparent: true, alphaTest: 0.4, side: T.DoubleSide });
      this.bbox(2, 34, 2, x - 18, 0.15, z - 18, am, true, 0, [2, 2]);
      this.bbox(28, 1.4, 1.4, x - 8, 34, z - 18, am, false, 0, [1.4, 1.4]);
      this.bbox(6, 2, 2, x - 24, 32.5, z - 18, this.concreteMat);
      const cabo = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 14, 4), this.poleMat); cabo.position.set(x + 2, 27, z - 18); S.add(cabo);
      // prédio em construção: andares que aparecem um a um
      const obra = new T.Group(); obra.position.set(x + 4, 0.15, z - 4); S.add(obra);
      const pilar = new T.BoxGeometry(0.6, 3.2, 0.6), laje = new T.BoxGeometry(20, 0.4, 16);
      const andares = [];
      for (let k = 0; k < 6; k++) {
        const a = new T.Group(); a.position.y = k * 3.6;
        const l = new T.Mesh(laje, this.concreteMat); l.position.y = 3.4; l.castShadow = l.receiveShadow = true; a.add(l);
        for (const px of [-9.5, 0, 9.5]) for (const pz of [-7.5, 7.5]) { const p = new T.Mesh(pilar, this.concreteMat); p.position.set(px, 1.6, pz); p.castShadow = true; a.add(p); }
        a.visible = k < 2; obra.add(a); andares.push(a);
      }
      this.obra = { andares, prontos: 2, x: x + 4, z: z - 4 };
      this.addCollider(x - 6, x + 14, z - 12, z + 4, 0.6);
      // depósito com paletes de tijolos
      for (let k = 0; k < 3; k++) this.bbox(1.6, 0.9, 1.6, x - 18 + k * 2.2, 0.15, z + 16, this.woodMat);
      this.locations.construction.zone = { x, z: z + 29 };
      this.locations.deposito = { x: x - 16, z: z + 14 };
      this.locations.obraEntrega = { x: x + 4, z: z + 6 };
      return;
    }
    if (type === 'flowers') {
      // floricultura: estufa de vidro e canteiros
      chao(this.grassMat);
      const vidro = new T.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1, envMap: this.envDe('dia') });
      const estufa = new T.Mesh(new T.BoxGeometry(24, 6, 14), vidro); estufa.position.set(x, 3.15, z - 12); S.add(estufa);
      const teto = new T.Mesh(new T.CylinderGeometry(7, 7, 24, 16, 1, true, 0, Math.PI), vidro); teto.rotation.z = Math.PI / 2; teto.position.set(x, 6.15, z - 12); S.add(teto);
      this.addCollider(x - 12, x + 12, z - 19, z - 5, 9);
      const [label, bg, fg] = SIGNS.flowers; this.placa(label, bg, fg, x, 4.5, z - 4.9, 0, 10, 2);
      for (let k = 0; k < 10; k++) { const p = new T.Mesh(new T.SphereGeometry(0.7, 8, 6), new T.MeshStandardMaterial({ color: new T.Color().setHSL(r(), 0.8, 0.6) })); p.position.set(x - 10 + k * 2.2, 1.0, z - 12); S.add(p); }
      for (let k = 0; k < 6; k++) trees.push([x - 20 + k * 8, 0.16, z + 18, 0.7, 'redonda']);
      return;
    }
    if (type === 'market') {
      // mercado municipal: galpão com telhado em arco e bancas de frutas
      chao(this.sidewalkTijolo);
      const parede = this.matFachada('tijolo', 0xffffff, 1);
      this.salao(x, z - 8, 40, 26, 8, parede, new T.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.85, emissive: 0xfff3e0, emissiveIntensity: 0.3 }), 5, false);
      this.bbox(39, 0.04, 25, x, 0.15, z - 8, this.sidewalkTijolo, false);
      for (let k = 0; k < 3; k++) { const bx = x - 12 + k * 12; this.bbox(6, 0.9, 2.4, bx, 0.15, z - 12, this.woodMat, true); const cx = new T.Mesh(new T.BoxGeometry(5.6, 0.3, 2), new T.MeshStandardMaterial({ color: [0xff7043, 0x8bc34a, 0xffeb3b][k] })); cx.position.set(bx, 1.2, z - 12); S.add(cx); }
      const telhaArco = TX.telhas('cinza').clone(); telhaArco.needsUpdate = true; telhaArco.repeat.set(13 * Math.PI / 2, 40 / 2);
      const arco = new T.Mesh(new T.CylinderGeometry(13, 13, 40, 24, 1, false, 0, Math.PI), new T.MeshStandardMaterial({ map: telhaArco, roughness: 0.85, side: T.DoubleSide })); arco.rotation.z = Math.PI / 2; arco.scale.set(1, 1, 0.55); arco.position.set(x, 8.15, z - 8); arco.castShadow = true; S.add(arco);
      const [label, bg, fg] = SIGNS.market; this.placa(label, bg, fg, x, 6, z + 5.32, 0, 14, 2.2);
      for (let k = 0; k < 4; k++) {
        const bx = x - 15 + k * 10;
        this.bbox(6, 0.9, 2.4, bx, 0.15, z + 14, this.woodMat, true);
        const tol = new T.Mesh(new T.BoxGeometry(6.4, 0.15, 3), new T.MeshStandardMaterial({ color: [0xe53935, 0xfdd835, 0x43a047, 0xfb8c00][k] })); tol.position.set(bx, 3.2, z + 14); S.add(tol);
        for (const sx of [-2.9, 2.9]) this.bbox(0.12, 3.1, 0.12, bx + sx, 0.15, z + 15.3, this.poleMat);
        for (let q = 0; q < 10; q++) { const f = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), new T.MeshStandardMaterial({ color: [0xff7043, 0xffeb3b, 0x8bc34a, 0xe53935, 0x7b1fa2][q % 5] })); f.position.set(bx - 2.5 + q * 0.55, 1.2, z + 14 + (q % 2) * 0.4 - 0.2); S.add(f); }
      }
      this.locations.market = { ...loc, zone: { x, z: z + 25 }, drop: { x: x + 8, z: z + 22 } };
      return;
    }
    if (type === 'museum') {
      // museu com colunas e escadaria
      chao(this.plazaMat);
      const pedra = this.matFachada('concreto', 0xfff8e1, 1);
      this.salao(x, z - 12, 36, 22, 12, pedra, new T.MeshStandardMaterial({ color: 0xefebe9, roughness: 0.85, emissive: 0xefebe9, emissiveIntensity: 0.3 }), 4, false);
      this.bbox(35, 0.04, 21, x, 0.15, z - 12, this.capMat, false);
      // peças do museu em pedestais
      [[0xffb300, 'vaso'], [0x8d6e63, 'osso'], [0x90caf9, 'cristal'], [0xe0e0e0, 'busto']].forEach(([c, tipo], k) => {
        const px = x - 12 + k * 8, pz = z - 16;
        this.bbox(2, 1.2, 2, px, 0.15, pz, this.capMat, true);
        const m = new T.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: tipo === 'cristal' ? 0.3 : 0 });
        const g = tipo === 'vaso' ? new T.CylinderGeometry(0.35, 0.55, 1.2, 14) : tipo === 'osso' ? new T.TorusGeometry(0.6, 0.15, 8, 16, Math.PI) : tipo === 'cristal' ? new T.OctahedronGeometry(0.7) : new T.SphereGeometry(0.55, 14, 10);
        const o = new T.Mesh(g, m); o.position.set(px, 2.05, pz); o.castShadow = true; S.add(o);
      });
      for (let k = 0; k < 4; k++) this.bbox(30 - k * 1.2, 0.35, 2.2 - k * 0.4, x, 0.15 + k * 0.35, z + 0.6 - k * 0.2, this.capMat, true);
      for (let k = 0; k < 8; k++) { const c = new T.Mesh(new T.CylinderGeometry(0.6, 0.7, 10, 14), this.capMat); c.position.set(x - 14 + k * 4, 6.6, z - 0.4); c.castShadow = true; S.add(c); this.addCollider(x - 14.7 + k * 4, x - 13.3 + k * 4, z - 1.1, z + 0.3, 11.6); }
      const fr = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 36, 3), this.capMat); fr.rotation.z = Math.PI / 2; fr.rotation.x = Math.PI / 2; fr.scale.set(1, 1, 0.5); fr.position.set(x, 12.9, z - 0.6); fr.castShadow = true; S.add(fr);
      const [label, bg, fg] = SIGNS.museum; this.placa(label, bg, fg, x, 10.5, z + 0.85, 0, 8, 1.6);
      this.locations.museum = { ...loc, zone: { x, z: z + 8 } };
      return;
    }
    // os outros: prédio de trabalho padrão, com detalhes de cada um
    const cores = { bus: 0xb2ebf2, post: 0xfff59d, icecream: 0xf8bbd0 };
    const h = type === 'bus' ? 8 : 12;
    this.predioDeTrabalho(type, x, z, h, cores[type] || 0xffffff, 'reboco');
    if (type === 'bus') {
      // plataforma coberta
      const tet = new T.Mesh(new T.BoxGeometry(44, 0.3, 8), new T.MeshStandardMaterial({ color: 0x00838f, roughness: 0.5 })); tet.position.set(x, 5.2, z + 15); tet.castShadow = true; S.add(tet);
      for (let k = 0; k < 6; k++) this.bbox(0.3, 5, 0.3, x - 20 + k * 8, 0.15, z + 18.5, this.poleMat, true);
    }
    if (type === 'icecream') {
      // casquinha gigante no telhado
      const casq = new T.Mesh(new T.ConeGeometry(2.2, 6, 16), new T.MeshStandardMaterial({ color: 0xd7a560, roughness: 0.8 })); casq.rotation.x = Math.PI; casq.position.set(x, 12.15 + 3, z - 10); casq.castShadow = true; S.add(casq);
      [0xf48fb1, 0xfff59d, 0x8d6e63].forEach((c, k) => { const b = new T.Mesh(new T.SphereGeometry(2.3 - k * 0.3, 16, 12), new T.MeshStandardMaterial({ color: c, roughness: 0.6 })); b.position.set(x, 18.6 + k * 2.4, z - 10); b.castShadow = true; S.add(b); });
    }
    if (type === 'post') { for (let k = 0; k < 3; k++) this.bbox(0.8, 1.3, 0.8, x - 6 + k * 6, 0.15, z + 8, new T.MeshStandardMaterial({ color: 0xfdd835 }), true); }
    for (const sx of [-17, 17]) trees.push([x + sx, 0.16, z + 18, 0.9, 'redonda']);
  }

  // Pontos de ônibus: abrigo na calçada e o lugar onde o ônibus para (na faixa junto do meio-fio).
  // lista: [i, j, lado] com lado 'n', 's', 'e' ou 'w' do quarteirão (i, j)
  criarParadas(city, lista, cor = 0x1e88e5) {
    const T = THREE, teto = new T.MeshStandardMaterial({ color: cor, roughness: 0.5 }), vidro = new T.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.4, roughness: 0.1 });
    const paradas = [];
    for (const [i, j, lado] of lista) {
      const bx = city.ox + bc(i), bz = city.oz + bc(j);
      const [dx, dz] = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[lado];
      const sx = bx + dx * 27.4, sz = bz + dz * 27.4, ry = dx ? Math.PI / 2 : 0;
      this.bbox(4.2, 0.15, 2.0, sx, 2.6, sz, teto, false, ry);
      this.bbox(4.0, 2.2, 0.08, sx - dx * 0.9, 0.3, sz - dz * 0.9, vidro, false, ry);
      this.bbox(3.2, 0.12, 0.6, sx - dx * 0.5, 0.65, sz - dz * 0.5, this.woodMat, false, ry);
      for (const t of [-1.95, 1.95]) this.bbox(0.12, 2.6, 0.12, sx + (dz ? t : 0), 0.15, sz + (dx ? t : 0), this.poleMat);
      const placa = new T.Mesh(new T.CircleGeometry(0.45, 20), new T.MeshBasicMaterial({ color: cor })); placa.position.set(sx + (dz ? 2.3 : dx * 0.4), 2.9, sz + (dx ? 2.3 : dz * 0.4)); placa.rotation.y = Math.atan2(dx, dz); this.S.add(placa);
      paradas.push({ x: bx + dx * 33.5, z: bz + dz * 33.5, sx, sz });
    }
    return paradas;
  }

  // Queres City: pontos de ônibus (emprego de Motorista) e canteiros de flores (emprego de Jardineiro)
  buildDetalhesQueres() {
    const T = THREE, C = CITIES.queres;
    this.paradasQueres = this.criarParadas(C, [[1, 3, 'n'], [3, 1, 's'], [6, 1, 'n'], [8, 2, 'w'], [8, 7, 'e'], [5, 8, 's'], [2, 8, 'n'], [1, 6, 'w']], 0x00838f);
    const terra = new T.MeshStandardMaterial({ color: 0x5d4037, roughness: 1 });
    const pedra = new T.MeshStandardMaterial({ map: TX.concretoLiso(), color: 0xd7ccc8 });
    const caule = new T.MeshStandardMaterial({ color: 0x558b2f });
    this.canteiros = [];
    for (const [i, j, lado, t] of [[2, 2, 's', 7], [4, 3, 'e', -7], [6, 5, 'n', 7], [7, 8, 'w', -7], [2, 7, 'e', 7], [5, 6, 'w', 7]]) {
      const bx = C.ox + bc(i), bz = C.oz + bc(j);
      const [dx, dz] = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[lado];
      const x = bx + dx * 27.6 + (dz ? t : 0), z = bz + dz * 27.6 + (dx ? t : 0);
      const g = new T.Group(); g.position.set(x, 0.15, z); g.rotation.y = dx ? Math.PI / 2 : 0; this.S.add(g);
      const borda = new T.Mesh(new T.BoxGeometry(3.4, 0.55, 1.4), pedra); borda.position.y = 0.27; borda.castShadow = true; g.add(borda);
      const solo = new T.Mesh(new T.BoxGeometry(3.1, 0.06, 1.1), terra); solo.position.y = 0.56; g.add(solo);
      const flores = [];
      for (let k = 0; k < 8; k++) {
        const f = new T.Group(); f.position.set(-1.3 + (k % 4) * 0.87, 0.58, k < 4 ? -0.25 : 0.25);
        const st = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.6, 4), caule); st.position.y = 0.3; f.add(st);
        const fl = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.8 })); fl.position.y = 0.62; f.add(fl);
        f.userData.cor = new T.Color().setHSL([0.95, 0.12, 0.8, 0.0, 0.55][k % 5], 0.85, 0.6);
        f.scale.setScalar(0.45); g.add(f); flores.push(f);
      }
      this.addCollider(x - (dx ? 0.7 : 1.7), x + (dx ? 0.7 : 1.7), z - (dx ? 1.7 : 0.7), z + (dx ? 1.7 : 0.7), 0.7);
      this.canteiros.push({ x, z, flores, agua: 0 });
    }
  }

  // ------------------------------------------------ mar, praia e campo
  buildMarPraia() {
    const T = THREE, S = this.S, r = this.rng;
    const ar = TX.areia();
    const sandT = ar.clone(); sandT.needsUpdate = true; sandT.repeat.set(4100 / 8, (WATER_Z - 378 + 4) / 8);
    const sandN = ar.userData.normal.clone(); sandN.needsUpdate = true; sandN.repeat.copy(sandT.repeat);
    const sand = new T.Mesh(new T.PlaneGeometry(4100, WATER_Z - 378 + 4), new T.MeshStandardMaterial({ map: sandT, normalMap: sandN, roughness: 1 }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(350, -0.03, (378 + WATER_Z) / 2 + 1); sand.receiveShadow = true; S.add(sand);
    const fundo = ar.clone(); fundo.needsUpdate = true; fundo.repeat.set(4100 / 12, 1500 / 12);
    const floor = new T.Mesh(new T.PlaneGeometry(4100, 1500), new T.MeshStandardMaterial({ map: fundo, color: 0xb9a878 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(350, -1.6, WATER_Z + 750); S.add(floor);
    const water = new T.Mesh(new T.PlaneGeometry(4100, 1520), this.waterMat);
    water.rotation.x = -Math.PI / 2; water.position.set(350, -0.3, WATER_Z + 750); S.add(water);
    // a água fica em pedaços de UV grandes: as ondas se repetem a cada 16 m
    const uv = water.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4100, uv.getY(i) * 1520); uv.needsUpdate = true;
    this.water = water;
    // guarda-sóis
    for (let i = 0; i < 18; i++) {
      const x = -340 + i * 40 + r() * 10, z = BEACH_Z + 20 + r() * 35;
      const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3), this.whiteMat); pole.position.set(x, 1.5, z); S.add(pole);
      const top = new T.Mesh(new T.ConeGeometry(2.2, 0.8, 8), new T.MeshStandardMaterial({ color: [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047][i % 4] }));
      top.position.set(x, 3.1, z); top.castShadow = true; S.add(top);
    }
    // píer
    const pierMat = new T.MeshStandardMaterial({ map: TX.madeira('deck'), roughness: 0.85 });
    pierMat.map = pierMat.map.clone(); pierMat.map.needsUpdate = true; pierMat.map.repeat.set(2, 18);
    this.addBox(8, 0.4, 70, 120, 0.2, WATER_Z + 30, pierMat, false);
    this.addCollider(116, 124, WATER_Z - 5, WATER_Z + 65, 0.6, 0, { pier: true });
    for (let k = 0; k < 8; k++) for (const sx of [-3.6, 3.6]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 2.6), this.darkMat); p.position.set(120 + sx, -0.8, WATER_Z - 2 + k * 9.5); S.add(p);
    }
    // coqueiros ao longo da praia (sem atrapalhar o píer e a peixaria)
    for (let x = -1300; x < 2250; x += 22 + r() * 18) {
      if ((x > 70 && x < 140) || Math.abs(x - 1498) < 20) continue;
      this.arvores.earth.push([x, 0, BEACH_Z + 6 + r() * 10, 0.9 + r() * 0.35, 'coqueiro']);
    }
  }

  // Altura do campo da Terra: montanhas nas bordas, o Pão de Açúcar perto do mar, morros com floresta.
  // As cidades, o aeroporto, a estrada, a fazenda e a praia ficam planos.
  alturaTerra(x, z) {
    for (const c of [CITIES.bento, CITIES.queres]) if (Math.abs(x - c.ox) < 379 && Math.abs(z - c.oz) < 379) return -0.3;
    let m = 1;
    m *= 1 - plano(x, z, -380, 380, -380, 380, 80);
    m *= 1 - plano(x, z, QX - 380, QX + 380, -380, 380, 80);
    m *= 1 - plano(x, z, -640, -400, -250, 250, 70);
    m *= 1 - plano(x, z, 370, 888, -16, 16, 45);
    m *= 1 - plano(x, z, FAZENDA.x0, FAZENDA.x1, FAZENDA.z0, FAZENDA.z1, 40);
    m *= 1 - plano(x, z, 628, 652, -70, -8, 18);
    m *= 1 - smooth(250, 340, z);
    if (m < 0.001) return 0;
    const eN = smooth(-620, -980, z), eW = smooth(-760, -1060, x), eE = smooth(1780, 2060, x);
    const cord = Math.max(eN, eW, eE);
    let h = 0;
    if (cord > 0) h += cord * (35 + 200 * ridged(x / 430, z / 430, 5, 11)) * (0.7 + 0.6 * fbm2(x / 900, z / 900, 2, 3));
    h += domo(x, z, 640, 205, 78, 118);
    h += domo(x, z, 738, 245, 42, 48);
    h += 58 * Math.exp(-(((x - 650) / 170) ** 2 + ((z + 380) / 115) ** 2));
    h += 40 * Math.exp(-(((x + 140) / 150) ** 2 + ((z + 560) / 110) ** 2));
    h += 34 * Math.exp(-(((x - 1300) / 170) ** 2 + ((z + 560) / 100) ** 2));
    h += 16 * fbm2(x / 260, z / 260, 3, 7) * smooth(-380, -560, z);
    return Math.max(0, h) * m;
  }

  buildCampo() {
    const T = THREE;
    const gr = TX.grama('campo'), ro = TX.rocha('terra');
    const mat = materialTerreno({ chao: gr, rocha: ro, normal: gr.userData.normal });
    const x0 = -1400, z0 = -1402, cell = 10;
    this.terra = new Terrain({
      x0, z0, cell, nx: 370, nz: 178, uvMetros: 8,
      altura: (x, z) => this.alturaTerra(x, z),
      cor: (x, z, y, inc, out) => {
        const n = fbm2(x / 180, z / 180, 3, 21), seca = smooth(0.55, 0.75, n);
        out[0] = 0.92 + seca * 0.22; out[1] = 0.98 + seca * 0.06; out[2] = 0.88 - seca * 0.12;
        const pedra = smooth(0.22, 0.5, inc) + smooth(95, 150, y) * 0.7;
        if (pedra > 0) { const k = Math.min(1, pedra); out[0] += (1 - out[0]) * k; out[1] += (1 - out[1]) * k; out[2] += (1 - out[2]) * k; }
      },
      mistura: (x, z, y, inc, out) => {
        out[0] = Math.min(1, smooth(0.22, 0.48, inc) + smooth(95, 150, y) * 0.75);
        out[1] = smooth(150, 185, y + fbm2(x / 60, z / 60, 2, 5) * 30) * (1 - smooth(0.6, 0.85, inc) * 0.5);
      },
      material: mat,
      pula: (ax, az, bx, bz) => [CITIES.bento, CITIES.queres].some((c) => ax >= c.ox - 380 && bx <= c.ox + 380 && az >= c.oz - 380 && bz <= c.oz + 380),
    });
    this.S.add(this.terra.group);
    // florestas: mais densas onde o ruído manda; pinheiros nas encostas e no alto
    const r = mulberry32(8080), trees = this.arvores.earth, A = (x, z) => this.terra.alturaEm(x, z) ?? 0;
    const passo = TX.TQ < 1 ? 22 : 17;
    for (let z = -1380; z < 330; z += passo) for (let x = -1380; x < 2280; x += passo) {
      const px = x + (r() - 0.5) * passo * 0.8, pz = z + (r() - 0.5) * passo * 0.8;
      if (cityAt(px, pz)) continue;
      const den = fbm2(px / 220, pz / 220, 3, 99);
      const h = A(px, pz);
      const perto = plano(px, pz, -640, -400, -250, 250, 30) + plano(px, pz, 370, 888, -16, 16, 18) + plano(px, pz, FAZENDA.x0, FAZENDA.x1, FAZENDA.z0, FAZENDA.z1, 12) + plano(px, pz, -380, 380, -380, 380, 25) + plano(px, pz, QX - 380, QX + 380, -380, 380, 25);
      if (perto > 0.01) continue;
      const hx = A(px + 4, pz), hz = A(px, pz + 4), inc = Math.hypot(hx - h, hz - h) / 4;
      if (h > 165 || inc > 0.75) continue;
      const lim = h > 25 ? 0.47 : 0.55;
      if (den < lim && r() > 0.03) continue;
      const tipo = h > 40 || pz < -700 ? (r() < 0.8 ? 'pinho' : 'redonda') : (r() < 0.25 ? 'pinho' : 'redonda');
      trees.push([px, h, pz, 0.8 + r() * 0.7, tipo]);
    }
  }

  // Estrada entre Bento City e Queres City (com guard-rail, postes, placas e o portal de boas-vindas)
  buildHighway() {
    const T = THREE, S = this.S;
    const x0 = 380, x1 = 878, len = x1 - x0;
    const tex = TX.estrada(); tex.repeat.set(len / 16, 1);
    const road = new T.Mesh(new T.PlaneGeometry(len, 14), new T.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
    road.rotation.x = -Math.PI / 2; road.position.set((x0 + x1) / 2, 0.03, 0); road.receiveShadow = true; S.add(road);
    // acostamento de terra e mureta
    const terra = new T.MeshStandardMaterial({ map: TX.terraBatida(), roughness: 1 });
    const terraAc = terra.map.clone(); terraAc.needsUpdate = true; terraAc.repeat.set(len / 8, 19 / 8);
    const ac = new T.Mesh(new T.PlaneGeometry(len, 19), new T.MeshStandardMaterial({ map: terraAc, roughness: 1 })); ac.rotation.x = -Math.PI / 2; ac.position.set((x0 + x1) / 2, 0.015, 0); ac.receiveShadow = true; S.add(ac);
    for (const sz of [-1, 1]) {
      for (let x = x0 + 6; x < x1 - 4; x += 4) {
        if (sz < 0 && x > 626 && x < 654) continue; // entrada da fazenda
        this.bbox(0.15, 0.75, 0.15, x, 0, sz * 7.8, this.metalMat);
      }
      const segs = sz < 0 ? [[x0 + 6, 626], [654, x1 - 4]] : [[x0 + 6, x1 - 4]];
      for (const [a, b] of segs) { this.bbox(b - a, 0.3, 0.08, (a + b) / 2, 0.55, sz * 7.85, this.metalMat); this.addCollider(a, b, sz * 7.85 - 0.2, sz * 7.85 + 0.2, 0.85); }
    }
    for (let x = x0 + 20; x < x1; x += 40) this.postes.earth.push([x, ((x / 40) | 0) % 2 ? 9.6 : -9.6, ((x / 40) | 0) % 2 ? Math.PI : 0, 0]);
    // estradinha de terra até a fazenda
    const terraEst = terra.map.clone(); terraEst.needsUpdate = true; terraEst.repeat.set(1, 62 / 8);
    const est = new T.Mesh(new T.PlaneGeometry(8, 62), new T.MeshStandardMaterial({ map: terraEst, roughness: 1 })); est.rotation.x = -Math.PI / 2; est.position.set(640, 0.02, -39); est.receiveShadow = true; S.add(est);
    // placas verdes de rodovia
    const placaVerde = (txt, x, z, ry) => {
      const s = this.makeSign(txt, '#1b5e20', '#ffffff', 9, 2.4); s.position.set(x, 5.2, z); s.rotation.y = ry; S.add(s);
      for (const d of [-3.6, 3.6]) this.bbox(0.18, 5.2, 0.18, x + Math.cos(ry) * d, 0, z - Math.sin(ry) * d, this.metalMat, true);
    };
    placaVerde('QUERES CITY 0,5 km →', 400, -11, 0);
    placaVerde('← BENTO CITY 0,5 km', 858, 11, Math.PI);
    placaVerde('FAZENDA ↑', 612, -11, 0);
    // portal de boas-vindas na entrada de Queres City
    const pm = new T.MeshStandardMaterial({ map: TX.tijoloAparente(), roughness: 0.85 });
    pm.userData.uvm = [2, 2];
    for (const sz of [-1, 1]) this.bbox(2.2, 9, 2.2, 870, 0, sz * 9.5, pm, true);
    this.bbox(2.4, 1.6, 21.4, 870, 9, 0, pm);
    const p1 = this.makeSign('BEM-VINDO A QUERES CITY', '#e65100', '#fff8e1', 17, 2.4); p1.position.set(868.75, 9.8, 0); p1.rotation.y = -Math.PI / 2; S.add(p1);
    const p2 = this.makeSign('VOLTE SEMPRE!', '#e65100', '#fff8e1', 12, 2.2); p2.position.set(871.25, 9.8, 0); p2.rotation.y = Math.PI / 2; S.add(p2);
    this.locations.highwayStart = { x: 392, z: 3.5 };
  }

  // Fazenda entre as cidades: plantação, celeiro vermelho, silo, cerca e fardos de feno (emprego de Fazendeiro)
  buildFazenda() {
    const T = THREE, S = this.S, F = FAZENDA, r = this.rng;
    const cx = (F.x0 + F.x1) / 2;
    const terra = TX.terraArada();
    for (const [x, z, w, d] of [[cx - 70, -190, 100, 90], [cx + 60, -190, 120, 90]]) {
      const t = terra.clone(); t.needsUpdate = true; t.repeat.set(w / 8, d / 8);
      const n = terra.userData.normal.clone(); n.needsUpdate = true; n.repeat.copy(t.repeat);
      const p = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: t, normalMap: n, roughness: 1 }));
      p.rotation.x = -Math.PI / 2; p.position.set(x, 0.04, z); p.receiveShadow = true; S.add(p);
    }
    this.locations.farmField = { x: cx - 70, z: -190, w: 90, d: 80 };
    // abóboras e melancias enfeitando a plantação (as do emprego aparecem na hora)
    const ab = new T.MeshStandardMaterial({ color: 0xf57c00, roughness: 0.6 });
    for (let k = 0; k < 60; k++) { const p = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), ab); p.scale.y = 0.75; p.position.set(cx + 10 + r() * 100, 0.35, -230 + r() * 80); p.castShadow = true; S.add(p); }
    // celeiro vermelho com telhado de duas águas
    const madeiraV = new T.MeshStandardMaterial({ map: TX.madeira('vermelha'), roughness: 0.85 });
    madeiraV.userData.uv = [4, 4];
    this.addBuilding(22, 9, 16, cx, -95, madeiraV, { noFire: true, roof: madeiraV, y0: 0 });
    const { telhado, oitoes } = telhadoDuasAguas(22, 16, 5.5, 0.6);
    telhado.translate(cx, 9, -95); oitoes.translate(cx, 9, -95);
    this.batch(this.matTelha('cinza'), telhado); this.batch(madeiraV, oitoes);
    this.bbox(5, 6, 0.2, cx, 0, -86.9, new T.MeshStandardMaterial({ map: TX.madeira('branca'), roughness: 0.8 }));
    this.placa('FAZENDA QUERES', '#6d4c41', '#fff8e1', cx, 7.2, -86.7, 0, 9, 1.6);
    // silo
    const silo = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 16, 20), this.metalMat); silo.position.set(cx + 18, 8, -100); silo.castShadow = true; S.add(silo);
    const dom = new T.Mesh(new T.SphereGeometry(3.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.metalMat); dom.position.set(cx + 18, 16, -100); S.add(dom);
    this.addCollider(cx + 15, cx + 21, -103, -97, 19.4);
    // fardos de feno
    const feno = new T.MeshStandardMaterial({ map: TX.feno(), roughness: 1 });
    for (let k = 0; k < 6; k++) { const f = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 1.4, 14), feno); f.rotation.z = Math.PI / 2; f.position.set(cx - 30 + k * 2.2, 0.9, -110 + (k % 2) * 2.4); f.castShadow = true; S.add(f); }
    // cerca de madeira em volta
    for (let x = F.x0 + 5; x < F.x1 - 5; x += 3.5) for (const z of [F.z0 + 5, F.z1 - 5]) { if (z === F.z1 - 5 && Math.abs(x - 640) < 8) continue; this.bbox(0.15, 1.2, 0.15, x, 0, z, this.woodMat); }
    for (const [a, b, z] of [[F.x0 + 5, F.x1 - 5, F.z0 + 5], [F.x0 + 5, 632, F.z1 - 5], [648, F.x1 - 5, F.z1 - 5]]) for (const y of [0.5, 0.95]) this.bbox(b - a, 0.12, 0.08, (a + b) / 2, y, z, this.woodMat);
    this.locations.farm = { x: cx, z: -95, zone: { x: cx - 8, z: -80 }, spawn: { x: 646, z: -48, ry: Math.PI }, city: 'campo' };
  }

  buildAirport() {
    const T = THREE, S = this.S;
    const runTex = TX.pistaAeroporto(); runTex.repeat.set(1, 6);
    const run = new T.Mesh(new T.PlaneGeometry(30, 420), new T.MeshStandardMaterial({ map: runTex, roughness: 0.9 }));
    run.rotation.x = -Math.PI / 2; run.position.set(AX, 0.02, 0); run.receiveShadow = true; S.add(run);
    for (const zz of [-200, 200]) for (let k = 0; k < 6; k++) { const st = new T.Mesh(new T.PlaneGeometry(2, 10), this.whiteMat); st.rotation.x = -Math.PI / 2; st.position.set(AX - 11 + k * 4.4, 0.03, zz - Math.sign(zz) * 2); S.add(st); }
    const apT = TX.concretoLiso().clone(); apT.needsUpdate = true; apT.repeat.set(80 / 8, 190 / 8);
    const apron = new T.Mesh(new T.PlaneGeometry(80, 190), new T.MeshStandardMaterial({ map: apT, color: 0xb8bcc2, roughness: 0.95 }));
    apron.rotation.x = -Math.PI / 2; apron.position.set(-505, 0.015, 0); apron.receiveShadow = true; S.add(apron);
    const rd = TX.estrada().clone(); rd.needsUpdate = true; rd.repeat.set(95 / 16, 1);
    const road = new T.Mesh(new T.PlaneGeometry(95, 14), new T.MeshStandardMaterial({ map: rd, roughness: 0.92 }));
    road.rotation.x = -Math.PI / 2; road.position.set(-418, 0.025, 30); S.add(road);
    for (const lz of [-200, -100, 0, 100, 200]) for (const lx of [AX - 16, AX + 16]) {
      const l = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), new T.MeshStandardMaterial({ color: 0x00e676, emissive: 0x00e676, emissiveIntensity: 1 })); l.position.set(lx, 0.3, lz); S.add(l);
    }
    const termMat = this.matFachada('vidro', 0xd7f3ea);
    this.addBuilding(30, 12, 80, -450, 0, termMat, { noFire: true, y0: 0 });
    const sign = this.makeSign('AEROPORTO', '#00695c', '#fff', 16, 3); sign.rotation.y = -Math.PI / 2; sign.position.set(-465.1, 9, 0); S.add(sign);
    const tower = new T.Mesh(new T.CylinderGeometry(2.5, 3.2, 28, 16), new T.MeshStandardMaterial({ color: 0xeceff1, map: TX.concretoLiso() })); tower.position.set(-455, 14, -65); tower.castShadow = true; S.add(tower);
    const cab = new T.Mesh(new T.CylinderGeometry(5, 4, 4, 16), new T.MeshStandardMaterial({ color: 0x4dd0e1, transparent: true, opacity: 0.7, metalness: 0.4, roughness: 0.1, envMap: this.envDe('dia') })); cab.position.set(-455, 30, -65); S.add(cab);
    const capm = new T.Mesh(new T.CylinderGeometry(5.5, 5.5, 0.6, 16), new T.MeshStandardMaterial({ color: 0x455a64 })); capm.position.set(-455, 32.3, -65); S.add(capm);
    this.addCollider(-458, -452, -68, -62, 32.6);
    const chapa = TX.chapaOndulada().clone(); chapa.needsUpdate = true; chapa.repeat.set(7, 6);
    const hangMat = new T.MeshStandardMaterial({ map: chapa, color: 0xb0bec5, metalness: 0.5, roughness: 0.45, side: T.DoubleSide, envMap: this.envDe('dia') });
    for (const hz of [-125, 125]) {
      const hg = new T.Mesh(new T.CylinderGeometry(14, 14, 36, 24, 1, true, -Math.PI / 2, Math.PI), hangMat);
      hg.rotation.z = Math.PI / 2; hg.rotation.y = Math.PI / 2; hg.position.set(-500, 0, hz); hg.castShadow = true; S.add(hg);
      this.addCollider(-518, -482, hz - 14, hz - 12, 14); this.addCollider(-518, -482, hz + 12, hz + 14, 14);
      this.addCollider(-482, -480, hz - 14, hz + 14, 14);
    }
    const hp = new T.Mesh(new T.CylinderGeometry(7, 7, 0.1, 32), new T.MeshStandardMaterial({ color: 0x37474f })); hp.position.set(-490, 0.07, 70); S.add(hp);
    const H = this.makeSign('H', '#37474f', '#ffeb3b', 6, 6); H.rotation.x = -Math.PI / 2; H.position.set(-490, 0.14, 70); S.add(H);
    this.locations.airport = { x: -450, z: 20, zone: { x: -470, z: 20 }, spawn: { x: AX, z: -185, ry: 0 } };
    this.locations.hangar = { x: -450, z: -20, zone: { x: -470, z: -20 }, spawn: { x: AX, z: -185, ry: 0 } };
    this.locations.heliBase = { x: -490, z: 70, zone: { x: -476, z: 70 }, spawn: { x: -490, z: 70, ry: -Math.PI / 2 } };
    this.runway = { x0: AX - 15, x1: AX + 15, z0: -210, z1: 210 };
    this.planeSpots = [-75, -45, -15, 15, 45].map((z) => ({ x: -522, z, ry: -Math.PI / 2 }));
  }

  buildBeachMarket() {
    const T = THREE, S = this.S, x = 92, z = BEACH_Z + 22;
    this.addBox(8, 1.1, 3, x, 0, z, this.woodMat);
    const roof = new T.Mesh(new T.ConeGeometry(6.5, 2.5, 4), new T.MeshStandardMaterial({ color: 0x0288d1 })); roof.rotation.y = Math.PI / 4; roof.position.set(x, 4.6, z); roof.castShadow = true; S.add(roof);
    for (const sx of [-3.5, 3.5]) this.addBox(0.2, 3.4, 0.2, x + sx, 0, z + 1.4, this.darkMat, false);
    const sign = this.makeSign('PEIXARIA', '#0288d1', '#fff', 6, 1.4); sign.position.set(x, 3.2, z + 1.6); S.add(sign);
    this.locations.fishing = { x: 120, z: WATER_Z - 6, zone: { x: 112, z: WATER_Z - 10 }, spot: { x: 120, z: WATER_Z + 60 }, market: { x, z: z + 4 } };
  }

  // Farol listrado na praia de Queres City (com a luz girando à noite). É o fim da Caça ao Tesouro.
  buildFarol() {
    const T = THREE, S = this.S, x = QX + 240, z = BEACH_Z + 40;
    const pedras = new T.MeshStandardMaterial({ map: TX.rocha('terra'), roughness: 1 });
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr = 5 + (k % 3); const p = new T.Mesh(new T.DodecahedronGeometry(2.2 + (k % 2)), pedras); p.position.set(x + Math.cos(a) * rr, 0.6, z + Math.sin(a) * rr); p.rotation.set(k, k * 2, 0); p.castShadow = true; S.add(p); }
    const torre = new T.Mesh(new T.CylinderGeometry(2.4, 3.6, 22, 24), new T.MeshStandardMaterial({ map: TX.listrasFarol(), roughness: 0.6 })); torre.position.set(x, 11, z); torre.castShadow = true; S.add(torre);
    this.addCollider(x - 3, x + 3, z - 3, z + 3, 22);
    const sala = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 3, 16), new T.MeshStandardMaterial({ color: 0xfff8e1, emissive: 0xffe082, emissiveIntensity: 0.2, transparent: true, opacity: 0.8 })); sala.position.set(x, 23.5, z); S.add(sala);
    const cup = new T.Mesh(new T.ConeGeometry(2.8, 2.4, 16), new T.MeshStandardMaterial({ color: 0xc62828 })); cup.position.set(x, 26.2, z); S.add(cup);
    const feixe = new T.Mesh(new T.ConeGeometry(4, 40, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    feixe.geometry.translate(0, -20, 0); feixe.rotation.z = Math.PI / 2;
    const pivo = new T.Group(); pivo.position.set(x, 23.5, z); pivo.add(feixe); S.add(pivo);
    this.animados.push((dt, t) => { pivo.rotation.y = t * 0.8; feixe.visible = this.daylight() < 0.5; });
    this.locations.farol = { x, z, zone: { x: x - 7, z: z - 6 } };
  }

  // ------------------------------------------------ luz, céu e nuvens
  setupLights() {
    const T = THREE;
    this.hemi = new T.HemisphereLight(0xbfe6ff, 0x5a7d3a, 0.9);
    this.scene.add(this.hemi);
    this.sun = new T.DirectionalLight(0xffffff, 2.2);
    this.sun.castShadow = true;
    const mobile = matchMedia('(pointer: coarse)').matches;
    this.sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    const sc = this.sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 500;
    this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.sun, this.sun.target);
    this.scene.fog = new T.Fog(0xaee3ff, 140, 620);
    this.scene.background = new T.Color(0xaee3ff);
    this.skyDay = new T.Color(0xb9e2ff); this.skyNight = new T.Color(0x0b1026); this.skyDusk = new T.Color(0xff9e6b);
    this.topoDia = new T.Color(0x2f73c9); this.topoNoite = new T.Color(0x03050c); this.topoTarde = new T.Color(0x3a3f78);
    // céu em degradê com o sol
    this.ceu = new T.Mesh(new T.SphereGeometry(1150, 32, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { topo: { value: new T.Color() }, horizonte: { value: new T.Color() }, baixo: { value: new T.Color(0x8fa3a8) }, dirSol: { value: new T.Vector3(0, 1, 0) }, corSol: { value: new T.Color(0xfff2c8) }, forcaSol: { value: 1 } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 topo; uniform vec3 horizonte; uniform vec3 baixo; uniform vec3 dirSol; uniform vec3 corSol; uniform float forcaSol; varying vec3 vDir;
        void main(){ vec3 d = normalize(vDir); float y = d.y;
          vec3 c = y > 0.0 ? mix(horizonte, topo, pow(clamp(y * 1.4, 0.0, 1.0), 0.6)) : mix(horizonte, baixo, clamp(-y * 8.0, 0.0, 1.0));
          float s = max(dot(d, normalize(dirSol)), 0.0);
          c += corSol * forcaSol * (pow(s, 1400.0) * 6.0 + pow(s, 40.0) * 0.18 + pow(s, 6.0) * 0.08);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.ceu.frustumCulled = false; this.ceu.renderOrder = -10;
    this.scene.add(this.ceu);
    // nuvens
    this.nuvens = new T.Group();
    const r = mulberry32(303);
    for (let k = 0; k < 34; k++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: TX.nuvem(1 + (k % 4)), transparent: true, depthWrite: false, fog: false, opacity: 0.92 }));
      const w = 90 + r() * 110; s.scale.set(w, w * 0.45, 1);
      s.position.set(-1500 + r() * 3900, 230 + r() * 120, -1500 + r() * 2600);
      this.nuvens.add(s);
    }
    this.scene.add(this.nuvens);
  }

  // 0 = noite fechada, 1 = dia claro
  daylight() {
    const t = this.time;
    if (t >= 7 && t <= 18) return 1;
    if (t <= 5 || t >= 20) return 0;
    return t < 12 ? (t - 5) / 2 : (20 - t) / 2;
  }
  isNight() { return this.daylight() < 0.4; }

  trocarZona(zona) {
    this.zona = zona;
    for (const [k, g] of Object.entries(this.zones)) g.visible = k === zona;
    this.ceu.visible = this.nuvens.visible = zona === 'earth';
    if (this.skyStars) this.skyStars.visible = zona === 'moon';
    if (this.earthSky) this.earthSky.visible = zona === 'moon';
  }

  update(dt, focus) {
    const zona = zoneOf(focus.x);
    if (zona !== this.zona) this.trocarZona(zona);
    this.time = (this.time + dt * this.daySpeed) % 24;
    this.t = (this.t || 0) + dt;
    const dl = this.daylight();
    const ang = ((this.time - 6) / 12) * Math.PI; // 0 às 6h, PI às 18h
    const sx = Math.cos(ang), sy = Math.max(0.15, Math.sin(ang));
    this.sun.position.set(focus.x + sx * 120, sy * 160 + 20, focus.z + 60);
    this.sun.target.position.set(focus.x, 0, focus.z);
    this.sun.intensity = 0.15 + dl * 2.1;
    this.sun.color.setHSL(0.1, 0.6, lerp(0.75, 0.97, dl));
    this.hemi.intensity = 0.25 + dl * 0.7;
    this.hemi.color.set(0xbfe6ff); this.hemi.groundColor.set(0x5a7d3a);
    const sky = this.scene.background;
    const dusk = (this.time > 5 && this.time < 8) || (this.time > 17 && this.time < 20) ? 1 - Math.abs(dl - 0.5) * 2 : 0;
    sky.copy(this.skyNight).lerp(this.skyDay, dl).lerp(this.skyDusk, dusk * 0.5);
    this.scene.fog.color.copy(sky);
    const night = 1 - dl;
    for (const m of this.wallMats) m.emissiveIntensity = night * 0.9;
    for (const m of this.envMats) m.envMapIntensity = 0.12 + dl * 0.9;
    this.bulbMat.emissiveIntensity = night * 2.5;
    const now = performance.now() * 0.001;
    this.water.position.y = -0.3 + Math.sin(now) * 0.05;
    this.waterMat.normalMap.offset.set(now * 0.004, now * 0.0025);
    for (const f of this.animados) f(dt, this.t);
    if (this.relogio) this.atualizarRelogio();
    if (zona === 'earth') {
      const u = this.ceu.material.uniforms;
      u.horizonte.value.copy(sky);
      u.topo.value.copy(this.topoNoite).lerp(this.topoDia, dl).lerp(this.topoTarde, dusk * 0.6);
      u.dirSol.value.set(sx, Math.sin(ang), 0.5).normalize();
      u.forcaSol.value = Math.sin(ang) > -0.05 ? 1 : 0;
      this.ceu.position.set(focus.x, 0, focus.z);
      for (const n of this.nuvens.children) { n.position.x += dt * 2.2; if (n.position.x > 2400) n.position.x -= 3900; n.material.opacity = 0.25 + dl * 0.67; n.material.color.setScalar(0.35 + dl * 0.65); }
      this.scene.fog.near = 170; this.scene.fog.far = 780;
      this.terra.atualizar(focus.x, focus.z);
    } else if (zona === 'moon') {
      sky.set(0x02030a); this.scene.fog.color.copy(sky);
      this.scene.fog.near = 260; this.scene.fog.far = 950;
      this.sun.position.set(focus.x + 120, 140, focus.z + 80);
      this.sun.intensity = 2.6; this.sun.color.set(0xffffff); this.hemi.intensity = 0.35;
      this.earthSky.rotation.y += dt * 0.02;
      if (this.lua) this.lua.atualizar(focus.x, focus.z);
    } else {
      // Lunópolis: caverna com um "sol" artificial no teto
      sky.set(0x120a22); this.scene.fog.color.set(0x1b1030);
      this.scene.fog.near = 90; this.scene.fog.far = 520;
      this.sun.position.set(focus.x + 40, 160, focus.z + 30);
      this.sun.intensity = 1.5; this.sun.color.set(0xfff0d0);
      this.hemi.intensity = 0.75; this.hemi.color.set(0x9a8cff); this.hemi.groundColor.set(0x2a1a40);
    }
    const fl = this.florestas[zona]; if (fl) fl.atualizar(focus.x, focus.z);
    if (this.gruposPostes) for (const g of this.gruposPostes) { const [a, b] = g.userData.centro; g.visible = g.parent.visible && Math.abs(a - focus.x) < 520 && Math.abs(b - focus.z) < 520; }
  }

  atualizarRelogio() {
    const min = Math.floor(this.time * 60);
    if (min === this.relogio.ultimo) return;
    this.relogio.ultimo = min;
    TX.desenharRelogio(this.relogio.tex, this.time);
  }

  gravity(x) { return isSpace(x) ? 0.33 : 1; }

  randomSidewalk(rnd = Math.random, city = CITIES.bento) {
    const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N);
    const side = Math.floor(rnd() * 4), t = (rnd() - 0.5) * 48;
    const x = city.ox + bc(i), z = city.oz + bc(j), o = 27.8;
    return [{ x: x + t, z: z - o }, { x: x + t, z: z + o }, { x: x - o, z: z + t }, { x: x + o, z: z + t }][side];
  }

  inBlock(x, z) {
    const c = cityAt(x, z); if (!c) return false;
    const lx = x - c.ox, lz = z - c.oz;
    const i = Math.round(lx / CELL + (N - 1) / 2), j = Math.round(lz / CELL + (N - 1) / 2);
    return i >= 0 && i < N && j >= 0 && j < N && Math.abs(lx - bc(i)) <= 30 && Math.abs(lz - bc(j)) <= 30;
  }

  // altura só do terreno (montanhas da Terra, crateras da Lua); 0 no plano
  alturaChao(x, z) {
    if (x < 2500) {
      if (z > WATER_Z || cityAt(x, z)) return 0;
      const t = this.terra.alturaEm(x, z); return t != null && t > 0 ? t : 0;
    }
    if (x < 4600) { const t = this.lua ? this.lua.alturaEm(x, z) : null; return t ?? 0; }
    return 0;
  }

  groundAt(x, z, y, step = STEP) {
    let g = 0;
    if (x < 2500 && z > WATER_Z) g = -1.6;
    else if (this.inBlock(x, z)) g = 0.15;
    else g = this.alturaChao(x, z);
    const q = this.grid.query(x, z, x, z, this._q);
    for (const c of q) {
      if (x < c.x0 || x > c.x1 || z < c.z0 || z > c.z1) continue;
      let h;
      if (c.ramp) {
        let t = c.axis === 'x' ? (x - c.x0) / (c.x1 - c.x0) : (z - c.z0) / (c.z1 - c.z0);
        if (c.dir < 0) t = 1 - t;
        h = 0.15 + t * c.hMax;
      } else h = c.h;
      if (h <= y + step && h > g) g = h;
    }
    return g;
  }

  isWater(x, z) { return x < 2500 && z > WATER_Z && !(x > 116 && x < 124 && z < WATER_Z + 65); }

  // Empurra um cilindro vertical (p.x, p.z, raio r) para fora das caixas. Devolve a direção da batida ou null.
  pushCircle(p, r, height = 1.8, step = STEP) {
    const q = this.grid.query(p.x - r, p.z - r, p.x + r, p.z + r, this._q);
    let hx = 0, hz = 0, hit = false;
    for (const c of q) {
      if (c.ramp || c.h <= p.y + step || c.y0 >= p.y + height) continue;
      const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);
      let dx = p.x - cx, dz = p.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      let nx, nz, push;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = dx / d; nz = dz / d; push = r - d; }
      else {
        const l = p.x - c.x0, rr = c.x1 - p.x, f = p.z - c.z0, b = c.z1 - p.z;
        const m = Math.min(l, rr, f, b);
        if (m === l) { nx = -1; nz = 0; } else if (m === rr) { nx = 1; nz = 0; } else if (m === f) { nx = 0; nz = -1; } else { nx = 0; nz = 1; }
        push = m + r;
      }
      p.x += nx * push; p.z += nz * push; hx += nx; hz += nz; hit = true;
    }
    if (!hit) return null;
    const l = Math.hypot(hx, hz) || 1;
    this._hit.nx = hx / l; this._hit.nz = hz / l;
    return this._hit;
  }

  pointBlocked(x, y, z) {
    const q = this.grid.query(x, z, x, z, this._q);
    for (const c of q) if (!c.ramp && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && y < c.h && y > c.y0) return true;
    return y < this.alturaChao(x, z) - 0.25;
  }

  // fração (0..1) do caminho de `from` até `to` que está livre de prédios e morros
  segmentFree(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
    const len = Math.hypot(dx, dy, dz), steps = Math.ceil(len / 0.5);
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      if (this.pointBlocked(from.x + dx * t, from.y + dy * t, from.z + dz * t)) return Math.max(0, (s - 1.5) / steps);
    }
    return 1;
  }

  // ------------------------------------------------ mapas (1 pixel = 1/s metro)
  makeMaps() {
    return { earth: this.mapaTerra(), moon: this.mapaLua(), under: this.mapaSub() };
  }
  desenharCidade(g, X, Z, s, city, specials, cores) {
    g.fillStyle = cores.rua; g.fillRect(X(city.ox - EDGE - 7), Z(city.oz - EDGE - 7), (2 * EDGE + 14) * s, (2 * EDGE + 14) * s);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const t = specials[`${i},${j}`];
      g.fillStyle = t === 'park' || t === 'qpark' || t === 'upark' ? '#6abf4b' : t ? cores.especial : cores.bloco;
      g.fillRect(X(city.ox + bc(i) - 30), Z(city.oz + bc(j) - 30), 60 * s, 60 * s);
    }
  }
  mapaTerra() {
    const ox = 1150, oz = 1000, s = 0.5, W = Math.round(3350 * s), H = Math.round(1700 * s);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), X = (x) => (x + ox) * s, Z = (z) => (z + oz) * s;
    // relevo do campo
    const im = g.createImageData(W, H), d = im.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const x = px / s - ox, z = py / s - oz, i = (py * W + px) * 4;
      let col;
      if (z > WATER_Z) col = [41, 182, 246];
      else if (z > BEACH_Z - 2) col = [240, 220, 156];
      else {
        const h = Math.max(0, this.terra.alturaEm(x, z) ?? 0), hx = Math.max(0, this.terra.alturaEm(x + 4, z) ?? 0), sh = clamp((hx - h) * 0.25, -0.35, 0.35);
        col = h > 160 ? [236, 240, 244] : h > 90 ? [140, 132, 120] : h > 25 ? [72, 130, 60] : [90, 168, 63];
        col = col.map((v) => v * (1 - sh));
      }
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // fazenda, estrada e aeroporto
    g.fillStyle = '#8d6e4f'; g.fillRect(X(FAZENDA.x0 + 10), Z(-235), (FAZENDA.x1 - FAZENDA.x0 - 20) * s, 100 * s);
    g.fillStyle = '#8a8f96'; g.fillRect(X(-545), Z(-95), 80 * s, 190 * s);
    g.fillStyle = '#2f3237'; g.fillRect(X(AX - 15), Z(-210), 30 * s, 420 * s); g.fillRect(X(-465), Z(23), 95 * s, 14 * s);
    g.fillRect(X(370), Z(-7), 518 * s, 14 * s); g.fillStyle = '#7a6047'; g.fillRect(X(636), Z(-70), 8 * s, 63 * s);
    this.desenharCidade(g, X, Z, s, CITIES.bento, SPECIAL_BENTO, { rua: '#44474d', bloco: '#bdbdbd', especial: '#d7ccc8' });
    this.desenharCidade(g, X, Z, s, CITIES.queres, SPECIAL_QUERES, { rua: '#4d4846', bloco: '#c9b8a8', especial: '#e6d3bf' });
    g.fillStyle = '#8a8f99';
    for (const b of this.buildings) if (b.zone === 'earth') g.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * s, (b.z1 - b.z0) * s);
    g.fillStyle = '#ffffff'; g.font = `bold ${Math.round(26 * s * 2)}px Arial`; g.textAlign = 'center';
    g.fillText('BENTO CITY', X(0), Z(-410)); g.fillText('QUERES CITY', X(QX), Z(-410));
    return { c, ox, oz, s };
  }
}

Object.assign(World.prototype, espaco);
