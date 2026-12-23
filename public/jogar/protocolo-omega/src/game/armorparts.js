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
const CLOTH = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0 });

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

// ---- capacetes ----
const HEAD = {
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
  const x = { glass, glow: new THREE.MeshStandardMaterial({ color: 0x103a36, emissive: 0x52ffe8, emissiveIntensity: 1.6, roughness: 0.3 }), nvGlow: new THREE.MeshStandardMaterial({ color: 0x081008, emissive: 0x3cff5a, emissiveIntensity: 1.2 }) };
  const list = [];
  if (BODY[bodyId]) list.push(...BODY[bodyId](paint(bodyTint), x));
  if (HEAD[headId]) list.push(...HEAD[headId](paint(headTint || bodyTint), x));
  if (LEGS[legsId]) list.push(...LEGS[legsId](paint(legsTint || bodyTint), x));
  return { list, glass, hasLamp: list.some((p) => p.lamp) };
}
