// Serra Azul e Vila do Alto: montanhas a oeste de Porto Aurora com outros tipos de árvores e plantas
// (araucárias, ipês amarelos e rosa, eucaliptos, palmeiras, samambaias, arbustos e flores) e uma vila
// pequena em cima do platô, com praça, igreja, caixa-d'água, casas e placas para você saber onde está.
import * as THREE from 'three';
import { RNG, clamp } from '../core/utils.js';
import { SERRA, serraH, MAP } from './layout.js';
import { box, cyl, sphere, cone, merge } from './geom.js';
import { addWind } from '../gfx/wind.js';

const T = SERRA.top;

export function textTex(lines, o = {}) {
  const W = o.w || 512, H = o.h || 256; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = o.bg || '#1f6b3a'; g.fillRect(0, 0, W, H); g.strokeStyle = o.fg || '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, W - 24, H - 24);
  g.fillStyle = o.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = (i === 0 ? 'bold ' : '') + (l.size || (i === 0 ? 64 : 40)) + 'px Barlow, Arial, sans-serif'; g.fillText(l.t || l, W / 2, H * (lines.length === 1 ? 0.5 : 0.32 + i * (0.42 / Math.max(1, lines.length - 1)))); });
  // marcas de desgaste
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.18})`; g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 8, 1 + Math.random() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function buildSerra(W) {
  const rng = new RNG(2024); const group = new THREE.Group(); W.group.add(group);
  const H = (x, z) => serraH(x, z);

  // ---------- relevo ----------
  {
    const x0 = SERRA.x0 - 20, x1 = SERRA.x1 + 3, z0 = SERRA.z0 - 25, z1 = SERRA.z1 + 25;
    const nx = W.q >= 2 ? 190 : 130, nz = W.q >= 2 ? 300 : 200;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = pos.getZ(k); pos.setY(k, H(x, z) + 0.03); uv.setXY(k, x / 9, z / 9); }
    g.computeVertexNormals();
    const col = new Float32Array(pos.count * 3); const nrm = g.attributes.normal;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k), y = pos.getY(k), ny = nrm.getY(k);
      const n = 0.82 + 0.3 * (Math.sin(x * 0.13 + Math.sin(z * 0.09) * 3) * 0.5 + 0.5) * (Math.sin(z * 0.11 - x * 0.04) * 0.5 + 0.5);
      let c = [0.36 * n, 0.5 * n, 0.27 * n]; // mato verde da serra (mais verde que a cidade)
      const hi = clamp((y - 34) / 20, 0, 1); c = c.map((v, i) => v + ([0.55, 0.52, 0.4][i] * n - v) * hi * 0.6); // topo mais seco
      const rk = clamp((0.8 - ny) / 0.2, 0, 1); c = c.map((v, i) => v + ([0.5, 0.48, 0.45][i] * n - v) * rk);
      const road = x > T.x + T.r - 14 ? (1 - clamp((Math.abs(z) - 4) / 2, 0, 1)) : 0; if (road > 0) c = c.map((v, i) => v + ([0.2, 0.2, 0.21][i] - v) * road);
      const d = Math.hypot(x - T.x, z - T.z); if (d < T.r) { const town = clamp((T.r - d) / 6, 0, 1); c = c.map((v, i) => v + ([0.5, 0.46, 0.38][i] * n - v) * town * 0.7); }
      col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, W.M.grass); m.receiveShadow = true; m.castShadow = W.q >= 2; group.add(m);
  }

  // ---------- árvores e plantas (instanciadas na GPU) ----------
  const K = {
    araucaria: () => { const p = [cyl(0.16, 0.3, 14, 7, 0, 0, 0, [0.35, 0.25, 0.18], 0.3)]; for (let i = 0; i < 4; i++) { const y = 10.5 + i * 1.1, r = 4.6 - i * 0.9; p.push(cone(r, 0.9, 12, 0, y, 0, [0.16, 0.3 + i * 0.03, 0.14], { open: false })); for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2 + i; p.push(cyl(0.05, 0.08, r, 4, Math.cos(an) * 0.1, y + 0.2, Math.sin(an) * 0.1, [0.3, 0.22, 0.16], 0.3, { rz: Math.PI / 2 - 0.15, ry: an })); } } return { p, h: 14, r: 0.35 }; },
    ipe: (c) => { const p = [cyl(0.18, 0.3, 4.5, 7, 0, 0, 0, [0.32, 0.25, 0.2], 0.3), cyl(0.1, 0.16, 2.4, 6, 0.6, 3.6, 0, [0.32, 0.25, 0.2], 0.3, { rz: -0.6 }), cyl(0.1, 0.16, 2.4, 6, -0.6, 3.6, 0.3, [0.32, 0.25, 0.2], 0.3, { rz: 0.6 })]; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; p.push(sphere(1.5 + (i % 3) * 0.3, Math.cos(a) * 1.4, 5.6 + (i % 2) * 0.8, Math.sin(a) * 1.4, c, { ico: true, detail: 1, jitter: 0.18, seed: i })); } p.push(sphere(1.8, 0, 6.6, 0, c, { ico: true, detail: 1, jitter: 0.15 })); return { p, h: 8, r: 0.32 }; },
    eucalipto: () => { const p = [cyl(0.14, 0.32, 17, 8, 0, 0, 0, [0.78, 0.76, 0.7], 0.3)]; for (let i = 0; i < 6; i++) { const y = 10 + i * 1.3; p.push(sphere(1.4 - i * 0.12, Math.sin(i * 2.1) * 0.9, y, Math.cos(i * 2.1) * 0.9, [0.34, 0.45, 0.36], { ico: true, detail: 1, jitter: 0.25, seed: i, sy: 1.5 })); } return { p, h: 17, r: 0.35 }; },
    palmeira: () => { const p = []; for (let i = 0; i < 8; i++) p.push(cyl(0.2, 0.23, 1.1, 7, i * 0.06, i * 1.05, 0, [0.5, 0.42, 0.32], 0.3, { rz: -0.05 })); for (let a = 0; a < 9; a++) { const an = a / 9 * Math.PI * 2; p.push(cone(0.5, 4, 4, 0.5 + Math.cos(an) * 0.4, 8.4, Math.sin(an) * 0.4, [0.24, 0.44, 0.18], { rz: Math.cos(an) * -1.9, rx: Math.sin(an) * 1.9, sz: 0.2 })); } return { p, h: 9, r: 0.3 }; },
    arbusto: () => { const p = []; for (let i = 0; i < 4; i++) p.push(sphere(0.7 + (i % 2) * 0.2, Math.cos(i * 1.7) * 0.5, 0.55, Math.sin(i * 1.7) * 0.5, [0.25, 0.38, 0.18], { ico: true, detail: 1, jitter: 0.25, seed: i, sy: 0.8 })); return { p, h: 1.4, r: 0 }; },
    samambaia: () => { const p = []; for (let a = 0; a < 10; a++) { const an = a / 10 * Math.PI * 2; p.push(cone(0.18, 1.3, 3, Math.cos(an) * 0.3, 0.1, Math.sin(an) * 0.3, [0.22, 0.48, 0.18], { rz: Math.cos(an) * -1.1, rx: Math.sin(an) * 1.1, sz: 0.15 })); } return { p, h: 0.9, r: 0 }; },
    flores: (c) => { const p = []; for (let i = 0; i < 9; i++) { const x = Math.cos(i * 2.4) * 0.5 * (i / 9 + 0.3), z = Math.sin(i * 2.4) * 0.5 * (i / 9 + 0.3); p.push(cyl(0.01, 0.012, 0.5, 3, x, 0, z, [0.25, 0.45, 0.2], 0.3), sphere(0.07, x, 0.52, z, c, { ws: 6, hs: 4 })); } return { p, h: 0.6, r: 0 }; },
  };
  const kinds = [
    ['araucaria', K.araucaria(), 260], ['ipe_am', K.ipe([0.95, 0.78, 0.12]), 120], ['ipe_rosa', K.ipe([0.88, 0.42, 0.62]), 80], ['eucalipto', K.eucalipto(), 220],
    ['palmeira', K.palmeira(), 70], ['arbusto', K.arbusto(), 600], ['samambaia', K.samambaia(), 700], ['flores_am', K.flores([0.95, 0.85, 0.2]), 260], ['flores_rx', K.flores([0.7, 0.35, 0.85]), 260],
  ];
  // árvores balançam no alto; plantas baixas balançam e deitam quando alguém passa
  const mat = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), 'inst', { windK: 0.22, pushK: 0, hRef: 14 });
  const matLow = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 'inst', { windK: 0.12, pushK: 0.5, hRef: 1.2 });
  const dummy = new THREE.Object3D();
  const okSpot = (x, z) => { if (x > SERRA.x1 - 6 || x < SERRA.x0 + 12 || Math.abs(z) > SERRA.z1 - 12) return false; if (x > T.x + T.r - 14 && Math.abs(z) < 10) return false; if (Math.hypot(x - T.x, z - T.z) < T.r + 4) return false; return true; };
  for (const [name, def, n0] of kinds) {
    const n = Math.round(n0 * (W.q <= 0 ? 0.45 : W.q === 1 ? 0.75 : 1));
    const geo = merge(def.p); const im = new THREE.InstancedMesh(geo, def.h > 2 ? mat : matLow, n); im.castShadow = def.h > 2; im.receiveShadow = true;
    let c = 0;
    for (let t = 0; t < n * 6 && c < n; t++) {
      const x = rng.range(SERRA.x0, SERRA.x1), z = rng.range(SERRA.z0, SERRA.z1); if (!okSpot(x, z)) continue;
      const y = H(x, z); const e = 1.2; const sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e);
      if (sl > (def.h > 2 ? 0.7 : 0.9)) continue;
      if (name === 'palmeira' && y > 12) continue; // palmeiras só no pé da serra
      if (name === 'araucaria' && y < 14) continue; // araucárias lá em cima
      const s = rng.range(0.75, 1.25); dummy.position.set(x, y - 0.1, z); dummy.rotation.set(0, rng.range(0, 6.28), 0); dummy.scale.set(s, s * rng.range(0.9, 1.15), s); dummy.updateMatrix(); im.setMatrixAt(c++, dummy.matrix);
      if (def.r) W.col.add({ x, z, hx: def.r * s, hz: def.r * s, rot: 0, y0: y - 1, y1: y + def.h * s * 0.7, kind: 'prop' });
    }
    // divididas por área: só as árvores que estão na tela são desenhadas
    const cells = new Map(), mt = new THREE.Matrix4(), cl = new THREE.Color(); for (let i = 0; i < c; i++) { im.getMatrixAt(i, mt); const k = Math.floor(mt.elements[12] / 110) + ',' + Math.floor(mt.elements[14] / 110); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(i); }
    for (const a of cells.values()) { const m = new THREE.InstancedMesh(geo, im.material, a.length); m.castShadow = im.castShadow; m.receiveShadow = true; a.forEach((i, j) => { im.getMatrixAt(i, mt); m.setMatrixAt(j, mt); if (im.instanceColor) { im.getColorAt(i, cl); m.setColorAt(j, cl); } }); m.computeBoundingSphere(); m.userData.serra = def.h > 2 ? 420 : 150; group.add(m); }
  }

  // ---------- Vila do Alto ----------
  const base = T.h; const X = W.X; const add = (mat, g) => W.B.add(mat, g, T.x, T.z);
  const walls = [], roofs = [], woods = [], metals = [];
  const house = (x, z, rot, w, d, hgt, wallC, roofC, broken) => {
    const sn = Math.sin(rot), cs = Math.cos(rot); const at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
    const tr = (g) => { g.rotateY(rot); g.translate(x, base, z); return g; };
    walls.push(tr(box(w, hgt, d, 0, 0, 0, 0, wallC, 0.25)));
    walls.push(tr(box(w + 0.1, 0.25, d + 0.1, 0, 0, 0, 0, [0.5, 0.48, 0.45], 0.25))); // rodapé
    // portas e janelas (vidro escuro) nas fachadas
    metals.push(tr(box(1.0, 2.1, 0.06, 0, 0, d / 2 + 0.02, 0, [0.3, 0.2, 0.14], 0.5)));
    for (const sx of [-1, 1]) { metals.push(tr(box(1.1, 1.1, 0.06, sx * (w / 2 - 1.3), 1.0, d / 2 + 0.02, 0, [0.12, 0.15, 0.17], 0.5))); woods.push(tr(box(0.25, 1.2, 0.04, sx * (w / 2 - 1.3) - 0.72, 0.95, d / 2 + 0.05, 0, [0.4, 0.55, 0.35], 0.5)), tr(box(0.25, 1.2, 0.04, sx * (w / 2 - 1.3) + 0.72, 0.95, d / 2 + 0.05, 0, [0.4, 0.55, 0.35], 0.5))); }
    for (const sx of [-1, 1]) metals.push(tr(box(0.06, 1.0, 1.0, sx * (w / 2 + 0.02), 1.1, 0, 0, [0.12, 0.15, 0.17], 0.5)));
    if (!broken) { // telhado de duas águas com telhas
      const rh = Math.min(w, d) * 0.32; const ang = Math.atan2(rh, w / 2), sl = Math.hypot(w / 2, rh) + 0.5;
      roofs.push(tr(box(sl, 0.12, d + 0.8, -w / 4, hgt + rh / 2 - 0.02, 0, 0, roofC, 0.5, { rz: ang })), tr(box(sl, 0.12, d + 0.8, w / 4, hgt + rh / 2 - 0.02, 0, 0, roofC, 0.5, { rz: -ang })));
      walls.push(tr(gable(w, rh, d / 2, hgt, wallC)), tr(gable(w, rh, -d / 2, hgt, wallC)));
    } else { // telhado caído: vigas queimadas
      for (let k = 0; k < 4; k++) woods.push(tr(box(0.15, 0.15, d + 0.4, -w / 2 + 0.5 + k * (w - 1) / 3, hgt - 0.1, 0, 0, [0.15, 0.12, 0.1], 0.5, { rz: (k % 2 ? 0.15 : -0.2) })));
    }
    const [cx, cz] = at(0, 0); W.col.add({ x: cx, z: cz, hx: w / 2, hz: d / 2, rot, y0: base - 1, y1: base + hgt + 2, kind: 'building' });
    return at;
  };
  const conts = [];
  const C = (type, x, z, rot, extra = {}) => { const c = { id: 'serra' + conts.length, type, x, y: base, z, rot, tier: 2, ...extra }; W.containers.push(c); conts.push(c); };
  const WALLC = [[0.92, 0.88, 0.78], [0.85, 0.62, 0.45], [0.62, 0.78, 0.82], [0.95, 0.85, 0.5], [0.82, 0.7, 0.85], [0.75, 0.85, 0.65]];
  // casas em volta da praça, viradas para o centro
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * Math.PI * 2 + 0.17; const r = k % 2 ? 44 : 30; if (Math.abs(Math.cos(a)) > 0.94 && Math.cos(a) > 0) continue; // deixa a entrada da estrada livre
    const x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; const rot = Math.atan2(T.x - x, T.z - z);
    const w = rng.range(6, 9), d = rng.range(6, 8), h = rng.range(3, 3.6);
    const at = house(x, z, rot, w, d, h, rng.pick(WALLC), rng.pick([[1.15, 1.05, 1.0], [0.95, 0.88, 0.85], [0.75, 0.72, 0.72]]), rng.chance(0.25));
    const [fx, fz] = at(rng.range(-2, 2), d / 2 + 1.4); C(rng.pick(['mochila', 'caixa', 'corpo', 'caixa', 'geladeira']), fx, fz, rot);
  }
  // igreja com torre
  { const x = T.x - 12, z = T.z + 0; const rot = Math.PI / 2; const at = house(x, z, rot, 9, 16, 6, [0.95, 0.94, 0.9], [1.0, 0.95, 0.9], false);
    walls.push(box(3.2, 13, 3.2, x - 9.2, base, z, 0, [0.95, 0.94, 0.9], 0.25)); roofs.push(cone(2.6, 4, 4, x - 9.2, base + 13, z, [0.9, 0.85, 0.8], { ry: Math.PI / 4 })); metals.push(box(0.12, 1.6, 0.12, x - 9.2, base + 17, z, 0, [0.3, 0.3, 0.3]), box(0.9, 0.12, 0.12, x - 9.2, base + 17.9, z, 0, [0.3, 0.3, 0.3]));
    W.col.add({ x: x - 9.2, z, hx: 1.6, hz: 1.6, rot: 0, y0: base - 1, y1: base + 13, kind: 'building' }); void at;
    C('caixa_militar', x + 6, z + 6, 0, { tier: 3 }); }
  // caixa-d'água
  { const x = T.x + 10, z = T.z - 52; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) metals.push(cyl(0.12, 0.12, 9, 6, x + sx * 1.6, base, z + sz * 1.6, [0.4, 0.4, 0.42], 0.3)); metals.push(cyl(2.6, 2.6, 3.4, 16, x, base + 9, z, [0.72, 0.75, 0.78], 0.3), cone(2.8, 1.2, 16, x, base + 12.4, z, [0.6, 0.62, 0.65])); W.col.add({ x, z, hx: 1.8, hz: 1.8, rot: 0, y0: base - 1, y1: base + 9, kind: 'prop' }); }
  // praça: chafariz, bancos, postes e coreto
  walls.push(cyl(3.2, 3.4, 0.6, 20, T.x + 10, base, T.z, [0.75, 0.73, 0.68], 0.3), cyl(0.5, 0.6, 1.6, 10, T.x + 10, base, T.z, [0.75, 0.73, 0.68], 0.3), cyl(1.2, 0.6, 0.3, 14, T.x + 10, base + 1.6, T.z, [0.75, 0.73, 0.68], 0.3));
  W.col.add({ x: T.x + 10, z: T.z, hx: 3.2, hz: 3.2, rot: 0, y0: base - 1, y1: base + 0.6, kind: 'prop' });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const x = T.x + 10 + Math.cos(a) * 8, z = T.z + Math.sin(a) * 8; woods.push(box(1.8, 0.08, 0.45, x, base + 0.45, z, -a, [0.5, 0.35, 0.2], 0.5), box(1.8, 0.45, 0.06, x + Math.cos(a) * 0.22, base + 0.5, z + Math.sin(a) * 0.22, -a, [0.5, 0.35, 0.2], 0.5)); metals.push(cyl(0.06, 0.08, 4, 6, T.x + 10 + Math.cos(a + 0.5) * 12, base, T.z + Math.sin(a + 0.5) * 12, [0.15, 0.15, 0.15], 0.3)); }
  if (walls.length) add('plaster', merge(walls)); if (roofs.length) add('rooftile', merge(roofs)); if (woods.length) add('wood', merge(woods)); if (metals.length) add('metal', merge(metals));

  // ---------- placas ----------
  const signs = [];
  const sign = (lines, x, y, z, rot, w, h, o) => {
    const t = textTex(lines, o); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
    m.position.set(x, y, z); m.rotation.y = rot; group.add(m); signs.push(m);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), W.M.metal); back.position.set(x, y, z); back.rotation.y = rot; back.translateZ(-0.05); group.add(back);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, y + 0.5, 6), W.M.metal); p.position.set(x, (y - h / 2) / 2 - 0.1, z); p.rotation.y = rot; p.translateX(s * (w / 2 - 0.2)); p.position.y = H(p.position.x, p.position.z) + (y - h / 2 - H(p.position.x, p.position.z)) / 2; p.scale.y = Math.max(0.2, (y - h / 2 - H(p.position.x, p.position.z)) / (y + 0.5)); group.add(p); }
  };
  // na saída da cidade (borda oeste)
  sign(['VILA DO ALTO', '← 1 km  ·  Serra Azul'], -MAP.EDGE + 11, 3.2, 9, Math.PI / 2, 4.2, 2.1);
  sign(['SERRA AZUL', 'Estrada da Vila do Alto'], -520, H(-520, 9) + 3, 9, Math.PI / 2, 3.6, 1.8, { bg: '#7a4a1e' });
  // pórtico na entrada da vila
  { const x = T.x + T.r - 6; const hb = base; for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6, 0.6), W.M.plain); p.position.set(x, hb + 3, s * 6.5); group.add(p); W.col.add({ x, z: s * 6.5, hx: 0.3, hz: 0.3, rot: 0, y0: hb - 1, y1: hb + 6, kind: 'prop' }); }
    sign(['BEM-VINDO À VILA DO ALTO', { t: 'Altitude 30 m · fundada em 1921', size: 34 }], x - 0.1, hb + 6.4, 0, Math.PI / 2, 13.5, 2.4, { w: 1024, h: 200, bg: '#244a6b' }); }
  sign(['PRAÇA DA MATRIZ'], T.x + 22, base + 2.4, T.z - 6, Math.PI / 2, 3, 0.9, { h: 140, bg: '#244a6b' });

  W.serra = { group, signs };
}

// oitão (parede triangular embaixo do telhado), com as duas faces
function gable(w, rh, z, hgt, color) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-w / 2, hgt, z, w / 2, hgt, z, 0, hgt + rh, z]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, w / 4, 0, w / 8, rh / 4]), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([...color, ...color, ...color]), 3));
  g.setIndex([0, 1, 2, 0, 2, 1]); g.computeVertexNormals();
  return g;
}
