// Colisão (caixas orientadas no eixo Y em grade espacial), raycast e navegação (grade + A*).
import { MAP } from './layout.js';
import { clamp } from '../core/utils.js';

export class Collision {
  constructor(half = 700, cell = 16) {
    this.half = half; this.cell = cell; this.n = Math.ceil((half * 2) / cell);
    this.cells = new Array(this.n * this.n);
    this.boxes = []; this.stamp = 1;
    this.tmp = [];
  }
  ci(x) { return clamp(Math.floor((x + this.half) / this.cell), 0, this.n - 1); }
  // b: {x, z, hx, hz, rot, y0, y1, kind}
  add(b) {
    b.rot = b.rot || 0; b.c = Math.cos(b.rot); b.s = Math.sin(b.rot);
    b.ex = Math.abs(b.c) * b.hx + Math.abs(b.s) * b.hz; b.ez = Math.abs(b.s) * b.hx + Math.abs(b.c) * b.hz;
    b.q = 0; b.on = true;
    const i0 = this.ci(b.x - b.ex), i1 = this.ci(b.x + b.ex), j0 = this.ci(b.z - b.ez), j1 = this.ci(b.z + b.ez);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.n + i; (this.cells[k] ||= []).push(b); }
    this.boxes.push(b);
    return b;
  }
  remove(b) {
    b.on = false;
    const i0 = this.ci(b.x - b.ex), i1 = this.ci(b.x + b.ex), j0 = this.ci(b.z - b.ez), j1 = this.ci(b.z + b.ez);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = this.cells[j * this.n + i]; if (a) { const p = a.indexOf(b); if (p >= 0) a.splice(p, 1); } }
  }
  // move uma caixa que já existe (objetos que andam: caixas empurradas, barcos) sem duplicar a lista
  move(b, x, z, y0, y1, rot) {
    if (b.on !== false) this.remove(b);
    b.x = x; b.z = z; if (y0 !== undefined) b.y0 = y0; if (y1 !== undefined) b.y1 = y1; if (rot !== undefined) b.rot = rot;
    b.c = Math.cos(b.rot || 0); b.s = Math.sin(b.rot || 0);
    b.ex = Math.abs(b.c) * b.hx + Math.abs(b.s) * b.hz; b.ez = Math.abs(b.s) * b.hx + Math.abs(b.c) * b.hz; b.on = true;
    const i0 = this.ci(b.x - b.ex), i1 = this.ci(b.x + b.ex), j0 = this.ci(b.z - b.ez), j1 = this.ci(b.z + b.ez);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.n + i; (this.cells[k] ||= []).push(b); }
  }
  query(x0, z0, x1, z1) {
    const out = this.tmp; out.length = 0; const st = ++this.stamp;
    const i0 = this.ci(x0), i1 = this.ci(x1), j0 = this.ci(z0), j1 = this.ci(z1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = this.cells[j * this.n + i]; if (!a) continue;
      for (const b of a) if (b.q !== st) { b.q = st; out.push(b); }
    }
    return out;
  }
  // Resolve um cilindro (pés em p.y) contra as caixas. Retorna altura do chão encontrada.
  resolve(p, r, h, step = 0.45, baseGround = 0) {
    let ground = baseGround, hitWall = false;
    for (let it = 0; it < 3; it++) {
      const list = this.query(p.x - r - 1, p.z - r - 1, p.x + r + 1, p.z + r + 1);
      let moved = false;
      for (const b of list) {
        if (b.y0 >= p.y + h || b.kind === 'ceil' || (b.fence && this.trample)) continue; // acima da cabeça / teto (só segura a câmera)
        const dx = p.x - b.x, dz = p.z - b.z;
        const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
        const qx = clamp(lx, -b.hx, b.hx), qz = clamp(lz, -b.hz, b.hz);
        let ox = lx - qx, oz = lz - qz; const d2 = ox * ox + oz * oz;
        if (d2 >= r * r) continue;
        // Topo baixo o bastante: vira chão (degrau)
        if (b.y1 <= p.y + step) { if (b.walk !== false && d2 < (r * 0.75) ** 2 && b.y1 > ground) ground = b.y1; continue; }
        let px, pz;
        if (d2 > 1e-8) { const d = Math.sqrt(d2); px = (ox / d) * (r - d); pz = (oz / d) * (r - d); }
        else { const penX = b.hx - Math.abs(lx) + r, penZ = b.hz - Math.abs(lz) + r; if (penX < penZ) { px = Math.sign(lx || 1) * penX; pz = 0; } else { px = 0; pz = Math.sign(lz || 1) * penZ; } }
        p.x += px * b.c + pz * b.s; p.z += -px * b.s + pz * b.c;
        moved = true; hitWall = true;
      }
      if (!moved) break;
    }
    this.lastHitWall = hitWall;
    return ground;
  }
  groundAt(x, z, y, r = 0.3, step = 0.45, baseGround = 0) {
    let g = baseGround;
    for (const b of this.query(x - r - 1, z - r - 1, x + r + 1, z + r + 1)) {
      if (b.y1 > y + step || b.walk === false) continue;
      const dx = x - b.x, dz = z - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
      if (Math.abs(lx) <= b.hx + r * 0.5 && Math.abs(lz) <= b.hz + r * 0.5 && b.y1 > g) g = b.y1;
    }
    return g;
  }
  // Interseção raio-caixa orientada. Retorna t ou -1 e grava normal em out.
  rayBox(b, ox, oy, oz, dx, dy, dz, maxT, nOut) {
    const rx = ox - b.x, rz = oz - b.z;
    const lox = rx * b.c - rz * b.s, loz = rx * b.s + rz * b.c;
    const ldx = dx * b.c - dz * b.s, ldz = dx * b.s + dz * b.c;
    let tmin = 0, tmax = maxT, axis = -1, sgn = 0;
    // eixo x
    if (Math.abs(ldx) < 1e-9) { if (lox < -b.hx || lox > b.hx) return -1; }
    else { let t1 = (-b.hx - lox) / ldx, t2 = (b.hx - lox) / ldx, s = -1; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; s = 1; } if (t1 > tmin) { tmin = t1; axis = 0; sgn = s; } if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) return -1; }
    else { let t1 = (b.y0 - oy) / dy, t2 = (b.y1 - oy) / dy, s = -1; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; s = 1; } if (t1 > tmin) { tmin = t1; axis = 1; sgn = s; } if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    if (Math.abs(ldz) < 1e-9) { if (loz < -b.hz || loz > b.hz) return -1; }
    else { let t1 = (-b.hz - loz) / ldz, t2 = (b.hz - loz) / ldz, s = -1; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; s = 1; } if (t1 > tmin) { tmin = t1; axis = 2; sgn = s; } if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
    if (axis < 0) return -1; // origem dentro da caixa: ignora
    if (nOut) {
      let nx = 0, ny = 0, nz = 0;
      if (axis === 0) nx = sgn; else if (axis === 1) ny = sgn; else nz = sgn;
      nOut.x = nx * b.c + nz * b.s; nOut.y = ny; nOut.z = -nx * b.s + nz * b.c;
    }
    return tmin;
  }
  // Raycast com travessia da grade (DDA). dir normalizado.
  raycast(o, d, maxDist, nOut, ignoreKind) {
    const st = ++this.stamp; const cs = this.cell;
    let best = maxDist, bestBox = null; const n = { x: 0, y: 0, z: 0 };
    let i = Math.floor((o.x + this.half) / cs), j = Math.floor((o.z + this.half) / cs);
    const stepI = d.x > 0 ? 1 : -1, stepJ = d.z > 0 ? 1 : -1;
    const nextX = (i + (stepI > 0 ? 1 : 0)) * cs - this.half, nextZ = (j + (stepJ > 0 ? 1 : 0)) * cs - this.half;
    let tMaxX = Math.abs(d.x) < 1e-9 ? Infinity : (nextX - o.x) / d.x;
    let tMaxZ = Math.abs(d.z) < 1e-9 ? Infinity : (nextZ - o.z) / d.z;
    const tDX = Math.abs(d.x) < 1e-9 ? Infinity : cs / Math.abs(d.x), tDZ = Math.abs(d.z) < 1e-9 ? Infinity : cs / Math.abs(d.z);
    let t = 0;
    for (let guard = 0; guard < 400; guard++) {
      if (i >= 0 && j >= 0 && i < this.n && j < this.n) {
        const a = this.cells[j * this.n + i];
        if (a) for (const b of a) {
          if (b.q === st) continue; b.q = st;
          if (ignoreKind && b.kind === ignoreKind) continue;
          if (b.noRay) continue;
          const tt = this.rayBox(b, o.x, o.y, o.z, d.x, d.y, d.z, best, n);
          if (tt >= 0 && tt < best) { best = tt; bestBox = b; if (nOut) { nOut.x = n.x; nOut.y = n.y; nOut.z = n.z; } }
        }
      }
      const tNext = Math.min(tMaxX, tMaxZ);
      if (best <= tNext || tNext > maxDist) break;
      if (tMaxX < tMaxZ) { i += stepI; t = tMaxX; tMaxX += tDX; } else { j += stepJ; t = tMaxZ; tMaxZ += tDZ; }
    }
    // chão (y = 0)
    if (d.y < -1e-6 && o.y > 0) { const tg = -o.y / d.y; if (tg < best) { best = tg; bestBox = 'ground'; if (nOut) { nOut.x = 0; nOut.y = 1; nOut.z = 0; } } }
    // relevo (montanha): avança pelo raio e procura onde ele entra no terreno
    if (this.terrain) {
      const ex = o.x + d.x * best, ez = o.z + d.z * best;
      if ((Math.min(o.x, ex) < -235 && Math.min(o.z, ez) < -235) || Math.min(o.x, ex) < -MAP.EDGE) {
        let prev = 0;
        for (let tt = 0.5; tt <= best; tt += 1.2) {
          const x = o.x + d.x * tt, z = o.z + d.z * tt, y = o.y + d.y * tt;
          if (y < this.terrain(x, z)) {
            let a = prev, b = tt; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (o.y + d.y * m < this.terrain(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
            best = b; bestBox = 'ground'; if (nOut) { const e = 0.6, x2 = o.x + d.x * b, z2 = o.z + d.z * b; const gx = this.terrain(x2 + e, z2) - this.terrain(x2 - e, z2), gz = this.terrain(x2, z2 + e) - this.terrain(x2, z2 - e); const L = Math.hypot(gx, 2 * e, gz); nOut.x = -gx / L; nOut.y = 2 * e / L; nOut.z = -gz / L; }
            break;
          }
          prev = tt;
        }
      }
    }
    return bestBox ? { dist: best, box: bestBox } : null;
  }
  segmentClear(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const L = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (L < 0.01) return true;
    const h = this.raycast(a, { x: dx / L, y: dy / L, z: dz / L }, L - 0.05);
    return !h;
  }
}

// ---------- Navegação ----------
class Heap {
  constructor(cap) { this.id = new Int32Array(cap); this.f = new Float32Array(cap); this.n = 0; }
  push(id, f) {
    if (this.n >= this.id.length) return;
    let i = this.n++; this.id[i] = id; this.f[i] = f;
    while (i > 0) { const p = (i - 1) >> 1; if (this.f[p] <= this.f[i]) break; this.swap(i, p); i = p; }
  }
  pop() {
    const top = this.id[0]; this.n--;
    if (this.n > 0) {
      this.id[0] = this.id[this.n]; this.f[0] = this.f[this.n];
      let i = 0;
      for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < this.n && this.f[l] < this.f[m]) m = l; if (r < this.n && this.f[r] < this.f[m]) m = r; if (m === i) break; this.swap(i, m); i = m; }
    }
    return top;
  }
  swap(a, b) { const ti = this.id[a]; this.id[a] = this.id[b]; this.id[b] = ti; const tf = this.f[a]; this.f[a] = this.f[b]; this.f[b] = tf; }
}

export class NavGrid {
  constructor(half = 560, cell = 1) {
    this.half = half; this.cell = cell; this.n = Math.ceil((half * 2) / cell);
    const N = this.n * this.n;
    this.blocked = new Uint8Array(N);
    this.g = new Float32Array(N); this.came = new Int32Array(N);
    this.seen = new Uint32Array(N); this.closed = new Uint32Array(N); this.search = 0;
    this.heap = new Heap(200000);
  }
  idx(x, z) { const i = Math.floor((x + this.half) / this.cell), j = Math.floor((z + this.half) / this.cell); if (i < 0 || j < 0 || i >= this.n || j >= this.n) return -1; return j * this.n + i; }
  center(k) { const i = k % this.n, j = (k / this.n) | 0; return { x: (i + 0.5) * this.cell - this.half, z: (j + 0.5) * this.cell - this.half }; }
  markBox(b, inflate = 0.45) {
    const hx = b.hx + inflate, hz = b.hz + inflate;
    const ex = Math.abs(b.c) * hx + Math.abs(b.s) * hz, ez = Math.abs(b.s) * hx + Math.abs(b.c) * hz;
    const i0 = Math.max(0, Math.floor((b.x - ex + this.half) / this.cell)), i1 = Math.min(this.n - 1, Math.floor((b.x + ex + this.half) / this.cell));
    const j0 = Math.max(0, Math.floor((b.z - ez + this.half) / this.cell)), j1 = Math.min(this.n - 1, Math.floor((b.z + ez + this.half) / this.cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * this.cell - this.half - b.x, z = (j + 0.5) * this.cell - this.half - b.z;
      const lx = x * b.c - z * b.s, lz = x * b.s + z * b.c;
      if (Math.abs(lx) <= hx && Math.abs(lz) <= hz) this.blocked[j * this.n + i] = 1;
    }
  }
  build(col) {
    this.blocked.fill(0);
    for (const b of col.boxes) if (b.on && b.y0 < 1.4 && b.y1 > 0.55 && b.y1 < 900) this.markBox(b);
  }
  unmarkBox(b, col) { // reconstrói a região afetada
    const ex = b.ex + 2, ez = b.ez + 2;
    const i0 = Math.max(0, Math.floor((b.x - ex + this.half) / this.cell)), i1 = Math.min(this.n - 1, Math.floor((b.x + ex + this.half) / this.cell));
    const j0 = Math.max(0, Math.floor((b.z - ez + this.half) / this.cell)), j1 = Math.min(this.n - 1, Math.floor((b.z + ez + this.half) / this.cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.blocked[j * this.n + i] = 0;
    for (const o of col.query(b.x - ex, b.z - ez, b.x + ex, b.z + ez)) if (o.on && o.y0 < 1.4 && o.y1 > 0.55 && o.y1 < 900) this.markBox(o);
  }
  isFree(x, z) { const k = this.idx(x, z); return k >= 0 && !this.blocked[k]; }
  nearestFree(x, z, maxR = 6) {
    if (this.isFree(x, z)) return { x, z };
    for (let r = 1; r <= maxR; r++) for (let a = 0; a < 16; a++) {
      const px = x + Math.cos(a / 16 * Math.PI * 2) * r, pz = z + Math.sin(a / 16 * Math.PI * 2) * r;
      if (this.isFree(px, pz)) return { x: px, z: pz };
    }
    return null;
  }
  lineFree(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az; const L = Math.hypot(dx, dz); const steps = Math.ceil(L / (this.cell * 0.5));
    for (let s = 1; s < steps; s++) { const t = s / steps; if (!this.isFree(ax + dx * t, az + dz * t)) return false; }
    return true;
  }
  findPath(sx, sz, gx, gz, maxIter = 6000) {
    const s0 = this.nearestFree(sx, sz, 3); const g0 = this.nearestFree(gx, gz, 8);
    if (!s0 || !g0) return null;
    if (this.lineFree(s0.x, s0.z, g0.x, g0.z)) return [{ x: g0.x, z: g0.z }];
    const n = this.n, S = this.idx(s0.x, s0.z), G = this.idx(g0.x, g0.z);
    if (S < 0 || G < 0) return null;
    const sid = ++this.search; const heap = this.heap; heap.n = 0;
    const gi = G % n, gj = (G / n) | 0;
    const H = (k) => { const dx = Math.abs((k % n) - gi), dy = Math.abs(((k / n) | 0) - gj); return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy); };
    this.g[S] = 0; this.seen[S] = sid; this.came[S] = -1; heap.push(S, H(S));
    let best = S, bestH = H(S), it = 0, found = false;
    const B = this.blocked;
    while (heap.n > 0 && it++ < maxIter) {
      const k = heap.pop();
      if (this.closed[k] === sid) continue;
      this.closed[k] = sid;
      if (k === G) { found = true; break; }
      const h = H(k); if (h < bestH) { bestH = h; best = k; }
      const i = k % n, j = (k / n) | 0, gk = this.g[k];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
        const nk = nj * n + ni; if (B[nk] || this.closed[nk] === sid) continue;
        if (di && dj && (B[j * n + ni] || B[nj * n + i])) continue;
        const ng = gk + (di && dj ? 1.4142 : 1);
        if (this.seen[nk] !== sid || ng < this.g[nk]) { this.seen[nk] = sid; this.g[nk] = ng; this.came[nk] = k; heap.push(nk, ng + H(nk) * 1.15); }
      }
    }
    let end = found ? G : best;
    const cells = []; let c = end, guard = 0;
    while (c !== -1 && guard++ < 100000) { cells.push(c); if (c === S) break; c = this.came[c]; }
    cells.reverse();
    if (cells.length < 2 && !found) return null;
    // Suavização (string pulling)
    const pts = cells.map((k) => this.center(k));
    const out = []; let a = { x: s0.x, z: s0.z }; let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !this.lineFree(a.x, a.z, pts[j].x, pts[j].z)) j--;
      out.push(pts[j]); a = pts[j]; i = j;
    }
    if (found) out.push({ x: g0.x, z: g0.z });
    return out.length ? out : null;
  }
}
