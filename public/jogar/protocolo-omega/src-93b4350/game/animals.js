// Animais da cidade: cachorros, gatos, pombos, corvos e ratos. Eles aparecem perto de você, andam,
// comem do chão e fogem (os pássaros saem voando) quando você chega perto, corre ou atira.
// Os corpos são feitos com "lofts": anéis em volta de uma linha (como uma escultura), com peito fundo,
// cintura fina, anca, pescoço; pelo desenhado numa textura; pernas com juntas (ombro, cotovelo,
// joelho, jarrete) que dobram no passo; e cores com barriga mais clara e costas mais escuras.
import * as THREE from 'three';
import { G } from './ctx.js';
import { Audio } from '../core/audio.js';
import { CRATER_R, inMount, MAP, holeAt } from '../world/layout.js';
import { sphere, cone, box, prep, merge, xform } from '../world/geom.js';
const inCrater = (x, z) => Math.hypot(x, z) < CRATER_R;

// ---- texturas de pelo e pena (desenhadas uma vez) ----
function furTex(feather) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < (feather ? 900 : 5200); i++) {
    const px = Math.random() * 256, py = Math.random() * 256, l = feather ? 10 + Math.random() * 14 : 4 + Math.random() * 9, v = Math.floor(150 + Math.random() * 105);
    x.strokeStyle = `rgba(${v},${v},${v},${feather ? 0.55 : 0.8})`; x.lineWidth = feather ? 2.2 : 1 + Math.random();
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (Math.random() - 0.5) * 3, py + l * 0.5, px + (Math.random() - 0.5) * 4, py + l); x.stroke();
  }
  if (feather) for (let i = 0; i < 260; i++) { const px = Math.random() * 256, py = Math.random() * 256; x.strokeStyle = 'rgba(90,90,90,0.35)'; x.lineWidth = 1; x.beginPath(); x.arc(px, py, 7 + Math.random() * 5, 0.2, Math.PI - 0.2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let MATS = null;
function mats() {
  if (MATS) return MATS; const ft = furTex(false), pt = furTex(true);
  MATS = {
    fur: new THREE.MeshStandardMaterial({ vertexColors: true, map: ft, bumpMap: ft, bumpScale: 1.2, roughness: 0.92 }),
    feather: new THREE.MeshStandardMaterial({ vertexColors: true, map: pt, bumpMap: pt, bumpScale: 0.8, roughness: 0.62 }),
    gloss: new THREE.MeshStandardMaterial({ vertexColors: true, map: pt, roughness: 0.38, metalness: 0.08 }),
    wet: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18 }), // olhos, nariz, focinho úmido
  };
  return MATS;
}

const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const _T = new THREE.Vector3(), _S = new THREE.Vector3(), _U = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
// Loft: anéis elípticos em volta de uma linha. pts: [[x,y,z, rx, ry], ...]. color(up, t, side) → [r,g,b]
function loft(pts, seg, color, uvLen = 6) {
  const pos = [], nor = [], uv = [], col = [], idx = []; const n = pts.length; let vAcc = 0;
  for (let i = 0; i < n; i++) {
    const P = pts[i], A = pts[Math.max(0, i - 1)], B = pts[Math.min(n - 1, i + 1)];
    _T.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
    _S.crossVectors(_T, _Y); if (_S.lengthSq() < 1e-6) _S.set(1, 0, 0); _S.normalize(); _U.crossVectors(_S, _T).normalize();
    if (i) vAcc += Math.hypot(P[0] - pts[i - 1][0], P[1] - pts[i - 1][1], P[2] - pts[i - 1][2]);
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const rx = P[3], ry = P[4];
      pos.push(P[0] + _S.x * ca * rx + _U.x * sa * ry, P[1] + _S.y * ca * rx + _U.y * sa * ry, P[2] + _S.z * ca * rx + _U.z * sa * ry);
      const nx = _S.x * ca / rx + _U.x * sa / ry, ny = _S.y * ca / rx + _U.y * sa / ry, nz = _S.z * ca / rx + _U.z * sa / ry; const nl = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / nl, ny / nl, nz / nl); uv.push(j / seg * 2, vAcc * uvLen);
      col.push(...color(sa, i / (n - 1), ca));
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// osso de perna: do ponto a até b, raio r0 → r1, com tampas
function limb(a, b, r0, r1, color, seg = 8) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, u = d.map((v) => v / L);
  const at = (t, r) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t, r, r];
  return loft([[a[0] - u[0] * r0 * 0.9, a[1] - u[1] * r0 * 0.9, a[2] - u[2] * r0 * 0.9, r0 * 0.25, r0 * 0.25], at(0, r0 * 0.9), at(0.25, r0), at(0.75, (r0 + r1) / 2), at(1, r1), [b[0] + u[0] * r1 * 0.8, b[1] + u[1] * r1 * 0.8, b[2] + u[2] * r1 * 0.8, r1 * 0.3, r1 * 0.3]], seg, color, 8);
}
const mk = (geos, m) => { const g = merge(geos.filter(Boolean)); const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const solid = (c) => () => c;

// ---- cachorros e gatos ----
const DOGS = [ // cor das costas, cor da barriga, manchas brancas, orelha em pé, rabo enrolado, tamanho
  { back: [0.36, 0.24, 0.14], belly: [0.62, 0.48, 0.32], white: 0, ear: 'up', tail: 'up', s: 1 },          // vira-lata caramelo
  { back: [0.08, 0.07, 0.06], belly: [0.42, 0.28, 0.16], white: 0, ear: 'up', tail: 'down', s: 1.1 },       // preto e castanho
  { back: [0.7, 0.55, 0.34], belly: [0.88, 0.78, 0.6], white: 0, ear: 'flop', tail: 'down', s: 1.05 },      // amarelo
  { back: [0.12, 0.1, 0.09], belly: [0.85, 0.83, 0.8], white: 1, ear: 'flop', tail: 'up', s: 0.85 },        // preto e branco
  { back: [0.5, 0.48, 0.45], belly: [0.72, 0.7, 0.66], white: 0.5, ear: 'up', tail: 'up', s: 1.15 },        // cinza tipo lobo
  { back: [0.55, 0.3, 0.14], belly: [0.9, 0.86, 0.8], white: 1, ear: 'flop', tail: 'down', s: 0.75 },       // pequeno, malhado
];
const CATS = [
  { back: [0.06, 0.06, 0.06], belly: [0.12, 0.11, 0.1], stripes: 0, eye: [0.75, 0.62, 0.1] },
  { back: [0.72, 0.38, 0.14], belly: [0.92, 0.75, 0.52], stripes: 1, eye: [0.7, 0.6, 0.15] },
  { back: [0.42, 0.4, 0.38], belly: [0.7, 0.68, 0.64], stripes: 1, eye: [0.45, 0.62, 0.25] },
  { back: [0.9, 0.88, 0.84], belly: [0.96, 0.95, 0.93], stripes: 0, eye: [0.35, 0.55, 0.8] },
  { back: [0.3, 0.22, 0.15], belly: [0.82, 0.8, 0.76], stripes: 1, eye: [0.6, 0.6, 0.2] },
];
function coat(T, sx = 1) {
  // cor do pelo: costas mais escuras, barriga e peito mais claros, listras de gato, branco no peito
  return (up, t, side, zpos) => {
    let c = lerp3(T.belly, T.back, Math.min(1, Math.max(0, up * 0.8 + 0.55)));
    if (T.stripes && up > -0.2) { const st = Math.sin(t * 34 + side * 2) > 0.45 ? 0.62 : 1; c = c.map((v) => v * st); }
    if (T.white && up < -0.1 + (T.white > 0.7 ? 0.5 : 0) && t > 0.55) c = lerp3(c, [0.9, 0.88, 0.84], Math.min(1, (0.2 - up) * T.white));
    const n = 0.92 + Math.random() * 0.08; return c.map((v) => v * n * sx);
  };
}
function quad(kind) {
  const M = mats(); const cat = kind === 'cat'; const T = cat ? CATS[Math.floor(Math.random() * CATS.length)] : DOGS[Math.floor(Math.random() * DOGS.length)];
  const S = cat ? 0.55 : 0.92 * T.s; const C = coat(T), CL = coat({ ...T, back: T.belly }), DARK = [0.05, 0.04, 0.035], PINK = [0.75, 0.45, 0.45];
  const g = new THREE.Group(); const root = new THREE.Group(); root.scale.setScalar(S); g.add(root); const body = new THREE.Group(); root.add(body);
  // tronco + pescoço (gato: mais comprido e baixo, costas arqueadas)
  const bp = cat ? [
    [0, 0.47, -0.46, 0.02, 0.02], [0, 0.48, -0.43, 0.11, 0.11], [0, 0.5, -0.35, 0.14, 0.14], [0, 0.51, -0.22, 0.13, 0.13], [0, 0.505, -0.06, 0.125, 0.13],
    [0, 0.49, 0.1, 0.13, 0.145], [0, 0.475, 0.22, 0.12, 0.145], [0, 0.51, 0.3, 0.105, 0.12], [0, 0.59, 0.36, 0.09, 0.09], [0, 0.66, 0.41, 0.075, 0.075], [0, 0.69, 0.44, 0.03, 0.03],
  ] : [
    [0, 0.5, -0.46, 0.02, 0.02], [0, 0.5, -0.42, 0.11, 0.115], [0, 0.49, -0.33, 0.145, 0.15], [0, 0.49, -0.19, 0.135, 0.14], [0, 0.495, -0.05, 0.125, 0.135],
    [0, 0.465, 0.09, 0.145, 0.18], [0, 0.45, 0.2, 0.15, 0.195], [0, 0.48, 0.3, 0.135, 0.165], [0, 0.57, 0.37, 0.11, 0.115], [0, 0.65, 0.42, 0.092, 0.092], [0, 0.71, 0.45, 0.03, 0.03],
  ];
  body.add(mk([loft(bp, 16, C)], M.fur));
  // cabeça: crânio + focinho; olhos úmidos, nariz, orelhas
  const head = new THREE.Group(); head.position.set(0, cat ? 0.7 : 0.72, cat ? 0.45 : 0.46); head.scale.setScalar(cat ? 1.3 : 1.28); body.add(head);
  const hp = cat ? [[0, 0, -0.07, 0.01, 0.01], [0, 0.005, -0.05, 0.065, 0.06], [0, 0.01, 0, 0.078, 0.07], [0, 0, 0.045, 0.066, 0.058], [0, -0.012, 0.075, 0.042, 0.036], [0, -0.016, 0.092, 0.026, 0.022], [0, -0.018, 0.1, 0.006, 0.006]]
    : [[0, 0, -0.08, 0.01, 0.01], [0, 0.005, -0.06, 0.06, 0.062], [0, 0.012, -0.01, 0.072, 0.07], [0, 0.005, 0.04, 0.062, 0.058], [0, -0.018, 0.085, 0.045, 0.042], [0, -0.024, 0.14, 0.036, 0.032], [0, -0.026, 0.175, 0.026, 0.022], [0, -0.026, 0.185, 0.006, 0.006]];
  const hg = [loft(hp, 14, C)];
  if (!cat) hg.push(loft([[0, -0.05, 0.03, 0.01, 0.01], [0, -0.052, 0.05, 0.035, 0.016], [0, -0.05, 0.12, 0.026, 0.012], [0, -0.048, 0.16, 0.006, 0.006]], 10, CL)); // mandíbula
  head.add(mk(hg, M.fur));
  const eyeC = cat ? T.eye : [0.24, 0.14, 0.06]; const wet = [];
  for (const sd of [-1, 1]) {
    const ex = sd * (cat ? 0.04 : 0.042), ey = cat ? 0.022 : 0.026, ez = cat ? 0.052 : 0.045;
    wet.push(sphere(cat ? 0.017 : 0.014, ex, ey, ez, eyeC, { ws: 10, hs: 8 }));
    wet.push(sphere(cat ? 0.012 : 0.009, ex + sd * 0.003, ey, ez + (cat ? 0.009 : 0.007), DARK, { ws: 8, hs: 6, sx: cat ? 0.35 : 1 })); // pupila (de gato é fina)
  }
  wet.push(sphere(cat ? 0.011 : 0.019, 0, cat ? -0.008 : -0.01, cat ? 0.098 : 0.178, cat ? PINK : DARK, { ws: 10, hs: 7, sy: 0.75 })); // nariz
  head.add(mk(wet, M.wet));
  const ears = [];
  for (const sd of [-1, 1]) {
    if (cat || T.ear === 'up') { const e = cone(cat ? 0.035 : 0.033, cat ? 0.07 : 0.075, 4, 0, 0, 0, T.back, { sz: 0.35 }); xform(e, sd * 0.045, 0.045, -0.015, -0.15, sd * 0.3, sd * 0.35); ears.push(e);
      const inn = cone(cat ? 0.024 : 0.022, cat ? 0.05 : 0.055, 4, 0, 0, 0, cat ? PINK : T.belly, { sz: 0.2 }); xform(inn, sd * 0.045, 0.047, -0.005, -0.15, sd * 0.3, sd * 0.35); ears.push(inn); }
    else { const e = sphere(0.04, 0, 0, 0, T.back.map((v) => v * 0.85), { ws: 8, hs: 6, sx: 0.25, sy: 1.1, sz: 0.65 }); xform(e, sd * 0.07, -0.025, -0.01, 0, 0, sd * 0.25); ears.push(e); }
  }
  head.add(mk(ears, M.fur));
  // rabo
  const tail = new THREE.Group(); tail.position.set(0, cat ? 0.5 : 0.51, cat ? -0.44 : -0.42); body.add(tail);
  const tp = cat ? [[0, 0, 0, 0.028, 0.028], [0, 0.02, -0.12, 0.025, 0.025], [0, 0.1, -0.24, 0.023, 0.023], [0, 0.24, -0.3, 0.022, 0.022], [0, 0.38, -0.28, 0.02, 0.02], [0, 0.44, -0.22, 0.016, 0.016], [0, 0.45, -0.2, 0.004, 0.004]]
    : T.tail === 'up' ? [[0, 0, 0, 0.035, 0.035], [0, 0.07, -0.08, 0.03, 0.03], [0, 0.16, -0.12, 0.026, 0.026], [0, 0.24, -0.1, 0.02, 0.02], [0, 0.28, -0.05, 0.012, 0.012], [0, 0.285, -0.035, 0.003, 0.003]]
      : [[0, 0, 0, 0.035, 0.035], [0, -0.04, -0.08, 0.03, 0.03], [0, -0.13, -0.13, 0.026, 0.026], [0, -0.23, -0.15, 0.02, 0.02], [0, -0.3, -0.15, 0.012, 0.012], [0, -0.32, -0.15, 0.003, 0.003]];
  tail.add(mk([loft(tp, 8, C, 10)], M.fur));
  // pernas com juntas
  const legs = [];
  const paw = (x, y, z) => sphere(0.038, x, y, z, T.white > 0.7 ? [0.88, 0.86, 0.82] : T.back.map((v) => v * 0.9), { ws: 8, hs: 6, sx: 0.95, sy: 0.55, sz: 1.35 });
  const LC = coat({ ...T, belly: lerp3(T.back, T.belly, 0.4) });
  for (const [sd, front] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) {
    const hip = new THREE.Group(); body.add(hip);
    if (front) { hip.position.set(sd * 0.075, cat ? 0.45 : 0.44, cat ? 0.22 : 0.22);
      hip.add(mk([limb([0, 0.07, 0.01], [0, -0.18, -0.015], 0.075, 0.038, LC)], M.fur)); // braço com ombro
      const knee = new THREE.Group(); knee.position.set(0, -0.18, -0.015); hip.add(knee);
      knee.add(mk([limb([0, 0, 0], [0, -0.215, 0.005], 0.034, 0.026, LC), paw(0, -0.235, 0.025)], M.fur));
      legs.push({ hip, knee, front: 1, off: sd < 0 ? 0.25 : 0.75 });
    } else { hip.position.set(sd * 0.08, cat ? 0.485 : 0.478, cat ? -0.32 : -0.3);
      hip.add(mk([limb([0, 0.06, 0.0], [0, -0.17, 0.06], 0.1, 0.045, LC)], M.fur)); // coxa grossa
      const knee = new THREE.Group(); knee.position.set(0, -0.17, 0.06); hip.add(knee);
      knee.add(mk([limb([0, 0, 0], [0, -0.13, -0.075], 0.04, 0.027, LC)], M.fur));
      const hock = new THREE.Group(); hock.position.set(0, -0.13, -0.075); knee.add(hock);
      hock.add(mk([limb([0, 0, 0], [0, -0.155, 0.005], 0.026, 0.023, LC), paw(0, -0.17, 0.03)], M.fur));
      legs.push({ hip, knee, hock, front: 0, off: sd < 0 ? 0 : 0.5 });
    }
  }
  return { g, body, head, tail, legs, s: S, cat };
}

// ---- pombos e corvos ----
function bird(kind) {
  const M = mats(); const crow = kind === 'crow'; const S = crow ? 1.35 : 1;
  const P = crow ? { body: [0.05, 0.05, 0.06], head: [0.04, 0.04, 0.05], neck: [0.06, 0.06, 0.1], wing: [0.05, 0.05, 0.06], bar: [0.03, 0.03, 0.04] }
    : [{ body: [0.55, 0.57, 0.62], head: [0.38, 0.4, 0.46], neck: [0.32, 0.5, 0.42], wing: [0.62, 0.64, 0.68], bar: [0.16, 0.16, 0.18] },
       { body: [0.42, 0.42, 0.45], head: [0.3, 0.3, 0.34], neck: [0.4, 0.32, 0.45], wing: [0.5, 0.5, 0.52], bar: [0.12, 0.12, 0.13] },
       { body: [0.62, 0.52, 0.44], head: [0.5, 0.42, 0.36], neck: [0.35, 0.48, 0.38], wing: [0.72, 0.64, 0.56], bar: [0.4, 0.28, 0.2] },
       { body: [0.8, 0.8, 0.8], head: [0.72, 0.72, 0.74], neck: [0.6, 0.7, 0.62], wing: [0.86, 0.86, 0.86], bar: [0.45, 0.45, 0.48] }][Math.floor(Math.random() * 4)];
  const mat = crow ? M.gloss : M.feather;
  const g = new THREE.Group(); const root = new THREE.Group(); root.scale.setScalar(S); g.add(root); const body = new THREE.Group(); root.add(body);
  const bc = (up, t) => { let c = lerp3(P.body, P.body.map((v) => v * 1.12), Math.max(0, -up)); if (t > 0.62 && t < 0.9) c = lerp3(c, P.neck, Math.sin((t - 0.62) / 0.28 * Math.PI)); if (t >= 0.86) c = lerp3(c, P.head, (t - 0.86) / 0.14); return c; };
  body.add(mk([loft([[0, 0.125, -0.115, 0.012, 0.01], [0, 0.125, -0.09, 0.035, 0.03], [0, 0.125, -0.04, 0.056, 0.058], [0, 0.13, 0.02, 0.064, 0.07], [0, 0.145, 0.065, 0.055, 0.06], [0, 0.175, 0.095, 0.036, 0.038], [0, 0.205, 0.11, 0.028, 0.028], [0, 0.22, 0.115, 0.006, 0.006]], 14, bc, 4)], mat));
  // cauda em leque
  const tg = []; for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.11; const f = box(0.022, 0.004, 0.085, 0, 0, 0, 0, k % 2 ? P.wing : P.wing.map((v) => v * 0.9), 1); xform(f, Math.sin(a) * 0.02, 0.122, -0.11 - Math.cos(a) * 0.02, 0.08, a, 0); tg.push(f); }
  tg.push(box(0.07, 0.005, 0.016, 0, 0.12, -0.19, 0, P.bar, 1)); // faixa escura na ponta
  body.add(mk(tg, mat));
  const head = new THREE.Group(); head.position.set(0, 0.225, crow ? 0.125 : 0.12); body.add(head);
  head.add(mk([sphere(0.03, 0, 0, 0, P.head, { ws: 12, hs: 9, sz: 1.15 })], mat));
  const hw = [cone(crow ? 0.011 : 0.006, crow ? 0.05 : 0.026, 6, 0, 0, 0, crow ? [0.04, 0.04, 0.045] : [0.2, 0.17, 0.16])];
  xform(hw[0], 0, -0.004, 0.03, Math.PI / 2 + 0.12, 0, 0);
  if (!crow) hw.push(sphere(0.006, 0, 0.004, 0.032, [0.85, 0.85, 0.82], { ws: 6, hs: 4, sx: 1.4 })); // cera branca do bico do pombo
  for (const sd of [-1, 1]) { hw.push(sphere(0.0075, sd * 0.021, 0.008, 0.012, crow ? [0.05, 0.05, 0.05] : [0.85, 0.4, 0.1], { ws: 8, hs: 6 })); hw.push(sphere(0.0045, sd * 0.025, 0.008, 0.014, [0.02, 0.02, 0.02], { ws: 6, hs: 4 })); }
  head.add(mk(hw, M.wet));
  // asas: penas primárias, secundárias e coberteiras. Montadas abertas (para o lado); fechadas ficam deitadas nas costas
  const wings = [];
  for (const sd of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(sd * 0.05, 0.155, 0.03); body.add(w); const pw = [];
    const cov = sphere(0.07, sd * 0.07, 0, -0.01, P.wing, { ws: 10, hs: 6, sy: 0.12, sz: 0.55 }); pw.push(cov);
    pw.push(box(0.11, 0.006, 0.014, sd * 0.065, 0.004, -0.03, 0, P.bar, 1)); pw.push(box(0.1, 0.006, 0.014, sd * 0.07, 0.004, -0.055, 0, P.bar, 1)); // 2 faixas escuras
    for (let k = 0; k < 6; k++) { const f = box(0.03, 0.004, 0.13 - k * 0.006, 0, 0, 0, 0, k < 4 ? P.wing.map((v) => v * 0.75) : P.wing, 1); xform(f, sd * (0.1 + k * 0.018), -0.002, -0.06 + k * 0.004, 0, sd * (0.1 + k * 0.15), 0); pw.push(f); } // primárias
    w.add(mk(pw, mat)); wings.push(w);
  }
  const legs = []; const leg = crow ? [0.05, 0.05, 0.05] : [0.72, 0.3, 0.3];
  for (const sd of [-1, 1]) { const L = new THREE.Group(); L.position.set(sd * 0.022, 0.085, 0.01); body.add(L); const lg = [limb([0, 0, 0], [0, -0.08, 0.005], 0.006, 0.005, solid(leg), 5)];
    for (const a of [-0.5, 0, 0.5]) lg.push(limb([0, -0.08, 0.005], [Math.sin(a) * 0.025, -0.083, 0.005 + Math.cos(a) * 0.025], 0.004, 0.003, solid(leg), 4)); lg.push(limb([0, -0.08, 0.005], [0, -0.083, -0.015], 0.004, 0.003, solid(leg), 4));
    L.add(mk(lg, M.wet)); legs.push({ hip: L, off: sd < 0 ? 0 : 0.5 }); }
  return { g, body, head, wings, legs, s: S * 0.25, bird: true };
}

// ---- ratos ----
function rat() {
  const M = mats(); const T = [{ back: [0.3, 0.27, 0.24], belly: [0.55, 0.52, 0.48] }, { back: [0.2, 0.18, 0.17], belly: [0.42, 0.4, 0.38] }, { back: [0.42, 0.36, 0.3], belly: [0.62, 0.58, 0.52] }][Math.floor(Math.random() * 3)];
  const C = coat(T), PINK = [0.78, 0.55, 0.52];
  const g = new THREE.Group(); const root = new THREE.Group(); g.add(root); const body = new THREE.Group(); root.add(body);
  body.add(mk([loft([[0, 0.045, -0.11, 0.01, 0.01], [0, 0.05, -0.1, 0.04, 0.035], [0, 0.058, -0.06, 0.055, 0.05], [0, 0.058, 0, 0.05, 0.046], [0, 0.052, 0.05, 0.036, 0.034], [0, 0.048, 0.08, 0.026, 0.025]], 14, C, 12)], M.fur));
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.085); body.add(head);
  head.add(mk([loft([[0, 0, -0.02, 0.01, 0.01], [0, 0.002, -0.005, 0.026, 0.024], [0, 0, 0.02, 0.02, 0.018], [0, -0.004, 0.045, 0.01, 0.009], [0, -0.005, 0.055, 0.003, 0.003]], 12, C, 12)], M.fur));
  const hw = [sphere(0.005, 0, -0.005, 0.055, PINK, { ws: 6, hs: 4 })];
  for (const sd of [-1, 1]) { hw.push(sphere(0.006, sd * 0.016, 0.008, 0.012, [0.02, 0.02, 0.02], { ws: 8, hs: 6 })); hw.push(sphere(0.014, sd * 0.017, 0.022, -0.006, PINK, { ws: 8, hs: 6, sx: 0.9, sy: 1, sz: 0.25 })); }
  head.add(mk(hw, M.wet));
  const tail = new THREE.Group(); tail.position.set(0, 0.045, -0.105); body.add(tail);
  tail.add(mk([loft([[0, 0, 0, 0.009, 0.009], [0.01, -0.02, -0.06, 0.007, 0.007], [-0.01, -0.035, -0.13, 0.005, 0.005], [0.015, -0.04, -0.2, 0.0035, 0.0035], [0.02, -0.04, -0.23, 0.001, 0.001]], 6, solid(PINK.map((v) => v * 0.85)))], M.wet));
  const legs = [];
  for (const [sd, front] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) { const L = new THREE.Group(); L.position.set(sd * 0.03, 0.035, front ? 0.045 : -0.05); body.add(L);
    L.add(mk([limb([0, 0, 0], [0, -0.032, 0.006], 0.008, 0.005, solid(T.back), 5), sphere(0.007, 0, -0.034, 0.012, PINK, { ws: 6, hs: 4, sy: 0.4, sz: 1.6 })], M.fur)); legs.push({ hip: L, front, off: front ? (sd < 0 ? 0.25 : 0.75) : (sd < 0 ? 0 : 0.5) }); }
  return { g, body, head, tail, legs, s: 0.3 };
}

const KINDS = [['pigeons', 30], ['dog', 18], ['cat', 16], ['rat', 18], ['crow', 10]];
const MAX = 22;

export class Animals {
  constructor(scene, world, plan) {
    this.scene = scene; this.world = world; this.plan = plan; this.list = []; this.t = 0; this.spawnT = 0;
    this.group = new THREE.Group(); scene.add(this.group);
  }
  pickKind() { const tot = KINDS.reduce((a, k) => a + k[1], 0); let r = Math.random() * tot; for (const [k, w] of KINDS) { if ((r -= w) < 0) return k; } return 'dog'; }
  okSpot(x, z) {
    if (holeAt(x, z) || inCrater(x, z) || inMount(x, z) || z > MAP.COAST - 3 || Math.abs(x) > MAP.HALF - 5 || Math.abs(z) > MAP.HALF - 5) return false;
    for (const b of this.world.col.query(x - 0.6, z - 0.6, x + 0.6, z + 0.6)) if (b.y1 > 0.3 && b.kind !== 'ground' && b.walk !== false) { const dx = x - b.x, dz = z - b.z; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) < b.hx + 0.5 && Math.abs(lz) < b.hz + 0.5) return false; }
    for (const w of this.plan.waters || []) if (x > w.x0 - 1 && x < w.x1 + 1 && z > w.z0 - 1 && z < w.z1 + 1) return false;
    return true;
  }
  add(kind, x, z) {
    let m; if (kind === 'dog' || kind === 'cat') m = quad(kind);
    else if (kind === 'rat') m = rat(); else m = bird(kind === 'crow' ? 'crow' : 'pigeon');
    const a = { kind: kind === 'pigeons' ? 'pigeon' : kind, m, p: new THREE.Vector3(x, 0, z), yaw: Math.random() * 6.28, sp: 0, want: 0, state: 'idle', t: Math.random() * 3, ph: Math.random() * 6, vy: 0, fly: 0, flee: 0 };
    a.m.g.position.copy(a.p); this.group.add(a.m.g); this.list.push(a); return a;
  }
  spawn(P) {
    for (let tries = 0; tries < 6; tries++) {
      const ang = Math.random() * 6.28, r = 22 + Math.random() * 40; const x = P.p.x + Math.cos(ang) * r, z = P.p.z + Math.sin(ang) * r;
      if (!this.okSpot(x, z)) continue;
      const k = this.pickKind();
      if (k === 'pigeons') { const n = 3 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) { const xx = x + (Math.random() - 0.5) * 3, zz = z + (Math.random() - 0.5) * 3; if (this.okSpot(xx, zz)) this.add('pigeons', xx, zz); } }
      else if (k === 'dog' && Math.random() < 0.35) { for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) this.add('dog', x + (Math.random() - 0.5) * 2, z + (Math.random() - 0.5) * 2); } // matilha
      else this.add(k, x, z);
      return;
    }
  }
  remove(a) { this.group.remove(a.m.g); a.dead = true; }
  update(dt, P) {
    const show = !P.level && G.state === 'play'; this.group.visible = show; if (!show) return;
    this.t += dt; this.spawnT -= dt;
    if (this.spawnT <= 0 && this.list.length < MAX) { this.spawnT = 0.7; this.spawn(P); }
    const noise = G.noises.find((n) => n.kind !== 'step' && G.time - n.t < 0.3 && (n.r || 0) > 8);
    const col = this.world.col;
    for (const a of this.list) {
      const dx = a.p.x - P.p.x, dz = a.p.z - P.p.z; const d = Math.hypot(dx, dz);
      if (d > 95 || a.p.y > 40) { this.remove(a); continue; }
      const bird = a.kind === 'pigeon' || a.kind === 'crow';
      // medo: você perto (mais longe se estiver correndo), tiro por perto
      const scare = a.kind === 'dog' ? 3.5 : a.kind === 'cat' ? 6 : a.kind === 'rat' ? 4 : 6.5;
      const ps = P.speedNow || 0;
      if ((d < scare * (ps > 5 ? 1.8 : 1) || (noise && Math.hypot(noise.x - a.p.x, noise.z - a.p.z) < noise.r)) && a.state !== 'fly') {
        if (bird) { a.state = 'fly'; a.vy = 2.5 + Math.random() * 1.5; a.yaw = Math.atan2(dx, dz) + (Math.random() - 0.5); if (Math.random() < 0.3) Audio.play('flap', { pos: a.p }); }
        else if (a.state !== 'flee') { a.state = 'flee'; a.flee = 2.5 + Math.random() * 2; a.yaw = Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.8;
          if (a.kind === 'dog' && Math.random() < 0.6) Audio.play('bark', { pos: a.p, n: 2 + Math.floor(Math.random() * 2) }); else if (a.kind === 'cat' && Math.random() < 0.4) Audio.play('meow', { pos: a.p }); else if (a.kind === 'rat') Audio.play('squeak', { pos: a.p }); }
      }
      a.t -= dt;
      if (a.state === 'fly') {
        a.vy = Math.min(5, a.vy + dt * 1.5); a.p.y += a.vy * dt; a.sp = 6;
      } else if (a.state === 'flee') {
        a.flee -= dt; a.want = a.kind === 'dog' ? 6.5 : a.kind === 'cat' ? 6 : a.kind === 'rat' ? 4 : 2; if (a.flee <= 0) { a.state = 'idle'; a.t = 1 + Math.random() * 2; }
      } else if (a.t <= 0) {
        // anda um pouco, para, cheira o chão, senta...
        a.state = Math.random() < 0.55 ? 'walk' : 'idle'; a.t = 1.5 + Math.random() * 4;
        if (a.state === 'walk') a.yaw += (Math.random() - 0.5) * 2.2;
        a.want = a.state === 'walk' ? (a.kind === 'dog' ? 1.2 : a.kind === 'cat' ? 0.8 : a.kind === 'rat' ? 1.6 : 0.4) : 0;
        if (a.kind === 'dog' && Math.random() < 0.06) Audio.play('bark', { pos: a.p, n: 1, vol: 0.35 });
        if (a.kind === 'pigeon' && Math.random() < 0.15) Audio.play('coo', { pos: a.p });
      }
      if (a.state !== 'fly') {
        a.sp += (a.want - a.sp) * Math.min(1, dt * 4);
        a.p.x += Math.sin(a.yaw) * a.sp * dt; a.p.z += Math.cos(a.yaw) * a.sp * dt;
        // não atravessa paredes nem carros: quando bate, vira
        const ox = a.p.x, oz = a.p.z; const gnd = col.resolve(a.p, 0.25 * a.m.s + 0.05, 0.4, 0.35, 0);
        if (Math.abs(a.p.x - ox) + Math.abs(a.p.z - oz) > 0.001) a.yaw += 1.2 + Math.random();
        a.p.y += ((gnd || 0) - a.p.y) * Math.min(1, dt * 10);
        if (!this.okSpot(a.p.x, a.p.z) && Math.random() < dt * 3) a.yaw += Math.PI;
      } else { a.p.x += Math.sin(a.yaw) * a.sp * dt; a.p.z += Math.cos(a.yaw) * a.sp * dt; }
      // animação
      const g = a.m.g; g.position.copy(a.p); g.rotation.y = a.yaw;
      const stride = a.kind === 'dog' ? 0.62 * a.m.s : a.kind === 'cat' ? 0.38 : a.kind === 'rat' ? 0.09 : 0.07;
      const run = a.sp > (a.kind === 'rat' ? 1.5 : 2.6);
      a.ph += dt * (a.sp / (stride * (run ? 1.7 : 1)) * Math.PI + (bird ? 0 : 0.2));
      const mv = Math.min(1, a.sp / (a.kind === 'rat' ? 0.6 : bird ? 0.2 : 0.8));
      if (bird) {
        const flying = a.state === 'fly'; const fl = Math.sin(this.t * 20 + a.ph) * 0.9;
        a.m.wings.forEach((w, i) => { const sd = i ? 1 : -1; w.rotation.set(flying ? 0.05 : 0.12, flying ? sd * 0.1 : sd * 1.5, flying ? sd * fl : sd * -0.18); w.scale.setScalar(flying ? 1 : 0.78); });
        a.m.body.rotation.x = flying ? -0.25 : 0;
        for (const L of a.m.legs) L.hip.rotation.x = flying ? 1.1 : Math.sin(a.ph + L.off * Math.PI * 2) * 0.65 * mv;
        // pombo anda balançando a cabeça para frente e para trás; parado, bica o chão
        a.m.head.rotation.x = !flying && a.sp < 0.05 ? Math.max(0, Math.sin(this.t * 4 + a.ph * 3)) * 1.0 : 0;
        a.m.head.position.z = (a.kind === 'crow' ? 0.125 : 0.12) + (!flying ? Math.sin(a.ph * 2) * 0.018 * mv : 0);
        a.m.body.position.y = 0;
      } else {
        for (const L of a.m.legs) {
          const ph = a.ph + L.off * Math.PI * 2; const sn = Math.sin(ph), lift = Math.max(0, -Math.cos(ph)) * mv;
          L.hip.rotation.x = sn * (run ? 0.75 : 0.42) * mv;
          if (L.knee) { if (L.front) L.knee.rotation.x = lift * (run ? 1.4 : 0.95); else { L.knee.rotation.x = -lift * 0.5; if (L.hock) L.hock.rotation.x = lift * 0.95; } }
        }
        const sniff = a.sp < 0.1 && a.state === 'idle';
        a.m.head.rotation.x = sniff ? 0.45 + Math.sin(this.t * 3 + a.ph) * 0.12 : a.state === 'flee' ? -0.12 : Math.sin(a.ph * 2) * 0.04 * mv;
        a.m.head.rotation.y = sniff ? Math.sin(this.t * 0.7 + a.ph) * 0.35 : 0;
        a.m.body.position.y = (run ? Math.abs(Math.sin(a.ph)) * 0.03 : Math.abs(Math.sin(a.ph * 2)) * 0.008) * mv;
        a.m.body.rotation.x = run ? Math.sin(a.ph * 2) * 0.05 : 0;
        if (a.m.tail) { if (a.kind === 'dog') a.m.tail.rotation.y = Math.sin(this.t * (a.state === 'flee' ? 3 : 10) + a.ph) * (a.state === 'flee' ? 0.15 : 0.55); else { a.m.tail.rotation.y = Math.sin(this.t * 1.3 + a.ph) * 0.35; a.m.tail.rotation.x = a.kind === 'cat' ? Math.sin(this.t * 0.9) * 0.12 : 0; } }
      }
    }
    if (this.list.some((a) => a.dead)) this.list = this.list.filter((a) => !a.dead);
  }
  clear() { for (const a of this.list) this.group.remove(a.m.g); this.list = []; }
}
