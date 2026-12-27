// Texturas procedurais geradas em canvas (sem arquivos externos).
import * as THREE from 'three';
import { fbm, vnoise, RNG, clamp } from '../core/utils.js';

export const TEX = {};
const S = 512;
let fieldA, fieldB, fieldC; // campos de ruído periódicos 512x512
let maxAniso = 8;

function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, { srgb = true, repeat = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}
function makeField(seed, base, oct) {
  const f = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) f[y * S + x] = fbm(x / S * base, y / S * base, oct, base, seed);
  return f;
}
const F = (f, x, y) => f[((y | 0) & (S - 1)) * S + ((x | 0) & (S - 1))];

// Converte mapa de altura (Float32Array S×S ou tamanho n) em normal map.
function normalFromHeight(h, n, strength) {
  const c = cv(n); const ctx = c.getContext('2d'); const img = ctx.createImageData(n, n); const d = img.data;
  const m = n - 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const l = h[y * n + ((x - 1) & m)], r = h[y * n + ((x + 1) & m)];
    const u = h[((y - 1) & m) * n + x], dn = h[((y + 1) & m) * n + x];
    let nx = (l - r) * strength, ny = (dn - u) * strength, nz = 1;
    const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
    const i = (y * n + x) * 4;
    d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return tex(c, { srgb: false });
}
function heightFromCanvas(c) {
  const n = c.width; const d = c.getContext('2d').getImageData(0, 0, n, n).data; const h = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) h[i] = d[i * 4] / 255;
  return h;
}
// Pinta pixel a pixel: fn(x,y) -> [r,g,b,a?]
function paint(c, fn) {
  const n = c.width, m = c.height; const ctx = c.getContext('2d'); const img = ctx.createImageData(n, m); const d = img.data;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const p = fn(x, y); const i = (y * n + x) * 4;
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p.length > 3 ? p[3] : 255;
  }
  ctx.putImageData(img, 0, 0);
}
// Sujeira multiplicativa sobre um canvas existente.
function grime(c, amt, sc = 1, field = fieldA, ox = 0) {
  const n = c.width, m = c.height; const ctx = c.getContext('2d'); const img = ctx.getImageData(0, 0, n, m); const d = img.data;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const v = F(field, x * sc + ox, y * sc) * 0.7 + F(fieldC, x * 4 * sc, y * 4 * sc) * 0.3;
    const k = 1 - amt + amt * 2 * v * 0.9;
    const i = (y * n + x) * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
  ctx.putImageData(img, 0, 0);
}
function cracks(ctx, rng, n, count, color, width = 1.2) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    let x = rng.range(0, n), y = rng.range(0, n), a = rng.range(0, Math.PI * 2);
    ctx.lineWidth = rng.range(width * 0.5, width * 1.5);
    ctx.beginPath(); ctx.moveTo(x, y);
    const steps = rng.int(6, 20);
    for (let s = 0; s < steps; s++) {
      a += rng.range(-0.7, 0.7); const l = rng.range(4, 14);
      x += Math.cos(a) * l; y += Math.sin(a) * l; ctx.lineTo(x, y);
      if (rng.chance(0.12)) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); a += rng.sign() * 1.2; }
    }
    ctx.stroke();
  }
}

// ---------- Superfícies ----------
function concrete() {
  const rng = new RNG(11);
  const c = cv(S); paint(c, (x, y) => {
    const v = 0.55 + F(fieldA, x, y) * 0.35 + F(fieldC, x * 4, y * 4) * 0.18 - (F(fieldB, x * 2, y * 2) > 0.62 ? 0.12 : 0);
    const g = clamp(v, 0, 1) * 200; return [g, g * 0.98, g * 0.94];
  });
  const ctx = c.getContext('2d');
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(30,28,25,${rng.range(0.15, 0.5)})`; ctx.fillRect(rng.range(0, S), rng.range(0, S), rng.range(1, 3), rng.range(1, 3)); }
  cracks(ctx, rng, S, 14, 'rgba(25,22,20,.75)', 1.4);
  const hc = cv(S); paint(hc, (x, y) => { const v = (F(fieldA, x, y) * 0.5 + F(fieldC, x * 4, y * 4) * 0.5) * 255; return [v, v, v]; });
  const hx = hc.getContext('2d'); cracks(hx, new RNG(11), S, 14, 'rgba(0,0,0,1)', 1.6);
  TEX.concrete = tex(c); TEX.concreteN = normalFromHeight(heightFromCanvas(hc), S, 2.2);
}

function asphalt(withLines) {
  const rng = new RNG(withLines ? 21 : 22);
  const c = cv(S); paint(c, (x, y) => {
    const v = 0.22 + F(fieldC, x * 8, y * 8) * 0.12 + F(fieldA, x, y) * 0.12 + (F(fieldB, x * 2, y * 2) > 0.66 ? 0.06 : 0);
    const g = v * 255; return [g, g, g * 1.02];
  });
  const ctx = c.getContext('2d');
  for (let i = 0; i < 18; i++) { // manchas e remendos
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(10,10,10,.25)' : 'rgba(120,118,112,.12)';
    ctx.beginPath(); ctx.ellipse(rng.range(0, S), rng.range(0, S), rng.range(10, 50), rng.range(8, 40), rng.range(0, 3), 0, 7); ctx.fill();
  }
  if (withLines) {
    const wear = (x, y, w, h, col) => {
      const id = ctx.getImageData(x, y, w, h); const d = id.data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = (j * w + i) * 4; const nn = F(fieldC, (x + i) * 3, (y + j) * 3);
        const a = nn > 0.38 ? 0.85 : 0.15;
        d[k] = d[k] * (1 - a) + col[0] * a; d[k + 1] = d[k + 1] * (1 - a) + col[1] * a; d[k + 2] = d[k + 2] * (1 - a) + col[2] * a;
      }
      ctx.putImageData(id, x, y);
    };
    const m = S / 14; // pixels por metro
    wear(Math.round(m * 0.5), 0, Math.round(m * 0.18), S, [220, 216, 205]);
    wear(Math.round(S - m * 0.68), 0, Math.round(m * 0.18), S, [220, 216, 205]);
    for (let k = 0; k < 2; k++) { // faixa central amarela tracejada dupla
      for (const off of [-0.16, 0.06]) wear(Math.round(S / 2 + off * m), Math.round(k * S / 2 + m * 0.5), Math.round(m * 0.1), Math.round(m * 4), [222, 176, 40]);
    }
  }
  cracks(ctx, rng, S, 22, 'rgba(8,8,8,.85)', 1.3);
  const hc = cv(S); paint(hc, (x, y) => { const v = (0.5 + F(fieldC, x * 8, y * 8) * 0.5) * 255; return [v, v, v]; });
  cracks(hc.getContext('2d'), new RNG(withLines ? 21 : 22), S, 22, '#000', 1.6);
  const t = tex(c), n = normalFromHeight(heightFromCanvas(hc), S, 1.6);
  if (withLines) { TEX.road = t; TEX.roadN = n; } else { TEX.asphalt = t; TEX.asphaltN = n; }
}

function sidewalk() {
  const rng = new RNG(31);
  const c = cv(S); const t = S / 8;
  paint(c, (x, y) => {
    const tx = Math.floor(x / t), ty = Math.floor(y / t);
    const tv = (vnoise(tx * 3.1, ty * 2.7, 0, 5) - 0.5) * 0.16;
    const edge = (x % t < 2 || y % t < 2) ? -0.2 : 0;
    const v = 0.56 + tv + edge + F(fieldA, x, y) * 0.2 + F(fieldC, x * 4, y * 4) * 0.1;
    const g = clamp(v, 0, 1) * 215; return [g, g * 0.97, g * 0.92];
  });
  const ctx = c.getContext('2d');
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(48,42,36,.55)'; ctx.fillRect(rng.int(0, 7) * t + 2, rng.int(0, 7) * t + 2, t - 2, t - 2); }
  cracks(ctx, rng, S, 10, 'rgba(25,22,20,.7)', 1.2);
  const hc = cv(S); paint(hc, (x, y) => { const v = (x % t < 2 || y % t < 2) ? 40 : 160 + F(fieldC, x * 4, y * 4) * 90; return [v, v, v]; });
  TEX.sidewalk = tex(c); TEX.sidewalkN = normalFromHeight(heightFromCanvas(hc), S, 2.5);
}

function dirt() {
  const rng = new RNG(41);
  const c = cv(S); paint(c, (x, y) => {
    const a = F(fieldA, x, y), b = F(fieldB, x * 2, y * 2), f = F(fieldC, x * 8, y * 8);
    const v = 0.35 + a * 0.3 + f * 0.25;
    const ash = b > 0.6 ? 0.25 : 0;
    return [clamp(v * 175 - ash * 60, 0, 255), clamp(v * 150 - ash * 55, 0, 255), clamp(v * 120 - ash * 45, 0, 255)];
  });
  const ctx = c.getContext('2d');
  for (let i = 0; i < 900; i++) { const g = rng.range(60, 170); ctx.fillStyle = `rgba(${g},${g * 0.95},${g * 0.9},.9)`; const r = rng.range(0.8, 3.5); ctx.beginPath(); ctx.arc(rng.range(0, S), rng.range(0, S), r, 0, 7); ctx.fill(); }
  const hc = cv(S); paint(hc, (x, y) => { const v = (F(fieldA, x, y) * 0.4 + F(fieldC, x * 8, y * 8) * 0.6) * 255; return [v, v, v]; });
  TEX.dirt = tex(c); TEX.dirtN = normalFromHeight(heightFromCanvas(hc), S, 2);
}

function grass() {
  const c = cv(S); paint(c, (x, y) => {
    const a = F(fieldA, x, y), b = F(fieldB, x * 2, y * 2), f = F(fieldC, x * 16, y * 16);
    const dry = clamp(b * 1.4 - 0.3, 0, 1);
    const v = 0.4 + a * 0.3 + f * 0.3;
    const r = (70 + dry * 70) * v * 1.3, g = (82 + dry * 40) * v * 1.3, bl = (38 + dry * 20) * v * 1.2;
    const dirtP = a < 0.3 ? 0.6 : 0;
    return [r * (1 - dirtP) + 90 * dirtP, g * (1 - dirtP) + 76 * dirtP, bl * (1 - dirtP) + 60 * dirtP];
  });
  TEX.grass = tex(c);
}

function scorched() {
  const rng = new RNG(51);
  const c = cv(S); paint(c, (x, y) => {
    const a = F(fieldA, x, y), f = F(fieldC, x * 8, y * 8), b = F(fieldB, x, y);
    const v = 0.12 + a * 0.18 + f * 0.12;
    const glow = b > 0.72 ? (b - 0.72) * 3 : 0;
    return [v * 160 + glow * 60, v * 130 + glow * 20, v * 115];
  });
  cracks(c.getContext('2d'), rng, S, 30, 'rgba(0,0,0,.9)', 1.8);
  TEX.scorched = tex(c);
}

// ---------- Fachadas (4 vãos × 4 andares por textura) ----------
function facade(style) {
  const rng = new RNG(100 + style * 7);
  const n = S, bw = n / 4, fh = n / 4;
  const c = cv(n), x = c.getContext('2d');
  const e = cv(n), ex = e.getContext('2d');
  const h = cv(n), hx = h.getContext('2d');
  ex.fillStyle = '#000'; ex.fillRect(0, 0, n, n);
  hx.fillStyle = '#c8c8c8'; hx.fillRect(0, 0, n, n);
  const wall = ['#8d9196', '#d9d4c8', '#a5553f', '#e2ddd2', '#b8b4ad'][style];
  x.fillStyle = wall; x.fillRect(0, 0, n, n);

  if (style === 2) { // tijolos
    const bh = fh / 11, bwid = bw / 4.2;
    for (let r = 0; r * bh < n; r++) {
      const off = (r % 2) * bwid / 2;
      for (let k = -1; k * bwid < n; k++) {
        const v = rng.range(-18, 18);
        x.fillStyle = `rgb(${158 + v},${76 + v * 0.6},${56 + v * 0.5})`;
        x.fillRect(k * bwid + off + 1, r * bh + 1, bwid - 2, bh - 2);
        hx.fillStyle = '#d0d0d0'; hx.fillRect(k * bwid + off + 1, r * bh + 1, bwid - 2, bh - 2);
      }
    }
    x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#7a6e63'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'source-over';
    hx.globalCompositeOperation = 'destination-over'; hx.fillStyle = '#909090'; hx.fillRect(0, 0, n, n); hx.globalCompositeOperation = 'source-over';
  }
  if (style === 4) { // painéis corrugados
    for (let i = 0; i < n; i += 8) {
      const v = Math.sin(i / 8 * Math.PI) * 0;
      x.fillStyle = (i / 8) % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.06)'; x.fillRect(i, 0, 4, n);
      hx.fillStyle = (i / 8) % 2 ? '#808080' : '#e0e0e0'; hx.fillRect(i, 0, 4, n);
    }
  }
  for (let fl = 0; fl < 4; fl++) {
    // laje / faixa entre andares
    if (style === 0) { x.fillStyle = '#6c7076'; x.fillRect(0, fl * fh, n, fh * 0.22); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, fl * fh, n, fh * 0.22); }
    if (style === 1 || style === 3) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, fl * fh + fh - 6, n, 6); }
    for (let b = 0; b < 4; b++) {
      const X = b * bw, Y = fl * fh;
      const broken = rng.chance(style === 0 ? 0.35 : 0.3), fire = rng.chance(0.07), burned = fire || rng.chance(0.12);
      let wx, wy, ww, wh;
      if (style === 0) { wx = X + 3; wy = Y + fh * 0.22 + 2; ww = bw - 6; wh = fh * 0.78 - 4; }
      else if (style === 4) { if (fl !== 0 || b % 2) continue; wx = X + bw * 0.15; wy = Y + fh * 0.15; ww = bw * 0.7; wh = fh * 0.25; }
      else if (style === 3) { wx = X + bw * 0.14; wy = Y + fh * 0.2; ww = bw * 0.72; wh = fh * 0.6; }
      else { wx = X + bw * 0.24; wy = Y + fh * 0.22; ww = bw * 0.52; wh = fh * 0.56; }
      // moldura / recuo
      hx.fillStyle = '#303030'; hx.fillRect(wx, wy, ww, wh);
      if (style === 2) { x.fillStyle = '#cfc8bb'; x.fillRect(wx - 4, wy - 7, ww + 8, 7); x.fillRect(wx - 3, wy + wh, ww + 6, 5); hx.fillStyle = '#ffffff'; hx.fillRect(wx - 4, wy - 7, ww + 8, 7); }
      if (style === 1 && rng.chance(0.4)) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X + 4, wy + wh + 2, bw - 8, 7); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + 4, wy + wh + 9, bw - 8, 3); hx.fillStyle = '#ffffff'; hx.fillRect(X + 4, wy + wh + 2, bw - 8, 7); }
      // vidro / interior
      const g = x.createLinearGradient(wx, wy, wx + ww, wy + wh);
      if (style === 0) { g.addColorStop(0, '#3b4a57'); g.addColorStop(0.5, '#56687a'); g.addColorStop(1, '#2a333c'); }
      else { g.addColorStop(0, '#2b2e31'); g.addColorStop(1, '#16181a'); }
      x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
      if (style !== 0 && !broken) { x.fillStyle = 'rgba(160,175,185,.22)'; x.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4); x.fillStyle = '#5b5a55'; x.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); }
      if (style === 3 && rng.chance(0.4)) { // persiana
        for (let k = 0; k < wh * rng.range(0.3, 1); k += 5) { x.fillStyle = k % 10 ? '#8b8a84' : '#77766f'; x.fillRect(wx, wy + k, ww, 4); }
      }
      if (broken) {
        x.fillStyle = '#060707'; x.beginPath();
        x.moveTo(wx + rng.range(0, ww * 0.3), wy); x.lineTo(wx + ww, wy + rng.range(0, wh * 0.3));
        x.lineTo(wx + ww - rng.range(0, ww * 0.3), wy + wh); x.lineTo(wx, wy + wh - rng.range(0, wh * 0.4)); x.closePath(); x.fill();
      }
      if (fire) {
        const eg = ex.createRadialGradient(wx + ww / 2, wy + wh * 0.7, 2, wx + ww / 2, wy + wh * 0.6, ww * 0.8);
        eg.addColorStop(0, 'rgb(255,190,90)'); eg.addColorStop(0.5, 'rgb(230,90,20)'); eg.addColorStop(1, 'rgb(60,10,0)');
        ex.fillStyle = eg; ex.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(255,140,60,.55)'; x.fillRect(wx, wy + wh * 0.4, ww, wh * 0.6);
      } else if (rng.chance(0.025)) { ex.fillStyle = 'rgb(255,214,140)'; ex.fillRect(wx + 2, wy + 2, ww - 4, wh - 4); }
      if (burned) { // fuligem acima da janela
        const sg = x.createLinearGradient(0, wy + 4, 0, wy - fh * 0.9);
        sg.addColorStop(0, 'rgba(10,8,6,.85)'); sg.addColorStop(1, 'rgba(10,8,6,0)');
        x.fillStyle = sg; x.beginPath(); x.moveTo(wx - 4, wy + 4); x.lineTo(wx + ww + 4, wy + 4); x.lineTo(wx + ww * 0.8, wy - fh * 0.9); x.lineTo(wx + ww * 0.2, wy - fh * 0.9); x.closePath(); x.fill();
      }
      if (style === 1 && rng.chance(0.15)) { x.fillStyle = '#9c9a93'; x.fillRect(X + bw * 0.78, wy + wh * 0.6, bw * 0.16, fh * 0.16); x.fillStyle = '#444'; x.fillRect(X + bw * 0.8, wy + wh * 0.62, bw * 0.12, fh * 0.12); }
    }
  }
  // escorridos de água/ferrugem
  for (let i = 0; i < 40; i++) {
    const sx = rng.range(0, n), sy = rng.range(0, n), l = rng.range(20, 120);
    const sg = x.createLinearGradient(0, sy, 0, sy + l); sg.addColorStop(0, style === 4 ? 'rgba(110,50,20,.35)' : 'rgba(20,18,15,.22)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sg; x.fillRect(sx, sy, rng.range(2, 6), l);
  }
  grime(c, style === 0 ? 0.25 : 0.38, 1, fieldA, style * 50);
  return { map: tex(c), emissive: tex(e), normal: normalFromHeight(heightFromCanvas(h), n, 3.2) };
}

function storefront() {
  const rng = new RNG(77);
  const w = S, h = S / 4; // 12,8m × 3,2m
  const c = cv(w, h), x = c.getContext('2d');
  x.fillStyle = '#9a958c'; x.fillRect(0, 0, w, h);
  const bays = 4, bw = w / bays;
  for (let b = 0; b < bays; b++) {
    const X = b * bw;
    x.fillStyle = '#7d786f'; x.fillRect(X, 0, 10, h);
    const sg = rng.pick(['#7d2b22', '#2a4f6b', '#6b5b1f', '#3d5c39', '#57544e']);
    x.fillStyle = sg; x.fillRect(X + 10, 4, bw - 14, h * 0.18);
    x.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 5; k++) x.fillRect(X + 18 + k * 18 + rng.range(0, 6), 8, rng.range(6, 12), h * 0.1);
    const kind = rng.next();
    const top = h * 0.26, bh = h - top;
    if (kind < 0.5) { // porta de enrolar
      const open = rng.chance(0.4) ? rng.range(0.2, 0.7) : 0;
      for (let k = 0; k < bh * (1 - open); k += 5) { x.fillStyle = k % 10 ? '#8a8d8f' : '#6c6f71'; x.fillRect(X + 14, top + k, bw - 22, 4); }
      if (open) { x.fillStyle = '#0c0c0c'; x.fillRect(X + 14, top + bh * (1 - open), bw - 22, bh * open); }
    } else if (kind < 0.8) { // vitrine quebrada
      x.fillStyle = '#101214'; x.fillRect(X + 14, top, bw - 22, bh);
      x.fillStyle = 'rgba(170,185,190,.3)'; x.beginPath(); x.moveTo(X + 14, top); x.lineTo(X + 40, top); x.lineTo(X + 14, top + 30); x.fill();
    } else { // tábuas pregadas
      x.fillStyle = '#1a1714'; x.fillRect(X + 14, top, bw - 22, bh);
      for (let k = 0; k < 5; k++) { x.save(); x.translate(X + bw / 2, top + 10 + k * bh / 5); x.rotate(rng.range(-0.15, 0.15)); x.fillStyle = `rgb(${110 + rng.range(-20, 20)},${84 + rng.range(-15, 15)},${55})`; x.fillRect(-bw / 2 + 12, 0, bw - 20, 10); x.restore(); }
    }
    // pichações
    if (rng.chance(0.6)) {
      x.strokeStyle = rng.pick(['#e8452c', '#ffffff', '#3cb4e6', '#f2c230', '#7fe06a']); x.lineWidth = rng.range(2, 4); x.beginPath();
      let px = X + rng.range(20, bw - 40), py = top + rng.range(15, bh - 15); x.moveTo(px, py);
      for (let k = 0; k < 8; k++) { px += rng.range(-14, 18); py += rng.range(-12, 12); x.quadraticCurveTo(px + rng.range(-10, 10), py + rng.range(-10, 10), px, py); }
      x.stroke();
    }
  }
  grime(c, 0.4, 1, fieldB, 30);
  TEX.storefront = tex(c);
}

// ---------- Materiais diversos ----------
function burnedMetal() {
  const c = cv(256); paint(c, (x, y) => {
    const a = F(fieldA, x * 2, y * 2), b = F(fieldB, x * 4, y * 4), f = F(fieldC, x * 8, y * 8);
    const rust = clamp((b - 0.5) * 3, 0, 1), char = clamp((0.55 - a) * 3, 0, 1);
    let r = 150 + f * 50, g = 148 + f * 45, bl = 145 + f * 40; // pintura desbotada (será tingida)
    r = r * (1 - rust) + 120 * rust; g = g * (1 - rust) + 58 * rust; bl = bl * (1 - rust) + 28 * rust;
    r *= 1 - char * 0.85; g *= 1 - char * 0.85; bl *= 1 - char * 0.85;
    return [r, g, bl];
  });
  TEX.burned = tex(c);
}
function corrugated() {
  const c = cv(256); paint(c, (x, y) => {
    const rib = Math.sin(x / 256 * Math.PI * 2 * 16) * 0.5 + 0.5;
    const b = F(fieldB, x * 2, y * 2), f = F(fieldC, x * 4, y * 8);
    const rust = clamp((b - 0.55) * 3 + (y / 256) * 0.2, 0, 1);
    const v = 0.7 + rib * 0.22 + f * 0.1;
    return [clamp(v * 200 * (1 - rust) + 135 * rust, 0, 255), clamp(v * 200 * (1 - rust) + 70 * rust, 0, 255), clamp(v * 200 * (1 - rust) + 35 * rust, 0, 255)];
  });
  TEX.corrugated = tex(c);
  const h = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) h[y * 256 + x] = Math.sin(x / 256 * Math.PI * 2 * 16) * 0.5 + 0.5;
  TEX.corrugatedN = normalFromHeight(h, 256, 3);
}
function wood() {
  const c = cv(256); const rng = new RNG(61);
  paint(c, (x, y) => {
    const plank = Math.floor(y / 32); const v = vnoise(x / 30, plank * 5.3 + y / 120, 0, 9) * 0.25 + F(fieldC, x * 2, y * 16) * 0.2;
    const edge = y % 32 < 2 ? -0.35 : 0;
    const k = 0.62 + v + edge;
    return [k * 170, k * 128, k * 82];
  });
  TEX.wood = tex(c);
}
function military() {
  const c = cv(256); paint(c, (x, y) => {
    const f = F(fieldC, x * 4, y * 4), a = F(fieldA, x * 2, y * 2);
    const k = 0.75 + f * 0.2 + a * 0.15 - ((x % 128 < 3 || y % 128 < 3) ? 0.3 : 0);
    return [k * 92, k * 104, k * 62];
  });
  const x = c.getContext('2d'); x.fillStyle = 'rgba(230,225,200,.75)'; x.font = 'bold 22px monospace';
  x.fillText('MUNIÇÃO', 22, 70); x.fillText('7.62', 30, 196); x.fillText('EB-04', 150, 70); x.fillText('FRÁGIL', 140, 196);
  TEX.military = tex(c);
}
function fabric() {
  const c = cv(256); paint(c, (x, y) => {
    const w = ((x % 4 < 2) ^ (y % 4 < 2)) ? 0.06 : -0.04;
    const k = 0.72 + w + F(fieldA, x * 2, y * 2) * 0.25 + F(fieldC, x * 8, y * 8) * 0.1;
    return [k * 210, k * 200, k * 175];
  });
  TEX.fabric = tex(c);
}
function bark() {
  const c = cv(256); paint(c, (x, y) => {
    const v = vnoise(x / 8, y / 60, 32, 3) * 0.5 + F(fieldC, x * 4, y) * 0.3;
    const k = 0.25 + v * 0.45; return [k * 120, k * 100, k * 85];
  });
  TEX.bark = tex(c);
}

// ---------- Alienígena ----------
function voronoi(n, cells, seed) {
  const rng = new RNG(seed); const pts = [];
  for (let i = 0; i < cells; i++) pts.push([rng.next() * n, rng.next() * n]);
  const d1 = new Float32Array(n * n), d2 = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 1e9, b = 1e9;
    for (const p of pts) {
      let dx = Math.abs(x - p[0]); dx = Math.min(dx, n - dx);
      let dy = Math.abs(y - p[1]); dy = Math.min(dy, n - dy);
      const d = dx * dx + dy * dy;
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    d1[y * n + x] = Math.sqrt(a); d2[y * n + x] = Math.sqrt(b);
  }
  return { d1, d2 };
}
function alien() {
  const n = 256; const { d1, d2 } = voronoi(n, 70, 91);
  const c = cv(n), e = cv(n);
  const h = new Float32Array(n * n);
  paint(c, (x, y) => {
    const i = y * n + x; const edge = clamp((d2[i] - d1[i]) / 6, 0, 1);
    const f = F(fieldC, x * 4, y * 4);
    const k = 0.35 + edge * 0.45 + f * 0.2;
    h[i] = edge * 0.8 + f * 0.2;
    return [k * 95, k * 70, k * 110];
  });
  paint(e, (x, y) => {
    const i = y * n + x; const edge = clamp(1 - (d2[i] - d1[i]) / 2.2, 0, 1);
    const pulse = F(fieldB, x * 2, y * 2);
    const v = edge * edge * clamp(pulse * 1.8 - 0.4, 0, 1);
    return [v * 80, v * 255, v * 220];
  });
  TEX.alien = tex(c); TEX.alienE = tex(e); TEX.alienN = normalFromHeight(h, n, 3.5);
}
function hull() {
  const rng = new RNG(93);
  const c = cv(S), x = c.getContext('2d'); const e = cv(S), ex = e.getContext('2d');
  const hc = cv(S), hx = hc.getContext('2d');
  x.fillStyle = '#3a3d44'; x.fillRect(0, 0, S, S); ex.fillStyle = '#000'; ex.fillRect(0, 0, S, S); hx.fillStyle = '#888'; hx.fillRect(0, 0, S, S);
  const panel = (px, py, pw, ph, depth) => {
    if (pw < 24 || ph < 24 || depth > 4 || (depth > 1 && rng.chance(0.3))) {
      const v = rng.range(-14, 14);
      x.fillStyle = `rgb(${54 + v},${58 + v},${66 + v})`; x.fillRect(px + 1, py + 1, pw - 2, ph - 2);
      hx.fillStyle = `rgb(${150 + v * 3},${150 + v * 3},${150 + v * 3})`; hx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
      if (rng.chance(0.12)) { ex.fillStyle = rng.chance(0.7) ? '#3ff2d0' : '#b64cff'; ex.fillRect(px + 3, py + ph / 2 - 1, pw - 6, 2); }
      if (rng.chance(0.2)) { x.fillStyle = '#25272c'; for (let k = 0; k < 3; k++) x.fillRect(px + 5 + k * 7, py + 5, 4, 4); }
      return;
    }
    if (rng.chance(0.5)) { const s = rng.range(0.3, 0.7) * pw; panel(px, py, s, ph, depth + 1); panel(px + s, py, pw - s, ph, depth + 1); }
    else { const s = rng.range(0.3, 0.7) * ph; panel(px, py, pw, s, depth + 1); panel(px, py + s, pw, ph - s, depth + 1); }
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) panel(i * 128, j * 128, 128, 128, 0);
  grime(c, 0.2, 1, fieldB);
  TEX.hull = tex(c); TEX.hullE = tex(e); TEX.hullN = normalFromHeight(heightFromCanvas(hc), S, 2);
}

// ---------- Decalques (com transparência) ----------
function radialDecal(n, fn) { const c = cv(n); paint(c, (x, y) => { const dx = (x + 0.5) / n * 2 - 1, dy = (y + 0.5) / n * 2 - 1; return fn(Math.hypot(dx, dy), Math.atan2(dy, dx), x, y); }); return c; }
function decals() {
  TEX.scorch = tex(radialDecal(256, (r, a, x, y) => {
    const nn = F(fieldA, x * 2, y * 2); const edge = 0.75 + (nn - 0.5) * 0.5;
    const al = clamp((edge - r) / 0.35, 0, 1);
    return [12, 10, 8, al * 235];
  }), { repeat: false });
  TEX.crater = tex(radialDecal(256, (r, a, x, y) => {
    const nn = F(fieldA, x * 2, y * 2);
    const ray = Math.pow(Math.abs(Math.sin(a * 9 + nn * 4)), 8) * clamp(1 - r, 0, 1);
    const al = clamp((0.9 + (nn - 0.5) * 0.3 - r) / 0.3, 0, 1);
    const center = clamp(1 - r / 0.45, 0, 1);
    const k = 25 - center * 18 + ray * 20;
    return [k, k * 0.9, k * 0.8, Math.max(al, ray) * 245];
  }), { repeat: false });
  TEX.bullet = tex(radialDecal(64, (r) => {
    const a = r < 0.22 ? 1 : r < 0.5 ? (0.5 - r) * 2.5 : 0;
    const k = r < 0.22 ? 5 : 70;
    return [k, k, k, a * 255];
  }), { repeat: false });
  TEX.ichor = tex(radialDecal(128, (r, a, x, y) => {
    const nn = F(fieldB, x * 4, y * 4); const blob = 0.55 + (nn - 0.5) * 0.9 + Math.sin(a * 7) * 0.08;
    const al = clamp((blob - r) / 0.12, 0, 1);
    return [40, 230, 190, al * 220];
  }), { repeat: false });
  TEX.blood = TEX.ichor;
  TEX.hole = tex(radialDecal(256, (r, a, x, y) => {
    const nn = F(fieldA, x * 2, y * 2); const edge = 0.62 + (nn - 0.5) * 0.45 + Math.sin(a * 5) * 0.06;
    if (r < edge * 0.78) return [6, 6, 7, 255];
    if (r < edge) { const k = 70 + nn * 60; return [k, k * 0.97, k * 0.93, 255]; }
    const al = clamp((edge + 0.25 - r) / 0.25, 0, 1);
    return [20, 18, 16, al * 170];
  }), { repeat: false });
  TEX.soot = tex(radialDecal(128, (r, a, x, y) => {
    const v = (y / 128); const hor = 1 - Math.abs((x / 128) * 2 - 1);
    const al = clamp(hor * 1.4 - 0.2, 0, 1) * clamp(v * 1.3, 0, 1) * (0.6 + F(fieldA, x * 4, y * 4) * 0.6);
    return [10, 9, 8, al * 210];
  }), { repeat: false });
  { // Rachaduras (linhas quebradas que se ramificam)
    const c = cv(256, 256); const x = c.getContext('2d'); let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const crack = (px, py, ang, len, w, depth) => {
      x.beginPath(); x.moveTo(px, py); const pts = [[px, py]];
      for (let i = 0; i < len; i += 6) { ang += (R() - 0.5) * 0.9; px += Math.cos(ang) * 6; py += Math.sin(ang) * 6; x.lineTo(px, py); pts.push([px, py]); if (depth < 3 && R() < 0.12) crack(px, py, ang + (R() < 0.5 ? 1 : -1) * (0.6 + R()), len * 0.45, w * 0.6, depth + 1); }
      x.strokeStyle = 'rgba(200,190,175,.35)'; x.lineWidth = w + 2; x.stroke(); x.strokeStyle = 'rgba(12,10,9,.95)'; x.lineWidth = w; x.stroke();
    };
    for (let k = 0; k < 3; k++) crack(128, 128, R() * 6.28, 120, 3.2, 0);
    TEX.crack = tex(c, { repeat: false });
  }
  TEX.creep = tex(radialDecal(256, (r, a, x, y) => {
    const nn = F(fieldA, x * 2, y * 2), f = F(fieldC, x * 4, y * 4);
    const al = clamp((0.8 + (nn - 0.5) * 0.6 - r) / 0.25, 0, 1);
    const vein = Math.pow(1 - Math.abs(F(fieldB, x * 2, y * 2) - 0.5) * 2, 18);
    return [30 + vein * 30, 14 + vein * 200, 40 + vein * 170, al * (200 + f * 55)];
  }), { repeat: false });
  // Faixa de pedestres
  const cw = cv(256, 64); const cx = cw.getContext('2d');
  for (let i = 0; i < 7; i++) { cx.fillStyle = 'rgba(225,222,210,.85)'; cx.fillRect(10 + i * 35, 4, 20, 56); }
  grime(cw, 0.2, 2, fieldC);
  const id = cx.getImageData(0, 0, 256, 64); for (let i = 0; i < id.data.length; i += 4) { const p = i / 4, X = p % 256, Y = (p / 256) | 0; if (F(fieldC, X * 3, Y * 3) < 0.36) id.data[i + 3] = 0; } cx.putImageData(id, 0, 0);
  TEX.crosswalk = tex(cw, { repeat: false });
}

// ---------- Partículas ----------
function particles() {
  TEX.puff = tex(radialDecal(128, (r, a, x, y) => {
    const nn = F(fieldA, x * 4, y * 4);
    const al = clamp(1 - r / (0.75 + (nn - 0.5) * 0.5), 0, 1); return [255, 255, 255, al * al * 255];
  }), { repeat: false, srgb: false });
  TEX.glow = tex(radialDecal(64, (r) => { const al = clamp(1 - r, 0, 1); return [255, 255, 255, al * al * al * 255]; }), { repeat: false, srgb: false });
  TEX.spark = tex(radialDecal(32, (r) => { const al = clamp(1 - r * 1.2, 0, 1); return [255, 255, 255, al * 255]; }), { repeat: false, srgb: false });
  // Ruído RGBA linear para shaders (fogo, nuvens, energia, água)
  const n = 256; const c = cv(n); paint(c, (x, y) => [F(fieldA, x * 2, y * 2) * 255, F(fieldB, x * 2, y * 2) * 255, F(fieldC, x * 2, y * 2) * 255, F(fieldA, x * 4 + 77, y * 4 + 31) * 255]);
  TEX.noise = tex(c, { srgb: false });
}

// ---------- Ícone de radar/minimapa e outros ----------
// Quitina do Ceifador: placas com rachaduras e estrias longitudinais (casca queimada)
function chitin() {
  const n = 256; const { d1, d2 } = voronoi(n, 46, 133);
  const c = cv(n), e = cv(n); const h = new Float32Array(n * n);
  paint(c, (x, y) => {
    const i = y * n + x; const crack = clamp((d2[i] - d1[i]) / 3.2, 0, 1);
    const ridge = F(fieldA, x * 0.6, y * 5) ; const fine = F(fieldC, x * 6, y * 3); const blot = F(fieldB, x * 1.5, y * 1.5);
    const str = 0.5 + 0.5 * Math.sin(x * 0.13 + y * 0.09 + ridge * 4) * 0.35;
    h[i] = crack * 0.55 + str * 0.25 + fine * 0.2;
    const k = (0.28 + crack * 0.42 + str * 0.18 + fine * 0.14) * (0.75 + blot * 0.5);
    const burn = clamp(blot * 1.6 - 0.7, 0, 1);
    return [k * (150 - burn * 75), k * (132 - burn * 70), k * (112 - burn * 62)];
  });
  paint(e, (x, y) => { const i = y * n + x; const v = clamp(1 - (d2[i] - d1[i]) / 1.6, 0, 1); return [v * 255, v * 110, v * 20]; });
  TEX.chitin = tex(c); TEX.chitinE = tex(e); TEX.chitinN = normalFromHeight(h, n, 6);
}
// Pele orgânica: escamas pequenas com sulcos escuros, poros, manchas e veias (sem veios de madeira)
function flesh() {
  const n = 256; const { d1, d2 } = voronoi(n, 230, 911); const V = voronoi(n, 26, 377);
  const c = cv(n), e = cv(n); const h = new Float32Array(n * n);
  paint(c, (x, y) => {
    const i = y * n + x;
    const edge = clamp((d2[i] - d1[i]) / 2.2, 0, 1); // 0 no sulco entre escamas
    const dome = clamp(1 - d1[i] / 9, 0, 1);
    const w = F(fieldB, x * 0.7, y * 0.7); const mott = F(fieldA, x * 0.9, y * 0.9); const pore = F(fieldC, x * 5, y * 5);
    const vein = Math.pow(clamp(1 - (V.d2[i] - V.d1[i] + (w - 0.5) * 6) / 2.5, 0, 1), 2);
    h[i] = edge * 0.45 + dome * 0.35 + pore * 0.12 - vein * 0.25;
    const k = (0.66 + edge * 0.16 + dome * 0.1 + pore * 0.08) * (0.74 + mott * 0.46) * (1 - vein * 0.35);
    return [k * (205 + vein * 20), k * (192 - vein * 30), k * (186 - vein * 25)];
  });
  paint(e, (x, y) => { const i = y * n + x; const w = F(fieldB, x * 0.7, y * 0.7); const v = Math.pow(clamp(1 - (V.d2[i] - V.d1[i] + (w - 0.5) * 6) / 2.5, 0, 1), 3); const spot = clamp(F(fieldC, x * 1.3, y * 1.3) * 3 - 2.2, 0, 1); return [Math.max(v * 0.5, spot) * 255, Math.max(v * 0.5, spot) * 255, Math.max(v * 0.5, spot) * 255]; });
  TEX.flesh = tex(c); TEX.fleshE = tex(e); TEX.fleshN = normalFromHeight(h, n, 3.5); for (const t of [TEX.flesh, TEX.fleshE, TEX.fleshN]) t.repeat.set(3, 3);
}
// Saco ventral: membrana verde translúcida com veias
function sac() {
  const n = 256; const { d1, d2 } = voronoi(n, 110, 177);
  const c = cv(n), e = cv(n); const h = new Float32Array(n * n);
  paint(c, (x, y) => {
    const i = y * n + x; const w = F(fieldB, x * 3, y * 3); const vein = Math.pow(clamp(1 - (d2[i] - d1[i] + (w - 0.5) * 2) / 1.3, 0, 1), 1.5) * (0.5 + w);
    const f = F(fieldC, x * 4, y * 4); h[i] = vein * 0.7 + f * 0.3;
    const k = 0.75 + f * 0.35;
    return [k * (95 - vein * 55), k * (150 - vein * 85), k * (35 - vein * 20)];
  });
  paint(e, (x, y) => {
    const i = y * n + x; const w = F(fieldB, x * 3, y * 3); const vein = Math.pow(clamp(1 - (d2[i] - d1[i] + (w - 0.5) * 2) / 1.3, 0, 1), 1.5) * (0.5 + w);
    const g = (1 - vein) * (0.55 + 0.45 * F(fieldA, x * 2, y * 2));
    return [g * 170, g * 255, g * 40];
  });
  TEX.sac = tex(c); TEX.sacE = tex(e); TEX.sacN = normalFromHeight(h, n, 4);
}
// Folhagem: muitas folhas pequenas recortadas (com transparência), para cartões de folhas nas árvores
function leaves() {
  const n = 512; const c = cv(n); const ctx = c.getContext('2d'); const rng = new RNG(4242);
  ctx.clearRect(0, 0, n, n);
  for (let i = 0; i < 420; i++) {
    const r = Math.hypot(rng.range(-1, 1), rng.range(-1, 1)); const a = rng.range(0, Math.PI * 2); const rr = Math.pow(rng.next(), 0.6) * n * 0.46;
    const x = n / 2 + Math.cos(a) * rr, y = n / 2 + Math.sin(a) * rr; const L = rng.range(16, 30), W = L * rng.range(0.38, 0.5), rot = rng.range(0, Math.PI * 2);
    const g = rng.range(0.75, 1.15) * (0.8 + 0.2 * (1 - rr / (n * 0.46))) * (r > 9 ? 1 : 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = `rgb(${clamp(150 * g, 0, 255) | 0},${clamp(195 * g, 0, 255) | 0},${clamp(110 * g, 0, 255) | 0})`;
    ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, -W, L / 2, 0); ctx.quadraticCurveTo(0, W, -L / 2, 0); ctx.fill();
    ctx.strokeStyle = `rgba(60,80,40,0.55)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke(); // nervura
    ctx.strokeStyle = 'rgba(70,55,35,0.9)'; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(-L / 2 - 5, rng.range(-3, 3)); ctx.stroke(); // talo
    ctx.restore();
  }
  // galhinhos finos ligando as folhas
  ctx.strokeStyle = 'rgba(80,62,42,1)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const a = rng.range(0, Math.PI * 2); ctx.beginPath(); ctx.moveTo(n / 2, n / 2); ctx.quadraticCurveTo(n / 2 + Math.cos(a + 0.4) * 90, n / 2 + Math.sin(a + 0.4) * 90, n / 2 + Math.cos(a) * 200, n / 2 + Math.sin(a) * 200); ctx.stroke(); }
  TEX.leaves = tex(c, { repeat: false }); TEX.leaves.premultiplyAlpha = false;
}
// Aço de arma: oxidado fosco com riscos finos e bordas gastas (mapa de cor e de aspereza)
function gunmetal() {
  const n = 256; const c = cv(n), r = cv(n); const rng = new RNG(77);
  paint(c, (x, y) => { const f = F(fieldC, x * 2, y * 2) * 0.6 + F(fieldA, x, y) * 0.4; const k = 200 + (f - 0.5) * 60; return [k, k, k * 1.02]; });
  paint(r, (x, y) => { const f = F(fieldB, x * 2, y * 2); const k = 150 + (f - 0.5) * 90; return [k, k, k]; });
  const cx = c.getContext('2d'), rx = r.getContext('2d');
  for (let i = 0; i < 160; i++) { const x = rng.range(0, n), y = rng.range(0, n), L = rng.range(6, 40), a = rng.range(-0.3, 0.3) + (rng.chance(0.5) ? 0 : Math.PI / 2);
    for (const [ctx, col] of [[cx, `rgba(255,255,255,${rng.range(0.15, 0.4)})`], [rx, 'rgba(60,60,60,0.6)']]) { ctx.strokeStyle = col; ctx.lineWidth = rng.range(0.5, 1.2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); } }
  TEX.gunmetal = tex(c); TEX.gunrough = tex(r, { srgb: false }); TEX.gunmetal.repeat.set(3, 3); TEX.gunrough.repeat.set(3, 3);
  // polímero com textura pontilhada (normal map)
  const h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = F(fieldC, x * 8, y * 8) * 0.7 + F(fieldC, x * 16 + 99, y * 16) * 0.3;
  TEX.stipple = normalFromHeight(h, n, 4); TEX.stipple.repeat.set(14, 14);
}
// Tijolo à vista (para as partes quebradas dos prédios): fiadas com rejunte, tijolos de tons diferentes, lascados
function brick() {
  const rng = new RNG(71); const n = 512, bw = 64, bh = 24; const c = cv(n), hc = cv(n);
  const ctx = c.getContext('2d'), hx = hc.getContext('2d');
  ctx.fillStyle = '#8a8378'; ctx.fillRect(0, 0, n, n); hx.fillStyle = '#000'; hx.fillRect(0, 0, n, n);
  for (let r = 0; r < n / bh; r++) for (let k = -1; k < n / bw + 1; k++) {
    const ox = (r % 2) * bw / 2, x = k * bw + ox + 2, y = r * bh + 2, w = bw - 4, h = bh - 4;
    const t = rng.range(0, 1); const base = t < 0.15 ? [120, 58, 40] : t < 0.3 ? [150, 85, 60] : t < 0.4 ? [95, 50, 38] : [138, 70, 48];
    const v = rng.range(0.85, 1.12);
    ctx.fillStyle = `rgb(${base[0] * v | 0},${base[1] * v | 0},${base[2] * v | 0})`; ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 18; i++) { ctx.fillStyle = `rgba(${rng.chance(0.5) ? '40,20,12' : '190,130,100'},${rng.range(0.08, 0.22)})`; ctx.fillRect(x + rng.range(0, w), y + rng.range(0, h), rng.range(1, 6), rng.range(1, 3)); }
    if (rng.chance(0.18)) { ctx.fillStyle = 'rgba(70,64,58,.85)'; ctx.beginPath(); const cx = x + rng.range(0, w), cy = y + rng.range(0, h); ctx.arc(cx, cy, rng.range(3, 8), 0, 6.28); ctx.fill(); }
    const hv = 150 + rng.range(-30, 40) | 0; hx.fillStyle = `rgb(${hv},${hv},${hv})`; hx.fillRect(x, y, w, h);
  }
  grime(c, 0.35, 1, fieldA);
  TEX.brick = tex(c); TEX.brickN = normalFromHeight(heightFromCanvas(hc), n, 3.2);
}
// Reboco pintado (casas da serra): textura de massa, manchas de chuva escorrendo e trincas finas
function plaster() {
  const rng = new RNG(73); const c = cv(S);
  paint(c, (x, y) => { const v = 0.86 + F(fieldC, x * 2, y * 2) * 0.12 - F(fieldA, x, y * 0.4) * 0.1 - Math.max(0, F(fieldB, x * 3, y * 0.35) - 0.55) * 0.5; const g = clamp(v, 0, 1) * 245; return [g, g * 0.985, g * 0.96]; });
  const ctx = c.getContext('2d'); cracks(ctx, rng, S, 6, 'rgba(60,55,50,.5)', 0.9);
  for (let i = 0; i < 40; i++) { const x = rng.range(0, S), w = rng.range(4, 20); const g = ctx.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(70,64,55,0.22)'); g.addColorStop(1, 'rgba(70,64,55,0)'); ctx.fillStyle = g; ctx.fillRect(x, 0, w, rng.range(60, 300)); }
  const hc = cv(S); paint(hc, (x, y) => { const v = (F(fieldC, x * 4, y * 4) * 0.6 + F(fieldA, x * 2, y * 2) * 0.4) * 255; return [v, v, v]; });
  TEX.plaster = tex(c); TEX.plasterN = normalFromHeight(heightFromCanvas(hc), S, 1.6);
}
// Telha de barro (capa e canal), em fileiras
function rooftile() {
  const rng = new RNG(79); const n = 256, tw = 32, th = 40; const c = cv(n), hc = cv(n);
  const ctx = c.getContext('2d'), hx = hc.getContext('2d');
  for (let r = 0; r < n / th + 1; r++) for (let k = 0; k < n / tw + 1; k++) {
    const x = k * tw + (r % 2) * tw / 2 - tw / 2, y = r * th - th / 2; const v = rng.range(0.8, 1.1);
    const g = ctx.createLinearGradient(x, 0, x + tw, 0); g.addColorStop(0, `rgb(${110 * v | 0},${48 * v | 0},${30 * v | 0})`); g.addColorStop(0.5, `rgb(${178 * v | 0},${86 * v | 0},${56 * v | 0})`); g.addColorStop(1, `rgb(${105 * v | 0},${45 * v | 0},${28 * v | 0})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, tw, th);
    ctx.fillStyle = 'rgba(30,15,10,.55)'; ctx.fillRect(x, y + th - 4, tw, 4);
    const hg = hx.createLinearGradient(x, 0, x + tw, 0); hg.addColorStop(0, '#222'); hg.addColorStop(0.5, '#eee'); hg.addColorStop(1, '#222'); hx.fillStyle = hg; hx.fillRect(x, y, tw, th);
  }
  grime(c, 0.45, 2, fieldB);
  TEX.rooftile = tex(c); TEX.rooftileN = normalFromHeight(heightFromCanvas(hc), n, 2.5);
}
export function generateTextures(renderer, onStep) {
  maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const steps = [
    () => { fieldA = makeField(1, 8, 5); }, () => { fieldB = makeField(2, 4, 4); }, () => { fieldC = makeField(3, 16, 3); },
    concrete, () => asphalt(true), () => asphalt(false), sidewalk, dirt, grass, scorched,
    () => { TEX.facades = [0, 1, 2, 3, 4].map(facade); }, storefront,
    burnedMetal, corrugated, wood, brick, plaster, rooftile, military, fabric, bark, leaves, gunmetal, alien, chitin, flesh, sac, hull, decals, particles,
  ];
  return steps;
}
