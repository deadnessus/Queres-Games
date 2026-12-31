// A Terra de verdade: a sede da Corporação Vértice. Praça limpa com céu azul, o saguão e, lá em cima, o andar secreto
// com as pessoas dormindo em cápsulas, os servidores e a sala do diretor. Só é construída quando você chega lá.
import * as THREE from 'three';
import { box, cyl, sphere, merge } from './geom.js';
import { buildProp } from './props.js';
import { label } from './navio.js';
import { RNG } from '../core/utils.js';
import { Cidade } from './cidade.js';

export const TERRA = { x: 0, y: 3400, z: 0, top: 70 };
const W = [0.88, 0.89, 0.9], G1 = [0.42, 0.45, 0.48], DK = [0.13, 0.14, 0.16], OR = [0.95, 0.42, 0.08], WOOD = [0.46, 0.33, 0.22];

// vidraça de prédio: placas de vidro com frestas, algumas acesas
function glassTex(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const r = new RNG(seed);
  x.fillStyle = '#5d6b78'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = r.range(0.75, 1.1), lit = r.chance(0.04); x.fillStyle = lit ? `rgb(${235 * v | 0},${222 * v | 0},${190 * v | 0})` : `rgb(${88 * v | 0},${122 * v | 0},${150 * v | 0})`; x.fillRect(i * 32 + 1.5, j * 32 + 3, 29, 25); x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.moveTo(i * 32 + 4, j * 32 + 3); x.lineTo(i * 32 + 16, j * 32 + 3); x.lineTo(i * 32 + 4, j * 32 + 22); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// piso de mármore em placas grandes, polido
function marbleTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = new RNG(31);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = r.int(222, 238); x.fillStyle = `rgb(${v},${v},${v - 3})`; x.fillRect(i * 256, j * 256, 256, 256); x.save(); x.beginPath(); x.rect(i * 256, j * 256, 256, 256); x.clip(); for (let k = 0; k < 9; k++) { let a = i * 256 + r.range(-20, 270), b = j * 256 + r.range(-20, 270); x.strokeStyle = `rgba(120,122,128,${r.range(0.08, 0.3)})`; x.lineWidth = r.range(0.6, 2.4); x.beginPath(); x.moveTo(a, b); for (let q = 0; q < 7; q++) { a += r.range(-10, 48); b += r.range(-26, 40); x.lineTo(a, b); } x.stroke(); } x.restore(); }
  x.fillStyle = 'rgba(90,92,98,.55)'; x.fillRect(0, 0, 512, 2); x.fillRect(0, 256, 512, 2); x.fillRect(0, 0, 2, 512); x.fillRect(256, 0, 2, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// telão com os planetas para onde a empresa mandou gente
export function planetMap() {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 640; const x = c.getContext('2d'); const r = new RNG(12);
  const g = x.createRadialGradient(768, 320, 60, 768, 320, 900); g.addColorStop(0, '#0d2233'); g.addColorStop(1, '#040a12'); x.fillStyle = g; x.fillRect(0, 0, 1536, 640);
  for (let k = 0; k < 420; k++) { x.fillStyle = `rgba(200,225,255,${r.range(0.1, 0.8)})`; const s = r.range(0.6, 2.2); x.fillRect(r.range(0, 1536), r.range(0, 640), s, s); }
  x.font = '800 40px "Chakra Petch", Arial'; x.fillStyle = '#ff9a3d'; x.textAlign = 'left'; x.fillText('CORPORAÇÃO VÉRTICE — PROTOCOLO ÔMEGA', 40, 60); x.font = '600 24px "Chakra Petch", Arial'; x.fillStyle = '#9fd0ee'; x.fillText('COLÔNIAS ATIVAS: 12', 40, 96);
  const E = [150, 380]; x.beginPath(); x.arc(E[0], E[1], 46, 0, 7); x.fillStyle = '#2a7fc0'; x.fill(); x.fillStyle = '#4aa05a'; x.beginPath(); x.ellipse(138, 368, 20, 13, 0.4, 0, 7); x.ellipse(168, 396, 13, 9, -0.4, 0, 7); x.fill(); x.fillStyle = '#e8f3fa'; x.textAlign = 'center'; x.fillText('TERRA', 150, 458);
  for (let i = 0; i < 12; i++) { const px = 380 + (i % 6) * 200 + r.range(-26, 26), py = 210 + Math.floor(i / 6) * 230 + r.range(-34, 34), R = r.range(20, 34); const done = i === 6; const col = done ? '#7a8288' : `hsl(${r.int(0, 360)},52%,56%)`;
    x.strokeStyle = done ? 'rgba(150,160,170,.35)' : 'rgba(255,120,50,.55)'; x.lineWidth = 2; x.setLineDash([9, 7]); x.beginPath(); x.moveTo(E[0] + 48, E[1]); x.quadraticCurveTo((E[0] + px) / 2, py - 70, px, py); x.stroke(); x.setLineDash([]);
    const q = x.createRadialGradient(px - R * 0.35, py - R * 0.4, R * 0.1, px, py, R); q.addColorStop(0, '#fff'); q.addColorStop(0.25, col); q.addColorStop(1, '#0a0f16'); x.fillStyle = q; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill(); if (i % 4 === 1) { x.strokeStyle = 'rgba(230,220,190,.7)'; x.lineWidth = 4; x.beginPath(); x.ellipse(px, py, R * 1.75, R * 0.42, -0.3, 0, 7); x.stroke(); }
    x.fillStyle = '#e8f3fa'; x.font = '700 25px "Chakra Petch", Arial'; x.fillText('ÔMEGA-' + (i + 1), px, py + R + 30); x.font = '600 18px "Chakra Petch", Arial'; x.fillStyle = done ? '#8fe0a0' : '#ff8a5a'; x.fillText(done ? 'SEM SINAL' : 'ATIVO', px, py + R + 53); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Terra {
  constructor(o) { this.c = o; this.scene = o.scene; this.world = o.world; this.levels = o.levels; this.col = o.world.col; this.M = { ...o.world.M }; this.built = false; this.C = TERRA; this.lift = false; this.officeOpen = 0; }
  X(x) { return this.C.x + x; } Z(z) { return this.C.z + z; } Y(y = 0) { return this.C.y + y; }
  box(x, z, hx, hz, y0, y1, kind = 'wall', o = {}) { return this.col.add({ x: this.X(x), z: this.Z(z), hx, hz, y0: this.Y(y0), y1: this.Y(y1), kind, ...o }); }
  build() {
    if (this.built) return; this.built = true;
    const g = this.group = new THREE.Group(); g.visible = false; this.scene.add(g); this.levels.groups.terra = g; this.parts = { a: new THREE.Group(), b: new THREE.Group() }; g.add(this.parts.a, this.parts.b);
    this.glass = new THREE.MeshStandardMaterial({ map: glassTex(5), roughness: 0.12, metalness: 0.55, envMapIntensity: 1.5 });
    this.clear = new THREE.MeshPhysicalMaterial({ color: 0xcfe6f2, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
    this.M.tile = new THREE.MeshStandardMaterial({ map: marbleTex(), color: 0xc4c4c6, roughness: 0.16, metalness: 0.05, vertexColors: true, envMapIntensity: 1.2 });
    this.M.paint = new THREE.MeshStandardMaterial({ color: 0xbfc0c4, roughness: 0.55, vertexColors: true }); this.M.metal = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35, vertexColors: true });
    this.L = { a: {}, b: {} }; this.buildPlaza(); this.buildLobby(); this.buildTop(); this.flush(); this.buildPeople(); this.links(); this.city = new Cidade(this); this.buildField();
  }
  add(p, m, ...q) { (this.L[p][m] ||= []).push(...q); }
  flush() { for (const p of ['a', 'b']) for (const [k0, l] of Object.entries(this.L[p])) { const k = k0.replace('_T', ''); const mat = k === 'glassb' ? this.glass : k === 'clear' ? this.clear : this.M[k] || this.M.plain; const m = new THREE.Mesh(merge(l), mat); m.castShadow = k !== 'glow' && k !== 'clear' && k !== 'far'; m.receiveShadow = k !== 'glow'; m.position.set(this.C.x, this.C.y, this.C.z); if (k === 'clear') m.renderOrder = 3; this.parts[p].add(m); if (k0 !== k) (this.tower ||= []).push(m); } }
  sign(p, text, w, h, bg, fg, x, y, z, ry = 0, o = {}) { const m = label(text, w, h, bg, fg, o); m.position.set(this.X(x), this.Y(y), this.Z(z)); m.rotation.y = ry; this.parts[p].add(m); return m; }
  // ---------- praça ----------
  buildPlaza() {
    const A = (m, ...q) => this.add('a', m, ...q), r = new RNG(99);
    A('grass', box(820, 0.3, 820, 0, -0.42, 0, 0, [0.5, 0.72, 0.42], 0.25)); A('plaza', box(30, 0.3, 66, 0, -0.3, 40, 0, [0.95, 0.95, 0.95], 0.4), box(100, 0.3, 10, 0, -0.29, 14, 0, [0.95, 0.95, 0.95], 0.4), box(14, 0.3, 14, 15, -0.285, 58, 0, [0.7, 0.72, 0.74], 0.4));
    A('plaza', box(14, 0.3, 7, 0, -0.29, 75, 0, [0.95, 0.95, 0.95], 0.4));
    this.box(0, 40, 60, 60, -3, 0, 'ground');
    // fonte com água
    A('concrete', cyl(6, 6.3, 0.7, 40, 0, 0, 36, [0.85, 0.85, 0.83], 0.4), cyl(1.1, 1.5, 1.8, 24, 0, 0, 36, [0.9, 0.9, 0.88], 0.4), cyl(2.3, 1.2, 0.35, 28, 0, 1.8, 36, [0.9, 0.9, 0.88], 0.4)); A('chrome', cyl(5.6, 5.6, 0.03, 40, 0, 0.62, 36, [0.25, 0.5, 0.6], 1)); this.box(0, 36, 5.2, 5.2, 0, 0.75, 'furn'); this.box(0, 36, 1.2, 1.2, 0, 3, 'wall');
    // logotipo em pé na fonte: um triângulo laranja
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + Math.PI / 2; A('chrome', box(3.2, 0.36, 0.36, Math.cos(a + Math.PI / 3) * 0.92, 3.7 + Math.sin(a + Math.PI / 3) * 0.92, 36, 0, OR, 1, { rz: a + Math.PI / 3 + Math.PI / 2 })); }
    // canteiros, árvores, bancos, postes e bandeiras
    const B = {}, X = { rng: r, add: (m, q) => (B[m] ||= []).push(q), col: (b) => this.col.add({ ...b, x: b.x + this.C.x, z: b.z + this.C.z, y0: (b.y0 || 0) + this.C.y, y1: (b.y1 || 3) + this.C.y }), decal: () => {}, sign: () => {}, tier: 0 };
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const z = 24 + k * 9.5; if (s > 0 && k > 2) continue; buildProp({ type: 'tree', x: s * 20, z, rot: k, scale: 0.9, dead: false }, X); A('concrete', box(3, 0.4, 3, s * 20, 0, z, 0, [0.85, 0.85, 0.83], 0.5)); A('grass', box(2.7, 0.06, 2.7, s * 20, 0.38, z, 0, [0.55, 0.8, 0.45], 0.5)); }
    for (let k = 0; k < 16; k++) { const x = r.range(28, 48) * (k % 2 ? 1 : -1), z = r.range(20, 68); buildProp({ type: k % 5 ? 'tree' : 'bush', x, z, rot: r.range(0, 6), scale: r.range(0.8, 1.1), dead: false }, X); }
    for (const [m, l] of Object.entries(B)) (this.L.a[m] ||= []).push(...l);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = 26 + k * 10; A('wood', box(0.5, 0.08, 2.2, s * 12.6, 0.42, z, 0, WOOD, 0.6), box(0.07, 0.45, 2.2, s * 12.9, 0.5, z, 0, WOOD, 0.6)); A('metal', box(0.4, 0.42, 0.1, s * 12.6, 0, z - 0.8, 0, DK, 1), box(0.4, 0.42, 0.1, s * 12.6, 0, z + 0.8, 0, DK, 1)); this.box(s * 12.65, z, 0.3, 1.1, 0, 0.5, 'furn'); A('metal', cyl(0.06, 0.1, 5, 10, s * 14.3, 0, z + 4, G1, 1)); A('glow', sphere(0.28, s * 14.3, 5.1, z + 4, [1.7, 1.6, 1.4], { ws: 14, hs: 10 })); }
    for (const x of [-9, -6, 6, 9]) { A('chrome', cyl(0.05, 0.07, 8, 10, x, 0, 17, W, 1)); A('fabric', box(1.4, 3.4, 0.03, x + 0.75, 4.3, 17, 0, OR, 1)); this.sign('a', 'VÉRTICE', 1.3, 0.3, null, '#ffffff', x + 0.76, 6.6, 17.04); }
    // cerca viva em volta (limite do lugar)
    for (const [x, z, w, d] of [[-51, 40, 2, 64], [51, 40, 2, 64], [-29.5, 72, 45, 2], [29.5, 72, 45, 2], [-37, 8.6, 28, 2], [37, 8.6, 28, 2]]) { A('leaf', box(w, 1.7, d, x, 0, z, 0, [0.4, 0.62, 0.34], 0.6)); this.box(x, z, w / 2, d / 2, -1, 40, 'wall', { noRay: true, walk: false }); }
    // cidade moderna no horizonte
    const sk = new RNG(4242); const ring = (n, r0, r1, h0, h1) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + sk.range(-0.05, 0.05), R = sk.range(r0, r1), w = sk.range(16, 30), d = sk.range(16, 30), h = sk.range(h0, h1), x = Math.cos(a) * R, z = Math.sin(a) * R; if (Math.abs(x) < 60 && z > -40 && z < 100) continue; if (Math.abs(x) < 158 && z > 40 && z < 292) continue; const c = sk.range(0.75, 1.1), t = [c * sk.range(0.85, 1), c, c * sk.range(1, 1.12)];
      if (sk.chance(0.3)) A('glassb', cyl(w * 0.5, w * 0.55, h, 24, x, 0, z, t, 0.12)); else A('glassb', box(w, h, d, x, 0, z, sk.range(0, 1.5), t, 0.05)); A('concrete', box(w * 0.6, sk.range(3, 9), d * 0.6, x, h, z, 0, [0.8, 0.8, 0.8], 0.2)); if (sk.chance(0.4)) A('metal', cyl(0.2, 0.5, sk.range(10, 22), 8, x, h, z, G1, 1)); } };
    ring(26, 125, 170, 34, 88); ring(30, 185, 240, 60, 150); ring(40, 320, 390, 50, 150);
    // foguete da empresa ao longe, na plataforma
    { const x = -96, z = -70; A('paint', cyl(5, 5, 60, 28, x, 6, z, W, 0.3), cyl(0.4, 5, 15, 28, x, 66, z, OR, 0.3)); for (let k = 0; k < 4; k++) A('paint', box(0.6, 12, 7, x + Math.cos(k * 1.571) * 6.5, 2, z + Math.sin(k * 1.571) * 6.5, -k * 1.571 + 1.571, OR, 0.3)); A('metal', box(4, 74, 4, x + 13, 0, z, 0, [0.7, 0.3, 0.2], 0.2)); for (let k = 0; k < 5; k++) A('metal', box(9, 1, 1.6, x + 8, 14 + k * 12, z, 0, G1, 1)); }
    this.pad = { x: this.X(15), y: this.Y(), z: this.Z(58) };
    { const F = {}; const xx = { rng: new RNG(5), add: (m, q) => (F[m] ||= []).push(q), col: () => {}, decal: () => {}, sign: () => {}, tier: 0 }; buildProp({ type: 'fenix', x: 0, z: 0, rot: 0.5, broken: false }, xx); const s = 0.62; const fg = new THREE.Group(); for (const [m, l] of Object.entries(F)) { const me = new THREE.Mesh(merge(l), this.M[m] || this.M.plain); me.castShadow = me.receiveShadow = true; fg.add(me); } fg.scale.setScalar(s); fg.position.set(this.X(17), this.Y(), this.Z(60)); this.parts.a.add(fg); this.box(17, 60, 3.5, 5, 0, 4, 'wall'); }
  }
  // ---------- prédio e saguão ----------
  buildLobby() {
    const A = (m, ...q) => this.add('a', m, ...q), H = 8;
    A('tile', box(44, 0.06, 30, 0, -0.02, -5, 0, [0.93, 0.94, 0.95], 0.35)); A('paint', box(46, 0.5, 32, 0, H, -5, 0, W, 0.2)); this.box(0, -5, 22, 15, H, H + 1, 'ceil', { walk: false });
    A('paint', box(44, H, 0.4, 0, 0, -20, 0, W, 0.2), box(0.4, H, 30, -22, 0, -5, 0, W, 0.2), box(0.4, H, 30, 22, 0, -5, 0, W, 0.2)); this.box(0, -20, 22, 0.3, -1, H + 60); this.box(-22, -5, 0.3, 15, -1, H + 60); this.box(22, -5, 0.3, 15, -1, H + 60);
    // frente de vidro com porta aberta no meio
    for (const s of [-1, 1]) { A('clear', box(18.8, H, 0.1, s * 12.6, 0, 10, 0, [1, 1, 1], 1)); for (let k = 0; k <= 6; k++) A('chrome', box(0.14, H, 0.24, s * (3.2 + k * 3.1), 0, 10, 0, G1, 1)); A('chrome', box(18.8, 0.14, 0.24, s * 12.6, 3.4, 10, 0, G1, 1)); this.box(s * 12.6, 10, 9.4, 0.15, -1, H, 'wall'); }
    A('paint', box(8, 0.35, 5, 0, 3.6, 12, 0, W, 0.4)); A('chrome', cyl(0.12, 0.12, 3.6, 14, -3.6, 0, 14, G1, 1), cyl(0.12, 0.12, 3.6, 14, 3.6, 0, 14, G1, 1)); this.sign('a', 'CORPORAÇÃO VÉRTICE', 7.4, 0.7, null, '#ff8a2a', 0, 4.4, 10.25, 0, { glow: true });
    this.box(0, 10, 3.2, 0.2, 3.5, H, 'wall');
    // torre torcida de vidro em cima
    for (let k = 0; k < 22; k++) { const t = k * 0.035, s = 1 - k * 0.012; A('glassb_T', box(40 * s, 3.5, 26 * s, 0, H + 0.5 + k * 4, -5, t, [0.95, 1, 1.05], 0.06)); A('paint_T', box(42 * s, 0.5, 28 * s, 0, H + 4 + k * 4, -5, t, W, 0.2)); }
    this.bigSign = this.sign('a', 'VÉRTICE', 20, 5, null, '#ff9a3d', 0, H + 26, 9.3, 0, { glow: true });
    // recepção, colunas, sofás, plantas e maquete do planeta
    A('wood', box(9, 1.1, 1.3, 0, 0, -8, 0, WOOD, 0.4)); A('paint', box(9.4, 0.1, 1.6, 0, 1.1, -8, 0, W, 0.4)); A('glow', box(8.8, 0.05, 0.02, 0, 0.15, -7.33, 0, [2.2, 0.9, 0.2], 1)); this.box(0, -8, 4.6, 0.75, 0, 1.2, 'furn'); A('metal', box(0.9, 0.6, 0.05, 1.6, 1.3, -8.1, 0.2, DK, 1)); A('glow', box(0.82, 0.5, 0.01, 1.606, 1.35, -8.07, 0.2, [0.2, 0.5, 0.8], 1));
    this.pc = { x: this.X(1.6), y: this.Y(), z: this.Z(-9.8) };
    for (const x of [-14, 14]) for (const z of [-13, -1]) { A('concrete', cyl(0.7, 0.7, H, 28, x, 0, z, [0.93, 0.93, 0.92], 0.3)); this.box(x, z, 0.6, 0.6, 0, H); }
    for (const [x, z, a] of [[-17, 4, 0], [-11, 4, 0], [17, 4, 0], [11, 4, 0]]) { A('fabric', box(2.6, 0.42, 1.0, x, 0.1, z, a, [0.3, 0.33, 0.38], 0.8), box(2.6, 0.5, 0.25, x, 0.5, z + 0.45, a, [0.3, 0.33, 0.38], 0.8)); this.box(x, z, 1.3, 0.5, 0, 0.8, 'furn'); }
    A('concrete', cyl(1.6, 1.8, 0.9, 32, -14, 0, -7, W, 0.4)); this.box(-14, -7, 1.5, 1.5, 0, 1, 'furn'); this.holo = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff8a3a, wireframe: true, transparent: true, opacity: 0.55 })); this.holo.position.set(this.X(-14), this.Y(2.7), this.Z(-7)); this.parts.a.add(this.holo); this.sign('a', 'ÔMEGA-7', 1.6, 0.36, null, '#ffb070', -14, 4.2, -7, 0, { glow: true });
    this.sign('a', 'Novos mundos.\nNovas chances.', 11, 2.6, null, '#33414c', 0, 5.0, -19.75); this.sign('a', 'ANDAR 40', 1.5, 0.3, '#22303a', '#ffb070', 9, 2.95, -19.72);
    A('chrome', box(2.2, 2.6, 0.1, 9, 0, -19.75, 0, [0.7, 0.72, 0.74], 1), box(0.05, 2.5, 0.12, 9, 0, -19.74, 0, DK, 1)); this.elev = { x: this.X(9), y: this.Y(), z: this.Z(-18.6) };
    for (const [x, z] of [[-10, -2], [10, -2], [0, -14]]) A('glow', box(5, 0.05, 0.4, x, H - 0.03, z, 0, [2, 2, 1.95], 1)); this.lobbyLight = this.light('a', 0xfff2e0, 26, 34, 0, 6.6, -5);
  }
  light(p, c, i, d, x, y, z) { const l = new THREE.PointLight(c, i, d, 1.4); l.position.set(this.X(x), this.Y(y), this.Z(z)); this.parts[p].add(l); return l; }
  // ---------- andar secreto ----------
  buildTop() {
    const T = this.C.top, A = (m, ...q) => this.add('b', m, ...q.map((g) => g.translate(0, T, 0))), H = 8, hz = 13;
    const wall = (x, z, hx, hz2, y0 = 0, y1 = H, m = 'paint', c = W) => { A(m, box(hx * 2, y1 - y0, hz2 * 2, x, y0, z, 0, c, 0.2)); this.box(x, z, hx, hz2, T + y0 - (y0 ? 0 : 1), T + y1 + (y1 >= H ? 2 : 0)); };
    A('tile', box(112, 0.4, 28, 0, -0.4, 0, 0, [0.8, 0.82, 0.84], 0.35)); this.box(0, 0, 56, 14, T - 2, T, 'ground'); A('paint', box(112, 0.4, 28, 0, H, 0, 0, [0.7, 0.72, 0.74], 0.2)); this.box(0, 0, 56, 14, T + H, T + H + 1, 'ceil', { walk: false });
    // paredes de fora: vidro com vista para a cidade
    for (const s of [-1, 1]) { A('paint', box(112, 1.0, 0.3, 0, 0, s * hz, 0, W, 0.3), box(112, 1.0, 0.3, 0, H - 1, s * hz, 0, W, 0.3)); A('clear', box(112, H - 2, 0.06, 0, 1, s * hz, 0, [1, 1, 1], 1)); for (let x = -55; x <= 55; x += 5) A('chrome', box(0.2, H, 0.35, x, 0, s * hz, 0, G1, 1)); this.box(0, s * hz, 56, 0.2, T - 1, T + H + 2); }
    for (const x of [-55, 55]) wall(x, 0, 0.2, hz);
    wall(-19, -8, 0.2, 5); wall(-19, 8, 0.2, 5); A('paint', box(0.4, H - 4, 6, -19, 4, 0, 0, W, 0.2)); this.box(-19, 0, 0.2, 3, T + 4, T + H + 2);
    wall(29, -7.4, 0.2, 5.6); wall(29, 7.4, 0.2, 5.6); A('paint', box(0.4, H - 3, 3.6, 29, 3, 0, 0, W, 0.2)); this.box(29, 0, 0.2, 1.8, T + 3, T + H + 2);
    this.sign('b', 'PROJETO SONO', 4.6, 0.7, null, '#2d3b46', -18.78, T + 4.8, 0, Math.PI / 2); this.sign('b', 'SALA DO DIRETOR', 3.4, 0.5, '#2a1d14', '#ffb070', 28.77, T + 3.5, 0, -Math.PI / 2);
    // porta do diretor (abre depois do Titã)
    this.doorBox = this.box(29, 0, 0.2, 1.8, T - 1, T + 3); this.door = new THREE.Mesh(merge([box(0.24, 3, 3.5, 0, 0, 0, 0, WOOD, 0.4), box(0.3, 0.12, 0.7, 0, 1.3, 0.9, 0, [0.8, 0.7, 0.4], 1)]), this.M.wood); this.door.position.set(this.X(29), this.Y(T), this.Z(0)); this.door.castShadow = true; this.parts.b.add(this.door);
    // elevador na ponta
    A('chrome', box(0.1, 2.6, 2.2, -54.7, 0, 0, 0, [0.7, 0.72, 0.74], 1)); this.elev2 = { x: this.X(-53.6), y: this.Y(T), z: this.Z(0) };
    // cápsulas com pessoas dormindo
    this.caps = []; for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const x = -50 + k * 4.2, z = s * 9.4, empty = s < 0 && k === 5; this.caps.push([x, z, empty]);
      A('paint', cyl(1.0, 1.15, 0.5, 28, x, 0, z, W, 0.5), cyl(1.0, 1.0, 0.4, 28, x, 2.7, z, W, 0.5)); A('glow', cyl(1.02, 1.02, 0.05, 28, x, 0.5, z, empty ? [2.4, 0.5, 0.2] : [0.3, 1.5, 1.9], 1), cyl(1.02, 1.02, 0.05, 28, x, 2.68, z, empty ? [2.4, 0.5, 0.2] : [0.3, 1.5, 1.9], 1)); A('clear', cyl(0.92, 0.92, 2.2, 28, x, 0.5, z, [1, 1, 1], 1, { open: true })); A('metal', cyl(0.14, 0.14, H - 3, 12, x, 3.1, z + s * 0.5, G1, 1), box(0.5, 0.6, 0.12, x, 0.9, z - s * 1.12, 0, DK, 1)); A('glow', box(0.42, 0.3, 0.02, x, 1.12, z - s * 1.19, 0, empty ? [1.4, 0.4, 0.15] : [0.15, 0.6, 0.5], 1)); this.box(x, z, 0.95, 0.95, T, T + 3.1); }
    this.capsule = { x: this.X(-50 + 5 * 4.2), y: this.Y(T), z: this.Z(-7.6) }; this.capsuleB = { x: this.X(-50 + 2 * 4.2), y: this.Y(T), z: this.Z(7.6) };
    // três servidores grandes
    this.servers = []; for (const [k, x, z] of [[0, -10, -9.6], [1, 5, 9.6], [2, 20, -9.6]]) { const s = Math.sign(z); A('metal', box(6, 3.4, 2, x, 0, z, 0, DK, 0.4), box(6.2, 0.2, 2.2, x, 3.4, z, 0, G1, 1)); for (let i = 0; i < 5; i++) A('metal', box(1.1, 3, 0.06, x - 2.36 + i * 1.18, 0.2, z - s * 1.02, 0, [0.2, 0.22, 0.25], 1)); this.box(x, z, 3, 1, T, T + 3.5);
      const led = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.9, 0.2) }); const q = []; const rr = new RNG(k + 3); for (let i = 0; i < 70; i++) q.push(box(0.07, 0.035, 0.02, x - 2.7 + rr.int(0, 22) * 0.245, T + 0.4 + rr.int(0, 17) * 0.155, z - s * 1.06, 0, [1, 1, 1], 1)); const lm = new THREE.Mesh(merge(q), led); lm.position.set(this.C.x, this.C.y, this.C.z); this.parts.b.add(lm); this.sign('b', 'SERVIDOR ' + (k + 1), 1.8, 0.34, '#22303a', '#e8f0f4', x, T + 3.75, z - s * 1.12, s > 0 ? Math.PI : 0);
      this.servers.push({ k, x: this.X(x), y: this.Y(T), z: this.Z(z - s * 2.3), led, off: false }); }
    A('metal', box(8, 0.05, 8, 21, 0.01, 2, 0, [0.9, 0.7, 0.1], 0.5), box(7.4, 0.06, 7.4, 21, 0.012, 2, 0, [0.35, 0.37, 0.4], 0.5)); this.titan = { x: this.X(21), y: this.Y(T), z: this.Z(2) };
    for (const [x, z] of [[-14, 3], [-3, -3], [8, -2], [12, 5]]) { A('paint', box(2.4, 1.1, 0.9, x, 0, z, 0, W, 0.5)); A('glow', box(1.6, 0.03, 0.5, x, 1.1, z, 0, [0.15, 0.4, 0.6], 1)); this.box(x, z, 1.2, 0.45, T, T + 1.15, 'furn'); }
    // sala do diretor: mesa, telão com o mapa, estante e tapete
    A('fabric', box(12, 0.03, 9, 42, 0, 0, 0, [0.36, 0.12, 0.1], 0.5)); A('wood', box(1.6, 0.12, 4.4, 45, 0.86, 0, 0, WOOD, 0.4), box(1.2, 0.86, 0.5, 45, 0, 1.8, 0, WOOD, 0.4), box(1.2, 0.86, 0.5, 45, 0, -1.8, 0, WOOD, 0.4)); this.box(45, 0, 0.8, 2.2, T, T + 1, 'furn'); A('metal', box(0.05, 0.45, 0.8, 44.7, 1.05, 0.9, 0.2, DK, 1));
    A('wood', box(0.6, 3.2, 6, 30, 0, 8.6, 0, WOOD, 0.4)); for (let k = 0; k < 40; k++) { const c = [[0.5, 0.15, 0.12], [0.15, 0.25, 0.4], [0.6, 0.5, 0.25], [0.2, 0.35, 0.25]][k % 4]; A('plain', box(0.24, 0.42, 0.11, 30.35, 0.3 + (k % 5) * 0.58, 5.9 + Math.floor(k / 5) * 0.72 + (k % 3) * 0.12, 0, c, 1)); } this.box(30, 8.6, 0.4, 3, T, T + 3.3);
    A('metal', box(0.2, 4.6, 10.4, 54.6, 1.6, 0, 0, DK, 0.6)); this.screen = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.17), new THREE.MeshBasicMaterial({ map: planetMap(), color: 0x101418 })); this.screen.position.set(this.X(54.46), this.Y(T + 3.9), this.Z(0)); this.screen.rotation.y = -Math.PI / 2; this.parts.b.add(this.screen); this.mapAt = { x: this.X(52.2), y: this.Y(T), z: this.Z(0) };
    A('metal', box(0.9, 1.05, 1.6, 50, 0, -8, 0, G1, 0.6)); A('glow', box(0.6, 0.03, 1.2, 50, 1.06, -8, 0, [0.9, 0.35, 0.1], 1)); this.box(50, -8, 0.5, 0.8, T, T + 1.1, 'furn'); this.sign('b', 'TRANSMISSÃO MUNDIAL', 1.5, 0.24, '#22303a', '#ffb070', 49.5, T + 0.75, -8, -Math.PI / 2); this.tx = { x: this.X(48.6), y: this.Y(T), z: this.Z(-8) };
    for (const x of [-46, -34, -24, -10, 4, 18, 36, 48]) A('glow', box(4.4, 0.05, 0.5, x, H - 0.03, 0, 0, x < -20 ? [1.2, 1.8, 2] : [2, 1.95, 1.8], 1)); this.lab = this.light('b', 0xbfe8ff, 22, 36, -36, 6.4, 0); this.light('b', 0xfff0dd, 24, 38, 6, 6.6, 0); this.light('b', 0xffd2a0, 16, 26, 43, 6, 0);
  }
  // pessoas dormindo nas cápsulas: figuras simples de pijama branco (uma malha só)
  buildPeople() {
    const q = [], T = this.C.top, r = new RNG(61); const SK = [[0.78, 0.58, 0.46], [0.5, 0.34, 0.25], [0.36, 0.24, 0.18], [0.86, 0.68, 0.56]], HR = [[0.08, 0.06, 0.05], [0.3, 0.18, 0.1], [0.55, 0.5, 0.45], [0.12, 0.09, 0.08]];
    for (const [x, z, empty] of this.caps) { if (empty) continue; const s = r.pick(SK), h = r.pick(HR), y = T + 0.62, k = r.range(0.94, 1.03), c = [0.86, 0.9, 0.93], ry = z > 0 ? Math.PI : 0, f = z > 0 ? -1 : 1; const P = (g) => q.push(g);
      for (const d of [-0.1, 0.1]) { P(cyl(0.085, 0.06, 0.82 * k, 12, x + d, y, z, c, 1)); P(sphere(0.07, x + d, y + 0.02, z + f * 0.05, s, { sz: 1.7, sy: 0.7, ws: 10, hs: 8 })); P(cyl(0.05, 0.038, 0.62 * k, 10, x + d * 2.5, y + 0.76 * k, z, c, 1, { rz: d * 0.7 })); P(sphere(0.05, x + d * 2.85, y + 0.72 * k, z, s, { sy: 1.5, ws: 10, hs: 8 })); }
      P(cyl(0.19, 0.155, 0.6 * k, 18, x, y + 0.8 * k, z, c, 1)); P(sphere(0.2, x, y + 1.38 * k, z, c, { sy: 0.5, sz: 0.7, sx: 1.1, ws: 16, hs: 10 })); P(cyl(0.05, 0.06, 0.12, 12, x, y + 1.42 * k, z, s, 1)); P(sphere(0.115, x, y + 1.64 * k, z, s, { sy: 1.22, ws: 18, hs: 14 })); P(sphere(0.122, x, y + 1.68 * k, z - f * 0.02, h, { sy: 1.12, ws: 18, hs: 12 })); P(sphere(0.02, x, y + 1.62 * k, z + f * 0.115, s, { sy: 1.4, ws: 8, hs: 6 })); void ry; }
    const m = new THREE.Mesh(merge(q), this.M.plain); m.position.set(this.C.x, this.C.y, this.C.z); this.parts.b.add(m);
  }
  // barreira de energia na porta da sede: some quando os três prédios da empresa caem
  buildField() {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.55, 0.12), transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }); this.field = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.5), m); p.position.y = 1.75; this.field.add(p); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, 0.25) })); b.position.y = 0.3 + k * 0.58; this.field.add(b); }
    this.field.position.set(this.X(0), this.Y(), this.Z(10)); this.parts.a.add(this.field); this.fieldBox = this.box(0, 10, 3.2, 0.25, -1, 3.6);
  }
  openField() { if (!this.fieldBox) return; this.col.remove(this.fieldBox); this.fieldBox = null; this.field.visible = false; }
  links() {
    const P = (id, p, r, lb, to, locked) => this.levels.portals.push({ id, level: 'terra', x: p.x, y: p.y, z: p.z, r, label: lb, to, locked }); const T = this.C.top;
    P('terra_subir', this.elev, 1.9, 'Subir para o andar 40', { level: 'terra', x: this.elev2.x + 1.4, y: this.Y(T), z: this.elev2.z, yaw: -Math.PI / 2 }, () => !this.lift);
    P('terra_descer', this.elev2, 1.7, 'Descer para o saguão', { level: 'terra', x: this.elev.x, y: this.Y(), z: this.elev.z + 1.6, yaw: Math.PI });
    this.spawn = { x: this.X(-107), y: this.Y(0.14), z: this.Z(125.6), yaw: -Math.PI / 2 }; this.director = { x: this.X(47.6), y: this.Y(T), z: this.Z(0), rot: Math.PI / 2 };
  }
  openOffice(now = false) { if (this.officeOpen) return; this.officeOpen = now ? 1 : 0.001; this.col.remove(this.doorBox); }
  serverOff(k) { const s = this.servers[k]; if (!s || s.off) return; s.off = true; s.led.color.setRGB(0.12, 0.12, 0.13); }
  showMap() { this.screen.material.color.setRGB(1.35, 1.35, 1.35); }
  update(dt, P, fx, on) {
    if (P.p.y < this.C.y + 40) this.city.update(dt, P, fx, on); if (this.fieldBox) this.field.children[0].material.opacity = 0.3 + Math.sin((this.ft = (this.ft || 0) + dt) * 5) * 0.08;
    const up = P.p.y > this.C.y + 40; this.parts.a.visible = true; this.parts.b.visible = up;
    // lá em cima, a torre e o saguão somem para não tampar a vista
    if (this.up !== up) { this.up = up; for (const m of this.tower) m.visible = !up; this.bigSign.visible = !up; for (const o of this.parts.a.children) if (o.isPointLight) o.visible = !up; for (const o of this.parts.b.children) if (o.isPointLight) o.visible = up; }
    if (this.officeOpen && this.officeOpen < 1.01) { this.officeOpen = Math.min(1.02, this.officeOpen + dt * 0.7); } if (this.officeOpen) this.door.position.z = this.Z(3.55 * Math.min(1, this.officeOpen));
    this.holo.rotation.y += dt * 0.4;
  }
}
