// Fachadas dos prédios: janelas com moldura, vidro que reflete o céu, cômodo visto por dentro,
// cortinas, persianas, tábuas, vidro quebrado, reboco caído com tijolo aparecendo e escorridos.
import { RNG } from '../core/utils.js';

const rgb = (c, k = 1, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, v * k)) | 0).join(',')},${a})`;

export function makeFacade(style, n, H) {
  const rng = new RNG(100 + style * 7); const u = n / 512, bw = n / 4, fh = n / 4;
  const c = H.cv(n), x = c.getContext('2d'), e = H.cv(n), ex = e.getContext('2d'), h = H.cv(n), hx = h.getContext('2d'), r = H.cv(n), rx = r.getContext('2d');
  ex.fillStyle = '#000'; ex.fillRect(0, 0, n, n); hx.fillStyle = '#b8b8b8'; hx.fillRect(0, 0, n, n); rx.fillStyle = 'rgb(0,232,0)'; rx.fillRect(0, 0, n, n);
  const WALL = [[128, 133, 138], [206, 198, 182], [158, 76, 56], [212, 206, 194], [172, 168, 160]][style];
  x.fillStyle = rgb(WALL); x.fillRect(0, 0, n, n);
  const hg = (v) => `rgb(${v},${v},${v})`; const R = (X, Y, w, hh, col, ht) => { x.fillStyle = col; x.fillRect(X, Y, w, hh); if (ht !== undefined) { hx.fillStyle = hg(ht); hx.fillRect(X, Y, w, hh); } };
  const bricks = (X0, Y0, W, HH, base, clip) => { const bh = 5.8 * u, bl = 15.2 * u; x.save(); hx.save(); if (clip) { x.clip(clip); hx.clip(clip); } R(X0, Y0, W, HH, rgb([128, 118, 106]), clip ? 70 : 140);
    for (let q = Math.floor(Y0 / bh); q * bh < Y0 + HH; q++) { const off = (q & 1) * bl / 2; for (let k = Math.floor((X0 - off) / bl); k * bl + off < X0 + W; k++) { const v = rng.range(0.74, 1.16), w = rng.chance(0.06); R(k * bl + off + 0.7 * u, q * bh + 0.6 * u, bl - 1.4 * u, bh - 1.2 * u, w ? rgb([96, 58, 48], v) : rgb([base[0], base[1] + rng.range(-8, 14), base[2] + rng.range(-6, 10)], v), clip ? 95 + rng.int(0, 25) : 190 + rng.int(0, 40)); } } x.restore(); hx.restore(); };
  if (style === 2) bricks(0, 0, n, n, WALL);
  if (style === 4) for (let i = 0; i < n; i += 8 * u) { const v = (i / 8 / u) % 2; R(i, 0, 4 * u, n, v ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.1)', v ? 120 : 225); }
  if (style === 1 || style === 3 || style === 0) { // reboco: manchas de pintura e remendos
    for (let i = 0; i < 70; i++) { x.fillStyle = rng.chance(0.5) ? rgb(WALL, 0.86, 0.22) : rgb(WALL, 1.1, 0.2); x.beginPath(); x.ellipse(rng.range(0, n), rng.range(0, n), rng.range(8, 46) * u, rng.range(6, 30) * u, rng.range(0, 3), 0, 7); x.fill(); }
  }
  if (style === 1 || style === 3) for (let i = 0; i < 7; i++) { // reboco caído: tijolo aparece
    const cx = rng.range(0.06, 0.94) * n, cy = rng.range(0.04, 0.96) * n, rr = rng.range(9, 26) * u; const pts = []; for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283, q = rr * rng.range(0.55, 1.15); pts.push([cx + Math.cos(a) * q * 1.3, cy + Math.sin(a) * q]); }
    const path = (o) => { const p = new Path2D(); pts.forEach(([px, py], k) => { const X = cx + (px - cx) * o, Y = cy + (py - cy) * o; k ? p.lineTo(X, Y) : p.moveTo(X, Y); }); p.closePath(); return p; };
    x.fillStyle = rgb(WALL, 0.62); x.fill(path(1.14)); x.fillStyle = rgb(WALL, 1.12); x.fill(path(1.07)); bricks(cx - rr * 1.6, cy - rr * 1.3, rr * 3.2, rr * 2.6, [150, 82, 60], path(1));
  }
  for (let fl = 0; fl < 4; fl++) {
    if (style === 0) { R(0, fl * fh, n, fh * 0.22, rgb([104, 108, 113]), 220); for (let k = 0; k < 8; k++) R(k * bw / 2, fl * fh, 1.5 * u, fh * 0.22, 'rgba(0,0,0,.45)', 90); R(0, fl * fh + fh * 0.2, n, 2 * u, 'rgba(0,0,0,.4)', 90); }
    if (style === 1 || style === 3) { R(0, fl * fh + fh - 6 * u, n, 5 * u, rgb(WALL, 0.88), 235); R(0, fl * fh + fh - 1.5 * u, n, 2.5 * u, 'rgba(0,0,0,.35)'); }
    for (let b = 0; b < 4; b++) {
      const X = b * bw, Y = fl * fh; let wx, wy, ww, wh;
      if (style === 0) { wx = X + 3 * u; wy = Y + fh * 0.22 + 2 * u; ww = bw - 6 * u; wh = fh * 0.78 - 4 * u; }
      else if (style === 4) { if (fl !== 0 || b % 2) continue; wx = X + bw * 0.15; wy = Y + fh * 0.15; ww = bw * 0.7; wh = fh * 0.25; }
      else if (style === 3) { wx = X + bw * 0.14; wy = Y + fh * 0.2; ww = bw * 0.72; wh = fh * 0.6; }
      else { wx = X + bw * 0.24; wy = Y + fh * 0.22; ww = bw * 0.52; wh = fh * 0.56; }
      const fire = rng.chance(0.07), burned = fire || rng.chance(0.12), lit = !fire && rng.chance(0.03);
      const boarded = style !== 0 && !fire && rng.chance(0.13);
      // guarnição em relevo e verga de tijolo em pé
      if (style === 2) { for (let k = 0; k * 6.2 * u < ww + 10 * u; k++) R(wx - 5 * u + k * 6.2 * u, wy - 11 * u, 5.2 * u, 11 * u, rgb([150, 70, 52], rng.range(0.8, 1.1)), 235); R(wx - 4 * u, wy + wh, ww + 8 * u, 5 * u, rgb([200, 193, 180]), 250); }
      if (style === 1 || style === 3) { R(wx - 5 * u, wy - 5 * u, ww + 10 * u, wh + 10 * u, rgb(WALL, 1.1), 235); R(wx - 5 * u, wy + wh + 5 * u, ww + 10 * u, 2 * u, 'rgba(0,0,0,.35)'); }
      // vão: cômodo escuro com teto, parede do fundo e móveis em silhueta
      R(wx, wy, ww, wh, '#0b0c0d', 40); const g0 = x.createLinearGradient(0, wy, 0, wy + wh); const rm = rng.pick([[74, 70, 62], [58, 66, 70], [78, 64, 54], [60, 62, 58]]); const lk = lit ? 2.3 : 1; g0.addColorStop(0, rgb(rm, 0.3 * lk)); g0.addColorStop(0.35, rgb(rm, 0.62 * lk)); g0.addColorStop(1, rgb(rm, 0.2 * lk));
      x.fillStyle = g0; x.fillRect(wx + ww * 0.1, wy + wh * 0.12, ww * 0.8, wh * 0.88);
      x.fillStyle = 'rgba(8,8,9,.8)'; for (let k = 0; k < 2; k++) { const fw = rng.range(0.14, 0.34) * ww, fhh = rng.range(0.2, 0.55) * wh; x.fillRect(wx + rng.range(0.08, 0.6) * ww, wy + wh - fhh, fw, fhh); }
      if (rng.chance(0.4)) { x.fillStyle = rgb(rm, 1.15 * lk, 0.8); x.fillRect(wx + rng.range(0.2, 0.6) * ww, wy + wh * 0.28, ww * 0.16, wh * 0.18); }
      if (lit) { const lg = ex.createRadialGradient(wx + ww / 2, wy + wh * 0.2, 1, wx + ww / 2, wy + wh * 0.4, wh * 0.9); lg.addColorStop(0, 'rgb(255,206,130)'); lg.addColorStop(0.35, 'rgb(150,100,48)'); lg.addColorStop(1, 'rgb(26,14,5)'); ex.fillStyle = lg; ex.fillRect(wx, wy, ww, wh); }
      // cortina ou persiana por dentro
      const cur = rng.next();
      if (style !== 0 && cur < 0.34) { const cc = rng.pick([[156, 146, 126], [120, 60, 54], [84, 100, 112], [150, 140, 96]]); for (const s of rng.chance(0.4) ? [rng.pick([0, 1])] : [0, 1]) { const w = ww * rng.range(0.16, 0.36), hh = wh * (rng.chance(0.25) ? rng.range(0.5, 0.8) : 1); for (let k = 0; k < w; k += 2 * u) { x.fillStyle = rgb(cc, 0.36 + 0.3 * Math.abs(Math.sin(k / u * 0.5)) * (lit ? 1.6 : 1)); x.fillRect(s ? wx + ww - k - 2 * u : wx + k, wy, 2 * u, hh - rng.range(0, 5) * u); } } }
      else if ((style === 3 || style === 0) && cur < 0.62) { const L = wh * rng.range(0.25, 0.95); for (let k = 0; k < L; k += 3.4 * u) { x.fillStyle = rgb([136, 134, 124], (k / 3.4 / u) % 2 > 1 ? 0.62 : 0.74); x.fillRect(wx, wy + k, ww * (rng.chance(0.07) ? rng.range(0.4, 0.9) : 1), 2.3 * u); } }
      // folhas da janela: vidro + moldura
      const cols = style === 0 ? 2 : style === 3 ? 3 : 2, rows = style === 0 ? 1 : style === 4 ? 1 : 2; const FR = style === 0 ? [44, 47, 51] : rng.pick([[196, 192, 182], [88, 66, 48], [62, 74, 72]]); const f = (style === 0 ? 2.2 : 2.6) * u; const y1 = rows > 1 ? wh * 0.32 : wh;
      for (let q = 0; q < rows; q++) for (let k = 0; k < cols; k++) {
        const px = wx + k * ww / cols, py = wy + (q ? y1 : 0), pw = ww / cols, ph = q ? wh - y1 : y1; const br = burned ? rng.chance(0.85) : rng.chance(style === 0 ? 0.26 : 0.36);
        const glass = (P) => { const g = x.createLinearGradient(px, py, px + pw, py + ph); const a = rng.range(0.16, 0.34); g.addColorStop(0, `rgba(168,186,200,${a})`); g.addColorStop(0.45, `rgba(120,138,152,${a * 0.55})`); g.addColorStop(0.5, `rgba(190,204,214,${a * 1.15})`); g.addColorStop(1, `rgba(70,84,96,${a * 0.6})`); if (style === 0) { x.fillStyle = 'rgba(118,142,160,.42)'; x.fill(P); } x.fillStyle = g; x.fill(P); rx.fillStyle = `rgb(0,${rng.int(12, 40)},${style === 0 ? rng.int(150, 205) : rng.int(70, 130)})`; rx.fill(P); hx.fillStyle = hg(58 + rng.int(0, 10)); hx.fill(P); };
        if (!br) { const P = new Path2D(); P.rect(px, py, pw, ph); glass(P); if (rng.chance(0.25)) { x.strokeStyle = 'rgba(225,235,240,.55)'; x.lineWidth = 0.7 * u; const sx = px + rng.range(0.2, 0.8) * pw, sy = py + rng.range(0.2, 0.8) * ph; for (let w = 0; w < 6; w++) { const a = rng.range(0, 6.28); x.beginPath(); x.moveTo(sx, sy); x.lineTo(Math.max(px, Math.min(px + pw, sx + Math.cos(a) * 30 * u)), Math.max(py, Math.min(py + ph, sy + Math.sin(a) * 30 * u))); x.stroke(); } } }
        else for (let w = 0, m = rng.int(3, 6); w < m; w++) { // cacos presos na moldura
          const sd = rng.int(0, 3), t = rng.range(0, 0.7), l = rng.range(0.2, 0.42), d = rng.range(0.12, 0.42); const P = new Path2D(); const at = (a, o) => (sd === 0 ? [px + a * pw, py + o * ph] : sd === 1 ? [px + a * pw, py + ph - o * ph] : sd === 2 ? [px + o * pw, py + a * ph] : [px + pw - o * pw, py + a * ph]);
          P.moveTo(...at(t, 0)); P.lineTo(...at(Math.min(1, t + l), 0)); P.lineTo(...at(t + l * rng.range(0.2, 0.8), d)); P.closePath(); glass(P); }
      }
      const bar = (a, b2, w, hh) => { R(a, b2, w, hh, rgb(FR, burned ? 0.35 : rng.range(0.85, 1)), 125); rx.fillStyle = 'rgb(0,150,0)'; rx.fillRect(a, b2, w, hh); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(a, b2, w > hh ? w : 0.7 * u, w > hh ? 0.7 * u : hh); };
      bar(wx, wy, ww, f); bar(wx, wy + wh - f, ww, f); bar(wx, wy, f, wh); bar(wx + ww - f, wy, f, wh); for (let k = 1; k < cols; k++) bar(wx + k * ww / cols - f / 2, wy, f, wh); if (rows > 1) bar(wx, wy + y1 - f / 2, ww, f);
      if (boarded) for (let k = 0, m = rng.int(3, 5); k < m; k++) { x.save(); hx.save(); rx.save(); for (const q of [x, hx, rx]) { q.translate(wx + ww / 2, wy + (k + 0.5) * wh / m); } const a = rng.range(-0.12, 0.12); for (const q of [x, hx, rx]) q.rotate(a); const w = ww * rng.range(1.02, 1.16), hh = wh / m * rng.range(0.6, 0.88), v = rng.range(0.7, 1.05); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(-w / 2, -hh / 2 + 2 * u, w, hh); x.fillStyle = rgb([134, 106, 74], v); x.fillRect(-w / 2, -hh / 2, w, hh); x.fillStyle = rgb([80, 58, 38], v, 0.5); for (let l = 0; l < 4; l++) x.fillRect(-w / 2, -hh / 2 + rng.range(0, hh), w, 0.8 * u); x.fillStyle = '#26211c'; for (const s of [-1, 1]) x.fillRect(s * w * 0.45, -u, 1.8 * u, 1.8 * u); hx.fillStyle = hg(245); hx.fillRect(-w / 2, -hh / 2, w, hh); rx.fillStyle = 'rgb(0,220,0)'; rx.fillRect(-w / 2, -hh / 2, w, hh); x.restore(); hx.restore(); rx.restore(); }
      // sombra da parede em cima e do lado (o vão parece fundo)
      const s1 = x.createLinearGradient(0, wy, 0, wy + 13 * u); s1.addColorStop(0, 'rgba(0,0,0,.72)'); s1.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s1; x.fillRect(wx, wy, ww, 13 * u);
      const s2 = x.createLinearGradient(wx, 0, wx + 8 * u, 0); s2.addColorStop(0, 'rgba(0,0,0,.5)'); s2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s2; x.fillRect(wx, wy, 8 * u, wh);
      // sujeira escorrendo dos cantos do peitoril
      if (style !== 0) for (const s of [0.02, 0.98, rng.next()]) { const l = rng.range(14, 44) * u, sx = wx + s * ww; const g = x.createLinearGradient(0, wy + wh, 0, wy + wh + l); g.addColorStop(0, 'rgba(34,29,23,.5)'); g.addColorStop(1, 'rgba(34,29,23,0)'); x.fillStyle = g; x.fillRect(sx - rng.range(1, 3) * u, wy + wh + 5 * u, rng.range(2, 6) * u, l); }
      if (fire) { const eg = ex.createRadialGradient(wx + ww / 2, wy + wh * 0.8, 1, wx + ww / 2, wy + wh * 0.7, ww * 0.75); eg.addColorStop(0, 'rgb(255,176,74)'); eg.addColorStop(0.4, 'rgb(214,78,16)'); eg.addColorStop(1, 'rgb(34,6,0)'); ex.fillStyle = eg; ex.fillRect(wx + f, wy + f, ww - f * 2, wh - f * 2); }
      if (burned) for (let k = 0; k < 5; k++) { const cx = wx + ww * rng.range(0.15, 0.85), l = fh * rng.range(0.4, 0.95), w = ww * rng.range(0.25, 0.5); const g = x.createRadialGradient(cx, wy, 1, cx, wy - l * 0.25, l); g.addColorStop(0, 'rgba(9,7,6,.62)'); g.addColorStop(1, 'rgba(9,7,6,0)'); x.save(); x.beginPath(); x.rect(cx - w, wy - l, w * 2, l + 3 * u); x.clip(); x.fillStyle = g; x.fillRect(cx - w, wy - l, w * 2, l + 3 * u); x.restore(); }
    }
  }
  for (let i = 0; i < 60; i++) { const sx = rng.range(0, n), sy = rng.range(0, n), l = rng.range(20, 130) * u; const g = x.createLinearGradient(0, sy, 0, sy + l); g.addColorStop(0, style === 4 ? 'rgba(112,52,22,.4)' : 'rgba(24,21,17,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(sx, sy, rng.range(1.5, 6) * u, l); }
  H.cracks(x, rng, n, style === 2 || style === 4 ? 3 : 8, 'rgba(30,27,24,.6)', 0.8 * u);
  H.grime(c, style === 0 ? 0.24 : 0.36, 512 / n, style * 50);
  return { map: H.tex(c), emissive: H.tex(e), normal: H.normal(h, n, 2.6 * u), rough: H.tex(r, { srgb: false }) };
}

// térreo de loja: portas de enrolar, vitrines com moldura, toldo e letreiro apagado
export function makeStorefront(n, H) {
  const rng = new RNG(77); const w = n * 2, h = n / 2, u = n / 512; const c = H.cv(w, h), x = c.getContext('2d'), r = H.cv(w, h), rx = r.getContext('2d');
  rx.fillStyle = 'rgb(0,225,0)'; rx.fillRect(0, 0, w, h); x.fillStyle = '#a19b90'; x.fillRect(0, 0, w, h); const bays = 4, bw = w / bays;
  for (let b = 0; b < bays; b++) {
    const X = b * bw, P = 20 * u, top = h * 0.27, x0 = X + P, W = bw - P - 6 * u, bh = h - top - 10 * u; // 10u: soleira
    for (let k = 0; k < 9; k++) { x.fillStyle = rgb([132, 126, 116], rng.range(0.85, 1.08)); x.fillRect(X, k * h / 9, P, h / 9 - 1.4 * u); } x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + P - 2 * u, top, 3 * u, bh);
    const sg = rng.pick([[125, 43, 34], [42, 79, 107], [107, 91, 31], [61, 92, 57], [87, 84, 78]]); const g = x.createLinearGradient(0, 6 * u, 0, top - 8 * u); g.addColorStop(0, rgb(sg, 1.25)); g.addColorStop(1, rgb(sg, 0.8)); x.fillStyle = g; x.fillRect(x0, 6 * u, W, top - 14 * u); x.strokeStyle = 'rgba(20,18,16,.7)'; x.lineWidth = 2 * u; x.strokeRect(x0 + u, 7 * u, W - 2 * u, top - 16 * u);
    // letreiro desbotado, sem nome (o nome de verdade é a placa do prédio)
    x.fillStyle = rgb(sg, 1.5, 0.35); for (let k = 0, q = x0 + W * 0.2; k < 7; k++) { const lw = rng.range(10, 24) * u; x.fillRect(q, top * 0.3, lw, top * 0.34); q += lw + 7 * u; } x.fillStyle = rgb(sg, 0.9, 0.75); for (let k = 0; k < 10; k++) { x.beginPath(); x.arc(x0 + rng.range(0, W), rng.range(8, 50) * u, rng.range(2, 9) * u, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(x0, top - 8 * u, W, 8 * u);
    const kind = [0, 1, 0, 2][b];
    if (kind === 0) { const open = b === 2 ? 0.35 : 0; const L = bh * (1 - open); for (let k = 0; k < L; k += 6 * u) { const g2 = x.createLinearGradient(0, top + k, 0, top + k + 6 * u); g2.addColorStop(0, '#a2a5a6'); g2.addColorStop(0.6, '#7d8082'); g2.addColorStop(1, '#45484a'); x.fillStyle = g2; x.fillRect(x0, top + k, W, 6 * u); } rx.fillStyle = 'rgb(0,120,120)'; rx.fillRect(x0, top, W, L); for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(112,58,28,${rng.range(0.12, 0.4)})`; x.fillRect(x0 + rng.range(0, W), top + rng.range(0, L * 0.8), rng.range(2, 8) * u, rng.range(8, 50) * u); } if (open) { const g3 = x.createLinearGradient(0, top + L, 0, top + bh); g3.addColorStop(0, '#020202'); g3.addColorStop(1, '#1d1a17'); x.fillStyle = g3; x.fillRect(x0, top + L, W, bh - L); } }
    else { const g4 = x.createLinearGradient(0, top, 0, top + bh); g4.addColorStop(0, '#141618'); g4.addColorStop(0.6, '#2a2a28'); g4.addColorStop(1, '#0e0e0e'); x.fillStyle = g4; x.fillRect(x0, top, W, bh); for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(80,72,60,.55)'; x.fillRect(x0 + 10 * u, top + bh * (0.35 + k * 0.2), W - 20 * u, 4 * u); for (let q = 0; q < 9; q++) { x.fillStyle = rgb(rng.pick([[130, 60, 44], [70, 92, 108], [140, 122, 70], [90, 90, 88]]), 0.6); const hh = rng.range(8, 22) * u; x.fillRect(x0 + rng.range(12, W / u - 30) * u, top + bh * (0.35 + k * 0.2) - hh, rng.range(6, 16) * u, hh); } }
      for (let q = 0; q < 3; q++) { const px = x0 + q * W / 3, pw = W / 3; const br = kind === 1 && q === 1; const Pth = new Path2D(); if (!br) Pth.rect(px, top, pw, bh); else { Pth.moveTo(px, top); Pth.lineTo(px + pw, top); Pth.lineTo(px + pw, top + bh * 0.5); Pth.lineTo(px + pw * 0.8, top + bh * 0.22); Pth.lineTo(px + pw * 0.55, top + bh * 0.3); Pth.lineTo(px + pw * 0.3, top + bh * 0.12); Pth.lineTo(px + pw * 0.12, top + bh * 0.55); Pth.lineTo(px, top + bh * 0.8); Pth.closePath(); } const g5 = x.createLinearGradient(px, top, px + pw, top + bh); g5.addColorStop(0, 'rgba(180,196,206,.32)'); g5.addColorStop(0.5, 'rgba(120,136,146,.12)'); g5.addColorStop(0.55, 'rgba(200,212,220,.3)'); g5.addColorStop(1, 'rgba(90,104,114,.14)'); x.fillStyle = g5; x.fill(Pth); rx.fillStyle = 'rgb(0,24,110)'; rx.fill(Pth); }
      x.fillStyle = '#4c4f52'; for (let q = 0; q <= 3; q++) x.fillRect(x0 + q * (W - 5 * u) / 3, top, 5 * u, bh); x.fillRect(x0, top, W, 5 * u); x.fillRect(x0, top + bh - 12 * u, W, 12 * u);
      if (kind === 2) for (let k = 0; k < 5; k++) { x.save(); x.translate(x0 + W / 2, top + (k + 0.5) * bh / 5); x.rotate(rng.range(-0.09, 0.09)); const v = rng.range(0.7, 1.05), hh = bh / 5 * 0.72; x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(-W / 2, -hh / 2 + 4 * u, W, hh); x.fillStyle = rgb([136, 108, 76], v); x.fillRect(-W / 2, -hh / 2, W, hh); x.fillStyle = rgb([80, 58, 38], v, 0.45); for (let l = 0; l < 6; l++) x.fillRect(-W / 2, -hh / 2 + rng.range(0, hh), W, 1.4 * u); x.restore(); } }
    x.fillStyle = '#77726a'; x.fillRect(X, h - 10 * u, bw, 10 * u); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(X, h - 11 * u, bw, 1.6 * u);
    if (b !== 1) { x.strokeStyle = rng.pick(['#c8452c', '#e4e2dc', '#3c94b6', '#c2a030']); x.globalAlpha = 0.8; x.lineWidth = rng.range(3, 6) * u; x.lineCap = x.lineJoin = 'round'; x.beginPath(); let px = x0 + rng.range(30, 80) * u, py = top + bh * rng.range(0.4, 0.6); x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += rng.range(2, 22) * u; py += rng.range(-26, 26) * u; x.quadraticCurveTo(px - 12 * u, py + rng.range(-16, 16) * u, px, py); } x.stroke(); x.globalAlpha = 1; }
  }
  H.grime(c, 0.36, 512 / n, 30);
  return { map: H.tex(c), rough: H.tex(r, { srgb: false }) };
}
