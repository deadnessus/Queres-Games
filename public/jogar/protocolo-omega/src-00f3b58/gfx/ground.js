// Texturas de chão e de natureza: calçada de pedrinhas (calçada portuguesa), praça de pedra, asfalto cinza,
// piso de pedrinhas coloridas do parquinho, casca de árvore, madeira cortada, folhas, agulhas de pinheiro e lixo.
import { RNG, clamp } from '../core/utils.js';

// pedrinhas: para cada pixel, a pedra mais perto e a distância até a borda (repete sem emenda)
function cells(n, g, jit, seed) {
  const r = new RNG(seed), px = new Float32Array(g * g), py = new Float32Array(g * g); for (let i = 0; i < g * g; i++) { px[i] = 0.5 + (r.next() - 0.5) * jit; py[i] = 0.5 + (r.next() - 0.5) * jit; }
  const id = new Int32Array(n * n), ed = new Float32Array(n * n), s = n / g;
  for (let y = 0; y < n; y++) { const cy = Math.floor(y / s); for (let x = 0; x < n; x++) {
    const cx = Math.floor(x / s); let a = 1e9, b = 1e9, k = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((cy + j + g) % g) * g + ((cx + i + g) % g); const dx = (cx + i + px[q]) - x / s, dy = (cy + j + py[q]) - y / s; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; k = q; } else if (d < b) b = d; }
    id[y * n + x] = k; ed[y * n + x] = Math.sqrt(b) - Math.sqrt(a);
  } }
  return { id, ed, g };
}
function put(c, fn) { const n = c.width, m = c.height, x = c.getContext('2d'), im = x.createImageData(n, m), d = im.data; let i = 0; for (let y = 0; y < m; y++) for (let k = 0; k < n; k++, i += 4) { const p = fn(k, y); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p.length > 3 ? p[3] : 255; } x.putImageData(im, 0, 0); }

// Calçada portuguesa: pedrinhas claras e escuras formando ondas e losangos (8 m por repetição)
export function pave(TEX, H, n) {
  const g = 84, C = cells(n, g, 0.55, 401), r = new RNG(402), tone = new Float32Array(g * g), dark = new Uint8Array(g * g), miss = new Uint8Array(g * g), warm = new Float32Array(g * g);
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) {
    const u = i / g, v = j / g, k = j * g + i; tone[k] = r.range(0.82, 1.1); warm[k] = r.range(-0.04, 0.05); miss[k] = r.chance(0.008) ? 1 : 0;
    // ondas largas que se encontram: faixa escura entre duas curvas + losangos no meio
    const w = 0.075 * Math.sin(v * Math.PI * 2 * 2), x = ((u + w) * 4) % 1, xx = (x + 1) % 1; let dk = xx > 0.36 && xx < 0.64;
    const a = Math.abs(((u * 4 + 0.0) % 1) - 0.0), b = Math.abs(((v * 4) % 1) - 0.5); if (!dk && Math.min(a, 1 - a) + b < 0.13) dk = true; dark[k] = dk ? 1 : 0;
  }
  const c = H.cv(n), h = H.cv(n), f = 512 / n;
  put(c, (x, y) => { const i = y * n + x, k = C.id[i], e = clamp(C.ed[i] * 4.2, 0, 1), m = miss[k], d = H.fc(x * f * 6, y * f * 6), wear = H.fa(x * f, y * f);
    if (m) { const v = 60 + d * 50; return [v, v * 0.9, v * 0.75]; }
    const t = tone[k] * (0.86 + d * 0.22) * (0.82 + wear * 0.3); let R = 214, G = 206, B = 190; if (dark[k]) { R = 66; G = 66; B = 70; }
    const gr = 88 * (0.7 + d * 0.5); return [gr + (R * t * (1 + warm[k]) - gr) * e, gr * 0.95 + (G * t - gr * 0.95) * e, gr * 0.84 + (B * t * (1 - warm[k]) - gr * 0.84) * e]; });
  H.cracks(c.getContext('2d'), new RNG(31), n, 5, 'rgba(38,34,28,.55)', 1.4);
  put(h, (x, y) => { const i = y * n + x, k = C.id[i]; const e = clamp(C.ed[i] * 3.2, 0, 1); const v = miss[k] ? 20 : 40 + Math.sqrt(e) * 150 + tone[k] * 30 + H.fc(x * f * 6, y * f * 6) * 22; return [v, v, v]; });
  H.grime(c, 0.16); TEX.sidewalk = H.tex(c); TEX.sidewalkN = H.normal(h, n, 3.0);
}
// Praça: placas de granito de vários tamanhos com faixas e desenho de pedra (8 m por repetição)
export function plaza(TEX, H, n) {
  const r = new RNG(77), c = H.cv(n), h = H.cv(n), x = c.getContext('2d'), y = h.getContext('2d'); x.fillStyle = '#5c564b'; x.fillRect(0, 0, n, n); y.fillStyle = '#202020'; y.fillRect(0, 0, n, n);
  const P = [[178, 170, 158], [160, 156, 150], [190, 178, 160], [146, 140, 132], [172, 158, 142]], u = n / 16, gap = Math.max(1, n / 512 * 1.5);
  const slab = (a, b, w, d, col) => { const k = r.range(0.88, 1.08); x.fillStyle = `rgb(${col.map((v) => (v * k) | 0)})`; x.fillRect(a + gap / 2, b + gap / 2, w - gap, d - gap); const g = 150 + r.int(-22, 22); y.fillStyle = `rgb(${g},${g},${g})`; y.fillRect(a + gap, b + gap, w - gap * 2, d - gap * 2);
    x.fillStyle = 'rgba(255,250,240,.12)'; x.fillRect(a + gap / 2, b + gap / 2, w - gap, gap); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(a + gap / 2, b + d - gap * 1.5, w - gap, gap); };
  const occ = new Set(); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { if (occ.has(i + ',' + j)) continue; const band = i === 0 || i === 8 || j === 0 || j === 8; if (band) { for (let q = 0; q < 2; q++) for (let s = 0; s < 2; s++) slab((i + q / 2) * u, (j + s / 2) * u, u / 2, u / 2, (q + s) % 2 ? [92, 88, 84] : [198, 186, 166]); continue; }
    let w = r.pick([1, 1, 2, 2]), d = r.pick([1, 1, 2]); while (i + w > 16 || (i < 8 && i + w > 8)) w--; while (j + d > 16 || (j < 8 && j + d > 8)) d--; for (let q = 0; q < w; q++) for (let s = 0; s < d; s++) { if (occ.has((i + q) + ',' + (j + s))) { w = 1; d = 1; } } for (let q = 0; q < w; q++) for (let s = 0; s < d; s++) occ.add((i + q) + ',' + (j + s)); slab(i * u, j * u, w * u, d * u, r.pick(P)); }
  // grãos do granito
  const im = x.getImageData(0, 0, n, n), D = im.data, f = 512 / n; for (let q = 0, i = 0; q < n; q++) for (let p = 0; p < n; p++, i += 4) { const v = 0.8 + H.fc(p * f * 9, q * f * 9) * 0.34 + (H.fa(p * f, q * f) - 0.5) * 0.24; D[i] *= v; D[i + 1] *= v; D[i + 2] *= v; } x.putImageData(im, 0, 0);
  H.cracks(x, r, n, 9, 'rgba(45,40,34,.6)', 1.2); H.cracks(y, new RNG(5), n, 5, 'rgba(0,0,0,.7)', 1.4); TEX.plaza = H.tex(c); TEX.plazaN = H.normal(h, n, 2.4);
}
// Asfalto cinza com pedrinhas da brita aparecendo, remendos e rachaduras
export function road(TEX, H, n, lines) {
  // asfalto de verdade: pedrinhas de 2 a 3 cm bem juntas, cinza, com manchas de desgaste
  const r = new RNG(lines ? 21 : 22), q2 = Math.max(1, Math.round(n / 512)), gw = Math.ceil(n / q2), gr = new Float32Array(gw * gw); for (let i = 0; i < gr.length; i++) { const u = r.next(); gr[i] = u < 0.07 ? r.range(1.25, 1.6) : u < 0.2 ? r.range(0.5, 0.75) : r.range(0.84, 1.14); }
  const G2 = (x, y) => gr[((y / q2) | 0) * gw + ((x / q2) | 0)], c = H.cv(n), h = H.cv(n), f = 512 / n;
  put(c, (x, y) => { const a = H.fa(x * f, y * f), b = H.fb(x * f * 2, y * f * 2), v = (96 + a * 34 + (b > 0.6 ? 9 : 0)) * (0.52 + G2(x, y) * 0.48); return [v, v * 1.0, v * 1.02]; });
  const x = c.getContext('2d'), k = n / 512;
  for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(40,41,44,.32)'; x.save(); x.translate(r.range(0, n), r.range(0, n)); x.rotate(r.range(-0.1, 0.1)); x.fillRect(0, 0, r.range(30, 90) * k, r.range(30, 110) * k); x.restore(); } // remendos
  for (let i = 0; i < 12; i++) { const px = r.range(0, n), py = r.range(0, n), R = r.range(8, 34) * k, q = x.createRadialGradient(px, py, 0, px, py, R); q.addColorStop(0, 'rgba(18,18,20,.4)'); q.addColorStop(1, 'rgba(18,18,20,0)'); x.fillStyle = q; x.fillRect(px - R, py - R, R * 2, R * 2); } // óleo
  if (lines) {
    for (const px of [0.25, 0.44, 0.56, 0.75]) { const q = x.createLinearGradient((px - 0.045) * n, 0, (px + 0.045) * n, 0); q.addColorStop(0, 'rgba(30,30,32,0)'); q.addColorStop(0.5, 'rgba(30,30,32,.2)'); q.addColorStop(1, 'rgba(30,30,32,0)'); x.fillStyle = q; x.fillRect((px - 0.045) * n, 0, 0.09 * n, n); } // marcas de pneu
    const m = n / 14, wear = (a, b, w, d, col) => { a |= 0; b |= 0; w = Math.max(1, w | 0); d |= 0; const id = x.getImageData(a, b, w, d), D = id.data; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4, nn = H.fc((a + i) * f * 3, (b + j) * f * 3), al = nn > 0.36 ? 0.88 : 0.18, sh = 0.86 + 0.2 * D[q] / 130; for (let t = 0; t < 3; t++) D[q + t] = D[q + t] * (1 - al) + col[t] * sh * al; } x.putImageData(id, a, b); };
    wear(m * 0.5, 0, m * 0.18, n, [228, 226, 218]); wear(n - m * 0.68, 0, m * 0.18, n, [228, 226, 218]);
    for (let q = 0; q < 2; q++) for (const o of [-0.16, 0.06]) wear(n / 2 + o * m, q * n / 2 + m * 0.5, m * 0.12, m * 4, [236, 184, 40]);
  }
  H.cracks(x, r, n, 16, 'rgba(22,22,24,.85)', 1.4 * k);
  put(h, (p, q) => { const v = 90 + G2(p, q) * 62; return [v, v, v]; }); H.cracks(h.getContext('2d'), new RNG(lines ? 21 : 22), n, 16, '#000', 1.8 * k);
  const t = H.tex(c), N = H.normal(h, n, 0.9); if (lines) { TEX.road = t; TEX.roadN = N; } else { TEX.asphalt = t; TEX.asphaltN = N; }
}
// Parquinho: milhares de pedrinhas de borracha coloridas, todas juntinhas (1,2 m por repetição)
export function granules(TEX, H) {
  const n = 512, g = 96, C = cells(n, g, 0.9, 808), r = new RNG(809), col = [];
  const P = [[70, 150, 210], [70, 150, 210], [120, 195, 90], [245, 200, 70], [240, 140, 60], [235, 235, 225], [235, 235, 225], [120, 205, 200], [225, 110, 130], [160, 130, 205], [60, 95, 150]];
  for (let i = 0; i < g * g; i++) { const p = r.pick(P), k = r.range(0.82, 1.12); col.push([p[0] * k, p[1] * k, p[2] * k]); }
  const c = H.cv(n), h = H.cv(n);
  put(c, (x, y) => { const i = y * n + x, e = clamp(C.ed[i] * 3.6, 0, 1), p = col[C.id[i]], s = 0.34 + 0.66 * e; return [p[0] * s, p[1] * s, p[2] * s]; });
  put(h, (x, y) => { const v = Math.sqrt(clamp(C.ed[y * n + x] * 2.4, 0, 1)) * 225; return [v, v, v]; });
  TEX.granule = H.tex(c); TEX.granuleN = H.normal(h, n, 3.2);
}
// Gramado: fios de grama desenhados um por um por cima da terra
export function lawn(TEX, H, n) {
  const c = H.cv(n), f = 512 / n, r = new RNG(303); put(c, (x, y) => { const a = H.fa(x * f, y * f), d = H.fc(x * f * 8, y * f * 8), v = 0.45 + d * 0.5, bare = clamp((0.3 - a) * 6, 0, 1); return [(58 + bare * 62) * v * 1.2, (74 + bare * 32) * v * 1.2, (30 + bare * 36) * v * 1.2]; });
  const x = c.getContext('2d'), k = n / 512; x.lineCap = 'round';
  for (let i = 0; i < 15000; i++) { const px = r.range(0, n), py = r.range(0, n), a = r.range(0, 6.28), L = r.range(2.5, 6.5) * k, t = r.range(0.55, 1.1), dry = r.chance(0.16); x.strokeStyle = dry ? `rgba(${(165 * t) | 0},${(150 * t) | 0},${(82 * t) | 0},.7)` : `rgba(${(84 * t) | 0},${(108 * t) | 0},${(46 * t) | 0},.62)`; x.lineWidth = r.range(0.6, 1.1) * k; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + 1, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  TEX.grass = H.tex(c);
}
// Casca de árvore: gomos compridos com sulcos fundos e lascas
export function bark(TEX, H) {
  const n = 512, c = H.cv(n), h = H.cv(n), hh = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const w = H.fa(x * 1, y * 0.5) * 60 + H.fb(x * 2, y) * 34, s = Math.abs(Math.sin((x + w) / n * Math.PI * 9)), cross = Math.abs(Math.sin((y + H.fc(x * 2, y) * 40 + Math.floor((x + w) / n * 9) * 67) / n * Math.PI * 7)); hh[y * n + x] = clamp(Math.pow(s, 0.55) * (0.72 + 0.28 * Math.pow(cross, 0.4)) * 0.82 + H.fc(x * 5, y * 2) * 0.26 - 0.06, 0, 1); }
  put(c, (x, y) => { const v = hh[y * n + x], m = clamp(H.fb(x, y) * 2.2 - 1.15, 0, 1), k = 0.2 + v * 0.95; return [k * (152 - m * 34), k * (126 + m * 12), k * (100 - m * 26)]; });
  put(h, (x, y) => { const v = hh[y * n + x] * 255; return [v, v, v]; }); TEX.bark = H.tex(c); TEX.barkN = H.normal(h, n, 4);
}
// Madeira: tábuas com veios, nós, pregos e rachaduras de quando foi cortada
export function planks(TEX, H) {
  const n = 512, c = H.cv(n), h = H.cv(n), r = new RNG(61), N = 6, ph = n / N, knots = [];
  for (let p = 0; p < N; p++) for (let k = 0, m = r.int(1, 3); k < m; k++) knots.push([p, r.range(30, n - 30), r.range(0.3, 0.7) * ph, r.range(6, 13)]);
  const off = Array.from({ length: N }, () => [r.range(0, 512), r.range(0.86, 1.12), r.range(-0.05, 0.05)]); const hv = new Float32Array(n * n);
  put(c, (x, y) => { const p = Math.min(N - 1, Math.floor(y / ph)), v = y - p * ph, o = off[p]; let d = v + H.fa(x * 0.5 + o[0], p * 80 + v * 0.5) * 26, dk = 0; for (const k of knots) { if (k[0] !== p) continue; const dx = (x - k[1]) / 2.4, dy = v - k[2], q = Math.hypot(dx, dy); d += Math.exp(-q / k[3]) * 22 * Math.sign(dy || 1); if (q < k[3] * 0.62) dk = Math.max(dk, 1 - q / (k[3] * 0.62)); }
    const ring = 0.5 + 0.5 * Math.sin(d * 0.85), fine = H.fc(x * 0.8 + o[0], y * 7), e = v < 2 || v > ph - 2 ? 0.35 : v < 4 || v > ph - 4 ? 0.8 : 1, k = (0.6 + ring * 0.2 + fine * 0.3) * o[1] * e * (1 - dk * 0.62); hv[y * n + x] = e * (0.55 + ring * 0.12 + fine * 0.3) - dk * 0.15; return [k * (196 + o[2] * 200), k * 148, k * 98]; });
  put(h, (x, y) => { const v = clamp(hv[y * n + x], 0, 1) * 230; return [v, v, v]; });
  const x = c.getContext('2d'), z = h.getContext('2d');
  for (let i = 0; i < 26; i++) { const p = r.int(0, N - 1); let px = r.chance(0.4) ? (r.chance(0.5) ? 0 : n) : r.range(0, n), py = (p + r.range(0.15, 0.85)) * ph; const s = px === n ? -1 : 1, L = r.range(40, 170); for (const q of [x, z]) { q.beginPath(); q.moveTo(px, py); } let cy = py; for (let t = 0; t < L; t += 12) { cy += r.range(-1.6, 1.6); x.lineTo(px + s * t, cy); z.lineTo(px + s * t, cy); } x.strokeStyle = 'rgba(38,24,14,.85)'; z.strokeStyle = '#000'; x.lineWidth = z.lineWidth = r.range(1, 2.6); x.stroke(); z.stroke(); } // rachaduras no sentido do veio
  for (let p = 0; p < N; p++) for (const a of [14, n - 14]) for (const q of [0.25, 0.75]) { x.fillStyle = 'rgba(70,40,24,.5)'; x.beginPath(); x.arc(a, (p + q) * ph + 3, 6, 0, 7); x.fill(); x.fillStyle = '#4a4744'; x.beginPath(); x.arc(a, (p + q) * ph, 3.2, 0, 7); x.fill(); x.fillStyle = '#8b8883'; x.beginPath(); x.arc(a - 1, (p + q) * ph - 1, 1.3, 0, 7); x.fill(); } // pregos
  TEX.wood = H.tex(c); TEX.woodN = H.normal(h, n, 2.6);
  // ponta de tora cortada: anéis, casca em volta e rachaduras saindo do meio
  const m = 256, e = H.cv(m); put(e, (a, b) => { const dx = (a - m / 2) / (m / 2), dy = (b - m / 2) / (m / 2), an = Math.atan2(dy, dx), q = Math.hypot(dx, dy) * (1 + 0.05 * Math.sin(an * 3 + 1) + 0.03 * Math.sin(an * 7)); if (q > 0.93) { const k = 0.5 + H.fc(a * 6, b * 6) * 0.7; return [78 * k, 60 * k, 46 * k]; } const g = 0.5 + 0.5 * Math.sin(q * 62 + H.fa(a * 2, b * 2) * 5), k = (0.7 + g * 0.24 + H.fc(a * 5, b * 5) * 0.16) * (q < 0.24 ? 0.8 : 1); return [208 * k, 162 * k, 108 * k]; });
  const w = e.getContext('2d'); w.translate(m / 2, m / 2); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r.range(-0.3, 0.3), L = r.range(0.35, 0.88) * m / 2; w.fillStyle = 'rgba(40,25,14,.88)'; w.beginPath(); w.moveTo(0, 0); w.lineTo(Math.cos(a - 0.025) * L * 0.8, Math.sin(a - 0.025) * L * 0.8); w.lineTo(Math.cos(a) * L, Math.sin(a) * L); w.lineTo(Math.cos(a + 0.025) * L * 0.8, Math.sin(a + 0.025) * L * 0.8); w.fill(); } w.setTransform(1, 0, 0, 1, 0, 0);
  w.globalAlpha = 0.18; w.strokeStyle = '#fff2d8'; for (let i = 0; i < 40; i++) { const y0 = r.range(0, m); w.beginPath(); w.moveTo(0, y0); w.lineTo(m, y0 + 12); w.stroke(); } w.globalAlpha = 1; // marcas da serra
  TEX.woodEnd = H.tex(e, { repeat: false });
}
const leafShape = (x, L, W) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * 0.25, -W, L * 0.7, -W * 0.8, L, 0); x.bezierCurveTo(L * 0.7, W * 0.8, L * 0.25, W, 0, 0); };
// Galhos com muitas folhas (cada folha com nervura, lado claro e lado escuro)
export function leaves(TEX, H, n) {
  const mk = (seed, kind) => { const c = H.cv(n), x = c.getContext('2d'), r = new RNG(seed), k = n / 512; const twigs = []; x.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + r.range(-0.25, 0.25), L = r.range(0.32, 0.45) * n, b = r.range(-0.6, 0.6); twigs.push([a, L, b]); }
    const at = (t, u) => { const a = t[0] + t[2] * u; return [n / 2 + Math.cos(a) * t[1] * u, n / 2 + Math.sin(a) * t[1] * u, a]; };
    x.strokeStyle = '#5d4630'; for (const t of twigs) { x.lineWidth = 3 * k; x.beginPath(); x.moveTo(n / 2, n / 2); for (let u = 0.1; u <= 1; u += 0.1) { const q = at(t, u); x.lineTo(q[0], q[1]); } x.stroke(); }
    const list = []; for (const t of twigs) for (let u = 0.16; u <= 1.02; u += kind === 'flor' ? 0.075 : 0.062) for (const s of [-1, 1]) { const q = at(t, Math.min(1, u)); list.push([q[0], q[1], q[2] + s * r.range(0.5, 1.15), r.range(0.65, 1.2)]); }
    for (let i = 0; i < 120; i++) { const a = r.range(0, 6.28), R = Math.sqrt(r.next()) * n * 0.37; list.push([n / 2 + Math.cos(a) * R, n / 2 + Math.sin(a) * R, r.range(0, 6.28), r.range(0.55, 0.9)]); }
    r.shuffle(list); let i = 0; for (const [px, py, a, s] of list) { const depth = 0.58 + 0.5 * (i++ / list.length); x.save(); x.translate(px, py); x.rotate(a);
      if (kind === 'flor') { const R = r.range(7, 12) * k * s; for (let p = 0; p < 5; p++) { x.rotate(6.283 / 5); x.fillStyle = `rgb(${(238 * depth) | 0},${(232 * depth) | 0},${(240 * depth) | 0})`; x.beginPath(); x.ellipse(R * 0.75, 0, R * 0.8, R * 0.5, 0, 0, 7); x.fill(); } x.fillStyle = `rgb(${(200 * depth) | 0},${(150 * depth) | 0},${(120 * depth) | 0})`; x.beginPath(); x.arc(0, 0, R * 0.3, 0, 7); x.fill(); }
      else { const L = r.range(27, 40) * k * s, W = L * r.range(0.24, 0.32), g = depth * r.range(0.86, 1.14), y = r.range(-14, 22); leafShape(x, L, W); x.fillStyle = `rgb(${clamp((150 + y) * g, 0, 255) | 0},${clamp(202 * g, 0, 255) | 0},${clamp((104 - y) * g, 0, 255) | 0})`; x.fill();
        x.save(); leafShape(x, L, W); x.clip(); x.fillStyle = 'rgba(20,50,10,.2)'; x.fillRect(0, 0, L, W * 1.2); x.restore(); x.strokeStyle = 'rgba(222,240,176,.55)'; x.lineWidth = 0.9 * k; x.beginPath(); x.moveTo(0, 0); x.lineTo(L * 0.95, 0); for (let v = 0.25; v < 0.85; v += 0.2) { x.moveTo(L * v, 0); x.lineTo(L * (v + 0.13), -W * 0.55); x.moveTo(L * v, 0); x.lineTo(L * (v + 0.13), W * 0.55); } x.stroke(); }
      x.restore(); }
    return H.tex(c, { repeat: false }); };
  TEX.leaves = mk(4242, 'folha'); TEX.flowers = mk(777, 'flor');
  { // ramo de pinheiro: galho com muitas agulhas finas
    const w = n, m = n / 2, c = H.cv(w, m), x = c.getContext('2d'), r = new RNG(99), k = n / 512; x.lineCap = 'round'; const br = (x0, y0, a, L, d) => { x.strokeStyle = '#5a4330'; x.lineWidth = (d ? 2 : 4) * k; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); x.stroke();
      for (let t = 0.04; t < 1.03; t += 0.018 / (L / (n * 0.5)) * 0.7) for (const s of [-1, 1]) { const px = x0 + Math.cos(a) * L * t, py = y0 + Math.sin(a) * L * t, b = a + s * r.range(0.45, 1.0), q = r.range(15, 27) * k * (1.05 - t * 0.35), g = r.range(0.55, 1.15); x.strokeStyle = `rgb(${(112 * g) | 0},${(178 * g) | 0},${(116 * g) | 0})`; x.lineWidth = 1.5 * k; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * q, py + Math.sin(b) * q); x.stroke(); } };
    for (let t = 0.12; t < 0.95; t += 0.105) for (const s of [-1, 1]) br(w * t, m / 2, s * r.range(0.5, 0.75), w * 0.3 * (1.12 - t) + 14 * k, 1); br(4, m / 2, 0, w * 0.93, 0); TEX.needles = H.tex(c, { repeat: false }); }
}
// Lixo: folha de jornal, papelão, rótulos, caixa de pizza, embalagens (um quadro 4×4)
export const TRASH = { news: [0, 0, 2, 2], card: [2, 0, 1, 1], cardS: [3, 0, 1, 1], pizza: [2, 1, 1, 1], can1: [3, 1, 1, 0.5], can2: [3, 1.5, 1, 0.5], label: [0, 2, 1, 0.5], snack: [0, 2.5, 1, 0.5], paper: [1, 2, 1, 1], metal: [2, 2, 1, 1], rust: [3, 2, 1, 1], milk: [0, 3, 1, 1], glass: [1, 3, 1, 1], tire: [2, 3, 1, 1], bag: [3, 3, 1, 1] };
export function trash(TEX, H) {
  const n = 1024, q = n / 4, c = H.cv(n), x = c.getContext('2d'), r = new RNG(515); const at = (k, f) => { const [a, b, w, h] = TRASH[k]; x.save(); x.beginPath(); x.rect(a * q, b * q, w * q, h * q); x.clip(); x.translate(a * q, b * q); f(w * q, h * q); x.restore(); };
  const noise = (w, h, base, amp, sx = 1, sy = 1) => { for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j += 2) { const k = 1 + (H.fc(i * 2 * sx, j * 2 * sy) - 0.5) * amp + (H.fa(i * 2, j * 2) - 0.5) * amp; x.fillStyle = `rgb(${(base[0] * k) | 0},${(base[1] * k) | 0},${(base[2] * k) | 0})`; x.fillRect(i, j, 2, 2); } };
  at('news', (w, h) => { noise(w, h, [208, 200, 180], 0.16); x.fillStyle = '#1d1b19'; x.font = `bold ${w * 0.105}px Georgia, serif`; x.fillText('O DIÁRIO', w * 0.05, h * 0.11); x.fillRect(w * 0.04, h * 0.135, w * 0.92, 3); x.font = `bold ${w * 0.066}px Georgia, serif`; x.fillText('ELES CHEGARAM!', w * 0.05, h * 0.22); x.fillText('Cidade é evacuada', w * 0.05, h * 0.295);
    const g = x.createLinearGradient(0, h * 0.33, 0, h * 0.6); g.addColorStop(0, '#8e8b86'); g.addColorStop(1, '#46443f'); x.fillStyle = g; x.fillRect(w * 0.05, h * 0.33, w * 0.55, h * 0.27); x.fillStyle = '#24221f'; for (let i = 0; i < 9; i++) { const bh = r.range(0.04, 0.15) * h; x.fillRect(w * (0.05 + i * 0.061), h * 0.6 - bh, w * 0.05, bh); } x.beginPath(); x.ellipse(w * 0.36, h * 0.4, w * 0.15, h * 0.022, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(40,37,33,.75)'; for (const [cx, y0, y1] of [[0.64, 0.33, 0.95], [0.05, 0.63, 0.95], [0.345, 0.63, 0.95]]) for (let y = y0; y < y1; y += 0.0165) x.fillRect(w * cx, h * y, w * 0.29 * r.range(0.72, 1), h * 0.007); });
  const card = (w, h, dark) => { noise(w, h, dark ? [150, 112, 70] : [184, 142, 94], 0.14, 0.4, 3); x.fillStyle = 'rgba(90,60,30,.16)'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h); };
  at('card', (w, h) => { card(w, h); x.fillStyle = 'rgba(206,178,120,.75)'; x.fillRect(0, h * 0.44, w, h * 0.12); x.strokeStyle = x.fillStyle = 'rgba(50,34,20,.85)'; x.lineWidth = 5; for (const a of [0.68, 0.84]) { x.beginPath(); x.moveTo(w * a, h * 0.36); x.lineTo(w * a, h * 0.14); x.moveTo(w * (a - 0.05), h * 0.2); x.lineTo(w * a, h * 0.12); x.lineTo(w * (a + 0.05), h * 0.2); x.stroke(); } x.font = `bold ${h * 0.14}px monospace`; x.fillText('FRÁGIL', w * 0.06, h * 0.78); x.font = `${h * 0.07}px monospace`; x.fillText('LOTE 2047 · 12 UN', w * 0.06, h * 0.9); });
  at('cardS', (w, h) => { card(w, h, true); x.fillStyle = 'rgba(60,38,20,.35)'; x.beginPath(); x.ellipse(w * 0.6, h * 0.55, w * 0.28, h * 0.2, 0.4, 0, 7); x.fill(); });
  at('pizza', (w, h) => { noise(w, h, [232, 224, 208], 0.08); x.strokeStyle = '#b3261e'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#b3261e'; x.font = `bold ${h * 0.2}px Georgia, serif`; x.textAlign = 'center'; x.fillText('PIZZA', w / 2, h * 0.36); x.fillStyle = '#1f6b3a'; x.font = `bold ${h * 0.09}px Georgia, serif`; x.fillText('quentinha · Aurora', w / 2, h * 0.48); x.fillStyle = '#e8a030'; x.beginPath(); x.moveTo(w * 0.5, h * 0.9); x.lineTo(w * 0.34, h * 0.58); x.lineTo(w * 0.66, h * 0.58); x.fill(); x.fillStyle = '#b3261e'; for (const [a, b] of [[0.45, 0.65], [0.56, 0.66], [0.5, 0.76]]) { x.beginPath(); x.arc(w * a, h * b, 9, 0, 7); x.fill(); } x.textAlign = 'left'; x.fillStyle = 'rgba(120,90,40,.3)'; x.beginPath(); x.arc(w * 0.75, h * 0.75, 30, 0, 7); x.fill(); });
  const can = (k, a, b, t) => at(k, (w, h) => { noise(w, h, a, 0.1); x.fillStyle = b; x.beginPath(); x.moveTo(0, h * 0.7); x.bezierCurveTo(w * 0.3, h * 0.2, w * 0.7, h * 1.05, w, h * 0.45); x.lineTo(w, h * 0.66); x.bezierCurveTo(w * 0.7, h * 1.2, w * 0.3, h * 0.4, 0, h * 0.9); x.fill(); x.fillStyle = '#fff'; x.font = `italic bold ${h * 0.36}px Georgia, serif`; x.fillText(t, w * 0.12, h * 0.42); x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, w, h * 0.07); x.fillRect(0, h * 0.93, w, h * 0.07); });
  can('can1', [178, 24, 28], '#f2f2f2', 'GUARÁ'); can('can2', [24, 84, 150], '#f0c030', 'TÔNICA');
  at('label', (w, h) => { noise(w, h, [226, 214, 176], 0.1); x.fillStyle = '#2d5a34'; x.fillRect(0, h * 0.12, w, h * 0.16); x.fillRect(0, h * 0.76, w, h * 0.1); x.font = `bold ${h * 0.3}px Georgia, serif`; x.fillText('ÁGUA', w * 0.2, h * 0.64); });
  at('snack', (w, h) => { const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#e88a1c' : '#c2551a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3c0'; x.font = `bold ${h * 0.4}px Arial, sans-serif`; x.fillText('CROC!', w * 0.16, h * 0.62); });
  at('paper', (w, h) => { noise(w, h, [222, 218, 206], 0.12); x.fillStyle = 'rgba(40,45,80,.7)'; for (let y = 0.12; y < 0.9; y += 0.06) x.fillRect(w * 0.1, h * y, w * r.range(0.4, 0.8), h * 0.013); });
  at('metal', (w, h) => { noise(w, h, [170, 173, 178], 0.2, 0.3, 6); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${r.range(0.1, 0.4)})`; x.beginPath(); const a = r.range(0, w), b = r.range(0, h); x.moveTo(a, b); x.lineTo(a + r.range(-50, 50), b + r.range(-14, 14)); x.stroke(); } });
  at('rust', (w, h) => { for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j += 2) { const a = H.fb(i * 3, j * 3), k = 0.6 + H.fc(i * 4, j * 4) * 0.7, m = clamp(a * 3 - 1.2, 0, 1); x.fillStyle = `rgb(${((150 - m * 10) * k) | 0},${((122 - m * 62) * k) | 0},${((104 - m * 70) * k) | 0})`; x.fillRect(i, j, 2, 2); } });
  at('milk', (w, h) => { noise(w, h, [236, 236, 232], 0.06); x.fillStyle = '#2f6fb2'; x.fillRect(0, h * 0.62, w, h * 0.38); x.font = `bold ${h * 0.2}px Arial, sans-serif`; x.fillText('LEITE', w * 0.18, h * 0.44); x.fillStyle = '#fff'; x.font = `${h * 0.1}px Arial, sans-serif`; x.fillText('integral 1 L', w * 0.2, h * 0.82); });
  at('glass', (w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }); at('tire', (w, h) => { noise(w, h, [44, 44, 46], 0.3); x.fillStyle = 'rgba(8,8,8,.9)'; for (let i = 0; i < 16; i++) { x.save(); x.translate((i + 0.5) * w / 16, h / 2); x.rotate(i % 2 ? 0.4 : -0.4); x.fillRect(-3, -h * 0.42, 5, h * 0.84); x.restore(); } });
  at('bag', (w, h) => { x.fillStyle = '#4a4a4e'; x.fillRect(0, 0, w, h); x.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = r.range(0, w), b = r.range(0, h); x.strokeStyle = r.chance(0.5) ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.35)'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + r.range(-30, 30), b + r.range(-30, 30), a + r.range(-60, 60), b + r.range(-60, 60)); x.stroke(); } });
  TEX.trash = H.tex(c);
}
// Pintura de brinquedo e móveis de rua: tinta lisa com arranhões, sol e um pouco de ferrugem nas falhas
export function paintTex(TEX, H) {
  const n = 512, c = H.cv(n), r = new RNG(909); put(c, (x, y) => { const a = H.fa(x, y), b = H.fb(x * 2, y * 2), d = H.fc(x * 6, y * 6), k = 0.9 + a * 0.14 + d * 0.06, m = clamp((b * 0.75 + d * 0.25 - 0.63) * 14, 0, 1), rim = clamp((b * 0.75 + d * 0.25 - 0.6) * 14, 0, 1) - m; return [(238 * k + rim * 14) * (1 - m) + 128 * m, 238 * k * (1 - m) + 74 * m, 236 * k * (1 - m) + 44 * m]; });
  const x = c.getContext('2d'); for (let i = 0; i < 90; i++) { x.strokeStyle = r.chance(0.6) ? `rgba(255,255,255,${r.range(0.15, 0.45)})` : `rgba(90,80,70,${r.range(0.1, 0.35)})`; x.lineWidth = r.range(0.6, 1.6); const a = r.range(0, n), b = r.range(0, n), t = r.range(0, 6.28), L = r.range(8, 60); x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * L, b + Math.sin(t) * L); x.stroke(); } TEX.paint = H.tex(c);
}
