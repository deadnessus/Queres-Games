// Natureza e coisas do chão feitas com detalhe: árvores grandes, pinheiros, arbustos, toras, fogueira e lixo.
import * as THREE from 'three';
import { box, cyl, sphere, prep, xform, merge } from './geom.js';
import { TRASH } from '../gfx/ground.js';

const sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
function put(X, mat, parts, x, y, z, ry = 0) { const g = merge(parts.filter(Boolean)); if (!g) return; xform(g, x, y, z, 0, ry, 0); X.add(mat, g, x, z); }
const col = (X, x, z, hx, hz, rot, y1, y0 = 0) => X.col({ x, z, hx, hz, rot, y0, y1, kind: 'prop' });

// galho/tronco: tubo que segue uma lista de pontos e vai afinando; na base abre em raízes
function limb(P, r0, r1, seg, c, o = {}) {
  const n = P.length, pos = [], uv = [], nor = [], colr = [], idx = []; let L = 0; const T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (i) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
    A.copy(up).addScaledVector(T, -up.dot(T)); if (A.lengthSq() < 1e-4) A.set(0, 0, 1); A.normalize(); up.copy(A); B.crossVectors(T, A);
    const t = i / (n - 1), r = r0 + (r1 - r0) * Math.pow(t, o.pow || 0.85);
    for (let k = 0; k <= seg; k++) { const an = k / seg * Math.PI * 2; let q = r; if (o.root) q *= 1 + Math.exp(-P[i][1] * 2.4) * (0.55 + 0.55 * Math.pow(Math.abs(Math.cos(an * 2.5 + 0.6)), 2)); q *= 1 + 0.07 * Math.sin(an * 3 + i * 1.7);
      const x = Math.cos(an), y = Math.sin(an), nx = A.x * x + B.x * y, ny = A.y * x + B.y * y, nz = A.z * x + B.z * y; pos.push(P[i][0] + nx * q, P[i][1] + ny * q, P[i][2] + nz * q); nor.push(nx, ny, nz); uv.push(k / seg * Math.max(1, Math.round(r0 * 4)), L * 0.45); const d = o.root ? 0.72 + 0.28 * Math.min(1, P[i][1] * 1.2) : 1; colr.push(c[0] * d, c[1] * d, c[2] * d); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); return g;
}
// caminho curvo: sai de um ponto numa direção e vai subindo (ou caindo)
function sweep(rng, p, a, tilt, len, n, lift, wob = 0.12) { const out = [p.slice()]; let q = p.slice(), t = tilt, an = a; const s = len / n; for (let i = 0; i < n; i++) { q = [q[0] + Math.sin(an) * Math.sin(t) * s, q[1] + Math.cos(t) * s, q[2] + Math.cos(an) * Math.sin(t) * s]; out.push(q); t += lift / n + rng.range(-wob, wob); an += rng.range(-wob, wob) * 1.6; } return out; }
// cartão de folhas dobrado no meio (não parece um papel reto) com luz macia de copa
function card(out, rng, x, y, z, w, C, c, Rc) {
  const g = new THREE.PlaneGeometry(w, w * rng.range(0.85, 1), 2, 1); const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) > 0.01) P.setZ(i, -w * 0.16);
  xform(g, 0, 0, 0, rng.range(-1.35, 0.5), rng.range(0, 6.283), rng.range(-0.7, 0.7)); xform(g, x, y, z);
  const n = P.count, col = new Float32Array(n * 3), N = g.attributes.normal;
  for (let i = 0; i < n; i++) { const dx = P.getX(i) - C[0], dy = P.getY(i) - C[1], dz = P.getZ(i) - C[2], l = Math.hypot(dx, dy * 1.15, dz) || 1; N.setXYZ(i, dx / l, (dy * 0.9 + Rc * 0.3) / l, dz / l); const k = (0.42 + 0.62 * Math.min(1, l / Rc)) * (0.84 + 0.24 * dy / Rc); col[i * 3] = c[0] * k; col[i * 3 + 1] = c[1] * k; col[i * 3 + 2] = c[2] * k; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.push(prep(g));
}
const GREENS = [[0.62, 0.78, 0.4], [0.5, 0.7, 0.34], [0.7, 0.8, 0.42], [0.55, 0.66, 0.36], [0.44, 0.66, 0.36]];
const FLOWERS = [[1.1, 0.8, 0.12], [0.72, 0.5, 1.05], [1.1, 0.5, 0.62]]; // ipê-amarelo, jacarandá e ipê-rosa

export function tree(p, X) {
  const rng = X.rng, s = p.s || 1, q = X.q ?? 1, dead = p.dead || p.burnt; const bc = p.burnt ? [0.2, 0.18, 0.17] : dead ? [0.86, 0.8, 0.74] : [1, 0.95, 0.88];
  const H = rng.range(4.6, 7.4), Bk = [], tips = []; const lean = rng.range(0, 0.1), la = rng.range(0, 6.28);
  const tr = sweep(rng, [0, -0.15, 0], la, lean, H, 8, 0, 0.05); const extra = [[0, -0.15, 0], [0, 0.12, 0], [0, 0.4, 0]]; const TR = [...extra, ...tr.slice(1).map((v) => [v[0], v[1] + 0.2, v[2]])];
  const r0 = 0.24 + H * 0.026; Bk.push(limb(TR, r0, r0 * 0.42, q >= 2 ? 14 : 10, bc, { root: true })); const topP = TR[TR.length - 1]; const at = (t) => { const f = t * (TR.length - 1), i = Math.min(TR.length - 2, Math.floor(f)), k = f - i; return TR[i].map((v, j) => v + (TR[i + 1][j] - v) * k); };
  const nb = rng.int(6, 8); let a0 = rng.range(0, 6.28);
  for (let i = 0; i < nb; i++) {
    a0 += 2.4 + rng.range(-0.3, 0.3); const t = 0.48 + 0.5 * i / (nb - 1), P0 = at(t), len = (3.7 - (t - 0.48) * 2.6) * rng.range(0.85, 1.15), tl = 1.12 - (t - 0.48) * 1.3; const B = sweep(rng, P0, a0, tl, len, 5, dead ? -0.2 : -0.45); const br = r0 * (0.44 - (t - 0.48) * 0.3); Bk.push(limb(B, br, br * 0.3, 7, bc)); tips.push([B[5], 1]);
    for (let j = 0; j < 3; j++) { const u = 2 + j, C = sweep(rng, B[u], a0 + (j % 2 ? 1 : -1) * rng.range(0.5, 1.1), tl - 0.1 + rng.range(-0.3, 0.2), len * rng.range(0.32, 0.5), 3, -0.3); Bk.push(limb(C, br * 0.38, br * 0.12, 5, bc)); tips.push([C[3], 0.8]); if (dead) for (let k = 0; k < 2; k++) { const D = sweep(rng, C[1 + k], a0 + rng.range(-1.6, 1.6), rng.range(0.4, 1.2), len * 0.22, 2, 0); Bk.push(limb(D, br * 0.14, 0.008, 3, bc)); } }
  }
  put(X, 'bark', Bk.map((g) => xform(g, 0, 0, 0, 0, 0, 0, s, s, s)), p.x, p.y || 0, p.z, 0);
  if (!dead) {
    const fl = rng.chance(0.3) ? rng.pick(FLOWERS) : null, base = rng.pick(GREENS), F = [], W = []; const C = [topP[0] * 0.6, H * 0.94, topP[2] * 0.6], Rc = 4.1; const per = q >= 2 ? 7 : q >= 1 ? 5 : 3;
    for (const [t, k] of tips) for (let i = 0; i < per; i++) { const R = 1.05 * k, x = t[0] + rng.range(-R, R), y = t[1] + rng.range(-R * 0.6, R * 0.8), z = t[2] + rng.range(-R, R); card(fl && rng.chance(0.78) ? W : F, rng, x, y, z, rng.range(1.7, 2.4) * (q >= 2 ? 1 : q >= 1 ? 1.12 : 1.3), C, sc(fl && W.length > F.length * 3 ? base : fl ? base : base, rng.range(0.86, 1.14)), Rc); }
    for (let i = 0; i < per * 3; i++) { const a = rng.range(0, 6.28), R = rng.range(0, 1.7); card(fl && rng.chance(0.7) ? W : F, rng, C[0] + Math.cos(a) * R, H * 1.08 + rng.range(-0.6, 1), C[2] + Math.sin(a) * R, rng.range(1.9, 2.5), C, sc(base, rng.range(0.9, 1.15)), Rc); }
    if (fl) for (const g of W) { const a = g.attributes.color; for (let i = 0; i < a.count; i++) { const k = a.getY(i) / base[1]; a.setXYZ(i, fl[0] * k, fl[1] * k, fl[2] * k); } }
    const S = (l) => l.map((g) => xform(g, 0, 0, 0, 0, 0, 0, s, s, s)); if (F.length) put(X, 'foliage', S(F), p.x, p.y || 0, p.z, 0); if (W.length) put(X, 'flower', S(W), p.x, p.y || 0, p.z, 0);
    // folhas e pétalas caídas em volta
    const D = []; for (let i = 0; i < 26; i++) { const a = rng.range(0, 6.28), R = rng.range(0.5, 3.4) * s, w = rng.range(0.05, 0.1), g = new THREE.PlaneGeometry(w * 1.7, w); prep(g, sc(fl && rng.chance(0.75) ? sc(fl, 0.8) : rng.pick([[0.55, 0.42, 0.16], [0.42, 0.46, 0.18], [0.6, 0.34, 0.14]]), rng.range(0.7, 1.1))); xform(g, Math.cos(a) * R, 0.19 + rng.range(0, 0.012), Math.sin(a) * R, -Math.PI / 2 + rng.range(-0.25, 0.25), rng.range(0, 6), 0); D.push(g); } put(X, 'plain', D, p.x, p.y || 0, p.z, 0);
  }
  col(X, p.x, p.z, r0 * 1.15 * s, r0 * 1.15 * s, 0, 4 * s + (p.y || 0), p.y || 0);
}

export function pine(p, X) {
  const rng = X.rng, s = p.s || 1, y0 = (p.y || 0) - 0.2, q = X.q ?? 1, dead = p.dead; const H = rng.range(8.5, 11.5), bc = dead ? [0.8, 0.76, 0.72] : [0.92, 0.78, 0.66], Bk = [];
  const TR = sweep(rng, [0, 0, 0], 0, 0.02, H, 7, 0, 0.018); TR.splice(1, 0, [0, 0.3, 0]); Bk.push(limb(TR, 0.3, 0.03, q >= 2 ? 11 : 8, bc, { root: true, pow: 1.0 }));
  const N = [], C = PINES[rng.int(0, PINES.length - 1)], tiers = q >= 2 ? 15 : q >= 1 ? 12 : 9; let a0 = 0;
  for (let i = 0; i < tiers; i++) { const t = i / (tiers - 1), y = 1.5 + (H - 1.9) * Math.pow(t, 0.92), L = (2.85 * Math.pow(1 - t, 0.8) + 0.42) * rng.range(0.9, 1.1), nb = t > 0.8 ? 5 : q >= 1 ? 7 : 6; a0 += 0.6;
    for (let b = 0; b < nb; b++) { const a = a0 + b / nb * 6.283 + rng.range(-0.22, 0.22), dr = 0.2 - t * 0.75 + rng.range(-0.08, 0.12), l = L * rng.range(0.82, 1.1);
      if (dead) { if (rng.chance(0.55)) { const B = sweep(rng, [0, y, 0], a, 1.45 + dr, l * 0.7, 2, 0.2); Bk.push(limb(B, 0.035, 0.008, 4, bc)); } continue; }
      for (const tw of b % 2 || q < 1 ? [0.5] : [0.75, -0.75]) { const g = new THREE.PlaneGeometry(l, l * 0.5, 3, 1); const P = g.attributes.position; for (let v = 0; v < P.count; v++) { const u = P.getX(v) / l + 0.5; P.setZ(v, -u * u * l * 0.17); } g.translate(l * 0.5, 0, 0); g.rotateX(-Math.PI / 2 + tw * 0.75); g.rotateZ(-dr); g.rotateY(a); g.translate(0, y, 0);
        const n = P.count, c = new Float32Array(n * 3), No = g.attributes.normal, k0 = rng.range(0.85, 1.15) * (0.78 + t * 0.3); for (let v = 0; v < n; v++) { const dx = P.getX(v), dz = P.getZ(v), r = Math.hypot(dx, dz), k = k0 * (0.42 + 0.68 * Math.min(1, r / Math.max(0.6, L))); c[v * 3] = C[0] * k; c[v * 3 + 1] = C[1] * k; c[v * 3 + 2] = C[2] * k; const m = Math.hypot(dx, 1.1, dz); No.setXYZ(v, dx / m, 1.1 / m, dz / m); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); N.push(prep(g)); } } }
  const S = (l) => l.map((g) => xform(g, 0, 0, 0, 0, 0, 0, s, s, s)); put(X, 'bark', S(Bk), p.x, y0, p.z, 0); if (N.length) put(X, 'needle', S(N), p.x, y0, p.z, 0);
  col(X, p.x, p.z, 0.32 * s, 0.32 * s, 0, y0 + 4, y0);
}
const PINES = [[0.6, 0.82, 0.62], [0.52, 0.76, 0.6], [0.66, 0.82, 0.54]];

export function bush(p, X) {
  const rng = X.rng, s = p.s || 1, y = (p.y || 0) - 0.05, q = X.q ?? 1, Bk = [], F = [], W = []; const base = rng.pick(GREENS), fl = rng.chance(0.4) ? rng.pick([[1.05, 0.95, 1], [1.05, 0.42, 0.55], [1, 0.8, 0.2], [0.75, 0.5, 1]]) : null; const C = [0, 0.35, 0], Rc = 1.15;
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rng.range(-0.3, 0.3), B = sweep(rng, [Math.sin(a) * 0.06, 0, Math.cos(a) * 0.06], a, rng.range(0.25, 0.95), rng.range(0.7, 1.15), 3, -0.1); Bk.push(limb(B, 0.03, 0.01, 4, [0.8, 0.72, 0.62])); for (let k = 0; k < (q >= 1 ? 6 : 4); k++) { const t = B[1 + (k % 3)]; card(fl && k === 3 ? W : F, rng, t[0] + rng.range(-0.2, 0.2), Math.max(0.28, t[1] + rng.range(-0.1, 0.25)), t[2] + rng.range(-0.2, 0.2), rng.range(0.85, 1.25), C, sc(base, rng.range(0.85, 1.15)), Rc); } }
  if (fl) for (const g of W) { const a = g.attributes.color; for (let i = 0; i < a.count; i++) { const k = 0.75 + a.getY(i) * 0.3; a.setXYZ(i, fl[0] * k, fl[1] * k, fl[2] * k); } }
  const S = (l) => l.map((g) => xform(g, 0, 0, 0, 0, 0, 0, s, s, s)); put(X, 'bark', S(Bk), p.x, y, p.z, 0); put(X, 'foliage', S(F), p.x, y, p.z, 0); if (W.length) put(X, 'flower', S(W), p.x, y, p.z, 0);
}

// ponta de tora cortada: disco com anéis e rachaduras
function cutEnd(r, x, y, z, o = {}) { const g = new THREE.CircleGeometry(r, 14); prep(g, o.c || [1, 1, 1]); return xform(g, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0); }
// tora deitada no eixo Z (casca + duas pontas serradas), devolve as peças
function timber(rng, r, L, c = [1, 0.92, 0.84]) { const P = []; for (let i = 0; i <= 5; i++) P.push([rng.range(-0.02, 0.02), rng.range(-0.015, 0.015), (i / 5 - 0.5) * L]); const b = limb(P, r, r * 0.92, 12, c); return { bark: b, ends: [cutEnd(r * 1.01, P[5][0], P[5][1], L / 2 + 0.002), cutEnd(r * 1.08, P[0][0], P[0][1], -L / 2 - 0.002, { ry: Math.PI })] }; }
export function log(p, X) {
  const rng = X.rng, s = p.s || 1, y = p.y || 0, L = 5 * s, r = 0.32 * s, T = timber(rng, r, L), Bk = [T.bark], E = T.ends; for (const g of [T.bark, ...T.ends]) g.translate(0, r * 0.94, 0);
  for (let k = 0; k < 3; k++) { const a = rng.range(0.3, 2.8), z = rng.range(-0.4, 0.4) * L, l = rng.range(0.25, 0.6); const P = [[Math.cos(a) * r * 0.8, r + Math.sin(a) * r * 0.8, z], [Math.cos(a) * (r + l), r + Math.sin(a) * (r + l), z + 0.12]]; Bk.push(limb(P, 0.075 * s, 0.055 * s, 7, [1, 0.9, 0.82])); E.push(xform(cutEnd(0.057 * s, 0, 0, 0), P[1][0], P[1][1], P[1][2], 0, Math.atan2(Math.cos(a), 0.12 / l), 0)); }
  const M = []; for (let k = 0; k < 9; k++) { const z = rng.range(-0.42, 0.42) * L, a = rng.range(0.6, 2.5); M.push(sphere(rng.range(0.1, 0.22) * s, Math.cos(a) * r * 0.9, r + Math.sin(a) * r * 0.88, z, sc([0.3, 0.42, 0.14], rng.range(0.7, 1.2)), { ico: true, detail: 2, jitter: 0.14, seed: k * 7, sy: 0.35 })); } // musgo
  for (let k = 0; k < 5; k++) { const z = rng.range(-0.3, 0.3) * L, h = rng.range(0.06, 0.12); M.push(cyl(0.012, 0.018, h, 6, r * 0.55, r * 1.72, z, [0.85, 0.8, 0.7]), sphere(rng.range(0.035, 0.06), r * 0.55, r * 1.72 + h, z, [0.72, 0.42, 0.24], { ws: 10, hs: 6, sy: 0.6 })); } // cogumelos
  put(X, 'bark', Bk, p.x, y, p.z, p.rot); put(X, 'woodend', E, p.x, y, p.z, p.rot); put(X, 'plain', M, p.x, y, p.z, p.rot); col(X, p.x, p.z, r, L / 2, p.rot, y + r * 1.9, y);
}
// Fogueira: roda de pedras, cinza, brasas acesas e toras de verdade encostadas umas nas outras
export function campfire(p, X) {
  const rng = X.rng, S = [], Bk = [], E = [], G = [], A = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rng.range(-0.08, 0.08), r = rng.range(0.17, 0.25); S.push(sphere(r, Math.cos(a) * 0.95, 0.07, Math.sin(a) * 0.95, sc([0.86, 0.84, 0.8], rng.range(0.6, 1)), { ico: true, detail: 2, jitter: 0.08, seed: i * 9.1, sy: rng.range(0.65, 0.9), ry: rng.range(0, 6) })); }
  { const d = new THREE.CircleGeometry(0.88, 20); d.rotateX(-Math.PI / 2); prep(d, [0.16, 0.15, 0.145]); d.translate(0, 0.045, 0); A.push(d); for (let i = 0; i < 26; i++) { const a = rng.range(0, 6.28), r = Math.sqrt(rng.next()) * 0.75; A.push(sphere(rng.range(0.03, 0.08), Math.cos(a) * r, 0.06, Math.sin(a) * r, sc([0.13, 0.12, 0.12], rng.range(0.5, 2.4)), { ico: true, detail: 1, jitter: 0.25, seed: i })); } }
  for (let i = 0; i < 22; i++) { const a = rng.range(0, 6.28), r = Math.sqrt(rng.next()) * 0.5; G.push(sphere(rng.range(0.025, 0.06), Math.cos(a) * r, 0.085, Math.sin(a) * r, rng.pick([[2.6, 0.7, 0.12], [2.0, 0.42, 0.06], [3.0, 1.1, 0.25]]), { ico: true, detail: 1, jitter: 0.25, seed: i * 3 })); } // brasas
  for (let i = 0; i < 6; i++) { // toras em pé, encostadas em cima; a ponta de dentro está queimada
    const a = i / 6 * 6.283 + rng.range(-0.2, 0.2), r = rng.range(0.07, 0.1), L = rng.range(1.05, 1.3), T = timber(rng, r, L), cc = T.bark.attributes.color, pz = T.bark.attributes.position; for (let v = 0; v < cc.count; v++) { const k = Math.min(1, Math.max(0.1, 0.75 - pz.getZ(v) / L * 1.5)); cc.setXYZ(v, k, k * 0.92, k * 0.84); }
    { const c2 = T.ends[0].attributes.color; for (let v = 0; v < c2.count; v++) c2.setXYZ(v, 0.1, 0.09, 0.09); }
    for (const g of [T.bark, ...T.ends]) { g.translate(0, 0, -L / 2 - 0.03); xform(g, 0, 0.86, 0, -0.88, 0, 0); xform(g, 0, 0, 0, 0, a, 0); } Bk.push(T.bark); E.push(...T.ends); }
  for (let i = 0; i < 6; i++) { const T = timber(rng, 0.1, 1.0), k = i < 3 ? i : i < 5 ? i - 2.5 : 1, h = i < 3 ? 0.1 : i < 5 ? 0.27 : 0.44; for (const g of [T.bark, ...T.ends]) xform(g, 2.1 + (k - 1) * 0.21, h, -0.9, 0, 0, 0); Bk.push(T.bark); E.push(...T.ends); } // pilha de lenha ao lado
  put(X, 'concrete', S, p.x, 0.15, p.z, 0); put(X, 'plain', A, p.x, 0.15, p.z, 0); put(X, 'glow', G, p.x, 0.15, p.z, 0); put(X, 'bark', Bk, p.x, 0.15, p.z, 0); put(X, 'woodend', E, p.x, 0.15, p.z, 0);
  col(X, p.x + 2.1, p.z - 0.9, 0.35, 0.5, 0, 0.7, 0);
}

// ---------- lixo de verdade: metal, papelão, madeira, vidro, plástico e papel ----------
const uvr = (g, k) => { const [a, b, w, h] = TRASH[k], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (a + 0.02 * w + u.getX(i) * w * 0.96) / 4, 1 - (b + 0.02 * h + (1 - u.getY(i)) * h * 0.96) / 4); return g; };
const raw = (w, h, d, k, c = [1, 1, 1]) => prep(uvr(new THREE.BoxGeometry(w, h, d), k), c);
function crumple(w, h, k, rng, amp, c = [1, 1, 1], n = 6) { const g = new THREE.PlaneGeometry(w, h, n, n); g.rotateX(-Math.PI / 2); const P = g.attributes.position, a = rng.range(0, 6), b = rng.range(3, 9) / w, e = rng.range(3, 9) / h; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, Math.abs(Math.sin(x * b + a) * Math.cos(z * e + a * 2)) * amp + Math.abs(Math.sin((x + z) * b * 1.7)) * amp * 0.5); } g.computeVertexNormals(); return prep(uvr(g, k), c); }
function can(rng, k) { const g = new THREE.CylinderGeometry(0.034, 0.034, 0.125, 14, 5, true), P = g.attributes.position, d = rng.range(0, 6.28), a = rng.range(0.1, 0.55); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i), an = Math.atan2(z, x), m = Math.max(0, Math.cos(an - d)) * a * Math.exp(-(y * y) / 0.0012), t = Math.abs(y) > 0.055 ? 0.86 : 1; P.setX(i, x * (1 - m) * t); P.setZ(i, z * (1 - m) * t); } g.computeVertexNormals(); const out = [prep(uvr(g, k))]; for (const s of [-1, 1]) { const c = new THREE.CircleGeometry(0.029, 12); c.rotateX(-s * Math.PI / 2); c.translate(0, s * 0.0605, 0); out.push(prep(uvr(c, 'metal'), [0.95, 0.95, 1])); } const m = merge(out); xform(m, 0, 0.034, 0, Math.PI / 2, rng.range(0, 6), rng.range(0, 3)); return m; }
function carton(rng, w, h, d, open) { const t = 0.008, o = [], C = [1, 1, 1]; const a = raw(w, h, t, 'card', C); a.translate(0, h / 2, d / 2); const b = raw(w, h, t, 'card', C); b.translate(0, h / 2, -d / 2); const e = raw(t, h, d, 'cardS', [1.15, 1.15, 1.15]); e.translate(w / 2, h / 2, 0); const f = raw(t, h, d, 'cardS', [1.15, 1.15, 1.15]); f.translate(-w / 2, h / 2, 0); const g = raw(w, t, d, 'cardS'); g.translate(0, t, 0); o.push(a, b, e, f, g);
  if (open) for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const fl = raw(sx ? w * 0.45 : w * 0.96, t, sz ? d * 0.45 : d * 0.96, 'cardS', [1.2, 1.2, 1.2]); fl.translate(sx * w * 0.225, 0, sz * d * 0.225); const A = rng.range(0.25, 1.15); xform(fl, 0, 0, 0, sz * A, 0, -sx * A); fl.translate(sx * w / 2, h, sz * d / 2); o.push(fl); } else { const l = raw(w, t, d, 'card'); l.translate(0, h, 0); o.push(l); } return merge(o); }
function bottle(rng, c, plastic) { const L = [[0.0, 0], [0.034, 0.002], [0.037, 0.02], [0.037, 0.15], [0.034, 0.175], [0.018, 0.21], [0.0135, 0.23], [0.0135, 0.27], [0.016, 0.272], [0.016, 0.285], [0, 0.285]].map((v) => new THREE.Vector2(v[0], v[1])); const g = prep(new THREE.LatheGeometry(L, 14), c), lb = new THREE.CylinderGeometry(0.0376, 0.0376, 0.07, 14, 1, true); lb.translate(0, 0.095, 0); const l = prep(uvr(lb, 'label'), plastic ? [0.85, 1, 1.15] : [1, 0.96, 0.85]); const cp = cyl(0.0175, 0.0175, 0.02, 10, 0, 0.272, 0, plastic ? [0.15, 0.4, 0.8] : [0.75, 0.62, 0.2]); return [g, l, cp]; }
function plank(rng, L) { const w = rng.range(0.09, 0.16), g = box(w, 0.028, L, 0, 0, 0, 0, sc([1, 0.96, 0.9], rng.range(0.65, 1.05)), 0.9, { u0: rng.next(), v0: rng.next() }), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) > L * 0.49) P.setZ(i, P.getZ(i) - (P.getX(i) > 0 ? 0 : rng.range(0.06, 0.2))); return g; } // ponta quebrada

export function litter(p, X) {
  const rng = X.rng, B = { trash: [], tin: [], wood: [], bottle: [], plain: [] }, n = rng.int(6, 11), y = p.y || 0; const big = rng.chance(0.55);
  const spot = (r = 1.7) => [rng.range(-r, r), rng.range(-r, r), rng.range(0, 6.28)]; const place = (g, r) => { const [x, z, a] = r || spot(); return xform(g, x, 0.004, z, 0, a, 0); };
  if (big) { const t = rng.int(0, 3); if (t === 0) { B.trash.push(place(carton(rng, rng.range(0.4, 0.62), rng.range(0.28, 0.42), rng.range(0.34, 0.46), true))); if (rng.chance(0.6)) B.trash.push(place(carton(rng, 0.34, 0.24, 0.26, false))); }
    else if (t === 1) for (let k = 0; k < rng.int(3, 6); k++) { const g = plank(rng, rng.range(0.6, 1.7)); xform(g, 0, 0.02 + k * 0.024, 0, 0, 0, rng.range(-0.05, 0.05)); B.wood.push(place(g, [rng.range(-0.5, 0.5), rng.range(-0.5, 0.5), rng.range(0, 6.28)])); }
    else if (t === 2) { B.tin.push(place(crumple(rng.range(0.7, 1.2), rng.range(0.5, 0.8), 'rust', rng, 0.07))); const g = prep(uvr(new THREE.CylinderGeometry(0.04, 0.04, rng.range(0.7, 1.3), 10, 1, true), 'rust')); xform(g, 0, 0.045, 0, 0, 0, Math.PI / 2); B.tin.push(place(g)); }
    else { const g = new THREE.TorusGeometry(0.25, 0.095, 9, 22); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * 6) % 1, u.getY(i)); prep(uvr(g, 'tire')); xform(g, 0, 0.095, 0, Math.PI / 2, 0, 0); B.trash.push(place(g)); } }
  for (let k = 0; k < n; k++) { const t = rng.next();
    if (t < 0.2) B.tin.push(place(can(rng, rng.pick(['can1', 'can2']))));
    else if (t < 0.36) { const pl = rng.chance(0.5), o = bottle(rng, pl ? [0.75, 0.9, 1] : rng.pick([[0.12, 0.42, 0.16], [0.42, 0.2, 0.06]]), pl), r = spot(); for (const g of o) xform(g, 0, 0.038, 0, 0, 0, Math.PI / 2); B.bottle.push(place(o[0], r)); B.trash.push(place(o[1], r)); B.plain.push(place(o[2], r)); }
    else if (t < 0.52) B.trash.push(place(crumple(0.42, 0.56, 'news', rng, rng.range(0.012, 0.05), [1, 1, 1], 7)));
    else if (t < 0.62) { const w = 0.36, g = raw(w, 0.035, w, 'cardS'), l = raw(w, 0.006, w, 'pizza'), a = rng.range(0.5, 2.2); g.translate(0, 0.018, 0); l.translate(0, 0, w / 2); xform(l, 0, 0.037, -w / 2, -a, 0, 0); B.trash.push(place(merge([g, l]))); }
    else if (t < 0.72) { const g = new THREE.SphereGeometry(0.09, 10, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i); P.setXYZ(i, a * 1.0, b * 1.35, P.getZ(i) * 0.28 * (1 + 0.5 * Math.sin(a * 60 + b * 47))); } g.computeVertexNormals(); prep(uvr(g, 'snack')); xform(g, 0, 0.022, 0, -Math.PI / 2, 0, 0); B.tin.push(place(g)); }
    else if (t < 0.82) B.trash.push(place(sphere(rng.range(0.03, 0.055), 0, 0.03, 0, [1, 1, 1], { ico: true, detail: 2, jitter: 0.2, seed: k * 5.3 }))), uvr(B.trash[B.trash.length - 1], 'paper');
    else if (t < 0.9) { const g = raw(0.07, 0.19, 0.07, 'milk'); g.translate(0, 0.095, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0.18) P.setX(i, P.getX(i) * 0.1); if (rng.chance(0.75)) xform(g, 0, 0.036, 0, Math.PI / 2, 0, 0); B.trash.push(place(g)); }
    else B.wood.push(place(plank(rng, rng.range(0.25, 0.7)))); }
  for (const k in B) if (B[k].length) put(X, k, B[k], p.x, y, p.z, p.rot);
}
// Sacos de lixo de plástico, com dobras e nó em cima
export function trashbags(p, X) {
  const rng = X.rng, B = [], n = rng.int(3, 6), cols = [[0.24, 0.24, 0.26], [0.24, 0.24, 0.26], [0.2, 0.42, 0.26], [0.26, 0.36, 0.62], [1.7, 1.7, 1.65]];
  for (let i = 0; i < n; i++) { const R = rng.range(0.27, 0.4), c = rng.pick(cols), g = new THREE.SphereGeometry(1, 20, 14), P = g.attributes.position, f = rng.int(7, 11), ph = rng.range(0, 6), sq = rng.range(0.78, 0.98);
    for (let v = 0; v < P.count; v++) { let x = P.getX(v), y = P.getY(v), z = P.getZ(v); const an = Math.atan2(z, x), up = Math.max(0, y), fold = 1 + (0.05 + 0.16 * up * up) * Math.sin(an * f + ph + y * 2) + 0.045 * Math.sin(an * 5 - y * 9 + ph); const neck = y > 0.55 ? Math.max(0.09, 1 - (y - 0.55) * 1.75) : 1; x *= fold * neck; z *= fold * neck; if (y > 0.93) { y += 0.16; x *= 2.2; z *= 2.2; } if (y < -0.62) { y = -0.62; } P.setXYZ(v, x * R, (y + 0.62) * R * sq, z * R); }
    g.computeVertexNormals(); const u = g.attributes.uv; prep(uvr(g, 'bag'), sc(c, rng.range(0.85, 1.15))); xform(g, rng.range(-0.75, 0.75), i > 3 ? R * 0.9 : 0.005, rng.range(-0.45, 0.45), rng.range(-0.2, 0.2), rng.range(0, 6), rng.range(-0.2, 0.2)); B.push(g); }
  put(X, 'bag', B, p.x, p.y || 0, p.z, p.rot);
  const o = { ...X, rng }; if (rng.chance(0.7)) { const q = []; const c = carton(rng, 0.44, 0.32, 0.36, true); xform(c, 0.95, 0, 0.3, 0, rng.range(0, 6), 0); q.push(c); put(o, 'trash', q, p.x, p.y || 0, p.z, p.rot); }
}
// Mato: capim alto, folhas largas e florzinhas nas rachaduras (balança e dobra quando alguém passa)
export function weeds(p, X) {
  const rng = X.rng, L = [], n = rng.int(3, 6), y = p.y || 0, sS = p.s || 1; const blade = (x, z, h, w, a, bend, c) => { const pos = [], idx = [], co = [], nn = 4, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= nn; i++) { const t = i / nn, k = w * (1 - Math.pow(t, 1.6)), o = bend * t * t; for (const s of [-1, 1]) { pos.push(x + sa * o + ca * k * s, h * t * (1 - bend * 0.25 * t), z + ca * o - sa * k * s); const q = 0.5 + 0.65 * t; co.push(c[0] * q, c[1] * q, c[2] * q); } } for (let i = 0; i < nn; i++) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); const N = new Float32Array(pos.length); for (let i = 0; i < N.length; i += 3) { N[i] = sa * 0.4; N[i + 1] = 0.9; N[i + 2] = ca * 0.4; } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return prep(g); };
  for (let c = 0; c < n; c++) { const cx = rng.range(-1.2, 1.2), cz = rng.range(-1.2, 1.2), dry = rng.chance(0.2), k = rng.next(), co = dry ? [0.42, 0.34, 0.14] : rng.pick([[0.13, 0.25, 0.045], [0.17, 0.29, 0.06], [0.1, 0.22, 0.05]]);
    if (k < 0.62) for (let i = 0; i < 22; i++) L.push(blade(cx + rng.range(-0.18, 0.18), cz + rng.range(-0.18, 0.18), rng.range(0.3, 0.85) * sS, rng.range(0.008, 0.016), rng.range(0, 6.28), rng.range(0.05, 0.35), sc(co, rng.range(0.8, 1.2))));
    else { for (let i = 0; i < 11; i++) L.push(blade(cx, cz, rng.range(0.16, 0.36) * sS, rng.range(0.03, 0.055), i / 11 * 6.28 + rng.range(-0.2, 0.2), rng.range(0.2, 0.42), sc(co, rng.range(0.8, 1.15)))); const f = rng.pick([[1, 0.82, 0.1], [0.95, 0.95, 0.95], [0.85, 0.45, 0.85]]); for (let i = 0; i < 4; i++) { const h = rng.range(0.25, 0.5) * sS, x = cx + rng.range(-0.12, 0.12), z = cz + rng.range(-0.12, 0.12); L.push(blade(x, z, h, 0.005, 0, 0.02, co)); for (let q = 0; q < 6; q++) { const g = new THREE.CircleGeometry(0.022, 5); prep(g, f); xform(g, 0.026, 0, 0, -1.2, 0, 0); xform(g, x, h, z + 0.02, 0, q / 6 * 6.28, 0); L.push(g); } L.push(sphere(0.014, x, h + 0.005, z + 0.02, [0.9, 0.6, 0.1], { ws: 6, hs: 4 })); } } }
  put(X, 'leaf', L, p.x, y, p.z, p.rot);
}
