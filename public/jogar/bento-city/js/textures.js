// Texturas do Bento City, desenhadas por código (nada vem de fora do jogo).
// Todas as texturas que se repetem são "sem emenda": o lado direito encaixa no esquerdo e o de cima no de baixo.
// No celular elas saem com metade da resolução (TQ), para pesar menos na memória da placa de vídeo.
import * as THREE from 'three';
import { mulberry32 } from './util.js';

const MOBILE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export const TQ = MOBILE ? 0.5 : 1;
const S = (n) => Math.max(32, Math.round(n * TQ));
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// ---------------------------------------------------------------- ferramentas
function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function pincel(c) { return c.getContext('2d', { willReadFrequently: true }); }
const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const css = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

// Ruído suave que se repete: `periodo` quadradinhos na largura toda, volta ao começo nas bordas.
function camadaRuido(size, periodo, r) {
  const lat = new Float32Array(periodo * periodo);
  for (let i = 0; i < lat.length; i++) lat[i] = r();
  const out = new Float32Array(size * size), cs = size / periodo;
  // as colunas são iguais em todas as linhas: calcula uma vez só
  const C0 = new Int32Array(size), C1 = new Int32Array(size), SX = new Float32Array(size);
  for (let x = 0; x < size; x++) { const gx = x / cs, x0 = Math.floor(gx), fx = gx - x0; C0[x] = x0 % periodo; C1[x] = (x0 + 1) % periodo; SX[x] = fx * fx * (3 - 2 * fx); }
  const topo = new Float32Array(size), base = new Float32Array(size);
  let ultimo = -1;
  for (let y = 0; y < size; y++) {
    const gy = y / cs, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy);
    if (y0 !== ultimo) {
      ultimo = y0;
      const r0 = (y0 % periodo) * periodo, r1 = ((y0 + 1) % periodo) * periodo;
      for (let x = 0; x < size; x++) {
        const a = lat[r0 + C0[x]], b = lat[r0 + C1[x]], c = lat[r1 + C0[x]], d = lat[r1 + C1[x]];
        topo[x] = a + (b - a) * SX[x]; base[x] = c + (d - c) * SX[x];
      }
    }
    const row = y * size;
    for (let x = 0; x < size; x++) out[row + x] = topo[x] + (base[x] - topo[x]) * sy;
  }
  return out;
}
// Várias camadas somadas (detalhe grande + pequeno). Resultado entre 0 e 1.
const ruidos = new Map();
// libera a memória dos ruídos guardados (depois que o mundo foi montado)
export function limparRuidos() { ruidos.clear(); }
export function ruido(size, periodo, oitavas, seed, ganho = 0.5) {
  const key = `${size}|${periodo}|${oitavas}|${seed}|${ganho}`;
  if (ruidos.has(key)) return ruidos.get(key);
  const v = ruidoNovo(size, periodo, oitavas, seed, ganho);
  ruidos.set(key, v);
  return v;
}
function ruidoNovo(size, periodo, oitavas, seed, ganho) {
  const r = mulberry32(seed), out = new Float32Array(size * size);
  let amp = 1, tot = 0, p = periodo;
  for (let o = 0; o < oitavas && p <= size; o++) {
    const l = camadaRuido(size, p, r);
    for (let i = 0; i < out.length; i++) out[i] += l[i] * amp;
    tot += amp; amp *= ganho; p *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
// Células (pedrinhas): devolve para cada pixel a distância até o centro mais perto, a segunda menor e o número da célula.
function celulas(size, n, seed) {
  const r = mulberry32(seed), cell = size / n, pts = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push([(i + 0.15 + r() * 0.7) * cell, (j + 0.15 + r() * 0.7) * cell]);
  const d1 = new Float32Array(size * size), d2 = new Float32Array(size * size), id = new Int32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const ci = Math.floor(x / cell), cj = Math.floor(y / cell);
    let a = 1e9, b = 1e9, ia = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = (ci + di + n) % n, jj = (cj + dj + n) % n, p = pts[jj * n + ii];
      const px = p[0] + (ci + di - ii) * cell, py = p[1] + (cj + dj - jj) * cell;
      const d = Math.hypot(px - x, py - y);
      if (d < a) { b = a; a = d; ia = jj * n + ii; } else if (d < b) b = d;
    }
    const k = y * size + x; d1[k] = a; d2[k] = b; id[k] = ia;
  }
  return { d1, d2, id, cell };
}
// Mapa de relevo (normal map) a partir de uma altura que se repete.
function relevo(h, size, forca) {
  const c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
  for (let y = 0; y < size; y++) {
    const yu = ((y - 1 + size) % size) * size, yd = ((y + 1) % size) * size, row = y * size;
    for (let x = 0; x < size; x++) {
      const xl = (x - 1 + size) % size, xr = (x + 1) % size;
      const nx = -(h[row + xr] - h[row + xl]) * forca, ny = (h[yd + x] - h[yu + x]) * forca;
      const l = Math.hypot(nx, ny, 1), i = (row + x) * 4;
      d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}
// Lê a luminância de uma tela (0..1), para virar altura.
function alturaDe(c) {
  const d = pincel(c).getImageData(0, 0, c.width, c.height).data, out = new Float32Array(c.width * c.height);
  for (let i = 0; i < out.length; i++) out[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  return out;
}
// Multiplica a tela por um ruído (sujeira, manchas), sem criar emenda.
function sujar(c, quanto, periodo, seed, oitavas = 4) {
  const w = c.width, h = c.height, N = Math.max(w, h), g = pincel(c), im = g.getImageData(0, 0, w, h), d = im.data, n = ruido(N, periodo, oitavas, 900 + (seed % 3));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = 1 + (n[y * N + x] - 0.5) * quanto;
    d[i * 4] = clamp255(d[i * 4] * k); d[i * 4 + 1] = clamp255(d[i * 4 + 1] * k); d[i * 4 + 2] = clamp255(d[i * 4 + 2] * k);
  }
  g.putImageData(im, 0, 0);
}
// Desenha algo repetido nas bordas (para não cortar no encaixe).
function emVolta(w, h, x, y, raio, fn) {
  for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
    const X = x + ox, Y = y + oy;
    if (X + raio < 0 || X - raio > w || Y + raio < 0 || Y - raio > h) continue;
    fn(X, Y);
  }
}
function textura(c, { cor = true, repete = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}
const linear = (c) => textura(c, { cor: false });

// ---------------------------------------------------------------- céu (para reflexos)
export function ceuReflexo(tipo = 'dia') {
  return once('ceu-' + tipo, () => {
    const w = 256, h = 128, c = tela(w, h), g = pincel(c);
    const cores = {
      dia: ['#3f86d9', '#9ccdf4', '#e8f4ff', '#a8b49a', '#5f6e4c'],
      lua: ['#000000', '#05070d', '#1a1c22', '#56575c', '#3c3d41'],
      caverna: ['#120a24', '#2b1d4d', '#4b3a74', '#2d2537', '#18131f'],
    }[tipo];
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, cores[0]); gr.addColorStop(0.38, cores[1]); gr.addColorStop(0.5, cores[2]); gr.addColorStop(0.53, cores[3]); gr.addColorStop(1, cores[4]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (tipo === 'dia') {
      // prédios e morros longe no horizonte deixam o reflexo das janelas mais real
      const r = mulberry32(7);
      for (let x = 0; x < w; x += 2 + r() * 5) { const bh = 3 + r() * 12; g.fillStyle = css(120 + r() * 40, 130 + r() * 40, 150 + r() * 40, 0.9); g.fillRect(x, h * 0.5 - bh, 3 + r() * 6, bh); }
      g.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(r() * w, 8 + r() * 40, 10 + r() * 22, 3 + r() * 5, 0, 0, 7); g.fill(); }
      const sol = g.createRadialGradient(170, 30, 0, 170, 30, 30);
      sol.addColorStop(0, 'rgba(255,250,230,1)'); sol.addColorStop(1, 'rgba(255,250,230,0)');
      g.fillStyle = sol; g.fillRect(130, 0, 80, 70);
    }
    if (tipo === 'caverna') {
      const r = mulberry32(9);
      for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,220,255,0.8)' : 'rgba(255,90,220,0.7)'; g.fillRect(r() * w, r() * h * 0.55, 1.5, 1.5); }
    }
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
}

// ---------------------------------------------------------------- asfalto e ruas
const PX_ROAD = (size) => size / 74; // pixels por metro no ladrilho de rua (um quarteirão = 74 m)

function asfaltoPixels(d, size, base, seed, varia = 0.22) {
  const n = ruido(size, 4, 5, seed), m = ruido(size, 32, 2, seed + 1), r = mulberry32(seed + 2);
  for (let i = 0; i < size * size; i++) {
    let k = 0.86 + n[i] * varia + (m[i] - 0.5) * 0.12;
    const s = r();
    if (s < 0.035) k += 0.22 * r(); else if (s < 0.06) k -= 0.18 * r();
    d[i * 4] = clamp255(base[0] * k); d[i * 4 + 1] = clamp255(base[1] * k); d[i * 4 + 2] = clamp255(base[2] * k); d[i * 4 + 3] = 255;
  }
}
// Grão fininho do asfalto (relevo), repetido várias vezes por quarteirão.
export function graoAsfalto() {
  return once('grao-asfalto', () => {
    const size = S(256), n = ruido(size, 8, 5, 31), r = mulberry32(32);
    for (let i = 0; i < n.length; i++) if (r() < 0.12) n[i] += (r() - 0.3) * 0.5;
    const t = linear(relevo(n, size, 2.2));
    return t;
  });
}
// Um quarteirão de rua: asfalto com remendos, rachaduras, faixa amarela, faixas de pedestre, bueiros e sarjeta.
// As bordas do ladrilho são o meio das ruas; os cantos são os cruzamentos.
export function ladrilhoRua(estilo = 'bento') {
  return once('rua-' + estilo, () => {
    const size = S(1024), px = PX_ROAD(size), c = tela(size, size), g = pincel(c);
    const sub = estilo === 'sub';
    const base = sub ? [44, 48, 58] : estilo === 'queres' ? [62, 60, 60] : [58, 61, 67];
    const im = g.createImageData(size, size);
    asfaltoPixels(im.data, size, base, 301);
    g.putImageData(im, 0, 0);
    const r = mulberry32(sub ? 77 : estilo === 'queres' ? 66 : 55);
    const road = 7 * px, W = size;
    // marcas de pneu (mais escuras e lisas no meio de cada faixa)
    for (const e of [0, W]) for (const s of [-1, 1]) for (const t of [-0.8, 0.8]) {
      const p = e + s * (3.5 + t) * px;
      g.fillStyle = 'rgba(20,20,24,0.10)';
      g.fillRect(p - 0.35 * px, 0, 0.7 * px, W); g.fillRect(0, p - 0.35 * px, W, 0.7 * px);
    }
    // remendos de asfalto
    for (let k = 0; k < 5; k++) {
      const along = road + r() * (W - 2 * road - 6 * px), across = (r() - 0.5) * 10 * px, len = (2 + r() * 5) * px, wid = (1.2 + r() * 2.2) * px;
      const horiz = r() < 0.5, tone = r() < 0.5 ? 'rgba(15,15,18,0.22)' : 'rgba(120,120,125,0.16)';
      const [x, y, w, h] = horiz ? [along, across, len, wid] : [across, along, wid, len];
      emVolta(W, W, x + w / 2, y + h / 2, Math.max(w, h), (X, Y) => { g.fillStyle = tone; g.fillRect(X - w / 2, Y - h / 2, w, h); g.strokeStyle = 'rgba(10,10,12,0.35)'; g.lineWidth = 1; g.strokeRect(X - w / 2, Y - h / 2, w, h); });
    }
    // rachaduras finas
    g.lineCap = 'round';
    for (let k = 0; k < 14; k++) {
      const horiz = r() < 0.5;
      let a = road + r() * (W - 2 * road), b = (r() - 0.5) * 12 * px, ang = r() * Math.PI * 2;
      const pts = [];
      for (let s = 0; s < 18; s++) { ang += (r() - 0.5) * 1.1; a += Math.cos(ang) * 0.35 * px; b += Math.sin(ang) * 0.35 * px; pts.push(horiz ? [a, b] : [b, a]); }
      emVolta(W, W, pts[0][0], pts[0][1], 8 * px, (X, Y) => {
        const dx = X - pts[0][0], dy = Y - pts[0][1];
        g.strokeStyle = 'rgba(12,12,14,0.55)'; g.lineWidth = Math.max(1, px * 0.06);
        g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke();
      });
    }
    // manchas de óleo
    for (let k = 0; k < 8; k++) {
      const horiz = r() < 0.5, along = road + r() * (W - 2 * road), side = (r() < 0.5 ? -1 : 1) * 3.5 * px;
      const x = horiz ? along : side, y = horiz ? side : along, rad = (0.4 + r() * 0.9) * px;
      emVolta(W, W, x, y, rad, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, rad); gr.addColorStop(0, 'rgba(8,8,10,0.28)'); gr.addColorStop(1, 'rgba(8,8,10,0)'); g.fillStyle = gr; g.fillRect(X - rad, Y - rad, rad * 2, rad * 2); });
    }
    // sarjeta: faixa de concreto junto da calçada
    g.fillStyle = sub ? 'rgba(90,100,120,0.55)' : 'rgba(150,150,145,0.55)';
    for (const e of [road - 0.45 * px, W - road]) { g.fillRect(e, road - 0.45 * px, 0.45 * px, W - 2 * road + 0.9 * px); g.fillRect(road - 0.45 * px, e, W - 2 * road + 0.9 * px, 0.45 * px); }
    // marcas pintadas, com desgaste
    const tinta = (cor) => { g.fillStyle = cor; };
    const lineY = sub ? 'rgba(60,240,255,0.95)' : 'rgba(242,201,76,0.95)';
    const traco = 3 * px, vao = 3 * px, larg = 0.16 * px;
    for (let p = road + 1.5 * px; p + traco < W - road - 1.5 * px; p += traco + vao) {
      tinta(lineY);
      for (const e of [0, W]) { g.fillRect(p, e - larg, traco, larg * 2); g.fillRect(e - larg, p, larg * 2, traco); }
    }
    // faixas de pedestre perto de cada cruzamento
    tinta(sub ? 'rgba(170,230,255,0.85)' : 'rgba(240,240,236,0.92)');
    const zebra = (x0, y0, horiz) => {
      for (let k = -6.5; k < 6.5; k += 1.0) {
        const a = k * px, w = 3.2 * px, h = 0.5 * px;
        if (horiz) emVolta(W, W, x0 + w / 2, y0 + a + h / 2, w, (X, Y) => g.fillRect(X - w / 2, Y - h / 2, w, h));
        else emVolta(W, W, x0 + a + h / 2, y0 + w / 2, w, (X, Y) => g.fillRect(X - h / 2, Y - w / 2, h, w));
      }
    };
    zebra(road + 0.6 * px, 0, true); zebra(W - road - 3.8 * px, 0, true);
    zebra(0, road + 0.6 * px, false); zebra(0, W - road - 3.8 * px, false);
    // linha de parada antes de cada faixa de pedestre
    tinta(sub ? 'rgba(170,230,255,0.85)' : 'rgba(240,240,236,0.9)');
    for (const [x, y, w, h] of [[road + 4.2 * px, 0.25 * px, 0.35 * px, 6.4 * px], [W - road - 4.55 * px, -6.65 * px, 0.35 * px, 6.4 * px],
      [-6.65 * px, road + 4.2 * px, 6.4 * px, 0.35 * px], [0.25 * px, W - road - 4.55 * px, 6.4 * px, 0.35 * px]]) emVolta(W, W, x + w / 2, y + h / 2, 7 * px, (X, Y) => g.fillRect(X - w / 2, Y - h / 2, w, h));
    // desgaste da tinta: pontinhos de asfalto por cima das marcas
    const im2 = g.getImageData(0, 0, W, W), d2 = im2.data, gasto = ruido(W, 64, 3, 909), r2 = mulberry32(910);
    for (let i = 0; i < W * W; i++) {
      const R = d2[i * 4], G = d2[i * 4 + 1], B = d2[i * 4 + 2];
      if (R + G + B > 330 && (gasto[i] < 0.38 || r2() < 0.08)) { const k = 0.55 + r2() * 0.2; d2[i * 4] = R * k; d2[i * 4 + 1] = G * k; d2[i * 4 + 2] = B * k; }
    }
    g.putImageData(im2, 0, 0);
    // bueiros e grelhas
    const bueiro = (x, y, rad) => emVolta(W, W, x, y, rad + 2, (X, Y) => {
      g.fillStyle = sub ? '#2a3140' : '#2b2b2b'; g.beginPath(); g.arc(X, Y, rad, 0, 7); g.fill();
      g.strokeStyle = sub ? '#6b7a95' : '#5a5a58'; g.lineWidth = Math.max(1, rad * 0.12); g.beginPath(); g.arc(X, Y, rad * 0.92, 0, 7); g.stroke();
      g.lineWidth = Math.max(1, rad * 0.07);
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(X - rad * 0.7, Y + k * rad * 0.28); g.lineTo(X + rad * 0.7, Y + k * rad * 0.28); g.stroke(); }
    });
    bueiro(W * 0.5, 2.2 * px, 0.42 * px); bueiro(2.2 * px, W * 0.27, 0.42 * px);
    g.fillStyle = '#1d1d1f';
    for (const [x, y, w, h] of [[W * 0.35, road - 1.0 * px, 0.9 * px, 0.45 * px], [W - road + 0.55 * px, W * 0.66, 0.45 * px, 0.9 * px]]) {
      g.fillRect(x, y, w, h); g.strokeStyle = '#555'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x + (w > h ? k * w / 5 : 0), y + (w > h ? 0 : k * h / 5)); g.lineTo(x + (w > h ? k * w / 5 : w), y + (w > h ? h : k * h / 5)); g.stroke(); }
    }
    sujar(c, 0.12, 8, 911, 3);
    return textura(c);
  });
}

// Pista do aeroporto: asfalto escuro com marcas de pneu e faixas.
export function pistaAeroporto() {
  return once('pista', () => {
    const w = S(128), h = S(1024), c = tela(w, h), g = pincel(c);
    const big = tela(h, h), bg = pincel(big), im = bg.createImageData(h, h);
    asfaltoPixels(im.data, h, [46, 49, 54], 707, 0.18); bg.putImageData(im, 0, 0);
    g.drawImage(big, 0, 0, w, h, 0, 0, w, h);
    const r = mulberry32(708);
    g.fillStyle = 'rgba(10,10,12,0.25)';
    for (let k = 0; k < 40; k++) { const x = w * (0.3 + r() * 0.4), y = r() * h; g.fillRect(x, y, 2 + r() * 3, 30 + r() * 120); }
    g.fillStyle = 'rgba(245,245,240,0.95)';
    for (let y = h * 0.02; y < h; y += h / 8) g.fillRect(w / 2 - w * 0.03, y, w * 0.06, h / 16);
    g.fillRect(w * 0.04, 0, w * 0.035, h); g.fillRect(w * 0.925, 0, w * 0.035, h);
    sujar(c, 0.1, 4, 709, 3);
    const t = textura(c); return t;
  });
}

// ---------------------------------------------------------------- calçadas e pisos
// Calçada de placas de concreto (4 m x 4 m por repetição).
export function calcada(estilo = 'concreto') {
  return once('calcada-' + estilo, () => {
    const size = S(512), c = tela(size, size), g = pincel(c), r = mulberry32(estilo.length * 31 + 5);
    const hc = tela(size, size), hg = pincel(hc);
    if (estilo === 'concreto' || estilo === 'metal') {
      const n = 4, p = size / n, junta = Math.max(2, size / 200);
      const base = estilo === 'metal' ? [88, 96, 110] : [192, 190, 184];
      hg.fillStyle = '#000'; hg.fillRect(0, 0, size, size);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = 0.92 + r() * 0.14;
        g.fillStyle = css(base[0] * k, base[1] * k, base[2] * k); g.fillRect(i * p, j * p, p, p);
        hg.fillStyle = '#c8c8c8'; hg.fillRect(i * p + junta, j * p + junta, p - 2 * junta, p - 2 * junta);
        if (estilo === 'metal') {
          g.fillStyle = 'rgba(30,36,48,0.6)';
          for (const [a, b] of [[0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) { g.beginPath(); g.arc(i * p + a * p, j * p + b * p, p * 0.025, 0, 7); g.fill(); }
          g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1;
          for (let q = 0.2; q < 0.85; q += 0.08) { g.beginPath(); g.moveTo(i * p + p * 0.2, j * p + q * p); g.lineTo(i * p + p * 0.8, j * p + q * p); g.stroke(); }
        }
      }
      g.fillStyle = estilo === 'metal' ? '#2b3140' : '#8f8c86';
      for (let k = 0; k <= n; k++) { g.fillRect(k * p - junta / 2, 0, junta, size); g.fillRect(0, k * p - junta / 2, size, junta); }
      // rachaduras e manchas
      g.strokeStyle = 'rgba(70,68,64,0.5)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { let x = r() * size, y = r() * size; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 18 * TQ; y += (r() - 0.5) * 18 * TQ; g.lineTo(x, y); } g.stroke(); }
      for (let k = 0; k < 6; k++) { const x = r() * size, y = r() * size, rad = (4 + r() * 14) * TQ; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(60,55,50,0.18)'); gr.addColorStop(1, 'rgba(60,55,50,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    } else if (estilo === 'tijolo') {
      // tijolinhos vermelhos em trama de cesto: cada quadrado tem 2 tijolos, alternando deitado e em pé
      const q = size / 8, junta = Math.max(1.5, size / 300);
      g.fillStyle = '#7a5a4a'; g.fillRect(0, 0, size, size); hg.fillStyle = '#000'; hg.fillRect(0, 0, size, size);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const deitado = (i + j) % 2 === 0;
        for (let b = 0; b < 2; b++) {
          const k = 0.82 + r() * 0.28, x = i * q + (deitado ? 0 : b * q / 2), y = j * q + (deitado ? b * q / 2 : 0), w = deitado ? q : q / 2, h = deitado ? q / 2 : q;
          g.fillStyle = css(176 * k, 82 * k, 60 * k); g.fillRect(x + junta, y + junta, w - 2 * junta, h - 2 * junta);
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + junta, y + junta, w - 2 * junta, Math.max(1, junta));
          hg.fillStyle = '#d0d0d0'; hg.fillRect(x + junta, y + junta, w - 2 * junta, h - 2 * junta);
        }
      }
    } else if (estilo === 'portuguesa') {
      // pedra portuguesa com ondas pretas e brancas (como no calçadão de Copacabana)
      const NC = Math.round(64 * TQ), cel = celulas(size, NC, 4242), im = g.createImageData(size, size), d = im.data;
      const him = hg.createImageData(size, size), hd = him.data;
      const banda = size / 8, r3 = mulberry32(5);
      const tom = Array.from({ length: NC * NC }, () => 0.85 + r3() * 0.25);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const k = y * size + x, id = cel.id[k];
        const cx = (id % NC + 0.5) * cel.cell, cy = (Math.floor(id / NC) + 0.5) * cel.cell;
        const onda = Math.floor((cy + Math.sin(cx / size * Math.PI * 2 * 2) * banda * 0.9) / banda);
        const preta = ((onda % 2) + 2) % 2 === 1;
        const borda = cel.d2[k] - cel.d1[k] < 1.6;
        const t = tom[id % tom.length];
        const v = borda ? 70 : preta ? 48 * t : 226 * t;
        d[k * 4] = v; d[k * 4 + 1] = v * (preta ? 1 : 0.985); d[k * 4 + 2] = v * (preta ? 1.02 : 0.95); d[k * 4 + 3] = 255;
        const hh = borda ? 0 : 180 + 60 * Math.min(1, (cel.d2[k] - cel.d1[k]) / 6);
        hd[k * 4] = hd[k * 4 + 1] = hd[k * 4 + 2] = hh; hd[k * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0); hg.putImageData(him, 0, 0);
    }
    if (estilo !== 'portuguesa') sujar(c, 0.12, 8, 515, 3);
    const t = textura(c);
    t.userData = { normal: linear(relevo(alturaDe(hc), size, estilo === 'portuguesa' ? 1.6 : 3)) };
    return t;
  });
}

// Grama com folhinhas, trevos, florzinhas e terra (8 m x 8 m por repetição).
export function grama(tipo = 'verde') {
  return once('grama-' + tipo, () => {
    const size = S(512), c = tela(size, size), g = pincel(c), r = mulberry32(tipo === 'seca' ? 12 : 11);
    const im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 6, 101), m = ruido(size, 2, 3, 102);
    const A = tipo === 'seca' ? [126, 140, 66] : tipo === 'campo' ? [92, 150, 60] : [78, 142, 52];
    const B = tipo === 'seca' ? [160, 158, 88] : tipo === 'campo' ? [122, 166, 72] : [104, 168, 66];
    for (let i = 0; i < size * size; i++) {
      const t = n[i] * 0.7 + m[i] * 0.3, k = 0.82 + n[i] * 0.3;
      d[i * 4] = (A[0] + (B[0] - A[0]) * t) * k; d[i * 4 + 1] = (A[1] + (B[1] - A[1]) * t) * k; d[i * 4 + 2] = (A[2] + (B[2] - A[2]) * t) * k; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // folhinhas
    const folhas = Math.round(9000 * TQ * TQ * 4);
    for (let k = 0; k < folhas; k++) {
      const x = r() * size, y = r() * size, a = -Math.PI / 2 + (r() - 0.5) * 1.6, l = (2 + r() * 4) * TQ * 1.4;
      const v = r(), cl = v < 0.5 ? [50, 105, 36] : v < 0.85 ? [118, 178, 78] : [150, 190, 96];
      g.strokeStyle = css(cl[0], cl[1], cl[2], 0.55); g.lineWidth = Math.max(0.8, TQ * 1.1);
      emVolta(size, size, x, y, l + 1, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); });
    }
    // trevos
    for (let k = 0; k < 60 * TQ * 2; k++) {
      const x = r() * size, y = r() * size, rr = (1.6 + r()) * TQ * 1.5;
      g.fillStyle = 'rgba(46,110,40,0.75)';
      emVolta(size, size, x, y, rr * 3, (X, Y) => { for (let q = 0; q < 3; q++) { const a = q * 2.1; g.beginPath(); g.arc(X + Math.cos(a) * rr, Y + Math.sin(a) * rr, rr, 0, 7); g.fill(); } });
    }
    // terra aparecendo
    for (let k = 0; k < 18; k++) {
      const x = r() * size, y = r() * size, rr = (3 + r() * 9) * TQ * 1.5;
      emVolta(size, size, x, y, rr, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, rr); gr.addColorStop(0, 'rgba(120,96,60,0.35)'); gr.addColorStop(1, 'rgba(120,96,60,0)'); g.fillStyle = gr; g.fillRect(X - rr, Y - rr, rr * 2, rr * 2); });
    }
    // florzinhas
    if (tipo !== 'seca') for (let k = 0; k < 140 * TQ * 2; k++) {
      const x = r() * size, y = r() * size, cor = ['#fff8e1', '#ffeb3b', '#e1bee7', '#ffffff'][Math.floor(r() * 4)];
      g.fillStyle = cor; emVolta(size, size, x, y, 3, (X, Y) => { g.fillRect(X, Y, Math.max(1.2, 2 * TQ), Math.max(1.2, 2 * TQ)); });
    }
    const t = textura(c);
    t.userData = { normal: linear(relevo(alturaDe(c), size, 1.2)) };
    return t;
  });
}

// Areia da praia com marolinhas e conchinhas (8 m x 8 m).
export function areia() {
  return once('areia', () => {
    const size = S(512), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 8, 6, 201), w = ruido(size, 4, 3, 202), h = new Float32Array(size * size), r = mulberry32(203);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const onda = Math.sin((y / size * 18 + w[i] * 3.2) * Math.PI * 2) * 0.5 + 0.5;
      const k = 0.88 + n[i] * 0.16 + onda * 0.06 + (r() - 0.5) * 0.08;
      h[i] = onda * 0.6 + n[i] * 0.4;
      d[i * 4] = clamp255(238 * k); d[i * 4 + 1] = clamp255(214 * k); d[i * 4 + 2] = clamp255(158 * k); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < 90 * TQ; k++) { g.fillStyle = r() < 0.6 ? 'rgba(255,250,240,0.9)' : 'rgba(180,150,120,0.8)'; const x = r() * size, y = r() * size; g.fillRect(x, y, 2 * TQ + 1, 1.5 * TQ + 1); }
    const t = textura(c);
    t.userData = { normal: linear(relevo(h, size, 2.5)) };
    return t;
  });
}

// Ondas da água (só relevo, para o reflexo mexer).
export function ondasAgua() {
  return once('ondas', () => {
    const size = S(256), a = ruido(size, 4, 5, 301), b = ruido(size, 8, 4, 302), h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      h[i] = a[i] * 0.6 + b[i] * 0.3 + Math.sin((x / size * 6 + a[i] * 2) * Math.PI * 2) * 0.05;
    }
    return linear(relevo(h, size, 3.2));
  });
}

// Piso de praça com mosaico (pedra portuguesa) e concreto liso para pistas.
export function concretoLiso() {
  return once('concreto-liso', () => {
    const size = S(512), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 6, 401), r = mulberry32(402);
    for (let i = 0; i < size * size; i++) { const k = 0.86 + n[i] * 0.2 + (r() - 0.5) * 0.06; d[i * 4] = clamp255(176 * k); d[i * 4 + 1] = clamp255(176 * k); d[i * 4 + 2] = clamp255(172 * k); d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    g.fillStyle = 'rgba(90,90,88,0.7)';
    const j = Math.max(1.5, 2 * TQ);
    for (const p of [-j / 2, size / 2 - j / 2, size - j / 2]) { g.fillRect(0, p, size, j); g.fillRect(p, 0, j, size); }
    for (let k = 0; k < 5; k++) { const x = r() * size, y = r() * size, rad = (10 + r() * 30) * TQ; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(70,70,70,0.14)'); gr.addColorStop(1, 'rgba(70,70,70,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    return textura(c);
  });
}

// Terra arada (plantação da fazenda): sulcos que seguem o comprimento.
export function terraArada() {
  return once('terra-arada', () => {
    const size = S(256), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 8, 5, 451), h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, s = Math.sin(x / size * Math.PI * 2 * 8) * 0.5 + 0.5;
      h[i] = s * 0.8 + n[i] * 0.2;
      const k = 0.7 + s * 0.35 + (n[i] - 0.5) * 0.2;
      d[i * 4] = clamp255(112 * k); d[i * 4 + 1] = clamp255(78 * k); d[i * 4 + 2] = clamp255(52 * k); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const t = textura(c); t.userData = { normal: linear(relevo(h, size, 3)) }; return t;
  });
}

// ---------------------------------------------------------------- fachadas dos prédios
// Cada fachada é um pedaço de 8 m x 8 m (2 andares de 4 m, 4 janelas por andar), que se repete pelo prédio.
// Junto vem: relevo (normal), aspereza (vidro liso, parede áspera) e o mapa das janelas acesas à noite.
const FACHADAS = {
  vidro: { parede: [196, 204, 210], tinge: true },
  concreto: { parede: [214, 210, 202], tinge: true },
  tijolo: { parede: [158, 72, 52], tinge: false },
  reboco: { parede: [236, 230, 218], tinge: true },
  pastilha: { parede: [222, 224, 220], tinge: true },
  escritorio: { parede: [206, 208, 212], tinge: true },
  scifi: { parede: [150, 160, 178], tinge: false },
};
// janelas de um pedaço de fachada (x, y, largura, altura em metros; y para baixo a partir do alto)
function janelasDe(tipo) {
  const out = [];
  for (let andar = 0; andar < 2; andar++) {
    const y0 = andar * 4;
    if (tipo === 'vidro') for (let i = 0; i < 4; i++) out.push([i * 2 + 0.08, y0 + 0.55, 1.84, 3.3]);
    else if (tipo === 'escritorio') for (let i = 0; i < 4; i++) out.push([i * 2 + 0.05, y0 + 1.1, 1.9, 1.8]);
    else if (tipo === 'scifi') for (let i = 0; i < 2; i++) out.push([i * 4 + 1.1, y0 + 1.0, 1.8, 1.8]);
    else for (let i = 0; i < 4; i++) out.push([i * 2 + 0.45, y0 + 1.0, 1.1, 1.7]);
  }
  return out;
}
function desenhaFachada(tipo, size, seed) {
  const def = FACHADAS[tipo], px = size / 8, r = mulberry32(seed);
  const c = tela(size, size), g = pincel(c);
  const hc = tela(size, size), hg = pincel(hc);   // altura (para o relevo)
  const oc = tela(size, size), og = pincel(oc);   // aspereza (G) e metal (B)
  const [pr, pgc, pb] = def.parede;
  // parede
  const im = g.createImageData(size, size), d = im.data, n = ruido(size, 4, 5, 1001);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, k = 0.9 + n[i] * 0.16;
    d[i * 4] = clamp255(pr * k); d[i * 4 + 1] = clamp255(pgc * k); d[i * 4 + 2] = clamp255(pb * k); d[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  hg.fillStyle = '#9a9a9a'; hg.fillRect(0, 0, size, size);
  og.fillStyle = 'rgb(0,225,0)'; og.fillRect(0, 0, size, size);
  // textura própria de cada parede
  if (tipo === 'tijolo') {
    const bh = 0.25 * px, bw = 0.5 * px;
    g.fillStyle = '#b8aa98'; hg.fillStyle = '#5a5a5a';
    for (let y = 0; y < size; y += bh) { g.fillRect(0, y, size, Math.max(1, bh * 0.14)); hg.fillRect(0, y, size, Math.max(1, bh * 0.14)); }
    for (let row = 0, y = 0; y < size; y += bh, row++) for (let x = (row % 2) * bw / 2; x < size + bw; x += bw) {
      g.fillRect(x % size, y, Math.max(1, bw * 0.06), bh); hg.fillRect(x % size, y, Math.max(1, bw * 0.06), bh);
      const k = 0.82 + r() * 0.3; g.fillStyle = css(pr * k, pgc * k * 0.95, pb * k, 0.35); g.fillRect(x % size + 1, y + 1.5, bw - 2, bh - 2.5); g.fillStyle = '#b8aa98';
    }
  } else if (tipo === 'concreto') {
    g.fillStyle = 'rgba(80,80,80,0.35)'; hg.fillStyle = '#707070';
    const lh = Math.max(1.5, 0.05 * px), lv = Math.max(1.5, 0.04 * px);
    for (const y of [0, 4 * px, size]) { g.fillRect(0, y - lh / 2, size, lh); hg.fillRect(0, y - lh / 2, size, lh); }
    for (let x = 0; x <= size; x += 2 * px) { g.fillRect(x - lv / 2, 0, lv, size); hg.fillRect(x - lv / 2, 0, lv, size); }
    g.fillStyle = 'rgba(60,60,60,0.25)';
    for (let k = 0; k < 40; k++) { const x = r() * size, y = r() * size; g.beginPath(); g.arc(x, y, 0.03 * px, 0, 7); g.fill(); }
  } else if (tipo === 'pastilha') {
    const t = 0.1 * px; g.fillStyle = 'rgba(120,120,120,0.45)'; hg.fillStyle = '#6a6a6a';
    for (let y = 0; y <= size; y += t) { g.fillRect(0, y - 0.5, size, 1); hg.fillRect(0, y - 0.5, size, 1); }
    for (let x = 0; x <= size; x += t) { g.fillRect(x - 0.5, 0, 1, size); hg.fillRect(x - 0.5, 0, 1, size); }
    for (let k = 0; k < 900 * TQ; k++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.08)'; g.fillRect(Math.floor(r() * size / t) * t + 1, Math.floor(r() * size / t) * t + 1, t - 1, t - 1); }
  } else if (tipo === 'scifi') {
    g.strokeStyle = 'rgba(40,48,64,0.8)'; hg.strokeStyle = '#5a5a5a'; g.lineWidth = hg.lineWidth = Math.max(1.5, 0.05 * px);
    for (let y = -2 * px; y < size + 2 * px; y += 2 * px) for (let x = -2 * px; x < size + 2 * px; x += 2 * px) { g.strokeRect(x, y, 2 * px, 2 * px); hg.strokeRect(x, y, 2 * px, 2 * px); }
    g.fillStyle = 'rgba(30,36,48,0.7)';
    for (let y = px * 0.25; y < size; y += 2 * px) for (let x = px * 0.25; x < size; x += 2 * px) { g.beginPath(); g.arc(x, y, 0.05 * px, 0, 7); g.fill(); }
  } else if (tipo === 'escritorio') {
    g.fillStyle = 'rgba(70,74,84,0.55)'; hg.fillStyle = '#7a7a7a';
    for (const y of [0.85, 4.85]) { g.fillRect(0, y * px, size, 0.12 * px); hg.fillRect(0, y * px, size, 0.12 * px); }
  } else if (tipo === 'reboco') {
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (const y of [3.9, 7.9]) g.fillRect(0, y * px, size, 0.1 * px);
  }
  // janelas
  const janelas = janelasDe(tipo);
  for (const [jx, jy, jw, jh] of janelas) {
    const x = jx * px, y = jy * px, w = jw * px, h = jh * px, f = Math.max(2, 0.08 * px);
    // moldura e peitoril
    const moldura = tipo === 'tijolo' ? '#f2efe8' : tipo === 'scifi' ? '#cfd8e6' : tipo === 'vidro' ? '#8d969e' : '#f4f4f2';
    // forma da janela: retângulo, ou círculo na fachada futurista (moldura, relevo e brilho seguem a mesma forma)
    const forma = (ctx, folga) => { if (tipo === 'scifi') { ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 + folga, h / 2 + folga, 0, 0, 7); ctx.fill(); } else ctx.fillRect(x - folga, y - folga, w + 2 * folga, h + 2 * folga); };
    g.fillStyle = moldura; forma(g, f);
    hg.fillStyle = '#d8d8d8'; forma(hg, f);
    og.fillStyle = 'rgb(0,120,0)'; forma(og, f);
    if (tipo !== 'vidro' && tipo !== 'escritorio' && tipo !== 'scifi') {
      g.fillStyle = tipo === 'tijolo' ? '#d9d2c4' : '#e0ded8'; g.fillRect(x - 2 * f, y + h + f * 0.5, w + 4 * f, f * 1.6);
      hg.fillStyle = '#ffffff'; hg.fillRect(x - 2 * f, y + h + f * 0.5, w + 4 * f, f * 1.6);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 2 * f, y + h + f * 2.1, w + 4 * f, f * 0.9);
    }
    // vidro: céu refletido em cima, mais escuro embaixo, às vezes cortina ou persiana
    if (tipo === 'scifi') {
      g.save(); g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.clip();
    }
    const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h);
    if (tipo === 'vidro') { gr.addColorStop(0, '#7fa7c9'); gr.addColorStop(0.55, '#3d5f80'); gr.addColorStop(1, '#2a4560'); }
    else { gr.addColorStop(0, '#6c8eae'); gr.addColorStop(0.5, '#2f4258'); gr.addColorStop(1, '#1e2b3a'); }
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    const dentro = r();
    if (tipo !== 'vidro' && tipo !== 'scifi' && dentro < 0.35) { g.fillStyle = ['rgba(230,210,170,0.75)', 'rgba(200,120,110,0.7)', 'rgba(150,190,210,0.7)', 'rgba(240,240,230,0.75)'][Math.floor(r() * 4)]; const cw = w * (0.25 + r() * 0.2); g.fillRect(x, y, cw, h); g.fillRect(x + w - cw, y, cw, h); }
    else if (tipo !== 'vidro' && dentro < 0.6) { g.fillStyle = 'rgba(225,225,220,0.6)'; for (let q = y + 2; q < y + h * (0.3 + r() * 0.6); q += Math.max(2, 0.07 * px)) g.fillRect(x, q, w, Math.max(1, 0.035 * px)); }
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.05, y + h * 0.7); g.lineTo(x, y + h * 0.7); g.lineTo(x, y + h * 0.35); g.closePath(); g.fill();
    if (tipo === 'scifi') g.restore();
    hg.fillStyle = '#3c3c3c'; forma(hg, 0);
    og.fillStyle = 'rgb(0,18,0)'; forma(og, 0);
    // caixilho no meio
    g.fillStyle = moldura;
    if (tipo === 'vidro') { g.fillRect(x + w / 2 - f / 2, y, f, h); }
    else if (tipo !== 'scifi') { g.fillRect(x + w / 2 - f / 2, y, f, h); g.fillRect(x, y + h * 0.36, w, f); }
    // ar-condicionado embaixo de algumas janelas (bem brasileiro)
    if ((tipo === 'reboco' || tipo === 'pastilha' || tipo === 'concreto') && r() < 0.3) {
      const aw = 0.7 * px, ah = 0.45 * px, ax = x + w / 2 - aw / 2, ay = y + h + 0.25 * px;
      g.fillStyle = '#e8e8e4'; g.fillRect(ax, ay, aw, ah); g.fillStyle = '#9a9a96';
      for (let q = 1; q < 5; q++) g.fillRect(ax + q * aw / 5, ay + ah * 0.2, 1, ah * 0.6);
      hg.fillStyle = '#ffffff'; hg.fillRect(ax, ay, aw, ah);
    }
  }
  // faixas de neon da fachada futurista
  if (tipo === 'scifi') { g.fillStyle = '#4ae3ff'; for (const y of [3.6, 7.6]) g.fillRect(0, y * px, size, 0.1 * px); }
  // sujeira escorrendo das janelas
  if (tipo !== 'vidro' && tipo !== 'scifi') {
    for (const [jx, jy, jw, jh] of janelas) {
      const gr = g.createLinearGradient(0, (jy + jh) * px, 0, (jy + jh + 1.4) * px);
      gr.addColorStop(0, 'rgba(60,55,50,0.16)'); gr.addColorStop(1, 'rgba(60,55,50,0)');
      g.fillStyle = gr; g.fillRect(jx * px, (jy + jh) * px, jw * px, 1.4 * px);
    }
  }
  sujar(c, tipo === 'vidro' ? 0.06 : 0.12, 4, seed + 9, 4);
  return { c, hc, oc, janelas };
}
// Mapa das janelas acesas à noite: cobre 4 x 4 pedaços (32 m), para variar quais janelas acendem.
function luzesNoite(janelas, size, seed, cores = ['#ffd27a', '#ffd27a', '#ffe3a8', '#bfe3ff'], redondas = false) {
  const c = tela(size, size), g = pincel(c), r = mulberry32(seed), px = size / 32;
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) for (const [jx, jy, jw, jh] of janelas) {
    if (r() < 0.48) continue;
    const x = (tx * 8 + jx) * px, y = (ty * 8 + jy) * px, w = jw * px, h = jh * px;
    const cor = cores[Math.floor(r() * cores.length)];
    const gr = g.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, cor); gr.addColorStop(1, r() < 0.5 ? cor : '#a07a3a');
    g.fillStyle = gr;
    if (redondas) { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); continue; }
    g.fillRect(x, y, w, h);
    if (r() < 0.3) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x + w * (0.2 + r() * 0.5), y + h * 0.35, w * 0.18, h * 0.65); }
  }
  return c;
}
export function fachada(tipo, variante = 0) {
  return once(`fachada-${tipo}-${variante}`, () => {
    const size = S(512), seed = 1000 + Object.keys(FACHADAS).indexOf(tipo) * 37 + variante * 7;
    const { c, hc, oc, janelas } = desenhaFachada(tipo, size, seed);
    const map = textura(c);
    const meia = tela(size / 2, size / 2); pincel(meia).drawImage(hc, 0, 0, size / 2, size / 2);
    const normal = linear(relevo(alturaDe(meia), size / 2, tipo === 'tijolo' ? 1.4 : 1.1));
    const small = tela(size / 4, size / 4); pincel(small).drawImage(oc, 0, 0, size / 4, size / 4);
    const orm = linear(small);
    const em = textura(luzesNoite(janelas, S(512), seed + 3, tipo === 'scifi' ? ['#7ef9ff', '#ff8af0', '#b7ff8a'] : undefined, tipo === 'scifi'));
    em.repeat.set(0.25, 0.25);
    return { map, normal, orm, em, tinge: FACHADAS[tipo].tinge, metros: 8 };
  });
}

// Térreo dos prédios: vitrines de lojas, portas, toldos listrados (16 m de largura, 4 m de altura, 2 lojas).
export function vitrines(estilo = 'bento') {
  return once('vitrines-' + estilo, () => {
    const w = S(1024), h = S(256), c = tela(w, h), g = pincel(c), px = w / 16, r = mulberry32(estilo === 'queres' ? 88 : estilo === 'sub' ? 99 : 77);
    const toldos = estilo === 'sub' ? [['#00bcd4', '#004d5a'], ['#e040fb', '#4a1458']] : estilo === 'queres' ? [['#2e7d32', '#f1f8e9'], ['#f9a825', '#fffde7']] : [['#c62828', '#ffffff'], ['#1565c0', '#ffffff']];
    for (let loja = 0; loja < 2; loja++) {
      const x0 = loja * 8 * px;
      g.fillStyle = estilo === 'sub' ? '#4a5568' : loja ? '#d7ccc8' : '#cfd8dc'; g.fillRect(x0, 0, 8 * px, h);
      // faixa do letreiro (sem texto)
      const [c1, c2] = toldos[loja];
      g.fillStyle = c1; g.fillRect(x0 + 0.2 * px, 0.25 * px, 7.6 * px, 0.6 * px);
      g.fillStyle = c2; for (let k = 0; k < 6; k++) g.fillRect(x0 + (1 + k * 1.1) * px, 0.42 * px, 0.6 * px, 0.25 * px);
      // toldo listrado
      for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? c1 : c2; g.fillRect(x0 + 0.2 * px + k * 0.475 * px, 0.95 * px, 0.475 * px, 0.45 * px); }
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0 + 0.2 * px, 1.4 * px, 7.6 * px, 0.12 * px);
      // vitrine com mercadorias
      const vx = x0 + 0.4 * px, vy = 1.6 * px, vw = 4.8 * px, vh = 2.3 * px;
      const gr = g.createLinearGradient(vx, vy, vx, vy + vh); gr.addColorStop(0, '#5b7b96'); gr.addColorStop(1, '#22313f');
      g.fillStyle = gr; g.fillRect(vx, vy, vw, vh);
      for (let k = 0; k < 9; k++) { g.fillStyle = `hsl(${Math.floor(r() * 360)},70%,${45 + r() * 20}%)`; g.fillRect(vx + (0.2 + k * 0.5) * px, vy + vh - (0.5 + r() * 0.9) * px, 0.35 * px, (0.4 + r() * 0.8) * px); }
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(vx + vw * 0.1, vy); g.lineTo(vx + vw * 0.3, vy); g.lineTo(vx + vw * 0.12, vy + vh); g.lineTo(vx, vy + vh); g.closePath(); g.fill();
      g.strokeStyle = '#37474f'; g.lineWidth = Math.max(2, 0.08 * px); g.strokeRect(vx, vy, vw, vh);
      // porta de vidro
      const dx = x0 + 5.7 * px, dw = 1.6 * px;
      g.fillStyle = '#263238'; g.fillRect(dx, 1.5 * px, dw, 2.5 * px);
      g.fillStyle = '#4f6f8a'; g.fillRect(dx + 0.12 * px, 1.62 * px, dw - 0.24 * px, 2.3 * px);
      g.fillStyle = '#cfd8dc'; g.fillRect(dx + dw * 0.75, 2.6 * px, 0.08 * px, 0.4 * px);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x0, 3.92 * px, 8 * px, 0.08 * px);
    }
    sujar(c, 0.08, 4, 89, 3);
    const t = textura(c); t.wrapT = THREE.ClampToEdgeWrapping;
    // à noite as vitrines ficam acesas
    const ec = tela(w, h), eg = pincel(ec); eg.fillStyle = '#000'; eg.fillRect(0, 0, w, h);
    for (let loja = 0; loja < 2; loja++) { const x0 = loja * 8 * px; eg.fillStyle = '#ffe0a0'; eg.fillRect(x0 + 0.4 * px, 1.6 * px, 4.8 * px, 2.3 * px); eg.fillStyle = estilo === 'sub' ? '#4ae3ff' : '#fff3c4'; eg.fillRect(x0 + 0.2 * px, 0.25 * px, 7.6 * px, 0.6 * px); }
    t.userData = { em: textura(ec), metrosX: 16, metrosY: 4 };
    return t;
  });
}

// Casas: um andar de 3,4 m por repetição, 8 m de largura com duas janelas diferentes.
export function fachadaCasa(estilo = 'reboco', cor = 0) {
  return once(`casa-${estilo}-${cor}`, () => {
    const w = S(512), h = S(256), c = tela(w, h), g = pincel(c), px = w / 8, r = mulberry32(300 + cor * 13 + estilo.length);
    const colonial = estilo === 'colonial';
    const parede = estilo === 'madeira' ? [222, 214, 198] : [242, 238, 228];
    const im = g.createImageData(w, h), d = im.data, n = ruido(w, 8, 4, 303 + cor);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, k = 0.9 + n[(y % w) * w + x] * 0.14; d[i * 4] = parede[0] * k; d[i * 4 + 1] = parede[1] * k; d[i * 4 + 2] = parede[2] * k; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    if (estilo === 'madeira') { g.fillStyle = 'rgba(90,70,50,0.35)'; for (let y = 0; y < h; y += 0.22 * px) g.fillRect(0, y, w, Math.max(1, 0.025 * px)); }
    // barrado embaixo (rodapé) e beiral em cima
    const cores = ['#1565c0', '#2e7d32', '#f9a825', '#c62828', '#6a1b9a'];
    const moldura = colonial ? cores[cor % cores.length] : '#fafafa';
    g.fillStyle = colonial ? moldura : 'rgba(120,110,100,0.45)'; g.fillRect(0, h - 0.35 * px, w, 0.35 * px);
    for (let i = 0; i < 2; i++) {
      // janela de 1,0 m a 2,3 m do chão (o pedaço tem 4 m de altura e o chão fica embaixo)
      const x = (i * 4 + 1.3) * px, y = 1.7 * px, ww = 1.4 * px, hh = 1.3 * px, f = Math.max(2, 0.1 * px);
      g.fillStyle = moldura; g.fillRect(x - f * 1.4, y - f * 1.4, ww + f * 2.8, hh + f * 2.8);
      const gr = g.createLinearGradient(x, y, x, y + hh); gr.addColorStop(0, '#6c8eae'); gr.addColorStop(1, '#22313f');
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(x, y + hh * 0.6); g.lineTo(x + ww * 0.5, y); g.lineTo(x + ww * 0.75, y); g.lineTo(x, y + hh); g.closePath(); g.fill();
      g.fillStyle = moldura; g.fillRect(x + ww / 2 - f / 2, y, f, hh); g.fillRect(x, y + hh / 2 - f / 2, ww, f);
      if (i === 0) {
        // venezianas abertas dos lados
        const vc = colonial ? moldura : ['#2e7d32', '#1565c0', '#8d6e63', '#c62828'][cor % 4];
        for (const s of [-1, 1]) {
          const sx = s < 0 ? x - f * 1.4 - 0.65 * px : x + ww + f * 1.4;
          g.fillStyle = vc; g.fillRect(sx, y - f, 0.65 * px, hh + 2 * f);
          g.fillStyle = 'rgba(0,0,0,0.25)'; for (let q = y; q < y + hh; q += 0.12 * px) g.fillRect(sx + 2, q, 0.65 * px - 4, Math.max(1, 0.03 * px));
        }
      } else {
        // floreira embaixo da janela
        g.fillStyle = '#8d6e63'; g.fillRect(x - f, y + hh + f * 1.4, ww + 2 * f, 0.28 * px);
        for (let q = 0; q < 9; q++) { g.fillStyle = r() < 0.5 ? '#43a047' : ['#e91e63', '#ffeb3b', '#ff7043', '#ab47bc'][Math.floor(r() * 4)]; g.beginPath(); g.arc(x + q * ww / 8, y + hh + f * 1.4, 0.11 * px, 0, 7); g.fill(); }
      }
      g.fillStyle = colonial ? '#f5f5f5' : '#e0ded8'; g.fillRect(x - f * 2, y + hh + f * 1.4, ww + f * 4, f * 0.9);
    }
    sujar(c, 0.1, 4, 311 + cor, 3);
    return textura(c);
  });
}

// Telhado de telhas de barro (2 m x 2 m por repetição).
export function telhas(cor = 'barro') {
  return once('telhas-' + cor, () => {
    const size = S(256), c = tela(size, size), g = pincel(c), r = mulberry32(cor.length * 7 + 3);
    const base = cor === 'barro' ? [176, 84, 52] : cor === 'escuro' ? [92, 70, 62] : cor === 'cinza' ? [104, 112, 120] : [70, 110, 80];
    const im = g.createImageData(size, size), d = im.data, n = ruido(size, 4, 4, 77), cols = 8, rows = 6;
    const hgt = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, u = (x / size) * cols, v = (y / size) * rows;
      const cu = u - Math.floor(u), cv = v - Math.floor(v);
      const curva = Math.sin(cu * Math.PI);               // telha arredondada
      const sombra = cv < 0.12 ? 0.55 + cv * 3 : 1;       // sombra da fileira de cima
      const id = Math.floor(u) * 31 + Math.floor(v) * 17;
      const tom = 0.82 + ((id * 9301 + 49297) % 233280) / 233280 * 0.3;
      const k = (0.62 + curva * 0.45) * sombra * tom * (0.9 + n[i] * 0.2);
      d[i * 4] = clamp255(base[0] * k); d[i * 4 + 1] = clamp255(base[1] * k); d[i * 4 + 2] = clamp255(base[2] * k); d[i * 4 + 3] = 255;
      hgt[i] = curva * 0.8 + (cv < 0.12 ? 0 : 0.2);
    }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < 30; k++) { const x = r() * size, y = r() * size, rad = (4 + r() * 10) * TQ; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(40,50,30,0.25)'); gr.addColorStop(1, 'rgba(40,50,30,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    const t = textura(c); t.userData = { normal: linear(relevo(hgt, size, 3)) }; return t;
  });
}

// Laje dos prédios: manta com pedrinhas, emendas e manchas (8 m x 8 m).
export function laje(estilo = 'cinza') {
  return once('laje-' + estilo, () => {
    const size = S(256), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 5, 601), r = mulberry32(602), base = estilo === 'sub' ? [70, 78, 92] : [150, 150, 146];
    for (let i = 0; i < size * size; i++) { const k = 0.85 + n[i] * 0.22 + (r() < 0.2 ? (r() - 0.5) * 0.3 : 0); d[i * 4] = clamp255(base[0] * k); d[i * 4 + 1] = clamp255(base[1] * k); d[i * 4 + 2] = clamp255(base[2] * k); d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    g.fillStyle = 'rgba(60,60,58,0.5)';
    const jl = Math.max(1, 1.5 * TQ); for (let k = 0; k <= 4; k++) g.fillRect(0, k * size / 4 - jl / 2, size, jl);
    for (let k = 0; k < 7; k++) { const x = r() * size, y = r() * size, rad = (8 + r() * 24) * TQ; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(50,50,48,0.2)'); gr.addColorStop(1, 'rgba(50,50,48,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    return textura(c);
  });
}

// ---------------------------------------------------------------- natureza
// Folhas para as copas das árvores (manchas claras e escuras).
export function folhagem(tipo = 'folha') {
  return once('folhagem-' + tipo, () => {
    const size = S(256), c = tela(size, size), g = pincel(c), r = mulberry32(tipo === 'pinho' ? 22 : 21);
    g.fillStyle = tipo === 'pinho' ? '#bfc9b5' : '#c9d6be'; g.fillRect(0, 0, size, size);
    const n = tipo === 'pinho' ? 2600 : 1400;
    for (let k = 0; k < n * TQ * 2; k++) {
      const x = r() * size, y = r() * size, v = r();
      g.fillStyle = v < 0.4 ? 'rgba(90,110,80,0.55)' : v < 0.8 ? 'rgba(255,255,240,0.45)' : 'rgba(60,80,55,0.5)';
      emVolta(size, size, x, y, 8, (X, Y) => {
        if (tipo === 'pinho') { g.fillRect(X, Y, 1.2, (3 + r() * 5) * TQ * 1.4); }
        else { g.beginPath(); g.ellipse(X, Y, (2 + r() * 3) * TQ * 1.4, (1.2 + r() * 2) * TQ * 1.4, r() * 3, 0, 7); g.fill(); }
      });
    }
    return textura(c);
  });
}
export function casca() {
  return once('casca', () => {
    const w = S(128), c = tela(w, w), g = pincel(c), im = g.createImageData(w, w), d = im.data, n = ruido(w, 2, 5, 33);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, s = Math.abs(Math.sin((x / w * 6 + n[i] * 1.5) * Math.PI));
      const k = 0.55 + s * 0.5;
      d[i * 4] = 120 * k; d[i * 4 + 1] = 88 * k; d[i * 4 + 2] = 62 * k; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return textura(c);
  });
}
// Rocha (montanhas da Terra, pedras) e regolito (chão da Lua).
export function rocha(tipo = 'terra') {
  return once('rocha-' + tipo, () => {
    const size = S(512), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 6, tipo === 'lua' ? 71 : tipo === 'caverna' ? 72 : 70), m = ruido(size, 16, 3, 73), h = new Float32Array(size * size);
    const base = tipo === 'lua' ? [128, 128, 130] : tipo === 'caverna' ? [92, 80, 76] : [128, 120, 110];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const camada = Math.sin((y / size * 10 + n[i] * 2.4) * Math.PI * 2) * 0.5 + 0.5; // camadas da rocha
      const v = n[i] * 0.6 + m[i] * 0.25 + camada * 0.15;
      h[i] = v;
      const k = 0.62 + v * 0.6;
      d[i * 4] = clamp255(base[0] * k); d[i * 4 + 1] = clamp255(base[1] * k); d[i * 4 + 2] = clamp255(base[2] * k); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const r = mulberry32(74);
    g.strokeStyle = tipo === 'lua' ? 'rgba(60,60,62,0.5)' : 'rgba(40,34,30,0.55)'; g.lineWidth = Math.max(1, 1.2 * TQ);
    for (let k = 0; k < 26; k++) { let x = r() * size, y = r() * size; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 10; s++) { x += (r() - 0.5) * 24 * TQ; y += r() * 14 * TQ; g.lineTo(x, y); } g.stroke(); }
    if (tipo === 'caverna') {
      // veios de cristal que brilham
      for (let k = 0; k < 10; k++) { let x = r() * size, y = r() * size; g.strokeStyle = r() < 0.5 ? 'rgba(90,230,255,0.9)' : 'rgba(220,120,255,0.85)'; g.lineWidth = Math.max(1.5, 2.5 * TQ); g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 30 * TQ; y += (r() - 0.5) * 30 * TQ; g.lineTo(x, y); } g.stroke(); }
    }
    const t = textura(c); t.userData = { normal: linear(relevo(h, size, 2.6)) }; return t;
  });
}
// Chão da Lua: pó cinza com crateras pequeninas e pedrinhas (16 m x 16 m).
export function regolito() {
  return once('regolito', () => {
    const size = S(512), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 6, 81), h = new Float32Array(size * size), r = mulberry32(82);
    for (let i = 0; i < size * size; i++) h[i] = n[i] * 0.5;
    // crateras pequenas: buraco com borda levantada (na altura), feitas sem emenda
    for (let k = 0; k < 34; k++) {
      const cx = r() * size, cy = r() * size, rad = (2 + r() * r() * 20) * TQ * 1.5;
      for (let y = Math.floor(cy - rad * 1.5); y < cy + rad * 1.5; y++) for (let x = Math.floor(cx - rad * 1.5); x < cx + rad * 1.5; x++) {
        const dd = Math.hypot(x - cx, y - cy) / rad; if (dd > 1.5) continue;
        const xx = ((x % size) + size) % size, yy = ((y % size) + size) % size, i = yy * size + xx;
        h[i] += dd < 1 ? -(1 - dd * dd) * 0.35 : Math.max(0, (1.5 - dd)) * 0.3 * (dd < 1.15 ? (dd - 1) / 0.15 : 1);
      }
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, xl = y * size + (x + size - 1) % size;
      const luz = (h[i] - h[xl]) * 3.5;               // luz vinda da esquerda
      const k = 0.8 + n[i] * 0.2 + luz + (r() - 0.5) * 0.06;
      d[i * 4] = clamp255(150 * k); d[i * 4 + 1] = clamp255(150 * k); d[i * 4 + 2] = clamp255(153 * k); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < 220 * TQ; k++) { const v = 90 + r() * 120; g.fillStyle = `rgb(${v},${v},${v + 3})`; const s = (1 + r() * 2.5) * TQ; g.fillRect(r() * size, r() * size, s, s); }
    const t = textura(c); t.userData = { normal: linear(relevo(h, size, 3.5)) }; return t;
  });
}

// ---------------------------------------------------------------- céu: nuvens
export function nuvem(seed = 1) {
  return once('nuvem-' + seed, () => {
    const w = S(256), h = S(128), c = tela(w, h), g = pincel(c), r = mulberry32(seed * 17 + 5);
    for (let k = 0; k < 26; k++) {
      const x = w * (0.18 + r() * 0.64), y = h * (0.42 + r() * 0.28), rad = h * (0.14 + r() * 0.2);
      const gr = g.createRadialGradient(x, y - rad * 0.2, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(244,247,252,0.75)'); gr.addColorStop(1, 'rgba(230,236,245,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    const gr = g.createLinearGradient(0, h * 0.4, 0, h);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,135,160,0.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 0, w, h);
    return textura(c, { repete: false });
  });
}

// ---------------------------------------------------------------- peças extras
// Porta de madeira com almofadas e maçaneta (não repete).
export function porta() {
  return once('porta', () => {
    const w = S(128), h = S(256), c = tela(w, h), g = pincel(c), im = g.createImageData(w, h), d = im.data, n = ruido(w, 2, 4, 501);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, veio = Math.sin((x / w * 9 + n[(y % w) * w + x] * 2) * Math.PI) * 0.08;
      const k = 0.85 + veio + n[(y % w) * w + x] * 0.15;
      d[i * 4] = 128 * k; d[i * 4 + 1] = 84 * k; d[i * 4 + 2] = 52 * k; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    g.strokeStyle = 'rgba(40,24,12,0.6)'; g.lineWidth = Math.max(2, w * 0.03);
    for (const [x, y, ww, hh] of [[0.14, 0.08, 0.72, 0.36], [0.14, 0.52, 0.72, 0.4]]) { g.strokeRect(x * w, y * h, ww * w, hh * h); g.strokeStyle = 'rgba(255,230,200,0.18)'; g.strokeRect(x * w + 3, y * h + 3, ww * w, hh * h); g.strokeStyle = 'rgba(40,24,12,0.6)'; }
    g.fillStyle = '#d4af37'; g.beginPath(); g.arc(w * 0.82, h * 0.5, w * 0.045, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, w, h * 0.02); g.fillRect(0, 0, w * 0.03, h); g.fillRect(w * 0.97, 0, w * 0.03, h);
    return textura(c, { repete: false });
  });
}
// Porta de nave (domos da Lua).
export function portaEspacial() {
  return once('porta-espacial', () => {
    const w = S(128), c = tela(w, w), g = pincel(c);
    g.fillStyle = '#5a6b7a'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#3c4a57'; g.fillRect(w * 0.08, w * 0.06, w * 0.84, w * 0.9);
    g.fillStyle = '#ffca28'; for (let k = 0; k < 8; k++) g.fillRect(w * 0.08 + k * w * 0.105, w * 0.06, w * 0.05, w * 0.06);
    g.fillStyle = '#7fd8ff'; g.fillRect(w * 0.3, w * 0.25, w * 0.4, w * 0.16);
    g.fillStyle = '#00e676'; g.beginPath(); g.arc(w * 0.8, w * 0.55, w * 0.04, 0, 7); g.fill();
    g.strokeStyle = '#26323c'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, w * 0.45); g.lineTo(w / 2, w * 0.96); g.stroke();
    return textura(c, { repete: false });
  });
}
// Tábuas de madeira: 'clara' (bancos e cercas), 'deck' (píer), 'vermelha' (celeiro, tábuas em pé), 'branca'.
export function madeira(tipo = 'clara') {
  return once('madeira-' + tipo, () => {
    const size = S(256), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data;
    const n = ruido(size, 4, 5, 611 + tipo.length), r = mulberry32(612 + tipo.length);
    const base = { clara: [176, 132, 88], deck: [150, 112, 78], vermelha: [168, 40, 34], branca: [236, 232, 224] }[tipo];
    const nt = 8, larg = size / nt, tons = Array.from({ length: nt }, () => 0.86 + r() * 0.22);
    const emPe = tipo === 'vermelha' || tipo === 'branca';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, a = emPe ? x : y, b = emPe ? y : x;
      const t = Math.floor(a / larg), dentro = a - t * larg;
      const fase = dentro / larg * (4 + (t % 3)) + Math.sin(b / size * Math.PI * 4 + t * 1.7) * 0.45 + n[i] * 0.6 + t * 0.37;
      const veio = Math.sin(fase * Math.PI * 2) * 0.05;
      const junta = dentro < 0.75 || dentro > larg - 0.75 ? 0.55 : 1;
      const k = tons[t] * junta * (0.9 + veio + n[i] * 0.15);
      d[i * 4] = clamp255(base[0] * k); d[i * 4 + 1] = clamp255(base[1] * k); d[i * 4 + 2] = clamp255(base[2] * k); d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    if (!emPe) { g.fillStyle = 'rgba(30,20,10,0.5)'; for (let t = 0; t < nt; t++) for (let q = 0; q < 2; q++) { const x = (r() * 0.8 + 0.1) * size, y = t * larg + larg / 2; g.beginPath(); g.arc(x, y - 3, 1.5, 0, 7); g.arc(x, y + 3, 1.5, 0, 7); g.fill(); } }
    return textura(c);
  });
}
// Estrada entre as cidades: 16 m de comprimento x 14 m de largura, faixa amarela dupla no meio e brancas nas beiradas.
export function estrada() {
  return once('estrada', () => {
    const w = S(512), h = S(512), c = tela(w, h), g = pincel(c), im = g.createImageData(w, h);
    asfaltoPixels(im.data, w, [56, 59, 64], 777);
    g.putImageData(im, 0, 0);
    const py = h / 14;
    g.fillStyle = 'rgba(20,20,24,0.12)'; for (const y of [3.5 - 0.8, 3.5 + 0.8, 10.5 - 0.8, 10.5 + 0.8]) g.fillRect(0, y * py - 0.35 * py, w, 0.7 * py);
    g.fillStyle = 'rgba(242,201,76,0.95)'; g.fillRect(0, 6.8 * py, w, 0.14 * py); g.fillRect(0, 7.06 * py, w, 0.14 * py);
    g.fillStyle = 'rgba(240,240,236,0.92)'; g.fillRect(0, 0.45 * py, w, 0.16 * py); g.fillRect(0, 13.39 * py, w, 0.16 * py);
    g.fillStyle = '#fff59d'; for (let x = w * 0.25; x < w; x += w / 2) { g.fillRect(x, 6.92 * py, 0.18 * py, 0.16 * py); }
    sujar(c, 0.1, 4, 778, 3);
    return textura(c);
  });
}
// Terra batida (canteiro de obras, acostamento, estradinha da fazenda).
export function terraBatida() {
  return once('terra-batida', () => {
    const size = S(256), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data, n = ruido(size, 4, 5, 621), r = mulberry32(622);
    for (let i = 0; i < size * size; i++) { const k = 0.78 + n[i] * 0.32 + (r() - 0.5) * 0.1; d[i * 4] = clamp255(152 * k); d[i * 4 + 1] = clamp255(120 * k); d[i * 4 + 2] = clamp255(86 * k); d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < 120 * TQ; k++) { const v = 90 + r() * 90; g.fillStyle = `rgb(${v},${v * 0.9},${v * 0.75})`; const s2 = (1 + r() * 2.5) * TQ; g.fillRect(r() * size, r() * size, s2, s2); }
    return textura(c);
  });
}
// Tapume do canteiro de obras (chapas com listras de aviso em cima).
export function tapume() {
  return once('tapume', () => {
    const w = S(256), h = S(64), c = tela(w, h), g = pincel(c);
    g.fillStyle = '#d7ccc8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,80,70,0.6)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += w / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let x = -h; x < w + h; x += h * 0.5) { g.fillStyle = ((x / (h * 0.5)) | 0) % 2 ? '#ffca28' : '#212121'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h * 0.25, 0); g.lineTo(x + h * 0.25 - h * 0.15, h * 0.15); g.lineTo(x - h * 0.15, h * 0.15); g.fill(); }
    sujar(c, 0.12, 4, 631, 2);
    const t = textura(c); t.wrapT = THREE.ClampToEdgeWrapping; return t;
  });
}
// Treliça do guindaste (fundo transparente).
export function trelica() {
  return once('trelica', () => {
    const w = S(128), c = tela(w, w), g = pincel(c);
    g.clearRect(0, 0, w, w); g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.11;
    g.strokeRect(w * 0.035, w * 0.035, w * 0.93, w * 0.93);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, w); g.moveTo(w, 0); g.lineTo(0, w); g.stroke();
    return textura(c);
  });
}
// Campo de futebol: grama listrada e as linhas (não repete).
export function campoFutebol() {
  return once('campo', () => {
    const w = S(1024), h = S(512), c = tela(w, h), g = pincel(c), sx = w / 40, sz = h / 26;
    for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#3f9a3f' : '#4aa84a'; g.fillRect(k * w / 10, 0, w / 10, h); }
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = Math.max(2, 0.12 * sx);
    g.strokeRect(1 * sx, 1 * sz, 38 * sx, 24 * sz);
    g.beginPath(); g.moveTo(20 * sx, 1 * sz); g.lineTo(20 * sx, 25 * sz); g.stroke();
    g.beginPath(); g.ellipse(20 * sx, 13 * sz, 4 * sx, 4 * sz, 0, 0, 7); g.stroke();
    for (const s2 of [-1, 1]) {
      const x = s2 < 0 ? 1 * sx : 39 * sx, dir = -s2;
      g.strokeRect(Math.min(x, x + dir * 7 * sx), 6.5 * sz, 7 * sx, 13 * sz);
      g.strokeRect(Math.min(x, x + dir * 2.5 * sx), 9.5 * sz, 2.5 * sx, 7 * sz);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + dir * 5 * sx, 13 * sz, 0.2 * sx, 0, 7); g.fill();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(20 * sx, 13 * sz, 0.25 * sx, 0, 7); g.fill();
    sujar(c, 0.1, 8, 641, 3);
    return textura(c, { repete: false });
  });
}
// Arquibancada: fileiras de cadeiras coloridas (degrau de 1 m de altura, uv em metros das caixas).
export function arquibancada() {
  return once('arquibancada', () => {
    const w = S(256), c = tela(w, w), g = pincel(c), r = mulberry32(651);
    g.fillStyle = '#9e9e9e'; g.fillRect(0, 0, w, w);
    const cores = ['#e53935', '#fdd835', '#1e88e5', '#43a047'];
    for (let y = 0; y < w; y += w / 4) for (let x = 0; x < w; x += w / 16) { g.fillStyle = cores[((y / (w / 4)) | 0) % 4]; g.fillRect(x + 2, y + w / 16, w / 16 - 4, w / 10); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 2, y + w / 16 + w / 10, w / 16 - 4, 2); }
    for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(r() * w, r() * w, 2, 2); }
    return textura(c);
  });
}
// Mostrador do relógio da Prefeitura (é redesenhado a cada minuto do jogo).
export function relogio() {
  return once('relogio', () => { const w = S(256), c = tela(w, w), t = textura(c, { repete: false }); desenharRelogio(t, 9); return t; });
}
export function desenharRelogio(t, hora) {
  const c = t.image, w = c.width, g = pincel(c), m = w / 2;
  g.fillStyle = '#fff8e1'; g.fillRect(0, 0, w, w);
  g.strokeStyle = '#3e2723'; g.lineWidth = w * 0.04; g.beginPath(); g.arc(m, m, w * 0.46, 0, 7); g.stroke();
  g.fillStyle = '#3e2723';
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.translate(m + Math.sin(a) * w * 0.38, m - Math.cos(a) * w * 0.38); g.rotate(a); g.fillRect(-w * 0.012, -w * 0.04, w * 0.024, w * 0.08); g.restore(); }
  const hh = (hora % 12) / 12 * Math.PI * 2, mm = (hora % 1) * Math.PI * 2;
  const ponteiro = (a, len, larg) => { g.save(); g.translate(m, m); g.rotate(a); g.fillRect(-larg / 2, -len, larg, len); g.restore(); };
  ponteiro(hh, w * 0.24, w * 0.035); ponteiro(mm, w * 0.36, w * 0.022);
  g.beginPath(); g.arc(m, m, w * 0.035, 0, 7); g.fill();
  t.needsUpdate = true;
}
// Tijolo aparente (portal da cidade).
export function tijoloAparente() {
  return once('tijolo-aparente', () => {
    const size = S(256), c = tela(size, size), g = pincel(c), r = mulberry32(661), bh = size / 16, bw = size / 8;
    g.fillStyle = '#cfc4b6'; g.fillRect(0, 0, size, size);
    for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) { const k = 0.8 + r() * 0.3, x = i * bw + (row % 2) * bw / 2; g.fillStyle = css(170 * k, 86 * k, 60 * k); g.fillRect(x + 1.5, row * bh + 1.5, bw - 3, bh - 3); }
    sujar(c, 0.1, 4, 662, 3);
    return textura(c);
  });
}
// Fardo de feno (enrolado).
export function feno() {
  return once('feno', () => {
    const size = S(128), c = tela(size, size), g = pincel(c), r = mulberry32(671);
    g.fillStyle = '#d8b45a'; g.fillRect(0, 0, size, size);
    for (let k = 0; k < 900 * TQ; k++) { g.strokeStyle = r() < 0.5 ? 'rgba(160,120,40,0.5)' : 'rgba(250,225,140,0.5)'; const x = r() * size, y = r() * size; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y + 6 + r() * 6); g.stroke(); }
    return textura(c);
  });
}
// Chapa ondulada de metal (hangares, oficina).
export function chapaOndulada() {
  return once('chapa', () => {
    const size = S(128), c = tela(size, size), g = pincel(c), im = g.createImageData(size, size), d = im.data, n = ruido(size, 2, 3, 681);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x, k = 0.75 + Math.sin(x / size * Math.PI * 2 * 12) * 0.18 + n[i] * 0.1; d[i * 4] = 200 * k; d[i * 4 + 1] = 204 * k; d[i * 4 + 2] = 208 * k; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    return textura(c);
  });
}
// Listras vermelhas e brancas do farol.
export function listrasFarol() {
  return once('farol', () => {
    const w = S(64), h = S(256), c = tela(w, h), g = pincel(c);
    for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#c62828' : '#fafafa'; g.fillRect(0, k * h / 6, w, h / 6); }
    sujar(c, 0.08, 2, 691, 2);
    const t = textura(c); t.wrapT = THREE.ClampToEdgeWrapping; return t;
  });
}
// Painéis dos domos da Lua.
export function painelDomo() {
  return once('painel-domo', () => {
    const size = S(256), c = tela(size, size), g = pincel(c), r = mulberry32(701);
    g.fillStyle = '#e8edf2'; g.fillRect(0, 0, size, size);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const k = 0.9 + r() * 0.12; g.fillStyle = css(232 * k, 237 * k, 242 * k); g.fillRect(x * size / 8 + 1.5, y * size / 4 + 1.5, size / 8 - 3, size / 4 - 3); }
    g.fillStyle = 'rgba(80,90,100,0.6)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * size / 8 + 5, y * size / 4 + 5, 1.5, 0, 7); g.fill(); }
    return textura(c);
  });
}
// Tampa da porta secreta (metade com um desenho de lua).
export function tampaSecreta() {
  return once('tampa', () => {
    const size = S(256), c = tela(size, size), g = pincel(c), m = size / 2;
    g.fillStyle = '#5c6a7a'; g.fillRect(0, 0, size, size);
    g.strokeStyle = '#ffca28'; g.lineWidth = size * 0.04;
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(m + Math.cos(a) * size * 0.2, m + Math.sin(a) * size * 0.2); g.lineTo(m + Math.cos(a) * size * 0.46, m + Math.sin(a) * size * 0.46); g.stroke(); }
    g.fillStyle = '#80ffff'; g.beginPath(); g.arc(m, m, size * 0.16, 0, 7); g.fill();
    g.fillStyle = '#5c6a7a'; g.beginPath(); g.arc(m + size * 0.06, m - size * 0.04, size * 0.13, 0, 7); g.fill();
    return textura(c, { repete: false });
  });
}
// A Terra vista da Lua: oceanos, continentes e nuvens.
export function planetaTerra() {
  return once('planeta', () => {
    const w = S(512), h = S(256), c = tela(w, h), g = pincel(c), im = g.createImageData(w, h), d = im.data;
    const n = ruido(w, 4, 6, 711), nv = ruido(w, 8, 5, 712);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = n[(y * 2 % w) * w + x], lat = Math.abs(y / h - 0.5) * 2;
      let col = k > 0.55 ? (lat > 0.82 ? [240, 244, 248] : k > 0.68 ? [140, 120, 80] : [70, 140, 60]) : [24, 80, 170 + (0.55 - k) * 120];
      const nuv = nv[(y * 2 % w) * w + x]; if (nuv > 0.58) { const a = Math.min(1, (nuv - 0.58) * 5); col = col.map((v) => v + (250 - v) * a); }
      d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return textura(c, { repete: false });
  });
}
// Brilho redondo (sol artificial de Lunópolis).
export function brilho() {
  return once('brilho', () => {
    const w = S(128), c = tela(w, w), g = pincel(c), gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    return textura(c, { repete: false });
  });
}
