// Espada de aço escuro com um veio de energia azul no meio da lâmina. A mão segura na origem, ponta para +Y, fio em ±X.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';

let M = null;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

function mats() {
  if (M) return M; const rng = new RNG(404);
  // aço: riscos de polimento ao comprido, arranhões, manchas de têmpera e marcas de batalha
  const [c, x] = canvas(256, 1024), [r, rx] = canvas(256, 1024);
  x.fillStyle = '#8b9096'; x.fillRect(0, 0, 256, 1024); rx.fillStyle = 'rgb(0,96,255)'; rx.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 90; i++) { const px = rng.range(0, 256), py = rng.range(0, 1024), s = rng.range(20, 90); const g = x.createRadialGradient(px, py, 0, px, py, s); const d = rng.chance(0.6); g.addColorStop(0, d ? 'rgba(38,42,50,.35)' : 'rgba(176,184,192,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - s, py - s, s * 2, s * 2); const q = rx.createRadialGradient(px, py, 0, px, py, s); q.addColorStop(0, d ? 'rgba(0,165,235,.5)' : 'rgba(0,60,255,.4)'); q.addColorStop(1, 'rgba(0,96,255,0)'); rx.fillStyle = q; rx.fillRect(px - s, py - s, s * 2, s * 2); }
  for (let i = 0; i < 1500; i++) { x.fillStyle = rng.chance(0.5) ? `rgba(20,22,26,${rng.range(0.04, 0.16)})` : `rgba(230,236,242,${rng.range(0.03, 0.13)})`; x.fillRect(rng.range(0, 256), rng.range(-80, 1024), 1, rng.range(40, 260)); }
  for (let i = 0; i < 46; i++) { const a = rng.range(-0.9, 0.9), l = rng.range(8, 60), px = rng.range(0, 256), py = rng.range(0, 1024); for (const [k, s] of [[x, 'rgba(226,232,238,.6)'], [rx, 'rgb(0,60,255)']]) { k.strokeStyle = s; k.lineWidth = rng.range(0.6, 1.5); k.beginPath(); k.moveTo(px, py); k.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); k.stroke(); } }
  // energia: veio irregular, forte perto da guarda e sumindo em direção à ponta
  const [e, ex] = canvas(64, 1024); ex.fillStyle = '#000'; ex.fillRect(0, 0, 64, 1024);
  const pts = []; { let px = 32; for (let y = 1024; y > 40; y -= 9) { px += rng.range(-6, 6) + (32 - px) * 0.18; pts.push([px, y]); } }
  ex.lineCap = 'round'; ex.filter = 'blur(1.2px)';
  for (const [w, col, a] of [[30, '18,96,150', 0.16], [15, '40,165,225', 0.4], [5, '170,240,255', 0.95]]) for (let q = 1; q < pts.length; q++) { const k = pts[q][1] / 1024, fl = 0.55 + 0.45 * Math.sin(q * 0.55) * Math.sin(q * 0.21 + 1); ex.strokeStyle = `rgba(${col},${a * Math.min(1, k * 1.4) * (w < 10 ? fl : 1)})`; ex.lineWidth = w * (0.5 + k * 0.6); ex.beginPath(); ex.moveTo(...pts[q - 1]); ex.lineTo(...pts[q]); ex.stroke(); }
  for (let q = 4; q < pts.length; q += 5) { const [px, y] = pts[q], d = rng.chance(0.5) ? 1 : -1; ex.strokeStyle = `rgba(90,200,245,${0.5 * y / 1024})`; ex.lineWidth = 2; ex.beginPath(); ex.moveTo(px, y); ex.lineTo(px + d * rng.range(8, 20), y - rng.range(12, 34)); ex.stroke(); }
  // couro: tiras enroladas, com costura e áreas gastas pela mão
  const [l, lx] = canvas(256, 256), [lb, bx] = canvas(256, 256); lx.fillStyle = '#54301f'; lx.fillRect(0, 0, 256, 256); { const g = lx.createLinearGradient(0, 0, 0, 256); for (let k = 0; k <= 4; k++) { g.addColorStop(Math.min(1, k / 4), 'rgba(12,6,3,.75)'); if (k < 4) g.addColorStop(k / 4 + 0.12, 'rgba(150,96,62,.25)'); } lx.fillStyle = g; lx.fillRect(0, 0, 256, 256); } bx.fillStyle = '#808080'; bx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { const px = rng.range(0, 256), py = rng.range(0, 256), s = rng.range(0.6, 2.4), v = rng.chance(0.5); lx.fillStyle = v ? 'rgba(20,10,6,.3)' : 'rgba(150,98,66,.22)'; lx.fillRect(px, py, s * 2, s); bx.fillStyle = v ? 'rgba(40,40,40,.4)' : 'rgba(200,200,200,.3)'; bx.fillRect(px, py, s * 2, s); }
  const S = (o) => new THREE.MeshStandardMaterial(o); const ct = tex(c, true), rt = tex(r), et = tex(e, true);
  M = {
    body: S({ map: ct, roughnessMap: rt, metalnessMap: rt, bumpMap: ct, bumpScale: 0.5, color: 0x8f979f, metalness: 0.72, roughness: 0.95, envMapIntensity: 1.5 }),
    edge: S({ map: ct, roughnessMap: rt, metalnessMap: rt, color: 0xffffff, metalness: 0.7, roughness: 0.6, envMapIntensity: 1.7 }),
    fuller: S({ color: 0x101418, metalness: 0.8, roughness: 0.4, emissive: 0xffffff, emissiveMap: et, emissiveIntensity: 1.7 }),
    dark: S({ map: ct, roughnessMap: rt, metalnessMap: rt, bumpMap: ct, bumpScale: 0.6, color: 0x5c636b, metalness: 0.7, roughness: 1.1, envMapIntensity: 1.3 }),
    worn: S({ map: ct, color: 0xb8bfc6, metalness: 0.75, roughness: 0.34, envMapIntensity: 1.5 }),
    leather: S({ map: tex(l, true), bumpMap: tex(lb), bumpScale: 1.6, color: 0xffffff, metalness: 0, roughness: 0.74 }),
    glow: S({ color: 0x0b2a36, emissive: 0x58d2ff, emissiveIntensity: 1.9, roughness: 0.3 }),
  };
  M.body.color.multiplyScalar(2.1); M.edge.color.multiplyScalar(2.6); M.dark.color.multiplyScalar(2.3); M.worn.color.multiplyScalar(1.9);
  return M;
}

// Lâmina: seção com fio, chanfro, plano e canaleta no meio, afinando até a ponta
function blade(add, m) {
  const L = 0.8, Y0 = 0.105, N = 44; const sets = { edge: [[], []], body: [[], []], fuller: [[], []] };
  const ring = (k) => { const tip = k > 0.86 ? (k - 0.86) / 0.14 : 0; const w = (0.0275 - 0.0065 * k) * (1 - Math.pow(tip, 1.7)), t = 0.0058 * (1 - 0.35 * k) * (1 - Math.pow(tip, 1.4)); const f = k < 0.74 ? 1 : Math.max(0, 1 - (k - 0.74) / 0.07); const y = Y0 + k * L;
    const half = (s) => [[w, 0], [w * 0.68, t * 0.86 * s], [w * (0.12 + 0.13 * f), t * s], [w * (0.06 + 0.12 * f), t * (1 - 0.62 * f) * s], [-w * (0.06 + 0.12 * f), t * (1 - 0.62 * f) * s], [-w * (0.12 + 0.13 * f), t * s], [-w * 0.68, t * 0.86 * s], [-w, 0]];
    return [half(1), half(-1), y, w]; };
  const KIND = ['edge', 'body', 'body', 'fuller', 'body', 'body', 'edge'];
  for (let i = 0; i < N; i++) { const k0 = i / N, k1 = (i + 1) / N, A = ring(k0), B = ring(k1);
    for (const s of [0, 1]) for (let q = 0; q < 7; q++) { const [P, U] = sets[KIND[q]]; const a = A[s][q], b = A[s][q + 1], c = B[s][q + 1], d = B[s][q]; const v = (p, y) => [p[0], y, p[1]]; const fu = KIND[q] === 'fuller'; const uv = (p, k, e) => (fu ? [e, k / 0.8] : [p[0] * 9 + 0.5 + s * 0.37, k]);
      const T = [[a, A[2], k0, 0], [b, A[2], k0, 1], [c, B[2], k1, 1], [d, B[2], k1, 0]]; for (const j of s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const o = T[j]; P.push(...v(o[0], o[1])); const w = uv(o[0], o[2], o[3]); U.push(w[0], Math.min(0.995, w[1])); } } }
  for (const n in sets) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sets[n][0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(sets[n][1], 2)); g.computeVertexNormals(); add(g, m[n]); }
}

export function buildSword() {
  const m = mats(), g = new THREE.Group(); const add = (geo, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const plate = (pts, depth, bev, mt, z = 0) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2 }); e.translate(0, 0, -depth / 2 + z); { const u = e.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 5 + 0.5, u.getY(i) * 4); } return add(e, mt); };
  const both = (pts) => pts.concat(pts.slice().reverse().map(([x, y]) => [-x, y]));
  blade(add, m);
  // reforço da base da lâmina, com serrilhado dos lados e friso
  plate(both([[0.0, 0.1], [0.023, 0.1], [0.026, 0.125], [0.02, 0.165], [0.0145, 0.172], [0.0125, 0.128], [0.0, 0.122]]), 0.011, 0.0012, m.dark);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(0.0075, 0.0048, 0.0075), m.worn, s * 0.0275, 0.129 + k * 0.0095, 0, 0, 0, s * 0.45);
  // guarda angular: braços que descem e terminam em blocos chanfrados
  plate(both([[0, 0.106], [0.026, 0.106], [0.034, 0.097], [0.082, 0.086], [0.106, 0.09], [0.112, 0.082], [0.108, 0.069], [0.094, 0.066], [0.036, 0.074], [0.024, 0.066], [0, 0.066]]), 0.016, 0.0022, m.dark);
  for (const z of [-1, 1]) { plate(both([[0, 0.1], [0.018, 0.1], [0.022, 0.094], [0.022, 0.08], [0.016, 0.072], [0, 0.072]]), 0.003, 0.0014, m.worn, z * 0.0112); add(new THREE.BoxGeometry(0.0075, 0.018, 0.003), m.glow, 0, 0.086, z * 0.0138);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.05, 0.0024, 0.0018), m.worn, s * 0.06, 0.0845, z * 0.0104, 0, 0, -s * 0.22); add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.003, 6), m.worn, s * 0.1, 0.078, z * 0.011, Math.PI / 2); } }
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.015, 0.023, 0.025), m.dark, s * 0.108, 0.079, 0, 0, 0, -s * 0.2);
  // cabo: madeira por baixo e tiras de couro enroladas, com anéis de aço nas pontas
  const pr = []; for (let k = 0; k <= 60; k++) { const t = k / 60, wrap = (t * 9.5) % 1; pr.push(new THREE.Vector2(0.0142 + Math.sin(t * Math.PI) * 0.0016 + Math.pow(Math.sin(wrap * Math.PI), 0.5) * 0.0016, -0.115 + t * 0.175)); }
  const gg = new THREE.LatheGeometry(pr, 22); { const p = gg.attributes.position, u = gg.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + a / 6.283 * 0.0184); p.setZ(i, p.getZ(i) * 0.86); u.setXY(i, u.getX(i) * 2, u.getY(i) * 5); } gg.computeVertexNormals(); } add(gg, m.leather);
  for (const [y, r] of [[0.062, 0.0185], [-0.118, 0.018]]) { add(new THREE.CylinderGeometry(r, r * 0.94, 0.013, 8), m.dark, 0, y, 0); add(new THREE.TorusGeometry(r * 0.97, 0.0014, 6, 24), m.worn, 0, y + 0.005, 0, Math.PI / 2); }
  // pomo de seis lados com anel aceso
  const hex = (r, d, mt, z = 0) => { const s = new THREE.Shape(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2 }); e.translate(0, 0, -d / 2); add(e, mt, 0, -0.145, z); };
  hex(0.0245, 0.017, m.dark); for (const z of [-1, 1]) { hex(0.0165, 0.001, m.worn, z * 0.0105); add(new THREE.TorusGeometry(0.0088, 0.0016, 8, 26), m.glow, 0, -0.145, z * 0.0138); add(new THREE.CylinderGeometry(0.0038, 0.0038, 0.003, 6), m.dark, 0, -0.145, z * 0.014, Math.PI / 2); }
  return g;
}
