// Ajudantes de geometria: tudo vira BufferGeometry indexada com position/normal/uv/color em coordenadas de mundo.
import * as THREE from 'three';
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
  build(materials, group, shadowCfg = {}) {
    const meshes = [];
    for (const [k, list] of this.map) {
      const mat = k.split('|')[0];
      // limitar tamanho de cada geometria mesclada
      let batch = [], verts = 0;
      const flush = () => {
        if (!batch.length) return;
        const g = merge(batch); batch = []; verts = 0;
        if (!g) return;
        g.computeBoundingSphere();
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
      flush();
    }
    this.map.clear();
    return meshes;
  }
}
