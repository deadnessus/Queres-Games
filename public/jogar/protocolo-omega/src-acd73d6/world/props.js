// Objetos do cenário: veículos destruídos, barricadas, postes, árvores, estruturas alienígenas e recipientes de saque.
import * as THREE from 'three';
import { box, cyl, sphere, cone, plane, mesh, xform, prep, merge } from './geom.js';
import { RNG } from '../core/utils.js';
import { seabedY } from './layout.js';

const PAINT = [[0.55, 0.08, 0.06], [0.12, 0.22, 0.45], [0.82, 0.82, 0.8], [0.08, 0.08, 0.09], [0.6, 0.62, 0.64], [0.8, 0.6, 0.1], [0.15, 0.35, 0.2], [0.7, 0.62, 0.48]];
const BURN = [0.17, 0.14, 0.12], TIRE = [0.05, 0.05, 0.05], GLASS = [0.04, 0.05, 0.06], OLIVE = [0.3, 0.34, 0.22];
const CONT = [[0.6, 0.15, 0.1], [0.12, 0.25, 0.5], [0.15, 0.4, 0.2], [0.75, 0.4, 0.1], [0.5, 0.5, 0.5], [0.8, 0.8, 0.78]];
const sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// Junta partes locais e aplica a pose de mundo.
function put(X, mat, parts, x, y, z, ry = 0, rx = 0, rz = 0) {
  const g = merge(parts.filter(Boolean)); if (!g) return;
  xform(g, x, y, z, rx, ry, rz);
  X.add(mat, g, x, z);
}
function col(X, x, z, hx, hz, rot, y1, y0 = 0, extra = {}) { X.col({ x, z, hx, hz, rot, y0, y1, kind: 'prop', ...extra }); }

function wheels(parts, w, zs, r = 0.34, y = 0.34) {
  for (const z of zs) for (const sx of [-1, 1]) parts.push(cyl(r, r, 0.26, 10, sx * (w / 2 - 0.1), y - r, z, TIRE, 0.5, { rz: Math.PI / 2 }));
}
// ---- carro (sedã) com lataria curva: perfil lateral extrudado com bordas arredondadas ----
const CARG = {};
function extr(shape, depth, bevel) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -depth / 2); g.rotateY(Math.PI / 2); return prep(g.toNonIndexed ? g : g); }
function carGeo(name) {
  if (CARG[name]) return CARG[name];
  const S = new THREE.Shape(); // u = -z do carro (frente em +z), v = altura
  if (name === 'body') {
    S.moveTo(-2.2, 0.3); S.lineTo(-1.79, 0.3); S.absarc(-1.35, 0.34, 0.44, Math.PI, 0, true); S.lineTo(-0.91, 0.27); S.lineTo(0.91, 0.27); S.absarc(1.35, 0.34, 0.44, Math.PI, 0, true);
    S.lineTo(2.14, 0.3); S.quadraticCurveTo(2.24, 0.32, 2.23, 0.55); S.quadraticCurveTo(2.22, 0.86, 2.12, 0.92); S.lineTo(1.6, 0.97); S.lineTo(1.48, 0.96); S.lineTo(-0.95, 0.92);
    S.quadraticCurveTo(-1.6, 0.86, -2.08, 0.79); S.quadraticCurveTo(-2.24, 0.74, -2.25, 0.6); S.quadraticCurveTo(-2.26, 0.34, -2.2, 0.3);
    CARG[name] = extr(S, 1.64, 0.07);
  } else if (name === 'cabin') {
    S.moveTo(-0.97, 0.88); S.quadraticCurveTo(-0.55, 1.18, -0.22, 1.38); S.quadraticCurveTo(0.35, 1.45, 0.92, 1.41); S.quadraticCurveTo(1.25, 1.2, 1.52, 0.94); S.lineTo(-0.97, 0.88);
    CARG[name] = extr(S, 1.4, 0.07);
  } else if (name === 'roof') {
    S.moveTo(-0.2, 1.37); S.quadraticCurveTo(0.35, 1.44, 0.9, 1.4); S.lineTo(0.93, 1.455); S.quadraticCurveTo(0.35, 1.5, -0.22, 1.43); S.lineTo(-0.2, 1.37);
    CARG[name] = extr(S, 1.42, 0.075);
  }
  return CARG[name];
}
const recolor = (g, c) => { const a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, c[0], c[1], c[2]); return g; };
const bar = (a, b, w, h, col) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); const g = new THREE.BoxGeometry(w, L, h); g.translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return prep(g, col); };
function car(p, X, kind = 'car') {
  const rng = X.rng; const burned = p.burned; const police = kind === 'police';
  const paint0 = police ? [0.86, 0.86, 0.86] : PAINT[p.color ?? rng.int(0, 7)];
  const dust = p.drive ? 1 : rng.range(0.72, 0.95); // carros largados na cidade estão empoeirados
  const paint = burned ? sc(BURN, rng.range(0.8, 1.3)) : sc(paint0, dust);
  const P = [], Gs = [], T = [], Lt = []; // pintura, vidro, plástico/borracha, lanternas
  const TRIM = burned ? [0.06, 0.05, 0.05] : [0.07, 0.07, 0.075], CHROME = burned ? [0.15, 0.13, 0.12] : [0.7, 0.72, 0.75];
  P.push(recolor(carGeo('body').clone(), paint));
  const brokenGlass = burned || (!p.drive && rng.chance(0.45));
  Gs.push(recolor(carGeo('cabin').clone(), burned ? [0.03, 0.03, 0.03] : brokenGlass && rng.chance(0.5) ? [0.2, 0.22, 0.23] : GLASS));
  P.push(recolor(carGeo('roof').clone(), police && !burned ? [0.08, 0.08, 0.08] : paint));
  // colunas (A, B, C) pintadas dos dois lados
  for (const sd of [-1, 1]) { const x = sd * 0.76;
    P.push(bar([x, 0.9, 0.95], [x, 1.4, 0.2], 0.07, 0.1, paint)); P.push(bar([x, 0.93, -0.33], [x, 1.43, -0.33], 0.07, 0.12, paint)); P.push(bar([x, 0.95, -1.5], [x, 1.4, -0.9], 0.07, 0.16, paint));
    // linhas das portas, maçanetas, retrovisor, soleira
    for (const z of [0.88, -0.33, -1.42]) T.push(box(0.012, 0.56, 0.018, x * 1.165, 0.36, z, 0, TRIM, 1));
    for (const z of [0.25, -0.95]) T.push(box(0.03, 0.035, 0.16, x * 1.17, 0.8, z, 0, CHROME, 1));
    T.push(box(0.16, 0.1, 0.12, sd * 0.98, 0.93, 0.78, 0, paint, 1)); Gs.push(box(0.02, 0.08, 0.1, sd * 1.05, 0.94, 0.77, 0, [0.4, 0.45, 0.5], 1));
    T.push(box(0.04, 0.1, 2.4, x * 1.17, 0.27, -0.0, 0, TRIM, 1)); }
  // frente: para-choque, grade, faróis, placa; trás: para-choque, lanternas, placa
  T.push(box(1.82, 0.2, 0.18, 0, 0.3, 2.2, 0, TRIM, 1)); T.push(box(0.82, 0.14, 0.04, 0, 0.5, 2.27, 0, [0.03, 0.03, 0.03], 1));
  for (let k = 0; k < 4; k++) T.push(box(0.8, 0.012, 0.045, 0, 0.52 + k * 0.03, 2.28, 0, CHROME, 1));
  T.push(box(1.82, 0.2, 0.18, 0, 0.32, -2.2, 0, TRIM, 1)); T.push(box(0.42, 0.12, 0.02, 0, 0.55, -2.27, 0, [0.9, 0.9, 0.88], 1)); T.push(box(0.42, 0.12, 0.02, 0, 0.32, 2.3, 0, [0.9, 0.9, 0.88], 1));
  for (const sd of [-1, 1]) {
    const brokenL = burned || (!p.drive && rng.chance(0.25));
    Lt.push(box(0.36, 0.13, 0.06, sd * 0.6, 0.62, 2.22, sd * -0.08, brokenL ? [0.1, 0.1, 0.1] : [0.92, 0.92, 0.88], 1));
    Lt.push(box(0.36, 0.12, 0.06, sd * 0.6, 0.78, -2.17, sd * 0.06, burned ? [0.1, 0.05, 0.05] : [0.6, 0.04, 0.03], 1)); Lt.push(box(0.12, 0.12, 0.062, sd * 0.38, 0.78, -2.18, 0, [0.85, 0.5, 0.1], 1)); }
  // caixas de roda escuras e rodas com pneu, aro e cubo (às vezes um pneu murcho)
  const flat = !p.drive && !burned && rng.chance(0.25) ? rng.int(0, 3) : -1; let wi = 0;
  for (const z of [1.35, -1.35]) { T.push(box(1.5, 0.45, 0.95, 0, 0.32, z, 0, [0.02, 0.02, 0.02], 1));
    for (const sd of [-1, 1]) { const f = wi++ === flat; const r = f ? 0.3 : 0.35, y = f ? 0.3 : 0.35, x = sd * 0.76;
      if (burned && rng.chance(0.5)) { T.push(cyl(0.22, 0.22, 0.04, 12, x + sd * 0.04, 0.22 - 0.22, z, CHROME, 0.5, { rz: Math.PI / 2 })); continue; }
      T.push(cyl(r, r, 0.25, 20, x - sd * 0.125, y, z, TIRE, 0.5, { rz: sd * Math.PI / 2 })); T.push(cyl(r * 0.92, r * 0.92, 0.012, 20, x + sd * 0.122, y, z, [0.025, 0.025, 0.025], 0.5, { rz: sd * Math.PI / 2 })); // pneu + lateral do pneu
      T.push(cyl(0.215, 0.215, 0.02, 16, x + sd * 0.128, y, z, burned ? [0.12, 0.1, 0.09] : [0.42, 0.43, 0.45], 0.5, { rz: sd * Math.PI / 2 }));
      T.push(cyl(0.06, 0.06, 0.03, 8, x + sd * 0.14, y, z, CHROME, 0.5, { rz: sd * Math.PI / 2 }));
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; T.push(box(0.012, 0.15, 0.04, x + sd * 0.143, y + Math.cos(a) * 0.08 - 0.075, z + Math.sin(a) * 0.08, 0, [0.35, 0.36, 0.38], 1, { rx: a })); } } }
  if (police && !burned) { X.add('glow', xform(merge([box(0.5, 0.12, 0.22, -0.28, 1.5, -0.3, 0, [4, 0.2, 0.15], 1), box(0.5, 0.12, 0.22, 0.28, 1.5, -0.3, 0, [0.2, 0.5, 5], 1)]), p.x, p.flipped ? 1.62 : 0, p.z, 0, p.rot, p.flipped ? Math.PI : 0), p.x, p.z);
    for (const sd of [-1, 1]) T.push(box(0.012, 0.4, 1.9, sd * 0.89, 0.42, -0.25, 0, [0.06, 0.06, 0.06], 1)); }
  if (!burned && !p.drive) for (let k = 0; k < 3; k++) T.push(box(rng.range(0.3, 0.9), 0.008, rng.range(0.3, 0.9), rng.range(-0.5, 0.5), 1.47, rng.range(-0.8, 0.4), rng.range(0, 3), [0.55, 0.5, 0.42], 1)); // poeira/folhas no teto
  const y = p.flipped ? 1.62 : 0, rz = p.flipped ? Math.PI : 0;
  put(X, burned ? 'metal' : 'carpaint', P, p.x, y, p.z, p.rot, 0, rz); put(X, 'carglass', Gs, p.x, y, p.z, p.rot, 0, rz); put(X, 'plain', T, p.x, y, p.z, p.rot, 0, rz); put(X, 'plain', Lt, p.x, y, p.z, p.rot, 0, rz);
  col(X, p.x, p.z, 0.95, 2.2, p.rot, 1.55);
  if (p.trunk) { const c = p.trunk; c.x = p.x - Math.sin(p.rot) * 2.5; c.z = p.z - Math.cos(p.rot) * 2.5; c.rot = p.rot + Math.PI; c.y = 0; c.carTrunk = true; }
}
// ---- veículos realistas: perfil lateral extrudado (frente em +z), rodas com pneu, aro e cubo ----
function ext(shape, depth, bevel = 0.05) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); return prep(g); }
function prof(pts) { const S = new THREE.Shape(); S.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q[0] === 'arc') S.absarc(q[1], q[2], q[3], Math.PI, 0, true); else if (q.length === 4) S.quadraticCurveTo(q[0], q[1], q[2], q[3]); else S.lineTo(q[0], q[1]); } return S; }
const VG = {};
function vgeo(key, fn) { if (!VG[key]) VG[key] = fn(); return VG[key].clone(); }
function rwheel(T, x, y, z, r, w, sd, burned, o = {}) {
  const RIM = burned ? [0.12, 0.1, 0.09] : (o.rim || [0.42, 0.43, 0.45]), CH = burned ? [0.15, 0.13, 0.12] : [0.62, 0.63, 0.66];
  if (burned && o.rng && o.rng.chance(0.4)) { T.push(cyl(r * 0.62, r * 0.62, 0.05, 14, x, r * 0.62, z, RIM, 0.5, { rz: Math.PI / 2 })); return; }
  T.push(cyl(r, r, w, 22, x, y, z, TIRE, 0.5, { rz: Math.PI / 2 }));
  T.push(cyl(r * 0.9, r * 0.9, 0.014, 22, x + sd * w / 2, y, z, [0.03, 0.03, 0.03], 0.5, { rz: Math.PI / 2 }));       // lateral do pneu
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; T.push(box(w * 0.98, 0.03, 0.05, x, y + Math.cos(a) * r - 0.015, z + Math.sin(a) * r, 0, [0.035, 0.035, 0.035], 1, { rx: a })); } // cravos
  T.push(cyl(r * 0.6, r * 0.6, 0.03, 18, x + sd * (w / 2 + 0.005), y, z, RIM, 0.5, { rz: Math.PI / 2 }));
  T.push(cyl(r * 0.18, r * 0.2, 0.06, 10, x + sd * (w / 2 + 0.02), y, z, CH, 0.5, { rz: Math.PI / 2 }));
  const n = o.lugs || 6; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; T.push(cyl(0.018, 0.018, 0.04, 6, x + sd * (w / 2 + 0.03), y + Math.cos(a) * r * 0.27, z + Math.sin(a) * r * 0.27, CH, 0.5, { rz: Math.PI / 2 })); }
}
const plate = (a, b, w, c) => bar(a, b, w, 0.03, c);
function lights(L, z, y, xs, front, broken, w = 0.3, h = 0.16) { for (const x of xs) { L.push(box(w, h, 0.06, x, y, z, 0, broken ? [0.08, 0.08, 0.08] : front ? [0.95, 0.95, 0.9] : [0.65, 0.04, 0.03], 1)); L.push(box(w * 0.35, h * 0.7, 0.064, x + (x > 0 ? -1 : 1) * w * 0.7, y, z, 0, [0.9, 0.5, 0.08], 1)); } }
function finish(X, p, P, G, T, L, paintMat, y = 0, rx = 0, rz = 0) { put(X, paintMat, P, p.x, y, p.z, p.rot, rx, rz); put(X, 'carglass', G, p.x, y, p.z, p.rot, rx, rz); put(X, 'plain', T, p.x, y, p.z, p.rot, rx, rz); put(X, 'plain', L, p.x, y, p.z, p.rot, rx, rz); }
function dirt(T, rng, n, w, y, z0, z1) { for (let k = 0; k < n; k++) T.push(box(rng.range(0.3, 0.9), 0.008, rng.range(0.3, 1.0), rng.range(-w, w), y, rng.range(z0, z1), rng.range(0, 3), [0.55, 0.5, 0.42], 1)); }

function van(p, X, amb = false) {
  const rng = X.rng; const burned = p.burned; const dust = p.drive ? 1 : rng.range(0.75, 0.95);
  const paint = burned ? sc(BURN, rng.range(0.8, 1.2)) : sc(amb ? [0.92, 0.92, 0.9] : PAINT[p.color ?? rng.int(0, 7)], dust);
  const P = [], G = [], T = [], L = []; const TRIM = burned ? [0.06, 0.05, 0.05] : [0.07, 0.07, 0.075], CH = burned ? BURN : [0.66, 0.68, 0.7];
  P.push(recolor(vgeo('van', () => ext(prof([[-2.45, 0.34], ['arc', -1.6, 0.4, 0.47], [1.15, 0.34], ['arc', 1.62, 0.4, 0.47], [2.4, 0.34], [2.5, 0.36, 2.52, 0.6], [2.5, 0.95], [2.42, 1.08, 2.1, 1.22],
    [1.6, 2.12], [1.3, 2.3, 0.9, 2.32], [-2.3, 2.32], [-2.47, 2.3, -2.48, 2.12], [-2.49, 0.5], [-2.48, 0.36, -2.45, 0.34]]), 1.86, 0.07)), paint));
  const brk = burned || (!p.drive && rng.chance(0.4)); const gl = burned ? [0.03, 0.03, 0.03] : brk && rng.chance(0.5) ? [0.2, 0.22, 0.23] : GLASS;
  G.push(plate([0, 1.26, 2.12], [0, 2.1, 1.62], 1.74, gl));                                       // para-brisa
  for (const sd of [-1, 1]) { const x = sd * 1.0;
    G.push(box(0.02, 0.62, 0.78, x, 1.36, 1.1, 0, gl, 1)); P.push(bar([x, 1.3, 1.55], [x, 2.08, 1.08], 0.05, 0.1, paint)); // janela da cabine + coluna
    if (!amb) G.push(box(0.02, 0.55, 2.2, x, 1.45, -0.9, 0, gl, 1));                              // janelas de trás
    for (const z of [0.6, -0.15, -2.2]) T.push(box(0.014, 1.5, 0.018, x * 1.02, 0.45, z, 0, TRIM, 1)); // linhas das portas
    T.push(box(0.03, 0.03, 2.0, x * 1.025, 1.92, -0.85, 0, TRIM, 1));                              // trilho da porta corrediça
    T.push(box(0.03, 0.04, 0.17, x * 1.03, 1.0, 0.45, 0, CH, 1)); T.push(box(0.03, 0.04, 0.17, x * 1.03, 1.0, -0.3, 0, CH, 1));
    T.push(box(0.06, 0.22, 0.14, sd * 1.12, 1.6, 1.25, 0, TRIM, 1)); G.push(box(0.02, 0.18, 0.11, sd * 1.155, 1.6, 1.25, 0, [0.4, 0.45, 0.5], 1));
    T.push(box(0.04, 0.12, 4.0, x * 1.025, 0.3, 0, 0, TRIM, 1)); }
  G.push(box(1.5, 0.5, 0.02, 0, 1.5, -2.5, 0, gl, 1)); T.push(box(0.018, 1.7, 0.02, 0, 0.45, -2.5, 0, TRIM, 1));  // vidros e porta traseira
  T.push(box(1.95, 0.22, 0.2, 0, 0.32, 2.5, 0, TRIM, 1)); T.push(box(1.95, 0.22, 0.2, 0, 0.32, -2.52, 0, TRIM, 1));
  T.push(box(1.1, 0.26, 0.04, 0, 0.72, 2.53, 0, [0.03, 0.03, 0.03], 1)); for (let k = 0; k < 5; k++) T.push(box(1.08, 0.012, 0.045, 0, 0.62 + k * 0.05, 2.54, 0, CH, 1));
  T.push(box(0.42, 0.12, 0.02, 0, 0.34, 2.61, 0, [0.9, 0.9, 0.88], 1)); T.push(box(0.42, 0.12, 0.02, 0, 0.62, -2.53, 0, [0.9, 0.9, 0.88], 1));
  lights(L, 2.52, 0.86, [-0.7, 0.7], true, burned || (!p.drive && rng.chance(0.25))); lights(L, -2.51, 1.0, [-0.82, 0.82], false, burned, 0.16, 0.36);
  for (const z of [1.62, -1.6]) { T.push(box(1.75, 0.5, 1.0, 0, 0.34, z, 0, [0.02, 0.02, 0.02], 1)); for (const sd of [-1, 1]) rwheel(T, sd * 0.84, 0.38, z, 0.38, 0.26, sd, burned, { rng }); }
  if (amb && !burned) { for (const sd of [-1, 1]) { T.push(box(0.012, 0.28, 4.6, sd * 1.012, 1.02, -0.05, 0, [0.78, 0.07, 0.05], 1)); T.push(box(0.012, 0.42, 0.12, sd * 1.012, 1.55, -1.2, 0, [0.78, 0.07, 0.05], 1)); T.push(box(0.012, 0.12, 0.42, sd * 1.012, 1.55, -1.2, 0, [0.78, 0.07, 0.05], 1)); }
    T.push(box(1.5, 0.08, 0.3, 0, 2.34, 1.0, 0, [0.1, 0.1, 0.1], 1));
    X.add('glow', xform(merge([box(0.6, 0.14, 0.25, -0.4, 2.45, 1.0, 0, [4, 0.2, 0.15], 1), box(0.6, 0.14, 0.25, 0.4, 2.45, 1.0, 0, [0.2, 0.5, 5], 1)]), p.x, 0, p.z, 0, p.rot, 0), p.x, p.z); }
  if (!burned && !p.drive) dirt(T, rng, 3, 0.7, 2.4, -2, 1);
  finish(X, p, P, G, T, L, burned ? 'metal' : 'carpaint');
  col(X, p.x, p.z, 1.05, 2.55, p.rot, 2.35);
}
function bus(p, X) {
  const rng = X.rng; const burned = p.burned; const paint = burned ? sc(BURN, rng.range(0.85, 1.15)) : sc([0.8, 0.62, 0.12], rng.range(0.8, 0.95));
  const P = [], G = [], T = [], L = []; const TRIM = [0.06, 0.06, 0.065], gl = burned ? [0.03, 0.03, 0.03] : GLASS;
  P.push(recolor(vgeo('bus', () => ext(prof([[-5.4, 0.42], ['arc', -3.6, 0.48, 0.6], [2.9, 0.42], ['arc', 3.5, 0.48, 0.6], [5.42, 0.42], [5.52, 0.45, 5.53, 0.8], [5.5, 2.75], [5.46, 3.04, 5.15, 3.06],
    [-5.15, 3.06], [-5.46, 3.04, -5.5, 2.75], [-5.5, 0.6], [-5.48, 0.44, -5.4, 0.42]]), 2.36, 0.08)), paint));
  P.push(box(1.6, 0.32, 2.2, 0, 3.22, -1.5, 0, sc(paint, 0.9), 1));                                 // ar-condicionado no teto
  G.push(box(2.3, 1.5, 0.03, 0, 1.25, 5.53, 0, gl, 1));                                             // para-brisa
  T.push(box(2.2, 0.32, 0.05, 0, 2.62, 5.55, 0, [0.03, 0.03, 0.03], 1)); if (!burned) X.add('glow', xform(box(1.7, 0.2, 0.02, 0, 2.66, 5.585, 0, [3, 1.6, 0.2], 1), p.x, 0, p.z, 0, p.rot, 0), p.x, p.z); // letreiro
  for (const sd of [-1, 1]) { const x = sd * 1.25;
    G.push(box(0.025, 1.0, 9.6, x, 1.55, -0.2, 0, gl, 1));                                          // faixa de janelas
    for (let k = 0; k < 9; k++) P.push(box(0.05, 1.04, 0.12, x * 1.01, 1.53, -4.9 + k * 1.15, 0, paint, 1)); // colunas
    T.push(box(0.03, 0.06, 10.6, x * 1.012, 1.48, 0, 0, TRIM, 1)); T.push(box(0.03, 0.2, 10.8, x * 1.012, 0.55, 0, 0, TRIM, 1));
    T.push(box(0.05, 0.3, 0.18, sd * 1.4, 2.35, 5.45, 0, TRIM, 1)); T.push(bar([sd * 1.2, 2.6, 5.4], [sd * 1.4, 2.55, 5.45], 0.04, 0.04, TRIM)); }
  // portas do lado direito (frente e meio) com vidro
  for (const z of [4.4, 0.6]) { T.push(box(0.04, 2.2, 1.15, 1.26, 0.45, z, 0, TRIM, 1)); G.push(box(0.03, 1.6, 0.48, 1.285, 1.0, z - 0.27, 0, gl, 1)); G.push(box(0.03, 1.6, 0.48, 1.285, 1.0, z + 0.27, 0, gl, 1)); }
  T.push(box(2.45, 0.3, 0.25, 0, 0.45, 5.55, 0, TRIM, 1)); T.push(box(2.45, 0.3, 0.25, 0, 0.45, -5.55, 0, TRIM, 1));
  T.push(box(1.3, 0.3, 0.03, 0, 0.85, 5.55, 0, [0.03, 0.03, 0.03], 1)); G.push(box(2.0, 0.9, 0.03, 0, 1.9, -5.52, 0, gl, 1)); T.push(box(1.6, 0.5, 0.03, 0, 0.95, -5.53, 0, [0.05, 0.05, 0.05], 1)); // grade e motor traseiro
  lights(L, 5.55, 0.75, [-0.95, 0.95], true, burned); lights(L, -5.54, 0.9, [-1.0, 1.0], false, burned, 0.22, 0.4);
  for (const z of [3.5, -3.6]) { T.push(box(2.2, 0.6, 1.25, 0, 0.45, z, 0, [0.02, 0.02, 0.02], 1)); for (const sd of [-1, 1]) rwheel(T, sd * 1.05, 0.5, z, 0.5, 0.32, sd, burned, { rng, lugs: 8, rim: [0.55, 0.56, 0.58] }); }
  if (!burned) dirt(T, rng, 5, 0.9, 3.08, -5, 5);
  finish(X, p, P, G, T, L, burned ? 'metal' : 'carpaint');
  col(X, p.x, p.z, 1.3, 5.6, p.rot, 3.2);
}
function truck(p, X) {
  const rng = X.rng; const burned = p.burned; const mil = p.military;
  const cab = burned ? sc(BURN, 1.1) : mil ? OLIVE : sc(PAINT[rng.int(0, 7)], rng.range(0.8, 0.95));
  const P = [], G = [], T = [], L = []; const TRIM = [0.06, 0.06, 0.065], CH = burned ? BURN : [0.6, 0.62, 0.64], gl = burned ? [0.03, 0.03, 0.03] : GLASS;
  // cabine
  P.push(recolor(vgeo('truckcab', () => ext(prof([[1.9, 0.75], [4.25, 0.75], [4.4, 0.8, 4.42, 1.0], [4.42, 1.75], [4.38, 2.05], [4.1, 2.95], [3.95, 3.05, 3.6, 3.07], [2.05, 3.07], [1.92, 3.05, 1.9, 2.9]]), 2.2, 0.08)), cab));
  G.push(plate([0, 2.0, 4.4], [0, 2.9, 4.13], 2.0, gl));
  for (const sd of [-1, 1]) { G.push(box(0.025, 0.7, 1.0, sd * 1.15, 2.3, 3.35, 0, gl, 1)); T.push(box(0.016, 1.9, 0.02, sd * 1.155, 1.2, 2.75, 0, TRIM, 1));
    T.push(box(0.05, 0.42, 0.2, sd * 1.4, 2.4, 3.95, 0, TRIM, 1)); T.push(bar([sd * 1.15, 2.6, 3.9], [sd * 1.4, 2.55, 3.95], 0.04, 0.04, TRIM));
    for (let k = 0; k < 3; k++) T.push(box(0.3, 0.04, 0.22, sd * 1.05, 0.55 + k * 0.32, 2.4, 0, TRIM, 1)); }               // degraus
  T.push(box(1.6, 0.9, 0.05, 0, 1.35, 4.44, 0, [0.03, 0.03, 0.03], 1)); for (let k = 0; k < 7; k++) T.push(box(1.58, 0.03, 0.06, 0, 0.98 + k * 0.12, 4.46, 0, CH, 1));
  T.push(box(2.4, 0.35, 0.3, 0, 0.6, 4.45, 0, TRIM, 1)); lights(L, 4.45, 1.0, [-0.95, 0.95], true, burned, 0.26, 0.2);
  // chassi, tanque de combustível, escapamento vertical
  for (const sd of [-1, 1]) T.push(box(0.12, 0.25, 7.2, sd * 0.45, 0.55, 0.4, 0, TRIM, 1));
  T.push(cyl(0.28, 0.28, 1.1, 16, 1.15, 0.85, 1.4, CH, 0.5, { rx: Math.PI / 2 })); T.push(cyl(0.07, 0.07, 2.4, 10, -1.2, 2.3, 1.95, CH, 0.5));
  // carroceria
  const cargo = burned ? BURN : mil ? sc(OLIVE, 0.85) : [0.72, 0.72, 0.7];
  if (mil) { T.push(box(2.4, 0.6, 6.0, 0, 0.75, -1.2, 0, sc(OLIVE, 0.75), 1));
    if (!burned) { const lona = vgeo('lona', () => { const g = new THREE.CylinderGeometry(1.2, 1.2, 5.9, 20, 1, true, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); return prep(g); }); xform(recolor(lona, sc(OLIVE, 0.95)), 0, 1.95, -1.2); P.push(lona);
      for (let k = 0; k < 5; k++) T.push(cyl(1.22, 1.22, 0.05, 20, 0, 1.95, -3.9 + k * 1.35, sc(OLIVE, 0.6), 0.5, { rx: Math.PI / 2 })); P.push(box(2.36, 0.6, 0.04, 0, 1.35, -4.18, 0, sc(OLIVE, 0.85), 1)); } }
  else { P.push(box(2.45, 2.5, 6.0, 0, 0.75, -1.2, 0, cargo, 1));
    for (let k = 0; k < 13; k++) for (const sd of [-1, 1]) T.push(box(0.04, 2.5, 0.06, sd * 1.245, 0.75, -4.1 + k * 0.48, 0, sc(cargo, 0.8), 1)); // nervuras
    T.push(box(0.03, 2.4, 0.04, 0, 0.8, -4.22, 0, TRIM, 1)); for (const sd of [-1, 1]) for (const y of [1.2, 2.6]) T.push(box(0.06, 0.12, 0.05, sd * 0.25, y, -4.23, 0, CH, 1)); }
  lights(L, -4.25, 0.6, [-1.0, 1.0], false, burned, 0.22, 0.16);
  for (const [z, dual] of [[3.4, false], [-2.2, true], [-3.5, true]]) for (const sd of [-1, 1]) { rwheel(T, sd * 1.0, 0.52, z, 0.52, 0.32, sd, burned, { rng, lugs: 8 }); if (dual) rwheel(T, sd * 0.66, 0.52, z, 0.52, 0.3, sd, burned, { rng, lugs: 8 }); }
  for (const sd of [-1, 1]) T.push(box(0.5, 0.06, 2.4, sd * 1.0, 1.12, -2.85, 0, TRIM, 1));     // para-lamas
  finish(X, p, P, G, T, L, burned || mil ? 'metal' : 'carpaint');
  col(X, p.x, p.z, 1.3, 4.5, p.rot, 3.3);
}
function tankWreck(p, X) {
  const rng = X.rng; const c = sc(OLIVE, rng.range(0.5, 0.65)); const P = [], T = [];
  P.push(recolor(vgeo('tankhull', () => ext(prof([[-3.3, 0.55], [2.6, 0.55], [3.45, 1.0], [3.3, 1.35], [2.2, 1.65], [-3.2, 1.65], [-3.4, 1.4], [-3.4, 0.7]]), 2.4, 0.06)), c));
  for (const sd of [-1, 1]) { const x = sd * 1.55;
    T.push(box(0.65, 0.12, 6.6, x, 1.18, 0, 0, sc(c, 0.85), 1));                                    // saia sobre a esteira
    for (let k = 0; k < 66; k++) { const z = -3.3 + k * 0.1; T.push(box(0.62, 0.05, 0.07, x, 0.02, z, 0, TIRE, 1)); }   // elos de baixo
    for (let k = 0; k < 50; k++) T.push(box(0.62, 0.05, 0.08, x, 1.1, -2.9 + k * 0.118, 0, TIRE, 1));                  // elos de cima
    for (let k = 0; k < 7; k++) { const z = -2.6 + k * 0.85; T.push(cyl(0.34, 0.34, 0.5, 16, x, 0.42, z, [0.2, 0.21, 0.16], 0.5, { rz: Math.PI / 2 })); T.push(cyl(0.12, 0.12, 0.54, 8, x, 0.42, z, [0.1, 0.1, 0.09], 0.5, { rz: Math.PI / 2 })); }
    T.push(cyl(0.38, 0.38, 0.5, 12, x, 0.72, 3.15, [0.15, 0.15, 0.12], 0.5, { rz: Math.PI / 2 })); T.push(cyl(0.36, 0.36, 0.5, 12, x, 0.72, -3.15, [0.15, 0.15, 0.12], 0.5, { rz: Math.PI / 2 })); }
  // torre, canhão com freio de boca, escotilha, metralhadora
  const tr = vgeo('tankturret', () => { const g = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(1.45, 0), new THREE.Vector2(1.5, 0.15), new THREE.Vector2(1.25, 0.78), new THREE.Vector2(0, 0.85)], 8); return prep(g); });
  xform(recolor(tr, c), 0, 1.65, -0.4, 0, Math.PI / 8, 0); P.push(tr);
  const yaw = rng.range(-0.6, 0.6); const bz = Math.cos(yaw), bx = Math.sin(yaw);
  T.push(bar([bx * 1.2, 2.05, -0.4 + bz * 1.2], [bx * 5.6, 1.85, -0.4 + bz * 5.6], 0.22, 0.22, sc(c, 0.8)));
  T.push(bar([bx * 5.35, 1.86, -0.4 + bz * 5.35], [bx * 5.9, 1.83, -0.4 + bz * 5.9], 0.34, 0.34, sc(c, 0.7)));
  T.push(cyl(0.38, 0.4, 0.12, 14, 0.5, 2.55, -0.9, sc(c, 0.75), 0.5)); T.push(bar([0.5, 2.7, -0.9], [0.7, 2.75, 0.2], 0.05, 0.05, [0.1, 0.1, 0.1]));
  for (let k = 0; k < 4; k++) T.push(box(0.5, 0.3, 0.4, -1.0 + (k % 2) * 0.55, 2.0, -1.6 - (k >> 1) * 0.45, 0, [0.35, 0.33, 0.25], 1)); // caixas na torre
  put(X, 'metal', P, p.x, 0, p.z, p.rot, 0, 0.05); put(X, 'plain', T, p.x, 0, p.z, p.rot, 0, 0.05);
  col(X, p.x, p.z, 2.1, 3.5, p.rot, 2.6);
  X.decal('scorch', p.x, p.z, 9);
}
function apc(p, X) {
  const rng = X.rng; const c = sc(OLIVE, rng.range(0.68, 0.8)); const P = [], G = [], T = [];
  P.push(recolor(vgeo('apc', () => ext(prof([[-3.3, 0.6], [2.7, 0.6], [3.5, 1.3], [3.5, 1.5], [2.3, 2.15], [-3.2, 2.15], [-3.4, 1.9], [-3.4, 0.8]]), 2.5, 0.08)), c));
  for (const sd of [-1, 1]) { P.push(bar([sd * 1.3, 1.5, -3.2], [sd * 1.35, 1.5, 2.6], 0.12, 0.25, sc(c, 0.9)));
    for (let k = 0; k < 3; k++) G.push(box(0.03, 0.12, 0.25, sd * 1.36, 1.85, -1.8 + k * 1.3, 0, [0.15, 0.2, 0.18], 1)); }   // visores
  for (const z of [-2.4, -0.8, 0.8, 2.3]) for (const sd of [-1, 1]) rwheel(T, sd * 1.25, 0.55, z, 0.55, 0.42, sd, false, { rng, lugs: 8, rim: [0.25, 0.27, 0.2] });
  T.push(cyl(0.6, 0.68, 0.55, 12, 0.2, 2.42, -0.3, sc(c, 0.9), 0.5)); T.push(bar([0.2, 2.5, 0.2], [0.2, 2.55, 2.4], 0.1, 0.1, [0.08, 0.08, 0.08]));
  T.push(cyl(0.32, 0.34, 0.1, 12, -0.7, 2.2, -1.9, sc(c, 0.8), 0.5)); T.push(box(1.0, 0.04, 0.6, 0, 1.5, 3.25, 0, [0.1, 0.1, 0.1], 1, { rx: -0.7 }));
  for (const sd of [-1, 1]) T.push(box(0.3, 0.14, 0.06, sd * 0.85, 1.25, 3.48, 0, p.burned ? [0.08, 0.08, 0.08] : [0.8, 0.8, 0.7], 1));
  T.push(box(1.2, 1.2, 0.04, 0, 1.3, -3.42, 0, sc(c, 0.75), 1));
  put(X, 'metal', P, p.x, 0, p.z, p.rot); put(X, 'carglass', G, p.x, 0, p.z, p.rot); put(X, 'plain', T, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 1.4, 3.6, p.rot, 2.8);
}
function heli(p, X) {
  const rng = X.rng; const c = p.burned ? sc(OLIVE, 0.45) : OLIVE; const P = [], G = [], T = [];
  P.push(sphere(1.15, 0, 1.55, 0.5, c, { sx: 1.0, sy: 1.1, sz: 2.2, ws: 20, hs: 14 }));
  G.push(sphere(0.95, 0, 1.75, 1.6, p.burned ? [0.03, 0.03, 0.03] : [0.06, 0.09, 0.1], { sx: 0.95, sy: 0.85, sz: 1.2, ws: 18, hs: 12 }));   // cabine de vidro
  const boom = cyl(0.22, 0.5, 5.6, 14, 0, 0, 0, c, 0.3, { rx: -Math.PI / 2 }); xform(boom, 0, 1.85, -1.7); P.push(boom);
  P.push(box(0.14, 1.5, 1.0, 0, 1.95, -7.2, 0, c, 1, { rx: -0.3 })); P.push(box(1.6, 0.08, 0.5, 0, 1.9, -6.6, 0, c, 1));
  T.push(cyl(0.12, 0.12, 0.4, 8, 0.12, 2.6, -7.3, [0.1, 0.1, 0.1], 0.5, { rz: Math.PI / 2 }));
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.4; T.push(bar([0.3, 2.6, -7.3], [0.3, 2.6 + Math.cos(a) * 0.85, -7.3 + Math.sin(a) * 0.85], 0.04, 0.16, sc(c, 0.6))); }
  P.push(box(1.0, 0.45, 1.6, 0, 2.6, -0.2, 0, sc(c, 0.9), 1)); T.push(cyl(0.12, 0.14, 0.5, 10, 0, 3.05, 0, [0.12, 0.12, 0.12], 0.5)); T.push(cyl(0.3, 0.3, 0.12, 12, 0, 3.3, 0, [0.12, 0.12, 0.12], 0.5));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3; const l = rng.chance(0.4) ? rng.range(1.5, 3.2) : 5.2; const droop = 0.06 * l; T.push(bar([0, 3.32, 0], [Math.sin(a) * l, 3.32 - droop, Math.cos(a) * l], 0.4, 0.05, sc(c, 0.55))); }
  for (const sd of [-1, 1]) { T.push(cyl(0.05, 0.05, 4.0, 8, sd * 1.0, 0.08, 0.4, [0.1, 0.1, 0.1], 0.5, { rx: Math.PI / 2 })); T.push(bar([sd * 1.0, 0.08, 2.4], [sd * 1.0, 0.3, 2.6], 0.1, 0.1, [0.1, 0.1, 0.1]));
    for (const z of [1.4, -0.6]) T.push(bar([sd * 1.0, 0.1, z], [sd * 0.6, 0.85, z], 0.07, 0.07, [0.1, 0.1, 0.1]));
    T.push(box(0.02, 1.0, 1.2, sd * 1.12, 1.4, 0.0, 0, sc(c, 0.7), 1)); G.push(box(0.02, 0.45, 0.6, sd * 1.13, 1.75, 0.0, 0, [0.06, 0.09, 0.1], 1)); }
  const tilt = p.crashed ? 0.35 : 0;
  put(X, 'metal', P, p.x, p.crashed ? -0.3 : 0, p.z, p.rot, 0.1 * tilt, tilt); put(X, 'carglass', G, p.x, p.crashed ? -0.3 : 0, p.z, p.rot, 0.1 * tilt, tilt); put(X, 'plain', T, p.x, p.crashed ? -0.3 : 0, p.z, p.rot, 0.1 * tilt, tilt);
  col(X, p.x, p.z, 1.3, 3.0, p.rot, 3);
  col(X, p.x - Math.sin(p.rot) * 4.5, p.z - Math.cos(p.rot) * 4.5, 0.4, 2.2, p.rot, 2.5);
  if (p.crashed) X.decal('scorch', p.x, p.z, 12);
}
// Nave alienígena caída: casco oval com rasgo de entrada, convés, consoles e cápsulas
function naveCaida(p, X) {
  const rng = X.rng; const R = p.s || 10, N = 18, H = 3.4, RT = 5.2; const gap = 1;
  const hull = [], deck = [], glow = []; const HC = [0.55, 0.62, 0.6], DK = [0.28, 0.32, 0.33];
  const sx = 1.35; // achatada no eixo x
  const P = (a, r) => [Math.cos(a) * r * sx, Math.sin(a) * r];
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * 6.2832, a1 = ((i + 1) / N) * 6.2832, am = (a0 + a1) / 2;
    const [x0, z0] = P(a0, R), [x1, z1] = P(a1, R); const L = Math.hypot(x1 - x0, z1 - z0) + 0.15;
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ry = -Math.atan2(z1 - z0, x1 - x0);
    const torn = i === 0 || (i === N - 1 && false);
    const broken = i === 0;
    if (!broken) {
      const hh = H * rng.range(0.82, 1.05);
      hull.push(box(L, hh, 0.22, mx, 0, mz, ry, sc(HC, rng.range(0.8, 1.05)), 0.3, { rx: 0.12 * (Math.sin(am) > 0 ? -1 : 1) * 0 }));
      // tiras luminosas na parede interna
      glow.push(box(L * 0.8, 0.06, 0.04, mx - Math.cos(am) * 0.14, 1.6, mz - Math.sin(am) * 0.14, ry, [0.2, 1.6, 1.3], 1));
      // teto: placa do aro até perto do centro
      const [cx0, cz0] = P(am, R * 0.98), [cx1, cz1] = P(am, R * 0.25);
      const dl = Math.hypot(cx1 - cx0, cz1 - cz0); const rise = RT - H; const ang = Math.atan2(rise, dl);
      const roof = box(L * 1.02, 0.2, Math.hypot(dl, rise), 0, 0, 0, 0, sc(HC, 0.85), 0.3);
      xform(roof, 0, 0, 0, -ang, 0, 0); roof.translate(0, 0, 0);
      const ra = Math.atan2(cx1 - cx0, cz1 - cz0);
      xform(roof, (cx0 + cx1) / 2, H - 0.1 + rise / 2 - 0.1, (cz0 + cz1) / 2, 0, ra, 0);
      if (rng.chance(0.86)) hull.push(roof);
      X.col({ x: p.x + Math.cos(p.rot) * mx + Math.sin(p.rot) * mz, z: p.z - Math.sin(p.rot) * mx + Math.cos(p.rot) * mz, hx: L / 2, hz: 0.25, rot: p.rot + ry, y0: 0, y1: H, kind: 'prop' });
    } else {
      // rasgo: pedaços retorcidos no chão
      for (let k = 0; k < 4; k++) hull.push(box(rng.range(0.8, 2), 0.15, rng.range(0.6, 1.4), mx + rng.range(-2, 2) + 2, 0.05, mz + rng.range(-2, 2), rng.range(0, 6), sc(HC, 0.6), 0.3, { rx: rng.range(-0.5, 0.5) }));
      // moldura da abertura
      hull.push(box(0.4, H, 0.4, x0, 0, z0, 0, DK, 0.3)); hull.push(box(0.4, H, 0.4, x1, 0, z1, 0, DK, 0.3));
    }
  }
  // tampa central (cúpula)
  hull.push(sphere(R * 0.32, 0, RT - 0.5, 0, sc(HC, 0.9), { sx: sx, sy: 0.35, half: true, ws: 16, hs: 6 }));
  // convés
  const dg = new THREE.CircleGeometry(R - 0.1, 28); dg.rotateX(-Math.PI / 2); dg.scale(sx, 1, 1); deck.push(prep(dg, DK)); xform(deck[0], 0, 0.25, 0);
  // anel interno de consoles
  for (let k = 0; k < 6; k++) {
    const a = 0.9 + k * 0.85; const [x, z] = P(a, R * 0.62);
    hull.push(box(1.6, 1.0, 0.7, x, 0.25, z, -a + Math.PI / 2, DK, 0.4));
    glow.push(box(1.3, 0.04, 0.45, x, 1.27, z, -a + Math.PI / 2, rng.chance(0.3) ? [1.8, 0.5, 1.6] : [0.25, 1.7, 1.4], 1));
    X.col({ x: p.x + Math.cos(p.rot) * x + Math.sin(p.rot) * z, z: p.z - Math.sin(p.rot) * x + Math.cos(p.rot) * z, hx: 0.8, hz: 0.35, rot: p.rot - a + Math.PI / 2, y0: 0, y1: 1.25, kind: 'prop' });
  }
  // núcleo de energia no centro
  hull.push(cyl(0.9, 1.2, 0.5, 10, 0, 0.25, 0, DK, 0.4));
  glow.push(cyl(0.35, 0.35, RT - 1.2, 10, 0, 0.7, 0, [0.3, 2.0, 1.6], 1));
  X.col({ x: p.x, z: p.z, hx: 1.1, hz: 1.1, rot: 0, y0: 0, y1: RT, kind: 'prop' });
  put(X, 'alien', hull, p.x, -0.4, p.z, p.rot);
  put(X, 'metal', deck, p.x, -0.4, p.z, p.rot);
  put(X, 'glow', glow, p.x, -0.4, p.z, p.rot);
  X.decal('crater', p.x, p.z, R * 3.4); X.decal('scorch', p.x, p.z, R * 2.6);
}
// Fênix: nave alienígena de ataque, capturada e adaptada pela Força Aérea (frente em +z, ~34 m)
function fenix(p, X) {
  const rng = X.rng;
  const HC = [0.62, 0.66, 0.64], HD = [0.36, 0.4, 0.41], DK = [0.07, 0.075, 0.08], OR = [0.85, 0.38, 0.08];
  const TEAL = [0.2, 1.5, 1.25], DEAD = [0.05, 0.16, 0.15];
  const hull = [], dark = [], glow = [], human = [];
  const Y = 4.2; // altura do eixo do corpo
  // corpo principal: casulo alongado, achatado, com "costas" mais altas
  hull.push(sphere(1, 0, Y, 0, HC, { sx: 3.6, sy: 2.1, sz: 15, ws: 32, hs: 20 }));
  hull.push(sphere(1, 0, Y + 0.9, -2, HD, { sx: 2.6, sy: 1.8, sz: 10.5, ws: 28, hs: 16 }));
  hull.push(sphere(1, 0, Y - 0.6, 2, HD, { sx: 3.0, sy: 1.6, sz: 11, ws: 28, hs: 16 }));
  // nariz em lança e mandíbulas frontais
  hull.push(cone(1.4, 7, 18, 0, Y - 0.1, 13, HC, { rx: Math.PI / 2, sx: 1.5, sz: 0.8 }));
  for (const s of [1, -1]) {
    const m = cone(0.55, 6.5, 10, 0, 0, 0, HD, {}); xform(m, s * 2.6, Y - 1.1, 11, Math.PI / 2 - 0.08, s * -0.22, 0); hull.push(m);
    const t = cone(0.3, 2.2, 8, 0, 0, 0, DK, {}); xform(t, s * 2.05, Y - 1.25, 17.3, Math.PI / 2 - 0.15, s * 0.35, 0); dark.push(t);
  }
  // anéis/costelas ao longo do corpo (aspecto biomecânico)
  for (let k = 0; k < 11; k++) {
    const z = -11 + k * 2.2; const f = Math.sqrt(Math.max(0.05, 1 - (z / 15) ** 2));
    const r = cyl(3.65 * f, 3.65 * f, 0.38, 28, 0, 0, 0, HD, 0.3, { open: true }); xform(r, 0, Y, z, Math.PI / 2, 0, 0, 1, 1, 2.15 / 3.6); hull.push(r);
  }
  // crista dorsal em placas
  for (let k = 0; k < 8; k++) { const z = -9 + k * 2.4; const h = 1.2 + Math.sin(k / 7 * Math.PI) * 1.6; const sp = cone(0.9, h + 0.6, 8, 0, 0, 0, HD, { sx: 0.25, sz: 1 }); xform(sp, 0, Y + 2.0, z, -0.55, 0, 0); hull.push(sp); }
  // cabine: bolha escura (vidro alienígena) na frente
  glow.push(sphere(1, 0, Y + 1.5, 8.2, [0.015, 0.07, 0.08], { sx: 1.6, sy: 0.9, sz: 3.6, ws: 22, hs: 12, half: true }));
  // asas de manta, curvadas para a frente como garras (a esquerda quebrada)
  for (const s of [1, -1]) {
    const broken = s < 0 && p.broken; const span = broken ? 7.5 : 12.5;
    const w = sphere(1, 0, 0, 0, HC, { sx: span / 2 + 1.2, sy: 0.45, sz: 6.2, ws: 24, hs: 10 }); xform(w, s * (2.6 + span / 2), Y - 0.5, -3.5, 0, s * 0.28, s * -0.07); hull.push(w);
    const w2 = sphere(1, 0, 0, 0, HD, { sx: span / 2, sy: 0.32, sz: 4.4, ws: 20, hs: 8 }); xform(w2, s * (2.6 + span / 2), Y - 0.2, -5.4, 0, s * 0.28, s * -0.07); hull.push(w2);
    // veias luminosas sobre a asa
    for (let v = 0; v < 3; v++) { const g = box(span * (0.85 - v * 0.18), 0.05, 0.12, s * (3 + span * (0.42 - v * 0.08)), Y - 0.02 + v * 0.02, -2.2 - v * 1.6, s * (0.28 + v * 0.05), broken ? DEAD : TEAL, 1); glow.push(g); }
    if (!broken) {
      // garra na ponta da asa
      const c = cone(0.7, 7, 10, 0, 0, 0, HD, {}); xform(c, s * 15.4, Y - 0.7, -0.5, Math.PI / 2 - 0.1, s * -0.5, 0); hull.push(c);
      const c2 = cone(0.35, 3, 8, 0, 0, 0, DK, {}); xform(c2, s * 13.3, Y - 0.6, 5.4, Math.PI / 2 - 0.1, s * -0.9, 0); dark.push(c2);
    } else {
      // asa arrancada: borda rasgada e pedaços no chão
      for (let k = 0; k < 6; k++) dark.push(box(rng.range(0.6, 1.6), rng.range(0.3, 0.9), rng.range(0.3, 0.8), s * (9.8 + rng.range(-0.4, 0.6)), Y - 0.8 + rng.range(-0.2, 0.3), -3.5 + rng.range(-3.5, 3.5), rng.range(0, 3), DK, 0.3, { rx: rng.range(-0.6, 0.6) }));
      for (let k = 0; k < 7; k++) hull.push(box(rng.range(1.2, 3.2), 0.18, rng.range(0.8, 2.4), s * rng.range(12, 20), 0.05, rng.range(-10, 4), rng.range(0, 6), HD, 0.3, { rx: rng.range(-0.3, 0.3), rz: rng.range(-0.3, 0.3) }));
    }
  }
  // cauda bifurcada
  for (const s of [1, -1]) { const t = cone(0.9, 6.5, 10, 0, 0, 0, HC, {}); xform(t, s * 1.6, Y + 0.6, -14, -Math.PI / 2 - 0.2, s * 0.25, 0, 1, 1, 0.5); hull.push(t); }
  // motores: 3 casulos atrás; o do meio foi arrancado
  for (const [x, y, miss] of [[-3.4, Y - 0.6, false], [3.4, Y - 0.6, false], [0, Y + 1.0, !!p.broken]]) {
    if (miss) {
      dark.push(cyl(1.25, 1.25, 0.2, 18, x, y, -14.6, DK, 0.3, { rx: -Math.PI / 2 }));
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; dark.push(box(0.08, 0.08, rng.range(0.6, 1.6), x + Math.cos(a) * 0.8, y + Math.sin(a) * 0.8, -15.2, rng.range(-0.5, 0.5), [0.25, 0.12, 0.05], 0.3, { rx: rng.range(-0.6, 0.6) })); }
      continue;
    }
    hull.push(sphere(1, x, y, -11.5, HD, { sx: 1.5, sy: 1.5, sz: 4.2, ws: 20, hs: 12 }));
    hull.push(cyl(1.2, 1.45, 1.6, 20, x, y, -14.4, DK, 0.3, { rx: -Math.PI / 2 }));
    glow.push(cyl(0.95, 0.95, 0.08, 20, x, y, -16.05, p.broken ? [0.25, 0.9, 1.0] : TEAL, 1, { rx: -Math.PI / 2 }));
  }
  // patas de pouso insetoides (a traseira esquerda dobrada)
  for (const [x, z, bent] of [[0, 8, false], [-4.5, -6, !!p.broken], [4.5, -6, false]]) {
    const top = Y - 1.4, kneeY = bent ? 0.9 : 2.0;
    const a = cyl(0.28, 0.35, Math.hypot(1.4, top - kneeY), 8, 0, 0, 0, HD, 0.3); xform(a, x, kneeY, z, 0, 0, Math.sign(x || 1) * 0.5); hull.push(a);
    const b = cyl(0.22, 0.12, kneeY + 0.1, 8, x + Math.sign(x || 1) * 0.6, 0, z, DK, 0.3); hull.push(b);
    hull.push(sphere(0.45, x + Math.sign(x || 1) * 0.6, 0.1, z, DK, { sx: 1.6, sy: 0.4, sz: 1.6 }));
  }
  // costuras luminosas no corpo
  for (const s of [1, -1]) for (let k = 0; k < 2; k++) glow.push(box(0.08, 0.08, 18 - k * 5, s * (3.45 - k * 0.5), Y + 0.3 + k * 0.9, -0.5, 0, k ? TEAL : [0.15, 1.1, 1.0], 1, { rz: s * 0.25 }));
  // adaptações humanas: placas parafusadas, faixas laranja, cabos e escada de acesso
  for (const s of [1, -1]) { human.push(box(0.12, 1.6, 2.6, s * 3.5, Y - 0.6, 3.5, 0, [0.42, 0.44, 0.4], 0.3, { rz: s * 0.18 })); human.push(box(0.14, 0.35, 5, s * 3.3, Y + 0.85, -6, 0, OR, 0.3, { rz: s * 0.3 })); }
  human.push(box(0.08, 3.2, 0.9, 3.6, 0, 3.2, 0, [0.3, 0.3, 0.3], 0.3, { rz: -0.25 }));
  for (let k = 0; k < 6; k++) human.push(box(0.9, 0.06, 0.08, 3.6 + k * 0.13, 0.4 + k * 0.5, 3.2, 0, [0.5, 0.5, 0.5], 0.3));
  for (let k = 0; k < 5; k++) human.push(cyl(0.05, 0.05, rng.range(2, 5), 5, rng.range(-3, 3), 0.05, rng.range(-12, -6), [0.1, 0.1, 0.1], 0.3, { rz: Math.PI / 2, ry: rng.range(0, 3) }));
  human.push(box(1.2, 1.0, 0.8, -6, 0, -17, 0.4, [0.35, 0.38, 0.32], 0.3)); human.push(box(0.9, 1.3, 0.9, -7.6, 0, -16, 0.1, [0.35, 0.38, 0.32], 0.3));
  // queimaduras
  for (let k = 0; k < 10; k++) { const z = rng.range(-10, 9), a = rng.range(-1.3, 1.3); const f = Math.sqrt(Math.max(0.1, 1 - (z / 15) ** 2)); dark.push(box(rng.range(0.8, 2.2), 0.04, rng.range(1, 3), Math.sin(a) * 3.62 * f, Y + Math.cos(a) * 2.12 * f, z, 0, [0.08, 0.075, 0.07], 0.3, { rz: -a })); }
  const tilt = p.broken ? 0.05 : 0;
  put(X, 'alien', hull, p.x, -0.2, p.z, p.rot, 0.03, tilt);
  put(X, 'plain', dark, p.x, -0.2, p.z, p.rot, 0.03, tilt);
  put(X, 'plain', human, p.x, -0.2, p.z, p.rot, 0.03, tilt);
  put(X, 'glow', glow, p.x, -0.2, p.z, p.rot, 0.03, tilt);
  const L = (lx, lz) => [p.x + Math.cos(p.rot) * lx + Math.sin(p.rot) * lz, p.z - Math.sin(p.rot) * lx + Math.cos(p.rot) * lz];
  { const [sx, sz] = L(3.62, -6); X.sign('FÊNIX', sx, Y + 0.1, sz, p.rot + Math.PI / 2, 3.2); }
  col(X, p.x, p.z, 3.6, 16.5, p.rot, Y + 2.6);
  for (const s of [1, -1]) { const span = s < 0 && p.broken ? 7.5 : 12.5; const [cx, cz] = L(s * (2.6 + span / 2), -3.5); col(X, cx, cz, span / 2 + 0.8, 4.5, p.rot + s * 0.28, Y + 0.1, Y - 1.1); }
  for (const s of [1, -1]) { const [cx, cz] = L(s * 3.4, -12.5); col(X, cx, cz, 1.6, 3.8, p.rot, Y + 1); }
  X.decal('scorch', ...L(-6, -12), 22); X.decal('crater', ...L(0, -20), 16);
}
// Baú de guardar itens (caixa militar grande com tampa e alças)
function bau(p, X) {
  const G = [0.24, 0.3, 0.22], D = [0.1, 0.11, 0.1], S = [0.55, 0.55, 0.52]; const parts = [], m = [];
  parts.push(box(1.4, 0.62, 0.75, 0, 0, 0, 0, G, 0.6), box(1.44, 0.16, 0.79, 0, 0.62, 0, 0, sc(G, 0.85), 0.6));
  for (const x of [-0.5, 0.5]) parts.push(box(0.08, 0.78, 0.8, x, 0, 0, 0, D, 0.6));
  m.push(box(0.16, 0.12, 0.04, 0, 0.5, 0.39, 0, S, 1), box(0.06, 0.04, 0.3, -0.75, 0.42, 0, 0, S, 1), box(0.06, 0.04, 0.3, 0.75, 0.42, 0, 0, S, 1));
  put(X, 'plain', parts, p.x, p.y || 0, p.z, p.rot); put(X, 'metal', m, p.x, p.y || 0, p.z, p.rot);
  col(X, p.x, p.z, 0.72, 0.4, p.rot, 0.8);
  X.sign && X.sign('BAÚ', p.x + Math.sin(p.rot) * 0.41, (p.y || 0) + 0.32, p.z + Math.cos(p.rot) * 0.41, p.rot, 0.5);
}
function barrier(p, X) {
  const n = Math.max(2, Math.round((p.len || 6) / 2)); const parts = [];
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.05; parts.push(box(2.0, 0.8, 0.62, x, 0, 0, X.rng.range(-0.05, 0.05), [0.75, 0.74, 0.7], 0.25)); parts.push(box(2.0, 0.12, 0.64, x, 0.62, 0, 0, [0.8, 0.55, 0.1], 0.25)); }
  put(X, 'concrete', parts, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, n * 1.03, 0.35, p.rot, 0.85);
}
function sandbags(p, X) {
  const len = p.len || 6; const parts = []; const rng = X.rng;
  const n = Math.round(len / 0.6);
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
    const x = (i - n / 2) * 0.6 + (r % 2) * 0.3;
    parts.push(box(0.58, 0.28, 0.42, x, r * 0.27, 0, rng.range(-0.08, 0.08), sc([0.62, 0.56, 0.4], rng.range(0.8, 1.05)), 0.5));
  }
  put(X, 'fabric', parts, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, len / 2, 0.3, p.rot, 0.85);
}
function barricade(p, X) {
  const rng = X.rng; const parts = [];
  for (let i = 0; i < 4; i++) parts.push(box(1, 0.9, 1, (i - 1.5) * 1.3, 0, rng.range(-0.3, 0.3), rng.range(0, 1), [0.9, 0.85, 0.78], 0.5));
  for (let i = 0; i < 3; i++) parts.push(box(4.5, 0.18, 0.2, 0, 1.0 + i * 0.3, 0, 0, [0.7, 0.6, 0.45], 0.5, { rz: rng.range(-0.3, 0.3) }));
  put(X, 'wood', parts, p.x, 0, p.z, p.rot);
  const t = []; for (let i = 0; i < 3; i++) t.push(cyl(0.45, 0.45, 0.3, 10, 3 + i * 0.1, i * 0.3, 0.5, TIRE, 0.5));
  put(X, 'metal', t, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 2.8, 0.7, p.rot, 1.4);
}
function streetlight(p, X) {
  const c = [0.35, 0.36, 0.37]; const parts = [];
  if (p.fallen) {
    parts.push(cyl(0.08, 0.12, 7, 6, 0, 0, 0, c, 0.5, { rz: Math.PI / 2 - 0.05 }));
    put(X, 'metal', parts, p.x, 0.15, p.z, p.rot + X.rng.range(-0.6, 0.6));
    return;
  }
  const lean = p.bent ? X.rng.range(0.15, 0.4) : 0;
  parts.push(cyl(0.08, 0.13, 7, 6, 0, 0, 0, c, 0.5));
  parts.push(box(0.1, 0.1, 2.2, 0, 6.9, -1.0, 0, c, 0.5, { rx: p.bent ? 0.5 : 0.08 }));
  parts.push(box(0.35, 0.18, 0.6, 0, 6.75, -2.1, 0, sc(c, 0.7), 0.5));
  put(X, 'metal', parts, p.x, 0, p.z, p.rot, 0, lean);
  col(X, p.x, p.z, 0.15, 0.15, 0, 4);
}
function trafficlight(p, X) {
  const c = [0.2, 0.21, 0.22]; const lean = p.bent ? 0.3 : 0;
  const parts = [cyl(0.1, 0.12, 6, 6, 0, 0, 0, c, 0.5), box(0.12, 0.12, 4, 0, 5.8, -2, 0, c, 0.5), box(0.45, 1.2, 0.35, 0, 4.7, -3.6, 0, [0.1, 0.1, 0.1], 0.5)];
  put(X, 'metal', parts, p.x, 0, p.z, p.rot, lean, 0);
  col(X, p.x, p.z, 0.15, 0.15, 0, 4);
}
function pole(p, X) {
  const c = [0.42, 0.33, 0.24];
  const parts = [cyl(0.13, 0.17, 9, 7, 0, 0, 0, c, 0.5), box(2.2, 0.15, 0.15, 0, 8.3, 0, 0, c, 0.5)];
  put(X, 'wood', parts, p.x, 0, p.z, p.rot, 0, p.lean || 0);
  col(X, p.x, p.z, 0.2, 0.2, 0, 4);
}
// Copa de folhas: vários cartões cruzados com textura de folhas, com normais apontando para fora do
// centro do tufo (a luz fica macia como numa copa de verdade), e um miolo escuro para dar volume.
function foliage(out, inner, rng, cx, cy, cz, R, col, n = 10, sy = 1) {
  for (let i = 0; i < n; i++) {
    const g = new THREE.PlaneGeometry(R * rng.range(1.5, 2.0), R * rng.range(1.5, 2.0));
    const u = rng.range(-1, 1), a = rng.range(0, Math.PI * 2), rr = R * Math.cbrt(rng.next()) * 0.6;
    const px = cx + Math.cos(a) * Math.sqrt(1 - u * u) * rr, py = cy + u * rr * sy, pz = cz + Math.sin(a) * Math.sqrt(1 - u * u) * rr;
    const k = rng.range(0.78, 1.12) * (0.8 + 0.25 * (py - cy + R) / (2 * R)); // mais claro em cima
    prep(g, [col[0] * k, col[1] * k, col[2] * k]); xform(g, 0, 0, 0, rng.range(-1.2, 1.2), rng.range(0, Math.PI * 2), rng.range(-0.6, 0.6)); xform(g, px, py, pz);
    const P = g.attributes.position, N = g.attributes.normal; for (let v = 0; v < P.count; v++) { const dx = P.getX(v) - cx, dy = (P.getY(v) - cy) * 0.8 + R * 0.25, dz = P.getZ(v) - cz; const l = Math.hypot(dx, dy, dz) || 1; N.setXYZ(v, dx / l, dy / l, dz / l); }
    out.push(g);
  }
  if (inner) inner.push(sphere(R * 0.4, cx, cy, cz, col.map((v) => v * 0.28), { ico: true, detail: 1, jitter: 0.25, seed: rng.next() * 100, sy }));
}
function tree(p, X) {
  const rng = X.rng; const s = p.s || 1;
  const trunkC = p.burnt ? [0.12, 0.1, 0.09] : [0.55, 0.47, 0.4];
  const parts = [cyl(0.16 * s, 0.3 * s, 4.2 * s, 7, 0, 0, 0, trunkC, 0.5)];
  const tips = [];
  const nb = rng.int(3, 5);
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * Math.PI * 2 + rng.range(-0.4, 0.4), tilt = rng.range(0.5, 1.0), l = rng.range(2.2, 3.6) * s, y = rng.range(2.6, 4.0) * s;
    const b = cyl(0.04 * s, 0.11 * s, l, 5, 0, 0, 0, trunkC, 0.5); xform(b, 0, 0, 0, tilt, a, 0); xform(b, 0, y, 0); parts.push(b);
    const tx = Math.sin(a) * Math.sin(tilt) * l, ty = y + Math.cos(tilt) * l, tz = Math.cos(a) * Math.sin(tilt) * l;
    tips.push([tx, ty, tz]);
    if (rng.chance(0.7)) { const b2 = cyl(0.02 * s, 0.05 * s, l * 0.6, 4, 0, 0, 0, trunkC, 0.5); xform(b2, 0, 0, 0, tilt * 0.6 + 0.4, a + rng.range(-0.8, 0.8), 0); xform(b2, tx * 0.7, y + (ty - y) * 0.7, tz * 0.7); parts.push(b2); }
  }
  put(X, 'bark', parts, p.x, 0, p.z, rng.range(0, 6));
  if (!p.dead && !p.burnt) {
    const lp = [], fp = []; const base = rng.pick([[0.33, 0.45, 0.2], [0.3, 0.42, 0.16], [0.38, 0.47, 0.22], [0.42, 0.44, 0.2]]);
    for (const t of tips) foliage(fp, lp, rng, t[0], t[1], t[2], rng.range(1.4, 2.0) * s, base.map((v) => v * rng.range(0.9, 1.08)), 14);
    foliage(fp, lp, rng, 0, 5.3 * s, 0, 2.3 * s, base, 18);
    put(X, 'leaf', lp, p.x, 0, p.z, 0); put(X, 'foliage', fp, p.x, 0, p.z, 0);
  }
  col(X, p.x, p.z, 0.3 * s, 0.3 * s, 0, 4);
}
function rubble(p, X) {
  const rng = X.rng; const s = p.s || 1; const parts = [];
  parts.push(sphere(3.2 * s, 0, -0.3, 0, [0.62, 0.6, 0.56], { ico: true, detail: 1, jitter: 0.3, seed: rng.next() * 100, sy: 0.42 }));
  for (let i = 0; i < 9; i++) { const a = rng.range(0, 6.28), r = rng.range(0.5, 3.6) * s; parts.push(box(rng.range(0.5, 1.6), rng.range(0.2, 0.6), rng.range(0.4, 1.3), Math.cos(a) * r, rng.range(0, 0.6), Math.sin(a) * r, rng.range(0, 6), sc([0.7, 0.68, 0.64], rng.range(0.7, 1.1)), 0.3, { rx: rng.range(-0.5, 0.5), rz: rng.range(-0.5, 0.5) })); }
  put(X, 'concrete', parts, p.x, 0, p.z, p.rot);
  const rb = []; for (let i = 0; i < 3; i++) rb.push(cyl(0.025, 0.025, rng.range(1.2, 2.4), 4, rng.range(-1.5, 1.5) * s, 0.4, rng.range(-1.5, 1.5) * s, [0.35, 0.2, 0.12], 1, { rx: rng.range(-0.8, 0.8), rz: rng.range(-0.8, 0.8) }));
  put(X, 'metal', rb, p.x, 0, p.z, 0);
  col(X, p.x, p.z, 2.1 * s, 2.1 * s, p.rot, 1.1 * s);
}
function debris(p, X) {
  const rng = X.rng; const s = p.s || 1; const parts = []; const k = rng.next();
  if (k < 0.6) { for (let i = 0; i < rng.int(1, 3); i++) parts.push(box(rng.range(0.2, 0.7) * s, rng.range(0.1, 0.35) * s, rng.range(0.2, 0.6) * s, rng.range(-0.8, 0.8), 0, rng.range(-0.8, 0.8), rng.range(0, 6), sc([0.68, 0.66, 0.62], rng.range(0.6, 1.1)), 0.4, { rx: rng.range(-0.3, 0.3) })); put(X, 'concrete', parts, p.x, 0.15, p.z, p.rot); }
  else if (k < 0.85) { parts.push(box(rng.range(1.5, 3) * s, 0.06, 0.25, 0, 0, 0, 0, [0.6, 0.5, 0.38], 0.5, { rz: rng.range(-0.15, 0.15) })); put(X, 'wood', parts, p.x, 0.16, p.z, p.rot); }
  else { parts.push(box(0.5 * s, 0.01, 0.35 * s, 0, 0, 0, 0, [0.85, 0.83, 0.78], 1)); parts.push(box(0.4 * s, 0.01, 0.3 * s, 0.4, 0, 0.2, 0.7, [0.75, 0.72, 0.68], 1)); put(X, 'plain', parts, p.x, 0.17, p.z, p.rot); }
}
function crater(p, X) {
  const rng = X.rng; const s = p.s || 8;
  X.decal('crater', p.x, p.z, s * 2);
  const parts = [];
  const n = Math.round(s * 1.2);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + rng.range(-0.2, 0.2), r = s * rng.range(0.7, 0.95); parts.push(box(rng.range(0.4, 1.4), rng.range(0.15, 0.5), rng.range(0.3, 1.0), Math.cos(a) * r, 0, Math.sin(a) * r, a, sc([0.4, 0.38, 0.35], rng.range(0.6, 1)), 0.4, { rx: rng.range(-0.4, 0.4) })); }
  put(X, 'concrete', parts, p.x, 0.1, p.z, 0);
}
function bench(p, X) {
  const c = [0.55, 0.42, 0.3]; const parts = [box(1.8, 0.07, 0.48, 0, 0.45, 0, 0, c, 0.5), box(1.8, 0.4, 0.06, 0, 0.55, -0.22, 0, c, 0.5)];
  for (const s of [-0.75, 0.75]) parts.push(box(0.08, 0.45, 0.45, s, 0, 0, 0, [0.2, 0.2, 0.2], 0.5));
  put(X, 'wood', parts, p.x, 0.15, p.z, p.rot);
  col(X, p.x, p.z, 0.9, 0.3, p.rot, 0.8);
}
function fenceLine(X, x0, z0, x1, z1, barbed) {
  const dx = x1 - x0, dz = z1 - z0; const L = Math.hypot(dx, dz); if (L < 0.5) return;
  const rot = Math.atan2(dx, dz); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const parts = []; const n = Math.max(1, Math.round(L / 2.6)); const c = [0.45, 0.46, 0.46];
  for (let i = 0; i <= n; i++) parts.push(cyl(0.04, 0.05, 2.2, 5, 0, 0, -L / 2 + (i / n) * L, c, 0.5));
  for (const y of [0.15, 1.0, 2.15]) parts.push(box(0.025, 0.04, L, 0, y, 0, 0, c, 0.5));
  if (barbed) { parts.push(box(0.02, 0.02, L, 0.15, 2.35, 0, 0, [0.3, 0.28, 0.26], 0.5)); parts.push(box(0.02, 0.02, L, -0.15, 2.45, 0, 0, [0.3, 0.28, 0.26], 0.5)); }
  put(X, 'metal', parts, cx, 0.15, cz, rot);
  // malha: painel semitransparente
  const fg = new THREE.PlaneGeometry(L, 2.1); const fu = fg.attributes.uv;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) * L * 2, fu.getY(i) * 4.2);
  X.add('mesh', xform(prep(fg.translate(0, 1.15, 0).rotateY(Math.PI / 2)), cx, 0.15, cz, 0, rot, 0), cx, cz);
  col(X, cx, cz, 0.08, L / 2, rot, 2.3, 0, { noRay: true, fence: true });
}
function fenceRing(p, X) {
  const rng = X.rng; const h = (p.s || 60) / 2; const gaps = new Set();
  while (gaps.size < (p.gaps ?? 1)) gaps.add(rng.int(0, 3));
  const sides = [[[-h, -h], [h, -h]], [[h, -h], [h, h]], [[h, h], [-h, h]], [[-h, h], [-h, -h]]];
  sides.forEach(([a, b], k) => {
    const ax = p.x + a[0], az = p.z + a[1], bx = p.x + b[0], bz = p.z + b[1];
    if (gaps.has(k)) {
      const mx = (ax + bx) / 2, mz = (az + bz) / 2; const dx = (bx - ax), dz = (bz - az); const L = Math.hypot(dx, dz); const ux = dx / L, uz = dz / L;
      fenceLine(X, ax, az, mx - ux * 4, mz - uz * 4, p.barbed); fenceLine(X, mx + ux * 4, mz + uz * 4, bx, bz, p.barbed);
    } else if (rng.chance(0.25)) { // trecho derrubado
      const t = rng.range(0.2, 0.7); const L = Math.hypot(bx - ax, bz - az); const ux = (bx - ax) / L, uz = (bz - az) / L;
      fenceLine(X, ax, az, ax + ux * L * t, az + uz * L * t, p.barbed); fenceLine(X, ax + ux * (L * t + 6), az + uz * (L * t + 6), bx, bz, p.barbed);
    } else fenceLine(X, ax, az, bx, bz, p.barbed);
  });
}
function container(p, X) {
  const rng = X.rng; const L = p.long ? 12.2 : 6.06; const c = CONT[p.color ?? rng.int(0, 5)];
  for (let k = 0; k < (p.stack || 1); k++) {
    const r = p.rot + (k ? rng.range(-0.15, 0.15) : 0); const off = k ? rng.range(-0.4, 0.4) : 0;
    const g = box(2.44, 2.59, L, off, k * 2.6, 0, 0, sc(CONT[(p.color + k * 2) % 6] || c, rng.range(0.85, 1.05)), 0.25);
    put(X, 'corr', [g], p.x, 0, p.z, r);
  }
  col(X, p.x, p.z, 1.25, L / 2, p.rot, 2.6 * (p.stack || 1));
}
function forklift(p, X) {
  const parts = [box(1.2, 1.2, 2.2, 0, 0.3, 0, 0, [0.85, 0.6, 0.1], 0.5), box(1.1, 0.06, 1.2, 0, 2.2, -0.3, 0, [0.2, 0.2, 0.2], 0.5), box(0.1, 2.6, 0.1, 0.45, 0, 1.2, 0, [0.25, 0.25, 0.25], 0.5), box(0.1, 2.6, 0.1, -0.45, 0, 1.2, 0, [0.25, 0.25, 0.25], 0.5), box(1.0, 0.06, 1.1, 0, 0.15, 1.8, 0, [0.3, 0.3, 0.3], 0.5)];
  wheels(parts, 1.3, [-0.7, 0.7], 0.3, 0.3);
  put(X, 'metal', parts, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 0.7, 1.3, p.rot, 2.2);
}
function chimney(p, X) {
  const h = p.h || 30; const parts = [cyl(1.1, 1.8, h, 12, 0, 0, 0, [0.62, 0.38, 0.3], 0.3), cyl(1.25, 1.25, 1.2, 12, 0, h - 1.2, 0, [0.5, 0.3, 0.24], 0.3)];
  put(X, 'concrete', parts, p.x, 0, p.z, 0);
  col(X, p.x, p.z, 1.5, 1.5, 0, h);
}
function storageTank(p, X) {
  const r = p.r || 6, h = p.h || 10;
  const parts = [cyl(r, r, h, 20, 0, 0, 0, [0.82, 0.82, 0.8], 0.15), cone(r * 1.02, r * 0.3, 20, 0, h, 0, [0.7, 0.7, 0.68]), box(0.5, h, 0.1, 0, 0, r + 0.05, 0, [0.4, 0.4, 0.4], 0.5)];
  put(X, 'corr', parts, p.x, 0, p.z, X.rng.range(0, 6));
  col(X, p.x, p.z, r * 0.88, r * 0.88, 0, h);
  col(X, p.x, p.z, r * 0.88, r * 0.88, Math.PI / 4, h);
}
function barrels(p, X) {
  const rng = X.rng; const parts = [];
  const n = rng.int(3, 6);
  for (let i = 0; i < n; i++) { const a = rng.range(0, 6.28), r = rng.range(0, 1.2); const c = rng.pick([[0.15, 0.25, 0.55], [0.6, 0.12, 0.08], [0.45, 0.3, 0.15], [0.25, 0.4, 0.2]]); parts.push(cyl(0.3, 0.3, 0.9, 10, Math.cos(a) * r, 0, Math.sin(a) * r, c, 0.5, rng.chance(0.15) ? { rz: Math.PI / 2 } : {})); }
  put(X, 'metal', parts, p.x, 0.15, p.z, 0);
  col(X, p.x, p.z, 1.3, 1.3, 0, 1);
}
function barrel(p, X) {
  put(X, 'metal', [cyl(0.32, 0.32, 0.95, 12, 0, 0, 0, [0.42, 0.25, 0.14], 0.5, { open: true })], p.x, 0.15, p.z, 0);
  col(X, p.x, p.z, 0.32, 0.32, 0, 1);
}
function hangar(p, X) {
  const w = p.w || 30, l = p.l || 44, r = w / 2; const rng = X.rng;
  const segs = 6; const parts = [];
  for (let i = 0; i < segs; i++) {
    if (p.broken && (i === 2 || (i === 4 && rng.chance(0.5)))) continue;
    const g = new THREE.CylinderGeometry(r, r, l / segs, 24, 1, true, -Math.PI / 2, Math.PI);
    prep(g, [0.62, 0.64, 0.6]); xform(g, 0, 0, -l / 2 + (i + 0.5) * (l / segs), Math.PI / 2, 0, 0);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * Math.PI * r * 0.25, uv.getY(k) * (l / segs) * 0.25);
    parts.push(g);
  }
  const back = new THREE.CircleGeometry(r, 24, 0, Math.PI); prep(back, [0.55, 0.57, 0.53]); xform(back, 0, 0, -l / 2, 0, 0, 0); parts.push(back);
  put(X, 'corr', parts, p.x, 0, p.z, p.rot);
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  for (const sx of [-1, 1]) col(X, p.x + c * sx * (r - 0.5), p.z - s * sx * (r - 0.5), 0.6, l / 2, p.rot, 4);
  col(X, p.x - s * (l / 2), p.z - c * (l / 2), r, 0.4, p.rot, r);
  col(X, p.x, p.z, r, l / 2, p.rot, r + 0.5, 6.5, { walk: false });
}
function watchtower(p, X) {
  const c = [0.45, 0.38, 0.28]; const parts = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(cyl(0.1, 0.12, 6, 5, sx * 1.3, 0, sz * 1.3, c, 0.5));
  parts.push(box(3.2, 0.2, 3.2, 0, 6, 0, 0, c, 0.4)); parts.push(box(3.2, 1.0, 0.1, 0, 6.2, 1.55, 0, c, 0.4)); parts.push(box(3.2, 1.0, 0.1, 0, 6.2, -1.55, 0, c, 0.4));
  parts.push(box(3.6, 0.15, 3.6, 0, 8.4, 0, 0, sc(c, 0.7), 0.4));
  put(X, 'wood', parts, p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 1.4, 1.4, p.rot, 0.5, 5.9);
}
function heliPad(p, X) {
  const w = [0.85, 0.85, 0.8]; const parts = [box(0.8, 0.02, 7, -2, 0, 0, 0, w, 1), box(0.8, 0.02, 7, 2, 0, 0, 0, w, 1), box(4, 0.02, 0.8, 0, 0, 0, 0, w, 1)];
  const ring = new THREE.RingGeometry(9, 9.8, 40); ring.rotateX(-Math.PI / 2); parts.push(prep(ring, w));
  put(X, 'plain', parts, p.x, 0.17, p.z, p.rot);
}
function flagpole(p, X) {
  put(X, 'metal', [cyl(0.06, 0.08, 9, 6, 0, 0, 0, [0.6, 0.6, 0.6], 0.5)], p.x, 0, p.z, 0);
  const f = new THREE.PlaneGeometry(2.4, 1.5, 6, 3); const pos = f.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 2.2) * 0.15);
  f.translate(1.2, 0, 0); prep(f, [0.2, 0.42, 0.18]); xform(f, p.x, 8, p.z, 0, 0.6, 0);
  X.add('fabric', f, p.x, p.z);
}
function station(p, X) {
  // Entrada do metrô: escada de concreto que desce num buraco de verdade no chão, com paredes inteiras
  // dos dois lados e no fundo, corrimão, piso de cima, cobertura e uma porta no fim da escada.
  const W = [0.7, 0.69, 0.66], WD = [0.6, 0.59, 0.57], STEP = [0.56, 0.55, 0.53], NOSE = [0.85, 0.7, 0.2], DARK = [0.03, 0.03, 0.035];
  const parts = [], met = [], gl = [], tl = []; const TL = [0.96, 0.96, 0.93]; const L = 0.15, D = -3.35, N = 15, run = 0.47; // topo, fundo, degraus
  const zTop = 4.5, zBot = zTop - N * run; // 4.5 → -2.55
  for (let i = 0; i < N; i++) { const y = L - (i + 1) * ((L - D) / N), z = zTop - (i + 0.5) * run;
    parts.push(box(5.6, y - D + 0.4, run + 0.02, 0, D - 0.4, z, 0, STEP, 0.5)); parts.push(box(5.6, 0.03, 0.06, 0, y - 0.015, z + run / 2 - 0.03, 0, NOSE, 1)); // degrau + faixa amarela
    col(X, p.x, p.z + z, 2.8, run / 2 + 0.01, 0, y, D - 1, { kind: 'ground' }); }
  parts.push(box(5.6, 0.4, zBot + 4.55, 0, D - 0.4, (zBot - 4.55) / 2, 0, STEP, 0.5)); col(X, p.x, p.z + (zBot - 4.55) / 2, 2.8, (zBot + 4.55) / 2, 0, D, D - 1, { kind: 'ground' }); // patamar
  // paredes (inteiras) dos lados e no fundo, do fundo até 1 m acima da rua
  for (const sd of [-1, 1]) { tl.push(box(0.4, L - D + 1.1, 9.5, sd * 3, D - 0.2, -0.05, 0, TL, 0.8)); parts.push(box(0.42, 0.35, 9.5, sd * 3, D - 0.2, -0.05, 0, WD, 0.5)); // rodapé col(X, p.x + sd * 3, p.z - 0.05, 0.2, 4.75, 0, L + 1.1, D - 1, { kind: 'wall' });
    parts.push(box(0.5, 0.08, 9.5, sd * 3, L + 0.9, -0.05, 0, WD, 0.5)); // beiral
    for (let z = -4.2; z <= 4.4; z += 1.4) met.push(box(0.05, 0.85, 0.05, sd * 2.78, 0, z, 0, [0.35, 0.37, 0.4], 1, { rx: 0 }));
    met.push(box(0.06, 0.06, 8.8, sd * 2.62, 0, 0, 0, [0.4, 0.42, 0.45], 1)); } // corrimão
  for (const sd of [-1, 1]) { const g = []; for (let i = 0; i <= N; i++) { const y = L - i * ((L - D) / N) + 0.9, z = zTop - i * run; g.push(box(0.05, 0.05, run + 0.04, sd * 2.6, y, z - run / 2, 0, [0.4, 0.42, 0.45], 1)); } met.push(...g);
    for (let i = 0; i <= N; i += 3) { const y = L - i * ((L - D) / N), z = zTop - i * run; met.push(box(0.04, 0.9, 0.04, sd * 2.6, y, z, 0, [0.35, 0.37, 0.4], 1)); } }
  tl.push(box(6.4, L - D + 3.4, 0.4, 0, D - 0.2, -4.75, 0, TL, 0.8)); col(X, p.x, p.z - 4.75, 3.2, 0.2, 0, L + 3.2, D - 1, { kind: 'wall' }); // parede do fundo
  // porta do fundo (o túnel para a estação), com moldura e placa
  parts.push(box(2.4, 2.5, 0.06, 0, D, -4.52, 0, DARK, 1)); parts.push(box(2.7, 0.15, 0.12, 0, D + 2.5, -4.5, 0, WD, 0.5));
  for (const sd of [-1, 1]) parts.push(box(0.15, 2.5, 0.12, sd * 1.27, D, -4.5, 0, WD, 0.5));
  gl.push(box(1.6, 0.35, 0.05, 0, D + 2.75, -4.5, 0, [0.2, 1.6, 0.5], 1)); // placa "saída" verde acesa
  for (let k = 0; k < 3; k++) gl.push(box(0.9, 0.05, 0.14, 0, L - 0.6 - k * 1.1, 2.5 - k * 2.6, 0, [2.4, 2.3, 2.0], 1)); // luzes no teto do poço
  // cobertura sobre a escada e colunas
  parts.push(box(6.8, 0.25, 9.8, 0, 3.0, -0.1, 0, [0.5, 0.52, 0.55], 0.25));
  for (const [x, z] of [[-3.1, 4.6], [3.1, 4.6]]) parts.push(box(0.25, 3, 0.25, x, L, z, 0, [0.5, 0.52, 0.55], 0.25));
  put(X, 'concrete', parts, p.x, 0, p.z, p.rot); put(X, 'tile', tl, p.x, 0, p.z, p.rot); put(X, 'metal', met, p.x, 0, p.z, p.rot); put(X, 'glow', gl, p.x, 0, p.z, p.rot);
  X.sign('METRÔ', p.x, 3.65, p.z + 4.95, p.rot, 3.2);
}
function campfire(p, X) {
  const parts = []; const rng = X.rng;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; parts.push(sphere(0.22, Math.cos(a) * 0.8, 0.05, Math.sin(a) * 0.8, [0.45, 0.43, 0.4], { ico: true, detail: 0 })); }
  put(X, 'concrete', parts, p.x, 0.15, p.z, 0);
  const logs = []; for (let i = 0; i < 4; i++) logs.push(cyl(0.08, 0.1, 1.3, 5, 0, 0.1, 0, [0.2, 0.15, 0.1], 0.5, { rz: Math.PI / 2 - 0.4, ry: i * 0.8 }));
  put(X, 'wood', logs, p.x, 0.15, p.z, 0);
}
function tent(p, X, med = false) {
  const s = p.s || 1; const w = 3.0 * s, h = 2.2 * s, l = 4 * s;
  const c = med ? [0.88, 0.88, 0.84] : X.rng.pick([[0.42, 0.45, 0.3], [0.25, 0.35, 0.55], [0.7, 0.45, 0.2], [0.55, 0.52, 0.45]]);
  const pos = [-w / 2, 0, -l / 2, w / 2, 0, -l / 2, 0, h, -l / 2, -w / 2, 0, l / 2, w / 2, 0, l / 2, 0, h, l / 2];
  // dois painéis inclinados + fundo
  const P = [];
  const quad = (a, b, c2, d) => { P.push(...a, ...b, ...c2, ...a, ...c2, ...d); };
  const v = (i) => pos.slice(i * 3, i * 3 + 3);
  quad(v(0), v(3), v(5), v(2)); quad(v(4), v(1), v(2), v(5));
  P.push(...v(0), ...v(2), ...v(1));
  const uv = []; for (let i = 0; i < P.length / 3; i++) uv.push(P[i * 3] * 0.3 + P[i * 3 + 2] * 0.3, P[i * 3 + 1] * 0.3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); prep(g, c);
  put(X, 'fabric', [g], p.x, 0.15, p.z, p.rot);
  if (med) {
    const cr = [box(0.15, 0.9, 0.9, 0, 0.9, 0, 0, [0.8, 0.08, 0.06], 1), box(0.15, 0.3, 0.9, 0, 1.2, 0, Math.PI / 2, [0.8, 0.08, 0.06], 1)];
    put(X, 'plain', cr, p.x + Math.cos(p.rot) * (w * 0.26), 0.2, p.z - Math.sin(p.rot) * (w * 0.26), p.rot, 0, 0);
  }
  col(X, p.x, p.z, w * 0.45, l * 0.5, p.rot, h);
}
function table(p, X, kind) {
  const parts = [box(2.0, 0.08, 1.0, 0, 0.8, 0, 0, [0.55, 0.45, 0.32], 0.5)];
  for (const sx of [-0.9, 0.9]) for (const sz of [-0.4, 0.4]) parts.push(box(0.07, 0.8, 0.07, sx, 0, sz, 0, [0.3, 0.25, 0.2], 0.5));
  put(X, 'wood', parts, p.x, 0.15, p.z, p.rot);
  if (kind === 'radio') {
    const r = [box(0.8, 0.45, 0.45, -0.4, 0.88, 0, 0, [0.15, 0.16, 0.15], 0.5), box(0.5, 0.3, 0.4, 0.4, 0.88, 0.1, 0, [0.25, 0.26, 0.22], 0.5), cyl(0.015, 0.015, 1.6, 4, 0.7, 0.88, -0.3, [0.3, 0.3, 0.3], 1)];
    put(X, 'metal', r, p.x, 0.15, p.z, p.rot);
    X.add('glow', xform(merge([box(0.06, 0.06, 0.02, -0.55, 1.1, 0.23, 0, [0.2, 3, 0.4], 1), box(0.06, 0.06, 0.02, -0.4, 1.1, 0.23, 0, [3, 0.4, 0.1], 1)]), p.x, 0.15, p.z, 0, p.rot, 0), p.x, p.z);
  } else {
    const it = [box(0.5, 0.3, 0.4, -0.5, 0.88, 0, 0.3, [0.6, 0.5, 0.35], 0.5), cyl(0.06, 0.06, 0.15, 6, 0.3, 0.88, 0.1, [0.6, 0.6, 0.62], 1), cyl(0.06, 0.06, 0.15, 6, 0.45, 0.88, -0.1, [0.7, 0.3, 0.2], 1)];
    put(X, 'plain', it, p.x, 0.15, p.z, p.rot);
  }
  col(X, p.x, p.z, 1.0, 0.5, p.rot, 0.9);
}
function stall(p, X) {
  table({ ...p }, X);
  const parts = []; for (const sx of [-1.1, 1.1]) for (const sz of [-0.6, 0.6]) parts.push(cyl(0.04, 0.04, 2.4, 5, sx, 0, sz, [0.4, 0.4, 0.4], 0.5));
  put(X, 'metal', parts, p.x, 0.15, p.z, p.rot);
  put(X, 'fabric', [box(2.6, 0.05, 1.7, 0, 2.45, 0, 0, [0.7, 0.3, 0.15], 0.4, { rx: 0.12 })], p.x, 0.15, p.z, p.rot);
  const cr = []; for (let i = 0; i < 3; i++) cr.push(box(0.7, 0.5, 0.6, -0.8 + i * 0.8, 0, 1.1, 0, [0.6, 0.5, 0.35], 0.5));
  put(X, 'wood', cr, p.x, 0.15, p.z, p.rot);
}
function campwall(p, X) {
  const rng = X.rng; const h = (p.s || 64) / 2;
  const segs = [];
  // lados N e S completos, L e O com abertura central (entradas)
  segs.push([-h, -h, h, -h], [-h, h, h, h], [-h, -h, -h, -6], [-h, 6, -h, h], [h, -h, h, -6], [h, 6, h, h]);
  for (const [ax, az, bx, bz] of segs) {
    const L = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.round(L / 7));
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const x0 = p.x + ax + (bx - ax) * t0, z0 = p.z + az + (bz - az) * t0, x1 = p.x + ax + (bx - ax) * t1, z1 = p.z + az + (bz - az) * t1;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rot = Math.atan2(x1 - x0, z1 - z0);
      const k = rng.next();
      if (k < 0.35) sandbags({ x: cx, z: cz, rot: rot + Math.PI / 2, len: L / n }, X);
      else if (k < 0.55) car({ x: cx, z: cz, rot, burned: true, color: 0 }, X);
      else if (k < 0.8) { // chapas metálicas
        const g = box(0.12, 2.4, L / n, 0, 0, 0, 0, sc([0.55, 0.5, 0.45], rng.range(0.7, 1.1)), 0.25, { rz: rng.range(-0.06, 0.06) });
        put(X, 'corr', [g], cx, 0.15, cz, rot); col(X, cx, cz, 0.15, L / n / 2, rot, 2.4);
      } else barrier({ x: cx, z: cz, rot: rot + Math.PI / 2, len: L / n }, X);
    }
  }
}
function court(p, X) {
  const w = [0.85, 0.85, 0.8]; const parts = [box(26, 0.02, 0.15, 0, 0, -7, 0, w, 1), box(26, 0.02, 0.15, 0, 0, 7, 0, w, 1), box(0.15, 0.02, 14, -13, 0, 0, 0, w, 1), box(0.15, 0.02, 14, 13, 0, 0, 0, w, 1), box(0.15, 0.02, 14, 0, 0, 0, 0, w, 1)];
  put(X, 'plain', parts, p.x, 0.17, p.z, p.rot);
  for (const s of [-1, 1]) { put(X, 'metal', [cyl(0.08, 0.08, 3.2, 6, 0, 0, 0, [0.4, 0.4, 0.4], 0.5), box(1.8, 1.1, 0.06, 0, 3, 0.25 * -s, 0, [0.9, 0.9, 0.9], 0.5)], p.x + s * 14.2, 0, p.z, Math.PI / 2 * s); col(X, p.x + s * 14.2, p.z, 0.15, 0.15, 0, 3); }
}
function radioTower(p, X) {
  const h = p.h || 60; const c = [0.75, 0.2, 0.12], w = [0.85, 0.85, 0.82]; const parts = [];
  const b0 = 4.2, b1 = 0.7;
  const at = (y) => b0 + (b1 - b0) * (y / h);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const g = cyl(0.12, 0.2, h * 1.003, 5, 0, 0, 0, c, 0.5);
    const lean = Math.atan2(b0 - b1, h);
    xform(g, 0, 0, 0, sz * -lean, 0, sx * lean); xform(g, sx * b0, 0, sz * b0); parts.push(g);
  }
  for (let y = 5; y < h; y += 5) {
    const a = at(y); const col2 = (y / 5) % 2 ? c : w;
    for (let k = 0; k < 4; k++) { const ang = k * Math.PI / 2; const g = box(0.08, 0.08, a * 2, Math.sin(ang) * a, y, Math.cos(ang) * a, ang + Math.PI / 2, col2, 0.5); parts.push(g); }
    for (let k = 0; k < 4; k++) { const ang = k * Math.PI / 2; const a2 = at(y - 2.5); const L = Math.hypot(a * 2, 5); const g = box(0.05, 0.05, L, 0, 0, 0, 0, col2, 0.5, { rx: Math.atan2(5, a * 2) }); xform(g, 0, 0, 0, 0, ang + Math.PI / 2, 0); xform(g, Math.sin(ang) * (a + a2) / 2, y - 2.5, Math.cos(ang) * (a + a2) / 2); parts.push(g); }
  }
  parts.push(cyl(0.08, 0.1, 10, 5, 0, h, 0, w, 0.5));
  parts.push(cyl(1.4, 1.4, 0.3, 14, 1.0, h - 8, 0, w, 0.5, { rz: Math.PI / 2 }));
  put(X, 'metal', parts, p.x, 0, p.z, 0);
  X.add('glow', sphere(0.35, p.x, h + 10.2, p.z, [6, 0.3, 0.2]), p.x, p.z);
  X.add('glow', sphere(0.25, p.x + 0.7, h - 20, p.z, [6, 0.3, 0.2]), p.x, p.z);
  // Cabine de controle
  put(X, 'concrete', [box(4, 3, 3.4, 0, 0, 0, 0, [0.7, 0.7, 0.66], 0.25), box(4.4, 0.25, 3.8, 0, 3, 0, 0, [0.55, 0.55, 0.52], 0.25)], p.x + 6.5, 0.15, p.z, 0);
  put(X, 'metal', [box(0.6, 1.4, 1.2, 0, 0, 0, 0, [0.25, 0.27, 0.25], 0.5)], p.x + 4.2, 0.15, p.z, 0);
  X.add('glow', box(0.05, 0.4, 0.8, p.x + 3.88, 1.0, p.z, 0, [0.3, 2.5, 1.5], 1), p.x, p.z);
  col(X, p.x + 6.5, p.z, 2, 1.7, 0, 3.2); col(X, p.x + 4.2, p.z, 0.3, 0.6, 0, 1.6);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) col(X, p.x + sx * b0, p.z + sz * b0, 0.35, 0.35, 0, 6);
  X.sign('TORRE DE RÁDIO', p.x + 6.5, 3.5, p.z + 1.75, 0, 2.6);
}
function bunker(p, X) {
  const c = [0.6, 0.6, 0.57];
  // Corpo principal com abertura frontal (porta em +z)
  const parts = [
    box(24, 6, 2, 0, 0, -9, 0, c, 0.25), box(2, 6, 18, -11, 0, 0, 0, c, 0.25), box(2, 6, 18, 11, 0, 0, 0, c, 0.25),
    box(9.5, 6, 2, -7.25, 0, 9, 0, c, 0.25), box(9.5, 6, 2, 7.25, 0, 9, 0, c, 0.25), box(5, 2.4, 2, 0, 3.6, 9, 0, c, 0.25),
    box(24, 1.2, 20, 0, 6, 0, 0, sc(c, 0.9), 0.25),
    box(26, 1.5, 3, 0, 0, 11, 0, sc(c, 0.85), 0.25, { rx: -0.5 }),
    box(20, 0.15, 16, 0, 0.0, 0, 0, [0.45, 0.45, 0.43], 0.25),
    box(6, 3.6, 0.3, 0, 0, -4, 0, sc(c, 0.85), 0.25),
  ];
  put(X, 'concrete', parts, p.x, 0.15, p.z, 0);
  for (const [x, z, hx, hz] of [[0, -9, 12, 1], [-11, 0, 1, 9], [11, 0, 1, 9], [-7.25, 9, 4.75, 1], [7.25, 9, 4.75, 1], [0, -4, 3, 0.15]]) col(X, p.x + x, p.z + z, hx, hz, 0, 6.3);
  col(X, p.x, p.z + 9, 2.5, 1, 0, 6.3, 3.75);
  col(X, p.x, p.z, 12, 10, 0, 7.4, 6.2);
  X.sign('BUNKER 7', p.x, 4.6, p.z + 10.05, 0, 3);
  // Faixas de alerta
  put(X, 'plain', [box(5.2, 0.3, 0.05, 0, 3.3, 10.02, 0, [0.85, 0.65, 0.05], 1)], p.x, 0.15, p.z, 0);
  // Luzes internas
  X.add('glow', box(0.8, 0.08, 0.3, p.x - 5, 5.85, p.z - 2, 0, [2.5, 2.2, 1.6], 1), p.x, p.z);
  X.add('glow', box(0.8, 0.08, 0.3, p.x + 5, 5.85, p.z + 3, 0, [2.5, 2.2, 1.6], 1), p.x, p.z);
}
function crane(p, X) {
  const c = [0.85, 0.6, 0.1]; const parts = [];
  for (const sx of [-5, 5]) for (const sz of [-3, 3]) parts.push(box(0.6, 22, 0.6, sx, 0, sz, 0, c, 0.3));
  parts.push(box(11, 1.6, 7, 0, 22, 0, 0, c, 0.3)); parts.push(box(2, 1.4, 40, 0, 22.2, 14, 0, c, 0.3)); parts.push(box(3, 2.5, 3, 0, 19.5, 0, 0, [0.3, 0.3, 0.3], 0.3));
  put(X, 'metal', parts, p.x, 0, p.z, p.rot);
  for (const sx of [-5, 5]) for (const sz of [-3, 3]) col(X, p.x + sx, p.z + sz, 0.4, 0.4, 0, 22);
}
function boat(p, X) {
  const c = X.rng.pick([[0.8, 0.8, 0.78], [0.6, 0.15, 0.1], [0.15, 0.25, 0.45]]);
  const parts = [box(3.5, 2.2, 12, 0, 0, 0, 0, c, 0.25), cone(1.75, 3, 4, 0, 0, 7.4, c, { rx: Math.PI / 2, sx: 1, sz: 0.8 }), box(2.6, 2.2, 4, 0, 2.2, -2.5, 0, [0.85, 0.85, 0.82], 0.25)];
  if (p.small) { // barquinho de pesca amarrado: casco de madeira, bancos e motor
    const hull = [box(1.8, 0.7, 4.6, 0, 0, 0, 0, [0.78, 0.76, 0.7], 0.45), cone(0.9, 1.3, 4, 0, 0.0, 2.95, [0.78, 0.76, 0.7], { rx: Math.PI / 2, sx: 1, sz: 0.55 }), box(1.84, 0.12, 4.64, 0, 0.62, 0, 0, [0.2, 0.35, 0.55], 0.4)];
    const inner = [box(1.5, 0.05, 4.2, 0, 0.32, 0, 0, [0.42, 0.32, 0.22], 0.6), box(1.5, 0.08, 0.3, 0, 0.5, 0.8, 0, [0.45, 0.34, 0.22], 0.6), box(1.5, 0.08, 0.3, 0, 0.5, -1.1, 0, [0.45, 0.34, 0.22], 0.6)];
    const mot = [box(0.35, 0.5, 0.4, 0, 0.55, -2.45, 0, [0.15, 0.15, 0.16], 0.4), cyl(0.04, 0.04, 0.6, 6, 0, 0.0, -2.5, [0.3, 0.3, 0.3], 0.4)];
    put(X, 'wood', [...hull, ...inner], p.x, -1.45, p.z, p.rot); put(X, 'metal', mot, p.x, -1.45, p.z, p.rot);
    if (p.drive) { // lancha que dá para pilotar: console com volante, para-brisa e faixa
      put(X, 'metal', [box(0.6, 0.55, 0.4, 0, 0.6, 0.35, 0, [0.85, 0.85, 0.82], 0.4), cyl(0.14, 0.14, 0.03, 12, 0, 0.98, 0.28, [0.1, 0.1, 0.1], 0.4, { rx: 1.1 }), cyl(0.02, 0.02, 0.2, 6, 0, 0.9, 0.3, [0.2, 0.2, 0.2], 0.4, { rx: 1.1 }), box(1.84, 0.1, 4.64, 0, 0.5, 0, 0, [0.85, 0.2, 0.12], 0.35)], p.x, -1.45, p.z, p.rot);
      put(X, 'carglass', [box(1.4, 0.4, 0.04, 0, 1.05, 0.62, 0, [0.6, 0.7, 0.75], 0.3, { rx: -0.35 })], p.x, -1.45, p.z, p.rot);
      return;
    }
    put(X, 'plain', [cyl(0.015, 0.015, 7, 4, 0, 0, 0, [0.85, 0.82, 0.7], 1, { rz: 1.25 })], p.x - 2.6, -0.8, p.z + 1.5, p.rot); // corda até o píer
    return;
  }
  const y = p.sunk ? seabedY(p.x, p.z) + 1.0 : -1.4;
  put(X, 'metal', parts, p.x, y, p.z, p.rot, p.sunk ? 0.18 : 0, p.sunk ? 0.25 : 0);
  if (p.deck) { // barco boiando: dá para subir no convés (tábuas, grade, cabine com porta) e revistar
    const sn = Math.sin(p.rot), cs = Math.cos(p.rot); const at = (lx, lz) => [p.x + lx * cs + lz * sn, p.z - lx * sn + lz * cs];
    put(X, 'wood', [box(3.3, 0.06, 11.6, 0, 2.2, 0.2, 0, [0.5, 0.4, 0.3], 0.5)], p.x, y, p.z, p.rot);
    put(X, 'metal', [box(0.06, 0.6, 11, 1.7, 2.2, 0.3, 0, [0.6, 0.6, 0.58], 0.5), box(0.06, 0.6, 11, -1.7, 2.2, 0.3, 0, [0.6, 0.6, 0.58], 0.5), box(1.2, 1.9, 0.05, 0, 2.25, -0.45, 0, [0.12, 0.12, 0.12], 0.5)], p.x, y, p.z, p.rot);
    if (p.named) put(X, 'plain', [box(0.03, 0.4, 3.2, 1.77, 1.3, 1.2, 0, [0.95, 0.95, 0.9], 0.5), box(0.03, 0.4, 3.2, -1.77, 1.3, 1.2, 0, [0.95, 0.95, 0.9], 0.5), box(0.035, 0.12, 2.6, 1.78, 1.45, 1.2, 0, [0.15, 0.25, 0.6], 0.5), box(0.035, 0.12, 2.6, -1.78, 1.45, 1.2, 0, [0.15, 0.25, 0.6], 0.5)], p.x, y, p.z, p.rot); // faixa com o nome
    X.col({ x: p.x, z: p.z, hx: 1.75, hz: 6, rot: p.rot, y0: -3.5, y1: y + 2.2, kind: 'ground' });
    for (const s of [-1, 1]) { const [cx, cz] = at(s * 1.7, 0.3); X.col({ x: cx, z: cz, hx: 0.08, hz: 5.5, rot: p.rot, y0: y + 2.2, y1: y + 2.8, kind: 'prop' }); }
    { const [cx, cz] = at(0, -4.5); X.col({ x: cx, z: cz, hx: 1.3, hz: 0.1, rot: p.rot, y0: y + 2.2, y1: y + 4.4, kind: 'prop' }); } // fundo da cabine
    for (const s of [-1, 1]) { const [cx, cz] = at(s * 1.3, -2.5); X.col({ x: cx, z: cz, hx: 0.1, hz: 2, rot: p.rot, y0: y + 2.2, y1: y + 4.4, kind: 'prop' }); }
    for (const s of [-1, 1]) { const [cx, cz] = at(s * 0.95, -0.5); X.col({ x: cx, z: cz, hx: 0.35, hz: 0.1, rot: p.rot, y0: y + 2.2, y1: y + 4.4, kind: 'prop' }); } // frente com porta
  }
}
// ---------- ponto de pesca: píer comprido, ponta em T com cabana, varas, baldes, boias e escada para o mar ----------
function fishPier(p, X) {
  const rng = X.rng, W = [0.52, 0.43, 0.32], Wd = [0.36, 0.29, 0.21], R = [0.3, 0.31, 0.3];
  const deck = [box(6, 0.3, 55, 0, -0.1, -1.5, 0, W, 0.6), box(18, 0.3, 10, 0, -0.1, 31, 0, W, 0.6)];
  for (let z = -28.5; z < 26; z += 1.1) deck.push(box(6.02, 0.012, 0.05, 0, 0.2, z, 0, Wd, 0.9)); // vãos entre as tábuas
  for (let x = -8.5; x < 9; x += 1.1) deck.push(box(0.05, 0.012, 10.02, x, 0.2, 31, 0, Wd, 0.9));
  if (rng.chance(1)) deck.push(box(1.1, 0.02, 1.0, rng.range(-2, 2), 0.2, rng.range(-20, 15), rng.range(0, 1), [0.24, 0.2, 0.15], 1)); // tábua manchada
  const piles = [];
  for (let z = -28; z <= 24; z += 4) for (const sx of [-2.8, 2.8]) piles.push(cyl(0.18, 0.22, 5.4, 7, sx, -5.2, z, Wd, 0.7));
  for (const [sx, sz] of [[-8.6, 26.5], [8.6, 26.5], [-8.6, 35.6], [8.6, 35.6], [-4, 35.6], [4, 35.6], [-4, 26.5], [4, 26.5]]) piles.push(cyl(0.2, 0.24, 5.6, 7, sx, -5.4, sz, Wd, 0.7));
  for (let z = -28; z <= 24; z += 8) piles.push(box(5.8, 0.18, 0.18, 0, -0.7, z, 0, Wd, 0.7)); // travessas
  put(X, 'wood', [...deck, ...piles], p.x, 0, p.z, 0);
  X.col({ x: p.x, z: p.z - 1.5, hx: 3, hz: 27.5, rot: 0, y0: -4, y1: 0.2, kind: 'ground' });
  X.col({ x: p.x, z: p.z + 31, hx: 9, hz: 5, rot: 0, y0: -4, y1: 0.2, kind: 'ground' });
  // guarda-corpo (com aberturas para pescar e para a escada)
  const rails = [];
  const railX = (x, z0, z1) => { for (let z = z0; z <= z1 + 0.01; z += 2.2) rails.push(box(0.09, 1.0, 0.09, x, 0.2, z, 0, Wd, 0.6)); rails.push(box(0.08, 0.08, z1 - z0, x, 1.12, (z0 + z1) / 2, 0, Wd, 0.6), box(0.05, 0.05, z1 - z0, x, 0.66, (z0 + z1) / 2, 0, Wd, 0.6)); X.col({ x: p.x + x, z: p.z + (z0 + z1) / 2, hx: 0.1, hz: (z1 - z0) / 2, rot: 0, y0: 0, y1: 1.3, kind: 'prop' }); };
  const railZ = (z, x0, x1) => { for (let x = x0; x <= x1 + 0.01; x += 2.2) rails.push(box(0.09, 1.0, 0.09, x, 0.2, z, 0, Wd, 0.6)); rails.push(box(x1 - x0, 0.08, 0.08, (x0 + x1) / 2, 1.12, z, 0, Wd, 0.6), box(x1 - x0, 0.05, 0.05, (x0 + x1) / 2, 0.66, z, 0, Wd, 0.6)); X.col({ x: p.x + (x0 + x1) / 2, z: p.z + z, hx: (x1 - x0) / 2, hz: 0.1, rot: 0, y0: 0, y1: 1.3, kind: 'prop' }); };
  railX(-2.95, -28.5, 26); railX(2.95, -28.5, 26);
  railX(-8.95, 26.1, 27.8); railX(-8.95, 30.2, 35.9); railX(8.95, 26.1, 27.8); railX(8.95, 30.2, 35.9);
  railZ(26.1, -8.95, -2.95); railZ(26.1, 2.95, 8.95);
  railZ(35.9, -8.95, -7.1); railZ(35.9, -4.9, 4.9); railZ(35.9, 7.1, 8.95);
  put(X, 'wood', rails, p.x, 0, p.z, 0);
  // escada de metal descendo para o mar (no canto do T)
  const lad = [];
  for (const s of [-0.35, 0.35]) lad.push(cyl(0.03, 0.03, 4.4, 6, -8.4 + s, -3.4, 36.05, [0.55, 0.55, 0.52], 0.4));
  for (let k = 0; k < 9; k++) lad.push(cyl(0.022, 0.022, 0.7, 6, -8.4, -3.0 + k * 0.42, 36.05, [0.55, 0.55, 0.52], 0.4, { rz: Math.PI / 2 }));
  for (const s of [-0.35, 0.35]) lad.push(cyl(0.03, 0.03, 0.9, 6, -8.4 + s, 0.2, 35.95, [0.55, 0.55, 0.52], 0.4, { rx: -0.25 }));
  put(X, 'metal', lad, p.x, 0, p.z, 0);
  // cabana de pesca: 6 x 5 m, porta virada para o píer, janelas, telhado de zinco
  const hx = 3, hz0 = 30.4, hz1 = 35.4, H = 2.6, plank = [0.46, 0.33, 0.24], plank2 = [0.4, 0.29, 0.21];
  const hut = [];
  hut.push(box(6, H, 0.12, 0, 0.2, hz1, 0, plank, 0.7)); // fundo
  for (const sx of [-1, 1]) { hut.push(box(0.12, 0.9, 5, sx * hx, 0.2, (hz0 + hz1) / 2, 0, plank, 0.7), box(0.12, 0.6, 5, sx * hx, 2.2, (hz0 + hz1) / 2, 0, plank, 0.7), box(0.12, 1.1, 1.6, sx * hx, 1.1, hz0 + 0.8, 0, plank, 0.7), box(0.12, 1.1, 1.6, sx * hx, 1.1, hz1 - 0.8, 0, plank, 0.7)); } // laterais com janela
  hut.push(box(2.3, H, 0.12, -1.85, 0.2, hz0, 0, plank, 0.7), box(2.3, H, 0.12, 1.85, 0.2, hz0, 0, plank, 0.7), box(1.4, 0.55, 0.12, 0, 2.25, hz0, 0, plank, 0.7)); // frente com porta
  for (let x = -2.9; x < 3; x += 0.32) hut.push(box(0.025, H, 0.13, x, 0.2, hz1 + 0.005, 0, plank2, 0.9)); // ripas
  hut.push(box(1.5, 0.1, 0.16, 0, 2.2, hz0, 0, plank2, 0.7), box(0.1, 2.0, 0.16, -0.72, 0.2, hz0, 0, plank2, 0.7), box(0.1, 2.0, 0.16, 0.72, 0.2, hz0, 0, plank2, 0.7)); // batente
  const roof = [box(6.8, 0.06, 3.0, 0, H + 0.2, hz0 + 1.25, 0, [0.5, 0.48, 0.44], 0.35, { rx: 0.32 }), box(6.8, 0.06, 3.0, 0, H + 0.2, hz1 - 1.25, 0, [0.48, 0.46, 0.42], 0.35, { rx: -0.32 })];
  for (let x = -3.3; x < 3.4; x += 0.4) roof.push(box(0.03, 0.03, 3.0, x, H + 0.26, hz0 + 1.25, 0, [0.42, 0.4, 0.37], 0.35, { rx: 0.32 }), box(0.03, 0.03, 3.0, x, H + 0.26, hz1 - 1.25, 0, [0.42, 0.4, 0.37], 0.35, { rx: -0.32 }));
  roof.push(box(1.1, 0.4, 0.02, -1.4, H + 0.5, hz0 + 0.3, 0, [0.55, 0.25, 0.12], 0.7, { rx: 0.32 })); // ferrugem
  put(X, 'wood', hut, p.x, 0, p.z, 0); put(X, 'metal', roof, p.x, 0, p.z, 0);
  put(X, 'carglass', [box(0.02, 1.0, 1.7, -hx, 1.1, (hz0 + hz1) / 2, 0, [0.5, 0.6, 0.62], 0.1), box(0.02, 1.0, 1.7, hx, 1.1, (hz0 + hz1) / 2, 0, [0.5, 0.6, 0.62], 0.1)], p.x, 0, p.z, 0);
  X.col({ x: p.x, z: p.z + hz1, hx: 3, hz: 0.1, rot: 0, y0: 0.2, y1: H + 0.2, kind: 'prop' });
  for (const sx of [-1, 1]) X.col({ x: p.x + sx * hx, z: p.z + (hz0 + hz1) / 2, hx: 0.1, hz: 2.5, rot: 0, y0: 0.2, y1: H + 0.2, kind: 'prop' });
  for (const sx of [-1, 1]) X.col({ x: p.x + sx * 1.85, z: p.z + hz0, hx: 1.15, hz: 0.1, rot: 0, y0: 0.2, y1: H + 0.2, kind: 'prop' });
  X.col({ x: p.x, z: p.z + (hz0 + hz1) / 2, hx: 3, hz: 2.5, rot: 0, y0: H + 0.25, y1: H + 0.8, kind: 'ceil', noRay: true, walk: false });
  // dentro: mesa, banquinho, prateleira com potes, rede pendurada, lampião e anzóis na parede
  const inside = [box(1.4, 0.06, 0.8, -1.6, 0.95, 33.6, 0, plank2, 0.6), box(0.06, 0.75, 0.06, -2.2, 0.2, 33.3, 0, plank2, 0.6), box(0.06, 0.75, 0.06, -1.0, 0.2, 33.3, 0, plank2, 0.6), box(0.06, 0.75, 0.06, -2.2, 0.2, 33.9, 0, plank2, 0.6), box(0.06, 0.75, 0.06, -1.0, 0.2, 33.9, 0, plank2, 0.6),
    box(0.4, 0.04, 0.4, -1.5, 0.62, 32.6, 0, plank2, 0.6), cyl(0.025, 0.025, 0.42, 5, -1.5, 0.2, 32.6, plank2, 0.6),
    box(2.4, 0.05, 0.35, 0.4, 1.6, hz1 - 0.25, 0, plank2, 0.6), box(2.4, 0.05, 0.35, 0.4, 1.1, hz1 - 0.25, 0, plank2, 0.6)];
  put(X, 'wood', inside, p.x, 0, p.z, 0);
  const jars = []; for (let k = 0; k < 7; k++) jars.push(cyl(0.06, 0.06, 0.16 + rng.range(0, 0.08), 7, -0.6 + k * 0.33, 1.65, hz1 - 0.25, rng.pick([[0.55, 0.45, 0.2], [0.3, 0.45, 0.35], [0.7, 0.7, 0.66]]), 0.3));
  jars.push(box(0.5, 0.25, 0.3, 0.9, 1.15, hz1 - 0.25, 0, [0.2, 0.35, 0.55], 0.5), box(0.35, 0.2, 0.25, -0.2, 1.15, hz1 - 0.25, 0, [0.75, 0.2, 0.12], 0.5)); // caixas de anzol
  put(X, 'plain', jars, p.x, 0, p.z, 0);
  const net = []; for (let k = 0; k < 9; k++) net.push(box(0.012, 1.4, 0.012, 2.92, 0.9, 31.2 + k * 0.17, 0, [0.35, 0.38, 0.3], 1)); for (let k = 0; k < 8; k++) net.push(box(0.012, 0.012, 1.4, 2.92, 1.0 + k * 0.17, 31.9, 0, [0.35, 0.38, 0.3], 1));
  put(X, 'plain', net, p.x, 0, p.z, 0);
  put(X, 'glow', [box(0.14, 0.2, 0.14, -1.6, 1.01, 33.6, 0, [1.0, 0.75, 0.35], 1)], p.x, 0, p.z, 0); // lampião
  // pontos de pesca: suporte com vara apontando para o mar, linha, balde e caixa térmica
  for (const [sx, sz, dir] of [[-8.6, 29, -1], [8.6, 29, 1]]) {
    const r = []; r.push(cyl(0.05, 0.05, 0.5, 6, sx, 0.75, sz, [0.25, 0.25, 0.26], 0.4));
    r.push(cyl(0.012, 0.025, 3.2, 6, sx + dir * 1.15, 0.95, sz, [0.12, 0.12, 0.13], 0.3, { rz: -dir * 1.05 }));
    r.push(cyl(0.004, 0.004, 3.2, 3, sx + dir * 2.55, -1.25, sz, [0.85, 0.85, 0.8], 1));
    put(X, 'metal', r, p.x, 0, p.z, 0);
    put(X, 'plain', [cyl(0.2, 0.17, 0.35, 10, sx - dir * 0.8, 0.2, sz + 1.0, rng.pick([[0.75, 0.3, 0.1], [0.2, 0.35, 0.6]]), 0.5), box(0.6, 0.38, 0.4, sx - dir * 0.7, 0.2, sz - 1.3, 0, [0.92, 0.92, 0.9], 0.4), box(0.62, 0.08, 0.42, sx - dir * 0.7, 0.58, sz - 1.3, 0, [0.2, 0.45, 0.7], 0.4)], p.x, 0, p.z, 0);
    put(X, 'glow', [sphere(0.05, sx + dir * 2.55, -1.22, sz, [1, 0.35, 0.2])], p.x, 0, p.z, 0); // boia da linha
  }
  // boia salva-vidas presa no guarda-corpo e postes de luz
  const ring = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ring.push(box(0.18, 0.12, 0.1, Math.cos(a) * 0.3, 0.75 + Math.sin(a) * 0.3, 0, a, k % 2 ? [0.95, 0.95, 0.92] : [0.9, 0.25, 0.12], 0.5, { rz: a })); }
  put(X, 'plain', ring, p.x - 3.05, 0, p.z + 5, Math.PI / 2);
  for (const z of [-15, 10]) { put(X, 'metal', [cyl(0.05, 0.06, 3.2, 6, 2.85, 0.2, z, [0.25, 0.26, 0.27], 0.4), box(0.5, 0.05, 0.05, 2.6, 3.4, z, 0, [0.25, 0.26, 0.27], 0.4)], p.x, 0, p.z, 0); put(X, 'glow', [box(0.2, 0.15, 0.2, 2.4, 3.25, z, 0, [1, 0.85, 0.6], 1)], p.x, 0, p.z, 0); }
  // boias de marcação flutuando em volta
  const buoys = []; for (let k = 0; k < 5; k++) { const bx = rng.range(-22, 22), bz = rng.range(10, 60); if (Math.abs(bx) < 11) continue; buoys.push(sphere(0.35, bx, -1.25, bz, k % 2 ? [0.9, 0.3, 0.1] : [0.95, 0.85, 0.2]), cyl(0.04, 0.04, 0.9, 5, bx, -1.0, bz, [0.3, 0.3, 0.3], 0.5)); }
  put(X, 'plain', buoys, p.x, 0, p.z, 0);
}
function pier(p, X) {
  const parts = [box(8, 0.3, 46, 0, -0.1, 0, 0, [0.5, 0.42, 0.32], 0.5)];
  for (let z = -22; z <= 22; z += 4) for (const sx of [-3.6, 3.6]) parts.push(cyl(0.2, 0.2, 3, 6, sx, -3, z, [0.35, 0.3, 0.25], 0.5));
  put(X, 'wood', parts, p.x, 0, p.z, 0);
  const rails = [];
  for (const sx of [-3.9, 3.9]) { for (let z = -22; z <= 22; z += 2.75) rails.push(box(0.08, 1.0, 0.08, sx, 0.2, z, 0, [0.3, 0.3, 0.3], 0.5)); rails.push(box(0.06, 0.06, 46, sx, 1.15, 0, 0, [0.3, 0.3, 0.3], 0.5)); }
  rails.push(box(8, 0.06, 0.06, 0, 1.15, 23, 0, [0.3, 0.3, 0.3], 0.5));
  put(X, 'metal', rails, p.x, 0, p.z, 0);
  col(X, p.x, p.z, 4, 23, 0, 0.2, -4, { kind: 'ground' });
  for (const sx of [-3.95, 3.95]) col(X, p.x + sx, p.z, 0.12, 23, 0, 1.3);
  col(X, p.x, p.z + 23, 4, 0.12, 0, 1.3);
}
function hideout(p, X) {
  put(X, 'metal', [cyl(0.05, 0.05, 2.2, 5, -1.4, 0, 1.2, [0.4, 0.4, 0.4], 0.5), cyl(0.05, 0.05, 2.2, 5, 1.4, 0, 1.2, [0.4, 0.4, 0.4], 0.5)], p.x, 0.15, p.z, p.rot);
  put(X, 'fabric', [box(3.2, 0.04, 2.8, 0, 1.2, 0, 0, [0.25, 0.35, 0.55], 0.4, { rx: 0.7 })], p.x, 0.15, p.z, p.rot);
  put(X, 'wood', [box(0.8, 0.6, 0.6, 1.8, 0, -0.4, 0.2, [0.6, 0.5, 0.35], 0.5), box(1.9, 0.15, 0.9, -0.3, 0, -0.5, 0, [0.6, 0.55, 0.5], 0.5)], p.x, 0.15, p.z, p.rot);
}
function nest(p, X) {
  const rng = X.rng; const parts = [];
  for (let i = 0; i < 7; i++) { const a = rng.range(0, 6.28), r = rng.range(4, 16); parts.push(sphere(rng.range(2.5, 5), Math.cos(a) * r, -0.5, Math.sin(a) * r, [1, 1, 1], { ico: true, detail: 2, jitter: 0.2, seed: i * 13, sy: rng.range(0.5, 0.9) })); }
  for (let i = 0; i < 10; i++) { const a = rng.range(0, 6.28); const g = cyl(0.25, 0.6, rng.range(6, 12), 6, 0, 0, 0, [1, 1, 1], 0.3); xform(g, 0, 0, 0, rng.range(0.6, 1.2), a, 0); xform(g, Math.cos(a) * 3, 0, Math.sin(a) * 3); parts.push(g); }
  put(X, 'alien', parts, p.x, 0, p.z, 0);
  for (let i = 0; i < 4; i++) X.decal('creep', p.x + rng.range(-14, 14), p.z + rng.range(-14, 14), rng.range(14, 22));
  col(X, p.x, p.z, 3.5, 3.5, 0, 4);
}
function crystal(p, X) {
  const rng = X.rng; const s = p.s || 1; const parts = [];
  for (let i = 0; i < rng.int(3, 6); i++) {
    const g = new THREE.OctahedronGeometry(0.5 * s, 0); prep(g, [1, 1, 1]);
    xform(g, rng.range(-0.6, 0.6) * s, rng.range(0.3, 1.0) * s, rng.range(-0.6, 0.6) * s, rng.range(-0.5, 0.5), rng.range(0, 6), rng.range(-0.5, 0.5), 1, rng.range(2, 4), 1);
    parts.push(g);
  }
  put(X, p.c ? 'crystalB' : 'crystalA', parts, p.x, 0, p.z, p.rot);
  if (s > 1) col(X, p.x, p.z, 0.6 * s, 0.6 * s, 0, 2 * s);
}
function spire(p, X) {
  const rng = X.rng; const h = p.h || 16; const parts = [];
  let y = 0, r = 1.8;
  for (let i = 0; i < 4; i++) { const sh = h / 4; parts.push(cyl(r * 0.6, r, sh, 7, rng.range(-0.3, 0.3), y, rng.range(-0.3, 0.3), [1, 1, 1], 0.3, { ry: i * 0.7 })); y += sh * 0.95; r *= 0.6; }
  parts.push(cone(r, h * 0.25, 6, 0, y, 0, [1, 1, 1]));
  put(X, 'alien', parts, p.x, 0, p.z, p.rot, rng.range(-0.08, 0.08), rng.range(-0.08, 0.08));
  col(X, p.x, p.z, 1.4, 1.4, 0, h);
}
function slab(p, X) {
  const w = p.w || 16, h = p.h || 24, t = p.tilt || 0.6;
  const g = box(w, h, 1.2, 0, -2, 0, 0, [0.85, 0.83, 0.8], 1 / 12.8, { rx: t });
  put(X, 'facade' + (X.rng.int(0, 3)), [g], p.x, 0, p.z, p.rot);
  const reach = Math.sin(t) * h * 0.5;
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  col(X, p.x + s * reach * 0.5, p.z + c * reach * 0.5, w / 2, Math.max(1, reach * 0.55), p.rot, Math.cos(t) * h * 0.5);
}
function craterRim(p, X) {
  const rng = X.rng; const R = p.r;
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28 + rng.range(-0.1, 0.1); rubble({ x: Math.cos(a) * (R + rng.range(-6, 8)), z: Math.sin(a) * (R + rng.range(-6, 8)), rot: rng.range(0, 6), s: rng.range(1.2, 2.2) }, X); }
  for (let i = 0; i < 160; i++) { const a = rng.range(0, 6.28), r = rng.range(15, R); debris({ x: Math.cos(a) * r, z: Math.sin(a) * r, rot: rng.range(0, 6), s: rng.range(0.6, 1.6) }, X); }
}
function wreckShip(p, X) {
  const rng = X.rng; const parts = [];
  parts.push(sphere(2.2, 0, 1.5, 0, [1, 1, 1], { sx: 2.0, sy: 0.7, sz: 4.5, ws: 14, hs: 8 }));
  for (const s of [-1, 1]) { const w = box(9, 0.35, 5, s * 6, 1.4, -1.5, 0, [0.85, 0.85, 0.9], 0.15, { rz: s * -0.25 }); parts.push(w); }
  parts.push(box(2, 3, 4, 0, 2.2, -6, 0, [0.8, 0.8, 0.85], 0.15, { rx: -0.4 }));
  put(X, 'hull', parts, p.x, -0.8, p.z, p.rot, 0.15, 0.2);
  X.add('glow', xform(merge([sphere(0.7, 1.3, 1.4, -8.6, [0.3, 3, 2.6]), sphere(0.7, -1.3, 1.4, -8.6, [0.3, 3, 2.6])]), p.x, -0.8, p.z, 0.15, p.rot, 0.2), p.x, p.z);
  X.decal('scorch', p.x, p.z, 22); X.decal('creep', p.x + 4, p.z - 3, 16);
  col(X, p.x, p.z, 4.5, 9, p.rot, 3.2);
  for (let i = 0; i < 8; i++) { const a = rng.range(0, 6.28), r = rng.range(8, 18); put(X, 'hull', [box(rng.range(1, 3), rng.range(0.2, 0.6), rng.range(1, 3), 0, 0, 0, 0, [0.8, 0.8, 0.85], 0.25, { rx: rng.range(-0.5, 0.5), rz: rng.range(-0.5, 0.5) })], p.x + Math.cos(a) * r, 0.15, p.z + Math.sin(a) * r, rng.range(0, 6)); }
}
function statue(p, X) {
  put(X, 'concrete', [box(2.4, 2.2, 2.4, 0, 0, 0, 0, [0.7, 0.68, 0.64], 0.3), box(0.7, 1.4, 0.5, 0, 2.2, 0, 0, [0.55, 0.62, 0.55], 0.3), box(0.4, 0.4, 0.4, 0, 3.6, 0.05, 0, [0.55, 0.62, 0.55], 0.3), box(0.25, 1.0, 0.25, 0.5, 2.9, 0, 0, [0.55, 0.62, 0.55], 0.3, { rz: 0.8 })], p.x, 0.15, p.z, p.rot);
  col(X, p.x, p.z, 1.25, 1.25, p.rot, 3);
}
function plaza(p, X) {
  const g = []; for (let k = 0; k < 16; k++) { if (k === 5 || k === 11) continue; const a = (k / 16) * 6.28; g.push(box(2.0, 0.6, 0.4, Math.cos(a) * 5, 0, Math.sin(a) * 5, -a + Math.PI / 2, [0.72, 0.7, 0.66], 0.3)); }
  put(X, 'concrete', g, p.x, 0.15, p.z, 0);
}
function pathProp(p, X) { X.add('dirt', plane(4, p.len || 60, p.x, 0.165, p.z, [0.9, 0.85, 0.75], 1 / 8, { ry: p.rot }), p.x, p.z); }

// ---------- Mobiliário urbano ----------
function trashbags(p, X) {
  const rng = X.rng; const parts = []; const n = rng.int(3, 7);
  const cols = [[0.025, 0.025, 0.028], [0.03, 0.05, 0.03], [0.06, 0.07, 0.1], [0.5, 0.5, 0.48]];
  for (let i = 0; i < n; i++) { const r = rng.range(0.28, 0.42); const c = rng.pick(cols); parts.push(sphere(r, rng.range(-0.7, 0.7), r * 0.75, rng.range(-0.5, 0.5), c, { ico: true, detail: 1, jitter: 0.22, seed: rng.next() * 100, sy: 0.8 })); parts.push(cone(0.06, 0.16, 5, 0, 0, 0, c)); xform(parts[parts.length - 1], parts.length * 0 + rng.range(-0.6, 0.6), r * 1.4, rng.range(-0.4, 0.4)); }
  put(X, 'plain', parts, p.x, 0, p.z, p.rot);
}
function dumpster(p, X) {
  const rng = X.rng; const c = rng.pick([[0.12, 0.25, 0.14], [0.1, 0.16, 0.32], [0.35, 0.33, 0.3], [0.45, 0.18, 0.08]]);
  const open = rng.chance(0.5); const parts = [box(1.9, 1.15, 1.1, 0, 0.12, 0, 0, c, 0.5), box(2.0, 0.08, 1.2, 0, 1.25, 0, 0, sc(c, 0.85), 0.5)];
  parts.push(box(1.92, 0.06, 1.1, 0, 1.3, open ? -0.75 : 0, 0, sc(c, 0.6), 0.5, { rx: open ? -1.3 : 0.05 }));
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.4, 0.4]) parts.push(cyl(0.07, 0.07, 0.06, 8, sx, 0.05, sz, TIRE, 0.5, { rz: Math.PI / 2 }));
  put(X, 'metal', parts, p.x, 0, p.z, p.rot);
  if (open) put(X, 'plain', [sphere(0.5, -0.3, 1.1, 0, [0.04, 0.04, 0.045], { ico: true, detail: 1, jitter: 0.25, seed: 3, sy: 0.6 }), sphere(0.45, 0.4, 1.05, 0.1, [0.4, 0.38, 0.33], { ico: true, detail: 1, jitter: 0.3, seed: 9, sy: 0.5 })], p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 1.0, 0.6, p.rot, 1.3);
}
function hydrant(p, X) {
  const c = X.rng.chance(0.7) ? [0.6, 0.06, 0.04] : [0.75, 0.6, 0.08];
  const parts = [cyl(0.17, 0.2, 0.08, 10, 0, 0, 0, c, 1), cyl(0.13, 0.14, 0.55, 10, 0, 0.08, 0, c, 1), sphere(0.135, 0, 0.63, 0, c, { half: true }), cyl(0.04, 0.04, 0.08, 6, 0, 0.75, 0, c, 1),
    cyl(0.06, 0.06, 0.36, 8, 0, 0.42, 0, sc(c, 0.85), 1, { rz: Math.PI / 2 }), cyl(0.075, 0.075, 0.12, 8, 0, 0.36, 0.08, sc(c, 0.85), 1, { rx: Math.PI / 2 })];
  put(X, 'plain', parts, p.x, 0, p.z, p.rot); col(X, p.x, p.z, 0.2, 0.2, 0, 0.8);
}
function streetsign(p, X) {
  const rng = X.rng; const parts = [cyl(0.035, 0.035, 2.8, 6, 0, 0, 0, [0.5, 0.5, 0.5], 1)]; const k = rng.next();
  if (k < 0.35) parts.push(cyl(0.38, 0.38, 0.03, 8, 0, 2.5, 0.04, [0.6, 0.04, 0.03], 1, { rx: Math.PI / 2, ry: Math.PI / 8 }));
  else if (k < 0.65) { parts.push(box(0.95, 0.24, 0.02, 0, 2.62, 0.03, 0, [0.06, 0.32, 0.12], 1)); parts.push(box(0.24, 0.95, 0.02, 0.03, 2.45, 0, Math.PI / 2, [0.06, 0.32, 0.12], 1)); }
  else parts.push(box(0.6, 0.6, 0.02, 0, 2.0, 0.03, 0, [0.85, 0.85, 0.82], 1));
  put(X, 'metal', parts, p.x, 0, p.z, p.rot, 0, p.lean || 0);
  if (!p.lean) col(X, p.x, p.z, 0.08, 0.08, 0, 2);
}
function newsbox(p, X) {
  const c = X.rng.pick([[0.1, 0.18, 0.42], [0.55, 0.08, 0.06], [0.75, 0.68, 0.1]]);
  put(X, 'plain', [box(0.48, 0.95, 0.42, 0, 0.12, 0, 0, c, 1), box(0.4, 0.3, 0.01, 0, 0.62, 0.215, 0, [0.04, 0.05, 0.06], 1), box(0.06, 0.12, 0.06, -0.17, 0, -0.15, 0, [0.2, 0.2, 0.2], 1), box(0.06, 0.12, 0.06, 0.17, 0, 0.15, 0, [0.2, 0.2, 0.2], 1)], p.x, 0, p.z, p.rot);
  col(X, p.x, p.z, 0.25, 0.25, p.rot, 1);
}
function trashcan(p, X) {
  const fallen = X.rng.chance(0.3); const c = [0.22, 0.24, 0.22];
  const parts = [cyl(0.27, 0.24, 0.85, 12, 0, 0, 0, c, 1), cyl(0.29, 0.29, 0.05, 12, 0, 0.85, 0, sc(c, 0.7), 1)];
  if (fallen) put(X, 'metal', parts, p.x, 0.27, p.z, p.rot, Math.PI / 2, 0); else { put(X, 'metal', parts, p.x, 0, p.z, p.rot); col(X, p.x, p.z, 0.3, 0.3, 0, 0.9); }
}
function cones(p, X) {
  const rng = X.rng; const parts = [];
  for (let i = 0, n = rng.int(2, 5); i < n; i++) {
    const g = merge([cone(0.16, 0.6, 10, 0, 0.03, 0, [0.85, 0.28, 0.04]), box(0.38, 0.04, 0.38, 0, 0, 0, 0, [0.8, 0.25, 0.04], 1), cyl(0.105, 0.085, 0.1, 10, 0, 0.3, 0, [0.9, 0.9, 0.88], 1)]);
    const down = rng.chance(0.35); xform(g, 0, 0, 0, down ? Math.PI / 2 : 0, 0, 0); xform(g, rng.range(-1.4, 1.4), down ? 0.16 : 0, rng.range(-0.6, 0.6), 0, rng.range(0, 6), 0); parts.push(g);
  }
  put(X, 'plain', parts, p.x, 0, p.z, p.rot);
}
// Fios elétricos entre dois postes, em catenária; alguns arrebentados caídos no chão
function powerline(p, X) {
  const rng = X.rng; const dx = p.x1 - p.x0, dz = p.z1 - p.z0; const L = Math.hypot(dx, dz) || 1; const px = -dz / L, pz = dx / L;
  const parts = [];
  for (const o of [-0.95, 0, 0.95]) {
    const snap = rng.chance(p.snap || 0.08); const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14; let x = p.x0 + dx * t + px * o, z = p.z0 + dz * t + pz * o, y = 8.35 - 4 * (0.55 + L * 0.012) * t * (1 - t);
      if (snap) { const s = t; y = 8.35 - s * 8.2 + 2.6 * s * (1 - s); if (s > 0.75) { y = 0.04; x += px * (s - 0.75) * 2; } }
      pts.push(new THREE.Vector3(x, y, z));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.018, 3, false); prep(g, [0.03, 0.03, 0.03]); parts.push(g);
  }
  X.add('metal', merge(parts), (p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);
}
// Moto: rodas, quadro, tanque, banco, guidão, farol e escapamento (frente em +z)
function moto(p, X) {
  const rng = X.rng; const burned = p.burned; const paint = burned ? sc(BURN, rng.range(0.8, 1.2)) : PAINT[p.color ?? rng.int(0, 7)];
  const DK = burned ? BURN : [0.05, 0.05, 0.055], CH = burned ? BURN : [0.55, 0.56, 0.58];
  const parts = [];
  for (const z of [-0.68, 0.7]) {
    const t = new THREE.TorusGeometry(0.3, 0.09, 8, 18); prep(t, TIRE); xform(t, 0, 0.39, z, 0, Math.PI / 2, 0); parts.push(t);
    parts.push(cyl(0.17, 0.17, 0.06, 12, -0.03, 0.39, z, CH, 0.5, { rz: Math.PI / 2 }));
  }
  parts.push(box(0.12, 0.08, 1.2, 0, 0.5, -0.05, 0, DK, 0.5, { rx: -0.12 }));               // quadro
  parts.push(box(0.2, 0.3, 0.42, 0, 0.42, 0.0, 0, DK, 0.5));                               // motor
  for (const x of [-0.12, 0.12]) parts.push(cyl(0.06, 0.07, 0.14, 8, x, 0.62, 0.04, CH, 0.5, { rx: 0.5 }));
  parts.push(sphere(0.2, 0, 0.86, 0.22, paint, { sx: 0.85, sy: 0.62, sz: 1.35, ws: 12, hs: 8 })); // tanque
  parts.push(box(0.26, 0.09, 0.6, 0, 0.82, -0.32, 0, DK, 0.5, { rx: 0.06 }));               // banco
  parts.push(box(0.22, 0.1, 0.42, 0, 0.74, -0.68, 0, paint, 0.5, { rx: -0.25 }));           // rabeta
  for (const x of [-0.07, 0.07]) parts.push(cyl(0.025, 0.025, 0.7, 6, x, 0.4, 0.66, CH, 0.5, { rx: -0.4 })); // garfo
  parts.push(cyl(0.018, 0.018, 0.7, 6, 0, 1.08, 0.46, DK, 0.5, { rz: Math.PI / 2 }));       // guidão
  for (const x of [-0.33, 0.33]) parts.push(cyl(0.024, 0.024, 0.11, 6, x, 1.08, 0.46, DK, 0.5, { rz: Math.PI / 2 }));
  parts.push(cyl(0.08, 0.09, 0.08, 12, 0, 0.92, 0.66, CH, 0.5, { rx: Math.PI / 2 }));       // farol
  parts.push(cyl(0.035, 0.045, 0.75, 8, 0.17, 0.33, -0.35, CH, 0.5, { rx: Math.PI / 2 - 0.12 })); // escapamento
  parts.push(box(0.18, 0.03, 0.32, 0, 0.72, 0.72, 0, paint, 0.5, { rx: 0.4 }));             // para-lama
  // detalhes: raios, discos de freio, corrente, carenagem, lanterna, retrovisores, pedaleiras, radiador
  for (const z of [-0.68, 0.7]) { for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; parts.push(bar([0.02, 0.39, z], [0.02, 0.39 + Math.cos(an) * 0.24, z + Math.sin(an) * 0.24], 0.008, 0.008, CH)); }
    parts.push(cyl(0.13, 0.13, 0.012, 18, 0.07, 0.39, z, [0.45, 0.46, 0.48], 0.5, { rz: Math.PI / 2 })); parts.push(box(0.05, 0.08, 0.06, 0.08, 0.5, z + 0.08, 0, [0.6, 0.08, 0.05], 1)); }
  parts.push(bar([-0.09, 0.4, 0.0], [-0.09, 0.39, -0.68], 0.02, 0.05, [0.12, 0.12, 0.12]));                   // corrente
  parts.push(cyl(0.08, 0.08, 0.05, 12, -0.09, 0.4, 0.0, CH, 0.5, { rz: Math.PI / 2 }));
  parts.push(bar([0, 0.82, 0.62], [0, 1.15, 0.5], 0.36, 0.06, paint)); parts.push(bar([0, 1.12, 0.52], [0, 1.26, 0.44], 0.3, 0.012, [0.3, 0.35, 0.4])); // carenagem e bolha
  parts.push(box(0.14, 0.06, 0.04, 0, 0.8, -0.9, 0, burned ? BURN : [0.6, 0.05, 0.04], 1));                   // lanterna
  for (const x of [-0.24, 0.24]) { parts.push(bar([x, 1.08, 0.46], [x * 1.25, 1.28, 0.42], 0.012, 0.012, DK)); parts.push(box(0.08, 0.05, 0.02, x * 1.25, 1.3, 0.42, 0, [0.5, 0.55, 0.6], 1)); }
  for (const x of [-0.18, 0.18]) parts.push(box(0.1, 0.02, 0.05, x, 0.3, -0.1, 0, DK, 1));
  parts.push(box(0.26, 0.2, 0.04, 0, 0.55, 0.28, 0, [0.12, 0.12, 0.12], 1));
  for (let k = 0; k < 5; k++) parts.push(box(0.24, 0.008, 0.045, 0, 0.47 + k * 0.035, 0.3, 0, [0.4, 0.4, 0.42], 1));
  if (burned || p.fallen) put(X, 'metal', parts, p.x, 0.2, p.z, p.rot, 0, Math.PI / 2 * (rng.chance(0.5) ? 1 : -1));
  else put(X, 'metal', parts, p.x, 0, p.z, p.rot, 0, p.drive ? 0 : 0.12); // apoiada no descanso
  if (!X.vehicle) col(X, p.x, p.z, 0.35, 1.0, p.rot, 1.0);
}
// ---------- Floresta e montanha ----------
function pine(p, X) {
  const rng = X.rng; const s = p.s || 1; const y = p.y || 0; const dead = p.dead;
  const tc = [0.36, 0.27, 0.2]; const parts = [cyl(0.12 * s, 0.24 * s, 7.5 * s, 7, 0, 0, 0, tc, 0.5)];
  put(X, 'bark', parts, p.x, y - 0.2, p.z, 0);
  const lp = []; const n = dead ? 0 : 4;
  const fp = []; const PC = [rng.range(0.13, 0.17), rng.range(0.22, 0.27), rng.range(0.1, 0.13)];
  for (let i = 0; i < n; i++) { const k = i / n; const r = (2.4 - k * 1.7) * s * rng.range(0.9, 1.1), cy = (1.6 + k * 4.4) * s;
    lp.push(cone(r * 0.7, 2.6 * s, 9, 0, cy, 0, PC.map((v) => v * 0.35)));
    // galhos caídos: cartões de folhagem em volta, inclinados para baixo e para fora
    const nb = 9 - i; for (let b = 0; b < nb; b++) { const a = b / nb * Math.PI * 2 + rng.range(-0.3, 0.3); const L = r * 1.15; const g = new THREE.PlaneGeometry(L, L * 0.75);
      const kk = rng.range(0.8, 1.15); prep(g, PC.map((v) => v * kk)); g.translate(L / 2, 0, 0); xform(g, 0, 0, 0, Math.PI / 2 + rng.range(-0.2, 0.2), 0, -0.45 - rng.range(0, 0.25)); xform(g, 0, cy + 0.9 * s, 0, 0, a, 0);
      const P = g.attributes.position, N = g.attributes.normal; for (let v = 0; v < P.count; v++) { const dx = P.getX(v), dy = P.getY(v) - cy + r, dz = P.getZ(v); const l = Math.hypot(dx, dy, dz) || 1; N.setXYZ(v, dx / l, dy / l, dz / l); } fp.push(g); }
    for (let b = 0; b < 4; b++) foliage(fp, null, rng, 0, cy + 1.6 * s, 0, r * 0.55, PC, 3); }
  if (n) { put(X, 'leaf', lp, p.x, y - 0.2, p.z, rng.range(0, 6)); put(X, 'foliage', fp, p.x, y - 0.2, p.z, 0); }
  else { const br = []; for (let i = 0; i < 6; i++) { const b = cyl(0.02 * s, 0.05 * s, 1.4 * s, 4, 0, 0, 0, tc, 0.5); xform(b, 0, 0, 0, 1.2, rng.range(0, 6.28), 0); xform(b, 0, (2.5 + i * 0.8) * s, 0); br.push(b); } put(X, 'bark', br, p.x, y - 0.2, p.z, 0); }
  col(X, p.x, p.z, 0.3 * s, 0.3 * s, 0, y + 4, y);
}
function bush(p, X) {
  const rng = X.rng; const s = p.s || 1; const y = p.y || 0; const parts = [];
  const fp = []; for (let i = 0; i < rng.int(2, 4); i++) foliage(fp, parts, rng, rng.range(-0.6, 0.6) * s, 0.45 * s, rng.range(-0.6, 0.6) * s, rng.range(0.6, 0.9) * s, [rng.range(0.26, 0.36), rng.range(0.38, 0.46), rng.range(0.14, 0.2)], 6, 0.75);
  put(X, 'leaf', parts, p.x, y - 0.1, p.z, 0); put(X, 'foliage', fp, p.x, y - 0.1, p.z, 0);
}
function log(p, X) {
  const s = p.s || 1; const y = p.y || 0; const L = 5 * s;
  put(X, 'bark', [cyl(0.28 * s, 0.32 * s, L, 8, 0, 0.28 * s, -L / 2, [0.33, 0.25, 0.18], 0.5, { rx: Math.PI / 2 }), cyl(0.05, 0.08, 0.9, 4, 0.2, 0.4, 0.6, [0.33, 0.25, 0.18], 0.5, { rz: -0.9 })], p.x, y, p.z, p.rot);
  col(X, p.x, p.z, 0.3 * s, L / 2, p.rot, y + 0.55 * s, y);
}
function rock(p, X) {
  const rng = X.rng; const s = p.s || 1; const y = p.y || 0; const c = [0.5, 0.48, 0.44];
  put(X, 'concrete', [sphere(s, 0, s * 0.25, 0, sc(c, rng.range(0.75, 1.1)), { ico: true, detail: 1, jitter: 0.35, seed: rng.next() * 100, sy: rng.range(0.55, 0.9) }), sphere(s * 0.5, s * 0.8, 0.1, s * 0.3, sc(c, 0.85), { ico: true, detail: 0, jitter: 0.3, seed: rng.next() * 100, sy: 0.7 })], p.x, y - s * 0.3, p.z, rng.range(0, 6));
  if (s > 0.6) col(X, p.x, p.z, s * 0.8, s * 0.8, 0, y + s * 0.6, y - 1);
}

// ---------- clube: piscina elevada (deck alto com escada; você sobe e pula na água) ----------
function poolDeck(p, X) {
  const W = p.pw, D = p.pd, M = p.m, H = p.h; const rng = X.rng;
  const tile = [0.78, 0.86, 0.88], deckC = [0.72, 0.68, 0.6], blue = [0.22, 0.5, 0.62];
  const parts = [], deck = [];
  // faixas do deck em volta da água (as faces de dentro viram as paredes da piscina)
  const strips = [[0, -(D / 2 + M / 2), W + 2 * M, M], [0, D / 2 + M / 2, W + 2 * M, M], [-(W / 2 + M / 2), 0, M, D], [W / 2 + M / 2, 0, M, D]];
  for (const [x, z, w, d] of strips) { parts.push(box(w, H, d, x, 0, z, 0, tile, 0.5)); deck.push(box(w, 0.06, d, x, H, z, 0, deckC, 0.4)); col(X, p.x + x, p.z + z, w / 2, d / 2, 0, H); }
  parts.push(box(W, 0.06, D, 0, 0, 0, 0, blue, 0.5)); // fundo
  for (let k = -W / 2 + 1; k < W / 2; k += 2.5) parts.push(box(0.12, 0.065, D - 0.4, k, 0, 0, 0, [0.15, 0.32, 0.42], 0.5)); // raias
  parts.push(box(W + 0.1, 0.12, 0.25, 0, H - 0.12, -D / 2 + 0.12, 0, [0.12, 0.3, 0.38], 0.5), box(W + 0.1, 0.12, 0.25, 0, H - 0.12, D / 2 - 0.12, 0, [0.12, 0.3, 0.38], 0.5)); // faixa de azulejo escuro na borda
  // escada de subir (lado -x, fora da água)
  const st = [];
  const NS = Math.ceil(H / 0.4); for (let k = 0; k < NS; k++) { const hk = H * (k + 1) / NS, x = -(W / 2 + M) - 0.45 * (NS - k) + 0.225; st.push(box(0.45, hk, 3, x, 0, 0, 0, [0.6, 0.6, 0.58], 0.4)); col(X, p.x + x, p.z, 0.225, 1.5, 0, hk); }
  // escadinha de metal para dentro da água e trampolim
  const met = [0.75, 0.76, 0.78];
  for (const s of [-0.3, 0.3]) parts.push(cyl(0.03, 0.03, H + 0.8, 6, W / 2 - 0.25, 0, s, met, 0.5));
  for (let k = 0; k < 4; k++) parts.push(cyl(0.025, 0.025, 0.6, 6, W / 2 - 0.25, 0.3 + k * 0.4, -0.3, met, 0.5, { rx: Math.PI / 2 }));
  deck.push(box(0.6, 0.08, 2.6, -W / 2 + 0.6, H + 0.45, 0, 0, [0.85, 0.85, 0.8], 0.5), box(0.5, 0.45, 0.5, -W / 2 - 0.4, H, 0, 0, [0.5, 0.5, 0.5], 0.5));
  // sujeira: folhas e lixo boiando
  const junk = []; for (let k = 0; k < 14; k++) junk.push(box(rng.range(0.1, 0.3), 0.01, rng.range(0.1, 0.3), rng.range(-W / 2 + 0.5, W / 2 - 0.5), p.wy - 0.005, rng.range(-D / 2 + 0.5, D / 2 - 0.5), rng.range(0, 3), rng.pick([[0.35, 0.3, 0.15], [0.25, 0.3, 0.12], [0.7, 0.7, 0.68]]), 1));
  put(X, 'concrete', parts, p.x, 0, p.z, 0); put(X, 'concrete', st, p.x, 0, p.z, 0); put(X, 'wood', deck, p.x, 0, p.z, 0); put(X, 'plain', junk, p.x, 0, p.z, 0);
  X.add('pool', xform(merge([box(W, 0.02, D, 0, p.wy - 0.02, 0, 0, [1, 1, 1], 0.2)]), p.x, 0, p.z, 0, 0, 0), p.x, p.z);
}

// ---------- Parquinho: escorregador, balanços, gangorra, trepa-trepa, caixa de areia e bancos ----------
function playground(p, X) {
  const rng = X.rng, Y = 0.17; const rust = rng.chance(0.5);
  const red = rust ? [0.55, 0.28, 0.18] : [0.78, 0.18, 0.14], yel = rust ? [0.62, 0.52, 0.25] : [0.92, 0.74, 0.12], blu = rust ? [0.25, 0.35, 0.45] : [0.16, 0.38, 0.72], grn = [0.2, 0.5, 0.28];
  const met = [0.62, 0.63, 0.65], wood = [0.48, 0.34, 0.2];
  const M = [], Pl = [], W = [], S = [];
  // piso de borracha e areia
  Pl.push(box(22, 0.05, 16, 0, 0, 0, 0, [0.42, 0.2, 0.17], 0.95));
  S.push(box(5, 0.12, 4, 6.5, 0.02, 4.5, 0, [0.78, 0.7, 0.52], 1)); for (const [x, z, w, d] of [[6.5, 2.4, 5.3, 0.25], [6.5, 6.6, 5.3, 0.25], [3.9, 4.5, 0.25, 4], [9.1, 4.5, 0.25, 4]]) W.push(box(w, 0.3, d, x, 0, z, 0, wood, 0.8));
  for (let k = 0; k < 5; k++) Pl.push(sphere(0.12, 5 + rng.range(0, 3), 0.15, 3.5 + rng.range(0, 2), rng.pick([red, blu, yel]), { sy: 0.7 })); // brinquedos esquecidos na areia
  // torre com escorregador
  const tx = -5, tz = -2;
  for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) M.push(cyl(0.06, 0.06, 3.4, 8, tx + dx, 0, tz + dz, met, 0.4));
  W.push(box(1.9, 0.08, 1.9, tx, 1.6, tz, 0, wood, 0.7));
  Pl.push(cone(1.45, 1.0, 4, tx, 3.4, tz, red, { ry: Math.PI / 4 }));
  for (const sx of [-1, 1]) M.push(box(0.05, 0.55, 1.8, tx + sx * 0.92, 1.9, tz, 0, met, 0.4));
  // escorregador curvo (rampa inclinada com bordas)
  const sl = []; const L = 3.6, ang = Math.atan2(1.55, L);
  sl.push(box(0.8, 0.06, L / Math.cos(ang), 0, 0, 0, 0, yel, 0.25, { rx: ang }));
  for (const sx of [-1, 1]) sl.push(box(0.05, 0.22, L / Math.cos(ang), sx * 0.42, 0.08, 0, 0, yel, 0.3, { rx: ang }));
  for (const g of sl) Pl.push(xform(g, tx, 0.85, tz + 0.95 + L / 2, 0, 0, 0));
  // escadinha
  for (let k = 0; k < 5; k++) M.push(cyl(0.025, 0.025, 0.8, 6, tx, 0.3 + k * 0.32, tz - 1.05, met, 0.4, { rz: Math.PI / 2 }));
  for (const sx of [-0.4, 0.4]) M.push(cyl(0.035, 0.035, 1.9, 6, tx + sx, 0, tz - 1.05, met, 0.4));
  col(X, p.x + Math.cos(p.rot) * tx, p.z - Math.sin(p.rot) * tx, 1, 1, p.rot, 1.65);
  // balanços (estrutura em A, 3 assentos, um quebrado pendurado)
  const bx = 3, bz = -4.5;
  for (const sx of [-2.6, 2.6]) for (const dz of [-0.9, 0.9]) M.push(cyl(0.06, 0.06, 2.75, 8, bx + sx, 0, bz + dz * 0.5, blu, 0.4, { rx: dz > 0 ? -0.34 : 0.34 }));
  M.push(cyl(0.07, 0.07, 5.4, 8, bx, 2.55, bz, blu, 0.4, { rz: Math.PI / 2 }));
  for (let k = 0; k < 3; k++) {
    const x = bx - 1.6 + k * 1.6, broken = k === 2 && rng.chance(0.6), sw = rng.range(-0.25, 0.25);
    for (const dx of [-0.22, 0.22]) M.push(cyl(0.012, 0.012, broken && dx > 0 ? 1.0 : 2.0, 4, x + dx, broken && dx > 0 ? 1.55 : 0.55, bz, met, 0.3, { rx: sw }));
    Pl.push(box(0.5, 0.05, 0.22, x, broken ? 0.35 : 0.55, bz + Math.sin(sw) * 1.9, broken ? 0.6 : 0, [0.12, 0.12, 0.12], 0.6));
  }
  // gangorra
  M.push(cyl(0.12, 0.12, 0.5, 8, -4, 0, 5, met, 0.4, { rx: Math.PI / 2 }));
  Pl.push(box(0.3, 0.06, 3.6, -4, 0.55, 5, 0, grn, 0.5, { rx: 0.22 }));
  for (const dz of [-1.6, 1.6]) M.push(cyl(0.02, 0.02, 0.4, 5, -4, 0.55 + Math.sin(0.22) * -dz + 0.15, 5 + dz, met, 0.3, { rz: Math.PI / 2 }));
  // trepa-trepa (domo de barras)
  { const cx = 1.15, cz = 5.2, R = 1.3; // domo feito de barras (cada pedaço vai de um ponto a outro)
    const seg = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz), h = Math.hypot(dx, dz); M.push(cyl(0.025, 0.025, L, 5, cx + A[0], A[1], cz + A[2], met, 0.4, { rz: Math.atan2(-h, dy), ry: Math.atan2(-dz, dx) })); };
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; for (let j = 0; j < 8; j++) { const t0 = j / 8 * Math.PI, t1 = (j + 1) / 8 * Math.PI; seg([Math.cos(t0) * R * Math.cos(a), Math.sin(t0) * R, Math.cos(t0) * R * Math.sin(a)], [Math.cos(t1) * R * Math.cos(a), Math.sin(t1) * R, Math.cos(t1) * R * Math.sin(a)]); } }
    for (const [hr, hy] of [[R, 0.05], [R * 0.75, R * 0.66]]) for (let j = 0; j < 12; j++) { const a0 = j / 12 * Math.PI * 2, a1 = (j + 1) / 12 * Math.PI * 2; seg([Math.cos(a0) * hr, hy, Math.sin(a0) * hr], [Math.cos(a1) * hr, hy, Math.sin(a1) * hr]); }
  }
  // bancos e lixeira
  for (const [x, z, r] of [[-9.5, -6, 0], [-9.5, 6, 0], [10, -6.5, Math.PI / 2]]) { W.push(box(1.8, 0.06, 0.45, x, 0.45, z, r, wood, 0.8), box(1.8, 0.4, 0.05, x, 0.5, z - 0.22, r, wood, 0.8)); M.push(box(0.06, 0.45, 0.45, x - 0.8, 0, z, r, [0.2, 0.2, 0.2], 0.5), box(0.06, 0.45, 0.45, x + 0.8, 0, z, r, [0.2, 0.2, 0.2], 0.5)); }
  M.push(cyl(0.28, 0.25, 0.85, 10, 10.2, 0, 3, [0.18, 0.32, 0.2], 0.5));
  // cerquinha baixa em volta (com aberturas)
  for (let x = -10.5; x <= 10.5; x += 1.5) for (const z of [-7.8, 7.8]) if (Math.abs(x) > 1.5 || z < 0) { M.push(cyl(0.03, 0.03, 0.8, 5, x, 0, z, grn, 0.4)); if (x < 10.4) M.push(cyl(0.02, 0.02, 1.5, 4, x + 0.75, 0.75, z, grn, 0.4, { rz: Math.PI / 2 })); }
  put(X, 'metal', M, p.x, Y, p.z, p.rot); put(X, 'plain', Pl, p.x, Y, p.z, p.rot); put(X, 'wood', W, p.x, Y, p.z, p.rot); put(X, 'plain', S, p.x, Y, p.z, p.rot);
}
// ---------- Palmeira (clubes) ----------
function palm(p, X) {
  const rng = X.rng, h = rng.range(5, 8), lean = rng.range(-0.25, 0.25); const T = [], F = [];
  for (let k = 0; k < 10; k++) { const t0 = k / 10; T.push(cyl(0.2 - t0 * 0.06, 0.22 - t0 * 0.06, h / 10 + 0.02, 8, Math.sin(lean) * h * t0 * t0, h * t0, 0, k % 2 ? [0.45, 0.36, 0.25] : [0.5, 0.4, 0.28], 0.9)); }
  const tx = Math.sin(lean) * h, dead = p.dead;
  // cada folha da palmeira: talo que sobe e cai em arco, com folíolos dos dois lados
  const piece = (A, B, w, c) => { const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const L = d.length(); const g = box(w, 0.015, L, 0, 0, 0, 0, c, 0.8); g.translate(0, 0, L / 2); const m = new THREE.Matrix4().lookAt(d, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)); g.applyMatrix4(m); g.translate(A[0], A[1], A[2]); F.push(g); };
  for (let k = 0; k < 11; k++) {
    const a = k / 11 * Math.PI * 2 + rng.range(-0.2, 0.2), droop = rng.range(0.35, 0.6) + (dead ? 0.6 : 0), up = rng.range(0.45, 0.85) - (dead ? 0.5 : 0), Lf = rng.range(2.6, 3.4);
    const c = dead ? [0.5, 0.42, 0.22] : rng.pick([[0.22, 0.4, 0.13], [0.27, 0.45, 0.15], [0.32, 0.42, 0.16]]);
    let prev = [tx, h, 0]; const ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 1; j <= 6; j++) {
      const t0 = j / 6, r = t0 * Lf, y = h + up * Lf * t0 - droop * Lf * t0 * t0;
      const cur = [tx + ca * r, y, sa * r]; piece(prev, cur, 0.05, [0.36, 0.34, 0.16]);
      const wl = 0.55 * Math.sin(Math.PI * Math.min(1, t0 * 1.1)) + 0.12; // folíolos (mais largos no meio)
      for (const sd of [-1, 1]) { const px = -sa * sd, pz = ca * sd; piece(cur, [cur[0] + px * wl + ca * 0.15, cur[1] - 0.12 * wl - 0.03, cur[2] + pz * wl + sa * 0.15], 0.24, c); }
      prev = cur;
    }
  }
  for (let k = 0; k < 4; k++) F.push(sphere(0.13, tx + rng.range(-0.25, 0.25), h - 0.15, rng.range(-0.25, 0.25), [0.35, 0.25, 0.12]));
  put(X, 'bark', T, p.x, 0.17, p.z, p.rot); put(X, 'plain', F, p.x, 0.17, p.z, p.rot); col(X, p.x, p.z, 0.25, 0.25, 0, h);
}
// ---------- Cadeira alta de salva-vidas ----------
function lifeguard(p, X) {
  const w = [0.92, 0.92, 0.9], r = [0.85, 0.2, 0.15]; const P = [];
  for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]]) P.push(box(0.1, 2.2, 0.1, x, 0, z, 0, w, 0.6, { rx: z * 0.12, rz: -x * 0.08 }));
  P.push(box(1.1, 0.08, 0.8, 0, 2.1, 0, 0, w, 0.6), box(1.1, 0.8, 0.06, 0, 2.15, 0.4, 0, w, 0.6), box(1.1, 0.25, 0.07, 0, 2.6, 0.42, 0, r, 0.5));
  for (let k = 0; k < 4; k++) P.push(box(1.0, 0.06, 0.12, 0, 0.4 + k * 0.45, -0.55, 0, w, 0.6));
  P.push(box(0.9, 0.04, 0.9, 0, 3.0, 0.1, 0, r, 0.6, { rx: 0.15 }), cyl(0.03, 0.03, 0.9, 5, 0, 2.15, 0.35, w, 0.5));
  put(X, 'plain', P, p.x, p.y ?? 0.17, p.z, p.rot); col(X, p.x, p.z, 0.65, 0.55, p.rot, 2.2);
}
// ---------- Quiosque de lanches do clube ----------
function kiosk(p, X) {
  const rng = X.rng, c = rng.pick([[0.85, 0.35, 0.15], [0.15, 0.45, 0.6], [0.85, 0.7, 0.2]]); const B = [], P = [], M = [];
  B.push(box(4, 2.4, 2.6, 0, 0, 0, 0, [0.88, 0.86, 0.8], 0.8));
  P.push(box(4.2, 0.08, 0.5, 0, 1.05, 1.5, 0, [0.6, 0.6, 0.6], 0.4)); // balcão
  for (let k = 0; k < 7; k++) P.push(box(0.6, 0.06, 1.4, -1.8 + k * 0.6, 2.75, 1.85, 0, k % 2 ? c : [0.95, 0.95, 0.92], 0.7, { rx: 0.45 })); // toldo listrado
  P.push(box(4.2, 0.12, 2.8, 0, 2.4, 0, 0, [0.4, 0.4, 0.42], 0.6), box(2.4, 0.5, 0.05, 0, 2.9, -0.2, 0, c, 0.5));
  P.push(box(3.6, 1.0, 0.04, 0, 1.15, 1.31, 0, [0.06, 0.06, 0.07], 0.2)); // janela escura
  for (const [x, z] of [[-1.3, 3.2], [1.4, 3.6]]) { M.push(cyl(0.45, 0.45, 0.04, 12, x, 0.72, z, [0.9, 0.9, 0.9], 0.4), cyl(0.04, 0.04, 0.72, 6, x, 0, z, [0.5, 0.5, 0.5], 0.4)); for (const a of [0, 2.1, 4.2]) M.push(box(0.35, 0.04, 0.35, x + Math.cos(a) * 0.75, 0.45, z + Math.sin(a) * 0.75, 0, [0.9, 0.9, 0.9], 0.5)); }
  if (rng.chance(0.5)) M.push(box(0.35, 0.04, 0.35, 2.4, 0.03, 4.3, 0.8, [0.9, 0.9, 0.9], 0.5, { rz: 1.4 })); // cadeira caída
  put(X, 'concrete', B, p.x, 0.17, p.z, p.rot); put(X, 'plain', P, p.x, 0.17, p.z, p.rot); put(X, 'plain', M, p.x, 0.17, p.z, p.rot);
  col(X, p.x, p.z, 2, 1.3, p.rot, 2.6);
}
function lounger(p, X) {
  const c = X.rng.pick([[0.85, 0.85, 0.82], [0.2, 0.35, 0.55], [0.75, 0.4, 0.15]]), f = [0.55, 0.56, 0.58];
  const parts = [box(0.65, 0.08, 1.9, 0, 0.32, 0.1, 0, c, 0.5), box(0.65, 0.08, 0.7, 0, 0.42, -0.95, 0, c, 0.5, { rx: -0.9 })];
  for (const [x, z] of [[-0.28, -0.7], [0.28, -0.7], [-0.28, 0.9], [0.28, 0.9]]) parts.push(cyl(0.02, 0.02, 0.32, 5, x, 0, z, f, 0.5));
  put(X, 'plain', parts, p.x, p.y || 0, p.z, p.rot, p.tip ? 0.0 : 0, p.tip ? 1.4 : 0);
}
function umbrella(p, X) {
  const c = X.rng.pick([[0.8, 0.2, 0.15], [0.15, 0.45, 0.6], [0.9, 0.75, 0.2], [0.85, 0.85, 0.82]]);
  const fallen = p.fallen;
  const parts = [cyl(0.03, 0.03, 2.4, 6, 0, 0, 0, [0.85, 0.85, 0.85], 0.5), cone(1.4, 0.5, 10, 0, 2.15, 0, c, { open: true }), cyl(0.28, 0.32, 0.12, 10, 0, 0, 0, [0.4, 0.4, 0.4], 0.5)];
  put(X, 'plain', parts, p.x, p.y || 0, p.z, p.rot, fallen ? Math.PI / 2 - 0.15 : 0, 0);
}
// ossos de pessoas: esqueleto deitado (ou só ossos espalhados e o crânio)
// Esqueleto humano com anatomia: crânio com órbitas, nariz, dentes e mandíbula; coluna com vértebras;
// costelas curvas até o esterno; clavículas, escápulas, bacia; ossos longos com as pontas mais grossas;
// rádio e ulna, tíbia e fíbula, rótula, mãos e pés com dedos. Deitado de costas (rosto para cima, cabeça em +z).
const _bA = new THREE.Vector3(), _bB = new THREE.Vector3(), _bU = new THREE.Vector3(0, 1, 0), _bQ = new THREE.Quaternion();
function boneSeg(parts, a, b, r0, r1, col, knob = 1.5, seg = 6) {
  _bA.set(...a); _bB.set(...b); const d = _bB.clone().sub(_bA); const L = d.length(); if (L < 1e-4) return;
  const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, true); g.translate(0, L / 2, 0);
  _bQ.setFromUnitVectors(_bU, d.normalize()); g.applyQuaternion(_bQ); g.translate(..._bA.toArray()); prep(g, col); parts.push(g);
  if (knob) { parts.push(sphere(r0 * knob, a[0], a[1], a[2], col, { ws: 6, hs: 4 })); parts.push(sphere(r1 * knob, b[0], b[1], b[2], col, { ws: 6, hs: 4 })); }
}
function boneTube(parts, pts, r, col, seg = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const g = new THREE.TubeGeometry(c, seg, r, 5, false); prep(g, col); parts.push(g);
}
function bones(p, X) {
  const rng = X.rng; const parts = []; const y = p.y || 0;
  const tone = () => { const k = rng.range(0.8, 1), d = rng.range(0, 0.05); return [0.5 * k, 0.455 * k - d * 0.5, 0.36 * k - d]; };
  const C = tone(), CD = [C[0] * 0.78, C[1] * 0.74, C[2] * 0.66], HOLE = [0.09, 0.07, 0.06], TEETH = [0.58, 0.54, 0.42];
  const skull = (sx, sz, rot, lift = 0) => {
    const q = []; const cz = 0;
    q.push(sphere(0.088, 0, 0.088, cz - 0.01, C, { ws: 12, hs: 9, sx: 0.84, sy: 0.92, sz: 1.08 })); // calota
    q.push(sphere(0.06, 0, 0.12, cz + 0.06, C, { ws: 10, hs: 7, sx: 1.05, sy: 0.7, sz: 0.75 })); // testa / rosto
    for (const sd of [-1, 1]) {
      q.push(sphere(0.021, sd * 0.03, 0.158, cz + 0.07, HOLE, { ws: 8, hs: 6, sy: 0.55 })); // órbitas fundas
      q.push(boneSegG([sd * 0.05, 0.12, cz + 0.075], [sd * 0.068, 0.1, cz + 0.03], 0.011, 0.009, C)); // maçãs do rosto
    }
    q.push(cone(0.012, 0.03, 3, 0, 0.165, cz + 0.1, HOLE, { rx: Math.PI / 2 })); // buraco do nariz
    q.push(box(0.07, 0.035, 0.03, 0, 0.115, cz + 0.105, 0, C, 0.5)); // maxila
    for (let k = 0; k < 8; k++) { const a = (k / 7 - 0.5) * 1.6; q.push(box(0.008, 0.012, 0.006, Math.sin(a) * 0.03, 0.142, cz + 0.12 + Math.cos(a) * 0.008 - 0.008, a, TEETH, 0.5)); }
    const ja = rng.range(0, 0.35); // mandíbula (às vezes caída, boca aberta)
    const jaw = []; boneTube(jaw, [[-0.045, 0.1, cz + 0.035], [-0.04, 0.12, cz + 0.1], [0, 0.135, cz + 0.13], [0.04, 0.12, cz + 0.1], [0.045, 0.1, cz + 0.035]], 0.009, C, 10);
    for (let k = 0; k < 8; k++) { const a = (k / 7 - 0.5) * 1.6; jaw.push(box(0.007, 0.01, 0.006, Math.sin(a) * 0.028, 0.142, cz + 0.115 + Math.cos(a) * 0.008 - 0.008, a, TEETH, 0.5)); }
    for (const g of jaw) { xform(g, 0, -0.1, -(cz + 0.035)); xform(g, 0, 0, 0, -ja); xform(g, 0, 0.1 - ja * 0.03, cz + 0.035); q.push(g); }
    for (const g of q) { xform(g, 0, -0.03, 0, 0, rot, 0); xform(g, sx, lift, sz); parts.push(g); }
  };
  const boneSegG = (a, b, r0, r1, col) => { const t = []; boneSeg(t, a, b, r0, r1, col, 0); return t[0]; };
  if (p.scatter) {
    skull(rng.range(-0.3, 0.3), rng.range(-0.3, 0.3), rng.range(0, 6));
    const L = (len, r) => { const a = rng.range(0, 6), x = rng.range(-0.8, 0.8), z = rng.range(-0.8, 0.8); boneSeg(parts, [x, r, z], [x + Math.cos(a) * len, r, z + Math.sin(a) * len], r, r * 0.85, rng.chance(0.5) ? C : CD, 1.7); };
    L(0.44, 0.017); L(0.36, 0.014); for (let k = 0; k < rng.int(2, 5); k++) L(rng.range(0.22, 0.3), 0.011);
    for (let k = 0; k < rng.int(2, 4); k++) { const x = rng.range(-0.7, 0.7), z = rng.range(-0.7, 0.7), a = rng.range(0, 6); boneTube(parts, [[x, 0.01, z], [x + Math.cos(a) * 0.12, 0.05, z + Math.sin(a) * 0.12], [x + Math.cos(a + 0.6) * 0.22, 0.012, z + Math.sin(a + 0.6) * 0.22]], 0.007, C, 6); } // costelas soltas
    if (rng.chance(0.5)) { const x = rng.range(-0.5, 0.5), z = rng.range(-0.5, 0.5); parts.push(sphere(0.09, x, 0.03, z, CD, { ws: 8, hs: 5, sy: 0.35, sz: 0.7 })); } // pedaço da bacia
  } else {
    const H = 0.055; // altura do centro do corpo deitado
    skull(0, 0.82, rng.range(-0.5, 0.5));
    // coluna: 5 cervicais, 12 torácicas, 5 lombares
    const spine = []; for (let k = 0; k < 22; k++) { const z = 0.74 - k * (k < 5 ? 0.024 : k < 17 ? 0.026 : 0.03); spine.push(z); }
    spine.forEach((z, k) => { const r = k < 5 ? 0.012 : k < 17 ? 0.015 : 0.019; parts.push(cyl(r, r, k < 5 ? 0.016 : 0.018, 6, 0, H - 0.01, z, k % 2 ? C : CD, 0.5, { rx: Math.PI / 2 }));
      parts.push(box(0.006, 0.02, 0.01, 0, H - 0.035, z - 0.01, 0, CD, 0.5)); if (k >= 17) for (const sd of [-1, 1]) parts.push(box(0.03, 0.006, 0.01, sd * 0.025, H - 0.012, z - 0.008, 0, C, 0.5)); });
    // costelas curvas até o esterno (algumas quebradas)
    for (let k = 0; k < 10; k++) { const z = spine[5 + k]; const w = 0.09 + Math.sin((k + 1) / 11 * Math.PI) * 0.06; const up = 0.09 + Math.sin((k + 1) / 11 * Math.PI) * 0.06 - k * 0.004;
      for (const sd of [-1, 1]) { if (rng.chance(0.08)) continue; const end = k < 7 ? 1 : 0.75;
        const pts = [[sd * 0.018, H, z], [sd * w * 0.95, H + up * 0.25, z - 0.02], [sd * w, H + up * 0.7, z - 0.05], [sd * (0.028 + (1 - end) * 0.05), H + up * end, z - 0.09 - k * 0.006]];
        boneTube(parts, pts, 0.0065, k % 3 ? C : CD, 9); } }
    parts.push(box(0.03, 0.01, 0.17, 0, H + 0.14, spine[7] - 0.06, 0, C, 0.5)); // esterno
    const shZ = spine[4] - 0.01;
    for (const sd of [-1, 1]) {
      boneSeg(parts, [sd * 0.02, H + 0.13, shZ - 0.015], [sd * 0.16, H + 0.07, shZ + 0.01], 0.008, 0.008, C, 1.3); // clavícula
      parts.push(sphere(0.07, sd * 0.11, H - 0.03, shZ - 0.07, CD, { ws: 7, hs: 4, sx: 0.8, sy: 0.18, sz: 1 })); // escápula
    }
    // bacia: asas do ílio, sacro e púbis
    const pz = spine[21] - 0.06;
    for (const sd of [-1, 1]) parts.push(sphere(0.085, sd * 0.085, H + 0.01, pz + 0.01, C, { ws: 10, hs: 6, sx: 0.75, sy: 0.4, sz: 0.95, rz: sd * 0.6 }));
    parts.push(box(0.06, 0.03, 0.1, 0, H - 0.03, pz - 0.02, 0, CD, 0.5));
    boneTube(parts, [[-0.07, H, pz - 0.06], [-0.04, H + 0.04, pz - 0.11], [0, H + 0.05, pz - 0.12], [0.04, H + 0.04, pz - 0.11], [0.07, H, pz - 0.06]], 0.011, C, 10);
    // braços (posição diferente em cada esqueleto) e mãos com dedos
    const hand = (w, dir, sd) => { const [wx, wy, wz] = w; parts.push(sphere(0.022, wx, wy, wz, CD, { ws: 6, hs: 4, sy: 0.6 }));
      for (let f = 0; f < 5; f++) { const a = dir + (f - 2) * 0.22 * sd; const L = f === 0 ? 0.06 : 0.09 - Math.abs(f - 2.5) * 0.008; const b = [wx + Math.cos(a) * L, wy - 0.005, wz + Math.sin(a) * L]; boneSeg(parts, [wx + Math.cos(a) * 0.02, wy, wz + Math.sin(a) * 0.02], b, 0.0045, 0.003, C, 1.2, 4); } };
    for (const sd of [-1, 1]) {
      const sh = [sd * 0.17, H + 0.04, shZ + 0.005]; const a1 = rng.range(0.05, 0.6), b = a1 - rng.range(0, 2.0); // b < 0: mão por cima da barriga
      const el = [sh[0] + sd * Math.sin(a1) * 0.29, H + 0.02, sh[2] - Math.cos(a1) * 0.29];
      const wr = [el[0] + sd * Math.sin(b) * 0.25, H + 0.015 + (b < -0.3 ? 0.06 : 0), el[2] - Math.cos(b) * 0.25];
      boneSeg(parts, sh, el, 0.014, 0.011, C, 1.7); // úmero
      boneSeg(parts, [el[0] + 0.012, el[1], el[2]], [wr[0] + 0.012, wr[1], wr[2]], 0.008, 0.01, CD, 1.4); // rádio
      boneSeg(parts, [el[0] - 0.012, el[1], el[2]], [wr[0] - 0.012, wr[1], wr[2]], 0.01, 0.007, C, 1.4); // ulna
      hand(wr, Math.atan2(wr[2] - el[2], wr[0] - el[0]), sd);
    }
    // pernas: fêmur, rótula, tíbia, fíbula e pé
    for (const sd of [-1, 1]) {
      const hip = [sd * 0.09, H + 0.01, pz - 0.04]; const spl = rng.range(0, 0.25); const bend = rng.range(0, 0.4);
      const kn = [hip[0] + sd * Math.sin(spl) * 0.43, H + 0.02 + bend * 0.12, hip[2] - Math.cos(spl) * 0.43];
      const an = [kn[0] + sd * Math.sin(spl * 0.6) * 0.4, H + 0.02, kn[2] - Math.cos(spl * 0.6) * 0.4 * (1 - bend * 0.15)];
      parts.push(sphere(0.024, hip[0] + sd * 0.02, hip[1], hip[2] + 0.01, C, { ws: 7, hs: 5 })); // cabeça do fêmur
      boneSeg(parts, [hip[0] + sd * 0.03, hip[1], hip[2]], kn, 0.017, 0.014, C, 1.9); // fêmur
      parts.push(sphere(0.02, kn[0], kn[1] + 0.02, kn[2], CD, { ws: 6, hs: 4, sy: 0.7 })); // rótula
      boneSeg(parts, [kn[0] - sd * 0.008, kn[1], kn[2] - 0.01], an, 0.016, 0.011, C, 1.6); // tíbia
      boneSeg(parts, [kn[0] + sd * 0.025, kn[1] - 0.005, kn[2] - 0.02], [an[0] + sd * 0.02, an[1], an[2] + 0.01], 0.006, 0.006, CD, 1.3); // fíbula
      const fa = rng.range(-0.4, 0.4) + sd * 0.25; parts.push(box(0.05, 0.03, 0.06, an[0], H - 0.01, an[2] - 0.035, fa, CD, 0.5)); // calcanhar e tarso
      for (let f = 0; f < 5; f++) { const ox = (f - 2) * 0.012 * sd; const L = 0.11 - f * 0.008; boneSeg(parts, [an[0] + ox, H + 0.005, an[2] - 0.06], [an[0] + ox * 1.6 + Math.sin(fa) * L, H + 0.0, an[2] - 0.06 - Math.cos(fa) * L], 0.006, 0.004, C, 1.2, 4); }
    }
    if (p.rag) { // restos de roupa rasgada por cima das costelas (tiras de pano)
      const rc = rng.pick([[0.12, 0.13, 0.15], [0.2, 0.13, 0.09], [0.15, 0.17, 0.12], [0.1, 0.11, 0.09]]);
      for (let k = 0; k < 5; k++) { const z = spine[6 + k * 2] - 0.04; if (rng.chance(0.25)) continue; const w = rng.range(0.16, 0.3);
        parts.push(box(w, 0.006, rng.range(0.04, 0.08), rng.range(-0.04, 0.04), H + 0.13 + rng.range(0, 0.03), z, rng.range(-0.25, 0.25), rc.map((v) => v * rng.range(0.8, 1.15)), 1, { rz: rng.range(-0.15, 0.15) })); }
    }
  }
  put(X, 'plain', parts, p.x, y, p.z, p.rot);
}
// lixo pelo chão: papéis, latas, garrafas e sacolas
function litter(p, X) {
  const rng = X.rng; const parts = []; const n = rng.int(5, 12); const y = p.y || 0;
  for (let k = 0; k < n; k++) {
    const x = rng.range(-1.6, 1.6), z = rng.range(-1.6, 1.6), t = rng.next();
    if (t < 0.4) parts.push(box(rng.range(0.12, 0.3), 0.004, rng.range(0.12, 0.25), x, 0.005, z, rng.range(0, 6), rng.pick([[0.82, 0.8, 0.74], [0.7, 0.68, 0.62], [0.6, 0.55, 0.45], [0.75, 0.3, 0.2]]), 1));
    else if (t < 0.65) parts.push(cyl(0.033, 0.033, 0.12, 8, x, 0.033, z, rng.pick([[0.7, 0.1, 0.1], [0.7, 0.72, 0.75], [0.1, 0.35, 0.6], [0.15, 0.5, 0.15]]), 0.5, { rz: Math.PI / 2, ry: rng.range(0, 6) }));
    else if (t < 0.85) parts.push(cyl(0.035, 0.04, 0.25, 8, x, 0.04, z, rng.pick([[0.12, 0.32, 0.12], [0.35, 0.2, 0.08], [0.6, 0.75, 0.8]]), 0.5, { rz: Math.PI / 2, ry: rng.range(0, 6) }));
    else parts.push(sphere(rng.range(0.1, 0.18), x, 0.06, z, rng.pick([[0.85, 0.85, 0.85], [0.15, 0.15, 0.16], [0.6, 0.15, 0.12]]), { ico: true, detail: 0, jitter: 0.35, seed: rng.next() * 50, sy: 0.4 }));
  }
  put(X, 'plain', parts, p.x, y, p.z, p.rot);
}
// mato e grama crescendo nas rachaduras
function weeds(p, X) {
  const rng = X.rng; const parts = []; const n = rng.int(2, 5); const y = p.y || 0;
  for (let c = 0; c < n; c++) {
    const cx = rng.range(-1.2, 1.2), cz = rng.range(-1.2, 1.2), dry = rng.chance(0.35);
    const col = dry ? [0.42, 0.38, 0.2] : rng.pick([[0.2, 0.32, 0.1], [0.25, 0.38, 0.12], [0.3, 0.36, 0.14]]);
    for (let k = 0; k < rng.int(10, 20); k++) parts.push(cone(rng.range(0.015, 0.03), rng.range(0.25, 0.75) * (p.s || 1), 3, cx + rng.range(-0.25, 0.25), 0, cz + rng.range(-0.25, 0.25), col, { rx: rng.range(-0.45, 0.45), rz: rng.range(-0.45, 0.45) }));
    if (rng.chance(0.3)) parts.push(sphere(rng.range(0.15, 0.3), cx, 0.05, cz, sc(col, 0.85), { ico: true, detail: 1, jitter: 0.3, seed: rng.next() * 40, sy: 0.55 }));
  }
  put(X, 'plain', parts, p.x, y, p.z, p.rot);
}
function clubSign(p, X) {
  const parts = [box(0.14, 3.2, 0.14, -2.6, 0, 0, 0, [0.4, 0.4, 0.42], 0.5), box(0.14, 3.2, 0.14, 2.6, 0, 0, 0, [0.4, 0.4, 0.42], 0.5), box(5.6, 1.0, 0.12, 0, 2.4, 0, 0, [0.15, 0.32, 0.5], 0.5)];
  put(X, 'metal', parts, p.x, 0, p.z, p.rot);
  X.sign && X.sign(p.text, p.x + Math.sin(p.rot) * 0.07, 2.62, p.z + Math.cos(p.rot) * 0.07, p.rot, 5.0);
}

const BUILDERS = {
  poolDeck, lounger, umbrella, bones, litter, weeds, clubSign,
  naveCaida, fenix,
  car: (p, X) => car(p, X), policeCar: (p, X) => car(p, X, 'police'), van: (p, X) => van(p, X), ambulance: (p, X) => van(p, X, true),
  bus, truck, tankWreck, apc, heli, barrier, sandbags, barricade, streetlight, trafficlight, pole, tree, rubble, debris, crater,
  bench, fence: (p, X) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); const L = (p.len || 10) / 2; fenceLine(X, p.x - c * L, p.z + s * L, p.x + c * L, p.z - s * L); },
  fenceRing, container, forklift, chimney, tank: storageTank, barrels, barrel, hangar, tower: watchtower, heliPad, flagpole, station, campfire,
  bau: (p, X) => bau(p, X), tent: (p, X) => tent(p, X), medtent: (p, X) => tent({ ...p, s: 1.3 }, X, true), camptable: (p, X) => table(p, X), radiotable: (p, X) => table(p, X, 'radio'),
  pine, bush, log, rock, moto, playground, palm, lifeguard, kiosk, trashbags, dumpster, hydrant, streetsign, newsbox, trashcan, cones, powerline,
  stall, campwall, court, radioTower, bunker, crane, boat, pier, fishPier, hideout, nest, crystal, spire, slab, craterRim, wreckShip, statue, plaza, path: pathProp,
};
// Para carregar mais rápido: objetos que se repetem muito (mato, lixo, árvores, carros…) são montados
// poucas vezes (algumas variações) e depois só copiados para cada lugar, já girados e no tamanho certo.
const TPL_N = { weeds: 10, trashbags: 8, litter: 10, bones: 8, tree: 8, pine: 6, bush: 8, car: 3, policeCar: 2 };
const TPL_SCALE = new Set(['tree', 'pine', 'bush', 'weeds']);
const TPL = new Map();
function buildFromTemplate(p, X, f) {
  const N = TPL_N[p.type]; const h = Math.abs(Math.floor(p.x * 73.13 + p.z * 37.71)) % N; const sc = TPL_SCALE.has(p.type);
  const key = [p.type, h, p.burned ? 1 : 0, p.burnt ? 1 : 0, p.dead ? 1 : 0, p.flipped ? 1 : 0, p.color ?? '', p.rag ? 1 : 0, p.scatter ? 1 : 0, sc ? '' : (p.s ?? 1)].join('|');
  let t = TPL.get(key);
  if (!t) {
    t = { geo: [], col: [] }; const seed = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const q = { ...p, x: 0, z: 0, rot: 0, y: 0, trunk: null, s: sc ? 1 : p.s };
    f(q, { ...X, rng: new RNG(seed), add: (mat, g) => t.geo.push([mat, g]), col: (c) => t.col.push(c), decal: () => {}, sign: () => {} });
    TPL.set(key, t);
  }
  const s = sc ? (p.s || 1) : 1, y = p.y || 0, r = p.rot || 0, cr = Math.cos(r), sr = Math.sin(r);
  for (const [mat, g0] of t.geo) { const g = g0.clone(); if (s !== 1) g.scale(s, s, s); xform(g, p.x, y, p.z, 0, r, 0); X.add(mat, g, p.x, p.z); }
  for (const c of t.col) { const ox = (c.x || 0) * s, oz = (c.z || 0) * s; X.col({ ...c, x: p.x + ox * cr + oz * sr, z: p.z - ox * sr + oz * cr, hx: c.hx * s, hz: c.hz * s, rot: (c.rot || 0) + r, y0: (c.y0 || 0) * s + y, y1: c.y1 * s + y }); }
  if (p.trunk) { const c = p.trunk; c.x = p.x - Math.sin(r) * 2.5; c.z = p.z - Math.cos(r) * 2.5; c.rot = r + Math.PI; c.y = 0; c.carTrunk = true; }
}
export function buildProp(p, X) { const f = BUILDERS[p.type]; if (!f) return; if (TPL_N[p.type] && !p.drive) buildFromTemplate(p, X, f); else f(p, X); }

// ---------- Recipientes de saque ----------
export const CONTAINER_INFO = {
  armario: { name: 'Armário', h: 1.9 }, armario_armas: { name: 'Armário de armas', h: 2.0 }, armario_medico: { name: 'Armário médico', h: 1.8 },
  gaveta: { name: 'Gaveteiro', h: 1.3 }, arquivo: { name: 'Arquivo', h: 1.3 }, geladeira: { name: 'Geladeira', h: 1.8 }, caixa: { name: 'Caixa de madeira', h: 0.8 },
  caixa_militar: { name: 'Caixa militar', h: 0.6 }, ferramentas: { name: 'Caixa de ferramentas', h: 1.0 }, cofre: { name: 'Cofre', h: 0.9 },
  mochila: { name: 'Mochila abandonada', h: 0.4 }, corpo: { name: 'Corpo', h: 0.3 }, porta_malas: { name: 'Porta-malas', h: 1.0 }, entulho: { name: 'Monte de entulho', h: 0.6 },
  capsula: { name: 'Cápsula alienígena', h: 1.4 }, suprimento: { name: 'Caixa de suprimentos', h: 0.9 }, carga: { name: 'Carga perdida', h: 1.0 }, coronel: { name: 'Corpo do Coronel Barros', h: 0.3 },
  ogiva: { name: 'Estojo da Ogiva Ômega', h: 1.0 }, remedios: { name: 'Estoque da farmácia', h: 1.8 },
};
export function buildContainer(c, X) {
  const rng = X.rng; const t = c.type; const x = c.x, z = c.z, r = c.rot || 0, y = c.y ?? 0.15;
  const P = (mat, parts, hx, hz, h) => { put(X, mat, parts, x, y, z, r); if (hx) col(X, x, z, hx, hz, r, y + h); };
  switch (t) {
    case 'armario': P('wood', [box(1.0, 1.9, 0.55, 0, 0, 0, 0, [0.62, 0.48, 0.34], 0.5), box(0.02, 1.7, 0.02, 0, 0.1, 0.28, 0, [0.2, 0.15, 0.1], 1)], 0.5, 0.3, 1.9); break;
    case 'armario_armas': P('mil', [box(1.0, 2.0, 0.5, 0, 0, 0, 0, [0.85, 0.9, 0.8], 0.5), box(0.02, 1.8, 0.02, 0, 0.1, 0.26, 0, [0.15, 0.15, 0.15], 1)], 0.5, 0.28, 2); break;
    case 'armario_medico': case 'remedios':
      P('plain', [box(1.0, 1.8, 0.45, 0, 0, 0, 0, [0.92, 0.92, 0.9], 0.5), box(0.4, 0.12, 0.02, 0, 1.3, 0.235, 0, [0.8, 0.08, 0.06], 1), box(0.12, 0.4, 0.02, 0, 1.16, 0.235, 0, [0.8, 0.08, 0.06], 1)], 0.5, 0.25, 1.8); break;
    case 'gaveta': case 'arquivo': P('metal', [box(0.55, 1.3, 0.6, 0, 0, 0, 0, [0.55, 0.57, 0.58], 0.5), box(0.5, 0.02, 0.02, 0, 0.4, 0.31, 0, [0.2, 0.2, 0.2], 1), box(0.5, 0.02, 0.02, 0, 0.85, 0.31, 0, [0.2, 0.2, 0.2], 1)], 0.3, 0.32, 1.3); break;
    case 'geladeira': P('plain', [box(0.8, 1.8, 0.7, 0, 0, 0, 0, [0.9, 0.9, 0.88], 0.5), box(0.04, 0.5, 0.04, 0.3, 1.1, 0.37, 0, [0.6, 0.6, 0.6], 1)], 0.4, 0.37, 1.8); break;
    case 'caixa': case 'carga': P('wood', [box(1.1, 0.85, 1.0, 0, 0, 0, 0, t === 'carga' ? [0.85, 0.55, 0.35] : [0.8, 0.68, 0.5], 0.5)], 0.55, 0.5, 0.85);
      if (t === 'carga') put(X, 'plain', [box(1.12, 0.12, 1.02, 0, 0.45, 0, 0, [0.9, 0.75, 0.05], 1)], x, y, z, r); break;
    case 'caixa_militar': P('mil', [box(1.2, 0.6, 0.7, 0, 0, 0, 0, [1, 1, 1], 0.6)], 0.6, 0.35, 0.6); break;
    case 'ferramentas': P('metal', [box(0.9, 1.0, 0.5, 0, 0, 0, 0, [0.7, 0.12, 0.08], 0.5), box(0.92, 0.02, 0.52, 0, 0.5, 0, 0, [0.2, 0.2, 0.2], 1)], 0.45, 0.25, 1); break;
    case 'cofre': P('metal', [box(0.8, 0.9, 0.7, 0, 0, 0, 0, [0.18, 0.2, 0.22], 0.5), cyl(0.1, 0.1, 0.05, 10, 0.15, 0.45, 0.36, [0.7, 0.65, 0.4], 1, { rx: Math.PI / 2 })], 0.4, 0.35, 0.9); break;
    case 'mochila': P('fabric', [box(0.45, 0.25, 0.6, 0, 0, 0, 0.2, [0.35, 0.4, 0.25], 0.8), box(0.35, 0.2, 0.3, 0, 0.2, 0.1, 0.2, [0.3, 0.35, 0.22], 0.8)]); break;
    case 'corpo': case 'coronel': {
      const c1 = t === 'coronel' ? [0.3, 0.35, 0.22] : (c.soldier ? [0.32, 0.36, 0.24] : rng.pick([[0.3, 0.3, 0.45], [0.45, 0.3, 0.25], [0.4, 0.4, 0.38]]));
      P('fabric', [box(0.5, 0.25, 0.75, 0, 0, 0, 0, c1, 0.8), box(0.2, 0.2, 0.85, -0.13, 0, -0.78, 0.1, [0.2, 0.2, 0.22], 0.8), box(0.2, 0.2, 0.85, 0.13, 0, -0.8, -0.1, [0.2, 0.2, 0.22], 0.8), box(0.65, 0.15, 0.15, 0.5, 0.05, 0.2, 0.7, c1, 0.8), sphere(0.15, 0, 0.12, 0.55, [0.55, 0.42, 0.33])]);
      X.decal('scorch', x, z, 2.2); break;
    }
    case 'entulho': rubble({ x, z, rot: r, s: 0.45 }, X); break;
    case 'capsula': P('alien', [sphere(0.8, 0, 0.7, 0, [1, 1, 1], { sy: 1.4, ws: 12, hs: 8 }), cyl(0.9, 1.1, 0.4, 8, 0, 0, 0, [0.6, 0.6, 0.6], 0.5)], 0.8, 0.8, 1.6);
      X.add('glow', sphere(0.35, x, y + 1.2, z, [0.3, 2.8, 2.4]), x, z); break;
    case 'suprimento': P('mil', [box(1.2, 0.9, 1.2, 0, 0, 0, 0, [1, 1, 1], 0.6)], 0.6, 0.6, 0.9);
      put(X, 'fabric', [box(3, 0.03, 2.4, 1.6, 0.05, 0, 0.3, [0.85, 0.85, 0.82], 0.4, { rz: 0.05 })], x, y, z, r); break;
    case 'ogiva': case 'porta_malas': case 'peca': break; // o próprio carro / objeto dinâmico
    default: P('wood', [box(0.8, 0.8, 0.8, 0, 0, 0, 0, [0.8, 0.7, 0.5], 0.5)], 0.4, 0.4, 0.8);
  }
}
