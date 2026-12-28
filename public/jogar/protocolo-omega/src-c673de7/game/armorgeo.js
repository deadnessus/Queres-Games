// Formas das peças da armadura: caixas de cantos arredondados, placas curvas com borda chanfrada, bolsos macios,
// alças que seguem o corpo, fivelas, parafusos e adesivos. Uma "peça" é { g: geometria, m: material, c: cor, mx: posição }.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { DECAL } from './armormat.js';

const cache = new Map();
const G = (k, f) => { let g = cache.get(k); if (!g) { g = f(); cache.set(k, g); } return g; };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
export const mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(V(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), Array.isArray(s) ? V(s) : new THREE.Vector3(s, s, s));
export const pc = (g, m, c, p, r, s) => ({ g, m, c, mx: mat4(p, r, s) });
export const mv = (ps, p, r, s) => { const M = mat4(p, r, s); return ps.flat(9).filter(Boolean).map((q) => ({ ...q, mx: q.mx ? M.clone().multiply(q.mx) : M })); };
// espelha para o outro lado do corpo (os adesivos são virados para não ficarem ao contrário)
export const mirror = (ps) => mv(ps, [0, 0, 0], [0, 0, 0], [-1, 1, 1]).map((q) => { if (q.m !== 'decal') return q; const g = q.g.clone(), uv = g.attributes.uv.clone(), c = ((q.cell % 4) + 0.5) / 2; for (let i = 0; i < uv.count; i++) uv.setX(i, c - uv.getX(i)); g.setAttribute('uv', uv); return { ...q, g }; });
// cor (hexadecimal ou [r,g,b] como aparece na tela) → linear
const _c = new THREE.Color();
export const C = (c, k = 1) => { if (Array.isArray(c)) _c.setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace); else _c.set(c); return [_c.r * k, _c.g * k, _c.b * k]; };

// caixa com cantos arredondados de verdade
export const rb = (w, h, d, r = 0.006, s = 1) => G(`rb${w}|${h}|${d}|${r}|${s}`, () => {
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3(); r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const hs = 0.5 / n;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); q.set(v.x - Math.sign(v.x) * hs, v.y - Math.sign(v.y) * hs, v.z - Math.sign(v.z) * hs).normalize(); P.setXYZ(i, Math.sign(v.x) * (w / 2 - r) + q.x * r, Math.sign(v.y) * (h / 2 - r) + q.y * r, Math.sign(v.z) * (d / 2 - r) + q.z * r); N.setXYZ(i, q.x, q.y, q.z); }
  return g; });
export const bx = (w, h, d) => G(`bx${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cy = (a, b, h, n = 12) => G(`cy${a}|${b}|${h}|${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
export const to = (r, t, n = 20, a = 6.2832, m = 7) => G(`to${r}|${t}|${n}|${a}|${m}`, () => new THREE.TorusGeometry(r, t, m, n, a));
export const sp = (r, n = 12) => G(`sp${r}|${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)));
export const co = (r, h, n = 8) => G(`co${r}|${h}|${n}`, () => new THREE.ConeGeometry(r, h, n));
// peça torneada: pontos [raio, y]
export const lathe = (k, pts, n = 20) => G('la' + k, () => new THREE.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map((p) => new THREE.Vector2(p[0], p[1])), n));
// coisa macia de tecido: cantos bem redondos, estufada e um pouco amassada
export const soft = (w, h, d, r = 0.02, bulge = 0.006, seed = 1, n = [7, 7, 4]) => G(`so${w}|${h}|${d}|${r}|${bulge}|${seed}`, () => {
  const g = new THREE.BoxGeometry(w, h, d, n[0], n[1], n[2]), P = g.attributes.position; r = Math.min(r, w / 2, h / 2, d / 2);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const cx = THREE.MathUtils.clamp(x, -(w / 2 - r), w / 2 - r), cY = THREE.MathUtils.clamp(y, -(h / 2 - r), h / 2 - r), cz = THREE.MathUtils.clamp(z, -(d / 2 - r), d / 2 - r); let dx = x - cx, dy = y - cY, dz = z - cz; const l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, r / l);
    const bu = bulge * (1 - (2 * x / w) ** 2) * (1 - (2 * y / h) ** 2), bs = bulge * 0.7 * (1 - (2 * z / d) ** 2) * (1 - (2 * y / h) ** 2); const wr = Math.sin(x * 90 + y * 61 + seed * 3) * Math.sin(y * 73 - z * 80 + seed) * 0.0013;
    P.setXYZ(i, cx + dx * k + Math.sign(x) * (Math.abs(x) > w / 2 - 1e-5 ? bs : 0) + wr, cY + dy * k + wr, cz + dz * k + Math.sign(z) * (Math.abs(z) > d / 2 - 1e-5 ? bu : 0) + wr); }
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVertices(g, 1e-5); m.computeVertexNormals(); m.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2)); return m; });

// placa curva: f(u, v, h) → ponto; u e v em metros, h = altura acima da superfície. Borda chanfrada em volta e saia para dentro.
// edge(k) (0..1 de baixo para cima) → [encolhe esquerda, encolhe direita] em metros · hf(u, v) → relevo extra
export function plate({ f, u0, u1, v0, v1, t = 0.008, b = 0.006, nu = 6, nv = 4, d = 0.012, edge, hf, br = [] }) {
  const line = (a, z, n, extra = []) => { const L = z - a, B = Math.min(b, L * 0.3); const mid = [...Array.from({ length: n - 1 }, (_, i) => a + B + (L - 2 * B) * (i + 1) / n), ...extra.map((k) => a + L * k)].filter((x) => x > a + B * 1.2 && x < z - B * 1.2).sort((p, q) => p - q);
    return [[a, -1], [a, 0], [a + B * 0.3, 0.72], [a + B, 1], ...mid.map((x) => [x, 1]), [z - B, 1], [z - B * 0.3, 0.72], [z, 0], [z, -1]]; };
  const us = line(u0, u1, nu), vs = line(v0, v1, nv, br), nU = us.length, nV = vs.length, pos = new Float32Array(nU * nV * 3), idx = [];
  for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { let [u, a] = us[i]; const [v, c] = vs[j]; if (edge) { const [l, r] = edge((v - v0) / (v1 - v0)); u = (u0 + l) + (u - u0) * ((u1 - r) - (u0 + l)) / (u1 - u0); } const h = a < 0 || c < 0 ? -d : t * Math.min(a, c) + (hf ? hf(u, v) * Math.min(a, c) : 0); const p = f(u, v, h); pos.set(p, (j * nU + i) * 3); if (i && j) { const q = j * nU + i; idx.push(q - nU - 1, q - nU, q, q - nU - 1, q, q - 1); } }
  // sentido das faces: para fora
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, e = 0.004, A = V(f(um, vm, 0)), n = new THREE.Vector3().crossVectors(V(f(um + e, vm, 0)).sub(A), V(f(um, vm + e, 0)).sub(A)), out = V(f(um, vm, 0.01)).sub(A); if (n.dot(out) < 0) for (let i = 0; i < idx.length; i += 3) { const k = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = k; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nU * nV * 2), 2)); return g;
}
// alça de tecido que segue uma linha: pontos [x, y, z, nx, ny, nz] (n = para onde aponta o lado de fora)
export function ribbon(pts, w, t = 0.004, n = 26, closed = false) {
  const cu = new THREE.CatmullRomCurve3(pts.map(V), closed, 'centripetal'), m = pts.length, pos = [], idx = [], S = [[-0.5, -0.2], [-0.5, 0.6], [-0.38, 1], [0.38, 1], [0.5, 0.6], [0.5, -0.2]];
  for (let k = 0; k <= n; k++) { const u = k / n, P = cu.getPoint(u), T = cu.getTangent(u); const s = u * (closed ? m : m - 1), i = Math.min(Math.floor(s), closed ? m - 1 : m - 2), a = pts[i], b = pts[(i + 1) % m], q = s - i; const N = new THREE.Vector3(a[3] + (b[3] - a[3]) * q, a[4] + (b[4] - a[4]) * q, a[5] + (b[5] - a[5]) * q); N.addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N);
    for (const [x, h] of S) pos.push(P.x + B.x * x * w + N.x * h * t, P.y + B.y * x * w + N.y * h * t, P.z + B.z * x * w + N.z * h * t); }
  const L = S.length; for (let k = 0; k < n; k++) for (let i = 0; i < L; i++) { const a = k * L + i, b = k * L + (i + 1) % L; idx.push(a, b, b + L, a, b + L, a + L); }
  if (!closed) { const e = n * L; idx.push(0, 2, 1, 0, 3, 2, 0, 5, 3, 3, 5, 4, e, e + 1, e + 2, e, e + 2, e + 3, e, e + 3, e + 5, e + 3, e + 4, e + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
}
export const cable = (pts, r, n = 24, m = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, m);

// ---- detalhes prontos ----
export const DARK = C(0x2a2c2e), STEEL = C(0x8d9196), BLACK = C(0x141516), BRASS = C(0xa8843c);
export const bolt = (p, r, s = 1) => mv([pc(cy(0.0055, 0.0065, 0.004, 6), 'metal', C(0x6a6d70)), pc(cy(0.0026, 0.0026, 0.0045, 6), 'poly', BLACK)], p, r, s); // eixo = y
export const boltZ = (x, y, z, s = 1) => bolt([x, y, z], [Math.PI / 2, 0, 0], s);
export const buckle = (c = BLACK, w = 0.034) => [pc(rb(w, 0.02, 0.009, 0.003), 'poly', c, [0, 0.009, 0]), pc(rb(w * 0.86, 0.016, 0.0075, 0.003), 'poly', c, [0, -0.01, 0]), pc(bx(w * 0.2, 0.012, 0.0098), 'poly', C(0x050505), [w * 0.24, 0.006, 0]), pc(bx(w * 0.2, 0.012, 0.0098), 'poly', C(0x050505), [-w * 0.24, 0.006, 0])];
export const zipper = (w, c = BLACK) => [pc(bx(w, 0.011, 0.002), 'cloth', c), ...Array.from({ length: Math.floor(w / 0.007) }, (_, i) => pc(bx(0.0035, 0.0045, 0.0045), 'metal', C(0x7c7f82), [(i - (Math.floor(w / 0.007) - 1) / 2) * 0.007, (i % 2 ? 0.001 : -0.001), 0.0005])), pc(rb(0.009, 0.012, 0.006, 0.002), 'metal', STEEL, [w * 0.36, 0, 0.003]), pc(bx(0.005, 0.02, 0.0025), 'metal', STEEL, [w * 0.36, -0.013, 0.0045])];
// fitas MOLLE: tiras costuradas onde se prendem os bolsos
export const molle = (w, rows, c, gap = 0.026) => Array.from({ length: rows }, (_, i) => [pc(rb(w, 0.013, 0.0045, 0.0015), 'cloth', c, [0, (i - (rows - 1) / 2) * gap, 0]), ...Array.from({ length: Math.floor(w / 0.034) + 1 }, (_, k) => pc(bx(0.0022, 0.014, 0.0052), 'cloth', c.map((v) => v * 0.45), [(k - Math.floor(w / 0.034) / 2) * 0.034, (i - (rows - 1) / 2) * gap, 0.0003]))]).flat();
// bolso com aba, costura e botão de pressão · mag = pontas de carregador aparecendo
export const pouch = (c, w = 0.065, h = 0.09, d = 0.036, o = {}) => { const k = c.map((v) => v * 0.72), l = c.map((v) => v * 1.25); return [
  pc(soft(w, h, d, 0.011, 0.004, w * 100), 'cloth', c, [0, 0, 0]), o.mag ? [pc(rb(w * 0.72, 0.03, d * 0.62, 0.004), 'metal', DARK, [0, h * 0.5 + 0.006, -0.002]), pc(ribbon([[0, h * 0.5 - 0.02, d * 0.52, 0, 0, 1], [0, h * 0.5 + 0.012, d * 0.42, 0, 0.6, 0.8], [0, h * 0.5 + 0.023, 0, 0, 1, 0]], 0.016, 0.0025, 8), 'cloth', k)]
    : pc(soft(w * 1.06, h * 0.44, d * 1.12, 0.009, 0.002, 7, [6, 4, 3]), 'cloth', l, [0, h * 0.3, 0.0015]),
  pc(cy(0.0052, 0.0052, 0.004, 10), 'metal', C(0x3a3c3e), [0, h * (o.mag ? 0.26 : 0.16), d * 0.58 + 0.002], [Math.PI / 2, 0, 0]), pc(rb(w * 0.98, 0.008, d * 1.05, 0.002), 'cloth', k, [0, -h * 0.28, 0.0005]) ]; };
// adesivo num quadradinho (vira pele em cima da peça)
export const decal = (name, w, h, p, r) => { const i = DECAL[name] ?? 0, g = new THREE.PlaneGeometry(w, h, 1, 1), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 4) + 0.02 + uv.getX(k) * 0.96) / 4, ((i >> 2) + 0.98 - uv.getY(k) * 0.96) / 4); return { g, cell: i, m: 'decal', c: [1, 1, 1], mx: mat4(p, r) }; };
// adesivo que acompanha uma placa curva
export function decalOn(name, f, u, v, w, h, z = 0.001, nu = 4) { const i = DECAL[name] ?? 0, g = new THREE.PlaneGeometry(w, h, nu, 2), P = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < P.count; k++) { uv.setXY(k, ((i % 4) + 0.02 + uv.getX(k) * 0.96) / 4, ((i >> 2) + 0.98 - uv.getY(k) * 0.96) / 4); const q = f(u + P.getX(k), v + P.getY(k), z); P.setXYZ(k, q[0], q[1], q[2]); }
  g.computeVertexNormals(); const A = V(f(u, v, 0)), B = V(f(u, v, 0.01)).sub(A), N = new THREE.Vector3().fromBufferAttribute(g.attributes.normal, 7); if (N.dot(B) < 0) { const x = g.index.array; for (let k = 0; k < x.length; k += 3) { const t = x[k + 1]; x[k + 1] = x[k + 2]; x[k + 2] = t; } g.computeVertexNormals(); } return { g, cell: i, m: 'decal', c: [1, 1, 1] }; }
