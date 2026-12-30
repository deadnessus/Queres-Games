// O Esperança: um navio cargueiro gigante parado no mar. De longe é um modelo no oceano; subindo pela escada você entra
// no nível "navio" (convés, refeitório, casa de máquinas e ponte de comando), com aliens e gente para salvar.
import * as THREE from 'three';
import { box, cyl, sphere, cone, mesh, merge } from './geom.js';
import { buildContainer } from './props.js';
import { waterMat } from './builder.js';
import { MAP } from './layout.js';
import { RNG } from '../core/utils.js';

export const NAVIO_Y = 3000; // altura do convés no nível isolado
export const NAVIO_AT = { x: 170, z: MAP.COAST + 150 }; // onde o navio fica no mar
const DECK = 9, SEA = -10.2; // altura do convés no mar; e o mar visto do convés
const BLUE = [0.09, 0.15, 0.24], RED = [0.36, 0.09, 0.07], WHITE = [0.82, 0.83, 0.8], STEEL = [0.36, 0.38, 0.4], RUSTY = [0.34, 0.2, 0.14], DARK = [0.12, 0.13, 0.14], YEL = [0.8, 0.58, 0.1];
// contorno do casco: [x, meia largura, altura da proa]
const ST = [[-58, 9.6, 0], [-55, 10.6, 0], [-48, 11, 0], [-20, 11, 0], [10, 11, 0], [34, 11, 0], [42, 10, 0], [48, 8.2, 0], [53, 5.8, 0], [57, 3.2, 0], [60, 0.35, 0]];

// placa com texto (pintura no casco, avisos)
export function label(text, w, h, bg, fg, o = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const ln = text.split('\n'); let fs = c.height / ln.length * 0.72;
  x.font = `800 ${fs}px "Chakra Petch", Arial, sans-serif`; const mw = Math.max(...ln.map((t) => x.measureText(t).width)); if (mw > c.width * 0.92) { fs *= c.width * 0.92 / mw; x.font = `800 ${fs}px "Chakra Petch", Arial, sans-serif`; }
  ln.forEach((t, i) => x.fillText(t, c.width / 2, c.height * (i + 0.5) / ln.length + fs * 0.05));
  if (o.worn) { x.globalCompositeOperation = 'destination-out'; const r = new RNG(text.length * 7 + 3); for (let k = 0; k < 160; k++) { x.globalAlpha = r.range(0.2, 0.8); x.fillRect(r.range(0, c.width), r.range(0, c.height), r.range(1, 12), r.range(1, 3)); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.glow ? new THREE.MeshBasicMaterial({ map: t, transparent: !bg }) : new THREE.MeshStandardMaterial({ map: t, transparent: !bg || !!o.worn, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
}

// chapa de aço pintada: emendas, rebites, sujeira leve e escorridos finos de ferrugem (branca: a cor vem de cada peça)
let STEEL_M = null;
export function steelMats() {
  if (STEEL_M) return STEEL_M; const S = 512, mk = (rust) => {
    const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = c.height = b.width = b.height = S; const x = c.getContext('2d'), y = b.getContext('2d'); const r = new RNG(rust ? 19 : 23);
    x.fillStyle = '#e4e4e2'; x.fillRect(0, 0, S, S); y.fillStyle = '#808080'; y.fillRect(0, 0, S, S);
    for (let k = 0; k < 260; k++) { x.fillStyle = r.chance(0.5) ? `rgba(255,255,255,${r.range(0.02, 0.07)})` : `rgba(60,60,62,${r.range(0.015, 0.05)})`; x.beginPath(); x.ellipse(r.range(0, S), r.range(0, S), r.range(10, 70), r.range(8, 50), r.range(0, 3), 0, 7); x.fill(); }
    for (let k = 0; k < 420; k++) { x.strokeStyle = `rgba(${r.chance(0.5) ? '255,255,255' : '70,70,72'},${r.range(0.05, 0.16)})`; x.lineWidth = r.range(0.5, 1.2); const a = r.range(0, S), q = r.range(0, S); x.beginPath(); x.moveTo(a, q); x.lineTo(a + r.range(-26, 26), q + r.range(-9, 9)); x.stroke(); }
    if (rust) for (let k = 0; k < 34; k++) { const a = r.range(0, S), q = r.chance(0.6) ? r.pick([2, S / 2 + 2]) : r.range(0, S), h = r.range(14, 120), w = r.range(1.5, 7); const g = x.createLinearGradient(0, q, 0, q + h); g.addColorStop(0, `rgba(112,58,26,${r.range(0.25, 0.6)})`); g.addColorStop(1, 'rgba(120,66,32,0)'); x.fillStyle = g; x.fillRect(a, q, w, h); }
    for (const p of [0, S / 2]) { x.fillStyle = 'rgba(40,40,42,.4)'; x.fillRect(0, p, S, 2.5); x.fillRect(p, 0, 2.5, S); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(0, p + 3, S, 1.5); y.fillStyle = '#3a3a3a'; y.fillRect(0, p, S, 3.5); y.fillRect(p, 0, 3.5, S);
      for (let i = 0; i < 16; i++) for (const o of [11, -9]) { const e = i * 32 + 16; for (const [u, v] of [[e, p + o], [p + o, e]]) { const uu = (u + S) % S, vv = (v + S) % S; y.fillStyle = '#c8c8c8'; y.beginPath(); y.arc(uu, vv, 3, 0, 7); y.fill(); x.fillStyle = 'rgba(40,40,42,.22)'; x.beginPath(); x.arc(uu + 0.8, vv + 1, 3.1, 0, 7); x.fill(); } } }
    const t = [c, b].map((e) => { const q = new THREE.CanvasTexture(e); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 4; return q; }); t[0].colorSpace = THREE.SRGBColorSpace; return t; };
  const [m, b] = mk(true), [m2, b2] = mk(false);
  return STEEL_M = { metal: new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 1.2, roughness: 0.52, metalness: 0.3, vertexColors: true, side: THREE.DoubleSide }), paint: new THREE.MeshStandardMaterial({ map: m2, bumpMap: b2, bumpScale: 0.6, roughness: 0.46, metalness: 0.08, vertexColors: true }) };
}

export class Navio {
  constructor(scene, world, levels) {
    this.scene = scene; this.world = world; this.col = world.col; this.levels = levels; this.M = { ...world.M, ...steelMats() };
    this.C = { x: 0, y: NAVIO_Y, z: 0 };
    this.spawns = []; this.people = []; this.lamps = []; this.saved = false;
    this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group); levels.groups.navio = this.group;
    this.buildShared(); this.buildDeck(); this.buildTower(); this.buildEngine(); this.buildOutside(); this.build();
  }
  X(x) { return this.C.x + x; } Z(z) { return this.C.z + z; }
  // colisor no nível (coordenadas do navio)
  c(x, z, hx, hz, y0, y1, kind = 'wall', o = {}) { return this.col.add({ x: this.X(x), z: this.Z(z), hx, hz, y0: this.C.y + y0, y1: this.C.y + y1, kind, ...o }); }
  // ---------- partes que aparecem de longe e de perto (a mesma malha nos dois lugares) ----------
  buildShared() {
    const L = this.S = {}; const add = (m, ...g) => (L[m] ||= []).push(...g); const rng = new RNG(808);
    // casco: chapas pintadas, faixa branca, fundo vermelho
    const bands = [[1.1, 1, 0, 1, BLUE], [0, 1, -1.0, 0.998, BLUE], [-1.0, 0.998, -1.5, 0.997, WHITE], [-1.5, 0.997, -7.4, 0.985, BLUE], [-7.4, 0.985, -9.0, 0.95, RED], [-9.0, 0.95, -14, 0.7, RED]];
    for (const s of [1, -1]) for (const [y0, k0, y1, k1, c] of bands) {
      const P = [], U = [], I = []; ST.forEach(([x, w], i) => { const bow = x > 40 ? (x - 40) / 20 : 0; P.push(x + bow * 1.5 * (y0 / 10), y0 + (y0 > 0 ? bow * 0.9 : 0), s * w * k0, x + bow * 1.5 * (y1 / 10), y1, s * w * k1); U.push(x * 0.09, y0 * 0.09, x * 0.09, y1 * 0.09); if (i) { const a = i * 2 - 2; if (s > 0) I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); else I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } });
      add('metal', mesh(P, U, I, c));
      if (y0 > 0) { const Q = [], J = []; ST.forEach(([x, w], i) => { const bow = x > 40 ? (x - 40) / 20 : 0, z = s * (w - 0.14); Q.push(x + bow * 0.16, y0 + bow * 0.9, z, x, 0, z); if (i) { const a = i * 2 - 2; if (s < 0) J.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); else J.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } }); add('metal', mesh(Q, U, J, [0.3, 0.32, 0.34]));
        ST.forEach(([x, w], i) => { if (!i) return; const [x0, w0] = ST[i - 1]; const dx = x - x0, dz = s * (w - w0), Ln = Math.hypot(dx, dz), b0 = Math.max(0, x0 - 40) / 20 * 0.9, b1 = Math.max(0, x - 40) / 20 * 0.9; add('metal', box(Ln + 0.1, 0.12, 0.3, (x + x0) / 2, 1.06 + (b0 + b1) / 2, s * (w + w0) / 2, Math.atan2(-dz, dx), STEEL, 0.3, { rz: 0 }));
          const n = Math.max(1, Math.round(Ln / 2.4)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; add('metal', box(0.1, 1.0, 0.3, x0 + dx * t, 0, s * (w0 + (w - w0) * t - 0.28), 0, STEEL, 0.4)); } }); }
    }
    { const P = [], U = [], I = []; for (const [y, k] of [[1.1, 1], [0, 1], [-7.4, 0.985], [-14, 0.7]]) P.push(-58, y, -9.6 * k, -58, y, 9.6 * k), U.push(0, y * 0.09, 1.7, y * 0.09); for (let i = 0; i < 3; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } add('metal', mesh(P, U, I, BLUE)); add('metal', box(0.2, 1.1, 19, -57.9, 0, 0, 0, [0.3, 0.32, 0.34], 0.3)); }
    // convés: chapas de aço pintadas
    { const P = [], U = [], I = []; ST.forEach(([x, w], i) => { P.push(x, 0, -w, x, 0, w); U.push(x * 0.12, -w * 0.12, x * 0.12, w * 0.12); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); add('metal', mesh(P, U, I, [0.33, 0.22, 0.17])); }
    for (let x = -30; x < 44; x += 6) add('metal', box(0.1, 0.012, 21.4, x, 0, 0, 0, [0.22, 0.15, 0.12], 0.3));
    add('metal', box(92, 0.014, 0.14, -12, 0, 8.2, 0, YEL, 0.3), box(66, 0.014, 0.14, 0, 0, -8.2, 0, YEL, 0.3));
    // canos ao longo das bordas, cabeços e guinchos na proa e na popa
    for (const s of [1, -1]) { for (const k of [0, 1]) add('metal', cyl(0.09 - k * 0.02, 0.09 - k * 0.02, 62, 8, -30, 0.25 + k * 0.28, s * 10.35, k ? [0.55, 0.15, 0.1] : [0.5, 0.5, 0.48], 0.3, { rz: -Math.PI / 2 })); for (let x = -30; x <= 32; x += 7.75) add('metal', box(0.12, 0.7, 0.3, x, 0, s * 10.35, 0, STEEL, 0.4)); }
    for (const [x, z] of [[36, 9], [36, -9], [47, 6.4], [47, -6.4], [-56, 7.5], [-56, -7.5]]) for (const d of [-0.45, 0.45]) add('metal', cyl(0.2, 0.22, 0.75, 14, x + d, 0, z, DARK, 0.5), cyl(0.27, 0.27, 0.1, 14, x + d, 0.75, z, DARK, 0.5));
    for (const z of [-2.2, 2.2]) { add('metal', cyl(0.55, 0.55, 1.8, 20, 52.5, 0.8, z - 0.9, YEL, 0.4, { rx: Math.PI / 2 }), cyl(0.8, 0.8, 0.12, 20, 52.5, 0.8, z - 0.95, DARK, 0.4, { rx: Math.PI / 2 }), cyl(0.8, 0.8, 0.12, 20, 52.5, 0.8, z + 0.85, DARK, 0.4, { rx: Math.PI / 2 }), box(1.5, 0.3, 2.4, 52.5, 0, z, 0, STEEL, 0.4)); for (let k = 0; k < 7; k++) add('metal', box(0.34, 0.09, k % 2 ? 0.1 : 0.22, 53.4 + k * 0.42, 0.05, z * (1 - k * 0.09), 0, DARK, 1)); }
    // guindastes do convés
    for (const [x, a] of [[-29.5, 0.18], [31.5, Math.PI - 0.12]]) {
      add('metal', cyl(1.0, 1.25, 9.5, 24, x, 0, 0, YEL, 0.3), cyl(1.6, 1.6, 0.4, 24, x, 9.5, 0, DARK, 0.3), box(3.0, 2.6, 2.6, x, 9.9, 0, -a, YEL, 0.3), box(1.2, 1.2, 0.08, x + Math.cos(a) * 0.4 - Math.sin(a) * 1.34, 10.9, Math.sin(a) * 0.4 + Math.cos(a) * 1.34, -a, DARK, 0.3));
      const cs = Math.cos(a), sn = Math.sin(a); for (let k = 0; k < 9; k++) for (const [dy, dz] of [[0, 0.6], [0, -0.6], [1.0, 0]]) { const q = 2 + k * 2.6; add('metal', box(2.64, 0.16, 0.16, x + cs * (q + 1.3) - sn * dz, 11.6 + dy + k * 0.62 + 0.3, sn * (q + 1.3) + cs * dz, -a, YEL, 0.4, { rz: 0.234 })); if (dy) { add('metal', box(0.1, 1.05, 0.1, x + cs * q, 11.5 + k * 0.62, sn * q, -a, YEL, 0.4)); } }
      const hx = x + cs * 24, hz = sn * 24; add('metal', cyl(0.03, 0.03, 9, 6, hx, 8.4, hz, DARK, 1), cyl(0.28, 0.2, 0.7, 12, hx, 7.7, hz, YEL, 1));
    }
    // contêineres: pilhas formando corredores
    const COL = [[0.55, 0.16, 0.12], [0.12, 0.28, 0.45], [0.7, 0.42, 0.12], [0.2, 0.4, 0.28], [0.62, 0.62, 0.6], [0.32, 0.2, 0.36], [0.16, 0.36, 0.42]];
    this.stacks = []; const H = 2.6;
    for (const x of [-20.5, -5.5, 9.5, 24]) for (const z of [-5.2, 0, 5.2]) {
      if (x === 24 && z === 0) continue; // aqui fica o contêiner trancado do Zé
      if (x === 24 && z === 5.2) continue; const n = z === 0 ? rng.int(1, 2) : rng.int(2, 3); this.stacks.push([x, z, n]);
      for (let k = 0; k < n; k++) { const c = rng.pick(COL).map((v) => v * rng.range(0.85, 1.1)), ox = k ? rng.range(-0.25, 0.25) : 0;
        add('corr', box(12.2, 2.5, 2.44, x + ox, k * H + 0.08, z, k === n - 1 && n > 1 ? rng.range(-0.05, 0.05) : 0, c, 0.25)); for (const sx of [-6.06, 6.06]) { add('metal', box(0.14, 2.56, 2.46, x + ox + sx, k * H + 0.05, z, 0, c.map((v) => v * 0.7), 0.5)); for (const dz of [-0.75, -0.3, 0.3, 0.75]) add('metal', cyl(0.025, 0.025, 2.3, 6, x + ox + sx * 1.018, k * H + 0.15, z + dz, [0.6, 0.6, 0.58], 1)); }
        for (const sx of [-6, 6]) for (const sz of [-1.14, 1.14]) add('metal', box(0.24, 0.12, 0.24, x + ox + sx, k * H, z + sz, 0, DARK, 1)); }
    }
    // contêineres caídos (um deles amassado na beira) e caixas soltas
    add('corr', box(6.06, 2.5, 2.44, 24.5, 0.1, 6.6, 0.5, [0.2, 0.4, 0.28], 0.25, { rx: 0.14 })); this.fallen = [24.5, 6.6, 0.5];
    // casa do leme: bloco branco alto com janelas, asas da ponte, chaminé, mastro e radar
    const T = [-50, -34]; const tw = T[1] - T[0], tx = (T[0] + T[1]) / 2;
    add('paint', box(tw, 9.4, 16, tx, 3.6, 0, 0, WHITE, 0.2)); for (let f = 0; f < 3; f++) { add('metal', box(tw + 0.5, 0.14, 16.5, tx, 3.6 + f * 3.1, 0, 0, STEEL, 0.3)); for (const s of [1, -1]) for (let k = 0; k < 6; k++) { add('carglass', box(1.0, 0.95, 0.06, T[0] + 2 + k * 2.4, 5.0 + f * 3.1, s * 8.02, 0, [0.16, 0.22, 0.26], 1)); add('metal', box(1.2, 0.08, 0.12, T[0] + 2 + k * 2.4, 4.9 + f * 3.1, s * 8.03, 0, STEEL, 1)); }
      for (let k = 0; k < 6; k++) add('carglass', box(0.06, 0.95, 1.1, T[1] + 0.03, 5.0 + f * 3.1, -6.4 + k * 2.56, 0, [0.16, 0.22, 0.26], 1)); }
    for (const s of [1, -1]) { add('metal', box(0.08, 1.0, 0.08, T[1] + 0.1, 13, s * 10.4, 0, STEEL, 1)); for (let f = 0; f < 3; f++) add('metal', box(5.4, 0.08, 0.7, T[0] + 3, 5.2 + f * 3.0, s * 8.5, 0, STEEL, 0.4, { rz: 0.52 })); }
    for (const [r0, r1, h, y, c] of [[1.6, 1.8, 6.6, 3.4, WHITE], [1.55, 1.6, 1.4, 10, [0.75, 0.32, 0.06]], [1.5, 1.55, 1.2, 11.4, DARK]]) add('paint', cyl(r0, r1, h, 28, -54, y, 0, c, 0.2, { sx: 1 })); add('metal', box(5, 3.4, 9, -53.2, 0, 0, 0, WHITE, 0.2), cyl(0.3, 0.3, 1.2, 12, -54.4, 12.4, 0.5, DARK, 1), cyl(0.3, 0.3, 1.2, 12, -53.6, 12.4, -0.5, DARK, 1));
    add('paint', box(13.4, 0.3, 21.4, -41.7, 13, 0, 0, WHITE, 0.2), box(13.8, 0.35, 21.8, -41.7, 16.4, 0, 0, WHITE, 0.2)); // piso e teto da ponte
    for (const [x0, z0, x1, z1] of [[-35.1, -10.6, -35.1, 10.6], [-48.3, -10.6, -35.1, -10.6], [-48.3, 10.6, -35.1, 10.6], [-48.3, -10.6, -48.3, 10.6]]) { const al = Math.abs(x1 - x0) > 1, Ln = al ? x1 - x0 : z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const B = (h, y, th, m, c) => add(m, al ? box(Ln, h, th, cx, y, cz, 0, c, 0.2) : box(th, h, Ln, cx, y, cz, 0, c, 0.2)); B(1.15, 13.3, 0.2, 'paint', WHITE); B(0.5, 15.9, 0.2, 'paint', WHITE); const n = Math.round(Ln / 1.9); for (let k = 0; k <= n; k++) { const t = -Ln / 2 + Ln * k / n; add('metal', al ? box(0.12, 1.5, 0.2, cx + t, 14.42, cz, 0, WHITE, 0.4) : box(0.2, 1.5, 0.12, cx, 14.42, cz + t, 0, WHITE, 0.4)); } }
    add('metal', cyl(0.16, 0.22, 7, 12, -43, 16.7, 0, WHITE, 0.4), box(0.12, 0.12, 4.2, -43, 20.6, 0, 0, WHITE, 0.4), box(0.12, 0.12, 2.6, -43, 22.2, 0, 0, WHITE, 0.4), cyl(0.5, 0.5, 0.5, 16, -40, 16.75, 4, WHITE, 0.4)); add('paint', sphere(0.9, -46, 17.6, -5.5, WHITE, { ws: 20, hs: 14 }), sphere(0.6, -46, 17.3, 5.5, WHITE, { ws: 20, hs: 14 }));
    // botes salva-vidas laranja
    for (const s of [1, -1]) { add('paint', cyl(0.85, 0.85, 4.4, 18, -52.4, 6.4, s * 9.0, [0.9, 0.34, 0.05], 0.3, { rz: -Math.PI / 2 }), sphere(0.85, -52.4, 6.4, s * 9.0, [0.9, 0.34, 0.05], { ws: 18, hs: 12 }), sphere(0.85, -48, 6.4, s * 9.0, [0.9, 0.34, 0.05], { ws: 18, hs: 12 })); for (const x of [-52, -48.4]) add('metal', box(0.16, 3.4, 0.16, x, 5.0, s * 8.1, 0, STEEL, 0.5), box(0.16, 0.16, 1.4, x, 8.3, s * 8.7, 0, STEEL, 0.5)); }
    // postes com holofotes
    for (const [x, z] of [[-31, -9.6], [-13, 9.7], [2, -9.7], [17, 9.7], [35, -9.4]]) { add('metal', cyl(0.07, 0.09, 6, 8, x, 0, z, STEEL, 0.5), box(0.7, 0.3, 0.4, x, 5.9, z - Math.sign(z) * 0.25, 0, DARK, 1)); add('glow', box(0.56, 0.05, 0.3, x, 5.87, z - Math.sign(z) * 0.25, 0, [2.4, 2.1, 1.5], 1)); }
    this.geo = {}; for (const [k, l] of Object.entries(L)) this.geo[k] = merge(l);
    // chapas por onde dá para ver dos dois lados
    const names = this.names = []; for (const s of [1, -1]) { const b = label('ESPERANÇA', 15, 2.2, null, '#e9e6da', { worn: true }); b.position.set(36, -2.8, s * 11.02); b.rotation.set(s > 0 ? -0.02 : 0.02, s > 0 ? 0 : Math.PI, 0); if (s) names.push(b); }
    { const b = label('VÉRTICE — COLÔNIA ÔMEGA-7', 7.2, 0.9, null, '#f0ede2', { worn: true }); b.position.set(-5.5, 1.5, -5.2 - 1.24); b.rotation.y = Math.PI; names.push(b); const d = b.clone(); d.position.set(9.5, 1.5, 5.2 + 1.24); d.rotation.y = 0; names.push(d); }
  }
  place(g, x, y, z) { for (const [k, geo] of Object.entries(this.geo)) { const m = new THREE.Mesh(geo, this.M[k] || this.M.plain); m.castShadow = k !== 'glow'; m.receiveShadow = true; m.position.set(x, y, z); g.add(m); } for (const n of this.names) { const c = n.clone(); c.position.add(new THREE.Vector3(x, y, z)); g.add(c); } }
  // ---------- convés ----------
  buildDeck() {
    const c = this.C; this.L = {}; this.place(this.group, c.x, c.y, c.z);
    this.c(-9, 0, 49.5, 11.2, -0.45, 0, 'ground'); this.c(47, 0, 13, 9.5, -0.45, 0, 'ground');
    ST.forEach(([x, w], i) => { if (!i) return; const [x0, w0] = ST[i - 1]; for (const s of [1, -1]) { const dx = x - x0, dz = s * (w - w0), Ln = Math.hypot(dx, dz); this.c((x + x0) / 2, s * ((w + w0) / 2 + 0.05), Ln / 2 + 0.2, 0.2, -1, 40, 'rail', { rot: Math.atan2(-dz, dx), noRay: true, walk: false }); } });
    this.c(-58, 0, 0.2, 10, -1, 40, 'rail', { noRay: true, walk: false }); this.c(59, 0, 0.5, 2, -1, 40, 'rail', { noRay: true, walk: false });
    for (const [x, z, n] of this.stacks) this.c(x, z, 6.15, 1.25, 0, n * 2.6, 'wall');
    this.c(this.fallen[0], this.fallen[1], 3.05, 1.35, 0, 2.7, 'wall', { rot: this.fallen[2] });
    for (const x of [-29.5, 31.5]) this.c(x, 0, 1.15, 1.15, 0, 12, 'wall');
    this.c(-53.2, 0, 2.5, 4.5, 0, 12, 'wall'); for (const z of [-2.2, 2.2]) this.c(52.5, z, 0.8, 1.2, 0, 1.5, 'furn');
    // contêiner do Zé (aberto numa ponta, porta com tranca)
    const L = this.L, z0 = 0, x0 = 22.5, C = [0.62, 0.62, 0.6]; const add = (m, ...g) => (L[m] ||= []).push(...g);
    add('corr', box(12.2, 2.5, 0.08, x0, 0.1, z0 - 1.2, 0, C, 0.25), box(12.2, 2.5, 0.08, x0, 0.1, z0 + 1.2, 0, C, 0.25), box(12.2, 0.08, 2.44, x0, 2.56, z0, 0, C, 0.25), box(0.08, 2.5, 2.4, x0 - 6.06, 0.1, z0, 0, C, 0.25)); add('wood', box(12, 0.08, 2.3, x0, 0.02, z0, 0, [0.42, 0.33, 0.24], 0.5));
    add('fabric', box(1.7, 0.14, 0.8, x0 - 4.6, 0.1, z0 - 0.7, 0, [0.35, 0.38, 0.5], 1)); add('plain', cyl(0.12, 0.12, 0.26, 10, x0 - 3.2, 0.1, z0 + 0.8, [0.7, 0.75, 0.8], 1), box(0.4, 0.3, 0.3, x0 - 2.5, 0.1, z0 + 0.85, 0.2, [0.55, 0.42, 0.26], 1));
    this.c(x0, z0 - 1.2, 6.1, 0.08, 0, 2.6); this.c(x0, z0 + 1.2, 6.1, 0.08, 0, 2.6); this.c(x0 - 6.06, z0, 0.08, 1.2, 0, 2.6); this.c(x0, z0, 6.1, 1.25, 2.56, 2.7, 'ceil', { walk: false });
    this.zeBox = this.c(x0 + 6.06, z0, 0.1, 1.2, 0, 2.6); this.zeDoors = [];
    for (const s of [1, -1]) { const p = new THREE.Group(); p.position.set(this.X(x0 + 6.08), this.C.y + 0.1, this.Z(s * 1.2)); const m = new THREE.Mesh(merge([box(0.08, 2.46, 1.18, 0, 0, -s * 0.6, 0, C, 0.25), cyl(0.025, 0.025, 2.4, 6, 0.08, 0, -s * 0.35, [0.7, 0.7, 0.68], 1), cyl(0.025, 0.025, 2.4, 6, 0.08, 0, -s * 0.85, [0.7, 0.7, 0.68], 1), box(0.1, 0.06, 0.3, 0.1, 1.1, -s * 0.5, 0, [0.7, 0.2, 0.1], 1)]), this.M.corr); m.castShadow = m.receiveShadow = true; p.add(m); this.group.add(p); this.zeDoors.push([p, s]); }
    this.zeDoorAt = { x: this.X(x0 + 7), y: this.C.y, z: this.Z(z0) };
    // caixas e barris soltos no convés
    const r = new RNG(515); for (const [x, z] of [[-26, 3.6], [-26.2, -3.2], [-13, 2.6], [-13, -2.4], [2, 2.6], [2.1, 8.2], [16.7, -2.6], [16.6, 2.4], [38, 7.8], [40, -7.4], [35, 2.2]]) { if (r.chance(0.5)) { const s = r.range(0.7, 1.1); add('wood', box(s, s, s, x, 0, z, r.range(0, 3), [0.55, 0.42, 0.27], 0.6), box(s + 0.04, 0.08, s + 0.04, x, s * 0.45, z, 0, [0.4, 0.3, 0.2], 0.6)); this.c(x, z, s * 0.55, s * 0.55, 0, s, 'furn'); } else { for (const [dx, dz] of [[0, 0], [0.65, 0.1], [0.3, 0.6]]) add('metal', cyl(0.29, 0.29, 0.88, 18, x + dx, 0, z + dz, r.pick([[0.15, 0.3, 0.5], [0.6, 0.2, 0.1], [0.65, 0.6, 0.15]]), 0.5)); this.c(x + 0.3, z + 0.25, 0.62, 0.6, 0, 0.88, 'furn'); } }
    // gosma e ovos dos aliens no convés
    for (let k = 0; k < 26; k++) { const x = r.range(-26, 48), z = r.range(-7.5, 7.5) * (x > 40 ? 0.6 : 1); add('alien', sphere(r.range(0.3, 1.0), x, 0.0, z, [0.16, 0.26, 0.2], { sy: 0.12, ws: 12, hs: 6, jitter: 0.1, seed: k })); if (r.chance(0.25)) add('glow', sphere(0.1, x + r.range(-0.4, 0.4), 0.1, z + r.range(-0.4, 0.4), [0.4, 1.8, 0.9], { ws: 8, hs: 6 })); }
    this.ladder = { x: this.X(-31), y: this.C.y, z: this.Z(-9.8) }; add('metal', box(1.6, 0.05, 1.2, -31, 0, -10.2, 0, YEL, 0.5)); for (const s of [-0.7, 0.7]) add('metal', cyl(0.05, 0.05, 1.5, 8, -31 + s, 0, -10.75, YEL, 0.5));
    // mar em volta
    const q = this.world.q; let wm; if (q === 0) wm = this.M.water; else { wm = waterMat({ deep: 0x062430, shallow: 0x124a55, amp: 0.3, op: 1, foamZ: -2e5, nrm: this.M.water.normalMap, ns: 0.55 }); wm.transparent = false; if (this.M.waterU) wm.userData.u.uTime = this.M.waterU.uTime; }
    const wg = new THREE.PlaneGeometry(1800, 1800, q ? 110 : 1, q ? 110 : 1); wg.rotateX(-Math.PI / 2); const wt = new THREE.Mesh(wg, wm); wt.position.set(c.x, c.y + SEA, c.z); this.group.add(wt);
    // aliens do convés: a isca de som (missão de ajuda) tira os grupos marcados com "isca"
    const S = (id, species, x, z, isca) => this.spawns.push({ id: 'nav_' + id, species, x: this.X(x), y: c.y, z: this.Z(z), isca });
    S('a', ['rastejador', 'rastejador'], -13, 0); S('b', ['sentinela'], 2, 8.6); S('c', ['retalhador'], -13, -8.6, true); S('d', ['rastejador', 'cuspidor'], 2, -2.6, true); S('e', ['sentinela', 'rastejador'], 17, -8.4, true); S('f', ['ferrao', 'ferrao'], 17, 4, true); S('g', ['retalhador', 'rastejador'], 36, 4.5);
  }
  // ---------- casa do leme: refeitório embaixo e ponte de comando em cima ----------
  buildTower() {
    const L = this.L; const add = (m, ...g) => (L[m] ||= []).push(...g); const x0 = -50, x1 = -34, H = 3.6;
    const W = (x, z, hx, hz, y0 = 0, y1 = H) => { add('paint', box(hx * 2, y1 - y0, hz * 2, x, y0, z, 0, WHITE, 0.25)); this.c(x, z, hx, hz, y0 - 0.5, y1 + (y1 >= H ? 9.6 : 0)); };
    // paredes do térreo (porta para o convés em x=-34, z=-3; passagem para a escada no fundo)
    W(-42, -8, 8, 0.12); W(-42, 8, 8, 0.12); W(-50, 0, 0.12, 8); W(-34, -5.9, 0.12, 2.1); W(-34, 2.9, 0.12, 5.1); add('paint', box(0.24, 1.2, 1.6, -34, 2.4, -3, 0, WHITE, 0.25)); this.c(-34, -3, 0.12, 0.8, 2.4, 13);
    this.c(-42, 0, 8, 8, H - 0.05, 12.9, 'ceil', { walk: false }); this.c(-42, 0, 8, 8, H + 0.02, 12.9, 'wall');
    add('metal', box(0.12, 2.3, 1.4, -33.7, 0, -4.4, 0, [0.6, 0.62, 0.6], 0.5)); add('tile', box(15.8, 0.03, 15.8, -42, 0, 0, 0, [0.75, 0.76, 0.74], 0.5));
    for (const z of [-2, 4]) add('metal', cyl(0.07, 0.07, 15.6, 8, -49.8, 3.05, z, [0.7, 0.7, 0.68], 0.4, { rz: -Math.PI / 2 }));
    // mesas do refeitório (algumas viradas), bancos, balcão da cozinha, fogão e geladeira
    for (const [x, z, r, up] of [[-38, 2.4, 0, 0], [-38, 5.6, 0.25, 1], [-42.5, 2.6, 0.1, 0]]) { if (up) { add('wood', box(2.6, 1.0, 0.08, x, 0, z, r, [0.55, 0.42, 0.28], 0.6)); this.c(x, z, 1.3, 0.15, 0, 1, 'furn', { rot: r }); } else { add('wood', box(2.6, 0.08, 1.0, x, 0.74, z, r, [0.6, 0.46, 0.3], 0.6)); for (const s of [-1.1, 1.1]) add('metal', box(0.08, 0.74, 0.8, x + s, 0, z, r, STEEL, 0.6)); for (const s of [-0.85, 0.85]) add('wood', box(2.4, 0.06, 0.35, x, 0.44, z + s, r, [0.5, 0.38, 0.25], 0.6)); this.c(x, z, 1.3, 0.5, 0, 0.82, 'furn', { rot: r }); add('plain', cyl(0.11, 0.09, 0.04, 14, x + 0.4, 0.82, z, [0.9, 0.9, 0.88], 1), cyl(0.04, 0.035, 0.1, 10, x - 0.3, 0.82, z + 0.2, [0.3, 0.5, 0.7], 1)); } }
    add('metal', box(6.4, 1.0, 0.7, -44.6, 0, -3.4, 0, [0.7, 0.71, 0.72], 0.5), box(6.4, 0.05, 0.9, -44.6, 1.0, -3.4, 0, [0.8, 0.81, 0.82], 0.5)); this.c(-44.6, -3.4, 3.2, 0.42, 0, 1.05, 'furn');
    add('metal', box(1.2, 0.95, 0.8, -46, 0, -7.4, 0, [0.35, 0.36, 0.38], 0.5), box(1.4, 0.4, 0.9, -46, 2.2, -7.4, 0, [0.7, 0.71, 0.72], 0.5), cyl(0.2, 0.18, 0.24, 16, -46.2, 0.95, -7.4, [0.6, 0.6, 0.62], 1), box(2.2, 0.9, 0.7, -43.6, 0, -7.45, 0, [0.7, 0.71, 0.72], 0.5)); this.c(-44.6, -7.4, 2.2, 0.42, 0, 1, 'furn');
    this.escada = { x: this.X(-48.2), y: this.C.y, z: this.Z(6.6) }; add('metal', box(1.7, 2.3, 0.1, -48.2, 0, 7.8, 0, [0.62, 0.63, 0.64], 0.5), box(0.05, 2.2, 0.12, -48.2, 0, 7.79, 0, DARK, 0.5), box(0.2, 0.3, 0.06, -46.9, 1.1, 7.8, 0, DARK, 1)); this.liftLed = this.lamp(-46.9, 1.35, 7.76, 0xff3020, 0.05);
    add('glow', box(1.4, 0.05, 0.3, -38, 3.3, 3, 0, [1.8, 1.7, 1.4], 1), box(1.4, 0.05, 0.3, -45, 3.3, -5.4, 0, [1.8, 1.7, 1.4], 1));
    // enfermaria improvisada (funciona se você trouxer os remédios)
    this.enf = { x: this.X(-37), y: this.C.y, z: this.Z(-6.2) }; add('metal', box(0.9, 0.55, 2.0, -36, 0, -6.6, 0, [0.75, 0.76, 0.78], 0.6)); add('fabric', box(0.86, 0.14, 1.9, -36, 0.55, -6.6, 0, [0.85, 0.88, 0.9], 1)); this.c(-36, -6.6, 0.45, 1, 0, 0.7, 'furn');
    // ponte de comando
    const PY = 13.3; add('tile', box(13, 0.02, 21, -41.7, 13.3, 0, 0, [0.4, 0.46, 0.5], 0.5)); this.c(-41.7, 0, 6.8, 10.8, PY - 0.35, PY, 'ground'); this.c(-41.7, 0, 6.8, 10.8, PY + 3.1, PY + 3.5, 'ceil', { walk: false }); this.c(-35.1, 0, 0.15, 10.7, PY - 0.5, PY + 4, 'wall', { noRay: true }); this.c(-48.3, 0, 0.15, 10.7, PY - 0.5, PY + 4, 'wall', { noRay: true }); for (const s of [1, -1]) this.c(-41.7, s * 10.6, 6.7, 0.15, PY - 0.5, PY + 4, 'wall', { noRay: true });
    this.bridge = { x: this.X(-43), y: this.C.y + PY, z: this.Z(6) }; const y = PY;
    add('metal', box(1.0, 1.05, 11, -36.3, y, 0, 0, [0.28, 0.31, 0.33], 0.4), box(0.5, 0.3, 11, -35.95, y + 1.05, 0, 0, [0.22, 0.24, 0.26], 0.4)); this.c(-36.3, 0, 0.6, 5.5, PY, PY + 1.1, 'furn');
    for (let k = 0; k < 7; k++) add('glow', box(0.02, 0.3, 0.9, -36.18, y + 1.12, -4.5 + k * 1.5, 0, [[0.1, 0.5, 0.35], [0.12, 0.35, 0.6], [0.5, 0.35, 0.1]][k % 3], 1)); for (let k = 0; k < 26; k++) add('glow', box(0.05, 0.02, 0.05, -36.65 + (k % 2) * 0.12, y + 1.055, -5 + k * 0.4, 0, [[1.6, 0.3, 0.2], [0.3, 1.5, 0.5], [1.5, 1.2, 0.3]][k % 3], 1));
    // leme de madeira, cadeira da capitã, mesa de mapas e rádio
    add('metal', cyl(0.12, 0.2, 1.0, 14, -38.4, y, 0, DARK, 0.6)); const wh = []; for (let k = 0; k < 8; k++) wh.push(box(0.05, 0.62, 0.05, -38.2, y + 1.1, 0, 0, [0.5, 0.34, 0.2], 1).translate(38.2, -y - 1.1, 0).rotateX(k * Math.PI / 4).translate(-38.2, y + 1.1, 0)); { const t = new THREE.TorusGeometry(0.42, 0.045, 10, 32).toNonIndexed(); void t; } add('wood', ...wh, cyl(0.46, 0.46, 0.06, 28, -38.17, y + 1.1, 0, [0.5, 0.34, 0.2], 1, { rz: Math.PI / 2, open: true }), cyl(0.1, 0.1, 0.1, 14, -38.15, y + 1.1, 0, [0.42, 0.28, 0.16], 1, { rz: Math.PI / 2 }));
    add('fabric', box(0.7, 0.16, 0.7, -40.4, y + 0.6, 3, 0, [0.18, 0.2, 0.24], 1), box(0.14, 0.9, 0.7, -40.75, y + 0.7, 3, 0, [0.18, 0.2, 0.24], 1)); add('metal', cyl(0.06, 0.2, 0.6, 12, -40.4, y, 3, STEEL, 1)); add('wood', box(1.4, 0.08, 2.6, -46.6, y + 0.86, -4, 0, [0.5, 0.36, 0.24], 0.6), box(1.2, 0.86, 2.3, -46.6, y, -4, 0, [0.42, 0.3, 0.2], 0.6)); this.c(-46.6, -4, 0.7, 1.3, PY, PY + 0.95, 'furn'); add('plain', box(1.1, 0.01, 1.8, -46.6, y + 0.945, -4, 0.08, [0.82, 0.86, 0.8], 1));
    this.radio = { x: this.X(-45.4), y: this.C.y + PY, z: this.Z(-4) };
    { const l = label('ROTA 7 — TERRA → ÔMEGA-7', 1.7, 0.3, '#10202a', '#7fe0ff', { glow: true }); l.position.set(this.X(-46.6), this.C.y + y + 0.955, this.Z(-4)); l.rotation.set(-Math.PI / 2, 0, Math.PI / 2); this.group.add(l); }
  }
  lamp(x, y, z, color, r = 0.08) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color })); m.position.set(this.X(x), this.C.y + y, this.Z(z)); this.group.add(m); return m; }
  // ---------- casa de máquinas (embaixo do convés) ----------
  buildEngine() {
    const L = this.L; const add = (m, ...g) => (L[m] ||= []).push(...g); const Y = -7.4, H = 5.4, x0 = -52, x1 = -14, cx = -33, hw = 8.4; this.engY = this.C.y + Y;
    this.hatch = { x: this.X(-30.8), y: this.C.y, z: this.Z(8.6) }; add('metal', box(1.7, 0.5, 1.7, -30.8, 0, 9.4, 0, STEEL, 0.5), box(1.4, 0.06, 1.4, -30.8, 0.62, 10.0, 0, YEL, 0.5, { rx: -1.0 })); this.c(-30.8, 9.5, 0.85, 0.75, 0, 0.55, 'furn');
    add('metal', box(38, 0.3, hw * 2, cx, Y - 0.3, 0, 0, [0.3, 0.31, 0.32], 0.4), box(38, 0.3, hw * 2, cx, Y + H, 0, 0, [0.24, 0.25, 0.26], 0.4)); this.c(cx, 0, 19.5, hw + 0.3, Y - 3, Y, 'ground'); this.c(cx, 0, 19, hw, Y + H - 0.1, Y + H + 0.4, 'ceil', { walk: false });
    for (const s of [1, -1]) { add('metal', box(38, H, 0.3, cx, Y, s * hw, 0, [0.4, 0.44, 0.4], 0.3)); this.c(cx, s * hw, 19, 0.2, Y - 1, Y + H); } for (const x of [x0, x1]) { add('metal', box(0.3, H, hw * 2, x, Y, 0, 0, [0.4, 0.44, 0.4], 0.3)); this.c(x, 0, 0.2, hw, Y - 1, Y + H); }
    for (let x = x0 + 3; x < x1; x += 4) { add('metal', box(0.25, H, 0.4, x, Y, hw - 0.3, 0, STEEL, 0.4), box(0.25, H, 0.4, x, Y, -hw + 0.3, 0, STEEL, 0.4), box(0.25, 0.35, hw * 2, x, Y + H - 0.4, 0, 0, STEEL, 0.4)); }
    // dois motores gigantes com cilindros, canos e passarela
    for (const s of [1, -1]) { const z = s * 3.6; add('metal', box(17, 1.7, 2.6, -40, Y, z, 0, [0.2, 0.36, 0.3], 0.4), box(16.4, 0.7, 1.9, -40, Y + 1.7, z, 0, [0.24, 0.42, 0.35], 0.4)); for (let k = 0; k < 7; k++) add('chrome', cyl(0.5, 0.55, 0.7, 20, -47 + k * 2.3, Y + 2.4, z, [0.7, 0.7, 0.68], 0.6), cyl(0.18, 0.18, 0.5, 12, -47 + k * 2.3, Y + 3.1, z, [0.75, 0.4, 0.15], 0.6)); add('metal', cyl(0.28, 0.28, 16, 14, -48, Y + 3.7, z, [0.55, 0.52, 0.48], 0.4, { rz: -Math.PI / 2 })); for (let k = 0; k < 5; k++) add('metal', cyl(0.05, 0.05, 1.7, 8, -46 + k * 3, Y + 0.1, z - s * 1.4, [0.7, 0.45, 0.15], 0.5)); this.c(-40, z, 8.6, 1.4, Y, Y + 2.5, 'wall'); }
    add('metal', cyl(0.4, 0.4, 5, 18, -52, Y + 1.0, 3.6, STEEL, 0.4, { rz: -Math.PI / 2 }), cyl(0.4, 0.4, 5, 18, -52, Y + 1.0, -3.6, STEEL, 0.4, { rz: -Math.PI / 2 }));
    // gerador com painel (ligar a luz do navio)
    add('metal', box(4.2, 2.0, 2.2, -20, Y, -6.6, 0, YEL, 0.4), box(4.4, 0.2, 2.4, -20, Y + 2, -6.6, 0, DARK, 0.4)); for (let k = 0; k < 9; k++) add('metal', box(0.06, 1.3, 0.05, -21.6 + k * 0.28, Y + 0.4, -5.48, 0, DARK, 1)); add('metal', cyl(0.16, 0.16, 3.2, 12, -21.4, Y + 2.2, -6.8, DARK, 0.5), box(0.9, 1.3, 0.35, -18.2, Y + 0.3, -5.4, 0, [0.5, 0.52, 0.54], 0.6)); this.c(-20, -6.6, 2.2, 1.2, Y, Y + 2.2, 'wall'); this.c(-18.2, -5.4, 0.45, 0.2, Y, Y + 1.6, 'furn');
    this.gen = { x: this.X(-18.2), y: this.engY, z: this.Z(-4.3) }; this.genLed = this.lamp(-18.2, Y + 1.35, -5.2, 0xff3020, 0.07);
    { const l = label('GERADOR', 0.7, 0.18, '#c89a18', '#15150f'); l.position.set(this.X(-18.2), this.engY + 1.05, this.Z(-5.21)); this.group.add(l); }
    // barricada da Sofia no canto, com caixas, e bancada
    add('wood', box(1.1, 1.1, 1.1, -16.4, Y, 4.4, 0.2, [0.55, 0.42, 0.27], 0.6), box(1.0, 1.0, 1.0, -17.9, Y, 4.2, -0.2, [0.5, 0.38, 0.25], 0.6), box(2.4, 0.1, 0.8, -16.6, Y + 0.85, 7.7, 0, [0.5, 0.38, 0.25], 0.6)); add('metal', box(2.2, 0.85, 0.6, -16.6, Y, 7.7, 0, STEEL, 0.5), box(0.4, 0.2, 0.25, -16.2, Y + 0.95, 7.7, 0.3, [0.6, 0.15, 0.1], 1)); this.c(-17.1, 4.3, 1.35, 0.6, Y, Y + 1.1, 'furn'); this.c(-16.6, 7.7, 1.2, 0.42, Y, Y + 0.95, 'furn');
    this.engIn = { x: this.X(-28), y: this.engY, z: this.Z(6.4) }; for (let k = 0; k < 8; k++) add('metal', box(1.2, 0.08, 0.36, -30.4, Y + 0.35 + k * 0.62, 7.2, 0, YEL, 0.5)); for (const s of [-0.62, 0.62]) add('metal', box(0.08, H, 0.14, -30.4 + s, Y, 7.2, 0, YEL, 0.5));
    for (const x of [-46, -36, -26, -17]) add('glow', box(1.2, 0.06, 0.24, x, Y + H - 0.12, 0, 0, [1.5, 0.5, 0.2], 1));
    const S = (id, species, x, z) => this.spawns.push({ id: 'nav_' + id, species, x: this.X(x), y: this.engY, z: this.Z(z) }); S('m1', ['rastejador', 'rastejador'], -26, 0); S('m2', ['peconhento'], -21, 2.5); S('m3', ['retalhador'], -44, 0);
    S('r1', ['rastejador', 'rastejador'], -40, 0.5); this.spawns[this.spawns.length - 1].y = this.C.y;
  }
  // ---------- montagem: malhas, luzes, caixas, portas e pessoas ----------
  build() {
    const g = this.group; for (const [k, l] of Object.entries(this.L)) { const m = new THREE.Mesh(merge(l), this.M[k] || this.M.plain); m.castShadow = k !== 'glow'; m.receiveShadow = true; m.position.set(this.C.x, this.C.y, this.C.z); g.add(m); }
    const PL = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 1.5); l.position.set(this.X(x), this.C.y + y, this.Z(z)); g.add(l); return l; };
    this.lights = { eng: [PL(0xff5a2a, 9, 20, -24, -3.2, 0), PL(0xff5a2a, 9, 22, -42, -3.0, 0)], ref: PL(0xffe2b0, 10, 15, -42, 2.9, 0), deck: PL(0xffe0b0, 14, 26, 8, 6.2, 0), bridge: PL(0x9fd8ff, 7, 14, -41, 16, 0) };
    const B = {}; const X = { rng: new RNG(77), add: (m, q) => (B[m] ||= []).push(q), col: (b) => this.col.add({ ...b, y0: (b.y0 || 0) + this.C.y - 9 }), decal: () => {}, sign: () => {} };
    const C = (id, type, x, y, z, rot, tier, name) => { const c = { id, type, x: this.X(x), y: this.C.y + y, z: this.Z(z), rot, tier, level: 'navio' }; if (name) c.name = name; this.levels.addContainer(c); buildContainer(c, X); return c; };
    C('nv1', 'caixa', -9.5, 0, -9.3, 0.2, 2); C('nv2', 'caixa_militar', 12, 0, 9.3, 0.1, 2); C('nv3', 'mochila', 17, 0, 0.4, 1.2, 2); C('nv4', 'corpo', 39, 0, -4, 0.8, 2); C('nv5', 'caixa_militar', 55.5, 0, 0, Math.PI / 2, 3, 'Caixa da proa');
    C('nv6', 'geladeira', -48.9, 0, -5.4, Math.PI / 2, 2); C('nv7', 'armario', -20, -7.4, 7.7, Math.PI, 2); C('nv8', 'armario_medico', -34.6, 0, 7.0, -Math.PI / 2, 2); C('nv9', 'arquivo', -47.6, 13.3, 8.6, Math.PI / 2, 2, 'Arquivo da capitã');
    // arsenal do navio: só abre com a chave do porto
    this.arsenal = C('nav_arsenal', 'armario_armas', -39, 13.3, -9.9, 0, 3, 'Arsenal do navio'); this.arsenal.level = 'navio_trancado';
    for (const [m, l] of Object.entries(B)) { const ms = new THREE.Mesh(merge(l), this.M[m] || this.M.plain); ms.castShadow = ms.receiveShadow = true; g.add(ms); }
    const Pp = this.levels.portals, P = (id, level, p, r, lb, to, locked) => Pp.push({ id, level, x: p.x, y: p.y, z: p.z, r, label: lb, to, locked });
    const A = NAVIO_AT;
    P('nav_subir', null, { x: A.x - 31, y: -0.9, z: A.z - 12.2 }, 3.4, 'Subir no navio Esperança', { level: 'navio', x: this.ladder.x, y: this.C.y, z: this.ladder.z + 0.8, yaw: Math.PI });
    P('nav_descer', 'navio', this.ladder, 1.8, 'Descer para o mar', { level: null, keepY: true, x: A.x - 31, y: -0.55, z: A.z - 13.2, yaw: 0 });
    P('nav_maq', 'navio', this.hatch, 1.9, 'Descer para a casa de máquinas', { level: 'navio', x: this.engIn.x, y: this.engIn.y, z: this.engIn.z, yaw: 0 });
    P('nav_maq_sair', 'navio', { x: this.X(-30.4), y: this.engY, z: this.Z(6.4) }, 1.7, 'Subir para o convés', { level: 'navio', x: this.hatch.x, y: this.C.y, z: this.hatch.z - 0.6, yaw: 0 });
    P('nav_ponte', 'navio', this.escada, 1.8, 'Subir para a ponte de comando', { level: 'navio', x: this.bridge.x, y: this.bridge.y, z: this.bridge.z, yaw: -Math.PI / 2 }, () => !this.power);
    P('nav_ponte_sair', 'navio', { x: this.X(-46.8), y: this.bridge.y, z: this.Z(6.2) }, 1.9, 'Descer para o refeitório', { level: 'navio', x: this.escada.x + 0.6, y: this.C.y, z: this.escada.z - 0.9, yaw: 0 });
    this.people = [{ id: 'ze', x: this.X(19.1), y: this.C.y + 0.1, z: this.Z(0), rot: -Math.PI / 2, sitting: true }, { id: 'nando', x: this.X(-43.6), y: this.C.y, z: this.Z(-5.4), rot: Math.PI }, { id: 'yara', x: this.X(-37.6), y: this.C.y, z: this.Z(-7.1), rot: Math.PI }, { id: 'sofia', x: this.X(-16.6), y: this.engY, z: this.Z(6.1), rot: 0.5 }, { id: 'helena', x: this.X(-38.9), y: this.bridge.y, z: this.Z(1.2), rot: Math.PI / 2 }];
    this.boss = { x: this.X(44), y: this.C.y, z: this.Z(0) };
    { const l = label('ELEVADOR', 1.2, 0.22, '#1c2a33', '#dfe7ea'); l.position.set(this.X(-48.2), this.C.y + 2.5, this.Z(7.74)); l.rotation.y = Math.PI; g.add(l); const e = label('CASA DE MÁQUINAS', 1.5, 0.28, '#c89a18', '#15150f'); e.position.set(this.X(-30.8), this.C.y + 0.3, this.Z(8.53)); e.rotation.y = Math.PI; g.add(e); }
    this.setPower(false);
  }
  buildOutside() {
    const g = this.outside = new THREE.Group(); this.world.group.add(g); const A = NAVIO_AT; this.place(g, A.x, DECK, A.z);
    const k = this.col; k.add({ x: A.x - 9, z: A.z, hx: 49, hz: 10.9, y0: -14, y1: DECK + 1, kind: 'wall' }); k.add({ x: A.x + 46, z: A.z, hx: 8, hz: 7.5, y0: -14, y1: DECK + 1, kind: 'wall' }); k.add({ x: A.x - 42, z: A.z, hx: 8, hz: 8, y0: DECK, y1: DECK + 16, kind: 'building' });
    // plataforma flutuante e a escada do casco (lado da praia)
    const x = A.x - 31, z = A.z - 12.6, L = []; L.push(box(16, 3.7, 16, A.x - 42, DECK, A.z, 0, WHITE, 0.25), box(0.1, 2.2, 1.6, A.x - 33.96, DECK, A.z - 3, 0, DARK, 1)); L.push(box(6, 0.35, 2.8, x, -0.95, z, 0, [0.42, 0.44, 0.45], 0.5)); for (const s of [-2.4, -0.8, 0.8, 2.4]) L.push(cyl(0.4, 0.4, 2.7, 14, x + s, -1.2, z - 1.35, [0.8, 0.45, 0.1], 0.5, { rx: Math.PI / 2 }));
    for (const s of [-0.45, 0.45]) L.push(box(0.1, 10.6, 0.1, x + s, -0.8, A.z - 11.15, 0, YEL, 0.5)); for (let i = 0; i < 26; i++) L.push(box(0.9, 0.06, 0.08, x, -0.5 + i * 0.4, A.z - 11.2, 0, YEL, 0.5));
    const m = new THREE.Mesh(merge(L), this.M.metal); m.castShadow = m.receiveShadow = true; g.add(m); k.add({ x, z, hx: 3, hz: 1.4, y0: -3, y1: -0.6, kind: 'ground' });
    // luz vermelha piscando no mastro (dá para ver de longe)
    this.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.3, 0.2) })); this.beacon.position.set(A.x - 43, DECK + 24, A.z); g.add(this.beacon);
  }
  setPower(on) { this.power = on; const f = on ? 1 : 0; this.lights.ref.intensity = on ? 12 : 4; this.lights.deck.intensity = 14 * (0.35 + f * 0.65); this.lights.bridge.intensity = 3 + f * 6; for (const l of this.lights.eng) { l.color.set(on ? 0xffe0b0 : 0xff5a2a); l.intensity = on ? 13 : 9; } this.genLed.material.color.set(on ? 0x30ff60 : 0xff3020); this.liftLed.material.color.set(on ? 0x30ff60 : 0xff3020); }
  openZe(now = false) { if (this.zeOpen) return; this.zeOpen = now ? 1 : 0.001; this.col.remove(this.zeBox); }
  unlockArsenal() { this.arsenal.level = 'navio'; }
  update(dt, P) {
    if (this.zeOpen && this.zeOpen < 1.01) { this.zeOpen = Math.min(1.02, this.zeOpen + dt * 0.8); const k = 1 - (1 - Math.min(1, this.zeOpen)) ** 3; for (const [p, s] of this.zeDoors) p.rotation.y = -s * k * 1.9; }
    this.t = (this.t || 0) + dt; if (!P.level) this.beacon.visible = this.t % 2 < 1;
  }
}
void cone; void RUSTY; void ST;
