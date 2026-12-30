// Sítios da Boa Terra: plantações, espantalho, silo, catavento, trator e fardos de feno.
import { box, cyl, sphere, cone, mesh, xform, merge } from './geom.js';
import { RNG } from '../core/utils.js';

const TIRE = [0.05, 0.05, 0.05], STEEL = [0.55, 0.57, 0.58], WOOD = [0.5, 0.38, 0.26];
const put = (X, mat, parts, x, y, z, ry = 0) => { const g = merge(parts); if (g) { xform(g, x, y, z, 0, ry, 0); X.add(mat, g, x, z); } };
const solid = (X, x, z, hx, hz, rot, y1, y0 = 0) => X.col({ x, z, hx, hz, rot, y0, y1, kind: 'prop' });
const G0 = 0.15; // altura do lote

// folha comprida e curva (milho e trigo): sobe, dobra e cai
function blade(out, x, y, z, a, L, w, rise, c, seg = 3) {
  const s = Math.sin(a), k = Math.cos(a), b = out.p.length / 3;
  for (let i = 0; i <= seg; i++) { const t = i / seg, r = L * t, h = y + rise * L * (t * 1.5 - t * t * 1.35), ww = w * (1 - t * t) * 0.5 + 0.004, v = 0.72 + 0.4 * t; for (const q of [-1, 1]) { out.p.push(x + s * r + k * ww * q, h, z + k * r - s * ww * q); out.c.push(c[0] * v, c[1] * v, c[2] * v); } }
  for (let i = 0; i < seg; i++) { const o = b + i * 2; out.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
}
const leafGeo = (out) => { const g = mesh(out.p, new Array(out.p.length / 3 * 2).fill(0), out.i); g.attributes.color.array.set(out.c); return g; };
function milho(p, X) { // um pedaço de fileira: 5 pés
  const r = X.rng, o = { p: [], c: [], i: [] }, S = [];
  for (let n = 0; n < 5; n++) {
    const z = -1.0 + n * 0.5 + r.range(-0.08, 0.08), x = r.range(-0.08, 0.08), h = r.range(1.55, 2.25), dry = r.chance(0.2), c = dry ? [0.5, 0.42, 0.18] : [0.2 + r.range(0, 0.06), 0.36 + r.range(0, 0.07), 0.09];
    S.push(cyl(0.012, 0.022, h, 5, x, 0, z, [c[0] * 1.1, c[1] * 1.05, c[2]], 1, { rx: r.range(-0.05, 0.05), rz: r.range(-0.05, 0.05) }));
    for (let k = 0; k < 7; k++) blade(o, x, h * (0.18 + k * 0.115), z, k * 2.6 + r.range(-0.4, 0.4), r.range(0.45, 0.75), 0.075, 0.7, c);
    if (r.chance(0.7)) S.push(cyl(0.02, 0.03, 0.2, 6, x + 0.045, h * 0.52, z, [0.55, 0.5, 0.16], 1, { rz: -0.35 }));
    for (let k = 0; k < 4; k++) blade(o, x, h - 0.04, z, k * 1.57 + 0.5, 0.2, 0.016, 1.5, [0.55, 0.46, 0.22], 2);
  }
  put(X, 'leaf', [leafGeo(o), ...S], p.x, p.y || 0, p.z, p.rot);
}
function alface(p, X) {
  const r = X.rng, o = { p: [], c: [], i: [] };
  for (let n = 0; n < 5; n++) { const z = -1.0 + n * 0.5, s = r.range(0.75, 1.15), c = r.chance(0.25) ? [0.34, 0.13, 0.17] : [0.24, 0.44 + r.range(-0.05, 0.08), 0.13];
    for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 6; k++) blade(o, 0, 0.02 + ring * 0.03, z, k * 1.047 + ring * 0.5 + r.range(-0.15, 0.15), (0.27 - ring * 0.07) * s, 0.2 * s, 0.6 + ring * 0.75, [c[0] * (0.85 + ring * 0.2), c[1] * (0.85 + ring * 0.2), c[2] * (0.85 + ring * 0.2)], 3); }
  put(X, 'leaf', [leafGeo(o)], p.x, p.y || 0, p.z, p.rot);
}
function trigo(p, X) {
  const r = X.rng, o = { p: [], c: [], i: [] };
  for (let n = 0; n < 60; n++) { const z = r.range(-1.25, 1.25), x = r.range(-0.42, 0.42), h = r.range(0.75, 1.1), v = r.range(0.85, 1.15), c = [0.62 * v, 0.47 * v, 0.2 * v], a = r.range(0, 6.28), b = o.p.length / 3, l = r.range(0.04, 0.16), k = Math.cos(a), s = Math.sin(a);
    for (const [t, w] of [[0, 0.007], [0.72, 0.006], [0.78, 0.022], [1, 0.004]]) for (const q of [-1, 1]) { o.p.push(x + s * l * t * t + k * w * q, h * t, z + k * l * t * t - s * w * q); const u = t < 0.75 ? 0.6 + t * 0.4 : 1.12; o.c.push(c[0] * u, c[1] * u, c[2] * u); }
    for (let i = 0; i < 3; i++) { const e = b + i * 2; o.i.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
  put(X, 'leaf', [leafGeo(o)], p.x, p.y || 0, p.z, p.rot);
}
export const ROW_TPL = { milho: 5, alface: 4, trigo: 6 };
function plantacao(p, X, build) {
  const r = new RNG(p.seed || 1), W = p.w, D = p.d, kind = ['milho', 'alface', 'trigo'][p.k], gap = kind === 'trigo' ? 0.95 : 1.35, n = Math.floor(D / gap), soil = [];
  soil.push(box(W + 1.2, 0.03, D + 1.2, 0, 0, 0, 0, [0.62, 0.5, 0.38], 1 / 5));
  const hx = r.range(-W / 4, W / 4), hz = r.range(-D / 4, D / 4), hr = r.range(3, 5.5); // um pedaço amassado pelos aliens
  for (let a = 0; a < n; a++) { const z = -D / 2 + gap * (a + 0.5); if (kind !== 'trigo') soil.push(cyl(0.16, 0.34, W, 5, 0, 0, 0, [0.5, 0.39, 0.29], 1 / 4, { rz: Math.PI / 2 })), xform(soil[soil.length - 1], W / 2, -0.12, z);
    for (let x = -W / 2 + 1.3; x < W / 2 - 1; x += 2.5) { const d = Math.hypot(x - hx, z - hz); if (d < hr || r.chance(0.05)) continue; build({ type: kind, x: p.x + x, z: p.z + z, y: G0 + (kind === 'trigo' ? 0 : 0.12), rot: Math.PI / 2 + (r.chance(0.5) ? Math.PI : 0) }, X); } }
  put(X, 'dirt', soil, p.x, G0, p.z);
}
function espantalho(p, X) {
  const W = [cyl(0.045, 0.06, 2.1, 7, 0, 0, 0, WOOD, 0.5), cyl(0.035, 0.035, 1.6, 6, -0.8, 1.45, 0, WOOD, 0.5, { rz: -Math.PI / 2 })], F = [], c = [0.5, 0.16, 0.12], j = [0.16, 0.22, 0.34];
  F.push(cyl(0.17, 0.23, 0.62, 10, 0, 0.95, 0, c, 1), cyl(0.09, 0.14, 0.66, 8, -0.12, 1.45, 0, c, 1, { rz: 1.5 }), cyl(0.09, 0.14, 0.66, 8, 0.12, 1.45, 0, c, 1, { rz: -1.5 }), cyl(0.09, 0.12, 0.72, 8, -0.1, 0.32, 0, j, 1, { rz: -0.06 }), cyl(0.09, 0.12, 0.72, 8, 0.1, 0.32, 0, j, 1, { rz: 0.06 }));
  F.push(sphere(0.17, 0, 1.78, 0, [0.72, 0.6, 0.4], { ws: 12, hs: 9, sy: 1.12 }), cyl(0.34, 0.36, 0.025, 14, 0, 1.88, 0, [0.62, 0.48, 0.24], 1), cone(0.19, 0.24, 12, 0, 1.9, 0, [0.6, 0.46, 0.22]));
  const P = [sphere(0.022, -0.06, 1.81, 0.155, [0.02, 0.02, 0.02]), sphere(0.022, 0.06, 1.81, 0.155, [0.02, 0.02, 0.02]), box(0.11, 0.012, 0.01, 0, 1.71, 0.17, 0, [0.05, 0.03, 0.02])]; const o = { p: [], c: [], i: [] };
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) blade(o, s * 0.76, 1.45, 0, s * 1.57 + (k - 4) * 0.22, 0.2, 0.012, 0.1 - (k % 3) * 0.5, [0.75, 0.6, 0.28], 2);
  put(X, 'wood', W, p.x, G0, p.z, p.rot); put(X, 'fabric', F, p.x, G0, p.z, p.rot); put(X, 'plain', P, p.x, G0, p.z, p.rot); put(X, 'leaf', [leafGeo(o)], p.x, G0, p.z, p.rot); solid(X, p.x, p.z, 0.12, 0.12, p.rot, 2);
}
function silo(p, X) {
  const h = p.h, r = 2.7, C = [], M = [];
  for (let y = 0; y < h; y += 1) C.push(cyl(r, r, 1.0, 28, 0, y, 0, [0.82 - (y % 3) * 0.03, 0.83, 0.84], 0.5, { open: true, ry: Math.PI }));
  M.push(sphere(r + 0.04, 0, h, 0, [0.62, 0.64, 0.66], { ws: 28, hs: 10, half: true, sy: 0.62 }), cyl(0.35, 0.35, 0.4, 12, 0, h + 1.6, 0, STEEL, 0.5), cyl(r + 0.1, r + 0.2, 0.35, 28, 0, 0, 0, [0.5, 0.49, 0.46], 0.25));
  for (let y = 1; y < h + 0.1; y += 1) M.push(cyl(r + 0.035, r + 0.035, 0.06, 28, 0, y - 0.03, 0, [0.5, 0.52, 0.53], 0.5, { open: true }));
  for (const s of [-0.22, 0.22]) M.push(box(0.05, h + 0.6, 0.05, s, 0.4, r + 0.12, 0, STEEL, 0.5)); for (let y = 0.7; y < h + 0.8; y += 0.34) M.push(box(0.44, 0.03, 0.035, 0, y, r + 0.12, 0, STEEL, 0.5));
  M.push(cyl(0.18, 0.18, h * 0.95, 10, r * 0.75, 1, r * 0.75, STEEL, 0.5));
  put(X, 'corr', C, p.x, G0, p.z, p.rot); put(X, 'metal', M, p.x, G0, p.z, p.rot); solid(X, p.x, p.z, r * 0.86, r * 0.86, p.rot, h + 1); solid(X, p.x, p.z, r * 0.86, r * 0.86, p.rot + Math.PI / 4, h + 1);
}
function catavento(p, X) {
  const h = p.h, M = [], B = 1.15, T = 0.22, bar = (a, b, t = 0.05) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), g = cyl(t, t, L, 5, 0, 0, 0, STEEL, 0.5); return xform(xform(g, 0, 0, 0, Math.acos(dy / L), 0, 0), a[0], a[1], a[2], 0, Math.atan2(dx, dz), 0); };
  const P = (c, t) => { const w = B + (T - B) * t; return [c[0] * w, h * t, c[1] * w]; }, CN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) { M.push(bar(P(CN[i], 0), P(CN[i], 1), 0.055)); for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5, j = (i + 1) % 4; M.push(bar(P(CN[i], t0), P(CN[j], t1), 0.025), bar(P(CN[i], t1), P(CN[j], t1), 0.03)); } }
  const hub = [0, h + 0.35, 0.45]; M.push(cyl(0.16, 0.16, 0.7, 10, 0, h + 0.35, -0.25, [0.35, 0.33, 0.3], 0.5, { rx: Math.PI / 2 }));
  for (let k = 0; k < 16; k++) { if (k === 5 || k === 6) continue; const a = k / 16 * Math.PI * 2, g = mesh([-0.05, 0.35, 0, 0.05, 0.35, 0.05, 0.2, 1.5, 0.14, -0.2, 1.5, -0.04], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0], [0.72, 0.73, 0.74]); M.push(xform(g, hub[0], hub[1], hub[2], 0, 0, a)); }
  for (const r of [0.75, 1.42]) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, b = (k + 1) / 24 * 6.283; M.push(bar([hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r, hub[2] + 0.03], [hub[0] + Math.cos(b) * r, hub[1] + Math.sin(b) * r, hub[2] + 0.03], 0.016)); }
  M.push(box(0.05, 0.05, 1.7, 0, h + 0.34, -1.1, 0, STEEL, 0.5), box(0.03, 0.75, 0.95, 0, h + 0.02, -2.1, 0, [0.6, 0.2, 0.15], 0.5));
  put(X, 'metal', M, p.x, G0, p.z, p.rot); for (const [a, b] of CN) { const c = Math.cos(p.rot), s = Math.sin(p.rot); solid(X, p.x + (a * c + b * s) * B, p.z + (-a * s + b * c) * B, 0.09, 0.09, p.rot, 3); }
  put(X, 'corr', [cyl(1.25, 1.25, 0.95, 20, 0, 0, 0, [0.7, 0.72, 0.74], 0.5)], p.x + 2.9, G0, p.z); put(X, 'pool', [cyl(1.17, 1.17, 0.02, 20, 0, 0.88, 0, [1, 1, 1], 0.5)], p.x + 2.9, G0 + 0.09, p.z); solid(X, p.x + 2.9, p.z, 1.1, 1.1, 0, 1.05);
}
function trator(p, X) {
  const c = p.rust ? [0.42, 0.24, 0.14] : [0.12, 0.36, 0.14], y = [0.8, 0.62, 0.12], P = [], M = [], R = [];
  P.push(box(0.72, 0.62, 1.55, 0, 0.78, 0.95, 0, c, 1), box(0.66, 0.08, 1.5, 0, 1.4, 0.95, 0, c, 1), box(0.5, 0.5, 1.3, 0, 0.62, -0.35, 0, [0.14, 0.14, 0.13], 1), box(0.9, 0.1, 0.7, 0, 1.0, -0.75, 0, c, 1));
  for (const s of [-1, 1]) { P.push(cyl(0.86, 0.86, 0.36, 22, 0, 0, 0, c, 1, { t0: Math.PI * 0.55, tl: Math.PI * 0.95, rz: Math.PI / 2 })); xform(P[P.length - 1], s * 0.78 + 0.18, 0.82, -0.75);
    const wheel = (r, w, x, z, ri) => { const t = cyl(r, r, w, 26, 0, 0, 0, TIRE, 1, { rz: Math.PI / 2 }); R.push(xform(t, x + w / 2, r, z)); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; R.push(xform(box(w * 1.02, 0.06, 0.07, 0, -0.03, 0, 0, [0.07, 0.07, 0.07], 1), x, r + Math.sin(a) * r, z + Math.cos(a) * r, -a, 0, 0)); } P.push(xform(cyl(ri, ri, w * 1.04, 16, 0, 0, 0, y, 1, { rz: Math.PI / 2 }), x + w * 0.52, r, z)); };
    wheel(0.76, 0.42, s * 0.8, -0.75, 0.42); wheel(0.4, 0.24, s * 0.58, 1.35, 0.22); M.push(box(0.05, 1.35, 0.05, s * 0.5, 1.05, -1.2, 0, c, 1), box(0.05, 1.35, 0.05, s * 0.5, 1.05, -0.1, 0, c, 1)); P.push(sphere(0.09, s * 0.24, 1.16, 1.74, [0.95, 0.95, 0.85], { sz: 0.5 })); }
  P.push(box(1.25, 0.07, 1.45, 0, 2.4, -0.65, 0, c, 1), box(0.46, 0.1, 0.44, 0, 1.12, -0.8, 0, [0.08, 0.08, 0.08], 1), box(0.44, 0.5, 0.08, 0, 1.2, -1.02, 0, [0.08, 0.08, 0.08], 1)); for (let k = 0; k < 7; k++) P.push(box(0.62, 0.035, 0.02, 0, 0.86 + k * 0.075, 1.735, 0, [0.06, 0.06, 0.06], 1));
  M.push(cyl(0.035, 0.045, 0.75, 8, 0.2, 1.45, 1.15, [0.2, 0.18, 0.16], 1), cyl(0.02, 0.02, 0.5, 6, 0, 1.2, 0.12, [0.1, 0.1, 0.1], 1, { rx: -0.5 }), cyl(0.2, 0.2, 0.03, 16, 0, 1.6, -0.12, [0.06, 0.06, 0.06], 1, { rx: 0.9 }));
  put(X, p.rust ? 'metal' : 'paint', P, p.x, G0, p.z, p.rot); put(X, 'metal', M, p.x, G0, p.z, p.rot); put(X, 'plain', R, p.x, G0, p.z, p.rot); solid(X, p.x, p.z, 0.95, 1.7, p.rot, 1.6);
}
function feno(p, X) {
  const r = X.rng, S = [], c = [1.5, 1.2, 0.62], o = { p: [], c: [], i: [] };
  const straw = (x, y, z, a, e) => blade(o, x, y, z, a, r.range(0.08, 0.2), 0.012, e, [0.8, 0.64, 0.3], 2);
  if (p.round) { const R = 0.72; S.push(xform(cyl(R, R, 1.25, 26, 0, 0, 0, c, 0.6, { rz: Math.PI / 2 }), 0.625, R - 0.03, 0)); for (const s of [-1, 1]) for (let k = 1; k < 6; k++) S.push(xform(cyl(R * k / 6 + 0.02, R * k / 6, 0.02, 20, 0, 0, 0, k % 2 ? [1.2, 0.95, 0.48] : c, 0.6, { rz: Math.PI / 2 }), s * (0.632 + (5 - k) * 0.006) + 0.01, R - 0.03, 0)); for (let k = 0; k < 46; k++) { const a = r.range(0, 6.28); straw(r.range(-0.6, 0.6), R + Math.sin(a) * R, Math.cos(a) * R, r.range(0, 6.28), r.range(-0.5, 1)); } solid(X, p.x, p.z, 0.65, 0.66, p.rot, 1.35); }
  else { for (const [x, y, z, a] of [[0, 0, -0.27, 0], [0.04, 0, 0.27, 0.05], [0, 0.42, 0, 1.55]]) { S.push(box(1.05, 0.42, 0.5, x, y, z, a, c, 0.7)); for (const q of [-0.3, 0.3]) { const g = box(0.02, 0.43, 0.51, q, 0, 0, 0, [0.55, 0.3, 0.2], 1); S.push(xform(g, x, y, z, 0, a, 0)); } } for (let k = 0; k < 40; k++) straw(r.range(-0.5, 0.5), r.range(0.05, 0.85), r.range(-0.5, 0.5), r.range(0, 6.28), r.range(-0.3, 1)); solid(X, p.x, p.z, 0.55, 0.55, p.rot, 0.95); }
  for (let k = 0; k < 24; k++) straw(r.range(-1.1, 1.1), 0.02, r.range(-1.1, 1.1), r.range(0, 6.28), 0.05);
  put(X, 'sand', S, p.x, p.y ?? G0, p.z, p.rot); put(X, 'leaf', [leafGeo(o)], p.x, p.y ?? G0, p.z, p.rot);
}
export const RURAL = { milho, alface, trigo, plantacao, espantalho, silo, catavento, trator, feno };
