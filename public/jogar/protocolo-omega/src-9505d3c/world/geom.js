// Ajudantes de geometria: tudo vira BufferGeometry indexada com position/normal/uv/color em coordenadas de mundo.
import * as THREE from 'three';
import { lean, upload } from '../gfx/mem.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

export function prep(g, color = [1, 1, 1]) {
  if (!g.index) { const n = g.attributes.position.count; const idx = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  if (!g.attributes.color) {
    const n = g.attributes.position.count; const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = color[0]; c[i * 3 + 1] = color[1]; c[i * 3 + 2] = color[2]; }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  }
  g.morphAttributes = {};
  return g;
}
export function xform(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _s.set(sx, sy, sz); _p.set(x, y, z);
  _m.compose(_p, _q, _s); g.applyMatrix4(_m); return g;
}
// Caixa com base em y, UVs em metros * uvm
export function box(w, h, d, x, y, z, ry = 0, color = [1, 1, 1], uvm = 0.25, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] * uvm + (o.u0 || 0), uv.getY(i) * dims[f][1] * uvm + (o.v0 || 0)); }
  g.translate(0, h / 2, 0);
  prep(g, color);
  return xform(g, x, y, z, o.rx || 0, ry, o.rz || 0);
}
export function cyl(rt, rb, h, seg, x, y, z, color = [1, 1, 1], uvm = 0.25, o = {}) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open, o.t0 || 0, o.tl || Math.PI * 2);
  const uv = g.attributes.uv; const circ = Math.PI * 2 * Math.max(rt, rb);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * circ * uvm, uv.getY(i) * h * uvm);
  g.translate(0, h / 2, 0);
  prep(g, color);
  return xform(g, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0);
}
export function sphere(r, x, y, z, color = [1, 1, 1], o = {}) {
  const g = o.ico ? new THREE.IcosahedronGeometry(r, o.detail ?? 1) : new THREE.SphereGeometry(r, o.ws || 10, o.hs || 7, 0, Math.PI * 2, 0, o.half ? Math.PI / 2 : Math.PI);
  if (o.jitter) { // deslocamento pela posição (vértices repetidos recebem o mesmo valor, sem rachaduras)
    const p = g.attributes.position; const sd = o.seed || 0;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const hsh = Math.sin(Math.round(x * 1000) * 12.9898 + Math.round(y * 1000) * 78.233 + Math.round(z * 1000) * 37.719 + sd) * 43758.5453;
      const k = 1 + (hsh - Math.floor(hsh) - 0.5) * 2 * o.jitter;
      p.setXYZ(i, x * k, y * k, z * k);
    }
    g.deleteAttribute('normal'); g.computeVertexNormals();
  }
  prep(g, color);
  return xform(g, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1);
}
export function cone(r, h, seg, x, y, z, color, o = {}) {
  const g = new THREE.ConeGeometry(r, h, seg, 1, !!o.open);
  g.translate(0, h / 2, 0); prep(g, color);
  return xform(g, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, 1, o.sz || 1);
}
export function plane(w, d, x, y, z, color = [1, 1, 1], uvm = 0.1, o = {}) {
  const g = new THREE.PlaneGeometry(w, d);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (o.uw ?? w * uvm) + (o.u0 || 0), uv.getY(i) * (o.vh ?? d * uvm) + (o.v0 || 0));
  g.rotateX(-Math.PI / 2); prep(g, color);
  return xform(g, x, y, z, 0, o.ry || 0, 0);
}
// Polígono a partir de listas (para paredes irregulares)
export function mesh(pos, uv, idx, color = [1, 1, 1]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return prep(g, color);
}
export function merge(list) {
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  // mesclar em lotes para manter índices válidos
  return mergeGeometries(list, false);
}

// ---------- Compactação ----------
// Junta geometrias já montadas num só buffer que ocupa bem menos memória: normais em 1 byte por eixo e
// cores em meia precisão. Cada item pode ser a geometria pronta ou { g, x, y, z, c, s, k } (cópia girada e no tamanho k).
const HALF = new Uint16Array(16385); for (let i = 0; i < HALF.length; i++) HALF[i] = THREE.DataUtils.toHalfFloat(i / 4096);
const UNH = new Float32Array(65536); for (let i = 0; i < 65536; i++) UNH[i] = THREE.DataUtils.fromHalfFloat(i);
const half = (v) => (v >= 0 && v < 4 ? HALF[(v * 4096 + 0.5) | 0] : THREE.DataUtils.toHalfFloat(v));
export function pack(list, { uv = true, tint = null } = {}) {
  let nv = 0, ni = 0; for (const it of list) { const g = it.g || it; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  if (!nv) return null;
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4), U = uv ? new Float32Array(nv * 2) : null, I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); const ONE = half(1);
  const slim = list.some((it) => (it.g || it).userData.slim); if (slim) return packSlim(list, { uv, tint }, P, N, C, U, I);
  let v = 0, q = 0, x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const it of list) {
    const g = it.g || it, A = g.attributes, p = A.position.array, n = A.normal.array, c = A.color.array, cs = A.color.itemSize, u = A.uv.array, cnt = A.position.count, t = it.g ? it.tint || tint : tint, tr = t ? t[0] : 1, tg = t ? t[1] : 1, tb = t ? t[2] : 1;
    const mv = !!it.g && it.k !== undefined, co = mv ? it.c : 1, si = mv ? it.s : 0, k = mv ? it.k : 1, ox = mv ? it.x : 0, oy = mv ? it.y : 0, oz = mv ? it.z : 0;
    if (U) U.set(cnt * 2 === u.length ? u : u.subarray(0, cnt * 2), v * 2);
    for (let i = 0; i < cnt; i++) {
      const a = i * 3, b = (v + i) * 3, d = (v + i) * 4; const lx = p[a] * k, ly = p[a + 1] * k, lz = p[a + 2] * k, X = lx * co + lz * si + ox, Y = ly + oy, Z = -lx * si + lz * co + oz;
      P[b] = X; P[b + 1] = Y; P[b + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
      const nx = n[a], nz = n[a + 2]; N[d] = Math.round((nx * co + nz * si) * 127); N[d + 1] = Math.round(n[a + 1] * 127); N[d + 2] = Math.round((-nx * si + nz * co) * 127);
      const e = i * cs; C[d] = half(c[e] * tr); C[d + 1] = half(c[e + 1] * tg); C[d + 2] = half(c[e + 2] * tb); C[d + 3] = ONE;
    }
    if (g.index) { const id = g.index.array, m = g.index.count; for (let i = 0; i < m; i++) I[q + i] = id[i] + v; q += m; } else { for (let i = 0; i < cnt; i++) I[q + i] = v + i; q += cnt; }
    v += cnt;
  }
  return finish(P, N, C, U, I, x0, y0, z0, x1, y1, z1);
}
function finish(P, N, C, U, I, x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true));
  const hb = new THREE.InterleavedBuffer(C, 4); hb.isFloat16BufferAttribute = true; const ca = new THREE.InterleavedBufferAttribute(hb, 3, 0); ca.getComponent = (i, c) => UNH[hb.array[i * 4 + c]]; g.setAttribute('color', ca);
  if (U) g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2);
  return g;
}
// O mesmo que pack, para peças que já estão compactadas (normal e cor nos formatos pequenos)
function packSlim(list, { uv, tint }, P, N, C, U, I) {
  let v = 0, q = 0, x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity; const ONE = half(1);
  for (const it of list) {
    const G = slim(it.g || it, uv), A = G.attributes, p = A.position.array, n = A.normal.data.array, c = A.color.data.array, cnt = A.position.count, t = it.g ? it.tint || tint : tint;
    const mv = !!it.g && it.k !== undefined, co = mv ? it.c : 1, si = mv ? it.s : 0, k = mv ? it.k : 1, ox = mv ? it.x : 0, oy = mv ? it.y : 0, oz = mv ? it.z : 0;
    if (U && A.uv) U.set(A.uv.array, v * 2); if (t) for (let i = 0; i < cnt; i++) { const d = (v + i) * 4, e = i * 4; C[d] = half(UNH[c[e]] * t[0]); C[d + 1] = half(UNH[c[e + 1]] * t[1]); C[d + 2] = half(UNH[c[e + 2]] * t[2]); C[d + 3] = ONE; } else C.set(c, v * 4);
    if (!mv) { P.set(p, v * 3); N.set(n, v * 4); const b = G.boundingBox; x0 = Math.min(x0, b.min.x); y0 = Math.min(y0, b.min.y); z0 = Math.min(z0, b.min.z); x1 = Math.max(x1, b.max.x); y1 = Math.max(y1, b.max.y); z1 = Math.max(z1, b.max.z); }
    else for (let i = 0; i < cnt; i++) {
      const a = i * 3, b = (v + i) * 3, d = (v + i) * 4, e = i * 4; const lx = p[a] * k, lz = p[a + 2] * k, X = lx * co + lz * si + ox, Y = p[a + 1] * k + oy, Z = -lx * si + lz * co + oz;
      P[b] = X; P[b + 1] = Y; P[b + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
      const nx = n[e], nz = n[e + 2]; N[d] = Math.round(nx * co + nz * si); N[d + 1] = n[e + 1]; N[d + 2] = Math.round(-nx * si + nz * co);
    }
    if (G.index) { const id = G.index.array, m = G.index.count; for (let i = 0; i < m; i++) I[q + i] = id[i] + v; q += m; } else { for (let i = 0; i < cnt; i++) I[q + i] = v + i; q += cnt; }
    v += cnt;
  }
  return finish(P, N, C, U, I, x0, y0, z0, x1, y1, z1);
}
export function slim(g, uv = true) { if (!g || g.userData.slim) return g; const s = pack([g], { uv }); if (s) s.userData.slim = true; return s; }
// volta uma peça compactada para números comuns (só durante a conta da versão de longe)
export function fat(g) {
  if (!g.userData.slim) return g; const A = g.attributes, n = A.normal.data.array, c = A.color.data.array, cnt = A.position.count, N = new Float32Array(cnt * 3), C = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) for (let k = 0; k < 3; k++) { N[i * 3 + k] = n[i * 4 + k] / 127; C[i * 3 + k] = UNH[c[i * 4 + k]]; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', A.position); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setAttribute('color', new THREE.BufferAttribute(C, 3)); o.setAttribute('uv', A.uv || new THREE.BufferAttribute(new Float32Array(cnt * 2), 2)); o.setIndex(g.index); return o;
}

// Versão de longe: junta os vértices que caem no mesmo quadradinho (e que olham para o mesmo lado, para peças finas não sumirem)
export function simplify(list, cell) { // list: [[geometria, cor do material na posição (u, v)]]
  const map = new Map(), P = [], N = [], C = [], W = [], I = [], seen = new Set();
  for (const [g, t] of list) {
    const A = g.attributes, p = A.position.array, n = A.normal.array, c = A.color.array, u = A.uv.array, cs = A.color.itemSize, cnt = A.position.count, id = new Uint32Array(cnt);
    for (let i = 0; i < cnt; i++) {
      const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2], nx = n[a], ny = n[a + 1], nz = n[a + 2];
      const side = Math.abs(ny) > 0.72 ? (ny > 0 ? 8 : 9) : (nx >= 0 ? 1 : 0) + (nz >= 0 ? 2 : 0) + (Math.abs(nx) > Math.abs(nz) ? 4 : 0);
      const key = (((Math.floor(x / cell) + 512) * 1024 + Math.floor(z / cell) + 512) * 256 + Math.floor(y / cell) + 32) * 16 + side;
      let k = map.get(key); if (k === undefined) { k = W.length; map.set(key, k); W.push(0); P.push(0, 0, 0); N.push(0, 0, 0); C.push(0, 0, 0); }
      const b = k * 3; P[b] += x; P[b + 1] += y; P[b + 2] += z; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; const tx = t(u[i * 2], u[i * 2 + 1]); C[b] += c[i * cs] * tx[0]; C[b + 1] += c[i * cs + 1] * tx[1]; C[b + 2] += c[i * cs + 2] * tx[2]; W[k]++; id[i] = k;
    }
    const ix = g.index ? g.index.array : null, m = ix ? g.index.count : cnt;
    const LG = (cell * 2) ** 2, far2 = (i, j) => (p[i * 3] - p[j * 3]) ** 2 + (p[i * 3 + 1] - p[j * 3 + 1]) ** 2 + (p[i * 3 + 2] - p[j * 3 + 2]) ** 2;
    // peça fina e comprida (braço do poste, ripa do banco): guarda como é, senão ela some de longe
    const keep = (i) => { const a = i * 3, tx = t(u[i * 2], u[i * 2 + 1]), k = W.length; W.push(1); P.push(p[a], p[a + 1], p[a + 2]); N.push(n[a], n[a + 1], n[a + 2]); C.push(c[i * cs] * tx[0], c[i * cs + 1] * tx[1], c[i * cs + 2] * tx[2]); return k; }, kp = new Map(), K = (i) => { let k = kp.get(i); if (k === undefined) kp.set(i, k = keep(i)); return k; };
    for (let i = 0; i < m; i += 3) { const v0 = ix ? ix[i] : i, v1 = ix ? ix[i + 1] : i + 1, v2 = ix ? ix[i + 2] : i + 2, a = id[v0], b = id[v1], d = id[v2]; if (a === b || b === d || a === d) { if (Math.max(far2(v0, v1), far2(v1, v2), far2(v0, v2)) > LG) I.push(K(v0), K(v1), K(v2)); continue; }
      const lo = Math.min(a, b, d), hi = Math.max(a, b, d), key = (lo * 65536 + (a + b + d - lo - hi)) * 65536 + hi; if (seen.has(key)) continue; seen.add(key); I.push(a, b, d); }
  }
  if (!I.length) return null;
  for (let k = 0; k < W.length; k++) { const b = k * 3, w = 1 / W[k]; P[b] *= w; P[b + 1] *= w; P[b + 2] *= w; C[b] *= w; C[b + 1] *= w; C[b + 2] *= w; const L = Math.hypot(N[b], N[b + 1], N[b + 2]) || 1; N[b] /= L; N[b + 1] /= L; N[b + 2] /= L; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(W.length * 2), 2)); g.setIndex(I); return g;
}
// materiais sem desenho na superfície não precisam guardar as coordenadas de textura
export const NO_UV = new Set(['plain', 'leaf', 'carpaint', 'carglass', 'glow', 'bottle', 'shard', 'crystalA', 'crystalB']);

// Agrupa geometrias por material e pedaço (chunk) do mapa para culling eficiente.
export class Buckets {
  constructor(chunk = 160, half = 560) { this.map = new Map(); this.chunk = chunk; this.half = half; }
  key(x, z) { return Math.floor((x + this.half) / this.chunk) + ',' + Math.floor((z + this.half) / this.chunk); }
  add(mat, g, x, z) {
    if (!g) return;
    const k = mat + '|' + (x === undefined ? 'all' : this.key(x, z));
    let a = this.map.get(k); if (!a) { a = []; this.map.set(k, a); }
    a.push(g);
  }
  // junta as pecinhas soltas de cada pedaço (chamado de tempos em tempos enquanto a cidade é montada, para a memória não subir demais)
  compact() {
    for (const [k, list] of this.map) { let i = list.length; while (i > 0 && !list[i - 1].userData.slim) i--; const n = list.length - i; if (n < 2) { if (n === 1) list[i] = slim(list[i], !NO_UV.has(k.split('|')[0])); continue; }
      const g = pack(list.slice(i), { uv: !NO_UV.has(k.split('|')[0]) }); list.length = i; if (g) { g.userData.slim = true; list.push(g); } }
  }
  build(materials, group, shadowCfg = {}) {
    const meshes = [], up = [];
    for (const [k, list] of this.map) {
      const mat = k.split('|')[0];
      // limitar tamanho de cada geometria mesclada
      let batch = [], verts = 0;
      const flush = () => {
        if (!batch.length) return;
        const g = batch.length === 1 && batch[0].userData.slim ? batch[0] : pack(batch, { uv: !NO_UV.has(mat) }); batch = []; verts = 0;
        if (!g) return; lean(g); up.push(g);
        const m = new THREE.Mesh(g, materials[mat]);
        const sc = shadowCfg[mat] || { cast: true, receive: true };
        m.castShadow = sc.cast; m.receiveShadow = sc.receive;
        m.matrixAutoUpdate = false; m.updateMatrix();
        group.add(m); meshes.push(m);
      };
      for (const g of list) {
        batch.push(g); verts += g.attributes.position.count;
        if (verts > 400000) flush();
      }
      flush(); this.map.delete(k); if (up.length > 24) { upload(up); up.length = 0; }
    }
    upload(up); this.map.clear();
    return meshes;
  }
}
