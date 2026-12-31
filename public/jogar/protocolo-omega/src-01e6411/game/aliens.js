// Aliens: 6 espécies com modelos procedurais, estilos de luta diferentes e IA de furtividade (? cinza, ? amarelo, ! vermelho).
import * as THREE from 'three';
import { collectParts, partLod } from '../gfx/partlod.js';
import { TEX } from '../gfx/textures.js';
import { lean } from '../gfx/mem.js';
import { buildRobot, robotMat } from './robots.js';
import { loft, limb, claw, rib } from './alienbody.js';
import { box as gbox, cyl as gcyl, sphere as gsphere, cone as gcone, merge, prep, xform } from '../world/geom.js';

// Formas orgânicas: mais segmentos e caixas com cantos arredondados (nada de bloco quadrado)
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function box(w, h, d, x, y, z, ry = 0, color = [1, 1, 1], uvm = 0.25, o = {}) {
  const r = Math.min(w, h, d) * 0.42; const sg = 4;
  const g = new THREE.BoxGeometry(w, h, d, sg, sg, sg); const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i); _c.set(clamp(_v.x, -w / 2 + r, w / 2 - r), clamp(_v.y, -h / 2 + r, h / 2 - r), clamp(_v.z, -d / 2 + r, d / 2 - r));
    _v.sub(_c); const L = _v.length() || 1; _v.multiplyScalar(1 / L); n.setXYZ(i, _v.x, _v.y, _v.z); _v.multiplyScalar(r).add(_c); p.setXYZ(i, _v.x, _v.y, _v.z);
  }
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) * uvm * 2, uv.getY(i) * h * uvm * 2);
  g.translate(0, h / 2, 0); prep(g, color);
  return xform(g, x, y, z, o.rx || 0, ry, o.rz || 0);
}
// membros: cilindro com as pontas arredondadas (juntas), nada de corte reto
function scyl(rt, rb, h, sg, color, uvm = 1) { // cilindro aberto com vários anéis (para poder deformar)
  const g = new THREE.CylinderGeometry(rt, rb, h, sg, Math.max(4, Math.round(h / 0.08)), true);
  const uv = g.attributes.uv; const circ = Math.PI * 2 * Math.max(rt, rb); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * circ * uvm, uv.getY(i) * h * uvm);
  if (h > Math.max(rt, rb) * 3.2) { // músculo: incha no meio e afina perto das juntas
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + 0.5, k = 1 + 0.26 * Math.exp(-(((t - 0.64) / 0.2) ** 2)) - 0.13 * Math.exp(-(((t - 0.16) / 0.14) ** 2)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 1.04); } g.computeVertexNormals();
  }
  g.translate(0, h / 2, 0); return prep(g, color);
}
function cyl(rt, rb, h, seg, x, y, z, color, uvm, o = {}) {
  const sg = Math.max(seg, 14);
  if (o.open || h < Math.max(rt, rb) * 1.2 || Math.min(rt, rb) < 0.012) return gcyl(rt, rb, h, sg, x, y, z, color, uvm, o);
  const parts = [scyl(rt, rb, h, sg, color, uvm), gsphere(rb, 0, 0, 0, color, { ws: sg, hs: 10 }), gsphere(rt, 0, h, 0, color, { ws: sg, hs: 10 })];
  return xform(merge(parts), x, y, z, o.rx || 0, o.ry || 0, o.rz || 0);
}
const cone = (r, h, seg, x, y, z, color, o) => gcone(r, h, r < 0.04 ? 7 : Math.max(seg, 12), x, y, z, color, o);
const sphere = (r, x, y, z, color, o = {}) => o.ico ? gsphere(r, x, y, z, color, o) : gsphere(r, x, y, z, color, { ...o, ws: r < 0.075 ? 11 : Math.max(o.ws || 10, 22), hs: r < 0.075 ? 8 : Math.max(o.hs || 7, 15) }); // bolinhas pequenas gastam menos
// Pele: manchas, veias escuras e sombra nas partes de baixo (oclusão falsa)
function skinify(g) {
  if (!g || !g.attributes || !g.attributes.color) return g;
  const c = g.attributes.color, p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < c.count; i++) {
    const r = c.getX(i), gg = c.getY(i), b = c.getZ(i); if (Math.max(r, gg, b) > 1.15) continue; // partes que brilham ficam como estão
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nz = Math.sin(x * 9.1 + y * 3.7) * Math.sin(z * 8.3 - y * 5.1) * 0.5 + Math.sin(x * 23 + z * 19 + y * 17) * 0.25;
    const ao = 0.58 + 0.42 * clamp(n.getY(i) * 0.5 + 0.55, 0, 1);
    const k = ao * (0.9 + nz * 0.16);
    c.setXYZ(i, r * k * (1 + nz * 0.05), gg * k, b * k * (1 - nz * 0.04));
    // relevo de músculos e caroços: desloca ao longo da normal com ruído suave
    const lump = (Math.sin(x * 11.3 + z * 4.1) * Math.sin(y * 9.7 - x * 3.3) + Math.sin(z * 15.1 + y * 6.2) * 0.5) * 0.011;
    p.setXYZ(i, x + n.getX(i) * lump, y + n.getY(i) * lump, z + n.getZ(i) * lump);
  }
  return g;
}
import { Audio } from '../core/audio.js';
import { clamp, lerp, damp, dampAngle, angDiff, RNG } from '../core/utils.js';
import { G, DIFF, Bus } from './ctx.js';
import { rollAlienDrop } from './items.js';
import { raySphere } from './combat.js';
import { POI, REFUGES, inRefuge, MAP } from '../world/layout.js';

export const SPECIES = {
  rastejador: { name: 'Rastejador', who: 'um Rastejador', hp: 55, walk: 2.6, run: 8.0, radius: 0.5, height: 0.9, eye: 0.6, view: 22, fov: 2.6, night: 1.1, dmg: 9, reach: 1.9, cd: 0.85, rate: 1.0, color: [0.42, 0.36, 0.33], glow: [0.2, 1.5, 1.2], hits: [[0, 0.55, 0, 0.45, 'body'], [0, 0.6, -0.55, 0.4, 'body'], [0, 0.55, 0.65, 0.25, 'head']] },
  sentinela: { name: 'Sentinela', who: 'uma Sentinela', hp: 150, shield: 60, walk: 2.0, run: 4.6, radius: 0.45, height: 2.3, eye: 2.1, view: 44, fov: 1.9, night: 0.6, dmg: 11, range: 36, prefer: 17, cd: 1.7, rate: 1.0, color: [0.52, 0.54, 0.56], glow: [0.4, 2.6, 3.0], hits: [[0, 0.65, 0, 0.32, 'body'], [0, 1.5, 0, 0.42, 'body'], [0, 2.15, 0.12, 0.2, 'head']] },
  colosso: { name: 'Colosso', who: 'um Colosso', hp: 1000, walk: 1.7, run: 3.2, radius: 1.4, height: 4.4, eye: 3.6, view: 34, fov: 1.8, night: 0.6, dmg: 45, reach: 5.5, cd: 2.4, rate: 0.8, color: [0.42, 0.36, 0.34], glow: [3.0, 1.1, 0.4], hits: [[0, 2.6, 0, 1.25, 'body'], [0, 1.3, 0, 0.9, 'body'], [0, 2.5, 1.1, 0.42, 'head'], [0, 3.15, -1.0, 0.55, 'weak'], [1.25, 1.6, 0.4, 0.55, 'body'], [-1.25, 1.6, 0.4, 0.55, 'body']] },
  espectro: { name: 'Espectro', who: 'um Espectro', hp: 120, walk: 2.4, run: 7.0, radius: 0.45, height: 2.6, eye: 2.4, view: 30, fov: 2.2, night: 1.2, dmg: 18, reach: 2.2, cd: 1.3, rate: 1.1, color: [0.5, 0.46, 0.58], glow: [2.2, 0.8, 3.0], hits: [[0, 1.0, 0, 0.32, 'body'], [0, 1.7, 0, 0.36, 'body'], [0, 2.35, 0.05, 0.21, 'head']] },
  vigia: { name: 'Vigia', who: 'um Vigia', hp: 90, walk: 3.0, run: 5.0, radius: 0.6, height: 1.2, eye: 0, view: 50, fov: 0.95, night: 0.9, dmg: 24, range: 40, cd: 2.6, rate: 1.4, fly: 5, color: [0.5, 0.52, 0.56], glow: [0.4, 3.0, 2.6], hits: [[0, 0, 0, 0.62, 'body'], [0, 0, 0.46, 0.26, 'head']] },
  ceifador: { name: 'Ceifador', who: 'um Ceifador', hp: 650, walk: 2.3, run: 6.2, radius: 1.3, height: 5.0, eye: 3.6, view: 42, fov: 2.4, night: 1.0, dmg: 28, reach: 4.4, cd: 1.5, rate: 0.8, color: [0.72, 0.66, 0.58], glow: [2.0, 3.0, 0.35], hits: [[0, 3.3, 0.1, 1.0, 'body'], [0, 2.35, -0.75, 0.75, 'weak'], [0, 3.35, 1.25, 0.45, 'head']] },
  peconhento: { name: 'Peçonhento', who: 'o veneno de um Peçonhento', hp: 140, walk: 2.2, run: 6.6, radius: 0.7, height: 1.2, eye: 0.9, view: 30, fov: 2.4, night: 1.1, dmg: 10, reach: 2.3, cd: 1.2, rate: 1.0, color: [0.5, 0.56, 0.36], glow: [1.2, 3.0, 0.3], hits: [[0, 0.7, 0, 0.62, 'body'], [0, 0.75, 1.05, 0.32, 'head'], [0, 1.0, 0.62, 0.3, 'weak']] },
  retalhador: { name: 'Retalhador', who: 'as garras de um Retalhador', hp: 160, walk: 2.6, run: 8.6, radius: 0.5, height: 2.2, eye: 2.0, view: 34, fov: 2.2, night: 1.2, dmg: 9, reach: 2.1, cd: 1.6, rate: 1.1, color: [0.66, 0.56, 0.54], glow: [3.0, 0.4, 0.3], hits: [[0, 1.35, 0.1, 0.42, 'body'], [0, 0.75, 0, 0.3, 'body'], [0, 2.0, 0.35, 0.22, 'head']] },
  ferrao: { name: 'Ferrão', who: 'o ferrão de um Ferrão', hp: 45, walk: 4.0, run: 9.0, radius: 0.4, height: 0.8, eye: 0, view: 32, fov: 2.6, night: 0.9, dmg: 8, reach: 1.6, cd: 2.2, rate: 1.0, fly: 4, color: [0.8, 0.66, 0.3], glow: [3.0, 2.2, 0.2], hits: [[0, 0, 0, 0.42, 'body'], [0, 0, 0.42, 0.2, 'head']] },
  incendiario: { name: 'Incendiário', who: 'as chamas de um Incendiário', hp: 260, walk: 1.8, run: 4.0, radius: 0.8, height: 2.4, eye: 2.1, view: 30, fov: 1.9, night: 0.7, dmg: 5, range: 9, prefer: 6, cd: 1.5, rate: 0.9, color: [0.36, 0.3, 0.28], glow: [3.0, 1.2, 0.2], hits: [[0, 1.3, 0, 0.65, 'body'], [0, 2.15, 0.3, 0.25, 'head'], [0, 1.6, -0.7, 0.45, 'weak']] },
  criogenico: { name: 'Criogênico', who: 'o gelo de um Criogênico', hp: 170, walk: 2.0, run: 4.8, radius: 0.55, height: 2.6, eye: 2.4, view: 42, fov: 2.0, night: 0.8, dmg: 9, range: 32, prefer: 16, cd: 2.2, reach: 3, rate: 1.0, color: [0.7, 0.78, 0.86], glow: [0.6, 2.2, 3.0], hits: [[0, 1.4, 0, 0.45, 'body'], [0, 0.7, 0, 0.35, 'body'], [0, 2.3, 0.1, 0.24, 'head']] },
  estrangulador: { name: 'Estrangulador', who: 'os tentáculos de um Estrangulador', hp: 300, walk: 1.5, run: 3.5, radius: 0.9, height: 1.9, eye: 1.6, view: 26, fov: 2.6, night: 1.2, dmg: 9, reach: 13, cd: 5, rate: 0.9, color: [0.56, 0.36, 0.42], glow: [2.6, 0.6, 2.8], hits: [[0, 1.1, 0, 0.85, 'body'], [0, 1.25, 0.75, 0.35, 'weak']] },
  bombardeiro: { name: 'Bombardeiro', who: 'a explosão de um Bombardeiro', hp: 60, walk: 2.5, run: 9.5, radius: 0.55, height: 1.3, eye: 1.0, view: 30, fov: 2.6, night: 1.0, dmg: 45, reach: 2.2, cd: 0, rate: 1.2, color: [0.62, 0.5, 0.4], glow: [3.0, 0.9, 0.2], hits: [[0, 0.95, -0.1, 0.62, 'weak'], [0, 0.75, 0.6, 0.24, 'head']] },
  cuspidor: { name: 'Cuspidor', who: 'um Cuspidor', hp: 130, walk: 1.9, run: 4.2, radius: 0.75, height: 1.6, eye: 1.3, view: 36, fov: 2.0, night: 0.8, dmg: 14, range: 30, prefer: 17, cd: 2.4, reach: 2.0, rate: 0.9, color: [0.44, 0.47, 0.32], glow: [1.6, 3.0, 0.3], hits: [[0, 1.0, 0, 0.68, 'body'], [0, 1.5, -0.22, 0.46, 'weak'], [0, 0.95, 0.78, 0.3, 'head']] },
  // robôs de segurança da Corporação Vértice (na Terra): lutam como a Sentinela, o Vigia e o Colosso
  robo: { name: 'Robô de segurança', who: 'um robô da Vértice', like: 'sentinela', robot: true, hp: 130, shield: 30, walk: 2.1, run: 4.8, radius: 0.45, height: 2.0, eye: 1.8, view: 40, fov: 1.9, night: 1, dmg: 10, range: 34, prefer: 14, cd: 1.8, rate: 1, color: [0.86, 0.88, 0.9], glow: [3.0, 1.1, 0.2], hits: [[0, 0.6, 0, 0.32, 'body'], [0, 1.35, 0, 0.4, 'body'], [0, 1.83, 0.03, 0.22, 'head']] },
  drone: { name: 'Drone de vigilância', who: 'um drone da Vértice', like: 'vigia', robot: true, hp: 70, walk: 3.4, run: 5.4, radius: 0.55, height: 1.0, eye: 0, view: 46, fov: 1.0, night: 1, dmg: 18, range: 36, cd: 2.8, rate: 1.4, fly: 4.2, color: [0.84, 0.86, 0.88], glow: [3.0, 1.1, 0.2], hits: [[0, 0, 0, 0.6, 'body'], [0, 0, 0.42, 0.24, 'head']] },
  tita: { name: 'Titã da Vértice', who: 'o Titã da Vértice', like: 'colosso', robot: true, hp: 1500, walk: 1.8, run: 3.4, radius: 1.4, height: 4.4, eye: 3.6, view: 60, fov: 3.0, night: 1, dmg: 40, reach: 5.5, cd: 2.6, rate: 0.8, color: [0.8, 0.82, 0.85], glow: [3.2, 0.7, 0.15], hits: [[0, 2.6, 0, 1.25, 'body'], [0, 1.3, 0, 0.9, 'body'], [0, 2.55, 1.1, 0.45, 'head'], [0, 3.15, -1.05, 0.62, 'weak']] },
};

// Visual novo: pele furta-cor (verde-água, azul, roxo), veias e antenas brilhando
const LOOK = {
  rastejador: { color: [0.13, 0.3, 0.42], glow: [0.3, 1.9, 1.7] },
  sentinela: { color: [0.36, 0.34, 0.5], glow: [0.4, 1.8, 2.0] },
  colosso: { color: [0.17, 0.36, 0.3], glow: [1.5, 0.75, 0.2] },
  espectro: { color: [0.2, 0.11, 0.3], glow: [1.4, 0.5, 2.2] },
  vigia: { color: [0.17, 0.22, 0.48], glow: [0.4, 1.6, 2.2] },
  ceifador: { color: [0.15, 0.17, 0.34] },
  peconhento: { color: [0.15, 0.37, 0.33], glow: [0.5, 2.0, 1.2] },
  retalhador: { color: [0.46, 0.46, 0.38], glow: [0.3, 1.9, 1.8] },
  ferrao: { color: [0.14, 0.24, 0.44] },
  incendiario: { color: [0.24, 0.19, 0.29] },
  criogenico: { color: [0.36, 0.56, 0.6], glow: [0.6, 1.9, 2.4] },
  estrangulador: { color: [0.3, 0.15, 0.37], glow: [1.2, 0.6, 2.2] },
  bombardeiro: { color: [0.22, 0.2, 0.46] },
  cuspidor: { color: [0.18, 0.4, 0.38], glow: [0.22, 0.85, 0.4] },
};
for (const [k, v] of Object.entries(LOOK)) Object.assign(SPECIES[k], v);
// Ataques extras de cada espécie (além dos que cada uma já tinha)
const EXTRA = {
  rastejador: ['tail', 'acid'],
  sentinela: ['spines', 'roar', 'tail'],
  colosso: ['spines', 'roar', 'tail', 'acid'],
  espectro: ['pounce', 'tail'],
  vigia: ['spines'],
  ceifador: ['spines', 'roar', 'pounce'],
  peconhento: ['pounce', 'acid', 'tail'],
  retalhador: ['pounce', 'roar', 'tail'],
  ferrao: ['pounce'],
  incendiario: ['roar', 'tail', 'spines'],
  criogenico: ['pounce', 'tail', 'spines'],
  estrangulador: ['acid', 'roar'],
  bombardeiro: ['pounce', 'tail'],
  cuspidor: ['pounce', 'tail', 'roar'],
};
const XNAME = { pounce: 'bote', tail: 'golpe de cauda', acid: 'cuspe de ácido', roar: 'rugido', spines: 'chuva de espinhos' };

// Tamanho de cada espécie (os aliens pequenos ficaram bem maiores e mais ameaçadores)
const SCALE = { rastejador: 1.45, sentinela: 1.12, espectro: 1.15, vigia: 1.3, cuspidor: 1.3, peconhento: 1.7, retalhador: 1.3, ferrao: 1.9, incendiario: 1.3, criogenico: 1.18, estrangulador: 1.4, bombardeiro: 1.5 };
for (const [k, d] of Object.entries(SPECIES)) {
  const sc = SCALE[k] || 1; d.scale = sc; if (sc === 1) continue;
  d.radius *= sc; d.height *= sc; d.eye *= sc; if (d.reach && d.reach < 4) d.reach *= Math.min(sc, 1.35);
  d.hits = d.hits.map((h) => [h[0] * sc, h[1] * sc, h[2] * sc, h[3] * sc, h[4]]);
}
// ---------- Modelos ----------
const GEO = {};
const geo = (k, fn) => GEO[k] || (GEO[k] = skinify(fn()));
// malhas só deste alien: a cópia da página some depois de desenhar, e a da placa de vídeo some junto com ele
const ownGeo = (B, fn) => { const sh = new Set([...Object.values(GEO), SHIELD_GEO, CONE_GEO]); B.root.traverse((o) => { if (o.isMesh && o.geometry && !sh.has(o.geometry)) fn(o.geometry); }); };
let SHIELD_GEO = null, CONE_GEO = null;
// textura da pele em tons de cinza: a cor vem de cada espécie (verde-água, azul, roxo...)
const GRAY = new Map();
// feitas antes de as imagens saírem da página
export function prepGray() { TEX.gray ||= []; for (const k of ['flesh', 'chitin']) if (TEX[k] && !GRAY.has(TEX[k])) TEX.gray.push(grayTex(TEX[k])); }
function grayTex(t) {
  if (!t || !t.image || !t.image.width) return t; if (GRAY.has(t)) return GRAY.get(t);
  const img = t.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, cv.width, cv.height), a = d.data; let sum = 0; for (let i = 0; i < a.length; i += 4) sum += a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; const k = 215 / (sum / (a.length / 4) || 1);
  for (let i = 0; i < a.length; i += 4) { const l = Math.min(255, 215 + ((a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * k - 215) * 0.4); a[i] = a[i + 1] = a[i + 2] = l; }
  cx.putImageData(d, 0, 0); const g = new THREE.CanvasTexture(cv); g.wrapS = t.wrapS; g.wrapT = t.wrapT; g.repeat.copy(t.repeat); g.colorSpace = t.colorSpace; g.anisotropy = t.anisotropy; GRAY.set(t, g); return g;
}
// pele viva: poros e escamas em relevo, sujeira escura nas dobras, faixas molhadas que brilham,
// veias que pulsam com o coração e contorno brilhante na cor da espécie
export const ALIEN_T = { value: 0 };
function skinFX(m, rim, shell) {
  if (rim) m.userData.rim = { value: rim };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAT = ALIEN_T; if (rim) sh.uniforms.rimCol = m.userData.rim;
    sh.vertexShader = 'varying vec3 vAO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vAO = position;');
    sh.fragmentShader = 'varying vec3 vAO;\nuniform float uAT;\n' + (rim ? 'uniform vec3 rimCol;\n' : '') + 'float gCell = 1.0;\n'
      + 'float ah(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n'
      + 'float an(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(ah(i), ah(i+vec3(1,0,0)), f.x), mix(ah(i+vec3(0,1,0)), ah(i+vec3(1,1,0)), f.x), f.y), mix(mix(ah(i+vec3(0,0,1)), ah(i+vec3(1,0,1)), f.x), mix(ah(i+vec3(0,1,1)), ah(i+vec3(1,1,1)), f.x), f.y), f.z); }\n'
      + 'float acell(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 1.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z); vec3 r = o + vec3(ah(i + o), ah(i + o + 7.1), ah(i + o + 3.3)) - f; d = min(d, dot(r, r)); } return sqrt(d); }\n'
      + sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  { float w = smoothstep(0.55, 0.8, an(vAO * vec3(3.0, 9.0, 3.0) + vec3(0.0, -uAT * 0.05, 0.0)));   // faixas molhadas escorrendo
    roughnessFactor = clamp(roughnessFactor - w * 0.2, 0.08, 1.0); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float fd = clamp(1.0 - length(fwidth(vAO * 9.0)) * 3.5, 0.0, 1.0);
    gCell = acell(vAO * ${shell ? '6.0' : '9.0'}); float b = (${shell ? '1.0 - smoothstep(0.0, 0.5, gCell)' : 'smoothstep(0.05, 0.6, gCell)'}) * fd;   // ${shell ? 'placas' : 'escamas e poros'}
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float bx = dFdx(b), by = dFdy(b);
    vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
    normal = normalize(abs(det) * normal - sign(det) * (bx * r1 + by * r2) * ${shell ? '0.14' : '0.09'}); }`)
        .replace('#include <lights_physical_fragment>', `{ float cv = clamp(length(fwidth(normalize(vNormal))) * 2.2 - 0.1, 0.0, 1.0);   // dobras e junções mais escuras
    float sc = ${shell ? 'mix(0.8, 1.0, smoothstep(0.0, 0.15, gCell))' : 'mix(0.82, 1.05, smoothstep(0.0, 0.45, gCell))'};
    float pt = smoothstep(0.36, 0.66, an(vAO * vec3(3.1, 3.1, 4.6) + 3.7)), pf = an(vAO * 17.0);   // manchas de bicho: pele escura e clara, com pintinhas
    diffuseColor.rgb *= mix(1.0, 0.7, cv * 0.5) * sc * mix(0.5, 1.12, pt) * mix(0.82, 1.12, pf);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.28, 0.92, 0.74), (1.0 - pt) * 0.55); }
#include <lights_physical_fragment>`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float beat = pow(max(0.0, sin(uAT * 5.2 + vAO.y * 3.0)), 6.0) + 0.6 * pow(max(0.0, sin(uAT * 5.2 + 0.9 + vAO.y * 3.0)), 8.0);
    totalEmissiveRadiance *= 0.7 + 0.55 * beat;   // veias pulsando
    ${rim ? 'float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6); totalEmissiveRadiance += rimCol * rimF;' : ''}
    float sss = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 1.4);   // luz atravessando a pele fina das bordas
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.55, 0.25, 0.2) * sss * ${shell ? '0.05' : '0.12'}; }`);
  };
  m.customProgramCacheKey = () => 'alienSkin' + (rim ? 'R' : '') + (shell ? 'S' : '');
  return m;
}
function addRim(m, col, k = 1) { return skinFX(m, new THREE.Color(col[0], col[1], col[2]).multiplyScalar(k), false); }
function baseMat(sp) {
  // pele/carapaça orgânica, úmida, com relevo; as rachaduras brilham de leve na cor da espécie
  const m = new THREE.MeshPhysicalMaterial({ map: grayTex(TEX.flesh), normalMap: TEX.fleshN, normalScale: new THREE.Vector2(0.75, 0.75), emissiveMap: TEX.fleshE, emissive: new THREE.Color(sp.glow[0] / 9, sp.glow[1] / 9, sp.glow[2] / 9), emissiveIntensity: 1.0, vertexColors: true, roughness: 0.5, metalness: 0.03, clearcoat: 0.5, clearcoatRoughness: 0.24, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.2, 0.45, 0.5), iridescence: 0.35, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 560] });
  const g = sp.glow, gm = Math.max(g[0], g[1], g[2]) || 1;
  addRim(m, [g[0] / gm, g[1] / gm, g[2] / gm], 0.2);
  return m;
}
function chitinMat(emi = [0.05, 0.02, 0], o = {}) {
  const sh = o.shell; // carapaça de inseto; o padrão é pele orgânica úmida
  return skinFX(new THREE.MeshPhysicalMaterial({ map: grayTex(sh ? TEX.chitin : TEX.flesh), normalMap: sh ? TEX.chitinN : TEX.fleshN, normalScale: new THREE.Vector2(sh ? 1.2 : 1.6, sh ? 1.2 : 1.6), roughness: o.rough ?? (sh ? 0.5 : 0.48), metalness: 0.03, clearcoat: Math.min(o.cc ?? 0.5, 0.55), clearcoatRoughness: sh ? 0.32 : 0.38, sheen: sh ? 0 : 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color(0.35, 0.22, 0.2), emissive: new THREE.Color(...emi), emissiveMap: sh ? TEX.chitinE : TEX.fleshE, emissiveIntensity: sh ? 0.8 : 1.4, vertexColors: true, ...(o.extra || {}) }), null, !!sh);
}
function mk(g, mat, parent, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z); parent.add(m); return m; }
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

function buildModel(species) {
  const sp = SPECIES[species]; const root = new THREE.Group(); const B = { root };
  const mat = sp.robot ? robotMat() : baseMat(sp); const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
  const C = sp.color, D = C.map((c) => c * 0.6), GL = sp.glow;
  B.mat = mat; B.glowMat = glowMat;
  const body = grp(root); B.body = body;
  if (sp.robot) {
    buildRobot(species, B, root, body, { mk, grp, geo: (k, fn) => GEO[k] || (GEO[k] = fn()), merge, box, cyl, sphere, cone: () => { if (!CONE_GEO) { CONE_GEO = new THREE.ConeGeometry(4.2, 16, 20, 1, true); CONE_GEO.translate(0, -8, 0); CONE_GEO.rotateX(-Math.PI / 2); } return CONE_GEO; } });
    if (species === 'robo') {
      if (!SHIELD_GEO) SHIELD_GEO = new THREE.SphereGeometry(1.35, 20, 14);
      B.shieldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.9, 0.3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      B.shield = new THREE.Mesh(SHIELD_GEO, B.shieldMat); B.shield.position.y = 1.1; B.shield.scale.set(0.7, 0.95, 0.7); root.add(B.shield);
    }
  } else if (species === 'rastejador') {
    const BK = C.map((v) => v * 0.38), BY = [0.5, 0.44, 0.36], CL = [0.09, 0.08, 0.09];
    mk(geo('r_body', () => merge([
      loft([[0, 0.6, -1.3, 0.06, 0.05], [0, 0.66, -1.05, 0.26, 0.2], [0, 0.7, -0.7, 0.4, 0.3], [0, 0.66, -0.35, 0.33, 0.24], [0, 0.6, -0.1, 0.2, 0.17], [0, 0.6, 0.12, 0.29, 0.22], [0, 0.6, 0.36, 0.3, 0.2], [0, 0.57, 0.6, 0.17, 0.14]], C, { back: BK, belly: BY, plates: 9, keel: 0.12, seg: 60, rad: 22 }),
      ...Array.from({ length: 6 }, (_, i) => { const s = i % 2 ? -1 : 1, z = [0.36, 0.02, -0.4][i >> 1]; return sphere(0.1, s * 0.22, 0.57, z, BK, { sx: 1.2, sy: 1.1 }); })])), mat, body);
    mk(geo('r_glow', () => merge(Array.from({ length: 5 }, (_, i) => [-1, 1].map((s) => sphere(0.026 - i * 0.002, s * (0.3 - Math.abs(i - 1.5) * 0.03), 0.8 - Math.abs(i - 1.2) * 0.03, -0.42 - i * 0.14, GL, { sx: 1.7, sy: 0.6 }))).flat())), glowMat, body);
    const head = grp(body, 0, 0.55, 0.62); B.head = head;
    mk(geo('r_head', () => merge([
      loft([[0, 0.03, -0.12, 0.13, 0.11], [0, 0.05, 0.02, 0.23, 0.15], [0, 0.04, 0.16, 0.21, 0.13], [0, 0.0, 0.31, 0.12, 0.085], [0, -0.02, 0.4, 0.05, 0.04]], C, { back: BK, belly: BY, keel: 0.2, seg: 26, rad: 20 }),
      loft([[-0.2, 0.09, 0.05, 0.03, 0.03], [-0.13, 0.15, 0.2, 0.05, 0.035], [-0.03, 0.09, 0.33, 0.02, 0.02]], BK, { rad: 9, seg: 10 }), loft([[0.2, 0.09, 0.05, 0.03, 0.03], [0.13, 0.15, 0.2, 0.05, 0.035], [0.03, 0.09, 0.33, 0.02, 0.02]], BK, { rad: 9, seg: 10 }),
      loft([[0, -0.08, 0.02, 0.13, 0.05], [0, -0.12, 0.18, 0.11, 0.04], [0, -0.1, 0.32, 0.04, 0.025]], BK, { rad: 12, seg: 10 })])), mat, head);
    B.mand = [];
    for (const s of [-1, 1]) { const m = grp(head, s * 0.12, -0.05, 0.2); mk(geo('r_mand' + s, () => loft([[0, 0, 0, 0.045, 0.045], [s * 0.1, -0.02, 0.13, 0.04, 0.045], [s * 0.09, -0.04, 0.27, 0.025, 0.03], [-s * 0.02, -0.05, 0.37, 0.004, 0.004]], CL, { rad: 9, seg: 14 })), mat, m); m.rotation.y = -s * 0.3; B.mand.push(m); }
    B.legs = [];
    for (let i = 0; i < 6; i++) { const s = i < 3 ? 1 : -1; const z = [0.35, 0.0, -0.4][i % 3]; const g = grp(body, s * 0.24, 0.55, z); const gg = geo('r_leg' + s, () => merge([
      loft([[0, 0, 0, 0.05, 0.05], [s * 0.16, 0.12, 0, 0.075, 0.085], [s * 0.34, 0.23, 0, 0.055, 0.06], [s * 0.46, 0.25, 0, 0.05, 0.052]], C, { side: [0, 0, 1], back: BK, belly: BY, rad: 11, seg: 14 }),
      loft([[s * 0.44, 0.27, 0, 0.045, 0.05], [s * 0.53, 0.12, 0, 0.058, 0.062], [s * 0.64, -0.14, 0, 0.034, 0.036], [s * 0.74, -0.38, 0, 0.022, 0.022], [s * 0.8, -0.54, 0.01, 0.004, 0.004]], BK, { side: [0, 0, 1], rad: 10, seg: 18, belly: C }),
      cone(0.022, 0.13, 6, s * 0.48, 0.27, 0, CL, { rz: -s * 0.7 }), cone(0.014, 0.08, 6, s * 0.61, 0.0, 0, CL, { rz: -s * 1.2 }), cone(0.012, 0.07, 6, s * 0.67, -0.16, 0, CL, { rz: -s * 1.25 })])); mk(gg, mat, g); g.userData.s = s; B.legs.push(g); }
  } else if (species === 'sentinela') {
    const BK = C.map((v) => v * 0.4), BY = [0.55, 0.5, 0.5], AR = [0.12, 0.12, 0.15], CL = [0.08, 0.08, 0.09];
    const hips = grp(body, 0, 1.15, 0); B.hips = hips;
    mk(geo('s_pelvis', () => merge([loft([[0, -0.2, 0, 0.1, 0.09], [0, -0.1, 0, 0.19, 0.13], [0, 0.02, 0, 0.15, 0.1], [0, 0.12, 0, 0.11, 0.085]], C, { back: BK, belly: BY, seg: 18 }), ...[-1, 1].map((s) => loft([[s * 0.08, 0.06, 0.1, 0.03, 0.02], [s * 0.16, -0.06, 0.11, 0.07, 0.025], [s * 0.17, -0.2, 0.08, 0.04, 0.02], [s * 0.16, -0.27, 0.06, 0.01, 0.01]], AR, { seg: 12, rad: 10 }))])), mat, hips);
    const torso = grp(hips, 0, 0.05, 0); B.torso = torso;
    mk(geo('s_torso', () => merge([
      loft([[0, -0.03, 0, 0.1, 0.08], [0, 0.1, 0.01, 0.12, 0.095], [0, 0.26, 0.0, 0.19, 0.13], [0, 0.44, -0.01, 0.27, 0.165], [0, 0.58, -0.02, 0.25, 0.14], [0, 0.69, -0.02, 0.12, 0.09], [0, 0.82, 0.02, 0.07, 0.075]], C, { back: BK, belly: BY, ribs: 5, seg: 40, rad: 20 }),
      // couraça do peito em duas placas, coluna saliente e ombreiras
      ...[-1, 1].map((s) => loft([[s * 0.05, 0.6, 0.09, 0.05, 0.03], [s * 0.13, 0.5, 0.14, 0.11, 0.035], [s * 0.1, 0.36, 0.13, 0.08, 0.03], [s * 0.05, 0.24, 0.1, 0.03, 0.02]], AR, { seg: 14, rad: 12, belly: C })),
      ...Array.from({ length: 7 }, (_, i) => cone(0.03, 0.09 + Math.sin(i / 6 * 3.1) * 0.07, 6, 0, 0.08 + i * 0.09, -0.09 - Math.sin(i / 6 * 3.1) * 0.06, CL, { rx: -1.9 })),
      ...[-1, 1].flatMap((s) => [loft([[s * 0.2, 0.68, 0, 0.09, 0.05], [s * 0.34, 0.68, 0, 0.13, 0.075], [s * 0.45, 0.56, 0, 0.1, 0.05], [s * 0.49, 0.44, 0, 0.02, 0.015]], AR, { side: [0, 0, 1], seg: 14, rad: 14, belly: C }), cone(0.028, 0.2, 7, s * 0.4, 0.7, -0.02, CL, { rz: -s * 0.7, rx: -0.3 })])])), mat, torso);
    mk(geo('s_tglow', () => merge([sphere(0.035, 0, 0.43, 0.165, GL, { sx: 0.8, sy: 1.6, sz: 0.5 }), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => sphere(0.014, s * (0.1 + i * 0.03), 0.3 - i * 0.055, 0.125 - i * 0.012, GL, { sx: 1.8, sz: 0.6 })))])), glowMat, torso);
    const head = grp(torso, 0, 0.82, 0.05); B.head = head;
    mk(geo('s_head', () => merge([
      loft([[0, 0.2, -0.32, 0.03, 0.03], [0, 0.22, -0.2, 0.09, 0.075], [0, 0.18, -0.05, 0.125, 0.12], [0, 0.13, 0.08, 0.115, 0.115], [0, 0.08, 0.18, 0.08, 0.075], [0, 0.04, 0.24, 0.03, 0.03]], C, { back: BK, belly: BY, keel: 0.22, plates: 5, seg: 34, rad: 20 }),
      ...[-1, 1].map((s) => loft([[s * 0.03, 0.17, 0.19, 0.016, 0.014], [s * 0.09, 0.18, 0.14, 0.03, 0.018], [s * 0.14, 0.2, 0.0, 0.015, 0.012]], AR, { rad: 8, seg: 9 })),
      ...[-1, 1].map((s) => claw(s * 0.05, 0.03, 0.17, 0.13, 0.018, CL, { sx: -s * 0.4, bend: 0.5 }))])), mat, head);
    mk(geo('s_visor', () => merge([-1, 1].map((s) => sphere(0.022, s * 0.062, 0.135, 0.185, GL, { sx: 1.7, sy: 0.6, sz: 0.7 })))), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(torso, s * 0.33, 0.55, 0); mk(geo('s_up', () => limb(0.44, 0.066, 0.045, C, { back: BK, belly: BY })), mat, sh);
      const el = grp(sh, 0, -0.44, 0); mk(geo(s < 0 ? 's_cannon' : 's_fore', () => s < 0
        ? merge([loft([[0, 0.02, 0, 0.05, 0.05], [0, -0.12, 0, 0.1, 0.11], [0, -0.34, 0, 0.105, 0.115], [0, -0.52, 0, 0.075, 0.08], [0, -0.68, 0, 0.06, 0.06], [0, -0.76, 0, 0.045, 0.045]], AR, { plates: 5, seg: 30, rad: 16, belly: C }), ...[0, 1, 2, 3].map((k) => { const an = k * Math.PI / 2 + 0.78; return claw(Math.cos(an) * 0.05, -0.6, Math.sin(an) * 0.05, 0.24, 0.018, CL, { bend: 0.05 }); })])
        : merge([limb(0.38, 0.055, 0.032, C, { back: BK, belly: BY }), loft([[0, -0.36, 0, 0.03, 0.03], [0, -0.43, 0.01, 0.055, 0.03], [0, -0.5, 0.01, 0.045, 0.022]], BK, { seg: 8, rad: 10 }), ...[-0.04, 0, 0.04].map((x) => claw(x, -0.47, 0.01, 0.2, 0.015, CL, { bend: 0.3 })), claw(0.05, -0.42, 0.02, 0.12, 0.014, CL, { bend: 0.6 }), cone(0.022, 0.16, 6, 0, -0.08, -0.04, CL, { rx: -2.3 })])), mat, el);
      if (s < 0) { mk(geo('s_cglow', () => merge([sphere(0.042, 0, -0.77, 0, GL, {}), ...[0, 1, 2].map((i) => sphere(0.014, 0, -0.2 - i * 0.13, 0.112 - i * 0.012, GL, { sx: 2, sz: 0.5 }))])), glowMat, el); B.muzzle = grp(el, 0, -0.78, 0); }
      B.arms.push({ sh, el, s });
    }
    B.legs = [];
    for (const s of [1, -1]) { const th = grp(hips, s * 0.13, -0.1, 0); mk(geo('s_th', () => merge([limb(0.55, 0.095, 0.055, C, { back: BK, belly: BY, bow: 0.035 }), loft([[0, -0.06, 0.085, 0.04, 0.02], [0, -0.24, 0.125, 0.065, 0.025], [0, -0.44, 0.08, 0.03, 0.018]], AR, { seg: 10, rad: 10 })])), mat, th); const kn = grp(th, 0, -0.55, 0); mk(geo('s_sh', () => merge([limb(0.5, 0.062, 0.034, BK, { belly: C, bow: -0.035 }), loft([[0, 0.05, 0.05, 0.03, 0.02], [0, -0.04, 0.075, 0.055, 0.03], [0, -0.22, 0.05, 0.03, 0.018]], AR, { seg: 10, rad: 10 }), loft([[0, -0.44, -0.05, 0.04, 0.045], [0, -0.5, 0.03, 0.055, 0.045], [0, -0.535, 0.13, 0.05, 0.022]], BK, { seg: 10, rad: 10 }), ...[-0.035, 0.035].map((x) => loft([[x, -0.52, 0.12, 0.022, 0.024], [x * 1.4, -0.525, 0.2, 0.016, 0.018], [x * 1.5, -0.545, 0.27, 0.003, 0.003]], CL, { seg: 8, rad: 7 })), claw(0, -0.36, -0.03, 0.12, 0.016, CL, { bend: -0.6 })])), mat, kn); B.legs.push({ th, kn, s }); }
    if (!SHIELD_GEO) SHIELD_GEO = new THREE.SphereGeometry(1.35, 20, 14);
    B.shieldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.6, 2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    B.shield = new THREE.Mesh(SHIELD_GEO, B.shieldMat); B.shield.position.y = 1.3; B.shield.scale.set(0.8, 1.1, 0.8); root.add(B.shield);
  } else if (species === 'colosso') {
    const torso = grp(body, 0, 2.4, 0); B.torso = torso;
    mk(geo('c_torso', () => merge([loft([[0, -1.05, -0.35, 0.45, 0.4], [0, -0.6, -0.3, 0.85, 0.72], [0, -0.05, -0.08, 1.12, 0.95], [0, 0.42, 0.1, 1.28, 1.0], [0, 0.62, 0.45, 1.0, 0.8], [0, 0.42, 0.85, 0.52, 0.48], [0, 0.2, 1.12, 0.32, 0.28]], C, { back: D.map((v) => v * 0.7), belly: [0.5, 0.42, 0.34], seg: 54, rad: 26, mod: (t, a, up) => 1 + 0.045 * Math.sin(a * 5) * (up < 0.2 ? 1 : 0.3) + 0.03 * Math.sin(t * 40) * (up < -0.2 ? 1 : 0) }), ...[-1, 1].flatMap((s) => [sphere(0.5, s * 0.62, 0.42, 0.62, C, { sx: 1.1, sy: 0.85, sz: 0.55 }), loft([[s * 0.3, 0.75, 0.75, 0.16, 0.14], [s * 0.7, 0.95, 0.45, 0.3, 0.25], [s * 1.1, 0.75, 0.3, 0.32, 0.3]], C, { seg: 12, side: [0, 0, 1] })])])), mat, torso);
    mk(geo('c_armor', () => merge([loft([[0, -0.85, -0.85, 0.25, 0.08], [0, -0.35, -1.0, 0.72, 0.2], [0, 0.3, -0.92, 1.05, 0.28], [0, 0.95, -0.55, 1.12, 0.3], [0, 1.25, 0.05, 0.95, 0.26], [0, 1.12, 0.6, 0.55, 0.16], [0, 0.9, 0.85, 0.2, 0.06]], [0.17, 0.16, 0.17], { plates: 7, keel: 0.5, seg: 60, rad: 26, belly: [0.1, 0.09, 0.1] }), ...[-1, 1].flatMap((s) => [loft([[s * 0.12, 0.35, 1.12, 0.1, 0.05], [s * 0.45, 0.15, 1.02, 0.34, 0.09], [s * 0.42, -0.3, 0.9, 0.28, 0.08], [s * 0.2, -0.62, 0.7, 0.08, 0.04]], [0.17, 0.16, 0.17], { seg: 16, belly: C }), loft([[s * 0.8, 1.05, 0.35, 0.3, 0.12], [s * 1.25, 1.02, 0.3, 0.5, 0.2], [s * 1.6, 0.62, 0.3, 0.42, 0.14], [s * 1.68, 0.2, 0.3, 0.1, 0.05]], [0.17, 0.16, 0.17], { side: [0, 0, 1], plates: 3, seg: 20, belly: C }), cone(0.12, 0.7, 9, s * 1.2, 1.12, 0.1, [0.62, 0.58, 0.46], { rz: -s * 0.55, rx: -0.4 }), cone(0.09, 0.48, 9, s * 1.45, 0.92, 0.35, [0.62, 0.58, 0.46], { rz: -s * 0.95 })])])), mat, torso);
    B.weak = mk(geo('c_weak', () => sphere(0.5, 0, 0.75, -1.0, GL, { ws: 12, hs: 8 })), glowMat, torso);
    const head = grp(torso, 0, 0.1, 1.05); B.head = head;
    mk(geo('c_head', () => merge([loft([[0, 0.1, -0.25, 0.32, 0.3], [0, 0.1, 0.0, 0.42, 0.33], [0, 0.04, 0.22, 0.36, 0.26], [0, -0.06, 0.42, 0.24, 0.16], [0, -0.1, 0.54, 0.12, 0.08]], C, { back: D.map((v) => v * 0.6), belly: [0.5, 0.42, 0.34], keel: 0.18, seg: 26, rad: 20 }), loft([[-0.36, 0.14, 0.12, 0.06, 0.06], [-0.2, 0.2, 0.36, 0.1, 0.07], [0, 0.16, 0.42, 0.09, 0.07], [0.2, 0.2, 0.36, 0.1, 0.07], [0.36, 0.14, 0.12, 0.06, 0.06]], [0.17, 0.16, 0.17], { side: [0, 0, 1], seg: 20, rad: 10 }), loft([[0, -0.18, 0.0, 0.3, 0.12], [0, -0.27, 0.26, 0.3, 0.1], [0, -0.24, 0.5, 0.18, 0.07]], D, { seg: 14 }), ...[-1, 1].flatMap((s) => [loft([[s * 0.2, -0.22, 0.42, 0.07, 0.07], [s * 0.34, -0.14, 0.58, 0.06, 0.06], [s * 0.34, 0.1, 0.72, 0.035, 0.035], [s * 0.28, 0.26, 0.76, 0.005, 0.005]], [0.62, 0.58, 0.46], { seg: 14, rad: 9 }), loft([[s * 0.32, 0.18, -0.05, 0.09, 0.09], [s * 0.56, 0.32, -0.12, 0.07, 0.07], [s * 0.7, 0.58, 0.05, 0.035, 0.035], [s * 0.66, 0.78, 0.22, 0.005, 0.005]], [0.62, 0.58, 0.46], { seg: 16, rad: 10, side: [0, 0, 1] })])])), mat, head);
    mk(geo('c_eyes', () => merge([-1, 1].flatMap((s) => [sphere(0.045, s * 0.17, 0.1, 0.44, GL, { sx: 1.4, sy: 0.7 }), sphere(0.026, s * 0.28, 0.12, 0.34, GL, {})]))), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(torso, s * 1.15, 0.55, 0.3); mk(geo('c_up', () => merge([sphere(0.46, 0, -0.1, 0, C, { sx: 1.0, sy: 1.1 }), limb(1.25, 0.36, 0.25, C, { fat: 1.25, rad: 18, back: D.map((v) => v * 0.7), belly: [0.46, 0.39, 0.32] })])), mat, sh);
      const el = grp(sh, 0, -1.25, 0); mk(geo('c_fore', () => merge([loft([[0, 0.06, 0, 0.26, 0.26], [0, -0.25, 0.02, 0.4, 0.42], [0, -0.7, 0.03, 0.42, 0.44], [0, -1.12, 0.02, 0.3, 0.3], [0, -1.3, 0.04, 0.38, 0.36], [0, -1.52, 0.06, 0.4, 0.36], [0, -1.64, 0.06, 0.2, 0.2]], C, { back: [0.17, 0.16, 0.17], belly: C, plates: 6, seg: 44, rad: 20 }), ...[-0.27, -0.09, 0.09, 0.27].map((x) => loft([[x, -1.38, 0.22, 0.1, 0.1], [x, -1.5, 0.4, 0.1, 0.11], [x, -1.66, 0.36, 0.09, 0.09], [x, -1.7, 0.2, 0.05, 0.05]], D, { seg: 12, rad: 9 })), ...[-0.27, -0.09, 0.09, 0.27].map((x) => cone(0.05, 0.22, 8, x, -1.47, 0.46, [0.62, 0.58, 0.46], { rx: 1.3 }))])), mat, el);
      B.arms.push({ sh, el, s });
    }
    B.legs = [];
    for (const s of [1, -1]) { const th = grp(body, s * 0.55, 1.6, -0.3); mk(geo('c_th', () => limb(0.85, 0.42, 0.3, C, { fat: 1.12, rad: 18, back: D.map((v) => v * 0.7) })), mat, th); const kn = grp(th, 0, -0.85, 0); mk(geo('c_sh', () => merge([limb(0.7, 0.32, 0.27, C, { rad: 16, back: [0.17, 0.16, 0.17] }), loft([[0, -0.6, -0.2, 0.26, 0.2], [0, -0.66, 0.1, 0.34, 0.16], [0, -0.7, 0.36, 0.3, 0.1]], D, { seg: 12 }), ...[-0.2, 0, 0.2].map((x) => loft([[x, -0.68, 0.34, 0.1, 0.09], [x * 1.15, -0.7, 0.5, 0.07, 0.065], [x * 1.2, -0.76, 0.66, 0.006, 0.006]], [0.62, 0.58, 0.46], { seg: 9, rad: 8 })), box(0.6, 0.18, 0.75, 0, -0.75, 0.12, 0, D, 0.5)])), mat, kn); B.legs.push({ th, kn, s }); }
  } else if (species === 'espectro') {
    mat.transparent = true; mat.opacity = 0.15; mat.depthWrite = false;
    const torso = grp(body, 0, 1.3, 0); B.torso = torso;
    mk(geo('e_torso', () => merge([loft([[0, -1.15, -0.3, 0.02, 0.02], [0, -0.75, -0.16, 0.09, 0.08], [0, -0.3, -0.04, 0.14, 0.11], [0, 0.05, 0, 0.11, 0.09], [0, 0.35, 0, 0.19, 0.13], [0, 0.62, -0.01, 0.26, 0.14], [0, 0.76, -0.01, 0.16, 0.1], [0, 0.92, 0.02, 0.06, 0.065]], C, { back: D, ribs: 9, seg: 50, rad: 18 }), ...[0, 1, 2, 3, 4].map((i) => loft([[(i - 2) * 0.06, -0.25, -0.04, 0.04, 0.012], [(i - 2) * 0.1, -0.7, -0.14 - (i % 2) * 0.08, 0.05, 0.01], [(i - 2) * 0.12, -1.2 + (i % 2) * 0.15, -0.34, 0.004, 0.003]], D, { seg: 12, rad: 8 }))])), mat, torso);
    const head = grp(torso, 0, 0.88, 0.02); B.head = head;
    mk(geo('e_head', () => loft([[0, 0.46, -0.3, 0.02, 0.02], [0, 0.4, -0.18, 0.07, 0.07], [0, 0.28, -0.03, 0.11, 0.115], [0, 0.17, 0.06, 0.1, 0.1], [0, 0.04, 0.1, 0.05, 0.05]], C, { back: D, keel: 0.2, seg: 28, rad: 16 })), mat, head);
    mk(geo('e_eyes', () => merge([sphere(0.03, 0, 0.32, 0.12, GL, {}), sphere(0.025, -0.05, 0.22, 0.12, GL, {}), sphere(0.025, 0.05, 0.22, 0.12, GL, {})])), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) { const sh = grp(torso, s * 0.27, 0.7, 0); mk(geo('e_up', () => limb(0.5, 0.045, 0.03, C, { back: D })), mat, sh); const el = grp(sh, 0, -0.5, 0); mk(geo('e_blade', () => merge([box(0.06, 0.45, 0.06, 0, -0.45, 0, 0, C, 1), cone(0.05, 0.9, 4, 0, -0.45, 0, [0.85, 0.8, 1.0], { rx: Math.PI, sz: 0.3 })])), mat, el); B.arms.push({ sh, el, s }); }
  } else if (species === 'vigia') {
    const core = grp(body, 0, 0, 0); B.torso = core;
    mk(geo('v_shell', () => merge([sphere(0.55, 0, 0, 0, C, { ws: 16, hs: 12 }), cyl(0.7, 0.7, 0.12, 20, 0, -0.06, 0, D, 1), box(0.1, 0.1, 0.5, 0.45, 0.2, -0.2, 0.3, D, 1), box(0.1, 0.1, 0.5, -0.45, 0.2, -0.2, -0.3, D, 1)])), mat, core);
    B.eye = mk(geo('v_eye', () => sphere(0.26, 0, 0, 0.36, [1, 1, 1], { ws: 12, hs: 8, sz: 0.6 })), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 3, 2.6) }), core);
    B.tent = [];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const t = grp(core, Math.cos(a) * 0.3, -0.4, Math.sin(a) * 0.3); mk(geo('v_t', () => merge([cyl(0.04, 0.03, 0.5, 5, 0, -0.5, 0, D, 1), cyl(0.03, 0.01, 0.5, 5, 0, -1.0, 0, D, 1), sphere(0.04, 0, -1.02, 0, GL, {})])), mat, t); B.tent.push(t); }
    if (!CONE_GEO) { CONE_GEO = new THREE.ConeGeometry(4.2, 16, 20, 1, true); CONE_GEO.translate(0, -8, 0); CONE_GEO.rotateX(-Math.PI / 2); }
    B.coneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.9, 0.8), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    B.cone = new THREE.Mesh(CONE_GEO, B.coneMat); B.cone.position.z = 0.4; core.add(B.cone);
  } else if (species === 'ceifador') {
    // aracnídeo gigante: 4 pernas altas e espinhosas, 2 foices na frente, saco ventral brilhante
    const BK = C, BD = D, BL = C.map((c) => c * 0.42); const sc = (c, k) => c.map((v) => v * k);
    // quitina: textura de casca com rachaduras, relevo e verniz úmido (sem listras neon)
    const cm = skinFX(new THREE.MeshPhysicalMaterial({ map: TEX.chitin, normalMap: TEX.chitinN, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.58, metalness: 0.04, clearcoat: 0.4, clearcoatRoughness: 0.45, emissive: new THREE.Color(0.05, 0.02, 0.0), emissiveMap: TEX.chitinE, emissiveIntensity: 0.8, vertexColors: true }), null, true);
    mat.dispose(); B.mat = cm; const matC = cm;
    // segmento de perna: tubo afinando com placas sobrepostas, espinhos voltados para trás e nódulo na junta
    const seg = (k, L, r0, r1, n) => geo(k, () => { const rr = new RNG(k.length * 31 + Math.round(L * 10)); const pts = [cyl(r1, r0, L, 12, 0, 0, 0, BK, 0.25), sphere(r0 * 1.12, 0, 0, 0, BD, { ws: 12, hs: 8, sy: 1.1 })];
      for (let i = 1; i < n; i++) { const t = i / n, y = t * L, r = lerp(r0, r1, t);
        pts.push(cyl(r * 1.13, r * 1.02, L / n * 0.55, 12, 0, y - L / n * 0.55, 0, i % 2 ? BK : sc(BK, 0.88), 0.25));
        const a = rr.range(-0.35, 0.35); pts.push(cone(r * 0.42, r * rr.range(1.8, 3.0), 5, Math.sin(a) * r * 0.9, y - L / n * 0.3, Math.cos(a) * r * 0.9, BL, { rx: 0.55 + rr.range(-0.15, 0.2), ry: a }));
        if (rr.chance(0.5)) pts.push(cone(r * 0.25, r * 1.3, 4, -Math.sin(a) * r * 0.9, y - L / n * 0.2, -Math.cos(a) * r * 0.9, BL, { rx: -0.6, ry: a })); }
      return merge(pts).scale(1, 1, 1.45); });
    const thorax = grp(body, 0, 3.3, 0); B.torso = thorax;
    mk(geo('f_thorax', () => { const pts = [sphere(1.15, 0, 0, 0, BK, { sx: 1.05, sy: 0.75, sz: 1.25, ws: 24, hs: 16, jitter: 0.03, seed: 5 }), sphere(0.8, 0, -0.15, -1.15, BD, { sx: 1.0, sy: 0.8, sz: 0.9, ws: 18, hs: 12 }), sphere(0.6, 0, -0.35, -1.85, BK, { sx: 0.95, sy: 0.8, sz: 0.85, ws: 16, hs: 10 })]; const rr = new RNG(77);
      for (let i = 0; i < 14; i++) { const a = rr.range(-1.2, 1.2), zz = rr.range(-0.9, 0.8); pts.push(cone(rr.range(0.12, 0.22), rr.range(0.5, 1.1), 4, Math.sin(a) * 0.7, 0.45 + Math.cos(a) * 0.15, zz, rr.chance(0.5) ? BD : BL, { rx: -0.9 + rr.range(-0.3, 0.3), rz: -a * 0.8 })); }
      for (let i = 0; i < 5; i++) pts.push(box(1.3 - i * 0.12, 0.12, 0.42, 0, 0.62 - i * 0.03, 0.75 - i * 0.38, 0, i % 2 ? BD : BK, 0.5, { rx: -0.25 }));
      return merge(pts); }), matC, thorax);
    for (const t of [TEX.sac, TEX.sacE, TEX.sacN]) t.repeat.set(3, 2);
    B.sacMat = new THREE.MeshPhysicalMaterial({ map: TEX.sac, emissiveMap: TEX.sacE, emissive: new THREE.Color(0.4, 0.8, 0.1), emissiveIntensity: 0.45, normalMap: TEX.sacN, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
    B.weak = mk(geo('f_sac', () => sphere(0.78, 0, 0, 0, [1, 1, 1], { sx: 0.9, sy: 1.35, sz: 1.0, ws: 28, hs: 20 })), B.sacMat, thorax); B.weak.position.set(0, -0.95, -0.75);
    mk(geo('f_sacarmor', () => merge([sphere(0.75, 0, -0.55, -0.95, BD, { sx: 1.0, sy: 0.6, sz: 1.1, half: true, ws: 12, hs: 6 }), box(0.18, 1.3, 0.12, 0.45, -1.7, -0.5, 0, BL, 0.5, { rz: 0.25 }), box(0.18, 1.3, 0.12, -0.45, -1.7, -0.5, 0, BL, 0.5, { rz: -0.25 })])), matC, thorax);
    const head = grp(thorax, 0, 0.05, 1.15); B.head = head;
    mk(geo('f_head', () => merge([sphere(0.42, 0, 0, 0.1, BK, { sx: 1.1, sy: 0.85, sz: 1.15, ws: 12, hs: 8, jitter: 0.1, seed: 9 }), cone(0.12, 0.6, 4, -0.25, 0.25, 0, BD, { rx: -1.1 }), cone(0.12, 0.6, 4, 0.25, 0.25, 0, BD, { rx: -1.1 })])), matC, head);
    mk(geo('f_eyes', () => merge([sphere(0.06, -0.16, 0.16, 0.48, GL, {}), sphere(0.06, 0.16, 0.16, 0.48, GL, {}), sphere(0.04, -0.28, 0.08, 0.4, GL, {}), sphere(0.04, 0.28, 0.08, 0.4, GL, {}), sphere(0.13, 0, -0.18, 0.42, [3.0, 1.4, 0.2], { sy: 1.6 })])), glowMat, head);
    B.mand = [];
    for (const s of [-1, 1]) { const m = grp(head, s * 0.16, -0.2, 0.42); mk(geo('f_mand', () => merge([cone(0.09, 0.75, 5, 0, 0, 0, BL, { rx: Math.PI * 0.85 }), cone(0.04, 0.25, 4, 0, -0.35, 0.1, BD, { rx: 2.0 })])), matC, m); B.mand.push(m); }
    // foices dianteiras
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(thorax, s * 0.55, 0.0, 0.95); mk(seg('f_armU', 1.9, 0.2, 0.15, 4), matC, sh);
      const el = grp(sh, 0, 1.9, 0); mk(geo('f_armL', () => merge([seg('f_armL0', 2.2, 0.15, 0.04, 5), cone(0.07, 0.9, 4, 0, 2.15, 0, BD, { sz: 0.35 })])), matC, el);
      B.arms.push({ sh, el, s });
    }
    // pernas: quadril (gira p/ fora) -> coxa (sobe) -> joelho -> canela (desce até o chão)
    B.legs = [];
    const LEGS = [[1, 0.55, 1, 0.7], [-1, 0.55, -1, 0.7], [1, -0.6, 1, -0.85], [-1, -0.6, -1, -0.85]];
    for (let i = 0; i < 4; i++) {
      const [s, z, ox, oz] = LEGS[i];
      const hip = grp(body, s * 0.75, 3.4, z); hip.rotation.y = Math.atan2(-oz, ox); hip.userData.y0 = hip.rotation.y;
      const th = grp(hip, 0, 0, 0); th.rotation.z = -0.8; mk(seg('f_thigh', 3.2, 0.34, 0.22, 6), matC, th);
      const kn = grp(th, 0, 3.2, 0); kn.rotation.z = -2.13; mk(seg('f_shin', 5.6, 0.24, 0.04, 9), matC, kn);
      B.legs.push({ hip, th, kn, s, z, i, ox: ox / Math.hypot(ox, oz), oz: oz / Math.hypot(ox, oz), hx: s * 0.75, hz: z, foot: null, step: null });
    }
  } else if (species === 'peconhento') {
    const cm = chitinMat([0.06, 0.12, 0.0]); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.5);
    mk(geo('pz_body', () => merge([sphere(0.55, 0, 0.72, 0, C, { sx: 1.1, sy: 0.75, sz: 1.6, ws: 18, hs: 12 }), sphere(0.4, 0, 0.78, 0.75, C, { sx: 1, sy: 0.8, sz: 1.1, ws: 14, hs: 10 }), box(0.18, 0.12, 1.6, 0, 1.12, -0.1, 0, DK, 0.5)].concat(Array.from({ length: 7 }, (_, i) => cone(0.07, 0.3, 4, 0, 1.12, -0.8 + i * 0.25, DK, { rx: -0.3 }))))), cm, body);
    B.sac = mk(geo('pz_sac', () => merge([sphere(0.2, -0.22, 0, 0, [1, 1, 1], { ws: 12, hs: 8 }), sphere(0.2, 0.22, 0, 0, [1, 1, 1], { ws: 12, hs: 8 })])), new THREE.MeshPhysicalMaterial({ map: TEX.sac, emissiveMap: TEX.sacE, emissive: new THREE.Color(0.4, 0.9, 0.1), emissiveIntensity: 0.6, roughness: 0.2, clearcoat: 1 }), body); B.sac.position.set(0, 0.62, 0.72);
    const head = grp(body, 0, 0.8, 1.15); B.head = head;
    mk(geo('pz_head', () => merge([sphere(0.3, 0, 0, 0.15, C, { sx: 0.9, sy: 0.55, sz: 1.4, ws: 14, hs: 10 }), cone(0.04, 0.18, 4, -0.12, -0.08, 0.5, [0.9, 0.88, 0.8], { rx: Math.PI }), cone(0.04, 0.18, 4, 0.12, -0.08, 0.5, [0.9, 0.88, 0.8], { rx: Math.PI })])), cm, head);
    mk(geo('pz_eyes', () => merge([sphere(0.05, -0.16, 0.1, 0.38, GL, {}), sphere(0.05, 0.16, 0.1, 0.38, GL, {})])), glowMat, head);
    B.frill = [];
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325; const f = grp(head, Math.sin(a) * 0.28, Math.cos(a) * 0.18, -0.15); f.rotation.z = -a; mk(geo('pz_frill', () => merge([cone(0.09, 0.55, 4, 0, 0, 0, sc(C, 0.8), { sz: 0.3 }), sphere(0.035, 0, 0.55, 0, GL, {})])), cm, f); B.frill.push(f); }
    B.tail = []; let par = body, z0 = -1.0;
    for (let i = 0; i < 4; i++) { const t = grp(par, 0, i === 0 ? 0.7 : 0, z0); mk(geo('pz_tail' + i, () => cyl(0.24 - i * 0.05, 0.3 - i * 0.055, 0.6, 10, 0, 0, 0, C, 0.5, { rx: -Math.PI / 2 })), cm, t); B.tail.push(t); par = t; z0 = -0.58; }
    B.legs = [];
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1; const z = i < 2 ? 0.55 : -0.55; const g = grp(body, s * 0.45, 0.65, z); mk(geo('pz_leg' + s, () => merge([cyl(0.09, 0.12, 0.55, 8, 0, 0, 0, C, 1, { rz: -s * 1.2 }), cyl(0.06, 0.09, 0.7, 8, s * 0.5, 0.2, 0, DK, 1, { rz: s * 2.75 }), sphere(0.1, s * 0.62, -0.42, 0.05, DK, { sz: 1.6 })])), cm, g); g.userData.s = s; g.userData.i = i; B.legs.push(g); }
  } else if (species === 'retalhador') {
    const cm = chitinMat([0.12, 0.02, 0.01]); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.45);
    const hips = grp(body, 0, 1.05, 0); B.hips = hips; mk(geo('rt_pelvis', () => loft([[0, -0.16, -0.02, 0.12, 0.1], [0, -0.05, -0.04, 0.24, 0.17], [0, 0.08, 0, 0.17, 0.12], [0, 0.2, 0.05, 0.11, 0.09]], C, { back: DK, belly: [0.5, 0.42, 0.36], seg: 18 })), cm, hips);
    const torso = grp(hips, 0, 0.1, 0.05); B.torso = torso; torso.rotation.x = 0.55;
    mk(geo('rt_torso', () => merge([loft([[0, -0.02, 0, 0.11, 0.09], [0, 0.14, 0.02, 0.12, 0.1], [0, 0.34, 0.0, 0.2, 0.15], [0, 0.58, -0.02, 0.26, 0.18], [0, 0.78, -0.03, 0.28, 0.17], [0, 0.92, 0.0, 0.2, 0.13], [0, 1.02, 0.08, 0.1, 0.1], [0, 1.1, 0.2, 0.08, 0.09]], C, { back: DK, belly: [0.52, 0.43, 0.37], stripes: 5, seg: 48, rad: 20 }), ...Array.from({ length: 9 }, (_, i) => cone(0.028, 0.12 + 0.2 * Math.sin(i / 8 * 3.1), 8, 0, 0.1 + i * 0.105, -0.1 - 0.1 * Math.sin(i / 8 * 3.1), DK, { rx: -1.9 }))])), cm, torso);
    // costelas, coluna, ombros musculosos
    mk(geo('rt_anat', () => merge([...Array.from({ length: 5 }, (_, i) => rib(0.32 + i * 0.105, 0.2 + i * 0.018, 0.16 + i * 0.008, 0.0, 0.016, sc(C, 1.05))), ...[-1, 1].flatMap((s) => [sphere(0.13, s * 0.3, 0.86, 0, C, { sx: 1.1, sy: 0.95 }), loft([[s * 0.04, 0.95, 0.08, 0.03, 0.03], [s * 0.18, 0.93, 0.1, 0.045, 0.04], [s * 0.32, 0.9, 0.04, 0.03, 0.03]], C, { side: [0, 0, 1], seg: 10, rad: 9 }), loft([[s * 0.12, 0.98, -0.06, 0.05, 0.05], [s * 0.24, 0.94, -0.06, 0.07, 0.07], [s * 0.34, 0.86, -0.03, 0.05, 0.05]], DK, { side: [0, 0, 1], seg: 10, rad: 9 })])])), cm, torso);
    const head = grp(torso, 0, 1.05, 0.2); B.head = head;
    // crânio alongado, arcada, mandíbula com fileira de dentes
    mk(geo('rt_skull', () => merge([loft([[0, -0.02, 0.04, 0.09, 0.05], [0, -0.09, 0.2, 0.085, 0.035], [0, -0.09, 0.38, 0.045, 0.02]], DK, { seg: 14, rad: 12 }), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => cone(0.011, 0.055 + (i === 0 ? 0.05 : 0), 6, s * (0.045 + i * 0.008), -0.02, 0.38 - i * 0.045, [0.8, 0.76, 0.6], { rx: Math.PI }))), ...[-1, 1].map((s) => loft([[s * 0.1, 0.1, -0.02, 0.03, 0.03], [s * 0.17, 0.16, -0.18, 0.025, 0.025], [s * 0.15, 0.2, -0.36, 0.003, 0.003]], DK, { seg: 10, rad: 8 }))])), cm, head);
    mk(geo('rt_head', () => loft([[0, 0.1, -0.3, 0.04, 0.04], [0, 0.1, -0.16, 0.11, 0.1], [0, 0.07, 0.02, 0.135, 0.125], [0, 0.04, 0.16, 0.115, 0.095], [0, 0.0, 0.3, 0.075, 0.055], [0, -0.01, 0.42, 0.035, 0.028]], C, { back: DK, belly: [0.52, 0.43, 0.37], keel: 0.25, stripes: 4, seg: 34, rad: 18 })), cm, head);
    mk(geo('rt_eyes', () => merge([sphere(0.03, -0.08, 0.07, 0.34, GL, {}), sphere(0.03, 0.08, 0.07, 0.34, GL, {}), sphere(0.02, -0.11, 0.04, 0.28, GL, {}), sphere(0.02, 0.11, 0.04, 0.28, GL, {})])), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) {
      const sh = grp(torso, s * 0.32, 0.85, 0); mk(geo('rt_up', () => limb(0.62, 0.078, 0.05, C, { back: DK, belly: [0.5, 0.42, 0.36], fat: 1.25 })), cm, sh);
      const el = grp(sh, 0, -0.62, 0); mk(geo('rt_fore', () => merge([limb(0.55, 0.064, 0.036, C, { back: DK }), loft([[0, -0.52, 0, 0.035, 0.035], [0, -0.6, 0.01, 0.07, 0.035], [0, -0.67, 0.02, 0.055, 0.025]], DK, { seg: 9, rad: 10 }), ...[-0.055, 0, 0.055].map((x, k) => loft([[x, -0.62, 0.02, 0.02, 0.026], [x * 1.3, -0.82, 0.12, 0.018, 0.032], [x * 1.4, -1.08 + k * 0.04, 0.14, 0.012, 0.026], [x * 1.2, -1.34 + k * 0.06, 0.02, 0.002, 0.003]], [0.72, 0.68, 0.58], { seg: 18, rad: 8, back: [0.3, 0.24, 0.2] })), cone(0.024, 0.2, 7, 0, -0.06, -0.05, DK, { rx: -2.4 })])), cm, el);
      B.arms.push({ sh, el, s });
    }
    B.legs = [];
    for (const s of [1, -1]) { const th = grp(hips, s * 0.16, -0.05, 0); mk(geo('rt_th', () => limb(0.55, 0.125, 0.06, C, { back: DK, belly: [0.5, 0.42, 0.36], bow: 0.04, fat: 1.2 })), cm, th); const kn = grp(th, 0, -0.55, 0); mk(geo('rt_sh', () => merge([cyl(0.05, 0.08, 0.55, 8, 0, -0.55, 0, DK, 1), sphere(0.08, 0, -0.18, -0.04, DK, { sx: 1, sy: 2, sz: 1 }), cone(0.03, 0.18, 6, 0, -0.08, -0.08, [0.7, 0.66, 0.55], { rx: -2.4 })])), cm, kn); const an = grp(kn, 0, -0.55, 0); mk(geo('rt_ft', () => merge([box(0.1, 0.06, 0.3, 0, -0.03, 0.1, 0, DK, 1), cone(0.03, 0.12, 4, 0, -0.03, 0.25, [0.85, 0.82, 0.76], { rx: Math.PI / 2 })])), cm, an); B.legs.push({ th, kn, an, s }); }
  } else if (species === 'ferrao') {
    const cm = chitinMat([0.1, 0.07, 0.0], { cc: 0.8, rough: 0.35, shell: true }); mat.dispose(); B.mat = cm;
    const core = grp(body, 0, 0, 0); B.torso = core;
    mk(geo('fw_thorax', () => merge([sphere(0.24, 0, 0, 0.12, [0.3, 0.26, 0.15], { sx: 1, sy: 0.9, sz: 1.2, ws: 12, hs: 8 }), sphere(0.15, 0, 0.02, 0.42, [0.3, 0.26, 0.15], { ws: 10, hs: 8 })])), cm, core);
    const abd = grp(core, 0, 0, -0.08); B.abd = abd;
    mk(geo('fw_abd', () => merge([0, 1, 2, 3].map((i) => sphere(0.22 - i * 0.03, 0, -0.04 * i, -0.18 - i * 0.18, i % 2 ? [0.12, 0.1, 0.06] : [1.0, 0.75, 0.15], { ws: 12, hs: 8, sz: 0.85 })).concat([cone(0.05, 0.32, 6, 0, -0.16, -0.78, [0.15, 0.12, 0.1], { rx: -Math.PI / 2 - 0.3 })]))), cm, abd);
    mk(geo('fw_eyes', () => merge([sphere(0.07, -0.1, 0.06, 0.5, [0.9, 0.2, 0.05], { sz: 0.6 }), sphere(0.07, 0.1, 0.06, 0.5, [0.9, 0.2, 0.05], { sz: 0.6 })])), glowMat, core);
    B.wings = []; const wm = new THREE.MeshPhysicalMaterial({ color: 0xd8e4ff, transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false, iridescence: 1 });
    for (const s of [1, -1]) for (const k of [0, 1]) { const w = grp(core, s * 0.12, 0.18, 0.1 - k * 0.18); const g = geo('fw_wing' + k, () => { const pg = new THREE.PlaneGeometry(0.9 - k * 0.25, 0.28); pg.translate((0.9 - k * 0.25) / 2, 0, 0); pg.rotateX(-Math.PI / 2); return pg; }); const m = new THREE.Mesh(g, wm); m.scale.x = s; w.add(m); B.wings.push({ w, s, k }); }
    B.legs = []; for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1; const g = grp(core, s * 0.1, -0.12, 0.25 - Math.floor(i / 2) * 0.14); mk(geo('fw_leg', () => cyl(0.012, 0.02, 0.4, 4, 0, -0.4, 0, [0.12, 0.1, 0.06], 1)), cm, g); g.rotation.z = s * 0.4; g.rotation.x = 0.4; B.legs.push(g); }
  } else if (species === 'incendiario') {
    const cm = chitinMat([0.15, 0.05, 0.0]); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.45);
    const hips = grp(body, 0, 1.0, 0); B.hips = hips; mk(geo('in_pelvis', () => loft([[0, -0.25, 0, 0.26, 0.2], [0, -0.08, 0, 0.46, 0.34], [0, 0.12, 0.02, 0.48, 0.38], [0, 0.26, 0.04, 0.4, 0.32]], C, { back: DK, belly: [0.46, 0.33, 0.24], seg: 18, rad: 20 })), cm, hips);
    const torso = grp(hips, 0, 0.15, 0); B.torso = torso; torso.rotation.x = 0.3;
    mk(geo('in_torso', () => loft([[0, -0.02, 0.02, 0.4, 0.34], [0, 0.2, 0.08, 0.56, 0.48], [0, 0.48, 0.06, 0.64, 0.54], [0, 0.8, 0.0, 0.72, 0.5], [0, 1.02, 0.02, 0.6, 0.4], [0, 1.16, 0.14, 0.32, 0.26], [0, 1.24, 0.3, 0.2, 0.18]], C, { back: DK, belly: [0.5, 0.34, 0.24], seg: 50, rad: 24, mod: (t, a, up) => 1 + 0.035 * Math.sin(t * 46) * (up < 0 ? 1 : 0.2) + 0.03 * Math.sin(a * 6) })), cm, torso);
    // tanques nas costas (ponto fraco) e mangueira até o braço
    const tm = new THREE.MeshPhysicalMaterial({ color: 0x3a2c22, map: TEX.chitin, normalMap: TEX.fleshN, emissive: 0xff5a10, emissiveMap: TEX.chitinE, emissiveIntensity: 0.4, roughness: 0.35, clearcoat: 0.8, metalness: 0.1 }); B.tankMat = tm;
    mk(geo('in_tanks', () => merge([cyl(0.22, 0.22, 0.9, 14, -0.26, 0.35, -0.62, [1, 1, 1], 1), cyl(0.22, 0.22, 0.9, 14, 0.26, 0.35, -0.62, [1, 1, 1], 1), sphere(0.22, -0.26, 1.25, -0.62, [1, 1, 1], { ws: 12, hs: 8 }), sphere(0.22, 0.26, 1.25, -0.62, [1, 1, 1], { ws: 12, hs: 8 })])), tm, torso);
    mk(geo('in_hose', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.26, 1.1, -0.45), new THREE.Vector3(0.7, 1.3, -0.1), new THREE.Vector3(0.85, 0.9, 0.2)]), 12, 0.06, 6)), cm, torso);
    const head = grp(torso, 0, 1.25, 0.35); B.head = head; mk(geo('in_head', () => merge([loft([[0, 0.0, -0.14, 0.2, 0.17], [0, 0.03, 0.04, 0.27, 0.2], [0, 0.0, 0.2, 0.22, 0.15], [0, -0.05, 0.34, 0.13, 0.09]], C, { back: DK, belly: [0.5, 0.34, 0.24], keel: 0.15, seg: 24, rad: 18 }), loft([[-0.24, 0.07, 0.08, 0.05, 0.05], [-0.12, 0.13, 0.27, 0.07, 0.05], [0, 0.1, 0.32, 0.05, 0.04], [0.12, 0.13, 0.27, 0.07, 0.05], [0.24, 0.07, 0.08, 0.05, 0.05]], DK, { side: [0, 0, 1], seg: 18, rad: 9 }), loft([[0, -0.12, 0.02, 0.18, 0.07], [0, -0.17, 0.2, 0.17, 0.06], [0, -0.15, 0.34, 0.09, 0.035]], DK, { seg: 12 }), ...[1, -1].map((s) => loft([[s * 0.13, -0.12, 0.26, 0.045, 0.045], [s * 0.22, -0.08, 0.38, 0.035, 0.035], [s * 0.2, 0.08, 0.47, 0.004, 0.004]], [0.5, 0.44, 0.34], { seg: 12, rad: 8 }))])), cm, head);
    // placas de couro grosso nos ombros e dobras na barriga
    mk(geo('in_anat', () => merge([...[1, -1].flatMap((s) => [loft([[s * 0.36, 1.12, 0, 0.2, 0.1], [s * 0.62, 1.16, 0, 0.3, 0.14], [s * 0.86, 1.0, 0.02, 0.26, 0.1], [s * 0.94, 0.78, 0.03, 0.05, 0.03]], DK, { side: [0, 0, 1], plates: 3, seg: 18, rad: 16, belly: C }), cone(0.05, 0.26, 8, s * 0.7, 1.24, -0.05, [0.5, 0.44, 0.34], { rz: -s * 0.6, rx: -0.3 })]), ...[0, 1, 2, 3].map((i) => loft([[-0.42 + i * 0.04, 0.12 + i * 0.17, 0.3, 0.03, 0.05], [-0.2, 0.1 + i * 0.17, 0.52 + (i === 1 ? 0.03 : 0), 0.035, 0.07], [0.2, 0.1 + i * 0.17, 0.52 + (i === 1 ? 0.03 : 0), 0.035, 0.07], [0.42 - i * 0.04, 0.12 + i * 0.17, 0.3, 0.03, 0.05]], DK, { side: [0, 0, 1], seg: 16, rad: 9, belly: C }))])), cm, torso);
    mk(geo('in_eyes', () => merge([sphere(0.04, -0.09, 0.03, 0.34, GL, {}), sphere(0.04, 0.09, 0.03, 0.34, GL, {})])), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) { const sh = grp(torso, s * 0.72, 1.0, 0.05); mk(geo('in_up', () => merge([cyl(0.14, 0.17, 0.65, 10, 0, -0.65, 0, C, 1), sphere(0.2, 0, -0.25, 0, C, { sx: 1, sy: 1.6, sz: 1 })])), cm, sh); const el = grp(sh, 0, -0.65, 0); mk(geo(s > 0 ? 'in_nozzle' : 'in_fore', () => s > 0 ? merge([cyl(0.12, 0.15, 0.6, 10, 0, -0.6, 0, DK, 1), cyl(0.08, 0.13, 0.35, 10, 0, -0.95, 0, [0.12, 0.1, 0.08], 1)]) : merge([cyl(0.11, 0.14, 0.6, 10, 0, -0.6, 0, DK, 1), cone(0.06, 0.25, 4, 0, -0.62, 0, DK, { rx: Math.PI })])), cm, el); if (s > 0) { B.muzzle = grp(el, 0, -1.0, 0); mk(geo('in_pilot', () => sphere(0.05, 0, 0, 0, [3, 1.4, 0.3], {})), glowMat, B.muzzle); } B.arms.push({ sh, el, s }); }
    B.legs = [];
    for (const s of [1, -1]) { const th = grp(hips, s * 0.3, -0.05, 0); mk(geo('in_th', () => merge([cyl(0.16, 0.2, 0.5, 10, 0, -0.5, 0, C, 1), sphere(0.22, 0, -0.2, 0.03, C, { sx: 1, sy: 1.5, sz: 1.05 })])), cm, th); const kn = grp(th, 0, -0.5, 0); mk(geo('in_sh', () => merge([cyl(0.13, 0.16, 0.48, 10, 0, -0.48, 0, DK, 1), box(0.3, 0.1, 0.4, 0, -0.5, 0.06, 0, DK, 1)])), cm, kn); B.legs.push({ th, kn, s }); }
  } else if (species === 'criogenico') {
    const cm = chitinMat([0.02, 0.06, 0.12], { cc: 0.9, rough: 0.3 }); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.5);
    const ice = new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, emissive: 0x3aa8ff, emissiveIntensity: 0.6, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.78, clearcoat: 1, ior: 1.31, vertexColors: true }); B.iceMat = ice;
    const hips = grp(body, 0, 1.15, 0); B.hips = hips; mk(geo('cr_pelvis', () => loft([[0, -0.2, 0, 0.1, 0.09], [0, -0.08, 0, 0.2, 0.14], [0, 0.06, 0, 0.14, 0.1], [0, 0.16, 0, 0.1, 0.08]], C, { back: DK, belly: [0.7, 0.8, 0.84], seg: 18 })), cm, hips);
    const torso = grp(hips, 0, 0.05, 0); B.torso = torso;
    mk(geo('cr_torso', () => loft([[0, -0.04, 0, 0.1, 0.08], [0, 0.12, 0.0, 0.11, 0.09], [0, 0.34, 0.0, 0.2, 0.14], [0, 0.58, -0.01, 0.27, 0.16], [0, 0.76, -0.02, 0.3, 0.14], [0, 0.86, -0.01, 0.14, 0.1], [0, 0.98, 0.02, 0.07, 0.075]], C, { back: DK, belly: [0.72, 0.82, 0.86], stripes: 5, seg: 46, rad: 20 })), cm, torso);
    mk(geo('cr_shards', () => { const rr = new RNG(41); const pts = []; for (let i = 0; i < 16; i++) { const a = rr.range(-1.3, 1.3), y = rr.range(0.3, 0.95); pts.push(cone(rr.range(0.05, 0.11), rr.range(0.35, 0.9), 5, Math.sin(a) * 0.2, y, -0.12 - Math.cos(a) * 0.05, [1, 1, 1], { rx: -1.1 + rr.range(-0.3, 0.3), rz: -a * 0.9 })); } return merge(pts); }), ice, torso);
    const head = grp(torso, 0, 0.95, 0.03); B.head = head;
    mk(geo('cr_head', () => merge([loft([[0, 0.3, -0.34, 0.03, 0.03], [0, 0.28, -0.22, 0.09, 0.09], [0, 0.2, -0.05, 0.13, 0.13], [0, 0.12, 0.07, 0.115, 0.115], [0, 0.03, 0.14, 0.075, 0.07], [0, -0.03, 0.17, 0.03, 0.03]], C, { back: DK, belly: [0.72, 0.82, 0.86], keel: 0.15, seg: 32, rad: 18 }), ...[1, -1].map((s) => loft([[s * 0.03, 0.17, 0.16, 0.014, 0.014], [s * 0.09, 0.19, 0.12, 0.026, 0.018], [s * 0.13, 0.22, 0.0, 0.012, 0.012]], DK, { seg: 9, rad: 8 }))])), cm, head);
    mk(geo('cr_anat', () => merge([...Array.from({ length: 4 }, (_, i) => rib(0.36 + i * 0.1, 0.205 + i * 0.017, 0.15 + i * 0.006, 0.0, 0.014, sc(C, 1.1))), ...[1, -1].flatMap((s) => [sphere(0.105, s * 0.31, 0.76, 0, C, { sx: 1.1, sy: 0.9 }), loft([[s * 0.03, 0.86, 0.07, 0.025, 0.025], [s * 0.16, 0.86, 0.09, 0.04, 0.035], [s * 0.3, 0.82, 0.03, 0.03, 0.03]], C, { side: [0, 0, 1], seg: 10, rad: 9 })])])), cm, torso);
    mk(geo('cr_crown', () => merge([0, 1, 2, 3, 4].map((i) => cone(0.035, 0.3 + (i === 2 ? 0.15 : 0), 4, (i - 2) * 0.06, 0.26, -0.03, [1, 1, 1], { rz: (2 - i) * 0.3 })))), ice, head);
    mk(geo('cr_eyes', () => merge([sphere(0.03, -0.06, 0.14, 0.17, GL, {}), sphere(0.03, 0.06, 0.14, 0.17, GL, {})])), glowMat, head);
    B.arms = [];
    for (const s of [1, -1]) { const sh = grp(torso, s * 0.33, 0.75, 0); mk(geo('cr_up', () => limb(0.5, 0.07, 0.044, C, { back: DK, belly: [0.7, 0.8, 0.84] })), cm, sh); const el = grp(sh, 0, -0.5, 0); mk(geo('cr_fore', () => limb(0.48, 0.055, 0.032, C, { back: DK })), cm, el); const hand = grp(el, 0, -0.5, 0); mk(geo('cr_hand', () => cone(0.07, 0.4, 5, 0, 0, 0, [1, 1, 1], { rx: Math.PI })), ice, hand); B.arms.push({ sh, el, s }); if (s > 0) B.muzzle = hand; }
    B.legs = [];
    for (const s of [1, -1]) { const th = grp(hips, s * 0.13, -0.08, 0); mk(geo('cr_th', () => limb(0.56, 0.095, 0.05, C, { back: DK, belly: [0.7, 0.8, 0.84], bow: 0.03 })), cm, th); const kn = grp(th, 0, -0.56, 0); mk(geo('cr_sh', () => merge([cyl(0.04, 0.06, 0.52, 8, 0, -0.52, 0, DK, 1), cone(0.06, 0.18, 4, 0, -0.52, 0.05, DK, { rx: Math.PI / 2 })])), cm, kn); B.legs.push({ th, kn, s }); }
  } else if (species === 'estrangulador') {
    const cm = chitinMat([0.08, 0.02, 0.1], { cc: 1.0, rough: 0.3 }); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.5);
    const core = grp(body, 0, 0, 0); B.torso = core;
    mk(geo('st_body', () => merge([sphere(0.85, 0, 1.15, 0, C, { sx: 1.05, sy: 0.85, sz: 1.1, ws: 22, hs: 16, jitter: 0.06, seed: 12 }), sphere(0.5, 0, 1.6, -0.3, DK, { sx: 1.2, sy: 0.6, sz: 1.0, ws: 14, hs: 10 })])), cm, core);
    B.maw = mk(geo('st_maw', () => merge([sphere(0.4, 0, 0, 0.02, [0.48, 0.24, 0.26], { sz: 0.4 }), sphere(0.29, 0, 0, 0.08, [0.06, 0.01, 0.015], { sz: 0.35 })].concat(Array.from({ length: 22 }, (_, i) => { const a = (i / 11) * 3.1416 + (i >= 11 ? 0.15 : 0); const rr = i >= 11 ? 0.17 : 0.27; const t = cone(0.028, 0.13, 6, 0, 0, 0, [0.72, 0.66, 0.5], {}); return xform(t, Math.cos(a) * rr, Math.sin(a) * rr, 0.16, -Math.PI / 2 + 0.9, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(a - Math.PI / 2)); })))), cm, core); B.maw.position.set(0, 1.25, 0.85);
    B.tent = [];
    for (const s of [1, -1]) { const t = grp(core, s * 0.4, 1.0, 0.7); const g = geo('st_tent', () => { const pts = []; for (let i = 0; i < 6; i++) pts.push(cyl(0.09 - i * 0.012, 0.1 - i * 0.012, 1 / 6, 8, 0, i / 6, 0, i % 2 ? C : DK, 1)); return merge(pts).rotateX(Math.PI / 2); }); mk(g, cm, t); t.userData.s = s; B.tent.push(t); }
    B.legs = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28 + 0.2; const g = grp(core, Math.cos(a) * 0.55, 0.6, Math.sin(a) * 0.55); g.rotation.y = -a; mk(geo('st_leg', () => merge([cyl(0.08, 0.12, 0.6, 8, 0, 0, 0, C, 1, { rz: -1.4 }), cyl(0.04, 0.08, 0.6, 8, 0.58, 0.12, 0, DK, 1, { rz: 2.6 })])), cm, g); g.userData.i = i; B.legs.push(g); }
  } else if (species === 'bombardeiro') {
    const cm = chitinMat([0.1, 0.04, 0.0], { shell: true }); mat.dispose(); B.mat = cm; const sc = (c, k) => c.map((v) => v * k); const DK = sc(C, 0.45);
    B.sacMat = new THREE.MeshPhysicalMaterial({ map: TEX.sac, emissiveMap: TEX.sacE, color: 0xffb070, emissive: new THREE.Color(1.0, 0.45, 0.05), emissiveIntensity: 0.8, roughness: 0.15, clearcoat: 1 });
    B.weak = mk(geo('bb_sac', () => sphere(0.62, 0, 0, 0, [1, 1, 1], { sx: 1.0, sy: 0.9, sz: 1.15, ws: 22, hs: 16 })), B.sacMat, body); B.weak.position.set(0, 0.95, -0.1);
    mk(geo('bb_frame', () => merge([loft([[0, 0.55, -0.75, 0.08, 0.07], [0, 0.6, -0.5, 0.3, 0.16], [0, 0.62, -0.1, 0.42, 0.18], [0, 0.68, 0.3, 0.36, 0.22], [0, 0.74, 0.62, 0.2, 0.16]], C, { back: DK, belly: [0.5, 0.36, 0.26], plates: 6, seg: 40, rad: 20 }), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => loft([[s * 0.36, 0.7, -0.6 + i * 0.27, 0.05, 0.05], [s * 0.64, 0.95, -0.6 + i * 0.27, 0.045, 0.05], [s * 0.52, 1.36, -0.55 + i * 0.25, 0.035, 0.04], [s * 0.2, 1.58, -0.48 + i * 0.22, 0.02, 0.022], [s * 0.05, 1.6, -0.46 + i * 0.21, 0.004, 0.004]], DK, { side: [0, 0, 1], seg: 20, rad: 9 })))])), cm, body);
    const head = grp(body, 0, 0.75, 0.72); B.head = head; mk(geo('bb_head', () => merge([loft([[0, 0.0, -0.1, 0.13, 0.11], [0, 0.03, 0.05, 0.19, 0.14], [0, 0.0, 0.17, 0.14, 0.1], [0, -0.03, 0.27, 0.06, 0.045]], C, { back: DK, belly: [0.5, 0.36, 0.26], keel: 0.2, seg: 22, rad: 16 }), ...[-1, 1].map((s) => loft([[s * 0.09, -0.05, 0.16, 0.03, 0.03], [s * 0.17, -0.06, 0.28, 0.026, 0.026], [s * 0.05, -0.09, 0.4, 0.003, 0.003]], [0.1, 0.09, 0.09], { seg: 12, rad: 8 }))])), cm, head);
    mk(geo('bb_eyes', () => merge([sphere(0.03, -0.07, 0.05, 0.22, GL, {}), sphere(0.03, 0.07, 0.05, 0.22, GL, {})])), glowMat, head);
    B.legs = [];
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1; const z = i < 2 ? 0.35 : -0.45; const g = grp(body, s * 0.38, 0.75, z); mk(geo('bb_leg' + s, () => merge([loft([[0, 0, 0, 0.06, 0.06], [s * 0.15, 0.12, 0, 0.085, 0.09], [s * 0.3, 0.22, 0, 0.06, 0.06], [s * 0.4, 0.25, 0, 0.05, 0.05]], C, { side: [0, 0, 1], back: DK, seg: 13, rad: 11 }), loft([[s * 0.38, 0.27, 0, 0.045, 0.045], [s * 0.45, 0.08, 0, 0.06, 0.062], [s * 0.54, -0.26, 0, 0.034, 0.034], [s * 0.62, -0.58, 0, 0.02, 0.02], [s * 0.65, -0.74, 0.01, 0.004, 0.004]], DK, { side: [0, 0, 1], belly: C, seg: 18, rad: 10 }), cone(0.024, 0.14, 7, s * 0.4, 0.27, 0, [0.1, 0.09, 0.09], { rz: -s * 0.6 })])), cm, g); g.userData.s = s; g.userData.i = i; B.legs.push(g); }
  } else if (species === 'cuspidor') {
    const BK = C.map((v) => v * 0.38), BY = [0.52, 0.5, 0.34], CL = [0.1, 0.09, 0.07];
    mk(geo('k_body', () => merge([loft([[0, 0.85, -0.85, 0.1, 0.09], [0, 0.95, -0.6, 0.38, 0.3], [0, 1.0, -0.2, 0.54, 0.38], [0, 1.0, 0.2, 0.5, 0.36], [0, 0.95, 0.55, 0.34, 0.28], [0, 0.93, 0.8, 0.2, 0.19]], C, { back: BK, belly: BY, stripes: 4, seg: 44, rad: 22, mod: (t, a, up) => 1 + 0.05 * Math.sin(a * 6 + t * 9) * Math.max(0, 0.6 - up) }),
      // berço de costelas que segura a bolsa
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => loft([[s * 0.4, 1.12, -0.5 + i * 0.28, 0.05, 0.05], [s * 0.54, 1.36, -0.5 + i * 0.28, 0.04, 0.045], [s * 0.46, 1.66, -0.46 + i * 0.25, 0.025, 0.03], [s * 0.3, 1.84, -0.42 + i * 0.22, 0.004, 0.004]], BK, { side: [0, 0, 1], seg: 14, rad: 8 }))),
      ...[-1, 1].map((s) => sphere(0.17, s * 0.4, 0.95, 0.5, C, { sx: 0.9, sy: 1.1 })), ...[-1, 1].map((s) => sphere(0.17, s * 0.4, 0.95, -0.48, C, { sx: 0.9, sy: 1.1 }))])), mat, body);
    for (const t of [TEX.sac, TEX.sacE, TEX.sacN]) t.repeat.set(3, 2);
    B.sac = mk(geo('k_sac', () => { const g = sphere(0.44, 0, 0, 0, [1, 1, 1], { ws: 26, hs: 18, sy: 0.95, sz: 1.15 }); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.07 * Math.sin(x * 11 + 1) * Math.sin(y * 9) + 0.05 * Math.sin(z * 13 + y * 7); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }), new THREE.MeshPhysicalMaterial({ map: TEX.sac, emissiveMap: TEX.sacE, emissive: new THREE.Color(0.35, 0.8, 0.12), emissiveIntensity: 0.55, normalMap: TEX.sacN, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }), body); B.sac.position.set(0, 1.46, -0.22);
    const head = grp(body, 0, 0.95, 0.78); B.head = head;
    mk(geo('k_head', () => merge([loft([[0, 0.02, -0.12, 0.16, 0.15], [0, 0.04, 0.04, 0.24, 0.2], [0, 0.02, 0.2, 0.2, 0.16], [0, -0.01, 0.33, 0.13, 0.11], [0, -0.02, 0.4, 0.1, 0.085]], C, { back: BK, belly: BY, keel: 0.12, seg: 26, rad: 20 }),
      ...[-1, 1].flatMap((s) => [loft([[s * 0.09, -0.02, 0.34, 0.035, 0.035], [s * 0.17, -0.06, 0.45, 0.03, 0.03], [s * 0.1, -0.1, 0.58, 0.004, 0.004]], CL, { seg: 10, rad: 8 }), loft([[s * 0.06, -0.09, 0.32, 0.025, 0.025], [s * 0.1, -0.16, 0.4, 0.02, 0.02], [s * 0.04, -0.2, 0.5, 0.003, 0.003]], CL, { seg: 10, rad: 7 })]),
      sphere(0.08, 0, -0.02, 0.385, [0.05, 0.02, 0.03], { sz: 0.35 })])), mat, head);
    mk(geo('k_mouth', () => sphere(0.045, 0, -0.03, 0.4, GL, { sz: 0.4 })), glowMat, head);
    B.legs = [];
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1; const z = i < 2 ? 0.55 : -0.5; const g = grp(body, s * 0.4, 0.95, z); mk(geo('k_leg' + s, () => merge([
      loft([[0, 0, 0, 0.09, 0.09], [s * 0.18, 0.14, 0, 0.125, 0.13], [s * 0.36, 0.28, 0, 0.09, 0.09], [s * 0.47, 0.32, 0, 0.075, 0.075]], C, { side: [0, 0, 1], back: BK, belly: BY, seg: 14, rad: 12 }),
      loft([[s * 0.45, 0.34, 0, 0.07, 0.07], [s * 0.54, 0.12, 0, 0.09, 0.095], [s * 0.66, -0.28, 0, 0.05, 0.052], [s * 0.75, -0.66, 0, 0.036, 0.036], [s * 0.8, -0.93, 0.02, 0.05, 0.03]], BK, { side: [0, 0, 1], belly: C, seg: 22, rad: 12 }),
      cone(0.035, 0.2, 7, s * 0.48, 0.34, 0, CL, { rz: -s * 0.6 }), ...[-0.5, 0, 0.5].map((q) => loft([[s * 0.79, -0.9, 0.02, 0.025, 0.02], [s * (0.86 + 0.02 * (1 - Math.abs(q))), -0.915, q * 0.16 + 0.02, 0.018, 0.015], [s * 0.94, -0.945, q * 0.26 + 0.02, 0.003, 0.003]], CL, { seg: 8, rad: 7 }))])), mat, g); g.userData.s = s; g.userData.i = i; B.legs.push(g); }
  }
  if (!sp.robot) decorate(species, B, mat, glowMat, C, D);
  // pivô da cabeça (para ela seguir o alvo) e grupo do corpo (para recuar quando leva tiro)
  if (B.head && B.head.parent) { const piv = new THREE.Group(); piv.position.copy(B.head.position); B.head.parent.add(piv); B.head.position.set(0, 0, 0); piv.add(B.head); B.look = piv; }
  if (species !== 'ceifador') { const fl = new THREE.Group(); for (const c of [...root.children]) fl.add(c); root.add(fl); B.flinch = fl; }
  root.scale.setScalar(sp.scale || 1);
  return B;
}

// caixa das peças que estão direto dentro de um grupo (no espaço do grupo)
function localBox(g) {
  const bb = new THREE.Box3(), t = new THREE.Box3(); let any = false;
  for (const m of g.children) { if (!m.isMesh || !m.geometry) continue; m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox); t.min.add(m.position); t.max.add(m.position); bb.union(t); any = true; }
  return any ? bb : null;
}
function tubeG(pts, r0, r1, color, seg = 18) { // tubo curvo que afina
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, 1, 8, false); const p = g.attributes.position;
  const fr = curve.computeFrenetFrames(seg, false);
  for (let i = 0; i <= seg; i++) { const c = curve.getPointAt(i / seg); const r = lerp(r0, r1, i / seg); for (let j = 0; j <= 8; j++) { const k = i * 9 + j; _v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, _v.x, _v.y, _v.z); } }
  g.computeVertexNormals(); return prep(g, color);
}
const EYE = [1.7, 0.8, 0.14], BULB = [0.45, 1.7, 1.55];
const NO_TEETH = new Set(['vigia', 'ferrao', 'ceifador', 'estrangulador', 'sentinela', 'cuspidor']);
const NO_EARS = new Set(['vigia', 'ferrao', 'ceifador', 'estrangulador', 'colosso', 'sentinela']);
const TAILED = new Set(['rastejador', 'sentinela', 'colosso', 'espectro', 'retalhador', 'incendiario', 'criogenico', 'bombardeiro', 'cuspidor']);
const UPRIGHT = new Set(['sentinela', 'espectro', 'retalhador', 'incendiario', 'criogenico']);
function decorate(species, B, mat, glowMat, C, D) {
  const head = B.head; const hb = head && localBox(head);
  if (hb) {
    const sz = hb.getSize(new THREE.Vector3()); const hs = Math.max(sz.x, sz.y, sz.z);
    const fz = hb.max.z - sz.z * 0.12, ey = hb.min.y + sz.y * 0.62, ex = sz.x * 0.24;
    // olhos laranja que brilham
    mk(geo('x_eye' + species, () => merge([-1, 1].flatMap((s) => [sphere(hs * 0.055, s * ex, ey, fz, EYE, { sx: 1.3, sy: 0.75 }), sphere(hs * 0.026, s * ex * 1.5, ey + hs * 0.05, fz - hs * 0.07, EYE, {}), sphere(hs * 0.022, s * ex * 0.55, ey + hs * 0.075, fz - hs * 0.02, EYE, {})]))), glowMat, head);
    // antenas finas com pontinha brilhando
    if (species !== 'ceifador' && species !== 'vigia') {
      const L = hs * 1.25, top = hb.max.y - sz.y * 0.08, zt = hb.min.z + sz.z * 0.55;
      const parts = [], bulbs = [];
      for (const s of [-1, 1]) {
        const x0 = s * sz.x * 0.18;
        parts.push(tubeG([[x0, top, zt], [x0 + s * L * 0.18, top + L * 0.55, zt - L * 0.25], [x0 + s * L * 0.3, top + L * 0.95, zt + L * 0.05], [x0 + s * L * 0.34, top + L * 1.02, zt + L * 0.25]], hs * 0.035, hs * 0.012, D));
        bulbs.push(sphere(hs * 0.034, x0 + s * L * 0.34, top + L * 1.02, zt + L * 0.27, BULB, {}));
      }
      B.antenna = mk(geo('x_ant' + species, () => merge(parts)), mat, head);
      mk(geo('x_bulb' + species, () => merge(bulbs)), glowMat, head);
    }
    // boca aberta com dentes afiados (sorriso de dentes, como na imagem)
    if (!NO_TEETH.has(species)) {
      const my = hb.min.y + sz.y * 0.22, mz = hb.max.z - sz.z * 0.06, mw = sz.x * 0.62;
      mk(geo('x_mouth' + species, () => sphere(1, 0, my, mz - sz.z * 0.04, [0.05, 0.015, 0.03], { sx: mw * 0.5, sy: sz.y * 0.09, sz: sz.z * 0.12 })), mat, head);
      mk(geo('x_teeth' + species, () => { const parts = []; const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; const zc = mz - Math.abs(t) * sz.z * 0.28; const L = hs * (0.09 + (i % 2) * 0.04) * (1 - Math.abs(t) * 0.6); parts.push(cone(hs * 0.025, L, 6, t * mw, my + sz.y * 0.08, zc, [0.92, 0.9, 0.8], { rx: Math.PI })); parts.push(cone(hs * 0.022, L * 0.8, 6, t * mw * 0.92 + 0.004, my - sz.y * 0.08, zc - 0.005, [0.9, 0.88, 0.78], {})); } return merge(parts); }), mat, head);
    }
    // orelhas pontudas
    if (!NO_EARS.has(species)) mk(geo('x_ear' + species, () => merge([-1, 1].map((s) => cone(hs * 0.12, hs * 0.55, 8, s * sz.x * 0.5, hb.min.y + sz.y * 0.65, hb.min.z + sz.z * 0.45, C, { rz: -s * 1.05, rx: -0.5, sx: 0.45 })))), mat, head);
  }
  // espinhos nas costas
  const back = UPRIGHT.has(species) || species === 'colosso' ? (B.torso || B.body) : B.body; const bb = localBox(back);
  if (bb && species !== 'ferrao' && species !== 'vigia') {
    const sz = bb.getSize(new THREE.Vector3()); const big = species === 'colosso';
    mk(geo('x_spine' + species, () => {
      const parts = []; const n = big ? 16 : 7;
      if (UPRIGHT.has(species)) for (let i = 0; i < n; i++) { const t = i / (n - 1); parts.push(cone(sz.x * 0.035, sz.y * 0.11 * (1 - Math.abs(t - 0.45)) * (i % 2 ? 0.7 : 1), 8, 0, bb.min.y + sz.y * (0.2 + t * 0.7), bb.min.z + sz.z * 0.08, [0.1, 0.11, 0.14], { rx: -2.2 })); }
      else for (let i = 0; i < n; i++) {
        const t = i / (n - 1); const ring = big ? (i % 3) - 1 : 0;
        const h = (big ? sz.y * 0.26 : sz.y * 0.15) * (0.45 + 0.55 * Math.sin(t * Math.PI)) * (i % 2 ? 0.75 : 1);
        parts.push(cone((big ? sz.x * 0.05 : sz.x * 0.03), h, 8, ring * sz.x * 0.28, bb.max.y - sz.y * (big ? 0.12 + Math.abs(ring) * 0.15 : 0.08), bb.max.z - sz.z * (0.12 + t * 0.78), big ? [0.62, 0.6, 0.42] : [0.1, 0.11, 0.14], { rx: -0.8, rz: -ring * 0.6 }));
      }
      return merge(parts);
    }), mat, back);
  }
  // cauda longa com gancho na ponta (balança quando anda)
  if (TAILED.has(species) && !B.tail) {
    const at = B.hips || B.body; const ab = localBox(at);
    const sz = ab ? ab.getSize(new THREE.Vector3()) : new THREE.Vector3(0.4, 0.4, 0.4);
    const ref = Math.max(sz.x, sz.y * 0.6, 0.3) * (species === 'colosso' ? 1.0 : 1.15);
    let par = grp(at, 0, ab ? ab.min.y + sz.y * (UPRIGHT.has(species) ? 0.2 : 0.55) : 0, ab ? ab.min.z + sz.z * 0.1 : -0.2);
    par.rotation.x = UPRIGHT.has(species) ? 0.9 : 0.25; B.xtail = [par];
    const N = 7;
    for (let i = 0; i < N; i++) {
      const r0 = ref * 0.15 * (1 - i / N) + 0.012, r1 = ref * 0.15 * (1 - (i + 1) / N) + 0.01, len = ref * 0.3;
      mk(geo('x_tail' + species + i, () => cyl(r1, r0, len, 10, 0, 0, 0, i % 2 ? D : C, 1, { rx: -Math.PI / 2 })), mat, par);
      if (i === N - 1) mk(geo('x_hook' + species, () => merge([cone(ref * 0.09, ref * 0.45, 8, 0, ref * 0.08, -len - ref * 0.05, [0.12, 0.13, 0.16], { rx: -2.4 }), cone(ref * 0.05, ref * 0.22, 8, 0, -ref * 0.02, -len * 0.4, [0.12, 0.13, 0.16], { rx: 2.3 })])), mat, par);
      const nx = grp(par, 0, 0, -len); nx.rotation.x = -0.12; par = nx; B.xtail.push(nx);
    }
  }
}

const COWARDLESS = new Set(['colosso', 'ceifador', 'estrangulador', 'bombardeiro', 'incendiario']); // estes nunca fogem
// ---------- Sistema ----------
const MAX_ACTIVE = 26;
// chefes com nome (a ordem não pode mudar: é ela que diz ao amigo qual chefe é)
export const BOSSES = [
  { sp: 'colosso', name: 'Quebra-Muros', sub: 'O colosso que lidera o cerco', scale: 1.28, hp: 860, glow: [3, 0.9, 0.3], tint: [1.2, 0.8, 0.7] },
  { sp: 'ceifador', name: 'Guardião do Reator', scale: 1.55, hp: 1000, dmg: 1.2, run: 1.05, glow: [3, 2.2, 0.6], tint: [2.6, 2.1, 1.2] },
  { sp: 'retalhador', name: 'Rainha Rubra', scale: 1.75, hp: 850, run: 1.1, dmg: 1.3, glow: [3.2, 0.5, 0.3], tint: [1.35, 0.55, 0.5] },
  { sp: 'criogenico', name: 'Dama da Geada', scale: 1.7, hp: 950, run: 1.05, dmg: 1.2, glow: [0.8, 2.2, 3.4], tint: [0.75, 1.1, 1.45] },
  { sp: 'colosso', name: 'Casca-Velha', scale: 1.4, hp: 1300, run: 1, dmg: 1.2, glow: [2.6, 1.6, 0.3], tint: [0.7, 0.85, 0.5] },
];
export class Aliens {
  constructor(scene, world, fx, plan) {
    this.scene = scene; this.world = world; this.fx = fx; this.rng = new RNG(1234);
    this.groups = []; this.list = []; this.dead = new Set(); this.revealT = 0; this.paths = 0;
    this.player = null; this.combat = null; this.companions = null; this.loot = null;
    for (const s of plan.spawns) this.addGroup({ id: s.id, species: Array.isArray(s.species) ? s.species : [s.species], x: s.x, z: s.z, r: s.r || 14, guard: !!s.guard, level: null });
    this.checkT = 0; this.nightT = 40; this.tmpV = new THREE.Vector3();
  }
  addGroup(g) { const grp = { members: g.species.map(() => ({ alive: true })), active: false, nid: g.temp ? 0 : (this.nidN = (this.nidN || 0) + 1), ...g }; grp.members.forEach((m, i) => { if (this.dead.has(grp.id + ':' + i)) m.alive = false; }); this.groups.push(grp); return grp; }
  markDead(ids) { for (const id of ids) this.dead.add(id); for (const g of this.groups) g.members.forEach((m, i) => { if (this.dead.has(g.id + ':' + i)) m.alive = false; }); }
  // onda de ataque de missão (aliens já alertados)
  wave(species, x, z, opts = {}) { const g = this.addGroup({ id: 'w' + Math.random().toString(36).slice(2, 7), species, x, z, r: 6, temp: true, level: opts.level ?? null, y: opts.y, hunt: !opts.raid && opts.hunt !== false, raid: opts.raid || null, prey: opts.prey || null, boss: opts.boss || null, roamTo: opts.roamTo || null, hpk: opts.hpk || 1, blind: !!opts.blind, noLoot: !!opts.noLoot, story: !!opts.story }); this.activate(g, true); return g; }
  activate(g, force = false) {
    if (g.active) return; g.active = true;
    g.members.forEach((m, i) => {
      if (!m.alive) return; if (!force && this.list.length >= MAX_ACTIVE) return;
      let x = g.x, z = g.z;
      for (let k = 0; k < 8; k++) { const a = this.rng.range(0, 6.28), r = this.rng.range(0, g.r * 0.5); const px = g.x + Math.cos(a) * r, pz = g.z + Math.sin(a) * r; if (g.level || this.world.nav.isFree(px, pz)) { x = px; z = pz; break; } }
      const a = this.spawn(g.species[i], x, z, g, i);
      if (g.boss && i === 0) this.makeBoss(a, g.boss); const hk = g.hpk || 1; a.hp *= hk; a.maxHp *= hk; a.blind = g.blind;
      if (g.prey) this.setPrey(a, g.prey); else if (g.hunt) this.setAlert(a, this.player.p, false);
    });
  }
  // alien com nome próprio: maior, mais forte e com outra cor de brilho
  makeBoss(a, o) {
    a.bossN = BOSSES.findIndex((b) => b.name === o.name) + 1; // número do chefe, para o aparelho do amigo desenhar igual
    const k = o.scale || 1.4, d = a.def; a.legend = o.name; a.def = { ...d, name: o.name, who: o.name, boss: true, radius: d.radius * Math.min(k, 1.5), height: d.height * k, eye: d.eye * k, reach: d.reach && d.reach * (1 + (k - 1) * 0.6), run: d.run * (o.run || 1), dmg: d.dmg * (o.dmg || 1.25), hits: d.hits.map((h) => [h[0] * k, h[1] * k, h[2] * k, h[3] * k, h[4]]) };
    a.hp = a.maxHp = (o.hp || d.hp * 4) * DIFF[G.diff].alienHp; if (d.shield) a.shield = d.shield * 2; a.bossK = k; a.B.root.scale.multiplyScalar(k);
    if (o.glow && a.B.glowMat) a.B.glowMat.color.setRGB(...o.glow); if (o.tint && a.B.mat && a.B.mat.color) a.B.mat.color.setRGB(...o.tint);
  }
  // ---------- caça aos refugiados ----------
  okPrey(v, a) { return !!v && (v.post ? v.hp > 0 && (v.level || null) === (a.level || null) : v.present && v.level === a.level && !v.hostile && v.loc !== 'party' && v.mode !== 'hurt' && v.mode !== 'ko' && (a.group.raid || a.level || !this.inCamp(v.p.x, v.p.z))); }
  setPrey(a, v) { if (!a.alive || a.net) return; a.prey = v; if (a.state !== 'alert') { a.state = 'alert'; a.aw = 1; a.seenT = 99; a.path = null; a.pop = 0.4; Audio.play('alienVoice', { kind: a.species, pos: a.p }); } if (a.seenT > 2) a.lastSeen.copy(v.p); }
  findPrey(a) {
    const L = this.companions && this.companions.victims; if (!L || !L.length || a.aggro > 0) return null;
    const R = a.group.raid ? 75 : a.state === 'alert' ? 26 : a.def.view * 0.62; let b = null, bd = R;
    for (const v of L) {
      if (!this.okPrey(v, a)) continue; let d = Math.hypot(v.p.x - a.p.x, v.p.z - a.p.z); if (d > R) continue;
      d *= v.post ? (a.idx % 2 ? 0.45 : 1.6) : v.cower ? 1.35 : 1; if (d >= bd) continue; // escondido chama menos atenção
      if (!a.group.raid && d > 7 && !this.world.col.segmentClear({ x: a.p.x, y: a.p.y + Math.min(2, a.def.eye || 1), z: a.p.z }, { x: v.p.x, y: v.p.y + 1.2, z: v.p.z })) continue;
      bd = d; b = v;
    }
    return b;
  }
  deactivate(g) { g.active = false; for (const a of this.list) if (a.group === g && a.alive) { a.remove = true; } }
  spawn(species, x, z, g, idx) {
    const def = SPECIES[species]; const B = buildModel(species); ownGeo(B, lean);
    const y = g.level ? (g.y ?? this.player.p.y) : this.world.groundBase(x, z), ez = g.level === 'navio' && G.shipEase ? 0.6 : 1;
    const a = {
      species, kind: def.like || species, def, B, group: g, idx, p: new THREE.Vector3(x, y, z), vel: new THREE.Vector3(), yaw: this.rng.range(0, 6.28), alive: true, hp: def.hp * DIFF[G.diff].alienHp * ez, maxHp: def.hp * DIFF[G.diff].alienHp * ez,
      shield: def.shield ? def.shield : 0, shieldT: 0, state: 'patrol', aw: 0, lastSeen: new THREE.Vector3(x, y, z), seenT: 99, t: this.rng.range(0, 5), cd: 1 + this.rng.range(0, 1), phase: this.rng.range(0, 6),
      wp: null, path: null, pathT: 0, idle: this.rng.range(0, 3), stun: 0, reveal: 0, deadT: 0, hitT: 0, pop: 0, lookT: 0, burst: 0, burstT: 0, act: null, actT: 0, level: g.level, perceiveT: this.rng.range(0, 0.2), target: null, visible: false, cloak: species === 'espectro' ? 1 : 0, home: { x: g.x, z: g.z },
    };
    a.B.root.position.copy(a.p); this.scene.add(a.B.root);
    this.list.push(a);
    return a;
  }
  // prepara de antemão os gráficos de cada espécie (evita travadas quando um alien novo aparece pela primeira vez)
  prewarm(at) {
    const out = [];
    for (const sp of Object.keys(SPECIES)) { try { const B = buildModel(sp); B.root.position.set(at.x, at.y, at.z); this.scene.add(B.root); out.push(B.root); } catch (e) { /* espécie sem modelo */ } }
    return out;
  }
  // sangue alienígena: gotas que caem e manchas no chão
  bleed(a, at, n) {
    if (!this.fx || !this.player || a.p.distanceTo(this.player.p) > 60) return;
    const p = at || this.tmpV.set(a.p.x, a.p.y + a.def.height * 0.6, a.p.z); const S = this.fx.smoke;
    if (a.def.robot) { this.fx.impact(new THREE.Vector3(p.x, p.y, p.z), null, 'hard'); if (n > 5) S.spawn(p.x, p.y, p.z, 0, 0.8, 0, 0.8, 0.1, 0.5, 0.25, 0.25, 0.27, 0.5, -0.1, 0.6); return; } // robô solta faíscas
    for (let i = 0; i < n; i++) S.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * 3, Math.random() * 2.2, (Math.random() - 0.5) * 3, 0.55 + Math.random() * 0.3, 0.06, 0.03, 0.3, 0.95, 0.55, 1, 15, 0.4);
    if (Math.random() < 0.6) { const gy = this.groundY(a); this.fx.decal('ichor', new THREE.Vector3(a.p.x + (Math.random() - 0.5) * 1.2, gy + 0.01, a.p.z + (Math.random() - 0.5) * 1.2), null, 0.5 + Math.random() * 0.7); }
  }
  // detalhes de bicho vivo: cabeça que segue você, recuo ao levar tiro, baba e rastro de sangue quando está ferido
  lifeFX(a, dt) {
    const B = a.B, P = this.player; if (!P) return;
    const dx = P.p.x - a.p.x, dz = P.p.z - a.p.z, d2 = dx * dx + dz * dz;
    if (d2 > 8100) return; // longe: ninguém vê
    if (B.look) {
      let ty = 0, tp = 0;
      const hunting = (a.state === 'alert' || a.state === 'suspicious' || a.state === 'search') && a.stun <= 0;
      if (hunting) {
        const ry = a.yaw + Math.PI, c = Math.cos(ry), sn = Math.sin(ry);
        const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
        ty = Math.max(-0.75, Math.min(0.75, Math.atan2(lx, lz)));
        const hw = B.look.getWorldPosition(this.tmpV); tp = Math.max(-0.45, Math.min(0.45, -Math.atan2(P.p.y + 1.5 - hw.y, Math.sqrt(d2))));
      } else { // parado: olha em volta e às vezes dá uma tremida com a cabeça
        a.twT = (a.twT ?? Math.random() * 3) - dt; if (a.twT <= 0) { a.twT = 1.2 + Math.random() * 3; a.twY = (Math.random() - 0.5) * 1.0; a.twP = (Math.random() - 0.5) * 0.3; }
        ty = a.twY || 0; tp = a.twP || 0;
      }
      const k = hunting ? 6 : (a.twT > 1.0 ? 14 : 3);
      a.lkY = damp(a.lkY || 0, ty, k, dt); a.lkP = damp(a.lkP || 0, tp, k, dt); B.look.rotation.set(a.lkP, a.lkY, 0);
    }
    if (B.flinch) { a.fl = Math.max(0, (a.fl || 0) - dt * 4.5); const f = a.fl * a.fl; B.flinch.rotation.set(-0.24 * f * (a.flF || 1), 0, 0.17 * f * (a.flS || 0)); B.flinch.position.y = -0.05 * f; const q = Math.max(0, f - 0.8) * 0.12; B.flinch.scale.set(1 + q, 1 - q, 1 + q); }
    if (d2 > 2500 || !this.fx) return;
    const S = this.fx.smoke;
    if (a.def.robot) { if (a.hp < a.maxHp * 0.5) { a.bdT = (a.bdT ?? 0) - dt; if (a.bdT <= 0) { a.bdT = 0.12 + Math.random() * 0.2; S.spawn(a.p.x, a.p.y + a.def.height * 0.75, a.p.z, (Math.random() - 0.5) * 0.4, 0.9, (Math.random() - 0.5) * 0.4, 1.3, 0.1, 0.55, 0.16, 0.16, 0.17, 0.45, -0.1, 0.6); } } return; }
    // baba pingando da boca quando está caçando
    if (B.look && a.state === 'alert') { a.drT = (a.drT ?? Math.random()) - dt; if (a.drT <= 0) { a.drT = 0.5 + Math.random() * 0.9; const hp = B.look.getWorldPosition(this.tmpV); const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), r = a.def.radius * 0.5;
      S.spawn(hp.x + fx * r, hp.y - 0.08, hp.z + fz * r, fx * 0.3, -0.2, fz * 0.3, 0.9, 0.05, 0.025, 0.55, 0.85, 0.45, 0.9, 9, 0.2); } }
    // ferido: pinga sangue e deixa rastro no chão
    if (a.hp < a.maxHp * 0.5) { a.bdT = (a.bdT ?? 0) - dt; if (a.bdT <= 0) { a.bdT = 0.35 + Math.random() * 0.4; const y = a.p.y + a.def.height * (0.35 + Math.random() * 0.3);
      S.spawn(a.p.x + (Math.random() - 0.5) * a.def.radius, y, a.p.z + (Math.random() - 0.5) * a.def.radius, 0, -0.5, 0, 0.8, 0.055, 0.03, 0.3, 0.95, 0.55, 1, 12, 0);
      if ((a.speedNow || 0) > 0.8 && Math.random() < 0.35) this.fx.decal('ichor', new THREE.Vector3(a.p.x, this.groundY(a) + 0.01, a.p.z), null, 0.35 + Math.random() * 0.35); } }
  }
  // longe: some o que é pequeno demais para aparecer (dentes, garras, espinhos) e o corpo se mexe em menos quadros
  lod(a) {
    const c = this.camera; if (!c || a.level) return 1; if ((this.frame + a.idx) % 6 && a.lodE) return a.lodE;
    if (!a.parts) a.parts = collectParts(a.B.root);
    const zoom = Math.max(1, 60 / c.fov), d = c.position.distanceTo(a.p) / zoom, far = (a.def.height > 3 || a.def.fly ? 260 : 170) * Math.max(0.7, this.lodK || 1); a.B.root.visible = d < far;
    partLod(a.parts, d, this.lodK || 1);
    return a.lodE = d < 45 ? 1 : d < 90 ? 2 : d < far ? 3 : 8;
  }
  removeAlien(a) { this.scene.remove(a.B.root); ownGeo(a.B, (g) => g.dispose()); a.B.root.traverse((o) => { if (o.material && o.material !== this.sharedMat) o.material.dispose?.(); }); }

  // ---------- interface para o combate ----------
  raycast(o, d, maxD) {
    let best = null;
    for (const a of this.list) {
      if (!a.alive) continue;
      const dx = a.p.x - o.x, dz = a.p.z - o.z; if (dx * dx + dz * dz > (maxD + 6) * (maxD + 6)) continue;
      const c = Math.cos(a.yaw + Math.PI), s = Math.sin(a.yaw + Math.PI);
      for (const h of a.def.hits) {
        const hx = a.p.x + h[0] * c + h[2] * s, hy = a.p.y + h[1] + (a.def.fly ? 0 : 0), hz = a.p.z - h[0] * s + h[2] * c;
        const r = raySphere(o, d, this.tmpV.set(hx, hy, hz), h[3] * (a.kind === 'espectro' && a.cloak > 0.5 ? 0.9 : 1));
        if (r !== null && r <= maxD && (!best || r < best.dist)) best = { dist: r, alien: a, part: h[4] };
      }
    }
    if (best) best.point = new THREE.Vector3(o.x + d.x * best.dist, o.y + d.y * best.dist, o.z + d.z * best.dist);
    return best;
  }
  inRadius(pos, R) { return this.list.filter((a) => a.alive && a.p.distanceTo(pos) < R + a.def.radius); }
  meleeTarget(p, yaw, R) {
    let best = null, bd = 1e9; const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    for (const a of this.list) { if (!a.alive) continue; const dx = a.p.x - p.x, dz = a.p.z - p.z; const d = Math.hypot(dx, dz) - a.def.radius; if (d > R || Math.abs(a.p.y - p.y) > 2.5 && !a.def.fly) continue; if (a.def.fly && Math.abs(a.p.y - p.y) > 3) continue; if ((dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1) < 0.35 && d > 0.6) continue; if (d < bd) { bd = d; best = a; } }
    return best;
  }
  canTakedown(a, P) {
    if (!a.alive || a.kind === 'colosso' || a.def.fly && a.stun <= 0) return false;
    const dx = P.p.x - a.p.x, dz = P.p.z - a.p.z; const d = Math.hypot(dx, dz); if (d > 2.4 + a.def.radius) return false;
    const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); const behind = (dx * fx + dz * fz) / (d || 1) < -0.2;
    return a.stun > 0 || (a.state !== 'alert' && (behind || a.aw < 0.6)) || (behind && a.act === null && a.seenT > 1.5);
  }
  takedown(a) { if (a.net) { this.coop.sendTake(a); return; } a.hp = 0; this.kill(a, { silent: true, from: this.player.p }); }
  stun(a, t, emp) { if (a.net) this.coop.sendStun(a, t, emp); a.stun = Math.max(a.stun, t); if (emp) { a.shield = 0; a.shieldT = 8; } a.act = null; this.setAlertQuiet(a); }
  setAlertQuiet(a) { if (a.state !== 'alert' && !a.net) { a.state = 'alert'; a.aw = 1; a.lastSeen.copy(this.player.p); a.seenT = 0; } }
  reveal(t) { this.revealT = t; for (const a of this.list) if (a.alive && a.p.distanceTo(this.player.p) < 90) a.reveal = t; }
  alertLevel() { let lv = 0; for (const a of this.list) { if (!a.alive || a.onPrey) continue; if (a.state === 'alert') return 2; if (a.state === 'suspicious' || a.state === 'search') lv = 1; } return lv; }
  damage(a, dmg, o = {}) {
    if (!a.alive || o.by === 'mate' || (a.net && o.by === 'alien')) return null; // esse dano já é contado no aparelho de quem atirou (ou de quem controla o alien)
    let mult = 1, crit = false;
    if (o.part === 'head') { mult = a.kind === 'colosso' ? 1.4 : 2; crit = true; }
    if (o.part === 'weak') { mult = a.kind === 'colosso' ? 2.6 : 2.2; crit = true; }
    if (a.kind === 'colosso' && o.part === 'body' && o.kind !== 'explosion' && o.from) { const dx = o.from.x - a.p.x, dz = o.from.z - a.p.z; const L = Math.hypot(dx, dz) || 1; if ((dx * -Math.sin(a.yaw) + dz * -Math.cos(a.yaw)) / L > 0.3) { mult *= 0.4; if (o.point) this.fx.impact(o.point, null, 'hard'); } }
    if (a.stun > 0 && o.kind === 'melee') mult *= 1.5;
    let d = dmg * mult;
    if (a.shield > 0 && o.kind !== 'melee') { const s = Math.min(a.shield, d); a.shield -= s; d -= s; a.B.shieldMat.opacity = 0.55; a.shieldT = 4; Audio.play('shield', { pos: a.p, vol: 0.5 }); if (a.shield <= 0) this.fx.emp(a.p.clone().setY(a.p.y + 1.3), 1.5); }
    a.hp -= d; a.hitT = o.kind === 'melee' ? 0.16 : 0.1; if (a.kind === 'espectro') a.reveal = Math.max(a.reveal, 2);
    // o corpo recua para o lado contrário do tiro e espirra sangue alienígena
    { const src = o.from || o.point; if (src) { const dx = src.x - a.p.x, dz = src.z - a.p.z, L = Math.hypot(dx, dz) || 1, ry = a.yaw + Math.PI, c = Math.cos(ry), sn = Math.sin(ry); a.flF = (dx * sn + dz * c) >= 0 ? 1 : -1; a.flS = -(dx * c - dz * sn) / L; }
      a.fl = Math.min(1, (a.fl || 0) + Math.min(0.7, d / 30) + 0.3); this.bleed(a, o.point, Math.min(10, 3 + d / 6)); }
    if (o.knock && a.kind !== 'colosso' && o.from) { const dx = a.p.x - o.from.x, dz = a.p.z - o.from.z; const L = Math.hypot(dx, dz) || 1; a.vel.x += dx / L * o.knock; a.vel.z += dz / L * o.knock; }
    const big = dmg * mult >= 45 || o.heavy; if (!o.mate && !o.npc) Bus.dmgNum(o.point || a.p.clone().setY(a.p.y + a.def.height), dmg * mult, crit, big ? 'heavy' : undefined);
    if (a.net) { this.coop.sendHit(a, dmg, o); if (o.part === 'weak' && /cuspidor|incendiario|bombardeiro/.test(a.species)) a.hp = 0; return { kill: a.hp <= 0, crit }; }
    // golpe muito forte: o alien dobra o corpo inteiro e fica zonzo um instante
    if (big && a.hp > 0) { a.fl = Math.min(1.5, a.fl + 0.45); if (a.kind !== 'colosso' && (a.stgT || 0) < G.time) { a.stgT = G.time + 2.5; a.stun = Math.max(a.stun || 0, o.kind === 'melee' ? 0.4 : 0.2); } }
    if (o.part === 'weak' && (a.kind === 'cuspidor' || a.kind === 'incendiario' || a.kind === 'bombardeiro') && a.hp > 0 && this.combat) { a.hp = 0; }
    if (a.kind === 'estrangulador' && a.act === 'squeeze') { a.grabDmg = (a.grabDmg || 0) + d; if (a.grabDmg > 45 || o.part === 'weak') { this.releaseGrab(a); a.stun = 0.8; Bus.hint('Ele te soltou!', 1.5); } }
    if (a.hp <= 0) { this.kill(a, o); return { kill: true, crit }; }
    // reação: fica alerta e sabe de onde veio
    if (o.npc) { if (!a.prey || this.rng.chance(0.35)) this.setPrey(a, o.npc); } else if (o.mate) { this.setAlert(a, o.mate.p, true); a.seeR = o.mate; a.seeRT = 0; } else if (o.kind !== 'explosion' || a.p.distanceTo(this.player.p) < 60) { a.blind = false; if (!o.by || o.by === 'player') a.aggro = 3 + this.rng.range(0, 3); this.setAlert(a, this.player.p, true); }
    if (Math.random() < 0.3) Audio.play('alienVoice', { kind: a.species, pos: a.p, vol: 0.5 });
    return { kill: false, crit };
  }
  kill(a, o = {}) {
    if (this.coop && !a.net) this.coop.sendKill(a, o);
    a.alive = false; a.state = 'dead'; a.deadT = 0; a.act = null;
    a.group.members[a.idx].alive = false; if (!a.group.temp) this.dead.add(a.group.id + ':' + a.idx);
    G.stats.kills++; Bus.event('kill', { species: a.species, silent: !!o.silent, x: a.p.x, z: a.p.z, npc: !!o.npc, head: o.part === 'head', weak: o.part === 'weak', legend: a.legend || null, melee: o.kind === 'melee' });
    Audio.play('alienDeath', { pos: a.p, big: a.kind === 'colosso' });
    if (a.kind === 'estrangulador') this.releaseGrab(a);
    if ((a.kind === 'incendiario' || a.kind === 'bombardeiro') && this.combat && !(o.silent && a.kind === 'bombardeiro')) { const pos = a.p.clone().setY(a.p.y + 1.1); const big = a.kind === 'incendiario'; setTimeout(() => this.combat.explode(pos, big ? 6 : 5.5, big ? 80 : a.def.dmg, 'alien', a.def.who), a.boom ? 0 : 140); if (big) this.fx.addFire?.(a.p.x, a.p.y + 0.2, a.p.z, 1.2, true); }
    if (a.kind === 'cuspidor' && this.combat) this.combat.spawnAcid(a.p.clone().setY(a.p.y + 0.3), { dmg: 10, dps: 8, who: 'o ácido de um Cuspidor' });
    if (a.B.cone) a.B.cone.visible = false; if (a.B.shield) a.B.shield.visible = false;
    if (this.loot && !a.group.noLoot) { const drops = rollAlienDrop(a.species, this.rng); if (drops.length) this.loot.dropItems(a.p.clone(), drops, a.level); }
  }

  releaseGrab(a) { const P = this.player; if (P && P.fxs && P.fxs.grab && P.fxs.grab.src === a) P.fxs.grab = null; if (a.act === 'squeeze') { a.act = null; a.cd = 5; } a.grabDmg = 0; }
  // ---------- percepção ----------
  setAlert(a, pos, loud) {
    if (!a.alive || a.net) return; // alien controlado pelo aparelho de um amigo: é ele quem manda o estado
    const was = a.state;
    a.state = 'alert'; a.aw = 1; a.lastSeen.copy(pos); a.seenT = 0; a.path = null;
    if (was !== 'alert') {
      a.pop = 0.4; Audio.play('alienVoice', { kind: a.species, pos: a.p });
      if (a.p.distanceTo(this.player.p) < 60) Audio.play('alert');
      // avisa os vizinhos
      const R = a.kind === 'vigia' ? 60 : 22;
      if (a.kind === 'vigia') { Audio.play('alienVoice', { kind: 'vigia', pos: a.p, vol: 1 }); Bus.notify((a.def.robot ? 'Um drone' : 'Um Vigia') + ' deu o alarme!', 'bad'); }
      for (const b of this.list) if (b !== a && b.alive && !b.net && b.state !== 'alert' && b.level === a.level && b.p.distanceTo(a.p) < R) { b.state = 'alert'; b.aw = 1; b.lastSeen.copy(pos); b.seenT = 0.5; b.pop = 0.4; }
    }
  }
  perceive(a, dt, P = this.player) {
    if (P.dead || P.away || a.blind) return false;
    const def = a.def; const night = G.night || 0;
    const nightMul = lerp(1, def.night, night);
    const view = def.view * nightMul * (P.indoor && !a.level ? 0.75 : 1);
    const eye = this.tmpV.set(a.p.x, a.p.y + (def.fly ? 0 : def.eye), a.p.z);
    const tx = P.p.x, ty = (P.mode === 'swim' ? -1.3 : P.p.y + (P.crouch ? 0.9 : 1.4)), tz = P.p.z;
    const dx = tx - eye.x, dy = ty - eye.y, dz = tz - eye.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > view * 1.3 || P.level !== a.level) return false;
    const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw);
    const cosA = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
    const close = d < 2.2;
    let fov = def.fov; if (a.state === 'alert') fov = 3.6;
    if (!close && cosA < Math.cos(fov / 2)) return false;
    if (def.fly) { const down = -dy / (d || 1); if (a.state !== 'alert' && down < 0.12 && d > 8) return false; }
    if (!this.world.col.segmentClear(eye, { x: tx, y: ty, z: tz })) return false;
    const vis = P.vis * DIFF[G.diff].detect * (P.mode === 'drive' ? 1.8 : 1);
    const k = clamp(1 - d / (view * clamp(vis, 0.35, 1.6)), 0, 1);
    if (k <= 0 && !close) return false;
    return { d, k: close ? 1 : k, vis };
  }
  hear(noises) {
    for (const n of noises) {
      for (const a of this.list) {
        if (!a.alive || a.net || a.stun > 0 || a.level !== this.player.level) continue;
        const d = Math.hypot(a.p.x - n.x, a.p.z - n.z); const hr = n.r * (a.kind === 'rastejador' ? 1.25 : 1);
        if (d > hr) continue;
        if (this.inCamp(n.x, n.z)) continue;
        if (n.kind === 'bolinha') { if (a.state !== 'alert') { a.state = 'suspicious'; a.aw = Math.max(a.aw, 0.55); a.lastSeen.set(n.x, n.y, n.z); a.investigate = 6 + this.rng.range(0, 3); a.path = null; a.ball = n.src; } continue; }
        if (n.kind === 'tiro' || n.kind === 'explosão' || n.kind === 'luta') {
          if (d < hr * 0.55 && n.kind !== 'explosão') { if (n.mate) { this.setAlert(a, n.mate.p, true); a.seeR = n.mate; } else this.setAlert(a, this.player.p, true); }
          else if (a.state !== 'alert') { a.state = 'suspicious'; a.aw = Math.max(a.aw, 0.75); a.lastSeen.set(n.x, n.y, n.z); a.investigate = 8; a.path = null; a.pop = 0.3; Audio.play('suspicious', { pos: a.p }); }
        } else if (a.state === 'patrol' || a.state === 'suspicious') {
          a.aw = Math.min(0.9, a.aw + (n.kind === 'passos' ? 0.22 : 0.15) * (1 - d / hr));
          if (a.aw > 0.4) { if (a.state === 'patrol') { a.pop = 0.3; Audio.play('suspicious', { pos: a.p, vol: 0.4 }); } a.state = 'suspicious'; a.lastSeen.set(n.x, n.y, n.z); a.investigate = 5; a.path = null; }
        }
      }
    }
  }
  inCamp(x, z) { return inRefuge(x, z, 40); }
  nearRefuge(x, z) { let b = null, bd = 1e9; for (const r of REFUGES) { const d = Math.hypot(x - r.x, z - r.z); if (d < bd) { bd = d; b = r; } } return b; }

  // ---------- atualização ----------
  update(dt, P) {
    ALIEN_T.value += dt; this.player = P; this.paths = 0; this.revealT = Math.max(0, this.revealT - dt);
    this.hear(G.noises); this.frame = (this.frame || 0) + 1;
    // ativação por distância
    this.checkT -= dt;
    if (this.checkT <= 0) {
      this.checkT = 0.3; let acts = 0; // no máximo 2 grupos novos por vez: criar muitos aliens no mesmo quadro travava o jogo
      const actR = P.level ? 90 : 170, deR = P.level ? 120 : 235;
      for (const g of this.groups) {
        if (g.level !== P.level) { if (g.active && !g.temp) this.deactivate(g); continue; }
        const d = Math.hypot(g.x - P.p.x, g.z - P.p.z);
        if (!g.active && d < actR && acts < 2 && !(this.coop && this.coop.holds(g)) && g.members.some((m) => m.alive) && this.list.length < MAX_ACTIVE) { this.activate(g); acts++; }
        else if (g.active && d > deR && !g.temp && !this.list.some((a) => a.group === g && a.alive && a.state === 'alert')) this.deactivate(g);
      }
      this.groups = this.groups.filter((g) => !(g.temp && !g.members.some((m) => m.alive) && !this.list.some((a) => a.group === g)));
      // caçadores noturnos
      if (!P.level && (G.night || 0) > 0.6 && !this.inCamp(P.p.x, P.p.z)) {
        this.nightT -= 0.5;
        if (this.nightT <= 0 && this.list.filter((a) => a.alive).length < 10 && !(this.coop && !this.coop.leads())) {
          this.nightT = 70 + this.rng.range(0, 60);
          const a = this.rng.range(0, 6.28), r = this.rng.range(75, 110); const x = P.p.x + Math.cos(a) * r, z = P.p.z + Math.sin(a) * r;
          if (Math.abs(x) < MAP.HALF - 20 && z > -MAP.HALF + 20 && z < MAP.COAST - 20 && this.world.nav.isFree(x, z) && !this.inCamp(x, z)) {
            const g = this.addGroup({ id: 'n' + Math.random().toString(36).slice(2, 7), species: this.rng.pick([['rastejador', 'rastejador', 'rastejador'], ['espectro'], ['rastejador', 'espectro']]), x, z, r: 30, temp: true, level: null });
            g.roamTo = { x: P.p.x + this.rng.range(-30, 30), z: P.p.z + this.rng.range(-30, 30) };
            this.activate(g);
          }
        }
      }
    }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const a = this.list[i];
      if (a.remove) { this.removeAlien(a); this.list.splice(i, 1); continue; }
      if (!a.alive) { a.deadT += dt; this.animDeath(a, dt); if (a.deadT > 12) { this.removeAlien(a); this.list.splice(i, 1); } continue; }
      if (a.net) { if (!this.coop || !this.coop.puppet(a, dt)) { a.remove = true; continue; } } else this.think(a, dt);
      const every = this.lod(a); a.anT = (a.anT || 0) + dt;
      if ((this.frame + i) % every === 0) { this.animate(a, a.anT); a.anT = 0; } if (a.alive) this.lifeFX(a, dt);
    }
  }
  think(a, dt) {
    const P = this.player, def = a.def;
    a.t += dt; a.cd -= dt; a.hitT = Math.max(0, a.hitT - dt); a.pop = Math.max(0, a.pop - dt); a.reveal = Math.max(0, a.reveal - dt);
    if (a.shieldT > 0) { a.shieldT -= dt; if (a.shieldT <= 0 && def.shield) a.shield = Math.min(def.shield, a.shield + def.shield); }
    if (a.B.shieldMat) a.B.shieldMat.opacity = Math.max(0, a.B.shieldMat.opacity - dt * 1.5);
    if (a.hold > 0) { a.hold -= dt; a.vel.multiplyScalar(0.85); this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, Math.atan2(-(P.p.x - a.p.x), -(P.p.z - a.p.z)), 5, dt); return; } // apresentação do chefe
    if (a.stun > 0) {
      a.stun -= dt; a.vel.multiplyScalar(0.9);
      if (def.fly) a.p.y = Math.max(this.groundY(a) + 0.6, a.p.y - dt * 6);
      this.move(a, 0, 0, dt); return;
    }
    // percepção (escalonada)
    a.perceiveT -= dt;
    if (a.perceiveT <= 0) {
      a.perceiveT = 0.12;
      let s = this.perceive(a, dt), W = P; // W = quem ele viu: você ou um amigo da sala
      a.sees = !!s; if (s) a.seeR = null;
      else if (this.coop && this.coop.on) { let near = null; for (const m of this.coop.near) { const r = this.perceive(a, dt, m); if (r && (!near || r.d < near.d)) { near = r; W = m; } } if (near) { s = near; a.seeR = W; a.seeRT = 0; } }
      if (s) {
        if (a.state === 'alert') { a.lastSeen.copy(W.p); a.seenT = 0; }
        else {
          const rate = def.rate * (0.35 + 1.9 * s.k) * (a.state === 'suspicious' || a.state === 'search' ? 1.7 : 1) * (s.d < 6 ? 2 : 1);
          a.aw = Math.min(1, a.aw + rate * 0.12 * clamp(s.vis, 0.3, 1.6));
          a.lastSeen.copy(W.p);
          if (a.aw >= 1) this.setAlert(a, W.p, false);
          else if (a.aw > 0.45 && a.state === 'patrol') { a.state = 'suspicious'; a.investigate = 6; a.path = null; a.pop = 0.3; Audio.play('suspicious', { pos: a.p, vol: 0.6 }); }
        }
      }
      // aliados humanos também chamam atenção
      if (!s && a.state !== 'alert' && this.companions) for (const c of this.companions.active()) { if (!c.remote && c.p.distanceTo(a.p) < 14 && this.world.col.segmentClear({ x: a.p.x, y: a.p.y + 1.2, z: a.p.z }, { x: c.p.x, y: c.p.y + 1.4, z: c.p.z })) { this.setAlert(a, c.p, false); break; } }
    }
    // presa: um refugiado por perto (ou o aparelho que ele veio destruir)
    if (a.aggro > 0) a.aggro -= dt; a.preyT = (a.preyT ?? this.rng.range(0, 0.5)) - dt;
    if (a.preyT <= 0) {
      a.preyT = 0.45 + this.rng.range(0, 0.2); if (a.prey && !this.okPrey(a.prey, a)) a.prey = null;
      const v = a.blind || a.kind === 'vigia' && !a.group.raid ? null : this.findPrey(a);
      if (v && (!a.prey || v !== a.prey && a.p.distanceTo(v.p) < a.p.distanceTo(a.prey.p) * 0.7)) this.setPrey(a, v); else if (!v && !(a.group.prey && a.prey)) a.prey = null;
    }
    if (!a.sees) { a.seenT += dt; if (a.state === 'patrol') a.aw = Math.max(0, a.aw - dt * 0.12); }
    if (a.state === 'alert') {
      // muito ferido: foge mancando, toma fôlego e volta com raiva (só uma vez)
      if (!a.fled && a.hp > 0 && a.hp < a.maxHp * 0.3 && !a.def.fly && !a.def.robot && !a.bossK && !a.leap && !a.level && !COWARDLESS.has(a.kind) && !a.act) { a.fled = true; if (this.rng.chance(0.6)) { a.fleeT = 2.8; a.act = null; Audio.play('alienVoice', { kind: a.kind, pos: a.p }); } }
      if (a.fleeT > 0) { a.fleeT -= dt; const q = a.prey ? a.prey.p : a.lastSeen, ex = a.p.x - q.x, ez = a.p.z - q.z, m = Math.hypot(ex, ez) || 1; if (a.fleeT <= 0) { a.rage = Math.max(a.rage || 0, 3); a.seenT = 0; } this.goTo(a, a.p.x + ex / m * 7, a.p.z + ez / m * 7, a.def.run * 0.85, dt); return; }
      if (a.seenT > 7 && !a.prey) { a.onPrey = false; a.state = 'search'; a.searchT = 12; a.path = null; a.aw = 0.8; }
      this.combat_(a, dt);
    } else if (a.state === 'suspicious' || a.state === 'search') {
      // vai até o ponto e olha em volta
      const tgt = a.lastSeen; const d = Math.hypot(tgt.x - a.p.x, tgt.z - a.p.z);
      if (d > 1.6) this.goTo(a, tgt.x, tgt.z, def.walk * 1.35, dt);
      else {
        this.move(a, 0, 0, dt); a.lookT += dt; a.yaw += Math.sin(a.lookT * 1.3) * dt * 1.2;
        if (a.state === 'search' && a.lookT > 2.5) { a.lookT = 0; a.lastSeen.set(tgt.x + this.rng.range(-8, 8), tgt.y, tgt.z + this.rng.range(-8, 8)); }
      }
      if (a.state === 'search') { a.searchT -= dt; if (a.searchT <= 0) { a.state = 'patrol'; a.aw = 0.35; } }
      else { a.investigate -= dt; a.aw = Math.max(0.2, a.aw - dt * 0.04); if (a.investigate <= 0 && d < 3) { a.state = 'patrol'; a.aw = 0.3; a.lookT = 0; } else if (a.investigate < -10) { a.state = 'patrol'; a.aw = 0.3; } }
    } else this.patrol(a, dt);
  }
  gas(pos, who) { this.combat.spawnAcid(pos, { dmg: 0, dps: 2, r: 3.4, life2: 6, gas: true, who, effect: { kind: 'poison', dur: 6, dps: 3 } }); }
  // jato de fogo do Incendiário
  flameFX(from, fx, fz) {
    for (let k = 0; k < 2; k++) { const sp = 11 + Math.random() * 4, j = 0.12; this.fx.add.spawn(from.x, from.y, from.z, (fx + (Math.random() - 0.5) * j * 2) * sp, (Math.random() - 0.3) * 1.5, (fz + (Math.random() - 0.5) * j * 2) * sp, 0.6, 0.18, 0.9, 1.3, 0.45 + Math.random() * 0.25, 0.08, 0.45, -2, 1.2); }
    if (Math.random() < 0.2) this.fx.flash(from.x + fx * 3, from.y, from.z + fz * 3, 0xff7a20, 1.5, 9, 0.1);
  }
  groundY(a) { return a.level ? (a.group.y ?? a.p.y) : this.world.groundBase(a.p.x, a.p.z); }
  patrol(a, dt) {
    const g = a.group;
    if (g.roamTo && !a.wp) a.wp = { x: g.roamTo.x + this.rng.range(-10, 10), z: g.roamTo.z + this.rng.range(-10, 10) };
    if (!a.wp) {
      a.idle -= dt; this.move(a, 0, 0, dt);
      if (a.idle <= 0) {
        for (let k = 0; k < 6; k++) { const ang = this.rng.range(0, 6.28), r = this.rng.range(2, g.r); const x = g.x + Math.cos(ang) * r, z = g.z + Math.sin(ang) * r; if (a.level || (this.world.nav.isFree(x, z) && (g.raid || !this.inCamp(x, z)))) { a.wp = { x, z }; break; } }
        a.idle = this.rng.range(2, 6);
      }
      a.yaw += Math.sin(a.t * 0.7) * dt * 0.4;
      return;
    }
    const d = Math.hypot(a.wp.x - a.p.x, a.wp.z - a.p.z);
    if (d < 1.2) { a.wp = null; a.path = null; if (g.roamTo) g.roamTo = null; return; }
    this.goTo(a, a.wp.x, a.wp.z, a.def.walk, dt);
  }
  // segue um caminho (A*) quando não há linha reta
  goTo(a, x, z, speed, dt) {
    if (!a.group.raid && this.inCamp(x, z) && !a.level) { const rf = this.nearRefuge(x, z); const ang = Math.atan2(z - rf.z, x - rf.x); x = rf.x + Math.cos(ang) * 44; z = rf.z + Math.sin(ang) * 44; }
    const ov = this.world.overpasses;
    if (ov && !a.level && !a.def.fly) { // viadutos: subir (ou descer) pela rampa de laje caída
      const ty = Math.hypot(x - this.player.p.x, z - this.player.p.z) < 4 ? this.player.p.y : this.world.groundBase(x, z);
      const w = ov.waypoint(a.p, x, z, ty); if (w) { x = w[0]; z = w[1]; a.ovT = 0.6; }
    }
    // em bando eles cercam: cada um chega por um lado
    if (a.state === 'alert' && !a.level && !(a.fleeT > 0) && speed > a.def.walk * 1.2) {
      const ex = x - a.p.x, ez = z - a.p.z, m = Math.hypot(ex, ez); a.side ??= ((this._side = (this._side || 0) + 1) % 3) - 1;
      if (m > 6 && m < 26 && a.side) { const o = Math.min(6, m * 0.34) * a.side, nx = x - ez / m * o, nz = z + ex / m * o; if (this.world.nav.isFree(nx, nz)) { x = nx; z = nz; } }
    }
    let tx = x, tz = z;
    if (!a.level && !a.def.fly) {
      a.pathT -= dt;
      const direct = this.world.nav.lineFree(a.p.x, a.p.z, x, z); a.hop = false;
      if (direct) a.path = null;
      else if (a.state === 'alert' && this.fenceOnly(a, x, z, dt)) { a.path = null; a.hop = true; } // só tem cerca no meio: pula ou derruba
      else {
        if ((!a.path || a.pathT <= 0 || !a.pathGoal || Math.hypot(a.pathGoal.x - x, a.pathGoal.z - z) > 4) && this.paths < 3) { this.paths++; a.path = this.world.nav.findPath(a.p.x, a.p.z, x, z, 5000); a.pathT = 1.2; a.pathGoal = { x, z }; }
        if (a.path && a.path.length) { const w = a.path[0]; if (Math.hypot(w.x - a.p.x, w.z - a.p.z) < 0.9) a.path.shift(); if (a.path.length) { tx = a.path[0].x; tz = a.path[0].z; } }
      }
    }
    // preso atrás de alguma coisa: contorna por um lado e, se não der, passa por cima
    if (!a.level && speed > 0.8) {
      a.stk = (a.stk || 0) + dt; if (a.stk > 0.9) { a.stk = 0; const q = a.stkP; if (q && Math.hypot(q.x - a.p.x, q.z - a.p.z) < 0.35) { a.stkN = (a.stkN || 0) + 1; const s = a.stkN % 2 ? 1 : -1, ex = tx - a.p.x, ez = tz - a.p.z, m = Math.hypot(ex, ez) || 1; a.det = { x: a.p.x + (ez * s - ex * 0.3) / m * 3.2, z: a.p.z + (-ex * s - ez * 0.3) / m * 3.2, t: 0.9 }; if (a.stkN > 2) { const f = this.world.nav.nearestFree(a.p.x + ex / m * 2.6, a.p.z + ez / m * 2.6, 2.5); if (f) { a.p.x = f.x; a.p.z = f.z; a.stkN = 0; a.det = null; } } } else a.stkN = 0; a.stkP = { x: a.p.x, z: a.p.z }; }
      if (a.det) { tx = a.det.x; tz = a.det.z; if ((a.det.t -= dt) <= 0) a.det = null; }
    }
    const dx = tx - a.p.x, dz = tz - a.p.z; const L = Math.hypot(dx, dz);
    if (L < 0.05) { this.move(a, 0, 0, dt); return; }
    a.yaw = dampAngle(a.yaw, Math.atan2(-dx, -dz), 7, dt);
    this.move(a, dx / L * speed, dz / L * speed, dt);
  }
  // entre o alien e o alvo só tem cerca de arame? (confere duas vezes por segundo)
  fenceOnly(a, x, z, dt) {
    if ((a.fcT = (a.fcT || 0) - dt) > 0) return a.fcOk; a.fcT = 0.5; a.fcOk = false; const dx = x - a.p.x, dz = z - a.p.z, L = Math.hypot(dx, dz); if (L > 45) return false; const N = this.world.nav, C = this.world.col; let f = false;
    for (let s = 0.5; s < L; s += 0.8) { const px = a.p.x + dx * s / L, pz = a.p.z + dz * s / L; if (N.isFree(px, pz)) continue; for (const b of C.query(px - 0.7, pz - 0.7, px + 0.7, pz + 0.7)) { if (b.y1 - this.world.groundBase(px, pz) < 0.65 || b.y0 > 3 || b.kind === 'ceil') continue; if (Math.abs((px - b.x) * b.c - (pz - b.z) * b.s) > b.hx + 0.7 || Math.abs((px - b.x) * b.s + (pz - b.z) * b.c) > b.hz + 0.7) continue; if (!b.fence) return false; f = true; } }
    return a.fcOk = f;
  }
  move(a, vx, vz, dt) {
    if (a.rage > 0) { vx *= 1.3; vz *= 1.3; }
    a.vel.x = damp(a.vel.x, vx, 8, dt); a.vel.z = damp(a.vel.z, vz, 8, dt);
    a.p.x += a.vel.x * dt; a.p.z += a.vel.z * dt;
    a.speedNow = Math.hypot(a.vel.x, a.vel.z);
    if (a.def.fly) { const gy = a.flyY ?? (this.groundY(a) + a.def.fly + Math.sin(a.t * 1.4) * 0.3); if (a.stun <= 0) a.p.y = damp(a.p.y, gy, a.flyY != null ? 7 : 2, dt); return; }
    const base = a.level ? a.p.y - 30 : 0;
    const big = a.def.radius > 0.95 || a.legend, C = this.world.col;
    if ((a.hop || a.act === 'charge') && !a.level && a.speedNow > 1 && !(a.over > 0)) { const r = a.def.radius + 0.35, kx = a.vel.x / a.speedNow, kz = a.vel.z / a.speedNow; for (const b of C.query(a.p.x + kx * r - 0.3, a.p.z + kz * r - 0.3, a.p.x + kx * r + 0.3, a.p.z + kz * r + 0.3)) if (b.fence && Math.abs((a.p.x + kx * r - b.x) * b.c - (a.p.z + kz * r - b.z) * b.s) < 0.6) { a.over = big ? 1.4 : 0.75; Audio.play('metal', { pos: a.p, vol: big ? 1 : 0.6 }); if (big) this.fx.dustBurst(a.p.clone(), 2.2); break; } }
    // os gigantes não entram dentro do jogador
    if (a.def.radius > 1 && !a.leap && this.player.level === a.level && !this.player.dead) { const Q = this.player.p, ex = a.p.x - Q.x, ez = a.p.z - Q.z, m = Math.hypot(ex, ez) || 0.01, R = a.def.radius * 0.8 + 0.5; if (m < R && Math.abs(a.p.y - Q.y) < 2.5) { const k = (R - m) * Math.min(1, dt * 10) / m; a.p.x += ex * k; a.p.z += ez * k; if (a.vel.x * ex + a.vel.z * ez < 0) { a.vel.x *= 0.5; a.vel.z *= 0.5; } } }
    if (a.over > 0) a.over -= dt; C.trample = a.over > 0 && big; const gnd = C.resolve(a.p, a.def.radius, a.def.height, a.over > 0 && !big ? 2.7 : 0.6, base); C.trample = false;
    if (a.leap) { a.leap.t += dt; a.p.y = Math.max(gnd, a.leap.y0 + Math.sin(Math.min(1, a.leap.t / a.leap.dur) * Math.PI) * (a.leap.h || 1.4)); if (a.leap.t >= a.leap.dur) { if (a.leap.land) a.landNow = true; a.leap = null; } }
    else a.p.y = damp(a.p.y, gnd, 14, dt);
    if (!a.level) { a.p.x = clamp(a.p.x, -MAP.HALF + 8, MAP.HALF - 8); a.p.z = clamp(a.p.z, -MAP.HALF + 8, MAP.HALF - 8); }
  }
  pickTarget(a) {
    const P = this.player; let t = P, best = a.p.distanceTo(P.p); a.onPrey = false;
    if (P.dead || P.away || a.blind) best = 1e9, t = null;
    if (a.seeR) { a.seeRT = (a.seeRT || 0) + 0.016; if (a.seeR.gone || a.seeR.dead || a.seeR.away || a.seeR.level !== a.level || a.seeRT > 6) a.seeR = null; else if (!a.sees && a.seenT < 6) { best = Math.min(best, a.p.distanceTo(a.seeR.p)); t = a.seeR; } } // só viu o amigo: vai atrás dele
    if (this.companions) for (const c of this.companions.active()) { if (c.remote && (c.dead || c.away || (c !== a.seeR && a.p.distanceTo(c.p) > 16))) continue; const d = a.p.distanceTo(c.p); if (d < best * (c === t ? 1 : 0.7)) { best = d; t = c; } }
    // refugiado: vale mais se o alien não está te vendo ou se ele está bem mais perto
    if (a.prey && !(a.aggro > 0) && this.okPrey(a.prey, a)) { const d = a.p.distanceTo(a.prey.p), me = a.sees || a.seenT < 2; if (!t || !me || d < best * 0.75) { t = a.prey; a.onPrey = !a.sees; } }
    return t;
  }
  // ---------- combate por espécie ----------
  combat_(a, dt) {
    const def = a.def; const tgt = this.pickTarget(a) || this.player; const isP = tgt === this.player; a.tgt = tgt;
    const tp = isP ? (a.seenT < 0.5 ? tgt.p : a.lastSeen) : tgt.p;
    // alvo bem mais alto ou mais baixo (em cima do viaduto): conta como mais longe, para o alien ir até a rampa em vez de atacar de baixo
    const dx = tp.x - a.p.x, dz = tp.z - a.p.z; const d = Math.hypot(dx, dz) + Math.max(0, Math.abs(tp.y - a.p.y) - 2.5) * 4; const face = Math.atan2(-dx, -dz);
    const sees = a.sees || !isP;
    const hurt = (amt, who, o = {}) => tgt.damage(amt * DIFF[G.diff].alienDmg, { from: a.p, who, direct: true, sp: a.species, ...o });
    const inCampT = !a.group.raid && this.inCamp(tp.x, tp.z);
    if (this.extra(a, dt, tgt, tp, d, dx, dz, face, sees, hurt, inCampT, isP)) return;
    switch (a.kind) {
      case 'rastejador': {
        if (a.act === 'bite') { a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 10, dt); if (a.actT <= 0) { a.act = null; if (d < def.reach + 0.6 && Math.abs(tp.y - a.p.y) < 2) { hurt(def.dmg, def.who, { melee: true }); Audio.play('hitFlesh', { pos: tp, vol: 0.6 }); } } break; }
        if (d < def.reach && a.cd <= 0) { a.act = 'bite'; a.actT = 0.25; a.cd = def.cd; break; }
        if (d > 3.5 && d < 7 && a.cd <= 0 && sees && !a.leap && this.rng.chance(0.03)) { a.leap = { t: 0, dur: 0.55, y0: a.p.y }; a.vel.x = dx / d * 11; a.vel.z = dz / d * 11; a.cd = 1.2; Audio.play('alienVoice', { kind: 'rastejador', pos: a.p }); }
        if (a.leap) { this.move(a, a.vel.x, a.vel.z, dt); break; }
        if (inCampT) { this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 6, dt); break; }
        this.goTo(a, tp.x, tp.z, def.run * (a.seenT > 2 ? 0.7 : 1), dt);
        break;
      }
      case 'sentinela': {
        a.yaw = dampAngle(a.yaw, face, 6, dt);
        if (sees && d < def.range) {
          // mantém distância e anda de lado
          const pref = def.prefer; const side = Math.sin(a.t * 0.6 + a.idx) > 0 ? 1 : -1;
          let mx = 0, mz = 0; const nx = dx / d, nz = dz / d;
          if (d > pref + 4) { mx += nx; mz += nz; } else if (d < pref - 6) { mx -= nx; mz -= nz; }
          mx += -nz * side * 0.7; mz += nx * side * 0.7;
          const L = Math.hypot(mx, mz) || 1; this.move(a, mx / L * def.walk, mz / L * def.walk, dt);
          if (a.burst > 0) { a.burstT -= dt; if (a.burstT <= 0) { a.burst--; a.burstT = 0.17; this.shoot(a, tgt, 'plasma'); } }
          else if (a.cd <= 0) { a.burst = 3; a.burstT = 0.35; a.cd = def.cd + this.rng.range(0, 1); }
        } else this.goTo(a, tp.x, tp.z, def.run, dt);
        break;
      }
      case 'colosso': {
        if (a.act === 'slam') {
          a.actT -= dt; this.move(a, 0, 0, dt);
          if (a.actT <= 0) {
            a.act = null; const pos = a.p.clone().addScaledVector(new THREE.Vector3(-Math.sin(a.yaw), 0, -Math.cos(a.yaw)), 2.2);
            this.fx.dustBurst(pos, 6); Audio.play('slam', { pos }); G.fxShake = Math.max(G.fxShake || 0, clamp(1 - pos.distanceTo(this.player.p) / 30, 0, 1));
            const pd = pos.distanceTo(this.player.p); if (pd < 6.5) { this.player.damage((def.dmg * (1 - pd / 9)) * DIFF[G.diff].alienDmg, { from: pos, who: def.who, melee: true }); this.player.vel.y = 5; this.player.onGround = false; }
            if (this.companions) for (const c of this.companions.active()) if (c.p.distanceTo(pos) < 6.5) c.damage(def.dmg * 0.6, { from: pos, direct: true, melee: true, sp: a.species });
            if (this.combat && this.combat.vehicles) this.combat.vehicles.explosion(pos, 5, 60);
          }
          break;
        }
        if (a.act === 'charge') {
          a.actT -= dt; const sp = 10; const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw);
          this.move(a, fx * sp, fz * sp, dt);
          if (this.world.col.lastHitWall && a.actT < 2.2) { a.act = null; a.stun = 1.2; this.fx.dustBurst(a.p, 3); Audio.play('slam', { pos: a.p, vol: 0.6 }); }
          if (tgt.p.distanceTo(a.p) < 2.4 && !a.hitDone) { a.hitDone = true; hurt(35, def.who, { melee: true }); if (isP) { this.player.vel.x += fx * 9; this.player.vel.z += fz * 9; this.player.vel.y = 4; this.player.onGround = false; } }
          if (a.actT <= 0) a.act = null;
          break;
        }
        a.yaw = dampAngle(a.yaw, face, 2.5, dt);
        if (d < def.reach && a.cd <= 0) { a.act = 'slam'; a.actT = 0.9; a.cd = def.cd; Audio.play('roar', { pos: a.p }); break; }
        if (d > 9 && d < 26 && sees && a.cd <= 0 && this.rng.chance(0.02) && !inCampT) { a.act = 'charge'; a.actT = 2.5; a.cd = 4; a.hitDone = false; a.yaw = face; Audio.play('roar', { pos: a.p }); break; }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, d > 12 ? def.run : def.walk, dt);
        break;
      }
      case 'espectro': {
        if (a.act === 'slash') {
          a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 12, dt); a.reveal = Math.max(a.reveal, 1);
          if ((a.actT < 0.35 && !a.h1) || (a.actT < 0.05 && !a.h2)) { if (a.actT < 0.35 && !a.h1) a.h1 = true; else a.h2 = true; if (d < def.reach + 0.5) { hurt(def.dmg, def.who, { melee: true }); Audio.play('hitFlesh', { pos: tp }); } }
          if (a.actT <= 0) { a.act = 'retreat'; a.actT = 1.6; }
          break;
        }
        if (a.act === 'retreat') { a.actT -= dt; this.move(a, -dx / d * def.run, -dz / d * def.run, dt); if (a.actT <= 0) a.act = null; break; }
        if (d < def.reach && a.cd <= 0) { a.act = 'slash'; a.actT = 0.6; a.h1 = a.h2 = false; a.cd = def.cd; Audio.play('alienVoice', { kind: 'espectro', pos: a.p }); break; }
        if (d < 16 && d > 4 && a.cd <= 0 && sees && this.rng.chance(0.04) && !inCampT) {
          // teleporte para perto do alvo
          const ang = Math.atan2(dz, dx) + Math.PI + this.rng.range(-1, 1); const nx = tp.x + Math.cos(ang) * 2.2, nz = tp.z + Math.sin(ang) * 2.2;
          if (a.level || this.world.nav.isFree(nx, nz)) { this.fx.teleport(a.p.clone()); a.p.x = nx; a.p.z = nz; this.fx.teleport(a.p.clone()); Audio.play('whoosh', { pos: a.p }); a.cd = 0.4; a.yaw = Math.atan2(-(tp.x - nx), -(tp.z - nz)); }
          break;
        }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, def.run, dt);
        break;
      }
      case 'vigia': {
        const want = 14; const nx = dx / (d || 1), nz = dz / (d || 1);
        let mx = 0, mz = 0; if (d > want + 6) { mx = nx; mz = nz; } else if (d < want - 4) { mx = -nx; mz = -nz; }
        mx += -nz * 0.6; mz += nx * 0.6; const L = Math.hypot(mx, mz) || 1;
        if (!sees && d > 6) this.goTo(a, tp.x, tp.z, def.run, dt); else this.move(a, mx / L * def.walk, mz / L * def.walk, dt);
        a.yaw = dampAngle(a.yaw, face, 5, dt);
        if (a.act === 'laser') {
          a.actT -= dt; const from = a.p.clone().add(new THREE.Vector3(-Math.sin(a.yaw) * 0.5, 0, -Math.cos(a.yaw) * 0.5));
          const to = new THREE.Vector3(tgt.p.x, (tgt.p.y || 0) + 1.2, tgt.p.z);
          this.fx.tracer(from, to, 0xff2a20, 0.012, 0.03, 0);
          if (a.actT <= 0) {
            a.act = null;
            if (this.world.col.segmentClear(from, to)) { hurt(def.dmg, def.who); }
            this.fx.tracer(from, to, 0xff5040, 0.12, 0.15, 0); this.fx.impact(to, null, 'shield'); Audio.play('laser', { pos: a.p });
          }
        } else if (sees && a.cd <= 0 && d < def.range) { a.act = 'laser'; a.actT = 1.1; a.cd = def.cd; Audio.play('laserCharge', { pos: a.p }); }
        break;
      }
      case 'ceifador': {
        if (a.landNow) { // aterrissagem do salto: onda de choque
          a.landNow = false; this.fx.dustBurst(a.p, 7); Audio.play('slam', { pos: a.p }); G.fxShake = Math.max(G.fxShake || 0, clamp(1 - a.p.distanceTo(this.player.p) / 28, 0, 1));
          const pd = Math.hypot(this.player.p.x - a.p.x, this.player.p.z - a.p.z); if (pd < 5.5 && Math.abs(this.player.p.y - a.p.y) < 3) { this.player.damage(22 * (1 - pd / 8) * DIFF[G.diff].alienDmg, { from: a.p, who: def.who, melee: true }); this.player.vel.y = 4.5; this.player.onGround = false; }
          if (this.companions) for (const c of this.companions.active()) if (c.p.distanceTo(a.p) < 5.5) c.damage(14, { from: a.p, direct: true, melee: true, sp: a.species });
          a.stun = 0.5; break;
        }
        if (a.leap) { this.move(a, a.vel.x, a.vel.z, dt); break; }
        if (a.act === 'stab') {
          a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 4, dt);
          if (a.actT <= 0.18 && !a.hitDone) { a.hitDone = true; if (d < def.reach + 0.8 && Math.abs(tp.y - a.p.y) < 3.5) { hurt(def.dmg, def.who, { melee: true }); Audio.play('hitFlesh', { pos: tp }); if (isP) { this.player.vel.x += dx / d * 6; this.player.vel.z += dz / d * 6; } } else this.fx.dustBurst(a.p.clone().add(new THREE.Vector3(-Math.sin(a.yaw) * 4, 0, -Math.cos(a.yaw) * 4)), 2); }
          if (a.actT <= 0) a.act = null;
          break;
        }
        a.yaw = dampAngle(a.yaw, face, 3, dt);
        if (d < def.reach && a.cd <= 0) { a.act = 'stab'; a.actT = 0.7; a.hitDone = false; a.cd = def.cd; Audio.play('alienVoice', { kind: 'colosso', pos: a.p, vol: 0.6 }); break; }
        if (d > 9 && d < 26 && sees && a.cd <= 0 && !inCampT && this.rng.chance(0.015)) {
          const dur = 1.15; const tx = tp.x - dx / d * 2.5, tz = tp.z - dz / d * 2.5; a.vel.x = (tx - a.p.x) / dur; a.vel.z = (tz - a.p.z) / dur;
          a.leap = { t: 0, dur, y0: a.p.y, h: 6, land: true }; a.cd = 3; a.yaw = face; Audio.play('roar', { pos: a.p }); break;
        }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, d > 10 ? def.run : def.walk, dt);
        break;
      }
      case 'peconhento': {
        if (a.act === 'bite') { a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 10, dt); if (a.actT <= 0) { a.act = null; if (d < def.reach + 0.6 && Math.abs(tp.y - a.p.y) < 2) { hurt(def.dmg, def.who, { melee: true, effect: { kind: 'poison', dur: 8, dps: 4 } }); Audio.play('hitFlesh', { pos: tp, vol: 0.6 }); } } break; }
        if (a.act === 'gas') {
          a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 6, dt);
          if (a.actT <= 0.35 && !a.hitDone && this.combat) { a.hitDone = true; const k = Math.min(1, (d - 1) / Math.max(1, d)); const pos = new THREE.Vector3(a.p.x + dx * k * 0.85, a.p.y, a.p.z + dz * k * 0.85); this.gas(pos, def.who); this.coop?.sendGas(pos, a.species); Audio.play('spit', { pos: a.p }); }
          if (a.actT <= 0) a.act = null; break;
        }
        if (d < def.reach && a.cd <= 0) { a.act = 'bite'; a.actT = 0.3; a.cd = def.cd; break; }
        if (d > 3.5 && d < 10 && sees && a.cd <= 0 && this.rng.chance(0.03)) { a.act = 'gas'; a.actT = 0.9; a.hitDone = false; a.cd = 4.5; Audio.play('alienVoice', { kind: 'cuspidor', pos: a.p }); break; }
        if (inCampT) { this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 6, dt); break; }
        this.goTo(a, tp.x, tp.z, d > 6 ? def.run : def.walk, dt); break;
      }
      case 'retalhador': {
        if (a.leap) { this.move(a, a.vel.x, a.vel.z, dt); break; }
        if (a.act === 'claws') {
          a.actT += dt; this.move(a, dx / (d || 1) * (d > 1.5 ? 3 : 0), dz / (d || 1) * (d > 1.5 ? 3 : 0), dt); a.yaw = dampAngle(a.yaw, face, 12, dt);
          for (const [k, tt] of [[0, 0.22], [1, 0.48], [2, 0.78]]) if (a.actT >= tt && !(a.hits & (1 << k))) { a.hits |= 1 << k; a.swipe = k; if (d < def.reach + 0.7 && Math.abs(tp.y - a.p.y) < 2) { hurt(def.dmg, def.who, { melee: true, effect: { kind: 'bleed', dur: 7, dps: 1.6 } }); Audio.play('hitFlesh', { pos: tp }); } else Audio.play('whoosh', { pos: a.p, vol: 0.5 }); }
          if (a.actT > 1.0) { a.act = 'strafe'; a.actT = 1.2; a.side = this.rng.chance(0.5) ? 1 : -1; }
          break;
        }
        if (a.act === 'strafe') { a.actT -= dt; const nx = dx / (d || 1), nz = dz / (d || 1); this.move(a, (-nz * a.side - nx * 0.6) * def.run * 0.7, (nx * a.side - nz * 0.6) * def.run * 0.7, dt); a.yaw = dampAngle(a.yaw, face, 8, dt); if (a.actT <= 0) a.act = null; break; }
        if (d < def.reach + 0.3 && a.cd <= 0) { a.act = 'claws'; a.actT = 0; a.hits = 0; a.cd = def.cd; Audio.play('alienVoice', { kind: 'espectro', pos: a.p }); break; }
        if (d > 4.5 && d < 12 && sees && a.cd <= 0 && this.rng.chance(0.05) && !inCampT) { const dur = 0.5; a.vel.x = (dx - dx / d * 1.6) / dur; a.vel.z = (dz - dz / d * 1.6) / dur; a.leap = { t: 0, dur, y0: a.p.y, h: 1.3 }; a.yaw = face; a.cd = 0.2; Audio.play('whoosh', { pos: a.p }); break; }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, def.run, dt); break;
      }
      case 'ferrao': {
        const gy = this.groundY(a);
        if (a.act === 'dive') {
          a.actT -= dt; const ty = (tgt.p.y || 0) + 1.1; a.flyY = ty; const dy = ty - a.p.y; const L = Math.hypot(dx, dz, dy) || 1;
          this.move(a, dx / d * 13, dz / d * 13, dt); a.yaw = dampAngle(a.yaw, face, 12, dt);
          if (L < 1.5 || d < 1.2) { a.act = 'flee'; a.actT = 1.4; if (Math.abs(dy) < 1.6) { hurt(def.dmg, def.who, { melee: true, effect: { kind: 'poison', dur: 5, dps: 3 } }); Audio.play('hitFlesh', { pos: tp, vol: 0.6 }); } }
          else if (a.actT <= 0) { a.act = 'flee'; a.actT = 1.0; }
          break;
        }
        if (a.act === 'flee') { a.actT -= dt; a.flyY = gy + def.fly + 1.5; this.move(a, -dx / (d || 1) * 7, -dz / (d || 1) * 7, dt); if (a.actT <= 0) { a.act = null; a.flyY = null; } break; }
        a.flyY = null;
        const orbit = 7, ang = a.t * 0.9 + a.idx * 2.1; const ox = tp.x + Math.cos(ang) * orbit - a.p.x, oz = tp.z + Math.sin(ang) * orbit - a.p.z; const oL = Math.hypot(ox, oz) || 1;
        this.move(a, ox / oL * Math.min(def.run, oL * 2), oz / oL * Math.min(def.run, oL * 2), dt); a.yaw = dampAngle(a.yaw, face, 6, dt);
        if (sees && a.cd <= 0 && d < 16 && !inCampT) { a.act = 'dive'; a.actT = 1.6; a.cd = def.cd + this.rng.range(0, 1.5); Audio.play('alienVoice', { kind: 'rastejador', pos: a.p, vol: 0.5 }); }
        break;
      }
      case 'incendiario': {
        if (a.act === 'flame') {
          a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 2.2, dt);
          const from = a.B.muzzle.getWorldPosition(new THREE.Vector3()); const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw);
          this.flameFX(from, fx, fz);
          a.tick = (a.tick || 0) - dt;
          if (a.tick <= 0) { a.tick = 0.2; const cosA = (dx * fx + dz * fz) / (d || 1); if (d < def.range + 0.5 && cosA > 0.9 && this.world.col.segmentClear(from, { x: tp.x, y: (tp.y || 0) + 1, z: tp.z })) hurt(def.dmg, def.who, { effect: { kind: 'burn', dur: 4, dps: 5 } }); }
          if (a.actT <= 0) { a.act = null; a.cd = def.cd + this.rng.range(0, 1); }
          break;
        }
        a.yaw = dampAngle(a.yaw, face, 4, dt);
        if (sees && d < def.range && a.cd <= 0) { a.act = 'flame'; a.actT = 2.2; Audio.play('alienVoice', { kind: 'colosso', pos: a.p, vol: 0.5 }); break; }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        if (d > def.prefer) this.goTo(a, tp.x, tp.z, d > 14 ? def.run : def.walk, dt); else this.move(a, 0, 0, dt);
        break;
      }
      case 'criogenico': {
        a.yaw = dampAngle(a.yaw, face, 6, dt);
        if (a.act === 'nova') { a.actT -= dt; this.move(a, 0, 0, dt); if (a.actT <= 0) { a.act = null; this.fx.ring(a.p.clone().setY(a.p.y + 0.3), 4, 0x9fe8ff, 0.6); this.fx.emp?.(a.p.clone().setY(a.p.y + 1), 3); if (d < 4) hurt(12, def.who, { effect: { kind: 'frost', amt: 1.2, freeze: 1.8 } }); } break; }
        if (d < def.reach && a.cd <= 0) { a.act = 'nova'; a.actT = 0.55; a.cd = 3.5; break; }
        if (sees && d < def.range) {
          let mx = 0, mz = 0; const nx = dx / d, nz = dz / d; const side = Math.sin(a.t * 0.5 + a.idx) > 0 ? 1 : -1;
          if (d > def.prefer + 4) { mx += nx; mz += nz; } else if (d < def.prefer - 6) { mx -= nx; mz -= nz; } mx += -nz * side * 0.6; mz += nx * side * 0.6;
          const L = Math.hypot(mx, mz) || 1; this.move(a, mx / L * def.walk, mz / L * def.walk, dt);
          if (a.burst > 0) { a.burstT -= dt; if (a.burstT <= 0) { a.burst--; a.burstT = 0.22; this.shootIce(a, tgt); } }
          else if (a.cd <= 0) { a.burst = 3; a.burstT = 0.4; a.cd = def.cd + this.rng.range(0, 1); }
        } else this.goTo(a, tp.x, tp.z, def.run, dt);
        break;
      }
      case 'estrangulador': {
        if (a.act === 'squeeze') { this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 8, dt); if (!this.player.fxs.grab || this.player.fxs.grab.src !== a) { a.act = null; a.cd = 5; } break; }
        if (a.act === 'whip') {
          a.actT -= dt; this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 8, dt);
          if (a.actT <= 0) {
            a.act = null; const eye = { x: a.p.x, y: a.p.y + 1.3, z: a.p.z };
            if (isP && d < def.reach + 0.5 && this.player.mode === 'walk' && !this.player.fxs.grab && !(this.player.roll && this.player.roll.t < 0.4) && this.world.col.segmentClear(eye, { x: tp.x, y: tp.y + 1, z: tp.z })) {
              a.act = 'squeeze'; a.grabDmg = 0; const self = this;
              this.player.fxs.grab = { src: a, x: () => a.p.x, z: () => a.p.z, hold: 1.7, pull: 6, dps: def.dmg * DIFF[G.diff].alienDmg, who: def.who, t: 0, max: 6, esc: 0, alive: () => a.alive && a.stun <= 0 && a.act === 'squeeze' };
              Audio.play('hitFlesh', { pos: tp }); this.player.shake = 1;
            } else a.cd = 2.5;
          }
          break;
        }
        a.yaw = dampAngle(a.yaw, face, 4, dt);
        if (sees && d < def.reach && d > 2 && a.cd <= 0) { a.act = 'whip'; a.actT = 0.6; Audio.play('alienVoice', { kind: 'cuspidor', pos: a.p }); break; }
        if (d < 2.4 && a.cd <= 0) { a.act = 'whip'; a.actT = 0.3; break; }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, d > 8 ? def.run : def.walk, dt); break;
      }
      case 'bombardeiro': {
        if (a.act === 'fuse') { a.actT -= dt; this.move(a, dx / (d || 1) * 2, dz / (d || 1) * 2, dt); if (a.actT <= 0) { a.boom = true; a.hp = 0; this.kill(a, {}); } break; }
        if (d < def.reach && (isP || tgt.remote || tgt === a.prey)) { a.act = 'fuse'; a.actT = 0.65; Audio.play('beep', { pos: a.p, vol: 1 }); Audio.play('alienVoice', { kind: 'rastejador', pos: a.p }); break; }
        if (inCampT) { this.move(a, 0, 0, dt); break; }
        this.goTo(a, tp.x, tp.z, def.run, dt); break;
      }
      case 'cuspidor': {
        a.yaw = dampAngle(a.yaw, face, 5, dt);
        if (a.act === 'swipe') { a.actT -= dt; this.move(a, 0, 0, dt); if (a.actT <= 0) { a.act = null; if (d < def.reach + 0.5) hurt(12, def.who, { melee: true }); } break; }
        if (d < def.reach && a.cd <= 0) { a.act = 'swipe'; a.actT = 0.35; a.cd = 1.4; break; }
        if (sees && d < def.range) {
          let mx = 0, mz = 0; const nx = dx / d, nz = dz / d;
          if (d < 8) { mx = -nx; mz = -nz; } else if (d > def.prefer + 6) { mx = nx; mz = nz; }
          const L = Math.hypot(mx, mz); this.move(a, L ? mx / L * def.run : 0, L ? mz / L * def.run : 0, dt);
          if (a.cd <= 0) { a.cd = def.cd + this.rng.range(0, 0.8); a.spitT = 0.35; }
          if (a.spitT > 0) { a.spitT -= dt; if (a.spitT <= 0) this.shoot(a, tgt, 'acid'); }
        } else this.goTo(a, tp.x, tp.z, def.run, dt);
        break;
      }
    }
  }
  shootIce(a, tgt) {
    if (!this.combat) return; const from = a.B.muzzle.getWorldPosition(new THREE.Vector3());
    const to = new THREE.Vector3(tgt.p.x, (tgt.p.y || 0) + 1.2, tgt.p.z); const err = 0.6 + from.distanceTo(to) * 0.025 + (this.player.roll ? 1.4 : 0);
    to.x += this.rng.range(-err, err); to.y += this.rng.range(-err * 0.4, err * 0.4); to.z += this.rng.range(-err, err);
    const v = to.sub(from).normalize().multiplyScalar(36);
    this.combat.spawnProjectile({ owner: 'alien', pos: from, vel: v, dmg: a.def.dmg * DIFF[G.diff].alienDmg, color: 0xaeeaff, size: 0.2, life: 2.5, who: a.def.who, effect: { kind: 'frost', amt: 0.38, freeze: 1.6 } });
    Audio.play('alienPlasma', { pos: from });
  }
  shoot(a, tgt, kind) {
    if (!this.combat) return;
    const from = a.B.muzzle ? a.B.muzzle.getWorldPosition(new THREE.Vector3()) : a.p.clone().setY(a.p.y + a.def.height * 0.75);
    const to = new THREE.Vector3(tgt.p.x, (tgt.p.y || 0) + (tgt.crouch ? 0.8 : 1.25), tgt.p.z);
    if (this.player.mode === 'swim' && tgt === this.player) to.y = -1.4;
    if (kind === 'plasma') {
      const sp = 42; const t = from.distanceTo(to) / sp; to.addScaledVector(tgt.vel || new THREE.Vector3(), t * 0.5);
      const err = 0.9 + from.distanceTo(to) * 0.03 + (this.player.roll ? 1.5 : 0);
      to.x += this.rng.range(-err, err); to.y += this.rng.range(-err * 0.5, err * 0.5); to.z += this.rng.range(-err, err);
      const v = to.sub(from).normalize().multiplyScalar(sp);
      this.combat.spawnProjectile({ owner: 'alien', pos: from, vel: v, dmg: a.def.dmg * DIFF[G.diff].alienDmg, color: 0x66e8ff, size: 0.16, life: 3, who: a.def.who });
      Audio.play('alienPlasma', { pos: from });
    } else {
      const g = 14; const dx = to.x - from.x, dz = to.z - from.z; const D = Math.hypot(dx, dz); const T = clamp(D / 16, 0.6, 2.2);
      const vy = (to.y - from.y + 0.5 * g * T * T) / T;
      this.combat.spawnProjectile({ owner: 'alien', pos: from, vel: new THREE.Vector3(dx / T + this.rng.range(-1, 1), vy, dz / T + this.rng.range(-1, 1)), grav: g, dmg: a.def.dmg * DIFF[G.diff].alienDmg, color: 0x9cff3a, size: 0.28, life: 5, acid: true, dps: 9, who: a.def.who });
      Audio.play('spit', { pos: from });
    }
  }
  // ---------- animação ----------
  animate(a, dt) {
    const B = a.B, def = a.def; const sp = a.speedNow || 0;
    a.phase += dt * (1.5 + sp * (a.kind === 'rastejador' ? 3.2 : a.kind === 'colosso' ? 1.3 : a.kind === 'ceifador' ? 0.9 : a.kind === 'retalhador' ? 2.6 : a.kind === 'bombardeiro' ? 3.2 : a.kind === 'estrangulador' ? 1.4 : 2.0));
    const ph = a.phase, sw = Math.sin(ph), mv = Math.min(1, sp / Math.max(1, def.walk));
    B.root.position.copy(a.p); B.root.rotation.y = a.yaw + Math.PI;
    // respiração: o peito enche e esvazia (mais rápido quando está caçando você)
    if (B.torso && a.kind !== 'estrangulador' && a.alive !== false) { const br = Math.sin(a.t * (a.state === 'alert' ? 3.4 : 1.5) + (a.seed || 0)); B.torso.scale.set(1 + br * 0.028, 1 + br * 0.012, 1 + br * 0.034); }
    const flash = a.hitT > 0 ? 3 : a.stun > 0 ? 1.6 + Math.sin(a.t * 20) * 0.6 : 0.8;
    B.mat.emissiveIntensity = flash;
    // flash vermelho no corpo quando leva o golpe
    if (!B.emi0) B.emi0 = B.mat.emissive.clone(); if (a.hitT > 0) B.mat.emissive.setRGB(1, 0.12, 0.05); else if (!B.mat.emissive.equals(B.emi0)) B.mat.emissive.copy(B.emi0);
    if (a.kind === 'rastejador') {
      for (let i = 0; i < 6; i++) { const L = B.legs[i]; const grpA = (i === 0 || i === 2 || i === 4) ? 0 : Math.PI; const s = Math.sin(ph + grpA); L.rotation.y = s * 0.45 * mv * L.userData.s; L.rotation.z = Math.max(0, Math.cos(ph + grpA)) * 0.35 * mv * L.userData.s; }
      B.body.position.y = Math.abs(Math.sin(ph * 2)) * 0.03 * mv;
      const bite = a.act === 'bite' ? 1 : 0; for (let k = 0; k < 2; k++) B.mand[k].rotation.y = (k ? 1 : -1) * (0.3 + bite * 0.5 + Math.sin(a.t * 12) * 0.05);
      B.body.rotation.x = a.leap ? -0.4 : 0;
    } else if (a.kind === 'sentinela') {
      B.hips.position.y = (B.hipY || 1.15) - Math.abs(Math.cos(ph)) * 0.05 * mv;
      for (const L of B.legs) { const s = L.s; L.th.rotation.x = Math.sin(ph) * 0.55 * mv * s; L.kn.rotation.x = Math.max(0, Math.cos(ph) * s) * 0.8 * mv; }
      const aiming = a.state === 'alert';
      for (const A of B.arms) { if (A.s < 0 && aiming) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.5, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 10, dt); } else { A.sh.rotation.x = Math.sin(ph) * 0.4 * mv * A.s; A.el.rotation.x = -0.3; } }
      B.torso.rotation.y = Math.sin(ph) * 0.06 * mv; B.head.rotation.y = a.state === 'suspicious' ? Math.sin(a.t * 1.5) * 0.6 : 0;
    } else if (a.kind === 'colosso') {
      B.body.position.y = -Math.abs(Math.cos(ph)) * 0.12 * mv;
      for (const L of B.legs) { L.th.rotation.x = Math.sin(ph) * 0.4 * mv * L.s; L.kn.rotation.x = Math.max(0, Math.cos(ph) * L.s) * 0.5 * mv; }
      const slam = a.act === 'slam' ? 1 - a.actT / 0.9 : 0;
      for (const A of B.arms) {
        if (slam > 0) { A.sh.rotation.x = slam < 0.75 ? -2.8 * (slam / 0.75) : -2.8 + (slam - 0.75) * 12; A.el.rotation.x = -0.4; }
        else { A.sh.rotation.x = -Math.sin(ph) * 0.5 * mv * A.s - 0.2; A.el.rotation.x = -0.3 - Math.max(0, Math.sin(ph * A.s)) * 0.3; }
      }
      B.torso.rotation.x = 0.35 + (a.act === 'charge' ? 0.3 : 0); B.weak.scale.setScalar(1 + Math.sin(a.t * 4) * 0.08);
    } else if (a.kind === 'espectro') {
      B.body.position.y = 0.3 + Math.sin(a.t * 2) * 0.12;
      const slash = a.act === 'slash'; for (const A of B.arms) { A.sh.rotation.x = slash ? -1.8 + Math.sin(a.t * 18 + A.s) * 0.8 : -0.2 + Math.sin(a.t * 1.6 + A.s) * 0.15; A.sh.rotation.z = A.s * 0.25; A.el.rotation.x = slash ? -0.6 : -0.4; }
      const reveal = a.reveal > 0 || a.act === 'slash' || a.stun > 0 || a.p.distanceTo(this.player.p) < 3.5;
      a.cloak = damp(a.cloak, reveal ? 0 : 1, 4, dt); B.mat.opacity = lerp(0.92, 0.07, a.cloak); B.glowMat.opacity = lerp(1, 0.35, a.cloak);
      B.mat.depthWrite = a.cloak < 0.3;
    } else if (a.kind === 'vigia') {
      for (let i = 0; i < 3; i++) { B.tent[i].rotation.x = Math.sin(a.t * 2 + i * 2) * 0.3 - mv * 0.4; B.tent[i].rotation.z = Math.cos(a.t * 1.6 + i) * 0.25; }
      const c = a.state === 'alert' ? [3, 0.3, 0.2] : a.state === 'suspicious' || a.state === 'search' ? [3, 2.4, 0.3] : [0.4, 3, 2.6];
      B.eye.material.color.setRGB(c[0], c[1], c[2]); B.coneMat.color.setRGB(c[0] * 0.3, c[1] * 0.3, c[2] * 0.3); B.coneMat.opacity = a.stun > 0 ? 0 : 0.08;
      B.torso.rotation.x = 0.35; // olha para baixo
    } else if (a.kind === 'ceifador') {
      const air = !!a.leap; const stab = a.act === 'stab' ? 1 - a.actT / 0.7 : -1;
      // pés plantados no chão (IK de 2 ossos) com passada em pares diagonais
      const ry = a.yaw + Math.PI, cr = Math.cos(ry), sr = Math.sin(ry);
      const toW = (lx, lz) => [a.p.x + lx * cr + lz * sr, a.p.z - lx * sr + lz * cr];
      const spd = a.speedNow || 0;
      const stepping = (pair) => B.legs.some((L) => L.step && ((L.i === 0 || L.i === 3) ? 0 : 1) === pair);
      const L1 = 3.2, L2 = 5.6;
      B.body.position.y = Math.sin(ph * 2) * 0.06 * mv - (stab > 0 && stab < 0.75 ? stab * 0.5 : 0) + (air ? 0 : 0);
      for (const L of B.legs) {
        if (air || a.stun > 0.6) { L.foot = null; L.step = null; L.th.rotation.z = damp(L.th.rotation.z, -1.3, 12, dt); L.kn.rotation.z = damp(L.kn.rotation.z, -1.6, 12, dt); L.hip.rotation.y = L.hip.userData.y0; continue; }
        const R = 3.7; const [rx, rz] = toW(L.hx + L.ox * R, L.hz + L.oz * R);
        const lk = spd > 0.01 ? Math.min(1.6, spd * 0.3) / spd : 0; const lvx = a.vel.x * lk, lvz = a.vel.z * lk; const tx = rx + lvx, tz = rz + lvz;
        if (!L.foot) L.foot = new THREE.Vector3(tx, this.world.groundBase(tx, tz), tz);
        const pair = (L.i === 0 || L.i === 3) ? 0 : 1;
        if (!L.step && Math.hypot(L.foot.x - tx, L.foot.z - tz) > 1.3 + (spd < 0.3 ? -0.6 : 0) && !stepping(1 - pair)) {
          L.step = { fx: L.foot.x, fz: L.foot.z, fy: L.foot.y, tx: tx + lvx * 0.5, tz: tz + lvz * 0.5, t: 0, dur: clamp(0.5 - spd * 0.04, 0.24, 0.5) };
          L.step.ty = this.world.groundBase(L.step.tx, L.step.tz);
        }
        if (L.step) {
          const S = L.step; S.t += dt / S.dur; const k = Math.min(1, S.t); const e = k * k * (3 - 2 * k);
          L.foot.set(lerp(S.fx, S.tx, e), lerp(S.fy, S.ty, e) + Math.sin(k * Math.PI) * 0.9, lerp(S.fz, S.tz, e));
          if (k >= 1) { L.step = null; if (spd > 2.5 && a.p.distanceTo(this.player.p) < 40) this.fx.dustBurst(L.foot, 0.5); }
        }
        // alvo do pé no espaço local da raiz
        const wx = L.foot.x - a.p.x, wz = L.foot.z - a.p.z; const lx = wx * cr - wz * sr, lz = wx * sr + wz * cr;
        const vxl = lx - L.hx, vzl = lz - L.hz; const vy = (L.foot.y - a.p.y) - (B.body.position.y + 3.4);
        const h = Math.hypot(vxl, vzl); L.hip.rotation.y = Math.atan2(-vzl, vxl);
        const D = clamp(Math.hypot(h, vy), Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.05);
        const phi = Math.atan2(vy, h); const al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
        const t1 = phi + al; const kx = L1 * Math.cos(t1), ky = L1 * Math.sin(t1);
        const t2 = Math.atan2(vy - ky, h - kx);
        L.th.rotation.z = t1 - Math.PI / 2; L.kn.rotation.z = t2 - t1;
      }
      B.torso.rotation.z = Math.sin(ph) * 0.05 * mv;
      B.torso.rotation.x = stab > 0 ? (stab < 0.75 ? -0.15 * stab : 0.25) : air ? -0.25 : Math.sin(a.t * 0.9) * 0.03;
      for (const A of B.arms) {
        let sx = 0.6 + Math.sin(a.t * 1.3 + A.s) * 0.08 + Math.sin(ph) * 0.12 * mv * A.s, ex = 2.2;
        if (stab >= 0) { if (stab < 0.7) { const k = stab / 0.7; sx = 0.6 - k * 0.5; ex = 2.2 + k * 0.6; } else { const k = Math.min(1, (stab - 0.7) / 0.15); sx = 0.1 + k * 1.5; ex = 2.8 - k * 2.3; } }
        if (air) { sx = -0.2; ex = 2.6; }
        A.sh.rotation.x = damp(A.sh.rotation.x, sx, stab >= 0.7 ? 30 : 10, dt); A.el.rotation.x = damp(A.el.rotation.x, ex, stab >= 0.7 ? 30 : 10, dt); A.sh.rotation.z = -A.s * 0.2;
      }
      for (let k = 0; k < 2; k++) B.mand[k].rotation.z = (k ? 1 : -1) * (0.15 + Math.max(0, Math.sin(a.t * 9)) * (a.state === 'alert' ? 0.35 : 0.08));
      B.weak.scale.setScalar(1 + Math.sin(a.t * 2.5) * 0.06); B.sacMat.emissiveIntensity = a.hitT > 0 ? 2.2 : 0.42 + Math.sin(a.t * 2.5) * 0.15;
      B.head.rotation.y = a.state === 'suspicious' ? Math.sin(a.t * 1.2) * 0.5 : 0;
    } else if (a.kind === 'peconhento') {
      for (const L of B.legs) { const off = (L.userData.i === 0 || L.userData.i === 3) ? 0 : Math.PI; const s = Math.sin(ph + off); L.rotation.y = s * 0.5 * mv * L.userData.s; L.rotation.z = Math.max(0, Math.cos(ph + off)) * 0.35 * mv * L.userData.s; }
      B.body.rotation.y = Math.sin(ph) * 0.12 * mv; B.body.position.y = Math.abs(Math.sin(ph)) * 0.03 * mv;
      B.tail.forEach((t, i) => { t.rotation.y = Math.sin(ph - i * 0.7 + a.t * (mv < 0.1 ? 1.5 : 0)) * (0.25 + 0.1 * i) * Math.max(0.3, mv); t.rotation.x = i === 0 ? 0.1 : -0.05; });
      const open = a.act === 'gas' ? 1 : a.state === 'alert' ? 0.55 : 0.1; B.frillOpen = damp(B.frillOpen || 0, open, 8, dt); for (const f of B.frill) f.scale.set(1, 0.3 + B.frillOpen * 0.9, 1);
      B.head.rotation.x = a.act === 'bite' ? -0.4 : a.act === 'gas' ? -0.25 : 0; B.sac.scale.setScalar(1 + Math.sin(a.t * 3) * 0.06 + (a.act === 'gas' ? 0.35 : 0));
    } else if (a.kind === 'retalhador') {
      const air = !!a.leap; B.hips.position.y = 1.05 - Math.abs(Math.cos(ph)) * 0.06 * mv - (a.act === 'claws' ? 0.12 : 0);
      for (const L of B.legs) { const s = L.s; const k = air ? 1 : 0; L.th.rotation.x = air ? -0.9 : Math.sin(ph) * 0.7 * mv * s - 0.35; L.kn.rotation.x = air ? 1.6 : 0.9 + Math.max(0, Math.cos(ph) * s) * 0.6 * mv; L.an.rotation.x = -0.6 - k * 0.3; }
      for (const A of B.arms) {
        let sx = -0.3 + Math.sin(ph) * 0.4 * mv * A.s, ex = -0.6, sz = A.s * 0.25;
        if (a.act === 'claws') { const mine = (a.swipe ?? 0) % 2 === (A.s > 0 ? 0 : 1); const t = a.actT; sx = mine ? -2.4 + Math.min(1, (t % 0.3) / 0.15) * 2.6 : -0.8; ex = mine ? -0.2 : -1.0; sz = A.s * (mine ? 0.7 : 0.3); }
        if (air) { sx = -2.2; ex = -0.3; sz = A.s * 0.6; }
        A.sh.rotation.x = damp(A.sh.rotation.x, sx, 22, dt); A.el.rotation.x = damp(A.el.rotation.x, ex, 22, dt); A.sh.rotation.z = sz;
      }
      B.torso.rotation.x = 0.55 + (a.act === 'claws' ? 0.25 : 0) + (air ? 0.3 : 0); B.head.rotation.x = -0.5;
    } else if (a.kind === 'ferrao') {
      for (const W of B.wings) { const f = Math.sin(a.t * 60 + W.k * 1.2) * 0.6; W.w.rotation.z = W.s * f; W.w.rotation.y = -W.s * 0.3; }
      B.torso.rotation.x = a.act === 'dive' ? 0.5 : 0.15 + Math.sin(a.t * 2) * 0.05; B.abd.rotation.x = a.act === 'dive' ? -0.9 : -0.2 + Math.sin(a.t * 3) * 0.1;
      B.body.position.y = Math.sin(a.t * 9) * 0.04;
    } else if (a.kind === 'incendiario') {
      B.hips.position.y = 1.0 - Math.abs(Math.cos(ph)) * 0.08 * mv;
      for (const L of B.legs) { L.th.rotation.x = Math.sin(ph) * 0.5 * mv * L.s; L.kn.rotation.x = Math.max(0, Math.cos(ph) * L.s) * 0.7 * mv; }
      const fl = a.act === 'flame';
      for (const A of B.arms) { if (A.s > 0) { A.sh.rotation.x = damp(A.sh.rotation.x, fl || a.state === 'alert' ? -1.35 : -0.2 + Math.sin(ph) * 0.3 * mv, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, fl ? -0.25 : -0.4, 8, dt); } else { A.sh.rotation.x = -Math.sin(ph) * 0.4 * mv - 0.2; A.el.rotation.x = -0.5; } }
      B.tankMat.emissiveIntensity = (fl ? 2.2 : 0.5) + Math.sin(a.t * 6) * 0.2 + (a.hitT > 0 ? 2 : 0);
    } else if (a.kind === 'criogenico') {
      B.hips.position.y = (B.hipY || 1.15) - Math.abs(Math.cos(ph)) * 0.05 * mv;
      for (const L of B.legs) { L.th.rotation.x = Math.sin(ph) * 0.55 * mv * L.s; L.kn.rotation.x = Math.max(0, Math.cos(ph) * L.s) * 0.8 * mv; }
      const throwing = a.burst > 0; const nova = a.act === 'nova';
      for (const A of B.arms) { if (nova) { A.sh.rotation.x = damp(A.sh.rotation.x, -2.6, 12, dt); A.sh.rotation.z = A.s * 0.6; } else if (A.s > 0 && throwing) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.6 + Math.sin(a.t * 14) * 0.5, 14, dt); A.sh.rotation.z = 0.1; } else { A.sh.rotation.x = damp(A.sh.rotation.x, Math.sin(ph) * 0.4 * mv * A.s - 0.1, 8, dt); A.sh.rotation.z = A.s * 0.15; } A.el.rotation.x = -0.4; }
      B.iceMat.emissiveIntensity = 0.5 + Math.sin(a.t * 2.4) * 0.15 + (nova ? 1.5 : 0);
    } else if (a.kind === 'estrangulador') {
      B.body.position.y = Math.sin(a.t * 1.6) * 0.06; B.torso.scale.set(1 + Math.sin(a.t * 1.6) * 0.03, 1 - Math.sin(a.t * 1.6) * 0.03, 1);
      for (const L of B.legs) { const i = L.userData.i; L.rotation.z = Math.sin(ph + i * 0.8) * 0.25 * Math.max(0.2, mv); }
      const P = this.player; const grabbing = a.act === 'squeeze' || a.act === 'whip';
      for (const T of B.tent) {
        if (grabbing && P) { const tgt = this.tmpV.set(P.p.x + T.userData.s * 0.15, P.p.y + 1.0, P.p.z); const wp = T.getWorldPosition(new THREE.Vector3()); const dd = wp.distanceTo(tgt); T.lookAt(tgt); T.scale.set(1, 1, damp(T.scale.z, (a.act === 'whip' ? dd * (1 - a.actT / 0.6) : dd) / (a.def.scale || 1), 18, dt)); }
        else { T.rotation.set(0.6 + Math.sin(a.t * 2 + T.userData.s) * 0.4, T.userData.s * 0.5 + Math.sin(a.t * 1.3) * 0.3, 0); T.scale.set(1, 1, damp(T.scale.z, 1.4, 6, dt)); }
      }
      B.maw.scale.setScalar(1 + (a.act === 'squeeze' ? 0.25 + Math.sin(a.t * 10) * 0.08 : 0));
    } else if (a.kind === 'bombardeiro') {
      for (const L of B.legs) { const off = (L.userData.i === 0 || L.userData.i === 3) ? 0 : Math.PI; const s = Math.sin(ph + off); L.rotation.y = s * 0.5 * mv * L.userData.s; L.rotation.z = Math.max(0, Math.cos(ph + off)) * 0.4 * mv * L.userData.s; }
      const fuse = a.act === 'fuse'; const k = 1 + Math.sin(a.t * (fuse ? 30 : 4)) * (fuse ? 0.12 : 0.05) + (fuse ? 0.25 * (1 - a.actT / 0.65) : 0);
      B.weak.scale.set(k, k, k); B.sacMat.emissiveIntensity = fuse ? (Math.sin(a.t * 30) > 0 ? 3 : 0.8) : 0.7 + (a.hitT > 0 ? 2 : 0);
      B.body.position.y = Math.abs(Math.sin(ph * 2)) * 0.05 * mv;
    } else if (a.kind === 'cuspidor') {
      for (const L of B.legs) { const off = (L.userData.i === 0 || L.userData.i === 3) ? 0 : Math.PI; const s = Math.sin(ph + off); L.rotation.y = s * 0.4 * mv * L.userData.s; L.rotation.z = Math.max(0, Math.cos(ph + off)) * 0.3 * mv * L.userData.s; }
      const k = 1 + Math.sin(a.t * 3) * 0.06 + (a.spitT > 0 ? 0.25 : 0); B.sac.scale.setScalar(k);
      B.head.rotation.x = a.spitT > 0 ? -0.5 : 0;
    }
    if (B.xtail) B.xtail.forEach((t, i) => { if (i === 0) return; t.rotation.y = Math.sin(a.t * (2 + mv * 3) - i * 0.6) * (0.12 + mv * 0.1); t.rotation.x = -0.12 + Math.sin(a.t * 1.3 - i * 0.5) * 0.04; });
    if (B.antenna) B.antenna.rotation.z = Math.sin(a.t * 2.2 + a.idx) * 0.05;
    const x = a.x;
    if (x && a.alive) {
      const k = clamp(x.t / x.dur, 0, 1);
      if (x.k === 'tail') B.root.rotation.y += k < 0.35 ? -k / 0.35 * 0.5 : -0.5 + (k - 0.35) / 0.65 * (Math.PI * 2 + 0.5); // gira o corpo e varre com a cauda
      if (x.k === 'roar') { if (B.head) B.head.rotation.x = -0.6 * Math.sin(k * Math.PI); B.body.position.y += Math.sin(k * Math.PI * 8) * 0.02; }
      if (x.k === 'acid' || x.k === 'spines') { if (B.head) B.head.rotation.x = k < 0.6 ? -0.35 * k / 0.6 : -0.35 + (k - 0.6) / 0.4 * 0.6; }
      if (x.k === 'pounce' && x.air) B.body.rotation.x = -0.35 * Math.sin(k * Math.PI);
    }
    if (B.shield) B.shield.visible = B.shieldMat.opacity > 0.01;
  }
  // ---------- ataques extras: bote, golpe de cauda, cuspe de ácido, rugido e chuva de espinhos ----------
  extra(a, dt, tgt, tp, d, dx, dz, face, sees, hurt, inCampT, isP) {
    const X = EXTRA[a.species]; if (!X) return false;
    if (a.rage > 0) a.rage -= dt;
    const def = a.def, x = a.x;
    if (x) {
      x.t += dt; const k = x.t / x.dur;
      if (x.k === 'pounce') {
        if (!x.air) { this.move(a, 0, 0, dt); a.yaw = dampAngle(a.yaw, face, 12, dt); if (x.t > 0.35) { x.air = true; x.t0 = x.t; const L = Math.max(1, d); const sp = Math.min(14, L / 0.55); a.vel.x = dx / L * sp; a.vel.z = dz / L * sp; a.leap = { t: 0, dur: 0.6, y0: a.p.y, h: 1.6 + def.height * 0.15 }; Audio.play('alienVoice', { kind: a.species, pos: a.p }); } }
        else { this.move(a, a.vel.x, a.vel.z, dt); if (!a.leap || x.t - x.t0 > 0.62) { a.leap = null; if (!x.hit && tgt.p.distanceTo(a.p) < def.radius + 1.6) { x.hit = true; hurt(def.dmg * 1.2 + 8, def.who, { melee: true }); Audio.play('hitFlesh', { pos: tp }); if (isP) { this.player.vel.x += dx / (d || 1) * 6; this.player.vel.z += dz / (d || 1) * 6; this.player.vel.y = 3.5; this.player.onGround = false; } } this.fx.dustBurst(a.p, 1.2); a.x = null; } }
        return true;
      }
      this.move(a, 0, 0, dt);
      if (x.k !== 'tail') a.yaw = dampAngle(a.yaw, face, 8, dt);
      if (x.k === 'tail' && k > 0.45 && !x.hit) { x.hit = true; Audio.play('whoosh', { pos: a.p }); if (d < def.radius + def.height * 0.6 + 1.8) { hurt(def.dmg * 0.9 + 6, def.who, { melee: true }); if (isP) { const L = d || 1; this.player.vel.x += dx / L * 9; this.player.vel.z += dz / L * 9; this.player.vel.y = 3; this.player.onGround = false; } } }
      if (x.k === 'acid' && k > 0.6 && !x.hit) { x.hit = true; this.shoot(a, tgt, 'acid'); }
      if (x.k === 'spines' && k > 0.55 && !x.hit) {
        x.hit = true; if (this.combat) {
          const from = a.p.clone().setY(a.p.y + def.height * 0.8); const to = new THREE.Vector3(tp.x, (tp.y || 0) + 1.1, tp.z); const base = to.sub(from).normalize();
          for (let i = -2; i <= 2; i++) { const v = base.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), i * 0.09 + this.rng.range(-0.03, 0.03)); v.y += this.rng.range(-0.04, 0.06); this.combat.spawnProjectile({ owner: 'alien', pos: from.clone(), vel: v.multiplyScalar(30), grav: 3, dmg: (def.dmg * 0.35 + 4) * DIFF[G.diff].alienDmg, color: 0xc8ffee, size: 0.09, life: 2.2, who: def.who, effect: { kind: 'bleed', amt: 0.4 } }); }
          Audio.play('spit', { pos: from });
        }
      }
      if (x.k === 'roar' && k > 0.3 && !x.hit) {
        x.hit = true; Audio.play('roar', { pos: a.p }); a.rage = 6;
        for (const o of this.list) if (o !== a && o.alive && o.p.distanceTo(a.p) < 35) this.setAlert(o, tp, true);
        if (isP && d < 12) { this.player.shake = Math.min(1, (this.player.shake || 0) + 0.4); }
        if (!this.roarTold) { this.roarTold = true; Bus.notify(def.name + ' rugiu e chamou outros aliens!', 'warn'); }
      }
      if (k >= 1) a.x = null;
      return true;
    }
    a.xcd = (a.xcd ?? this.rng.range(2, 5)) - dt;
    if (a.act || a.leap || a.xcd > 0 || !sees || inCampT || a.stun > 0 || a.def.fly && !X.includes('pounce') && !X.includes('spines')) return false;
    const ok = [];
    for (const m of X) {
      if (m === 'pounce' && d > 4 && d < 13) ok.push(m);
      if (m === 'tail' && d < def.radius + def.height * 0.6 + 1.6) ok.push(m);
      if (m === 'acid' && d > 6 && d < 24) ok.push(m);
      if (m === 'spines' && d > 7 && d < 26) ok.push(m);
      if (m === 'roar' && !a.roared && d < 40) ok.push(m);
    }
    if (!ok.length || !this.rng.chance(0.035)) return false;
    const m = this.rng.pick(ok); if (m === 'roar') a.roared = true;
    a.x = { k: m, t: 0, dur: { pounce: 1.2, tail: 0.75, acid: 0.55, roar: 1.1, spines: 0.7 }[m] };
    a.xcd = this.rng.range(3.5, 7);
    if (m === 'tail' || m === 'acid' || m === 'spines') Audio.play('alienVoice', { kind: a.species, pos: a.p });
    return true;
  }
  animDeath(a, dt) {
    const B = a.B; const t = Math.min(1, a.deadT * 2.2);
    if (a.def.fly) { a.p.y = Math.max(this.groundY(a) + 0.4, a.p.y - dt * 9); B.root.position.copy(a.p); B.root.rotation.z = t * 1.2; }
    else if (a.kind === 'ceifador') { B.body.position.y = -t * 2.6; for (const L of B.legs) { L.th.rotation.z = lerp(-0.8, -1.45, t); L.kn.rotation.z = lerp(-2.13, -1.3, t); } B.torso.rotation.z = t * 0.25; for (const A of B.arms) A.sh.rotation.x = lerp(0.6, 1.4, t); }
    else { B.body.rotation.z = t * (a.idx % 2 ? 1.4 : -1.4) * (a.kind === 'colosso' ? 0.8 : 1); B.body.position.y = -t * (a.kind === 'rastejador' ? 0.2 : 0.4); }
    B.mat.emissiveIntensity = Math.max(0, 0.8 - a.deadT * 0.3);
    if (a.deadT > 9) B.root.position.y = a.p.y - (a.deadT - 9) * 0.6;
  }
  save() { return [...this.dead]; }
  load(ids) { this.dead = new Set(ids || []); this.markDead(this.dead); }
}
