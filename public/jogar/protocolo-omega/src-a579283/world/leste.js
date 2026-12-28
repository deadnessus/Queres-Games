// Zona Leste (fora da cidade, do outro lado da Serra Azul): Aeroporto Internacional de Porto Aurora,
// com pista, terminal, torre de controle, hangar e aviões caídos; o Shopping Horizonte com lojas, praça
// de alimentação e estacionamento; e, no fim da avenida, a entrada escondida do Abrigo Ω-0.
// Os quebra-cabeças (código do abrigo, luzes do hangar e placas de pressão do shopping) ficam em game/puzzles.js.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';
import { box, cyl, sphere, cone, plane, prep, merge } from './geom.js';
import { textTex } from './serra.js';
import { MOVE } from './layout.js';

// (as posições abaixo são as do desenho original; tudo é puxado MOVE metros para o oeste ao entrar no mundo)
export const LESTE = { x0: 563, x1: 940, z0: -300, z1: 300 };
// posições usadas pelos quebra-cabeças
export const AIR = { term: { x0: 640, x1: 760, z0: -50, z1: -20, h: 11 }, tower: { x: 785, z: -35, cab: 26 }, hangar: { x0: 820, x1: 870, z0: -120, z1: -80 } };
export const MALL = { x0: 660, x1: 840, z0: 110, z1: 200, h: 13 };
export const BUNK = { x: 908, z: 40 };

export function buildLeste(W) {
  const rng = new RNG(7331); const group = new THREE.Group(); group.position.x = -MOVE; W.group.add(group);
  const PROP = (p) => W.prop({ ...p, x: p.x - MOVE });
  const A = {}; const put = (m, g) => { (A[m] ||= []).push(g); };
  const col = (x, z, hx, hz, y0, y1, kind = 'wall', rot = 0) => W.col.add({ x: x - MOVE, z, hx, hz, rot, y0, y1, kind });
  const flat = (m, x0, z0, x1, z1, y, c, uvm = 1 / 8) => put(m, plane(x1 - x0, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2, c, uvm));
  const C = (type, x, z, rot, extra = {}) => { const c = { id: 'les' + W.containers.length, type, x: x - MOVE, y: 0, z, rot, tier: 2, ...extra }; W.containers.push(c); return c; };
  const spawn = (species, x, z, r = 12) => W.plan.spawns.push({ id: 'les_' + Math.round(x) + '_' + Math.round(z), species, x: x - MOVE, z, r });
  // parede reta (no eixo x ou z) com vãos de porta: gaps = [{ at, w, h }]
  const wall = (axis, c, a0, a1, y0, y1, t, m, color, gaps = [], kind = 'wall', uvm = 0.25) => {
    const segs = []; let s = a0;
    for (const g of gaps.slice().sort((p, q) => p.at - q.at)) { const g0 = g.at - g.w / 2, g1 = g.at + g.w / 2; if (g0 > s) segs.push([s, g0, y0, y1]); if (g.h < y1 - y0) segs.push([g0, g1, y0 + g.h, y1]); s = g1; }
    if (s < a1) segs.push([s, a1, y0, y1]);
    for (const [p0, p1, q0, q1] of segs) { const L = p1 - p0, mid = (p0 + p1) / 2; if (L < 0.01) continue;
      if (axis === 'x') { put(m, box(L, q1 - q0, t, mid, q0, c, 0, color, uvm)); col(mid, c, L / 2, t / 2, q0, q1, kind); }
      else { put(m, box(t, q1 - q0, L, c, q0, mid, 0, color, uvm)); col(c, mid, t / 2, L / 2, q0, q1, kind); } }
  };
  const slab = (x0, z0, x1, z1, y, t = 0.3, m = 'concrete', color = [0.62, 0.61, 0.58]) => { put(m, box(x1 - x0, t, z1 - z0, (x0 + x1) / 2, y - t, (z0 + z1) / 2, 0, color, 0.25)); col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, y - t, y, 'building'); };
  const signs = [];
  const sign = (lines, x, y, z, rot, w, h, o = {}) => {
    const t = textTex(lines, o); const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissiveMap: o.glow ? t : null, emissive: o.glow ? 0xffffff : 0x000000, emissiveIntensity: o.glow || 0 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = rot; group.add(m); signs.push(m);
    if (!o.flat) { const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), W.M.metal); back.position.copy(m.position); back.rotation.y = rot; back.translateZ(-0.05); group.add(back); }
    if (o.post) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, y, 6), W.M.metal); p.position.set(x, y / 2 - h / 2, z); p.rotation.y = rot; p.translateX(s * (w / 2 - 0.2)); p.translateZ(-0.1); group.add(p); }
    return m;
  };
  const GLASS = [0.75, 0.85, 0.9], FRAME = [0.32, 0.33, 0.35];
  // fachada de vidro com caixilhos: alguns painéis quebrados viram vãos (dá para entrar por eles)
  const glassWall = (axis, c, a0, a1, h, gaps = [], broken = 0.25) => {
    const n = Math.max(1, Math.round((a1 - a0) / 2.5)); const pw = (a1 - a0) / n;
    for (let k = 0; k < n; k++) { const m0 = a0 + k * pw, mid = m0 + pw / 2;
      const inGap = gaps.some((g) => Math.abs(mid - g.at) < g.w / 2);
      const P = (w, hh, x, y, z, m, cc, uv = 1) => put(m, axis === 'x' ? box(w, hh, 0.08, x, y, z, 0, cc, uv) : box(0.08, hh, w, z, y, x, 0, cc, uv));
      P(0.12, h, m0, 0, c, 'metal', FRAME); // montante
      if (inGap) continue;
      if (rng.chance(broken)) { // quebrado: cacos presos nas bordas
        for (let q = 0; q < 3; q++) P(rng.range(0.2, 0.7), rng.range(0.3, 1.2), mid + rng.range(-pw / 3, pw / 3), rng.chance(0.5) ? rng.range(0, 0.5) : h - rng.range(0.8, 1.6), c, 'shard', [1, 1, 1]);
        continue;
      }
      P(pw - 0.1, h - 0.1, mid, 0.05, c, 'shard', GLASS);
      if (axis === 'x') col(mid, c, pw / 2, 0.08, 0, h, 'wall'); else col(c, mid, 0.08, pw / 2, 0, h, 'wall');
    }
    P0(axis, c, a0, a1, h);
  };
  const P0 = (axis, c, a0, a1, h) => { for (const y of [0, h - 0.15]) put('metal', axis === 'x' ? box(a1 - a0, 0.15, 0.14, (a0 + a1) / 2, y, c, 0, FRAME, 1) : box(0.14, 0.15, a1 - a0, c, y, (a0 + a1) / 2, 0, FRAME, 1)); };

  // ---------- chão: avenida, calçadas, mato seco ----------
  flat('asphalt', 556, -7, 935, 7, 0.01, [0.62, 0.62, 0.6], 1 / 10);
  for (let x = 566; x < 930; x += 9) put('plain', box(4.5, 0.02, 0.22, x, 0.012, 0, 0, [0.92, 0.85, 0.3], 1)); // faixa amarela
  for (const s of [-1, 1]) flat('sidewalk', 556, s > 0 ? 7 : -10, 935, s > 0 ? 10 : -7, 0.02, [0.85, 0.83, 0.8], 1 / 4);
  for (let x = 575; x < 925; x += 28) for (const s of [-1, 1]) PROP({ type: 'streetlight', x, z: s * 9, rot: s > 0 ? Math.PI : 0, y: 0 });
  sign(['ZONA LESTE', '↑ Aeroporto  ·  ↓ Shopping Horizonte', { t: '→ Fim da avenida: área militar', size: 30 }], 575, 3.4, -12, -Math.PI / 2, 5.2, 2.6, { bg: '#1d4f86', post: true });
  sign(['AEROPORTO INTERNACIONAL', { t: 'Porto Aurora  ·  Terminal 1', size: 36 }], 700, 9.2, -13.9, 0, 18, 2.6, { w: 1024, h: 150, bg: '#18324f', glow: 0.25, flat: true });

  // ---------- AEROPORTO ----------
  const T = AIR.term;
  flat('concrete', 620, -140, 900, -12, 0.015, [0.72, 0.71, 0.68], 1 / 6); // pátio
  for (let x = 650; x < 880; x += 2.4) put('plain', box(1.2, 0.02, 0.18, x, 0.022, -90, 0, [0.95, 0.8, 0.2], 1)); // linha de táxi amarela
  flat('asphalt', 610, -236, 932, -188, 0.02, [0.5, 0.5, 0.5], 1 / 10); // pista
  flat('asphalt', 688, -188, 704, -140, 0.02, [0.52, 0.52, 0.52], 1 / 10); // pista de táxi
  for (let x = 640; x < 910; x += 30) put('plain', box(14, 0.02, 0.9, x, 0.03, -212, 0, [0.95, 0.95, 0.92], 1)); // faixa central
  for (const x0 of [616, 908]) for (let k = 0; k < 10; k++) put('plain', box(8, 0.02, 1.6, x0 + 4, 0.03, -232 + 2.4 + k * 4.4, 0, [0.95, 0.95, 0.92], 1)); // cabeceiras
  for (let x = 615; x < 930; x += 20) for (const z of [-235, -189]) { if (rng.chance(0.3)) continue; put('glow', box(0.3, 0.25, 0.3, x, 0.02, z, 0, rng.chance(0.5) ? [2.2, 1.6, 0.5] : [0.6, 1.8, 0.7], 1)); }
  // terminal: vidro na frente e atrás, concreto nos lados, laje com marquise na frente
  flat('tile', T.x0, T.z0, T.x1, T.z1, 0.04, [0.98, 1.0, 1.04], 1 / 5);
  glassWall('x', T.z1, T.x0, T.x1, T.h - 0.3, [{ at: 670, w: 4 }, { at: 700, w: 5 }, { at: 730, w: 4 }], 0.3);
  glassWall('x', T.z0, T.x0, T.x1, T.h - 0.3, [{ at: 665, w: 4 }, { at: 735, w: 4 }], 0.35);
  for (const x of [T.x0, T.x1]) wall('z', x, T.z0, T.z1, 0, T.h, 0.4, 'concrete', [0.8, 0.79, 0.76], [{ at: -35, w: 2.4, h: 2.6 }], 'building');
  slab(T.x0 - 0.5, T.z0 - 0.5, T.x1 + 0.5, T.z1 + 0.5, T.h, 0.5, 'plaster', [1.05, 1.05, 1.08]);
  put('metal', box(T.x1 - T.x0 + 6, 0.35, 8, (T.x0 + T.x1) / 2, 8.2, T.z1 + 4, 0, [0.82, 0.82, 0.84], 0.5)); // marquise
  for (let x = T.x0; x <= T.x1; x += 15) { put('metal', cyl(0.18, 0.18, 8.2, 8, x, 0, T.z1 + 7.4, [0.6, 0.6, 0.62], 1)); col(x, T.z1 + 7.4, 0.2, 0.2, 0, 8.2, 'prop'); }
  for (let x = T.x0 + 15; x < T.x1; x += 15) for (const z of [T.z0 + 10, T.z1 - 10]) { put('plaster', cyl(0.45, 0.45, T.h, 16, x, 0, z, [1.05, 1.05, 1.07], 0.3)); col(x, z, 0.45, 0.45, 0, T.h, 'wall'); }
  // balcões de check-in, esteira, cadeiras de espera, malas e quiosque
  for (let k = 0; k < 7; k++) { const x = 655 + k * 13; put('plain', box(6, 1.1, 0.9, x, 0, -38, 0, [0.35, 0.38, 0.45], 1)); put('plain', box(6.1, 0.06, 1.0, x, 1.1, -38, 0, [0.85, 0.85, 0.85], 1)); col(x, -38, 3, 0.45, 0, 1.1, 'prop');
    put('metal', box(6, 0.4, 1.0, x, 0.25, -40.4, 0, [0.2, 0.2, 0.22], 1)); if (k % 2) C('gaveta', x + 2, -37.4, 0, { interior: true }); }
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const x = 650 + k * 4.2 + r * 30, z = -46; for (let s = 0; s < 4; s++) { put('fabric', box(0.55, 0.45, 0.55, x + s * 0.62, 0.4, z, 0, [0.15, 0.3, 0.55], 1)); put('fabric', box(0.55, 0.6, 0.1, x + s * 0.62, 0.85, z - 0.28, 0, [0.15, 0.3, 0.55], 1)); }
    put('metal', box(2.6, 0.08, 0.5, x + 0.93, 0.32, z, 0, [0.5, 0.5, 0.52], 1)); col(x + 0.93, z, 1.3, 0.35, 0, 0.85, 'prop'); }
  for (let k = 0; k < 22; k++) { const x = rng.range(T.x0 + 3, T.x1 - 3), z = rng.range(T.z0 + 3, T.z1 - 3); put('fabric', box(0.45, 0.62, 0.25, x, 0.04, z, rng.range(0, 3), [rng.range(0.1, 0.8), rng.range(0.1, 0.5), rng.range(0.1, 0.6)], 1, { rz: rng.chance(0.4) ? Math.PI / 2 : 0 })); }
  C('mochila', 690, -44, 0.4); C('corpo', 715, -31, 1.2); C('mochila', 742, -26, 2); C('corpo', 662, -47, 0.3, { tier: 3 });
  { const x = 750, z = -28; put('wood', box(4, 1.1, 2, x, 0, z, 0, [0.6, 0.42, 0.25], 0.5)); col(x, z, 2, 1, 0, 1.1, 'prop'); C('geladeira', x + 2.6, z, -Math.PI / 2, { interior: true }); }
  // painel de partidas (tudo cancelado)
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#05070a'; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#ffb02e'; g.font = 'bold 46px monospace'; g.fillText('PARTIDAS  DEPARTURES', 30, 64);
    const rows = [['ÔM 212', 'SÃO PAULO', '08:40'], ['ÔM 318', 'RECIFE', '09:15'], ['AU 077', 'LISBOA', '10:05'], ['ÔM 501', 'MANAUS', '10:50'], ['AU 990', 'BUENOS AIRES', '11:30'], ['ÔM 642', 'BRASÍLIA', '12:10']];
    g.font = 'bold 36px monospace'; rows.forEach((r, i) => { const y = 130 + i * 62; g.fillStyle = '#ffd27a'; g.fillText(r[0], 30, y); g.fillText(r[1], 220, y); g.fillText(r[2], 620, y); g.fillStyle = i === 3 ? '#555' : '#ff4a3a'; g.fillText(i === 3 ? '------' : 'CANCELADO', 770, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.4 })); m.position.set(700, 5.6, -43.9); group.add(m);
    put('metal', box(8.3, 4.3, 0.2, 700, 3.45, -44.05, 0, [0.15, 0.15, 0.16], 1)); }

  // torre de controle: base com porta, haste e cabine de vidro lá em cima (sobe pela escada interna)
  const TW = AIR.tower;
  wall('x', TW.z + 5, TW.x - 5, TW.x + 5, 0, 5, 0.3, 'concrete', [0.8, 0.79, 0.76], [{ at: TW.x, w: 1.6, h: 2.4 }], 'building');
  wall('x', TW.z - 5, TW.x - 5, TW.x + 5, 0, 5, 0.3, 'concrete', [0.8, 0.79, 0.76], [], 'building');
  for (const s of [-1, 1]) wall('z', TW.x + s * 5, TW.z - 5, TW.z + 5, 0, 5, 0.3, 'concrete', [0.8, 0.79, 0.76], [], 'building');
  slab(TW.x - 5.2, TW.z - 5.2, TW.x + 5.2, TW.z + 5.2, 5.3, 0.3);
  flat('tile', TW.x - 4.8, TW.z - 4.8, TW.x + 4.8, TW.z + 4.8, 0.05, [0.7, 0.7, 0.68], 1 / 2);
  put('metal', box(1.6, 0.1, 1.6, TW.x, 0.06, TW.z, 0, [0.25, 0.25, 0.26], 1)); for (const s of [-0.5, 0.5]) put('metal', box(0.06, 3.0, 0.06, TW.x + s, 0, TW.z - 0.7, 0, [0.6, 0.6, 0.6], 1)); // pé da escada
  put('concrete', cyl(2.4, 2.6, TW.cab - 5.3, 16, TW.x, 5.3, TW.z, [0.86, 0.85, 0.82], 0.25)); col(TW.x, TW.z, 2.4, 2.4, 5.3, TW.cab - 0.3, 'building');
  put('concrete', cyl(5.6, 2.6, 2.2, 16, TW.x, TW.cab - 2.5, TW.z, [0.84, 0.83, 0.8], 0.25));
  put('concrete', cyl(5.4, 5.4, 0.3, 16, TW.x, TW.cab - 0.3, TW.z, [0.6, 0.6, 0.58], 0.25)); col(TW.x, TW.z, 4.6, 4.6, TW.cab - 0.4, TW.cab, 'ground');
  put('tile', cyl(5.0, 5.0, 0.02, 16, TW.x, TW.cab, TW.z, [0.6, 0.62, 0.6], 0.4));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; const x = TW.x + Math.cos(a) * 5.0, z = TW.z + Math.sin(a) * 5.0; const w = 2 * 5.0 * Math.tan(Math.PI / 8);
    put('metal', box(0.14, 3.6, 0.14, TW.x + Math.cos(a - Math.PI / 8) * 5.2, TW.cab, TW.z + Math.sin(a - Math.PI / 8) * 5.2, 0, FRAME, 1));
    if (k !== 3) put('shard', box(w, 2.6, 0.06, x, TW.cab + 0.9, z, -a + Math.PI / 2, GLASS, 1)); // um painel quebrado
    put('concrete', box(w, 0.9, 0.2, x, TW.cab, z, -a + Math.PI / 2, [0.7, 0.7, 0.68], 0.5));
    col(x, z, w / 2, 0.15, TW.cab, TW.cab + 3.6, 'wall', -a + Math.PI / 2); }
  put('concrete', cyl(5.8, 5.8, 0.4, 16, TW.x, TW.cab + 3.6, TW.z, [0.84, 0.83, 0.8], 0.25)); col(TW.x, TW.z, 5.2, 5.2, TW.cab + 3.6, TW.cab + 4.0, 'building');
  put('metal', cyl(0.08, 0.1, 6, 6, TW.x + 2, TW.cab + 4, TW.z, [0.7, 0.7, 0.7], 1)); put('glow', sphere(0.2, TW.x + 2, TW.cab + 10.1, TW.z, [3, 0.3, 0.2], { ws: 8, hs: 6 }));
  // consoles da cabine, cadeira, tela do radar e a gaveta
  for (let k = 0; k < 5; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI * 0.75; const x = TW.x + Math.cos(a) * 4.2, z = TW.z + Math.sin(a) * 4.2; put('plain', box(1.9, 1.0, 0.8, x, TW.cab, z, -a + Math.PI / 2, [0.28, 0.3, 0.33], 1)); put('glow', box(0.5, 0.35, 0.02, x - Math.cos(a) * 0.38, TW.cab + 1.02, z - Math.sin(a) * 0.38, -a + Math.PI / 2, k === 2 ? [0.2, 1.6, 0.4] : [0.15, 0.4, 0.9], 1, { rx: -0.6 })); col(x, z, 0.95, 0.4, TW.cab, TW.cab + 1.0, 'prop', -a + Math.PI / 2); }
  put('fabric', box(0.6, 0.5, 0.6, TW.x - 1.6, TW.cab, TW.z + 1.2, 0.5, [0.12, 0.12, 0.14], 1));
  put('metal', box(1.2, 0.06, 0.5, TW.x - 1, TW.cab + 0.06, TW.z - 1.4, 0, [0.25, 0.25, 0.26], 1)); // alçapão da escada
  C('gaveta', TW.x + 3.2, TW.z + 2.4, -2.4, { interior: true, y: TW.cab, tier: 3, name: 'Gaveta do controlador' });
  const note = { x: TW.x + Math.cos(Math.PI * 1.25) * 4.0, y: TW.cab + 1.04, z: TW.z + Math.sin(Math.PI * 1.25) * 4.0 };
  put('plain', box(0.3, 0.01, 0.22, note.x, note.y, note.z, 0.3, [0.95, 0.93, 0.85], 1));

  // hangar: paredes e telhado em arco de chapa ondulada, portão grande que sobe quando o painel é resolvido
  const HG = AIR.hangar, hz = (HG.z0 + HG.z1) / 2, hr = (HG.z1 - HG.z0) / 2, hl = HG.x1 - HG.x0;
  const corr2 = W.M.corr.clone(); corr2.side = THREE.DoubleSide; corr2.color = new THREE.Color(0.85, 0.86, 0.84);
  { const g = new THREE.CylinderGeometry(hr, hr, hl, 28, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); g.translate((HG.x0 + HG.x1) / 2, 0, hz); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * hr / 3, uv.getY(i) * hl / 3);
    prep(g, [0.82, 0.83, 0.82]); const m = new THREE.Mesh(g, corr2); m.castShadow = true; m.receiveShadow = true; group.add(m); }
  const half = (x, door) => { const s = new THREE.Shape(); s.moveTo(-hr, 0); if (door) { s.lineTo(-14, 0); s.lineTo(-14, 10); s.lineTo(14, 10); s.lineTo(14, 0); } s.lineTo(hr, 0); s.absarc(0, 0, hr, 0, Math.PI, false);
    const g = new THREE.ShapeGeometry(s, 20); g.rotateY(Math.PI / 2); g.translate(x, 0, hz); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); prep(g, [0.8, 0.8, 0.78]); const m = new THREE.Mesh(g, corr2); m.castShadow = true; m.receiveShadow = true; group.add(m); };
  half(HG.x1, false); half(HG.x0, true);
  for (const z of [HG.z0, HG.z1]) col((HG.x0 + HG.x1) / 2, z, hl / 2, 0.3, 0, 7, 'building');
  col(HG.x1, hz, 0.3, hr, 0, 14, 'building'); col(HG.x0, HG.z0 + 3, 0.3, 3, 0, 14, 'building'); col(HG.x0, HG.z1 - 3, 0.3, 3, 0, 14, 'building'); col(HG.x0, hz, 0.3, 14, 10, 18, 'building');
  flat('concrete', HG.x0, HG.z0, HG.x1, HG.z1, 0.03, [0.6, 0.6, 0.58], 1 / 5);
  const doorG = new THREE.BoxGeometry(0.4, 10, 28); doorG.translate(0, 5, 0); prep(doorG, [0.55, 0.58, 0.6]);
  const doorM = new THREE.Mesh(doorG, W.M.corr); doorM.position.set(HG.x0 - 0.35, 0, hz); doorM.castShadow = true; doorM.receiveShadow = true; group.add(doorM);
  const doorBox = col(HG.x0 - 0.35, hz, 0.3, 14, 0, 10, 'wall');
  // painel com 4 lâmpadas (mostram a sequência) e 4 botões, do lado de fora do portão
  const panel = { x: HG.x0 - 0.5, z: HG.z1 - 2.2, lamps: [], buttons: [] };
  put('metal', box(0.2, 2.2, 2.2, panel.x + 0.1, 0.9, panel.z, 0, [0.22, 0.24, 0.26], 1));
  const LC = [[0.2, 1, 0.3], [1, 0.2, 0.15], [0.25, 0.45, 1], [1, 0.85, 0.15]];
  for (let k = 0; k < 4; k++) { const z = panel.z - 0.72 + k * 0.48;
    const lm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color(...LC[k]).multiplyScalar(0.3), emissive: new THREE.Color(...LC[k]), emissiveIntensity: 0.05 })); lm.position.set(panel.x - 0.05, 2.65, z); group.add(lm); panel.lamps.push(lm);
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(...LC[k]), roughness: 0.4 })); bt.rotation.z = Math.PI / 2; bt.position.set(panel.x - 0.04, 1.45, z); group.add(bt); panel.buttons.push({ mesh: bt, x: panel.x - 0.4, y: 1.45, z, k }); }
  sign(['PAINEL DO PORTÃO', { t: 'Repita a sequência das luzes', size: 30 }], panel.x - 0.02, 3.3, panel.z, -Math.PI / 2, 1.9, 0.6, { h: 160, bg: '#2a2a2a', flat: true });
  // dentro do hangar: avião pequeno, caixas e o estoque guardado
  { const x = 850, z = hz; put('plaster', cyl(0.9, 0.9, 8, 14, x, 1.6, z, [0.95, 0.95, 0.95], 0.3, { rz: Math.PI / 2 }));
    put('plaster', cone(0.9, 1.6, 14, x - 4.0, 1.6, z, [0.95, 0.95, 0.95], { rz: Math.PI / 2 }));
    put('plaster', box(1.6, 0.12, 11, x - 0.8, 2.3, z, 0, [0.95, 0.95, 0.95], 0.5)); put('plaster', box(1.2, 1.8, 0.12, x + 3.8, 2.0, z, 0, [0.95, 0.95, 0.95], 0.5));
    put('plain', box(1.4, 0.06, 0.08, x + 0.5, 2.08, z + 0.92, 0, [0.15, 0.3, 0.6], 1)); put('plain', box(0.08, 0.6, 0.08, x - 4.9, 1.6, z, 0, [0.1, 0.1, 0.1], 1)); col(x, z, 4.2, 1.0, 0, 2.6, 'prop'); col(x - 0.8, z, 0.8, 5.5, 2.2, 2.45, 'prop'); }
  C('caixa_militar', 860, hz - 12, 0.2, { tier: 3, name: 'Estoque do hangar', interior: true }); C('caixa_militar', 864, hz - 9, 1.4, { tier: 3, interior: true });
  C('armario_armas', 868.8, hz + 10, -Math.PI / 2, { tier: 3, interior: true }); C('ferramentas', 868.8, hz + 5, -Math.PI / 2, { interior: true });
  for (let k = 0; k < 8; k++) { const x = rng.range(826, 866), z = rng.range(HG.z0 + 3, HG.z1 - 3); if (Math.abs(z - hz) < 6 && x > 842) continue; put('wood', box(1.2, 1.0, 1.2, x, 0, z, rng.range(0, 3), [0.7, 0.55, 0.35], 0.5)); col(x, z, 0.65, 0.65, 0, 1.0, 'prop'); }

  // aviões caídos (dá para entrar pela parte quebrada da fuselagem)
  const airliner = (x, z, rot, o = {}) => {
    const L = o.len || 30, r = 2.7; const cs = Math.cos(rot), sn = Math.sin(rot); const at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
    const tr = (g) => { g.rotateY(rot); g.translate(x, 0, z); return g; };
    const W1 = o.burnt ? [0.3, 0.29, 0.28] : [0.93, 0.94, 0.95], STR = o.burnt ? [0.2, 0.18, 0.17] : [0.12, 0.3, 0.62];
    const body = new THREE.CylinderGeometry(r, r, L, 22, 1, true); body.rotateZ(Math.PI / 2); body.translate(0, r - 0.25, 0); prep(body, W1); put('metal', tr(body));
    const inner = new THREE.CylinderGeometry(r - 0.1, r - 0.1, L, 22, 1, true); inner.rotateZ(Math.PI / 2); inner.scale(1, 1, -1); inner.translate(0, r - 0.25, 0); prep(inner, [0.86, 0.84, 0.78]); put('plaster', tr(inner));
    put('plain', tr(box(L - 1, 0.5, r * 2 + 0.04, 0, r + 0.25, 0, 0, STR, 1))); // faixa da companhia
    for (let k = 0; k < Math.floor(L / 0.9); k++) put('plain', tr(box(0.32, 0.42, r * 2 + 0.06, -L / 2 + 0.8 + k * 0.9, r + 0.95, 0, 0, [0.08, 0.1, 0.12], 1))); // janelinhas
    put('plain', tr(box(L, 0.4, 5.2, 0, 0.0, 0, 0, [0.4, 0.4, 0.4], 0.5))); // piso (barriga amassada)
    if (o.nose) { const n = sphere(r, 0, r - 0.25, 0, W1, { ws: 18, hs: 12, sx: 1.8 }); n.translate(o.nose * (L / 2), 0, 0); put('metal', tr(n)); }
    if (o.tail) { const s = o.tail; const tc = cone(r, 6, 18, 0, 0, 0, W1, {}); tc.rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2); tc.translate(s * L / 2, r - 0.25, 0); put('metal', tr(tc));
      put('metal', tr(box(4.5, 6, 0.3, s * (L / 2 + 2.4), r * 2 - 0.4, 0, 0, STR, 0.5, { rz: -s * 0.35 }))); put('metal', tr(box(3, 0.25, 9, s * (L / 2 + 2.5), r + 0.5, 0, 0, W1, 0.5))); }
    if (o.wings) for (const sd of o.wings) { put('metal', tr(box(5.5, 0.4, 15, 1, 0.9, sd * 9.5, 0, W1, 0.5, { ry: sd * 0.3 }))); put('metal', tr(cyl(1.1, 1.1, 3.6, 14, 2.5, -0.6, sd * 7, [0.6, 0.6, 0.62], 0.4, { rz: Math.PI / 2 }))); const [wx, wz] = at(1, sd * 9.5); col(wx, wz, 2.8, 7.5, 0.7, 1.3, 'prop', rot + sd * 0.3); }
    // assentos em duas fileiras com corredor no meio
    for (let k = 0; k < Math.floor((L - 4) / 1.0); k++) for (const sd of [-1, 1]) { if (rng.chance(o.burnt ? 0.4 : 0.12)) continue; const lx = -L / 2 + 2 + k * 1.0; put('fabric', tr(box(0.55, 0.5, 1.5, lx, 0.4, sd * 1.25, 0, o.burnt ? [0.15, 0.13, 0.12] : [0.2, 0.25, 0.5], 1))); put('fabric', tr(box(0.12, 0.7, 1.5, lx - 0.25, 0.85, sd * 1.25, 0, o.burnt ? [0.15, 0.13, 0.12] : [0.2, 0.25, 0.5], 1))); }
    for (const sd of [-1, 1]) { const [cx, cz] = at(0, sd * (r - 0.2)); col(cx, cz, L / 2, 0.25, 0, r * 2, 'wall', rot); }
    { const [cx, cz] = at(0, 0); col(cx, cz, L / 2, 2.5, 0, 0.4, 'ground', rot); col(cx, cz, L / 2, r, r * 2 - 0.6, r * 2 - 0.2, 'wall', rot); }
    if (o.burnt) for (let k = 0; k < 3; k++) { const [fx, fz] = at(rng.range(-L / 3, L / 3), rng.range(-1, 1)); if (W.fires.length < 140) W.fires.push({ x: fx - MOVE, y: r * 2 - 0.2, z: fz, s: rng.range(1.0, 1.8), smoke: true }); }
    return at;
  };
  { const at1 = airliner(760, -212, 0.12, { len: 26, nose: -1, wings: [-1], burnt: false }); C('corpo', ...at1(-6, 0.3), 0, { interior: true }); C('mochila', ...at1(4, -0.4), 1, { interior: true }); for (const c of W.containers.slice(-2)) c.y = 0.4; }
  { const at2 = airliner(728, -205, -0.32, { len: 18, tail: 1, wings: [1], burnt: true }); C('mochila', ...at2(-3, 0.2), 0, { interior: true }); W.containers[W.containers.length - 1].y = 0.4; }
  { const at3 = airliner(705, -100, 2.45, { len: 28, nose: 1, tail: -1, wings: [1], burnt: false }); C('corpo', ...at3(2, 0), 0, { interior: true, tier: 3 }); W.containers[W.containers.length - 1].y = 0.4; }
  for (let k = 0; k < 26; k++) { const x = rng.range(700, 800), z = rng.range(-225, -195); put('metal', box(rng.range(0.4, 2.2), rng.range(0.05, 0.4), rng.range(0.4, 1.8), x, 0.02, z, rng.range(0, 3), rng.chance(0.5) ? [0.85, 0.86, 0.88] : [0.25, 0.24, 0.23], 0.5, { rx: rng.range(-0.3, 0.3) })); }
  W.decal && W.decal('scorch', 738 - MOVE, -207, 22); W.decal && W.decal('scorch', 750 - MOVE, -214, 16);

  // ---------- SHOPPING HORIZONTE ----------
  const M = MALL;
  flat('asphalt', 600, 22, 905, 98, 0.015, [0.55, 0.55, 0.54], 1 / 10); // estacionamento
  for (const z of [40, 80]) for (let x = 610; x < 895; x += 3) put('plain', box(0.12, 0.02, 5, x, 0.025, z, 0, [0.9, 0.9, 0.88], 1));
  for (let k = 0; k < 22; k++) { const row = rng.int(0, 1); const x = 612 + rng.int(0, 90) * 3 + 1.5, z = (row ? 80 : 40) + rng.range(-0.3, 0.3); PROP({ type: rng.chance(0.12) ? 'policeCar' : 'car', x, z, rot: Math.PI / 2 + (rng.chance(0.5) ? Math.PI : 0) + rng.range(-0.15, 0.15), burned: rng.chance(0.22), y: 0 }); }
  for (let x = 615; x < 900; x += 30) PROP({ type: 'streetlight', x, z: 60, rot: 0, y: 0 });
  flat('sidewalk', M.x0 - 6, M.z0 - 12, M.x1 + 6, M.z0, 0.03, [0.86, 0.84, 0.8], 1 / 4);
  // paredes externas, entradas e piso
  flat('tile', M.x0, M.z0, M.x1, M.z1, 0.04, [1.0, 1.0, 1.03], 1 / 4.5);
  const WC = [1.02, 1.0, 0.97];
  wall('x', M.z0, M.x0, M.x1, 0, M.h, 0.5, 'plaster', WC, [{ at: 750, w: 12, h: 5.5 }], 'building');
  wall('x', M.z1, M.x0, M.x1, 0, M.h, 0.5, 'plaster', WC, [{ at: 700, w: 3, h: 2.6 }], 'building');
  wall('z', M.x0, M.z0, M.z1, 0, M.h, 0.5, 'plaster', WC, [{ at: 155, w: 6, h: 4 }], 'building');
  wall('z', M.x1, M.z0, M.z1, 0, M.h, 0.5, 'plaster', WC, [], 'building');
  glassWall('x', M.z0 - 0.3, 744, 756, 5.4, [{ at: 750, w: 5 }], 0.5);
  put('metal', box(26, 0.4, 5, 750, 5.6, M.z0 - 2.5, 0, [0.78, 0.78, 0.8], 0.5)); // marquise da entrada
  sign(['SHOPPING HORIZONTE'], 750, 8.4, M.z0 - 0.3, Math.PI, 22, 2.6, { w: 1024, h: 120, bg: '#7a1f2b', glow: 0.35, flat: true });
  // telhado com claraboia quebrada sobre o corredor
  slab(M.x0, M.z0, M.x1, 150, M.h, 0.5, 'plaster', [1.0, 1.0, 1.02]); slab(M.x0, 160, M.x1, M.z1, M.h, 0.5, 'plaster', [1.0, 1.0, 1.02]);
  slab(M.x0, 150, 680, 160, M.h, 0.5, 'plaster', [1.0, 1.0, 1.02]); slab(820, 150, M.x1, 160, M.h, 0.5, 'plaster', [1.0, 1.0, 1.02]);
  for (let x = 680; x <= 820; x += 4) put('metal', box(0.15, 0.2, 10, x, M.h - 0.2, 155, 0, FRAME, 1));
  for (let x = 682; x < 820; x += 4) if (rng.chance(0.55)) put('shard', box(3.8, 0.04, 9.8, x, M.h - 0.15, 155, 0, GLASS, 1, { rx: rng.range(-0.03, 0.03) }));
  // fileiras de lojas (norte e sul) com vitrines, placas, paredes entre elas e forro baixo
  const SHOPS = [
    ['MODA ANA', '#b0306a', 'armario'], ['TECNOMAIS', '#1f5fa8', 'caixa'], ['FARMÁCIA VIDA', '#1f8a4a', 'remedios'], ['LIVRARIA PÁGINA', '#7a4a1e', 'arquivo'],
    null, ['BRINQUEDOS ARCO-ÍRIS', '#d0742a', 'caixa'], ['CALÇADOS PASSO FIRME', '#5a3a8a', 'armario'], ['LANCHONETE SABOR', '#c0392b', 'geladeira'], ['ÓTICA VISÃO', '#2a7a8a', 'gaveta'],
    ['MERCADINHO BOM PREÇO', '#2e7d32', 'geladeira'], ['PERFUMARIA ESSÊNCIA', '#8e44ad', 'gaveta'], ['CASA & LAR', '#a0522d', 'armario'], ['ELETRO TOP', '#34495e', 'caixa'],
    ['CINEMA HORIZONTE', '#111111', 'mochila'], ['JOALHERIA OURO FINO', '#b8860b', 'cofre'], ['ACADEMIA FORÇA', '#c62828', 'armario'], ['BANCO AURORA', '#0d47a1', 'cofre'], null,
  ];
  const SH = 6.5; let si = 0;
  for (const row of [0, 1]) for (let k = 0; k < 9; k++, si++) {
    const x0 = M.x0 + k * 20, x1 = x0 + 20, mx = x0 + 10; const zf = row ? 170 : 140, zb = row ? M.z1 : M.z0; const S = SHOPS[si];
    if (k > 0) wall('z', x0, Math.min(zf, zb), Math.max(zf, zb), 0, SH, 0.3, 'plaster', [1.04, 1.03, 1.0], [], 'wall');
    slab(x0, Math.min(zf, zb), x1, Math.max(zf, zb), SH, 0.3, 'plaster', [1.04, 1.04, 1.06]);
    put('plaster', box(20, M.h - SH, 0.3, mx, SH, zf, 0, [1.04, 1.03, 1.0], 0.25)); col(mx, zf, 10, 0.15, SH, M.h, 'wall'); // parede alta do corredor
    if (!S) continue; // entrada do shopping (norte) e loja do arsenal (sul, com portão de aço)
    glassWall('x', zf, x0 + 0.3, x1 - 0.3, 4.6, [{ at: mx, w: rng.chance(0.4) ? 7 : 4 }], 0.4);
    put('plain', box(20, SH - 4.6, 0.35, mx, 4.6, zf, 0, [0.2, 0.2, 0.22], 1)); col(mx, zf, 10, 0.2, 4.6, SH, 'wall');
    sign([S[0]], mx, 5.55, zf + (row ? -0.2 : 0.2), row ? Math.PI : 0, 9, 1.2, { w: 768, h: 100, bg: S[1], glow: 0.5, flat: true });
    // prateleiras e balcão dentro da loja
    const zi = (zf + zb) / 2; for (let q = 0; q < 3; q++) { const sx = x0 + 4 + q * 6; put('metal', box(1.0, 2.0, 9, sx, 0, zi, 0, [0.6, 0.6, 0.62], 0.5)); for (let y = 0.4; y < 2; y += 0.5) put('plain', box(0.95, 0.25, 8.5, sx, y, zi, 0, [rng.range(0.3, 0.9), rng.range(0.3, 0.8), rng.range(0.3, 0.7)], 1)); col(sx, zi, 0.5, 4.5, 0, 2.0, 'prop'); }
    C(S[2], x1 - 2.5, zb + (row ? -2.5 : 2.5), row ? Math.PI : 0, { interior: true, name: S[2] === 'cofre' ? 'Cofre da ' + S[0].toLowerCase() : undefined });
    if (rng.chance(0.5)) C(rng.pick(['caixa', 'mochila', 'corpo']), mx + rng.range(-4, 4), zi + rng.range(-2, 2), rng.range(0, 6));
  }
  // corredor: praça de alimentação, chafariz, bancos, vasos e escada rolante quebrada
  put('concrete', cyl(4, 4.2, 0.7, 24, 750, 0, 155, [0.8, 0.78, 0.74], 0.3)); put('concrete', cyl(0.6, 0.7, 2.2, 12, 750, 0, 155, [0.8, 0.78, 0.74], 0.3)); col(750, 155, 4, 4, 0, 0.7, 'prop');
  put('d_puddle' in W.M ? 'd_puddle' : 'plain', cyl(3.6, 3.6, 0.02, 20, 750, 0.62, 155, [0.25, 0.35, 0.38], 1));
  for (let k = 0; k < 10; k++) { const x = 700 + (k % 5) * 9, z = k < 5 ? 146 : 164; if (Math.abs(x - 750) < 6) continue; put('plain', cyl(0.6, 0.6, 0.05, 12, x, 0.75, z, [0.9, 0.9, 0.9], 1)); put('metal', cyl(0.05, 0.05, 0.75, 6, x, 0, z, [0.4, 0.4, 0.4], 1)); col(x, z, 0.6, 0.6, 0, 0.8, 'prop');
    for (let s = 0; s < 3; s++) { const a = s * 2.1 + rng.range(0, 0.5); put('plastic' in W.M ? 'plastic' : 'plain', box(0.45, 0.45, 0.45, x + Math.cos(a) * 1.1, 0, z + Math.sin(a) * 1.1, a, [0.85, 0.3, 0.2], 1, { rz: rng.chance(0.25) ? Math.PI / 2 : 0 })); } }
  for (let k = 0; k < 6; k++) { const x = 676 + k * 28; put('concrete', box(1.2, 0.8, 1.2, x, 0, 155, 0, [0.6, 0.58, 0.54], 0.3)); put('leaf', sphere(0.8, x, 1.3, 155, [0.22, 0.38, 0.18], { ico: true, detail: 1, jitter: 0.3, seed: k })); col(x, 155, 0.6, 0.6, 0, 0.8, 'prop'); }
  put('metal', box(14, 0.5, 2.2, 700, 2.2, 165, 0, [0.5, 0.5, 0.52], 0.4, { rz: 0.42 })); put('metal', box(13, 0.06, 2.0, 700, 2.75, 165, 0, [0.2, 0.2, 0.2], 1, { rz: 0.42 })); col(700, 165, 6.5, 1.1, 0, 1.0, 'prop');
  for (let k = 0; k < 14; k++) put('concrete', box(rng.range(0.5, 1.6), rng.range(0.3, 0.9), rng.range(0.5, 1.4), 694 + rng.range(-2, 2), 0, 165 + rng.range(-1, 1), rng.range(0, 3), [0.55, 0.53, 0.5], 0.5));
  spawn(['rastejador', 'rastejador', 'peconhento'], 700, 155, 8); spawn(['retalhador', 'cuspidor'], 800, 150, 8);
  // loja do arsenal: portão de aço fechado + 3 placas de pressão no corredor
  const shutX = M.x0 + 8 * 20 + 10, shutZ = 170;
  const shG = new THREE.BoxGeometry(19.4, 4.6, 0.12, 1, 18, 1); shG.translate(0, 2.3, 0); prep(shG, [0.62, 0.64, 0.66]);
  const shM = new THREE.Mesh(shG, W.M.corr); shM.position.set(shutX, 0, shutZ - 0.25); shM.castShadow = true; shM.receiveShadow = true; group.add(shM);
  const shBox = col(shutX, shutZ - 0.25, 9.7, 0.2, 0, 4.6, 'wall');
  put('plain', box(20, SH - 4.6, 0.35, shutX, 4.6, shutZ, 0, [0.2, 0.2, 0.22], 1)); col(shutX, shutZ, 10, 0.2, 4.6, SH, 'wall');
  sign(['ARSENAL ESPORTIVO', { t: 'caça · pesca · camping', size: 34 }], shutX, 5.55, shutZ - 0.2, Math.PI, 9, 1.2, { w: 768, h: 120, bg: '#3e4a2a', glow: 0.5, flat: true });
  sign(['SEGURANÇA', { t: 'O portão abre com peso nas 3 placas', size: 26 }, { t: 'ao mesmo tempo', size: 26 }], shutX - 9.2, 2.2, shutZ - 0.45, Math.PI, 1.6, 1.0, { h: 200, bg: '#c9a227', fg: '#111', flat: true });
  const plates = [{ x: 806, z: 160 }, { x: 818, z: 147 }, { x: 830, z: 162 }].map((p) => {
    const g = new THREE.BoxGeometry(1.5, 0.08, 1.5); g.translate(0, 0.04, 0); prep(g, [1, 1, 1]);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.5, metalness: 0.4, emissive: 0x332200, emissiveIntensity: 0.2 })); m.position.set(p.x, 0.0, p.z); m.receiveShadow = true; group.add(m);
    for (const s of [-1, 1]) put('plain', box(1.6, 0.03, 0.12, p.x, 0.04, p.z + s * 0.8, 0, [0.1, 0.1, 0.1], 1));
    return { ...p, mesh: m, on: false };
  });
  const crateSpots = [{ x: 786, z: 146 }, { x: 790, z: 166 }];
  C('armario_armas', shutX - 7, 197, Math.PI, { tier: 3, interior: true, name: 'Armário de armas do arsenal' }); C('caixa_militar', shutX + 4, 196, 0.3, { tier: 3, interior: true, name: 'Caixa de munição do arsenal' }); C('cofre', shutX + 8, 197, Math.PI, { tier: 3, interior: true });
  for (let q = 0; q < 2; q++) { const sx = shutX - 3 + q * 6; put('metal', box(1.0, 2.0, 9, sx, 0, 185, 0, [0.4, 0.42, 0.38], 0.5)); for (let y = 0.4; y < 2; y += 0.5) put('plain', box(0.95, 0.25, 8.5, sx, y, 185, 0, [0.35, 0.4, 0.25], 1)); col(sx, 185, 0.5, 4.5, 0, 2.0, 'prop'); }

  // ---------- ABRIGO Ω-0: morro com porta blindada no fim da avenida ----------
  { const b = BUNK; const mg = sphere(16, b.x + 13, -2, b.z, [0.42, 0.46, 0.3], { half: true, ws: 28, hs: 10, sy: 0.42 }); put('grass', mg); col(b.x + 12, b.z, 11, 13, 0, 5.2, 'building');
    put('concrete', box(1.4, 5.0, 7.5, b.x + 0.4, 0, b.z, 0, [0.58, 0.57, 0.54], 0.25)); // pórtico
    put('concrete', box(3.2, 0.5, 8.5, b.x + 1.0, 4.9, b.z, 0, [0.55, 0.54, 0.52], 0.25));
    for (const s of [-1, 1]) col(b.x + 0.4, b.z + s * 2.85, 0.7, 0.9, 0, 5, 'building');
    put('plain', box(0.3, 3.8, 4.2, b.x + 1.25, 0, b.z, 0, [0.06, 0.06, 0.07], 1)); // fundo escuro atrás da porta
    for (let k = 0; k < 8; k++) put('plain', box(0.06, 0.4, 0.9, b.x - 0.32, 4.1, b.z - 3.2 + k * 0.9, 0, k % 2 ? [0.1, 0.1, 0.1] : [0.95, 0.78, 0.1], 1)); // faixa zebrada
    sign(['ABRIGO Ω-0', { t: 'ÁREA MILITAR · ACESSO RESTRITO', size: 30 }], b.x - 0.32, 4.6, b.z, -Math.PI / 2, 4.2, 0.9, { h: 160, bg: '#3b3b2e', flat: true });
    sign(['ÁREA MILITAR', 'PROIBIDA A ENTRADA'], b.x - 9, 2.4, b.z + 9, -Math.PI / 2, 2.6, 1.3, { bg: '#a31515', post: true });
    for (const k of [0, 1, 4, 5]) PROP({ type: 'sandbags', x: b.x - 6 + rng.range(-1, 1), z: b.z + (k - 2.5) * 3.2, rot: Math.PI / 2, y: 0 });
    spawn(['sentinela', 'ceifador'], b.x - 14, b.z + 6, 10);
  }
  const bG = new THREE.BoxGeometry(0.35, 3.6, 3.9); bG.translate(0, 1.8, 0); prep(bG, [0.42, 0.44, 0.42]);
  const bunkDoor = new THREE.Mesh(bG, W.M.metal); bunkDoor.position.set(BUNK.x + 0.9, 0, BUNK.z); bunkDoor.castShadow = true; group.add(bunkDoor);
  for (const y of [0.8, 1.8, 2.8]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 3.6), W.M.metal); r.position.set(-0.2, y, 0); bunkDoor.add(r); }
  const bunkBox = col(BUNK.x + 0.9, BUNK.z, 0.3, 2.0, 0, 3.6, 'wall');
  const keypad = { x: BUNK.x - 0.4, y: 1.45, z: BUNK.z - 3.0 };
  put('metal', box(0.14, 0.5, 0.36, keypad.x + 0.05, keypad.y - 0.25, keypad.z, 0, [0.2, 0.2, 0.22], 1));
  const kpLed = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a1a })); kpLed.position.set(keypad.x - 0.04, keypad.y + 0.16, keypad.z); group.add(kpLed);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) put('plain', box(0.02, 0.06, 0.07, keypad.x - 0.03, keypad.y - 0.16 - r * 0.075 + 0.08, keypad.z - 0.09 + c * 0.09, 0, [0.7, 0.7, 0.72], 1));

  // ---------- aliens e plantas ----------
  spawn(['ceifador', 'retalhador'], 720, -60, 14); spawn(['cuspidor', 'peconhento', 'rastejador'], 760, -200, 14); spawn(['vigia'], 845, -60, 18); spawn(['incendiario', 'retalhador'], 640, 60, 12); spawn(['colosso'], 860, 230, 16);
  for (let k = 0; k < 90; k++) { const x = rng.range(LESTE.x0 + 6, LESTE.x1 - 10), z = rng.range(LESTE.z0 + 8, LESTE.z1 - 8);
    if ((x > 600 && x < 935 && z > -240 && z < -10) || (z > 15 && z < 210 && x > 595 && x < 910) || Math.abs(z) < 12 || Math.hypot(x - BUNK.x - 12, z - BUNK.z) < 20) continue;
    PROP({ type: rng.weighted([['tree', 3], ['bush', 3], ['pine', 1], ['palm', 1], ['weeds', 4], ['rock', 1]]), x, z, rot: rng.range(0, 6.28), y: 0 }); }

  // malhas
  for (const [m, list] of Object.entries(A)) if (list.length && W.M[m]) { const g = merge(list); g.translate(-MOVE, 0, 0); W.B.add(m, g, 760 - MOVE, 0); }
  // posições já no mundo (as malhas continuam dentro do grupo, na posição do desenho)
  const mv = (o) => ({ ...o, x: o.x - MOVE });
  const panelW = { ...mv(panel), lx: panel.x, buttons: panel.buttons.map(mv) };
  W.leste = { group, signs, panel: panelW, door: { mesh: doorM, box: doorBox }, shutter: { mesh: shM, box: shBox }, plates: plates.map(mv), crateSpots: crateSpots.map(mv), bunkerDoor: { mesh: bunkDoor, box: bunkBox, led: kpLed }, keypad: mv(keypad), note: mv(note), tower: mv(TW), bunker: mv(BUNK) };
}
