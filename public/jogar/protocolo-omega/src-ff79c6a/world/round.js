// Prédios redondos e de cantos curvos: o contorno é uma "superelipse" (n = 2 é um círculo; n maior vai ficando
// um quadrado de cantos bem redondos). Tem sacadas que fazem onda, faixas de laje, aletas, andares recuados e cúpula.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';
import { box, cyl, sphere, prep, xform } from './geom.js';
import { GROUND, FLOOR } from './builder.js';

const TAU = Math.PI * 2, sg = Math.sign;
export function outline(a, b, n, N) { // pontos igualmente espaçados, com a normal para fora
  const F = 480, P = []; for (let i = 0; i <= F; i++) { const t = -i / F * TAU, c = Math.cos(t), s = Math.sin(t); P.push([a * sg(c) * Math.pow(Math.abs(c), 2 / n), b * sg(s) * Math.pow(Math.abs(s), 2 / n)]); }
  const S = [0]; for (let i = 1; i <= F; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[F], out = []; let k = 0;
  for (let i = 0; i <= N; i++) { const s = i / N * L; while (k < F - 1 && S[k + 1] < s) k++; const f = (s - S[k]) / Math.max(1e-6, S[k + 1] - S[k]), x = P[k][0] + (P[k + 1][0] - P[k][0]) * f, z = P[k][1] + (P[k + 1][1] - P[k][1]) * f; let nx = sg(x) * Math.pow(Math.abs(x) / a, n - 1) / a, nz = sg(z) * Math.pow(Math.abs(z) / b, n - 1) / b; const l = Math.hypot(nx, nz) || 1; out.push([x, z, nx / l, nz / l, s]); }
  out.L = L; return out; }
export const insideRound = (r, x, z, k = 1) => Math.pow(Math.abs(x - r.x) / (r.a * k), r.n) + Math.pow(Math.abs(z - r.z) / (r.b * k), r.n) < 1;
export function edgeAt(r, ang) { const c = Math.cos(ang), s = Math.sin(ang), x = r.a * sg(c) * Math.pow(Math.abs(c), 2 / r.n), z = r.b * sg(s) * Math.pow(Math.abs(s), 2 / r.n); let nx = sg(x) * Math.pow(Math.abs(x) / r.a, r.n - 1) / r.a, nz = sg(z) * Math.pow(Math.abs(z) / r.b, r.n - 1) / r.b; const l = Math.hypot(nx, nz) || 1; return [r.x + x, r.z + z, nx / l, nz / l]; }

// faixa vertical (parede) entre duas alturas; v0/v1 podem ser função
function wall(g, X, Z, O, y0, y1, u, v0, v1, c0, c1, o0 = 0, o1 = o0, flip = false, i0 = 0, i1 = O.length - 1) {
  const b = g.count; for (let i = i0; i <= i1; i++) { const p = O[i]; const f = flip ? -1 : 1; for (const [y, o, v, c] of [[y0, o0, v0, c0], [y1, o1, v1, c1]]) { const oo = typeof o === 'function' ? o(i) : o; g.p.push(X + p[0] + p[2] * oo, y, Z + p[1] + p[3] * oo); g.n.push(p[2] * f, 0, p[3] * f); g.u.push(u(p[4]), v); g.c.push(c[0], c[1], c[2]); } }
  for (let i = 0; i < i1 - i0; i++) { const a = b + i * 2; if (flip) g.i.push(a, a + 3, a + 2, a, a + 1, a + 3); else g.i.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
// anel horizontal entre dois afastamentos
function ring(g, X, Z, O, y, oa, ob, col, down) { const b = g.count; const f = (o, i) => (typeof o === 'function' ? o(i) : o); O.forEach((p, i) => { for (const o of [f(oa, i), f(ob, i)]) { const x = X + p[0] + p[2] * o, z = Z + p[1] + p[3] * o; g.p.push(x, y, z); g.n.push(0, down ? -1 : 1, 0); g.u.push(x * 0.25, z * 0.25); g.c.push(col[0], col[1], col[2]); } }); for (let i = 0; i < O.length - 1; i++) { const a = b + i * 2; if (down) g.i.push(a, a + 3, a + 1, a, a + 2, a + 3); else g.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
// tampa (piso, teto ou telhado)
export function cap(g, X, Z, O, y, col, down = false, i0 = 0, i1 = O.length - 1, uvm = 0.25) { const b = g.count; const v = (x, z) => { g.p.push(x, y, z); g.n.push(0, down ? -1 : 1, 0); g.u.push(x * uvm, z * uvm); g.c.push(col[0], col[1], col[2]); }; v(X, Z); for (let i = i0; i <= i1; i++) v(X + O[i][0], Z + O[i][1]); for (let i = 0; i < i1 - i0; i++) if (down) g.i.push(b, b + 1 + i, b + 2 + i); else g.i.push(b, b + 2 + i, b + 1 + i); }
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

export function wantsRound(b, opt) {
  if (opt.distant || b.floors < 3 || b.start || b.special || b.club || ['hq', 'military', 'warehouse', 'barracks', 'hospital', 'police'].includes(b.kind) || b.damage > 1) return null;
  const asp = Math.max(b.w, b.d) / Math.min(b.w, b.d); if (Math.min(b.w, b.d) < 11 || asp > 2.1) return null;
  const r = new RNG((b.seed ^ 0x51ed2701) >>> 0); if (!r.chance(b.enterable ? 0.36 : 0.6)) return null;
  const n = asp < 1.4 ? r.weighted([[2, 4], [2.5, 2], [3.6, 2], [5, 2]]) : r.weighted([[2.2, 2], [3, 3], [5, 3]]); return { r, n }; }

export function roundBuilding(W, b, G, rng, { r, n }, h) {
  const { shade, fm, shop, T } = h; const X = b.x, Z = b.z, a = b.w / 2 - 0.02, d = b.d / 2 - 0.02, H = b.h; const N = W.q >= 2 ? 72 : W.q >= 1 ? 56 : 40; const O = outline(a, d, n, N), C = G('concrete'), M = G('metal'), base = b.enterable ? GROUND : 0;
  const rep = Math.max(2, Math.round(O.L / FLOOR)) / 4, U = (s) => s / O.L * rep; const LT = mul(T, 0.95), LTD = mul(T, 0.7), RAIL = [0.2, 0.2, 0.22];
  const F = b.floors, tier = F >= 6 && r.chance(0.42), Hm = tier ? GROUND + Math.max(2, Math.round((F - 1) * r.range(0.5, 0.68))) * FLOOR : H, kT = r.range(0.64, 0.76); const kind = r.weighted([['onda', F >= 4 ? 4 : 1], ['faixa', 3], ['aletas', F >= 5 ? 2 : 1]]);
  const R = b.round = { x: X, z: Z, a, b: d, n, top: Hm, tier: tier ? kT : 0, hB: H };
  { const nx = Math.max(1, Math.round(b.w / 6.4)), nz = Math.max(1, Math.round(b.d / 6.4)), hs = new Float32Array(nx * nz).fill(H); b.cells = { xmin: X - b.w / 2, zmin: Z - b.d / 2, cw: b.w / nx, cd: b.d / nz, nx, nz, shp: Float32Array.from(hs), hs }; }
  // fatia do bolo: um pedaço dos últimos andares desabou, aparecem os tijolos e as lajes
  let bite = null; if (b.damage === 1 && !tier && F >= 4) { const w = Math.round(N * r.range(0.14, 0.26)), s = r.int(0, N - w - 1), dn = r.int(1, Math.min(4, F - 2)); bite = { i0: s, i1: s + w, y: H - dn * FLOOR }; R.hB = bite.y; }
  const seg = (f) => { if (!bite) { f(0, N, H); return; } if (bite.i0 > 0) f(0, bite.i0, H); f(bite.i0, bite.i1, bite.y); if (bite.i1 < N) f(bite.i1, N, H); };
  const paint = (OO, y0, y1, u, i0 = 0, i1 = N) => { for (let y = y0; y < y1 - 0.01;) { const e = y < 6 && y1 > 6 ? 6 : y1; wall(G(fm), X, Z, OO, y, e, u, (y - 0.8) / 12.8, (e - 0.8) / 12.8, shade(y), shade(e), 0, 0, false, i0, i1); y = e; } };
  if (!base) { if (shop) { wall(G('storefront'), X, Z, O, 0, GROUND, U, 0, 1, shade(0), shade(4)); wall(C, X, Z, O, GROUND - 0.35, GROUND + 0.1, (s) => s * 0.25, 0, 0.1, LT, LT, 0.5); ring(C, X, Z, O, GROUND + 0.1, 0, 0.5, LT); ring(C, X, Z, O, GROUND - 0.35, 0, 0.5, LTD, true); } else { wall(C, X, Z, O, 0, 0.8, (s) => s * 0.25, 0, 0.2, [0.5, 0.49, 0.46], [0.58, 0.57, 0.54], 0.06); ring(C, X, Z, O, 0.8, 0, 0.06, LT); } }
  const b0 = base || (shop ? GROUND : 0.8);
  if (tier) paint(O, b0, Hm, U); else seg((i0, i1, top) => paint(O, b0, top, U, i0, i1));
  const O2 = tier ? outline(a * kT, d * kT, n, N) : null, U2 = tier ? ((q) => (s) => s / O2.L * q)(Math.max(2, Math.round(O2.L / FLOOR)) / 4) : null; if (tier) paint(O2, Hm, H, U2);
  // andares: sacadas em onda, faixas de laje ou aletas
  const ph = r.range(0, 6), waves = r.int(2, 4), amp = r.range(0.35, 0.6), out = r.range(0.95, 1.35); const broken = (i, y) => bite && i >= bite.i0 && i <= bite.i1 && y > bite.y + 0.1;
  for (let y = GROUND, f = 0; y < H - 0.5; y += FLOOR, f++) {
    const up = tier && y >= Hm - 0.05, OO = up ? O2 : O, rim = tier && Math.abs(y - Hm) < 0.1; if (rim) continue;
    if (kind === 'onda' && f > 0) { const o = (i) => (broken(i, y) ? 0.02 : out * (1 - amp + amp * Math.sin(i / N * TAU * waves + ph + f * 0.55)) + 0.12); wall(C, X, Z, OO, y - 0.16, y + 0.04, (s) => s * 0.25, 0, 0.05, LT, LT, o); ring(C, X, Z, OO, y + 0.04, 0, o, [0.62, 0.6, 0.57]); ring(C, X, Z, OO, y - 0.16, 0, o, LTD, true);
      for (const [ya, yb] of W.q >= 1 ? [[0.94, 1.02], [0.5, 0.54]] : [[0.94, 1.02]]) { const o2 = (i) => o(i) - 0.05; wall(M, X, Z, OO, y + ya, y + yb, (s) => s, 0, 0.1, RAIL, RAIL, o2); wall(M, X, Z, OO, y + ya, y + yb, (s) => s, 0, 0.1, RAIL, RAIL, o2, o2, true); }
      for (let i = 0; i < N; i += W.q >= 2 ? 1 : 2) { if (broken(i, y)) continue; const p = OO[i], q = o(i) - 0.05; M.addGeo(box(0.035, 0.94, 0.035, X + p[0] + p[2] * q, y + 0.04, Z + p[1] + p[3] * q, Math.atan2(p[2], p[3]), RAIL, 1)); } }
    else { const o = (i) => (broken(i, y) ? 0.01 : kind === 'faixa' ? 0.22 : 0.1), hh = kind === 'faixa' ? 0.62 : 0.2; wall(C, X, Z, OO, y - hh + 0.06, y + 0.06, (s) => s * 0.25, 0, 0.15, LT, LT, o); ring(C, X, Z, OO, y + 0.06, 0, o, LT); ring(C, X, Z, OO, y - hh + 0.06, 0, o, LTD, true); }
  }
  if (kind === 'aletas') { const m = Math.round(O.L / 1.6); const Of = outline(a, d, n, m); for (let i = 0; i < m; i++) { const p = Of[i], s = i / m * N; const top = tier ? Hm : broken(s, H) ? bite.y : H + 0.5; M.addGeo(box(0.1, top - b0 - 0.1, 0.34, X + p[0] + p[2] * 0.17, b0 + 0.1, Z + p[1] + p[3] * 0.17, Math.atan2(p[2], p[3]), [0.5, 0.51, 0.53], 0.5)); } }
  // telhado, mureta e recuo com jardim
  const roof = (OO, y, i0 = 0, i1 = N) => { cap(C, X, Z, OO, y, [0.6, 0.59, 0.56], false, i0, i1); const w = (o, f) => wall(C, X, Z, OO, f ? y : y - 0.35, y + 0.95, (s) => s * 0.25, 0, 0.3, LT, LT, o, o, f, i0, i1); w(0.1, false); w(-0.22, true); const Oq = OO.slice(i0, i1 + 1); ring(C, X, Z, Oq, y + 0.95, -0.22, 0.1, LT); ring(C, X, Z, Oq, y - 0.35, 0, 0.1, LTD, true); };
  if (tier) { roof(O, Hm); roof(O2, H); for (let i = 0; i < 9; i++) { const p = O[Math.floor(i / 9 * N)], k = (1 + kT) / 2; if (r.chance(0.7)) W.prop({ type: 'bush', x: X + p[0] * k, z: Z + p[1] * k, y: Hm + 0.05, s: 0.75 }); } }
  else if (!bite) roof(O, H); else {
    if (bite.i0 > 0) roof(O, H, 0, bite.i0); if (bite.i1 < N) roof(O, H, bite.i1, N); cap(C, X, Z, O, bite.y, [0.42, 0.4, 0.38], false, bite.i0, bite.i1); const BR = G('brick'), BC = [0.9, 0.86, 0.82];
    for (const [i, s] of [[bite.i0, 1], [bite.i1, -1]]) { const p = O[i], A = [X, Z], B = [X + p[0], Z + p[1]], q = s > 0 ? [A, B] : [B, A], L = Math.hypot(p[0], p[1]); BR.quad(q[0][0], q[0][1], q[1][0], q[1][1], bite.y, H, 0, L / 1.85, bite.y / 1.85, H / 1.85, BC, BC); BR.quad(q[1][0], q[1][1], q[0][0], q[0][1], bite.y, H, 0, L / 1.85, bite.y / 1.85, H / 1.85, BC, BC);
      const ry = Math.atan2(-p[1], p[0]); for (let y = bite.y + FLOOR; y <= H + 0.1; y += FLOOR) C.addGeo(box(L, 0.24, 0.7, X + p[0] / 2, y - 0.24, Z + p[1] / 2, ry, [0.55, 0.54, 0.51], 0.25)); }
    for (let k = 0; k < 16; k++) { const i = r.int(bite.i0 + 1, bite.i1 - 1), q = r.range(0.45, 0.97), x = X + O[i][0] * q, z = Z + O[i][1] * q; if (k % 2) M.addGeo(box(0.05, r.range(0.7, 2.2), 0.05, x, bite.y, z, 0, [0.36, 0.2, 0.12], 1, { rx: r.range(-0.7, 0.7), rz: r.range(-0.7, 0.7) })); else C.addGeo(box(r.range(0.5, 1.6), r.range(0.25, 0.7), r.range(0.5, 1.4), x, bite.y, z, r.range(0, 3), [0.5, 0.49, 0.46], 0.25, { rx: r.range(-0.3, 0.3), rz: r.range(-0.3, 0.3) })); } }
  // coroa: cúpula, anel de luz, caixas-d'água e antenas
  const kt = tier ? kT : 1, ra = Math.min(a, d) * kt, cr = r.next(), cx = X, cz = Z;
  if (!bite && cr < 0.3) { const g = new THREE.SphereGeometry(ra * 0.62, 28, 12, 0, TAU, 0, Math.PI / 2); g.scale(1, 0.8, 1); g.translate(cx, H + 1.0, cz); prep(g, r.pick([[0.36, 0.52, 0.46], [0.5, 0.5, 0.53], [0.62, 0.5, 0.34]])); M.addGeo(g); C.addGeo(cyl(ra * 0.66, ra * 0.68, 1.0, 32, cx, H, cz, LT, 0.25)); M.addGeo(cyl(0.05, 0.12, 2.4, 8, cx, H + 0.9 + ra * 0.49, cz, [0.5, 0.5, 0.5], 1)); }
  else if (!bite && cr < 0.55) { const g = cyl(ra * 0.5, ra * 0.5, 3.1, 32, cx, H, cz, LT, 1 / 12.8, { open: true }); G(fm).addGeo(g); C.addGeo(cyl(ra * 0.62, ra * 0.62, 0.3, 32, cx, H + 3.1, cz, [0.62, 0.6, 0.57], 0.25)); M.addGeo(cyl(0.04, 0.06, r.range(3, 7), 6, cx + 1, H + 3.4, cz, [0.5, 0.5, 0.5], 1)); }
  else for (let k = 0; k < 4; k++) { const an = r.range(0, TAU), q = ra * r.range(0.15, 0.6), x = cx + Math.cos(an) * q, z = cz + Math.sin(an) * q, y = bite ? bite.y : H; if (bite) break; if (k % 2) { M.addGeo(box(1.4, 1.0, 1.1, x, y, z, an, [0.72, 0.72, 0.7], 0.5)); G('plain').addGeo(cyl(0.4, 0.4, 0.05, 12, x, y + 1.0, z, [0.15, 0.15, 0.15], 1)); } else { M.addGeo(cyl(1.0, 1.0, 1.6, 16, x, y + 1.0, z, [0.62, 0.64, 0.6], 0.5)); for (const sx of [-0.6, 0.6]) for (const sz of [-0.6, 0.6]) M.addGeo(box(0.08, 1.0, 0.08, x + sx, y, z + sz, 0, [0.3, 0.3, 0.3], 0.5)); } }
  // térreo com interior continua reto: vira um pódio com jardineira em volta
  if (base) { const c = [0.6, 0.59, 0.56]; C.hquad(X - b.w / 2, Z - b.d / 2, X + b.w / 2, Z + b.d / 2, GROUND + 0.02, 0.25, c); const w = b.w / 2 + 0.22, e = b.d / 2 + 0.22; for (const [x0, z0, x1, z1] of [[-w, -e, w, -e + 0.4], [-w, e - 0.4, w, e], [-w, -e, -w + 0.4, e], [w - 0.4, -e, w, e]]) { C.box(X + x0, GROUND - 0.3, Z + z0, X + x1, GROUND + 0.34, Z + z1, 0.25, LT); C.hquad(X + x0, Z + z0, X + x1, Z + z1, GROUND - 0.3, 0.25, LTD, true); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = X + sx * (b.w / 2 - 1), z = Z + sz * (b.d / 2 - 1); if (!insideRound(R, x, z, 1.05) && r.chance(0.8)) W.prop({ type: 'bush', x, z, y: GROUND + 0.05, s: 0.8 }); }
    W.col.add({ x: X, z: Z, hx: b.w / 2, hz: b.d / 2, y0: GROUND - 0.05, y1: GROUND + 0.02, kind: 'building', b }); }
  // colisão: faixas que seguem a curva nos dois sentidos
  const solid = (A, B, y0, y1) => { const m = 6; for (let i = 0; i < m; i++) { const e0 = 1 - Math.pow(i / m, 1.6), e1 = 1 - Math.pow((i + 1) / m, 1.6), t = (e0 + e1) / 2 * 0.985 + (i === 0 ? 0 : 0.0), c = Math.pow(Math.max(0, 1 - Math.pow(t, n)), 1 / n); if (c < 0.05) continue; W.col.add({ x: X, z: Z, hx: A * t, hz: B * c, y0, y1, rot: 1e-5, kind: 'building', b }); } };
  if (tier) { solid(a, d, base ? GROUND - 0.05 : 0, Hm); solid(a * kT, d * kT, Hm - 0.1, H); } else if (!bite) solid(a, d, base ? GROUND - 0.05 : 0, H); else { solid(a, d, base ? GROUND - 0.05 : 0, bite.y); const step = 1.8, set = (x, z) => { const l = Math.hypot(x, z); let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const dd = Math.hypot(O[i][0] / Math.hypot(O[i][0], O[i][1]) - x / l, O[i][1] / Math.hypot(O[i][0], O[i][1]) - z / l); if (dd < bd) { bd = dd; bi = i; } } return bi < bite.i0 || bi > bite.i1; };
    for (let z = -d + step / 2; z < d; z += step) { let run = null; for (let x = -a + step / 2; x < a + step; x += step) { const ok = x < a && insideRound({ x: 0, z: 0, a, b: d, n }, x, z) && set(x, z); if (ok && run === null) run = x; if (!ok && run !== null) { W.col.add({ x: X + (run + x - step) / 2, z: Z + z, hx: (x - run) / 2, hz: step / 2, y0: bite.y - 0.1, y1: H, rot: 1e-5, kind: 'building', b }); run = null; } } } }
}

// ---- andar por dentro de um prédio redondo: piso e teto curvos e parede com janelas em volta ----
export function roundFloor(b, y0, top, L, addCol, rng, wallC, floorC, wood) {
  const R = b.round, k = R.tier && y0 > R.top - 1 ? R.tier : 1, a = R.a * k - 0.3, d = R.b * k - 0.3; const O = outline(a, d, R.n, Math.max(20, Math.round((a + d) * 1.6 / 1.6) * 2)); const N = O.length - 1; void wood;
  for (let i = 0; i < N; i++) { const p = O[i], q = O[i + 1], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.06, ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), x = b.x + mx, z = b.z + mz; const win = i % 2 === 0;
    const pc = (ya, yb) => { L.plain.push(box(l, yb - ya, 0.2, x, ya, z, ry, wallC, 0.5)); addCol({ x, z, hx: l / 2, hz: 0.12, rot: ry, y0: ya - 0.2, y1: yb, kind: 'wall' }); }; if (win) { pc(y0, y0 + 0.95); pc(y0 + 2.35, top); L.plain.push(box(l, 0.05, 0.08, x, y0 + 0.95, z, ry, [0.15, 0.15, 0.16], 1), box(0.05, 1.4, 0.07, x, y0 + 0.95, z, ry, [0.15, 0.15, 0.16], 1)); } else pc(y0, top); }
  return { ok: (x, z, m = 1) => Math.pow(Math.abs(x - b.x) / Math.max(0.5, a - m), R.n) + Math.pow(Math.abs(z - b.z) / Math.max(0.5, d - m), R.n) < 1, O, a, d };
}
void sphere; void xform;
