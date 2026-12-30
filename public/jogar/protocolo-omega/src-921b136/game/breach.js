// Paredes que quebram com explosão: recorta o buraco na malha do prédio, abre a colisão
// (dá para passar) e deixa tijolos na borda e entulho no chão.
import { restore } from '../gfx/mem.js';
import * as THREE from 'three';
import { RNG, clamp } from '../core/utils.js';
import { box, merge } from '../world/geom.js';
import { LOT_Y, WT } from '../world/builder.js';

const BRICK = [0.78, 0.62, 0.54], CONC = [0.62, 0.6, 0.57];
const SKIP = new Set(['glow', 'mesh', 'foliage', 'leaf', 'road', 'asphalt', 'dirt', 'grass', 'flower', 'needle', 'plaza', 'granule', 'sidewalk', 'bark', 'trash', 'tin', 'bottle', 'bag', 'paint', 'paint2', 'chrome', 'sand', 'woodend']);
const MAX = 80, CHUNKS = 90;

// corta um polígono pelo plano eixo=v; devolve [dentro, fora]
function split(poly, ax, v, sg) {
  const inn = [], out = []; const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n]; const da = (a[ax] - v) * sg, db = (b[ax] - v) * sg;
    if (da <= 0) inn.push(a); if (da >= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); const p = a.map((q, k) => q + (b[k] - q) * t); inn.push(p); out.push(p); }
  }
  return [inn, out];
}

export class Breach {
  constructor(world, scene) {
    this.world = world; this.col = world.col; this.list = []; this.chunks = []; this.time = 0;
    this.group = new THREE.Group(); scene.add(this.group);
    this.geo = [box(0.24, 0.09, 0.12, 0, -0.045, 0, 0, BRICK, 2), box(0.36, 0.2, 0.26, 0, -0.1, 0, 0.3, CONC, 1), box(0.17, 0.09, 0.12, 0, -0.045, 0, 0, [0.68, 0.5, 0.42], 2)];
  }
  // explosão em pos: quebra no máximo 2 paredes por perto
  blast(pos, R, quiet = false) {
    if (R < 5 || pos.y < -1) return 0;
    const reach = Math.min(3.2, R * 0.42); const c = [];
    for (const b of this.col.query(pos.x - reach, pos.z - reach, pos.x + reach, pos.z + reach)) {
      if (b.on === false || b.rot) continue; const thin = !!b.brk;
      if (!thin && !(b.kind === 'building' && b.b)) continue;
      if (thin ? b.y0 > 1 || pos.y > 3.4 : pos.y > b.y1 - 0.8 || pos.y < b.y0 - 0.2) continue;
      const dx = Math.max(0, Math.abs(pos.x - b.x) - b.hx), dz = Math.max(0, Math.abs(pos.z - b.z) - b.hz); const d = Math.hypot(dx, dz);
      if (d < reach) c.push([d, b, thin]);
    }
    c.sort((p, q) => p[0] - q[0]); let n = 0;
    const key = { x: +pos.x.toFixed(2), y: +pos.y.toFixed(2), z: +pos.z.toFixed(2), R };
    for (const [, b, thin] of c.slice(0, 2)) if (this.open(b, key, thin, quiet)) n++;
    if (n) { this.list.push(key); if (this.list.length > MAX) this.list.shift(); }
    return n;
  }
  open(b, pos, thin, quiet) {
    const rng = new RNG(Math.abs(Math.round(pos.x * 131 + pos.z * 977 + b.x * 17)) + 1);
    // eixo da parede (a) e eixo da espessura (n)
    const alongX = thin ? b.hx >= b.hz : (b.hz - Math.abs(pos.z - b.z)) < (b.hx - Math.abs(pos.x - b.x));
    const a = alongX ? 'x' : 'z', n = alongX ? 'z' : 'x'; const ha = alongX ? b.hx : b.hz, hn = alongX ? b.hz : b.hx;
    const sg = Math.sign(pos[n] - b[n]) || 1; const face = b[n] + sg * hn; // lado da explosão
    const lo = b[a] - ha, hi = b[a] + ha; const W = rng.range(2.6, 3.4) * clamp(pos.R / 7.5, 0.8, 1.15);
    let t0 = pos[a] - W / 2, t1 = pos[a] + W / 2; if (t0 < lo) { t1 += lo - t0; t0 = lo; } if (t1 > hi) { t0 -= t1 - hi; t1 = hi; } t0 = Math.max(lo, t0); t1 = Math.min(hi, t1);
    if (t1 - t0 < 0.7) return false;
    if (t0 - lo < 0.45) t0 = lo; if (hi - t1 < 0.45) t1 = hi;
    const base = thin || pos.y < 1.7 ? LOT_Y + 0.02 : Math.max(b.y0 + 0.15, pos.y - 1.35);
    let top = base + rng.range(2.35, 2.75); if (thin && b.y1 - top < 0.5) top = b.y1; top = Math.min(top, b.y1);
    const depth = thin ? hn * 2 : 0.85; const n0 = thin ? b[n] - hn - 0.12 : Math.min(face + sg * 0.3, face - sg * depth), n1 = thin ? b[n] + hn + 0.12 : Math.max(face + sg * 0.3, face - sg * depth);
    // borda irregular: fileiras com larguras diferentes, mais estreitas em cima
    const rows = 7, h = (top - base) / rows, boxes = []; const full0 = t0 === lo, full1 = t1 === hi;
    for (let i = 0; i < rows; i++) { const k = i / (rows - 1), arch = thin && top === b.y1 ? 0 : Math.pow(k, 3) * 0.55;
      const low = !thin && base > 1 ? Math.pow(1 - k, 3) * 0.55 : 0;
      boxes.push([full0 ? t0 : t0 + arch + low + rng.range(0, 0.24), full1 ? t1 : t1 - arch - low - rng.range(0, 0.24), base + i * h, base + (i + 1) * h]); }
    const cut = this.cut(boxes, a, n, n0, n1); if (!cut) return false;
    // tijolos aparecendo na espessura da parede
    const G = { brick: [], concrete: [] }; const mk = (m, wa, hh, wn, pa, y, pn, col, o) => G[m].push(alongX ? box(wa, hh, wn, pa, y, pn, 0, col, m === 'brick' ? 0.8 : 0.4, o) : box(wn, hh, wa, pn, y, pa, 0, col, m === 'brick' ? 0.8 : 0.4, o));
    const mid = thin ? b[n] : face - sg * 0.18, th = thin ? hn * 2 - 0.03 : 0.33;
    boxes.forEach(([x0, x1, y0, y1], i) => {
      const s = rng.range(0.85, 1.1), C = [BRICK[0] * s, BRICK[1] * s, BRICK[2] * s];
      if (!full0) mk('brick', 0.3, y1 - y0, th, x0 - 0.15 + rng.range(0, 0.1), y0, mid, C);
      if (!full1) mk('brick', 0.3, y1 - y0, th, x1 + 0.15 - rng.range(0, 0.1), y0, mid, C);
      if (i === rows - 1 && !(thin && top === b.y1)) for (let q = x0; q < x1; q += 0.4) mk('brick', 0.4, rng.range(0.12, 0.3), th, q + 0.2, y1 - rng.range(0.05, 0.14), mid, C);
    });
    if (!thin) { // prédio maciço: aparece a parede de tijolo de dentro, quebrada
      const back = face - sg * depth, wm = (t0 + t1) / 2, ww = t1 - t0 + 0.3; const D = [0.42, 0.32, 0.28];
      mk('brick', ww, top - base + 0.4, 0.1, wm, base - 0.1, back, D); mk('concrete', ww, 0.12, depth, wm, base - 0.1, face - sg * depth / 2, [0.42, 0.41, 0.39]); mk('concrete', ww, 0.12, depth, wm, top + 0.05, face - sg * depth / 2, [0.3, 0.29, 0.28]);
      for (const e of [t0 - 0.12, t1 + 0.12]) mk('brick', 0.1, top - base + 0.3, depth, e, base - 0.05, face - sg * depth / 2, D);
    }
    // ferros tortos e entulho parado no chão
    if (base < 1) for (let k = 0; k < 16; k++) { const s = rng.range(0.12, 0.42); mk(k % 3 ? 'brick' : 'concrete', s, s * rng.range(0.4, 0.8), s * rng.range(0.6, 1), rng.range(t0 - 0.3, t1 + 0.3), base - 0.04, (thin ? b[n] : face + sg * 0.5) + rng.range(-1.3, 1.3) * (thin ? 1 : 0.6), k % 3 ? BRICK : CONC, { rx: rng.range(-0.4, 0.4), rz: rng.range(-0.4, 0.4) }); }
    for (const m in G) if (G[m].length) { const g = merge(G[m]); g.computeBoundingSphere(); const ms = new THREE.Mesh(g, this.world.M[m]); ms.castShadow = ms.receiveShadow = true; ms.matrixAutoUpdate = false; this.group.add(ms); }
    // colisão: sobra o que não quebrou dos dois lados e em cima
    if (thin) {
      this.col.remove(b);
      const add = (p0, p1, y0, y1) => { if (p1 - p0 < 0.05 || y1 - y0 < 0.05) return; const o = { y0, y1, kind: b.kind, brk: true, [a]: (p0 + p1) / 2, [n]: b[n], ['h' + a]: (p1 - p0) / 2, ['h' + n]: hn }; this.col.add(o); };
      add(lo, t0, b.y0, b.y1); add(t1, hi, b.y0, b.y1); add(t0, t1, top, b.y1);
      this.world.nav.unmarkBox(b, this.col);
    }
    if (!quiet) for (let k = 0; k < 16; k++) this.chunk({ [a]: rng.range(t0, t1), [n]: thin ? b[n] : face, y: rng.range(base + 0.3, top) }, { [n]: -sg * (thin ? 1 : -1) * rng.range(1, 6), [a]: rng.range(-2, 2), y: rng.range(0.5, 4) });
    return true;
  }
  // tira da malha o que está dentro das caixas; o resto do triângulo vai para uma malha nova
  cut(boxes, a, n, n0, n1) {
    const ia = a === 'x' ? 0 : 2, inn = 2 - ia; const y0 = boxes[0][2], y1 = boxes[boxes.length - 1][3];
    let a0 = Infinity, a1 = -Infinity; for (const b of boxes) { a0 = Math.min(a0, b[0]); a1 = Math.max(a1, b[1]); }
    const ctr = new THREE.Vector3(); ctr.setComponent(ia, (a0 + a1) / 2); ctr.setComponent(inn, (n0 + n1) / 2); ctr.y = (y0 + y1) / 2; const rad = Math.hypot(a1 - a0, y1 - y0, n1 - n0) / 2;
    const names = Object.fromEntries(Object.entries(this.world.M).filter(([, m]) => m && m.isMaterial).map(([k, m]) => [m.uuid, k])); let total = 0;
    for (const ms of this.world.meshes.concat(this.extra || [])) {
      if (SKIP.has(names[ms.material.uuid])) continue; const g = ms.geometry, bs = g.boundingSphere;
      if (!bs || bs.center.distanceTo(ctr) > bs.radius + rad) continue;
      restore(g); const P = g.attributes.position.array; if (!g.index) continue; const I = g.index.array; const keep = []; let hit = 0; const at = Object.keys(g.attributes);
      const max = (p, q, r) => (p > q ? (p > r ? p : r) : q > r ? q : r), min = (p, q, r) => (p < q ? (p < r ? p : r) : q < r ? q : r);
      for (let t = 0; t < I.length; t += 3) {
        const p = I[t] * 3, q = I[t + 1] * 3, r = I[t + 2] * 3; if (p === q) continue;
        if (P[p + ia] < a0 && P[q + ia] < a0 && P[r + ia] < a0) continue;
        if (min(P[p + ia], P[q + ia], P[r + ia]) > a1 || max(P[p + inn], P[q + inn], P[r + inn]) < n0 || min(P[p + inn], P[q + inn], P[r + inn]) > n1) continue;
        if (max(P[p + 1], P[q + 1], P[r + 1]) < y0 || min(P[p + 1], P[q + 1], P[r + 1]) > y1) continue;
        // vértice = todos os atributos em sequência (posição primeiro)
        const V = [I[t], I[t + 1], I[t + 2]].map((i) => { const o = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (const k of at) if (k !== 'position') { const A = g.attributes[k]; for (let c = 0; c < A.itemSize; c++) o.push(A.getComponent(i, c)); } return o; });
        let rest = [V], lost = false;
        for (const [b0, b1, c0, c1] of boxes) { const nx = [];
          for (let poly of rest) { const out = [];
            for (const [ax, v, s] of [[1, c0, -1], [1, c1, 1], [ia, b0, -1], [ia, b1, 1], [inn, n0, -1], [inn, n1, 1]]) { const [i2, o2] = split(poly, ax, v, s); if (o2.length > 2 && i2.length > 2) out.push(o2); else if (i2.length < 3) { out.push(poly); poly = null; break; } poly = i2; }
            if (poly) { lost = true; nx.push(...out); } else { nx.push(...out); } }
          rest = nx; }
        if (!lost) continue;
        I[t + 1] = I[t + 2] = I[t]; hit++; for (const poly of rest) for (let k = 1; k + 1 < poly.length; k++) keep.push(poly[0], poly[k], poly[k + 1]);
      }
      if (!hit) continue; total += hit; g.index.needsUpdate = true;
      if (keep.length) { const ng = new THREE.BufferGeometry(); let off = 3; const put = (k, sz, o) => { const f = new Float32Array(keep.length * sz); keep.forEach((v, i) => { for (let c = 0; c < sz; c++) f[i * sz + c] = v[o + c]; }); ng.setAttribute(k, new THREE.BufferAttribute(f, sz)); };
        put('position', 3, 0); for (const k of at) if (k !== 'position') { const sz = g.attributes[k].itemSize; put(k, sz, off); off += sz; }
        ng.setIndex(keep.map((_, i) => i)); ng.computeBoundingSphere(); const m2 = new THREE.Mesh(ng, ms.material); m2.castShadow = ms.castShadow; m2.receiveShadow = ms.receiveShadow; m2.renderOrder = ms.renderOrder; m2.matrixAutoUpdate = false; this.group.add(m2); (this.extra ||= []).push(m2); }
    }
    return total;
  }
  chunk(p, v) {
    let c = this.chunks.length >= CHUNKS ? this.chunks.shift() : null;
    if (!c) { const k = Math.floor(Math.random() * 3); c = { m: new THREE.Mesh(this.geo[k], k === 1 ? this.world.M.concrete : this.world.M.brick) }; c.m.castShadow = true; this.group.add(c.m); }
    c.m.position.set(p.x, p.y, p.z); c.v = new THREE.Vector3(v.x, v.y, v.z); c.w = new THREE.Vector3(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6); c.live = true; this.chunks.push(c);
  }
  update(dt) {
    for (const c of this.chunks) { if (!c.live) continue; const p = c.m.position; c.v.y -= 14 * dt; p.addScaledVector(c.v, dt); c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
      const g = this.world.groundBase(p.x, p.z) + 0.06; if (p.y < g) { p.y = g; if (c.v.y > -1.5) { c.live = false; c.m.rotation.x = c.m.rotation.z = 0; } else { c.v.y *= -0.3; c.v.x *= 0.5; c.v.z *= 0.5; c.w.multiplyScalar(0.5); } } }
  }
  save() { return this.list; }
  load(l) { for (const k of l || []) this.blast(k, k.R, true); }
}
