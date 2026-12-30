// Janelas de verdade no térreo (e nos andares de cima): o vidro quebra com tiro, golpe, explosão ou quando
// você pula através dele. Todos os vidros são um só objeto instanciado, para não pesar.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';

const EXTRA = 48, CHIPS = 150; // vagas para o andar montado na hora; cacos voando ao mesmo tempo
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// vidro sujo: poeira nos cantos, reflexo em faixa e riscos
function paneTex() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = new RNG(5);
  x.fillStyle = 'rgba(150,172,184,.30)'; x.fillRect(0, 0, n, n);
  const g = x.createLinearGradient(0, 0, n, n); g.addColorStop(0, 'rgba(235,245,250,.34)'); g.addColorStop(0.3, 'rgba(235,245,250,.05)'); g.addColorStop(0.42, 'rgba(235,245,250,.42)'); g.addColorStop(0.5, 'rgba(235,245,250,.04)'); g.addColorStop(1, 'rgba(120,140,150,.18)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
  for (const [a, b, w, h] of [[0, 0, n, 12], [0, n - 20, n, 20], [0, 0, 9, n], [n - 9, 0, 9, n]]) { x.fillStyle = 'rgba(120,108,88,.34)'; x.fillRect(a, b, w, h); }
  for (let k = 0; k < 46; k++) { x.fillStyle = `rgba(150,138,116,${r.range(0.05, 0.22)})`; x.beginPath(); x.arc(r.range(0, n), r.range(0, n), r.range(2, 11), 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// cacos presos na moldura, em volta de um quadrado 1 x 1
function rimGeo() {
  const r = new RNG(31), P = [], N = []; const tri = (a, b, c) => { for (const v of [a, b, c]) { P.push(v[0], v[1], 0); N.push(0, 0, 1); } };
  for (let s = 0; s < 4; s++) { let t = 0; while (t < 1) { const l = r.range(0.09, 0.26), d = r.range(0.05, s === 0 ? 0.3 : 0.2) * (r.chance(0.2) ? 0.2 : 1), at = (a, o) => (s === 0 ? [a - 0.5, o - 0.5] : s === 1 ? [a - 0.5, 0.5 - o] : s === 2 ? [o - 0.5, a - 0.5] : [0.5 - o, a - 0.5]);
    const e = Math.min(1, t + l); tri(at(t, 0), at(e, 0), at(t + (e - t) * r.range(0.15, 0.85), d)); t = e; if (r.chance(0.25)) t += r.range(0.03, 0.12); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
function chipGeo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.35, 0, 0.5, -0.28, 0, 0.08, 0.5, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; }

export class Windows {
  constructor(world) { this.world = world; this.col = world.col; this.list = []; this.extra = []; this.group = new THREE.Group(); this.group.userData.keep = true; this.chips = []; this.t = 0; this.onBreak = null; }
  // o: { id, x, z, nx, nz (para dentro), w, y0, y1, b, broken }
  add(o) { this.list.push(this.prep(o)); return o; }
  prep(o) {
    o.h = o.y1 - o.y0; o.cy = (o.y0 + o.y1) / 2; o.ry = Math.atan2(o.nx, o.nz); o.sx = (Math.abs(Math.round(o.x * 7 + o.z * 3)) & 1) ? 1 : -1;
    if (!o.broken) o.box = this.col.add({ x: o.x, z: o.z, hx: Math.abs(o.nx) > 0.5 ? 0.04 : o.w / 2, hz: Math.abs(o.nx) > 0.5 ? o.w / 2 : 0.04, y0: o.y0, y1: o.y1, kind: 'glass', walk: false, noRay: true });
    return o;
  }
  // monta as malhas depois que a cidade está pronta
  finish(scene) {
    const n = this.list.length + EXTRA;
    this.pmat = new THREE.MeshStandardMaterial({ map: paneTex(), transparent: true, depthWrite: false, roughness: 0.06, metalness: 0.25, envMapIntensity: 1.7, side: THREE.DoubleSide }); this.pmat.forceSinglePass = true;
    this.smat = new THREE.MeshStandardMaterial({ color: 0xc9e2ea, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.05, metalness: 0.3, envMapIntensity: 1.8, side: THREE.DoubleSide }); this.smat.forceSinglePass = true;
    const mk = (g, m, k) => { const q = new THREE.InstancedMesh(g, m, k); q.frustumCulled = false; q.matrixAutoUpdate = false; q.castShadow = false; q.receiveShadow = false; this.group.add(q); return q; };
    this.panes = mk(new THREE.PlaneGeometry(1, 1), this.pmat, n); this.rims = mk(rimGeo(), this.smat, n); this.fly = mk(chipGeo(), this.smat, CHIPS); this.fly.count = 0;
    this.dirty = true; this.cx = 1e9; this.cz = 0; this.panes.count = this.rims.count = 0; scene.add(this.group);
  }
  // só os vidros perto da câmera são desenhados (de longe a janela fica igual)
  show(c, R = 120) {
    if (!this.panes || !(this.dirty || Math.hypot(c.x - this.cx, c.z - this.cz) > 9)) return; this.dirty = false; this.cx = c.x; this.cz = c.z; let a = 0, b = 0;
    const put = (o) => { if (Math.abs(o.x - c.x) > R || Math.abs(o.z - c.z) > R) return; _q.setFromEuler(_e.set(0, o.ry, 0)); _p.set(o.x, o.cy, o.z); _m.compose(_p, _q, _s.set(o.w * o.sx, o.h, 1)); if (o.broken) this.rims.setMatrixAt(b++, _m); else this.panes.setMatrixAt(a++, _m); };
    for (const o of this.list) put(o); for (const o of this.extra) put(o); this.panes.count = a; this.rims.count = b; this.panes.instanceMatrix.needsUpdate = this.rims.instanceMatrix.needsUpdate = true;
  }
  // janelas do andar de cima que está montado agora
  addExtra(o) { if (this.extra.length >= EXTRA || !this.panes) return null; this.prep(o); this.extra.push(o); this.dirty = true; return o; }
  clearExtra() { for (const o of this.extra) if (o.box && o.box.on) this.col.remove(o.box); this.extra = []; this.dirty = true; }
  // quebra o vidro; dir = para onde os cacos voam
  smash(o, dir, at, quiet) {
    if (!o || o.broken) return false; o.broken = true; if (o.box) { this.col.remove(o.box); o.box = null; } this.dirty = true; if (quiet) return true;
    const dx = dir ? dir.x : 0, dz = dir ? dir.z : 0, ax = -o.nz, az = o.nx, n = Math.min(34, 14 + Math.round(o.w * o.h * 4));
    for (let k = 0; k < n; k++) {
      const u = Math.random() - 0.5, v = Math.random() - 0.5, big = Math.random(); const near = at ? Math.max(0.25, 1 - Math.hypot(u * o.w - ((at.x - o.x) * ax + (at.z - o.z) * az), v * o.h - (at.y - o.cy)) / 1.6) : 0.7;
      const s = 1.2 + Math.random() * 4.6 * near; if (this.chips.length >= CHIPS) this.chips.shift();
      this.chips.push({ p: new THREE.Vector3(o.x + ax * u * o.w, o.cy + v * o.h, o.z + az * u * o.w), v: new THREE.Vector3(dx * s + (Math.random() - 0.5) * 2.2, Math.random() * 2.4, dz * s + (Math.random() - 0.5) * 2.2), r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new THREE.Vector3(Math.random() * 16 - 8, Math.random() * 16 - 8, Math.random() * 16 - 8), s: 0.07 + big * big * 0.3, t: 0, y: o.floor ?? 0 });
    }
    if (this.onBreak) this.onBreak(o); return true;
  }
  // janela mais perto na linha de um tiro ou objeto; devolve { o, dist }
  hitRay(p, d, max) {
    let best = null, bd = max; const test = (o) => { if (o.broken) return; const den = d.x * o.nx + d.z * o.nz; if (Math.abs(den) < 1e-4) return; const t = ((o.x - p.x) * o.nx + (o.z - p.z) * o.nz) / den; if (t < 0 || t > bd) return;
      const y = p.y + d.y * t; if (y < o.y0 || y > o.y1) return; if (Math.abs((p.x + d.x * t - o.x) * -o.nz + (p.z + d.z * t - o.z) * o.nx) > o.w / 2) return; bd = t; best = o; };
    for (const o of this.near(p, d, max)) test(o); for (const o of this.extra) test(o); return best ? { o: best, dist: bd } : null;
  }
  // só as janelas perto da linha (grade simples por quarteirão)
  near(p, d, max) {
    if (!this.grid) { this.grid = new Map(); for (const o of this.list) { const k = Math.floor(o.x / 40) * 1000 + Math.floor(o.z / 40); (this.grid.get(k) || this.grid.set(k, []).get(k)).push(o); } }
    const out = [], seen = new Set(), L = Math.min(max, 260), st = 20; for (let t = 0; t <= L + st; t += st) { const cx = Math.floor((p.x + (d ? d.x : 0) * t) / 40), cz = Math.floor((p.z + (d ? d.z : 0) * t) / 40); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = (cx + i) * 1000 + cz + j; if (seen.has(k)) continue; seen.add(k); const a = this.grid.get(k); if (a) out.push(...a); } if (!d || !max) break; } return out;
  }
  // tiro, projétil ou granada passando: o vidro quebra e o tiro continua
  pierce(p, d, max) { let n = 0; for (let k = 0; k < 4; k++) { const h = this.hitRay(p, d, max); if (!h) break; this.smash(h.o, d, { x: p.x + d.x * h.dist, y: p.y + d.y * h.dist, z: p.z + d.z * h.dist }); n++; } return n; }
  blast(p, R) { let n = 0; for (const o of this.near(p, null, 0).concat(this.extra)) { if (o.broken) continue; const dx = o.x - p.x, dy = o.cy - p.y, dz = o.z - p.z, L = Math.hypot(dx, dy, dz); if (L > R + 4) continue; this.smash(o, { x: dx / L * 1.6, z: dz / L * 1.6 }); n++; } return n; }
  // a janela que o jogador pode pular: na frente dele, na altura certa e com lugar livre do outro lado
  reach(P, max) {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let best = null, bs = 9;
    for (const o of this.near(P.p, null, 0).concat(this.extra)) {
      const up = o.y0 - P.p.y; if (up < -0.1 || up > 1.5 || o.y1 - P.p.y < 1.5) continue; const dx = P.p.x - o.x, dz = P.p.z - o.z, dn = dx * o.nx + dz * o.nz, side = Math.sign(dn) || 1, dist = Math.abs(dn); if (dist > max) continue;
      const lat = dx * -o.nz + dz * o.nx, half = o.w / 2 - 0.42; if (Math.abs(lat) > o.w / 2 + 0.25 + dist * 0.35) continue;
      const face = -(fx * o.nx + fz * o.nz) * side; if (face < 0.55) continue; const s = dist + Math.abs(lat) * 0.5; if (s >= bs) continue;
      const l = Math.max(-half, Math.min(half, lat)); const cx = o.x - o.nz * l, cz = o.z + o.nx * l; let land = 0;
      for (const q of [1.7, 1.25, 0.9]) if (this.free(cx - o.nx * side * q, cz - o.nz * side * q, P.p.y, o)) { land = q; break; } if (!land) continue;
      bs = s; best = { o, side, x: cx, z: cz, land, dist };
    }
    return best;
  }
  free(x, z, y, o) { for (const b of this.col.query(x - 0.4, z - 0.4, x + 0.4, z + 0.4)) { if (b === o.box || b.kind === 'ground' || b.kind === 'ceil' || b.y1 < y + 0.5 || b.y0 > y + 1.7) continue; const dx = x - b.x, dz = z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) < b.hx + 0.3 && Math.abs(lz) < b.hz + 0.3) return false; } return true; }
  update(dt) {
    if (!this.chips.length) { if (this.fly && this.fly.count) this.fly.count = 0; return; }
    this.t += dt; let n = 0; this.chips = this.chips.filter((c) => c.t < 9);
    for (const c of this.chips) {
      c.t += dt; if (!c.rest) { c.v.y -= 15 * dt; c.p.addScaledVector(c.v, dt); c.r.x += c.w.x * dt; c.r.y += c.w.y * dt; c.r.z += c.w.z * dt; const g = Math.max(this.world.groundBase(c.p.x, c.p.z), c.y) + 0.02; if (c.p.y < g) { c.p.y = g; if (c.v.y > -2) { c.rest = true; c.r.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.12, 0, Math.random() * 6); } else { c.v.y *= -0.25; c.v.x *= 0.5; c.v.z *= 0.5; } } }
      const k = c.s * (c.t > 7.5 ? Math.max(0, (9 - c.t) / 1.5) : 1); _m.compose(c.p, _q.setFromEuler(c.r), _s.set(k, k, k)); this.fly.setMatrixAt(n++, _m);
    }
    this.fly.count = n; this.fly.instanceMatrix.needsUpdate = true;
  }
  save() { return this.list.filter((o) => o.broken && !o.was).map((o) => o.id); }
  load(ids) { const s = new Set(ids || []); for (const o of this.list) if (s.has(o.id) && !o.broken) this.smash(o, null, null, true); }
}
