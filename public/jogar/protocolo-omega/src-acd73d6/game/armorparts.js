// Peças extras de cada armadura e capacete: ombreiras de tamanhos diferentes, capacete maior,
// lanterna, bolsos, mochila de energia... Cada peça é presa a um osso do soldado (skin.setParts).
// Coordenadas no espaço do personagem, em metros: +x = lado esquerdo dele, +y = para cima, +z = para frente.
import * as THREE from 'three';

const geoCache = new Map();
const G = (k, f) => { let g = geoCache.get(k); if (!g) { g = f(); geoCache.set(k, g); } return g; };

function paint(t) {
  const c = new THREE.Color().setRGB(t[0], t[1], t[2], THREE.SRGBColorSpace);
  const lum = (t[0] + t[1] + t[2]) / 3;
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: lum > 0.7 ? 0.2 : 0.5, envMapIntensity: 1 });
}
const DARK = new THREE.MeshStandardMaterial({ color: 0x1c1e1f, roughness: 0.55, metalness: 0.6 });
const RUBBER = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.85, metalness: 0.05 });
// ---- texturas feitas na hora: trama de náilon (colete, bolsos, cintos) e metal gasto com arranhões ----
function normalFrom(h, N, k) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); const im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = h[j * N + ((i + 1) % N)] - h[j * N + ((i - 1 + N) % N)], b = h[((j + 1) % N) * N + i] - h[((j - 1 + N) % N) * N + i];
    const nx = -a * k, ny = -b * k, l = Math.hypot(nx, ny, 1), o = (j * N + i) * 4;
    im.data[o] = (nx / l * 0.5 + 0.5) * 255; im.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let FAB = null, STEEL = null;
function fabricMaps() {
  if (FAB) return FAB; const N = 256, h = new Float32Array(N * N); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); const im = x.createImageData(N, N);
  const blot = new Float32Array(N * N); for (let k = 0; k < 40; k++) { const cx = rnd() * N, cy = rnd() * N, r = 6 + rnd() * 26, v = (rnd() - 0.5) * 0.16; for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) { const d = Math.hypot(i, j) / r; if (d < 1) blot[(((cy + j) | 0) + N) % N * N + (((cx + i) | 0) + N) % N] += v * (1 - d); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    // trama: fios horizontais e verticais alternados (como náilon de colete)
    const u = i % 4, v = j % 4, over = ((i >> 2) + (j >> 2)) & 1;
    const wv = over ? Math.sin((u + 0.5) / 4 * Math.PI) : Math.sin((v + 0.5) / 4 * Math.PI);
    const n = rnd() * 0.12; const k = j * N + i; h[k] = wv * 0.8 + n;
    const g = 205 + wv * 30 - n * 60 + blot[k] * 255; const o = k * 4; im.data[o] = g; im.data[o + 1] = g; im.data[o + 2] = g * 0.97; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(cv); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  const nor = normalFrom(h, N, 1.6); for (const t of [map, nor]) t.repeat.set(3, 3);
  return (FAB = { map, nor });
}
function steelMaps() {
  if (STEEL) return STEEL; const N = 256; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
  x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, N, N);
  for (let k = 0; k < 900; k++) { const g = 110 + rnd() * 50; x.fillStyle = `rgba(${g},${g},${g},0.25)`; x.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 10, 2 + rnd() * 10); }
  for (let k = 0; k < 140; k++) { const a = rnd() * Math.PI, l = 6 + rnd() * 40, px = rnd() * N, py = rnd() * N; x.strokeStyle = `rgba(30,30,30,${0.3 + rnd() * 0.5})`; x.lineWidth = 0.6 + rnd(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  const rough = new THREE.CanvasTexture(cv); rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  const c2 = document.createElement('canvas'); c2.width = c2.height = N; const y = c2.getContext('2d'); y.drawImage(cv, 0, 0);
  y.globalCompositeOperation = 'multiply'; y.fillStyle = '#ffffff'; y.fillRect(0, 0, N, N);
  for (let k = 0; k < 60; k++) { y.strokeStyle = `rgba(200,205,210,${0.35 + rnd() * 0.4})`; y.globalCompositeOperation = 'source-over'; const a = rnd() * Math.PI, l = 5 + rnd() * 25, px = rnd() * N, py = rnd() * N; y.lineWidth = 0.8; y.beginPath(); y.moveTo(px, py); y.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); y.stroke(); }
  const map = new THREE.CanvasTexture(c2); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  return (STEEL = { rough, map });
}
const clothCache = new Map();
const CLOTH = (c) => { let m = clothCache.get(c); if (!m) { const f = typeof document !== 'undefined' ? fabricMaps() : null; m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.93, metalness: 0, map: f?.map || null, normalMap: f?.nor || null, normalScale: new THREE.Vector2(0.9, 0.9) }); clothCache.set(c, m); } return m; };
// metal pintado e gasto: verniz por cima, arranhões mostrando o metal
function wornSteel(m) {
  const s = steelMaps(); const p = new THREE.MeshPhysicalMaterial({ color: m.color.clone(), roughness: 0.55, roughnessMap: s.rough, map: s.map, metalness: 0.55, clearcoat: 0.45, clearcoatRoughness: 0.35, envMapIntensity: 1.1 });
  return p;
}

function mesh(geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; return m;
}
const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };

// casca arredondada (metade de uma esfera), usada em ombreiras e capacetes
const shell = (seg = 20) => G('shell' + seg, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.6), 0, Math.PI * 2, 0, Math.PI * 0.55));
const boxR = (w, h, d) => G(`box${w}|${h}|${d}`, () => { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2); const p = g.attributes.position; const v = new THREE.Vector3(); const r = Math.min(w, h, d) * 0.3;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const cx = Math.max(Math.abs(v.x) - (w / 2 - r), 0) * Math.sign(v.x), cy = Math.max(Math.abs(v.y) - (h / 2 - r), 0) * Math.sign(v.y), cz = Math.max(Math.abs(v.z) - (d / 2 - r), 0) * Math.sign(v.z); const l = Math.hypot(cx, cy, cz); if (l > 0) { const k = r / l; v.x += cx * k - cx; v.y += cy * k - cy; v.z += cz * k - cz; } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; });
const cyl = (r1, r2, h, n = 14) => G(`cyl${r1}|${r2}|${h}|${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
const torus = (r, t, a = Math.PI * 2) => G(`tor${r}|${t}|${a}`, () => new THREE.TorusGeometry(r, t, 8, 24, a));
const cone = (r, h) => G(`cone${r}|${h}`, () => new THREE.ConeGeometry(r, h, 10));

// ---- ombreiras ----
function pauldron(mat, side, size, layers, spikes) {
  const g = new THREE.Group();
  for (let i = 0; i < layers; i++) {
    const s = size * (1 - i * 0.14);
    g.add(mesh(shell(), mat, [side * 0.012 * i, -i * 0.045 * size / 0.13, 0], [0, 0, side * (0.35 + i * 0.12)], [s * 1.05, s * 0.62, s * 1.12]));
    g.add(mesh(torus(1, 0.035), DARK, [side * 0.012 * i, -i * 0.045 * size / 0.13, 0], [Math.PI / 2, 0, side * (0.35 + i * 0.12)], [s * 1.04, s * 1.11, s]));
  }
  if (spikes) for (let k = -1; k <= 1; k++) g.add(mesh(cone(0.022, 0.11), DARK, [side * 0.03, size * 0.62, k * size * 0.5], [k * 0.25, 0, -side * 0.25]));
  return g;
}
const pads = (mat, size, layers = 1, spikes = false, up = 0.05, out = 0.035) => [-1, 1].map((sd) => {
  const side = sd > 0 ? 'Left' : 'Right';
  return { bone: side + 'Shoulder', at: side + 'Arm', off: [sd * out, up, 0], obj: pauldron(mat, sd, size, layers, spikes) };
});

// ---- lanterna (o vidro acende quando a lanterna está ligada) ----
export const LAMP_GLASS = () => new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xfff2d0, emissiveIntensity: 0, roughness: 0.1, metalness: 0 });
function lamp(glass, len = 0.09, r = 0.022) {
  return grp(mesh(cyl(r, r * 1.15, len), DARK, [0, 0, 0], [Math.PI / 2, 0, 0]), mesh(cyl(r * 0.95, r * 0.95, 0.006), glass, [0, 0, len / 2 + 0.002], [Math.PI / 2, 0, 0]),
    mesh(torus(r * 1.1, 0.004), DARK, [0, 0, len / 2], [0, 0, 0]), mesh(boxR(0.02, 0.03, 0.05), DARK, [0, -r - 0.01, -0.01]));
}

// bolsos de munição no peito/cintura
const pouch = (c, w = 0.07, h = 0.08, d = 0.035) => grp(mesh(boxR(w, h, d), CLOTH(c)), mesh(boxR(w * 1.02, h * 0.3, d * 1.1), CLOTH(c), [0, h * 0.4, 0.002]));

// ---- armaduras ----
const BODY = {
  armadura_metal: (m) => [
    ...pads(m, 0.1, 1, false, 0.045),
    { bone: 'Hips', off: [0, 0.07, 0], obj: grp(mesh(torus(0.17, 0.018), RUBBER, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]), ...[-1, 1].map((s) => mesh(boxR(0.06, 0.07, 0.035), RUBBER, [s * 0.13, -0.01, 0.1], [0, s * 0.6, 0]))) },
  ],
  colete_leve: (m) => [
    { bone: 'Spine2', off: [0, -0.02, 0.15], obj: grp(...[-1, 1].map((s) => grp(pouch(0x5a5040)).translateX(s * 0.05))) },
    ...[-1, 1].map((s) => ({ bone: 'Spine2', off: [s * 0.1, 0.11, 0.02], obj: mesh(boxR(0.05, 0.02, 0.26), CLOTH(0x4a4234)) })),
  ],
  colete_tatico: (m) => [
    ...pads(m, 0.095, 1, false, 0.04),
    { bone: 'Spine1', off: [0, 0.04, 0.16], obj: grp(...[-1, 0, 1].map((s) => grp(pouch(0x3c4248, 0.055, 0.1)).translateX(s * 0.065))) },
    { bone: 'Spine2', off: [0, 0, -0.17], obj: grp(mesh(boxR(0.16, 0.2, 0.07), DARK), mesh(cyl(0.004, 0.004, 0.42, 6), RUBBER, [0.06, 0.28, 0], [0, 0, -0.08]), mesh(boxR(0.03, 0.05, 0.02), RUBBER, [0.06, 0.08, 0.02])) },
  ],
  armadura_pesada: (m) => [
    ...pads(m, 0.155, 3, false, 0.07, 0.05),
    { bone: 'Spine2', off: [0, 0.01, 0.16], obj: grp(mesh(boxR(0.3, 0.2, 0.06), m), mesh(boxR(0.22, 0.03, 0.065), DARK, [0, -0.07, 0.003])) },
    { bone: 'Spine2', off: [0, 0.02, -0.17], obj: mesh(boxR(0.3, 0.26, 0.07), m) },
    { bone: 'Neck', off: [0, -0.02, 0], obj: mesh(cyl(0.13, 0.15, 0.08, 18), m) },
  ],
  armadura_branca: (m) => [
    ...pads(m, 0.14, 2, false, 0.06, 0.045),
    { bone: 'Neck', off: [0, -0.03, -0.01], obj: grp(mesh(cyl(0.12, 0.155, 0.1, 20), m), mesh(torus(0.122, 0.012), DARK, [0, 0.05, 0], [Math.PI / 2, 0, 0])) },
    { bone: 'Spine2', off: [0.09, 0.05, 0.16], obj: grp(mesh(boxR(0.07, 0.07, 0.012), CLOTH(0xeeeeee)), mesh(boxR(0.045, 0.012, 0.014), CLOTH(0xc0281e)), mesh(boxR(0.012, 0.045, 0.014), CLOTH(0xc0281e))) },
  ],
  armadura_noturna: (m, x) => [
    ...pads(m, 0.09, 1, false, 0.04),
    { bone: 'Spine2', off: [0.1, 0.06, 0.17], obj: lamp(x.glass, 0.08, 0.02), lamp: true },
    { bone: 'Spine1', off: [0, 0.02, 0.15], obj: grp(...[-1, 1].map((s) => grp(pouch(0x202224, 0.05, 0.09)).translateX(s * 0.06))) },
  ],
  armadura_deserto: (m) => [
    ...pads(m, 0.11, 1, false, 0.05),
    { bone: 'Neck', off: [0, -0.02, 0.01], obj: grp(mesh(torus(0.11, 0.045), CLOTH(0xb09a72), [0, 0, 0], [Math.PI / 2, 0, 0]), mesh(boxR(0.14, 0.18, 0.03), CLOTH(0xa58f68), [0, -0.12, -0.12], [0.2, 0, 0])) },
    { bone: 'Hips', off: [0, 0.06, 0], obj: grp(...[-1, 1].map((s) => grp(pouch(0x8a7552, 0.08, 0.09, 0.05)).translateX(s * 0.17).translateZ(0.02).rotateY(s * 1.2))) },
  ],
  armadura_vermelha: (m) => [
    ...pads(m, 0.145, 2, true, 0.06, 0.045),
    { bone: 'Spine2', off: [0, 0.03, -0.17], obj: grp(mesh(cyl(0.06, 0.06, 0.3, 16), m, [-0.06, 0, 0]), mesh(cyl(0.06, 0.06, 0.3, 16), m, [0.06, 0, 0]), mesh(cyl(0.02, 0.02, 0.06), DARK, [-0.06, 0.18, 0]), mesh(cyl(0.02, 0.02, 0.06), DARK, [0.06, 0.18, 0])) },
  ],
  exotraje: (m, x) => [
    ...pads(m, 0.12, 2, false, 0.055, 0.04),
    { bone: 'Spine2', off: [0, 0, -0.18], obj: grp(mesh(boxR(0.22, 0.28, 0.09), DARK), mesh(torus(0.065, 0.012), x.glow, [0, 0.02, -0.048]), mesh(cyl(0.04, 0.04, 0.01, 18), x.glow, [0, 0.02, -0.047], [Math.PI / 2, 0, 0])) },
    ...['Left', 'Right'].flatMap((sd) => [0.3, 0.6].map((t) => ({ bone: sd + 'ForeArm', mid: [sd + 'ForeArm', sd + 'Hand', t], align: [sd + 'ForeArm', sd + 'Hand'], obj: mesh(torus(0.05, 0.007), x.glow, [0, 0, 0], [Math.PI / 2, 0, 0]) }))),
  ],
};

// armadura da nave escondida: placas azul-aço por cima do traje preto, colete verde-oliva cheio de bolsos,
// rádio com antena nas costas, lanterna no ombro e telas nos pulsos
const OLIVE = 0x4a4a34, OLIVE_D = 0x3a3b2a;
const wristScreen = (x, sd) => ({ bone: sd + 'ForeArm', mid: [sd + 'ForeArm', sd + 'Hand', 0.55], align: [sd + 'ForeArm', sd + 'Hand'], off: [0, 0, 0.04], obj: grp(mesh(boxR(0.05, 0.075, 0.018), DARK), mesh(boxR(0.036, 0.055, 0.004), x.screen, [0, 0, 0.01])) });
const molle = (w, n, c, gap = 0.028) => grp(...Array.from({ length: n }, (_, i) => mesh(boxR(w, 0.011, 0.006), CLOTH(c), [0, (i - (n - 1) / 2) * gap, 0])),
  ...Array.from({ length: Math.floor(w / 0.035) }, (_, i) => mesh(boxR(0.003, gap * n, 0.0065), CLOTH(OLIVE_D), [(i - (Math.floor(w / 0.035) - 1) / 2) * 0.035, 0, 0.001])));
const snap = () => mesh(cyl(0.006, 0.006, 0.004, 10), DARK, [0, 0, 0], [Math.PI / 2, 0, 0]);
// bolso de carregador: aba com botão de pressão e a ponta do carregador aparecendo
const magPouch = (c) => grp(pouch(c, 0.06, 0.09, 0.04), mesh(boxR(0.04, 0.03, 0.022), DARK, [0, 0.055, -0.002]), snap().translateY(0.03).translateZ(0.022), mesh(boxR(0.058, 0.004, 0.042), CLOTH(OLIVE_D), [0, -0.02, 0]));
const buckle = () => grp(mesh(boxR(0.04, 0.03, 0.01), RUBBER), mesh(boxR(0.026, 0.006, 0.012), DARK, [0, 0.006, 0.002]));
BODY.armadura_sombra = (m, x) => {
  const st = wornSteel(m);
  // cabo do rádio: sai das costas, passa por cima do ombro e chega ao microfone no peito
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.07, 0.12, -0.2], [-0.1, 0.24, -0.12], [-0.12, 0.26, 0.04], [-0.11, 0.14, 0.17], [-0.09, 0.05, 0.2]].map((v) => new THREE.Vector3(...v))), 24, 0.006, 6), RUBBER);
  return [
  ...pads(st, 0.115, 2, false, 0.055, 0.04),
  // remendo com faixa laranja na ombreira esquerda
  { bone: 'LeftShoulder', at: 'LeftArm', off: [0.1, 0.06, 0.0], obj: grp(mesh(boxR(0.006, 0.05, 0.06), CLOTH(0x2c2e24)), mesh(boxR(0.007, 0.012, 0.05), CLOTH(0xb8641c), [0, 0.01, 0])) },
  { bone: 'Spine2', off: [0, -0.02, 0.183], obj: molle(0.28, 3, OLIVE) },
  { bone: 'Spine2', off: [-0.09, 0.05, 0.2], obj: grp(mesh(boxR(0.025, 0.035, 0.015), DARK), mesh(cyl(0.006, 0.006, 0.02, 8), RUBBER, [0, 0.02, 0])) },
  { bone: 'Spine2', off: [0, 0.0, -0.217], obj: molle(0.22, 4, OLIVE_D) },
  { bone: 'Spine2', obj: cable },
  // colete: placa do peito com bolsos, placa de identificação e alças
  { bone: 'Spine2', off: [0, 0.0, 0.155], obj: grp(mesh(boxR(0.3, 0.2, 0.05), CLOTH(OLIVE)), mesh(boxR(0.11, 0.045, 0.012), CLOTH(OLIVE_D), [0, 0.055, 0.028]), mesh(boxR(0.07, 0.025, 0.006), DARK, [0, 0.055, 0.035])) },
  { bone: 'Spine1', off: [0, 0.03, 0.165], obj: grp(...[-1.5, -0.5, 0.5, 1.5].map((s) => grp(magPouch(OLIVE)).translateX(s * 0.068))) },
  ...[-1, 1].map((s) => ({ bone: 'Spine1', off: [s * 0.16, 0.06, 0.1], obj: grp(buckle()).rotateY(s * 0.9) })),
  ...[-1, 1].map((s) => ({ bone: 'Spine2', off: [s * 0.095, 0.13, 0.0], obj: mesh(boxR(0.05, 0.02, 0.32), CLOTH(OLIVE_D)) })),
  // cinto com bolsos e granadas
  { bone: 'Hips', off: [0, 0.08, 0], obj: grp(mesh(torus(0.175, 0.02), CLOTH(OLIVE_D), [0, 0, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1]), mesh(boxR(0.07, 0.045, 0.02), DARK, [0, 0, 0.145]),
    ...[-1, 1].map((s) => grp(pouch(OLIVE, 0.07, 0.08, 0.045)).translateX(s * 0.12).translateZ(0.11).rotateY(s * 0.5)),
    ...[-1, 1].map((s) => grp(mesh(cyl(0.022, 0.022, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0x5a5c50, roughness: 0.6, metalness: 0.4 })), mesh(cyl(0.012, 0.012, 0.02, 8), DARK, [0, 0.04, 0])).translateX(s * 0.165).translateZ(0.04))) },
  // rádio e mochila curta nas costas, com antena
  { bone: 'Spine2', off: [0, 0.0, -0.17], obj: grp(mesh(boxR(0.24, 0.24, 0.08), CLOTH(OLIVE_D)), mesh(boxR(0.07, 0.12, 0.05), DARK, [-0.07, 0.07, -0.05]), mesh(cyl(0.004, 0.003, 0.5, 6), RUBBER, [-0.08, 0.38, -0.05], [0, 0, 0.06])) },
  // lanterna no ombro direito
  { bone: 'Spine2', off: [-0.15, 0.17, 0.06], obj: lamp(x.glass, 0.1, 0.024), lamp: true },
  wristScreen(x, 'Left'), wristScreen(x, 'Right'),
  ];
};

// ---- capacetes ----
const HEAD = {
  capacete_sombra: (m, x) => { const st = wornSteel(m); return [
    // trilhos dos lados, suporte de visão noturna na frente e jugular embaixo do queixo
    ...[-1, 1].map((s) => ({ bone: 'Head', off: [s * 0.148, 0.13, 0.0], obj: grp(mesh(boxR(0.012, 0.022, 0.13), DARK), ...[-2, -1, 0, 1, 2].map((k) => mesh(boxR(0.014, 0.008, 0.008), DARK, [0, 0.012, k * 0.024]))) })),
    { bone: 'Head', off: [0, 0.205, 0.145], obj: grp(mesh(boxR(0.06, 0.04, 0.012), DARK), mesh(boxR(0.03, 0.02, 0.02), DARK, [0, -0.01, 0.012])) },
    // câmera e lanterna do lado esquerdo, antena e fone do lado direito, aba sobre a viseira
    { bone: 'Head', off: [0.15, 0.11, 0.03], obj: grp(mesh(boxR(0.03, 0.05, 0.1), DARK), mesh(cyl(0.02, 0.02, 0.04), DARK, [0.02, 0.03, 0.04], [Math.PI / 2, 0, 0]), mesh(cyl(0.015, 0.015, 0.004), x.screen, [0.02, 0.03, 0.062], [Math.PI / 2, 0, 0])) },
    { bone: 'Head', off: [0.17, 0.06, 0.06], obj: lamp(x.glass, 0.06, 0.016), lamp: true },
    { bone: 'Head', off: [-0.14, 0.08, -0.01], obj: grp(mesh(cyl(0.05, 0.05, 0.03, 18), m, [0, 0, 0], [0, 0, Math.PI / 2]), mesh(cyl(0.003, 0.003, 0.26, 5), RUBBER, [-0.01, 0.17, -0.04], [-0.2, 0, 0.12])) },
    { bone: 'Head', off: [0, 0.2, 0.12], obj: mesh(boxR(0.16, 0.025, 0.05), st) },
  ]; },
  capacete: (m) => [
    ...[-1, 1].map((s) => ({ bone: 'Head', off: [s * 0.13, 0.08, -0.01], obj: mesh(cyl(0.04, 0.045, 0.03, 16), m, [0, 0, 0], [0, 0, Math.PI / 2]) })),
    { bone: 'Head', off: [-0.11, 0.17, -0.06], obj: mesh(cyl(0.003, 0.003, 0.22, 5), RUBBER, [0, 0.1, 0], [-0.25, 0, 0.2]) },
  ],
  capacete_tatico: (m, x) => [
    { bone: 'Head', off: [-0.145, 0.1, 0.02], obj: grp(mesh(boxR(0.025, 0.04, 0.12), DARK), lamp(x.glass, 0.085, 0.02).translateX(-0.025)), lamp: true },
    { bone: 'Head', off: [0.145, 0.1, 0.0], obj: mesh(boxR(0.025, 0.04, 0.12), DARK) },
    { bone: 'Head', off: [0, 0.23, 0.05], obj: mesh(boxR(0.06, 0.02, 0.05), DARK) },
  ],
  visor_noturno: (m, x) => [
    { bone: 'Head', off: [0, 0.16, 0.16], obj: grp(mesh(boxR(0.09, 0.04, 0.04), DARK), ...[-1, 1].map((s) => grp(mesh(cyl(0.02, 0.022, 0.07), DARK, [0, 0, 0], [Math.PI / 2, 0, 0]), mesh(cyl(0.017, 0.017, 0.004), x.nvGlow, [0, 0, 0.037], [Math.PI / 2, 0, 0])).translateX(s * 0.032).translateY(-0.03).translateZ(0.04))) },
  ],
  capacete_branco: (m) => [
    { bone: 'Head', off: [0, 0.075, -0.005], obj: grp(mesh(shell(28), m, [0, 0, 0], [0, 0, 0], [0.17, 0.2, 0.19]), mesh(torus(1, 0.03, Math.PI * 1.15), DARK, [0, 0.0, 0], [0, Math.PI / 2, Math.PI * 0.9], [0.172, 0.2, 0.19])) },
    { bone: 'Head', off: [0, 0.27, -0.01], obj: mesh(boxR(0.025, 0.05, 0.24), m) },
  ],
  capacete_alien: (m, x) => [
    ...[-1, 1].map((s) => ({ bone: 'Head', off: [s * 0.12, 0.17, -0.06], obj: grp(mesh(cone(0.03, 0.26), m, [0, 0, 0], [-1.2, 0, s * 0.35]), mesh(cone(0.012, 0.2), x.glow, [s * 0.012, 0.01, 0], [-1.2, 0, s * 0.35])) })),
    { bone: 'Head', off: [0, 0.25, -0.02], obj: mesh(cone(0.025, 0.2), x.glow, [0, 0, 0], [-1.35, 0, 0]) },
  ],
};

// ---- calças: peças presas às coxas (UpLeg) e às canelas (Leg) ----
const thigh = (sd, t = 0.45) => ({ bone: sd + 'UpLeg', mid: [sd + 'UpLeg', sd + 'Leg', t], align: [sd + 'UpLeg', sd + 'Leg'] });
const shin = (sd, t = 0.4) => ({ bone: sd + 'Leg', mid: [sd + 'Leg', sd + 'Foot', t], align: [sd + 'Leg', sd + 'Foot'] });
const knee = (sd) => ({ bone: sd + 'Leg', at: sd + 'Leg' });
const SIDES = [['Left', 1], ['Right', -1]];
const kneePad = (mat, s = 1, spikes = false) => { const g = grp(mesh(shell(), mat, [0, 0, 0.055 * s], [Math.PI / 2, 0, 0], [0.065 * s, 0.035 * s, 0.075 * s]), mesh(torus(1, 0.04), DARK, [0, 0, 0.055 * s], [0, 0, 0], [0.066 * s, 0.076 * s, 0.03])); if (spikes) g.add(mesh(cone(0.016, 0.07), DARK, [0, 0, 0.1 * s], [Math.PI / 2, 0, 0])); return g; };
const legPouch = (c, sd) => grp(pouch(c, 0.08, 0.1, 0.045)).rotateY(sd * Math.PI / 2);
const LEGS = {
  calca_sombra: (m) => { const st = wornSteel(m); return SIDES.flatMap(([sd, k]) => [
    { ...knee(sd), obj: grp(kneePad(st, 1.1), mesh(torus(0.07, 0.008), CLOTH(OLIVE_D), [0, 0, 0.02], [Math.PI / 2, 0, 0])) },
    { ...thigh(sd, 0.4), off: [0, 0, 0.06], obj: grp(mesh(boxR(0.12, 0.17, 0.035), st), ...[-1, 1].map((s) => mesh(cyl(0.005, 0.005, 0.005, 8), DARK, [s * 0.045, 0.065, 0.018], [Math.PI / 2, 0, 0]))) },
    { ...shin(sd, 0.45), off: [0, 0, 0.05], obj: grp(mesh(boxR(0.09, 0.2, 0.03), st), mesh(boxR(0.07, 0.004, 0.032), DARK, [0, 0.03, 0.001])) },
    { ...thigh(sd, 0.5), off: [k * 0.085, 0, 0], obj: k > 0 ? legPouch(OLIVE, k) : grp(mesh(boxR(0.045, 0.15, 0.09), CLOTH(OLIVE_D)), mesh(boxR(0.03, 0.06, 0.04), DARK, [0, 0.09, 0.0])) },
    { ...thigh(sd, 0.2), obj: mesh(torus(0.085, 0.012), CLOTH(OLIVE_D), [0, 0, 0], [Math.PI / 2, 0, 0]) },
    { ...shin(sd, 0.15), obj: mesh(torus(0.065, 0.01), CLOTH(OLIVE_D), [0, 0, 0], [Math.PI / 2, 0, 0]) }]); },
  calca_metal: (m) => SIDES.flatMap(([sd]) => [{ ...knee(sd), obj: kneePad(m, 0.9) }]),
  calca_leve: () => SIDES.map(([sd, k]) => ({ ...thigh(sd, 0.4), off: [k * 0.085, 0, 0.01], obj: legPouch(0x5a5040, k) })),
  calca_tatica: (m) => SIDES.flatMap(([sd, k]) => [{ ...knee(sd), obj: kneePad(m) }, ...(k > 0 ? [{ ...thigh(sd, 0.35), off: [0.085, 0, 0.0], obj: grp(mesh(boxR(0.04, 0.12, 0.08), DARK), mesh(boxR(0.028, 0.1, 0.06), CLOTH(0x3c4248), [0.02, 0.02, 0])) }] : [])]),
  calca_pesada: (m) => SIDES.flatMap(([sd, k]) => [
    { ...thigh(sd, 0.45), off: [0, 0, 0.065], obj: mesh(boxR(0.14, 0.2, 0.04), m) },
    { ...thigh(sd, 0.45), off: [k * 0.075, 0, 0], obj: mesh(boxR(0.035, 0.22, 0.12), m) },
    { ...knee(sd), obj: kneePad(m, 1.3) },
    { ...shin(sd, 0.45), off: [0, 0, 0.055], obj: mesh(boxR(0.1, 0.24, 0.035), m) }]),
  calca_branca: (m) => SIDES.flatMap(([sd]) => [{ ...knee(sd), obj: kneePad(m) }, { ...shin(sd, 0.35), obj: mesh(cyl(0.062, 0.058, 0.025, 18), new THREE.MeshStandardMaterial({ color: 0xd8ff40, emissive: 0x6a8a10, emissiveIntensity: 0.4, roughness: 0.4 })) }]),
  calca_noturna: (m) => SIDES.map(([sd]) => ({ ...knee(sd), obj: kneePad(RUBBER, 0.95) })),
  calca_deserto: () => SIDES.map(([sd, k]) => ({ ...thigh(sd, 0.45), off: [k * 0.09, 0, 0.01], obj: grp(legPouch(0x8a7552, k), grp(pouch(0x8a7552, 0.07, 0.08, 0.04)).translateY(-0.11).rotateY(k * Math.PI / 2)) })),
  calca_vermelha: (m) => SIDES.flatMap(([sd]) => [{ ...knee(sd), obj: kneePad(m, 1.15, true) }, { ...shin(sd, 0.45), off: [0, 0, 0.05], obj: mesh(boxR(0.09, 0.2, 0.03), m) }]),
  calca_alien: (m, x) => SIDES.flatMap(([sd]) => [{ ...knee(sd), obj: kneePad(m) }, ...[0.3, 0.65].map((t) => ({ ...shin(sd, t), obj: mesh(torus(0.065, 0.007), x.glow, [0, 0, 0], [Math.PI / 2, 0, 0]) })), { ...thigh(sd, 0.5), obj: mesh(torus(0.09, 0.008), x.glow, [0, 0, 0], [Math.PI / 2, 0, 0]) }]),
};

// monta a lista de peças da armadura e do capacete equipados
export function armorParts(bodyId, headId, bodyTint, headTint, legsId, legsTint) {
  const glass = LAMP_GLASS();
  const x = { glass, glow: new THREE.MeshStandardMaterial({ color: 0x103a36, emissive: 0x52ffe8, emissiveIntensity: 1.6, roughness: 0.3 }), nvGlow: new THREE.MeshStandardMaterial({ color: 0x081008, emissive: 0x3cff5a, emissiveIntensity: 1.2 }), screen: new THREE.MeshStandardMaterial({ color: 0x0a1a22, emissive: 0x5ad2ff, emissiveIntensity: 1.1, roughness: 0.2 }) };
  const list = [];
  if (BODY[bodyId]) list.push(...BODY[bodyId](paint(bodyTint), x));
  if (HEAD[headId]) list.push(...HEAD[headId](paint(headTint || bodyTint), x));
  if (LEGS[legsId]) list.push(...LEGS[legsId](paint(legsTint || bodyTint), x));
  // mochila do paraquedas: sempre nas costas, com alças e a alça de abrir no peito
  { const back = bodyId === 'armadura_sombra' ? -0.27 : !bodyId || bodyId === 'armadura_metal' || bodyId === 'colete_leve' || bodyId === 'armadura_branca' ? -0.205 : -0.25; const C = 0x2b2f2a;
    list.push({ bone: 'Spine1', off: [0, -0.04, back], obj: grp(mesh(boxR(0.25, 0.26, 0.09), CLOTH(C)), mesh(boxR(0.23, 0.05, 0.095), CLOTH(0x23261f), [0, 0.09, -0.002]),
      mesh(boxR(0.2, 0.012, 0.004), CLOTH(0x1b1d18), [0, -0.02, -0.047]), mesh(cyl(0.012, 0.012, 0.03, 8), new THREE.MeshStandardMaterial({ color: 0xc0571a, roughness: 0.6 }), [0.1, -0.11, -0.03], [0, 0, Math.PI / 2])) });
    for (const s of [-1, 1]) list.push({ bone: 'Spine2', off: [s * 0.085, 0.16, 0.0], obj: mesh(boxR(0.04, 0.012, 0.36), CLOTH(0x1d1f1b)) });
  }
  return { list, glass, hasLamp: list.some((p) => p.lamp) };
}
