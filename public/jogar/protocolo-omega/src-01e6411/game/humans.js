// Modelos procedurais de pessoas (jogador, refugiados, aliados) com animação por articulações + IK dos braços, e armas.
import { share } from '../gfx/mem.js';
import * as THREE from 'three';
import { TEX } from '../gfx/textures.js';
import { box, cyl, sphere, merge, prep, xform } from '../world/geom.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// cápsula (forma arredondada para tronco e ombros)
function lathe(pts, x, y, z, color, o = {}) { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 18); prep(g, color); return xform(g, x, y, z, 0, 0, 0, o.sx || 1, o.sy || 1, o.sz || 1); }
function caps(r, len, x, y, z, color, o = {}) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); prep(g, color); return xform(g, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx || 1, o.sy || 1, o.sz || 1); }

// texturas de pele (poros e manchas), trama do tecido e fios de cabelo, feitas uma vez
function canvasTex(S, draw, srgb = true) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); draw(x, S);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function heightToNormal(h, S, k) {
  return (x) => {
    const img = x.createImageData(S, S);
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
      const hl = h[yy * S + (xx + S - 1) % S], hr = h[yy * S + (xx + 1) % S], hu = h[((yy + S - 1) % S) * S + xx], hd = h[((yy + 1) % S) * S + xx];
      const nx = (hl - hr) * k, ny = (hu - hd) * k, L = Math.hypot(nx, ny, 1); const i = (yy * S + xx) * 4;
      img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  };
}
function humanTextures() {
  const S = 256;
  // pele: quase branca (a cor vem de cada pessoa), com manchinhas e um leve rubor
  const skinMap = canvasTex(S, (x) => {
    x.fillStyle = '#e6dcd6'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) { const v = Math.random(); x.fillStyle = v < 0.5 ? `rgba(150,90,80,${Math.random() * 0.05})` : `rgba(255,255,255,${Math.random() * 0.05})`; x.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 3, 1 + Math.random() * 3); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(200,110,100,${0.03 + Math.random() * 0.04})`; x.beginPath(); x.arc(Math.random() * S, Math.random() * S, 6 + Math.random() * 20, 0, 7); x.fill(); }
  });
  const hp = new Float32Array(S * S); for (let i = 0; i < hp.length; i++) hp[i] = Math.random() * 0.35; for (let i = 0; i < 900; i++) { const c = Math.floor(Math.random() * S * S); hp[c] -= 0.9; }
  const skinN = canvasTex(S, heightToNormal(hp, S, 1.2), false);
  // tecido: trama fina e fios irregulares
  const hw = new Float32Array(S * S);
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) { const a = Math.sin(xx * Math.PI / 2) * 0.5 + 0.5, b = Math.sin(yy * Math.PI / 2) * 0.5 + 0.5; hw[yy * S + xx] = ((xx + yy) % 4 < 2 ? a : b) * 0.8 + Math.random() * 0.25; }
  const clothN = canvasTex(S, heightToNormal(hw, S, 0.9), false);
  // cabelo: fios compridos em várias tonalidades (branco: a cor vem de cada pessoa)
  const hairMap = canvasTex(S, (x) => {
    x.fillStyle = '#b8b8b8'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 1400; i++) { const px = Math.random() * S, l = 30 + Math.random() * 90, v = Math.random(); x.strokeStyle = v < 0.45 ? `rgba(255,255,255,${0.2 + Math.random() * 0.4})` : `rgba(40,40,40,${0.2 + Math.random() * 0.35})`; x.lineWidth = 0.6 + Math.random() * 1.2; x.beginPath(); const py = Math.random() * S; x.moveTo(px, py); x.bezierCurveTo(px + (Math.random() - 0.5) * 6, py + l * 0.3, px + (Math.random() - 0.5) * 6, py + l * 0.6, px + (Math.random() - 0.5) * 8, py + l); x.stroke(); }
  });
  const hh = new Float32Array(S * S); for (let xx = 0; xx < S; xx++) { let v = Math.random(); for (let yy = 0; yy < S; yy++) { if (Math.random() < 0.02) v = Math.random(); hh[yy * S + xx] = v * 0.7 + Math.random() * 0.1; } }
  const hairN = canvasTex(S, heightToNormal(hh, S, 1.4), false);
  return { skinMap, skinN, clothN, hairMap, hairN };
}

let MATS = null;
export function humanMats() {
  if (MATS) return MATS;
  const HT = humanTextures();
  MATS = {
    cloth: new THREE.MeshStandardMaterial({ map: TEX.fabric, vertexColors: true, roughness: 0.9, ...(HT.clothN ? { normalMap: HT.clothN, normalScale: new THREE.Vector2(0.28, 0.28) } : {}) }),
    // pele: poros, manchinhas e um brilho suave nas bordas (luz atravessando a pele)
    skin: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, ...(HT.skinMap ? { map: HT.skinMap, normalMap: HT.skinN, normalScale: new THREE.Vector2(0.18, 0.18) } : {}), sheen: 0.12, sheenRoughness: 0.7, sheenColor: new THREE.Color(0.8, 0.45, 0.38), clearcoat: 0.04, clearcoatRoughness: 0.7 }),
    hair: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, ...(HT.hairMap ? { map: HT.hairMap, normalMap: HT.hairN, normalScale: new THREE.Vector2(0.6, 0.6) } : {}), sheen: 0.6, sheenRoughness: 0.35, sheenColor: new THREE.Color(0.9, 0.85, 0.75) }),
    eye: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 }),
    gear: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.78 }),
    // aço oxidado fosco, com riscos e uma leve camada de óleo que reflete o céu
    gun: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.8, envMapIntensity: 1.5, clearcoat: 0.25, clearcoatRoughness: 0.35,
      ...(TEX.gunmetal ? { map: TEX.gunmetal, roughnessMap: TEX.gunrough } : {}), ...(TEX.concreteN ? { normalMap: TEX.concreteN, normalScale: new THREE.Vector2(0.06, 0.06) } : {}) }),
    // polímero com textura pontilhada fina (como as armas de verdade)
    poly: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.0, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color(0x30302c), envMapIntensity: 0.9,
      ...(TEX.stipple ? { normalMap: TEX.stipple, normalScale: new THREE.Vector2(0.3, 0.3) } : TEX.concreteN ? { normalMap: TEX.concreteN, normalScale: new THREE.Vector2(0.35, 0.35) } : {}) }),
    lens: new THREE.MeshPhysicalMaterial({ color: 0x14303a, roughness: 0.02, metalness: 0.9, emissive: 0x081418, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2, iridescence: 0.6, iridescenceIOR: 1.6 }),
    alien: new THREE.MeshStandardMaterial({ map: TEX.alien, emissiveMap: TEX.alienE, emissive: 0x45f0c8, emissiveIntensity: 1.2, vertexColors: true, roughness: 0.35, metalness: 0.3 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    chute: new THREE.MeshStandardMaterial({ map: TEX.fabric, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
    // armadura pintada (placas verde-oliva com desgaste) e traje escuro por baixo
    armor: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.5, ...(TEX.concreteN ? { normalMap: TEX.concreteN, normalScale: new THREE.Vector2(0.35, 0.35) } : {}) }),
    suit: new THREE.MeshStandardMaterial({ map: TEX.fabric, vertexColors: true, roughness: 0.7, metalness: 0.15 }),
    visor: new THREE.MeshStandardMaterial({ color: 0x0b2830, roughness: 0.05, metalness: 1.0, emissive: 0x06303a, emissiveIntensity: 0.55 }),
  };
  // pele mais real: espalhamento sob a pele (a luz entra, fica avermelhada e sai nas bordas e na parte da sombra),
  MATS.skin.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Vw = normalize(vViewPosition); float ndv = clamp(dot(normal, Vw), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.5);
        vec3 sss = diffuseColor.rgb * vec3(1.0, 0.36, 0.24);
        reflectedLight.indirectDiffuse += sss * (0.18 + rim * 0.55) * 0.35;
        reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, reflectedLight.directDiffuse * vec3(1.06, 0.97, 0.94), 0.6); }`);
  };
  MATS.skin.customProgramCacheKey = () => 'pele-sss';

  return MATS;
}
const M = (list, mat, shadow = true) => { const m = new THREE.Mesh(merge(list), mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// o: { shirt, pants, skin, hair, boots, vest, helmet, backpack, longHair, beard, cap, gloves, sleeves:false, female }
export function buildHuman(o = {}) {
  const mt = humanMats();
  const skin = o.skin || [0.78, 0.6, 0.48], shirt = o.shirt || [0.35, 0.38, 0.3], pants = o.pants || [0.28, 0.3, 0.24], boots = o.boots || [0.12, 0.1, 0.09];
  const sx = o.female ? 0.92 : 1;
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body); // usado para rolamento/queda
  const hips = new THREE.Group(); hips.position.y = 0.95; body.add(hips);
  const S = (r, x, y, z, c, o2) => sphere(r, x, y, z, c, { ws: 14, hs: 10, ...o2 });
  const beltC = o.belt || [0.16, 0.11, 0.08];
  hips.add(M([S(0.17, 0, -0.1, 0, pants, { sx: 1.06 * sx, sy: 0.72, sz: 0.68, ws: 22, hs: 14 }), cyl(0.172 * sx, 0.172 * sx, 0.045, 22, 0, -0.045, 0, beltC, 1, { sz: 0.7 }),
    box(0.045, 0.035, 0.012, 0, -0.04, 0.121, 0, [0.62, 0.58, 0.48], 1), // fivela
    box(0.07, 0.08, 0.008, -0.08 * sx, -0.16, -0.112, 0, mul(pants, 0.82), 1), box(0.07, 0.08, 0.008, 0.08 * sx, -0.16, -0.112, 0, mul(pants, 0.82), 1), // bolsos de trás
    box(0.005, 0.08, 0.004, 0, -0.1, 0.12, 0, mul(pants, 0.7), 1)], mt.cloth));
  const torso = new THREE.Group(); torso.position.y = 0.04; hips.add(torso);
  const TP = o.female ? [[0.001, -0.08], [0.15, -0.07], [0.15, 0.0], [0.13, 0.12], [0.15, 0.24], [0.165, 0.33], [0.15, 0.4], [0.08, 0.45], [0.001, 0.46]] : [[0.001, -0.08], [0.14, -0.07], [0.15, 0.02], [0.145, 0.12], [0.165, 0.24], [0.19, 0.33], [0.18, 0.4], [0.09, 0.45], [0.001, 0.46]];
  const chest = [lathe(TP, 0, 0, 0, shirt, { sx: 1.08 * sx, sz: 0.62 }), caps(0.075, 0.3 * sx, 0, 0.37, 0, shirt, { rz: Math.PI / 2, sz: 1.25 }), cyl(0.05, 0.06, 0.12, 14, 0, 0.4, 0, skin, 1)];
  // gola, abotoadura, costura dos ombros e barra da camisa
  chest.push(cyl(0.066, 0.075, 0.035, 18, 0, 0.425, -0.004, mul(shirt, 0.88), 1, { sz: 0.85 }));
  if (!o.female) { chest.push(box(0.022, 0.4, 0.006, 0, 0.02, 0.1 * 0.62 + 0.005 + 0.06, 0, mul(shirt, 0.9), 1, { rx: 0.08 })); for (let k = 0; k < 4; k++) chest.push(sphere(0.006, 0, 0.32 - k * 0.09, 0.133 - k * 0.006, [0.9, 0.88, 0.82], { ws: 6, hs: 4 })); }
  chest.push(cyl(0.16 * sx, 0.152 * sx, 0.03, 22, 0, -0.08, 0, mul(shirt, 0.85), 1, { sz: 0.66 }));
  if (o.female) chest.push(S(0.09, 0, 0.26, 0.04, shirt, { sx: 1.45, sy: 0.6, sz: 0.6 }));
  torso.add(M(chest, mt.cloth));
  const head = new THREE.Group(); head.position.y = 0.5; torso.add(head);
  const hc = o.hair || [0.2, 0.14, 0.1];
  // rosto: crânio, mandíbula, maçãs, sobrancelha, nariz, lábios, orelhas, olhos com íris e pálpebras
  const H = (r, x, y, z, c, o2) => sphere(r, x, y, z, c, { ws: 22, hs: 16, ...o2 });
  const sk2 = mul(skin, 0.95), lipC = [skin[0] * 0.95 + 0.03, skin[1] * 0.78, skin[2] * 0.76];
  const hl = [cyl(0.047, 0.056, 0.09, 16, 0, -0.015, 0, skin, 1),
    H(0.112, 0, 0.158, -0.008, skin, { sx: o.female ? 0.86 : 0.9, sy: 1.06, sz: 1.02 }),
    H(0.083, 0, 0.092, 0.026, skin, { sx: o.female ? 0.9 : 0.98, sy: 0.82, sz: 0.96 }),
    H(0.03, 0, 0.052, 0.082, skin, { sx: o.female ? 1.0 : 1.25, sy: 0.85, sz: 0.8 }),
    H(0.022, -0.05, 0.13, 0.062, skin, { sx: 1.3, sy: 0.8, sz: 0.7 }), H(0.022, 0.05, 0.13, 0.062, skin, { sx: 1.3, sy: 0.8, sz: 0.7 }),
    H(0.05, 0, 0.188, 0.075, skin, { sx: 1.55, sy: 0.26, sz: 0.4 })];
  // nariz
  hl.push(box(0.016, 0.045, 0.02, 0, 0.128, 0.096, 0, skin, 1, { rx: -0.3 }), H(0.012, 0, 0.123, 0.108, skin, { sx: 1.1, sy: 0.9 }), H(0.008, -0.011, 0.119, 0.101, sk2), H(0.008, 0.011, 0.119, 0.101, sk2));
  hl.push(H(0.003, -0.007, 0.116, 0.104, mul(skin, 0.4), { ws: 6, hs: 4 }), H(0.003, 0.007, 0.116, 0.104, mul(skin, 0.4), { ws: 6, hs: 4 }));
  // lábios e canto da boca
  hl.push(H(0.017, 0, 0.097, 0.094, lipC, { sx: 1.3, sy: 0.28, sz: 0.4 }), H(0.016, 0, 0.088, 0.093, lipC, { sx: 1.2, sy: 0.36, sz: 0.42 }), box(0.03, 0.002, 0.004, 0, 0.0925, 0.1, 0, mul(skin, 0.5), 1));
  // orelhas
  for (const e of [-1, 1]) hl.push(H(0.026, e * 0.104, 0.15, -0.006, sk2, { sx: 0.42, sy: 1.25, sz: 0.85 }), H(0.014, e * 0.11, 0.152, -0.002, mul(skin, 0.75), { sx: 0.3, sy: 1.1, sz: 0.6 }));
  // pálpebras superiores e olheiras
  for (const e of [-1, 1]) hl.push(H(0.0152, e * 0.035, 0.166, 0.081, sk2, { half: true, sx: 1.2, sy: 0.6, rx: 0.55 }));
  // sobrancelhas
  hl.push(box(0.044, 0.01, 0.014, -0.038, 0.192, 0.104, 0, hc, 1, { rz: 0.1 }), box(0.044, 0.01, 0.014, 0.038, 0.192, 0.104, 0, hc, 1, { rz: -0.1 }));
  if (o.beard) hl.push(H(0.085, 0, 0.075, 0.035, hc, { sx: 1.02, sy: 0.7, sz: 0.95 }), box(0.07, 0.016, 0.02, 0, 0.11, 0.104, 0, hc, 1));
  // olhos (material brilhante): esclera, íris colorida e pupila
  const irisC = o.eyes || [[0.32, 0.2, 0.1], [0.22, 0.14, 0.08], [0.25, 0.38, 0.22], [0.25, 0.4, 0.55]][Math.floor((skin[0] * 97 + (o.shirt?.[1] || 0) * 31) % 4)];
  const eyes = [];
  for (const e of [-1, 1]) eyes.push(H(0.0135, e * 0.035, 0.162, 0.078, [0.86, 0.83, 0.79], { ws: 14, hs: 10, sz: 0.9 }), H(0.0068, e * 0.035, 0.162, 0.0885, irisC, { ws: 12, hs: 8, sz: 0.45 }), H(0.0032, e * 0.035, 0.162, 0.0905, [0.02, 0.02, 0.02], { ws: 8, hs: 6, sz: 0.4 }));
  head.add(M(eyes, mt.eye, false));
  head.add(M(hl, mt.skin));
  const hair = new THREE.Group(); head.add(hair);
  if (o.cap) { hair.add(M([S(0.118, 0, 0.2, 0, o.cap, { half: true, sx: 0.95, sy: 0.9, ws: 22, hs: 12 }), box(0.17, 0.015, 0.11, 0, 0.2, 0.14, 0, o.cap, 1, { rx: -0.12 })], mt.cloth)); if (o.hair) hair.add(M([S(0.1, 0, 0.13, -0.045, o.hair, { sx: 0.95, sy: 0.6, sz: 0.8 })], mt.hair)); }
  else if (o.hair && !o.helmet) {
    const HR = (r, x, y, z, o2) => sphere(r, x, y, z, o.hair, { ws: 20, hs: 14, ...o2 });
    const hh = [HR(0.121, 0, 0.17, -0.01, { half: true, sx: 0.93, sy: 1.02, sz: 1.05 }), HR(0.11, 0, 0.15, -0.035, { sx: 0.93, sy: 0.88, sz: 0.85 }),
      HR(0.05, -0.09, 0.165, 0.0, { sx: 0.5, sy: 1.0, sz: 1.1 }), HR(0.05, 0.09, 0.165, 0.0, { sx: 0.5, sy: 1.0, sz: 1.1 }), // costeletas
      HR(0.05, -0.02, 0.238, 0.045, { sx: 1.3, sy: 0.4, sz: 0.7, rz: 0.2 })]; // franja
    if (o.longHair) {
      hh.push(HR(0.11, 0, 0.05, -0.065, { sx: 1.0, sy: 1.7, sz: 0.55 }), HR(0.045, -0.095, 0.08, -0.01, { sx: 0.6, sy: 2.2, sz: 0.9 }), HR(0.045, 0.095, 0.08, -0.01, { sx: 0.6, sy: 2.2, sz: 0.9 }));
      hh.push(HR(0.07, -0.04, -0.06, -0.07, { sx: 0.9, sy: 1.2, sz: 0.5, rz: 0.1 }), HR(0.07, 0.04, -0.06, -0.07, { sx: 0.9, sy: 1.2, sz: 0.5, rz: -0.1 }));
    }
    hair.add(M(hh, mt.hair));
  }
  const gear = new THREE.Group(); torso.add(gear); const headGear = new THREE.Group(); head.add(headGear);
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(s * 0.235 * sx, 0.4, 0); torso.add(sh);
    sh.add(M([S(0.062, 0, -0.012, 0, shirt, { ws: 18, hs: 12 }), cyl(0.058, 0.05, 0.3, 16, 0, -0.3, 0, shirt, 1)], mt.cloth));
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    const sl = o.sleeves === false ? skin : mul(shirt, 0.95);
    el.add(M([S(0.05, 0, 0, 0, sl), cyl(0.049, 0.038, 0.27, 12, 0, -0.27, 0, sl, 1)], mt.cloth));
    const hc2 = o.gloves || skin; const hand = [S(0.04, 0, -0.325, 0.004, hc2, { sx: 0.55, sy: 1.05, sz: 1.0, ws: 16, hs: 12 }), cyl(0.034, 0.038, 0.03, 12, 0, -0.29, 0, hc2, 1, { sx: 0.7 })];
    for (let f = 0; f < 4; f++) hand.push(caps(0.0095 - f * 0.0007, 0.045 - Math.abs(f - 1.3) * 0.006, 0, -0.392 + Math.abs(f - 1.3) * 0.004, -0.024 + f * 0.016, hc2, { rx: 0.08 }));
    hand.push(caps(0.011, 0.034, s * 0.022, -0.335, 0.03, hc2, { rz: s * 0.5, rx: -0.5 }));
    el.add(M(hand, mt.skin));
    const armGear = new THREE.Group(); el.add(armGear); const upGear = new THREE.Group(); sh.add(upGear);
    return { sh, el, armGear, upGear };
  };
  const L = arm(1), R = arm(-1);
  const leg = (s) => {
    const th = new THREE.Group(); th.position.set(s * 0.095, -0.05, 0); hips.add(th);
    th.add(M([cyl(0.088, 0.066, 0.44, 14, 0, -0.44, 0, pants, 1), S(0.085, 0, -0.02, 0, pants)], mt.cloth));
    const kn = new THREE.Group(); kn.position.y = -0.44; th.add(kn);
    kn.add(M([S(0.066, 0, 0, 0.005, mul(pants, 0.95)), cyl(0.064, 0.048, 0.4, 14, 0, -0.42, 0, mul(pants, 0.95), 1), S(0.06, 0, -0.14, -0.015, mul(pants, 0.95), { sy: 1.8 })], mt.cloth));
    const ft = new THREE.Group(); ft.position.y = -0.42; kn.add(ft);
    ft.add(M([cyl(0.058, 0.062, 0.12, 14, 0, -0.06, 0, boots, 1), S(0.068, 0, -0.06, 0.06, boots, { sx: 0.95, sy: 0.6, sz: 1.9, ws: 18, hs: 12 }), box(0.13, 0.03, 0.29, 0, -0.095, 0.05, 0, mul(boots, 0.6), 1),
      box(0.132, 0.012, 0.292, 0, -0.112, 0.05, 0, [0.55, 0.52, 0.48], 1), // sola
      ...[0, 1, 2].map((k) => box(0.05, 0.006, 0.008, 0, -0.03 - k * 0.012, 0.075 + k * 0.025, 0, [0.82, 0.8, 0.74], 1, { rx: -0.6 }))], mt.cloth));
    const legGear = new THREE.Group(); kn.add(legGear); const thighGear = new THREE.Group(); th.add(thighGear); const footGear = new THREE.Group(); ft.add(footGear);
    return { th, kn, ft, legGear, thighGear, footGear };
  };
  const LL = leg(1), LR = leg(-1);
  const gunMount = new THREE.Group(); gunMount.position.set(-0.1, 0.3, 0.3); torso.add(gunMount);
  const hipGear = new THREE.Group(); hips.add(hipGear);
  const h = {
    root, body, hips, torso, head, hair, gear, headGear, shL: L.sh, elL: L.el, shR: R.sh, elR: R.el, armGearL: L.armGear, armGearR: R.armGear, upGearL: L.upGear, upGearR: R.upGear,
    thL: LL.th, knL: LL.kn, ftL: LL.ft, thR: LR.th, knR: LR.kn, ftR: LR.ft, legGearL: LL.legGear, legGearR: LR.legGear, gunMount,
    thighGearL: LL.thighGear, thighGearR: LR.thighGear, footGearL: LL.footGear, footGearR: LR.footGear, hipGear, phase: Math.random() * 6, t: 0, cur: {}, o,
  };
  if (o.vest || o.backpack || o.helmet) setGear(h, { body: o.vest ? 'colete_leve' : null, head: o.helmet ? 'capacete' : null, backpack: o.backpack, vestColor: o.vest, helmetColor: o.helmet });
  return h;
}

// Equipamento visível (armaduras, capacetes, mochila)
export function setGear(h, g) {
  const mt = humanMats();
  for (const grp of [h.gear, h.headGear, h.armGearL, h.armGearR, h.upGearL, h.upGearR, h.legGearL, h.legGearR, h.hipGear, h.thighGearL, h.thighGearR, h.footGearL, h.footGearR]) while (grp.children.length) { const c = grp.children.pop(); c.geometry.dispose(); }
  const body = g.body;
  const metal = [0.42, 0.43, 0.44];
  const power = body === 'armadura_metal' || body === 'armadura_pesada';
  if (power) powerArmor(h, body === 'armadura_pesada' ? 1.08 : 1, body === 'armadura_pesada' ? [0.13, 0.155, 0.12] : [0.17, 0.225, 0.13], g.head);
  else if (body === 'exotraje') {
    const c = [0.45, 0.62, 0.6], k = 1, mat = mt.alien;
    h.gear.add(M([caps(0.175 * k, 0.14, 0, 0.24, 0.0, c, { sx: 1.16, sz: 0.7 }), caps(0.16 * k, 0.04, 0, 0.04, 0, mul(c, 0.88), { sx: 1.12, sz: 0.7 }), cyl(0.165 * k, 0.165 * k, 0.03, 16, 0, 0.12, 0, mul(c, 0.7), 1),
      box(0.12, 0.1, 0.03, 0, 0.26, 0.125 * k, 0, mul(c, 0.75), 1), cyl(0.08, 0.1, 0.06, 12, 0, 0.41, 0, mul(c, 0.85), 1), box(0.3, 0.3, 0.04, 0, 0.08, -0.125 * k, 0, mul(c, 0.82), 1)], mat));
    for (const [grp, s2] of [[h.upGearL, 1], [h.upGearR, -1]]) grp.add(M([sphere(0.1 * k, s2 * 0.015, 0.0, 0, c, { half: true, ws: 14, hs: 7, sy: 0.75 }), cyl(0.07, 0.062, 0.15, 12, 0, -0.27, 0, mul(c, 0.9), 1)], mat));
    for (const grp of [h.armGearL, h.armGearR]) grp.add(M([cyl(0.056, 0.046, 0.18, 12, 0, -0.25, 0, mul(c, 0.88), 1)], mat));
    for (const grp of [h.legGearL, h.legGearR]) grp.add(M([cyl(0.07, 0.056, 0.26, 12, 0, -0.36, 0.006, mul(c, 0.9), 1), sphere(0.07, 0, -0.01, 0.02, mul(c, 0.8), { ws: 12, hs: 8, sz: 0.8 })], mat));
    h.gear.add(M([box(0.04, 0.2, 0.01, -0.12, 0.12, 0.131, 0, [0.3, 3, 2.6], 1), box(0.04, 0.2, 0.01, 0.12, 0.12, 0.131, 0, [0.3, 3, 2.6], 1)], mt.glow, false));
  } else if (body) {
    const c = g.vestColor || (body === 'colete_tatico' ? [0.22, 0.24, 0.2] : [0.3, 0.33, 0.25]);
    const pouches = [box(0.42, 0.34, 0.27, 0, 0.06, 0, 0, c, 1)];
    for (const x of [-0.12, 0, 0.12]) pouches.push(box(0.1, 0.11, 0.06, x, 0.02, 0.15, 0, mul(c, 0.8), 1));
    if (body === 'colete_tatico') pouches.push(box(0.12, 0.08, 0.05, -0.1, 0.24, 0.15, 0, [0.15, 0.15, 0.14], 1), box(0.06, 0.14, 0.04, 0.12, 0.2, 0.15, 0, [0.12, 0.12, 0.12], 1));
    h.gear.add(M(pouches, mt.gear));
  }
  if (g.backpack && !power) { const c = Array.isArray(g.backpack) ? g.backpack : [0.3, 0.28, 0.2]; h.gear.add(M([box(0.32, 0.4, 0.16, 0, 0.06, -0.2, 0, c, 1), box(0.28, 0.12, 0.14, 0, -0.08, -0.3, 0, mul(c, 0.8), 1), cyl(0.07, 0.07, 0.32, 8, -0.16, 0.36, -0.2, [0.25, 0.3, 0.22], 1, { rz: Math.PI / 2 })], mt.cloth)); }
  const hd = g.head;
  h.hair.visible = !hd && !power;
  if (power) { /* capacete fechado já faz parte da armadura */ }
  else if (hd) {
    const c = g.helmetColor || (hd === 'capacete_alien' ? [0.5, 0.65, 0.62] : hd === 'capacete_tatico' || hd === 'visor_noturno' ? [0.2, 0.22, 0.2] : hd === 'metal' ? metal : [0.32, 0.36, 0.26]);
    const mat = hd === 'capacete_alien' ? mt.alien : hd === 'metal' ? mt.metal : mt.gear;
    const parts = [sphere(0.132, 0, 0.165, -0.008, c, { ws: 18, hs: 10, half: true, sx: 0.98, sy: 1.0, sz: 1.08 }), cyl(0.132, 0.138, 0.035, 20, 0, 0.15, -0.008, mul(c, 0.85), 1), sphere(0.12, 0, 0.16, -0.035, c, { ws: 14, hs: 8, sx: 1.02, sy: 0.7, sz: 0.95 })];
    if (hd === 'metal') parts.push(box(0.2, 0.05, 0.02, 0, 0.16, 0.13, 0, mul(c, 0.7), 1));
    h.headGear.add(M(parts, mat));
    if (hd === 'visor_noturno' || hd === 'capacete_alien') h.headGear.add(M([box(0.05, 0.05, 0.08, -0.04, 0.25, 0.13, 0, [0.4, 2.8, 0.6], 1), box(0.05, 0.05, 0.08, 0.04, 0.25, 0.13, 0, [0.4, 2.8, 0.6], 1)], mt.glow, false));
  }
}

// Armadura de combate da tropa de elite: placas grossas verde-oliva sobre traje escuro, capacete fechado com viseira.
function powerArmor(h, k, C, headItem) {
  const mt = humanMats();
  const L = mul(C, 1.12), Dk = mul(C, 0.72), S = [0.1, 0.105, 0.1], Or = [0.85, 0.42, 0.1];
  const sp = (r, x, y, z, c, o) => sphere(r, x, y, z, c, { ws: 16, hs: 12, ...o });
  // tronco
  h.gear.add(M([
    caps(0.15 * k, 0.16, 0, 0.32, 0.012, C, { rz: Math.PI / 2, sz: 0.88, sy: 1.0 }),
    box(0.17, 0.13, 0.05, 0.088, 0.27, 0.13 * k, 0, L, 1, { rx: -0.14, rz: 0.12 }), box(0.17, 0.13, 0.05, -0.088, 0.27, 0.13 * k, 0, L, 1, { rx: -0.14, rz: -0.12 }),
    box(0.07, 0.14, 0.04, 0, 0.15, 0.14 * k, 0, Dk, 1),
    box(0.12, 0.05, 0.17, 0.15, 0.43, -0.01, 0, C, 1, { rz: -0.38 }), box(0.12, 0.05, 0.17, -0.15, 0.43, -0.01, 0, C, 1, { rz: 0.38 }),
    box(0.06, 0.15, 0.17, 0.17, 0.02, 0.0, 0, Dk, 1), box(0.06, 0.15, 0.17, -0.17, 0.02, 0.0, 0, Dk, 1),
    box(0.37, 0.3, 0.09, 0, 0.15, -0.17 * k, 0, C, 1), box(0.26, 0.22, 0.09, 0, 0.16, -0.235 * k, 0, Dk, 1),
    cyl(0.03, 0.03, 0.2, 10, 0.08, 0.17, -0.285 * k, S, 1), cyl(0.03, 0.03, 0.2, 10, -0.08, 0.17, -0.285 * k, S, 1),
  ], mt.armor));
  h.gear.add(M([
    box(0.2, 0.085, 0.06, 0, 0.1, 0.105, 0, S, 1), box(0.21, 0.08, 0.06, 0, 0.012, 0.1, 0, S, 1), box(0.17, 0.06, 0.05, 0, -0.06, 0.1, 0, S, 1),
    cyl(0.095, 0.115, 0.08, 14, 0, 0.4, 0, S, 1),
  ], mt.suit));
  h.gear.add(M([box(0.05, 0.012, 0.012, 0.1, 0.355, 0.16 * k, 0, Or, 1, { rz: 0.12 })], mt.armor));
  // cintura
  h.hipGear.add(M([
    cyl(0.185 * k, 0.18 * k, 0.075, 18, 0, -0.07, 0, Dk, 1), box(0.17, 0.08, 0.05, 0, -0.07, 0.165 * k, 0, C, 1),
    box(0.14, 0.15, 0.05, 0, -0.25, 0.13, 0, C, 1, { rx: 0.12 }), box(0.06, 0.2, 0.16, 0.2 * k, -0.25, 0.0, 0, C, 1, { rz: 0.12 }), box(0.06, 0.2, 0.16, -0.2 * k, -0.25, 0.0, 0, C, 1, { rz: -0.12 }),
    box(0.26, 0.15, 0.05, 0, -0.2, -0.15 * k, 0, C, 1), box(0.06, 0.06, 0.05, 0.12, -0.07, 0.17, 0, S, 1), box(0.06, 0.06, 0.05, -0.12, -0.07, 0.17, 0, S, 1),
  ], mt.armor));
  // ombros e braços
  for (const [up, fa, s] of [[h.upGearL, h.armGearL, 1], [h.upGearR, h.armGearR, -1]]) {
    up.add(M([
      sp(0.125 * k, s * 0.025, 0.0, 0, C, { half: true, sx: 1.12, sy: 0.85, sz: 1.22 }),
      box(0.035, 0.15, 0.22, s * 0.125, -0.13, 0, 0, Dk, 1, { rz: s * 0.28 }), box(0.03, 0.1, 0.2, s * 0.115, -0.2, 0, 0, C, 1, { rz: s * 0.18 }),
      box(0.085, 0.14, 0.1, s * 0.035, -0.3, 0.0, 0, Dk, 1),
    ], mt.armor));
    if (s === 1) up.add(M([box(0.012, 0.05, 0.12, 0.155, -0.08, 0, 0, Or, 1, { rz: 0.28 })], mt.armor));
    fa.add(M([
      caps(0.062 * k, 0.12, 0, -0.15, 0.004, C, { sx: 1.08, sz: 1.12 }), box(0.03, 0.16, 0.1, s * 0.055, -0.24, 0, 0, Dk, 1),
      sp(0.05, 0, 0, 0, Dk, { sx: 1.1, sz: 1.1 }),
    ], mt.armor));
    fa.add(M([cyl(0.048, 0.048, 0.035, 12, 0, -0.29, 0, S, 1)], mt.suit));
  }
  // pernas
  for (const [th, kn, ft, s] of [[h.thighGearL, h.legGearL, h.footGearL, 1], [h.thighGearR, h.legGearR, h.footGearR, -1]]) {
    th.add(M([
      box(0.14, 0.27, 0.045, 0, -0.39, 0.055, 0, C, 1, { rx: 0.05 }), box(0.03, 0.24, 0.13, s * 0.08, -0.38, 0.0, 0, Dk, 1),
      box(0.13, 0.2, 0.05, 0, -0.35, -0.07, 0, Dk, 1),
    ], mt.armor));
    kn.add(M([
      sp(0.072, 0, 0.0, 0.05, L, { sy: 1.15, sz: 0.7 }), box(0.12, 0.29, 0.06, 0, -0.37, 0.055, 0, C, 1, { rx: -0.04 }),
      caps(0.066, 0.14, 0, -0.18, -0.025, Dk, { sx: 1.05 }), box(0.035, 0.22, 0.12, s * 0.065, -0.34, 0.0, 0, C, 1),
    ], mt.armor));
    ft.add(M([
      box(0.145, 0.1, 0.31, 0, -0.115, 0.05, 0, Dk, 1), box(0.135, 0.05, 0.13, 0, -0.06, 0.13, 0, C, 1, { rx: -0.25 }),
      cyl(0.072, 0.078, 0.11, 12, 0, -0.07, 0, C, 1),
    ], mt.armor));
  }
  // capacete fechado (casco, viseira larga, testa saliente, protetor de queixo, crista e antena)
  const hc = C;
  h.headGear.add(M([
    sp(0.148 * k, 0, 0.165, -0.012, hc, { ws: 22, hs: 16, sx: 0.98, sy: 1.02, sz: 1.12 }),
    box(0.22, 0.028, 0.1, 0, 0.193, 0.118, 0, L, 1, { rx: -0.12 }),
    box(0.17, 0.075, 0.09, 0, 0.04, 0.075, 0, Dk, 1, { rx: 0.18 }), box(0.09, 0.045, 0.05, 0, 0.025, 0.12, 0, hc, 1),
    box(0.025, 0.08, 0.09, 0.11, 0.07, 0.07, -0.35, hc, 1), box(0.025, 0.08, 0.09, -0.11, 0.07, 0.07, 0.35, hc, 1),
    box(0.022, 0.03, 0.2, 0, 0.29, -0.04, 0, Dk, 1),
    cyl(0.042, 0.042, 0.05, 14, 0.15, 0.15, 0, Dk, 1, { rz: Math.PI / 2 }), cyl(0.042, 0.042, 0.05, 14, -0.15, 0.15, 0, Dk, 1, { rz: -Math.PI / 2 }),
  ], mt.armor));
  h.headGear.add(M([cyl(0.075, 0.088, 0.07, 14, 0, -0.03, 0, S, 1), cyl(0.006, 0.006, 0.17, 6, 0.145, 0.2, -0.07, S, 1, { rz: -0.15 })], mt.suit));
  h.headGear.add(M([sp(0.125, 0, 0.148, 0.072, [1, 1, 1], { ws: 24, hs: 14, sx: 1.0, sy: 0.4, sz: 0.88 })], mt.visor, false));
  if (headItem === 'visor_noturno' || headItem === 'capacete_alien') h.headGear.add(M([box(0.04, 0.04, 0.07, -0.05, 0.23, 0.15, 0, [0.4, 2.8, 0.6], 1), box(0.04, 0.04, 0.07, 0.05, 0.23, 0.15, 0, [0.4, 2.8, 0.6], 1)], mt.glow, false));
}

// ---------- Animação ----------
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qs = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _E = new THREE.Vector3(), _T = new THREE.Vector3(), _D = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);
const _m4 = new THREE.Matrix4();
function d(h, k, target, rate, dt) { const c = h.cur[k] ?? target; const v = c + (target - c) * (1 - Math.exp(-rate * dt)); h.cur[k] = v; return v; }

// IK de dois ossos (ombro → cotovelo → mão) em coordenadas do torso
function armIK(sh, el, target, pole, w) {
  const S = sh.position; const a = 0.3, b = 0.34;
  _D.subVectors(target, S); let dist = _D.length(); if (dist < 1e-4) return; _D.divideScalar(dist); dist = Math.min(Math.max(dist, 0.08), a + b - 0.002);
  _w.subVectors(pole, S); _w.addScaledVector(_D, -_w.dot(_D)); if (_w.lengthSq() < 1e-6) _w.set(0, -1, 0); _w.normalize();
  const cosA = Math.min(1, Math.max(-1, (a * a + dist * dist - b * b) / (2 * a * dist))); const sinA = Math.sqrt(1 - cosA * cosA);
  _E.copy(S).addScaledVector(_D, a * cosA).addScaledVector(_w, a * sinA);
  _v.subVectors(_E, S).normalize(); _q1.setFromUnitVectors(DOWN, _v);
  _T.copy(S).addScaledVector(_D, dist); _v.subVectors(_T, _E).normalize(); _v.applyQuaternion(_q2.copy(_q1).invert()); _q2.setFromUnitVectors(DOWN, _v);
  if (w >= 0.999) { sh.quaternion.copy(_q1); el.quaternion.copy(_q2); } else { sh.quaternion.slerp(_q1, w); el.quaternion.slerp(_q2, w); }
}
function eulerQ(obj, x, y, z) { _e.set(x, y, z, 'XYZ'); obj.quaternion.setFromEuler(_e); }

const GRIPS = {
  pistol: { mount: [-0.04, 0.36, 0.42], R: [0, -0.07, -0.02], L: [0.02, -0.08, -0.01] },
  rifle: { mount: [-0.11, 0.33, 0.28], R: [0, -0.1, 0.06], L: [0.0, -0.05, 0.3] },
  heavy: { mount: [-0.12, 0.32, 0.2], R: [0, -0.1, 0.0], L: [0.0, -0.06, 0.22] },
};
export function gunKind(model) { return model === 'pistol' || model === 'pistolS' ? 'pistol' : model === 'launcher' ? 'heavy' : model ? 'rifle' : null; }

const lerpN = (a, b, k) => a + (b - a) * k;
// Natação. Três poses misturadas pela velocidade e pela profundidade; o resultado fica em h.sw
function swimPose(h, s, dt) {
  const w = h.sw || (h.sw = {}), S = Math.sin, C = Math.cos, PI2 = Math.PI * 2, mx = Math.max, sp = s.swimSp || 0;
  const go = d(h, 'swGo', sp > 0.6 ? 1 : 0, 5, dt), un = d(h, 'swUn', s.swimUnder ? 1 : 0, 4, dt), dive = d(h, 'swDv', s.swimDive || 0, 5, dt), bank = d(h, 'swBk', clamp((s.turn || 0) * 0.22, -0.6, 0.6), 4, dt), fast = clamp((sp - 2.6) / 1.4, 0, 1);
  const P = {}; const put = (o, k) => { if (k > 0.001) for (const q in o) P[q] = (P[q] || 0) + o[q] * k; };
  // 1) parado: corpo em pé, pernas em roda (uma de cada vez), mãos desenhando um oito na água
  { const p = h.t * 3.1, a = S(p), b = S(p + Math.PI), q = h.t * 2.5;
    put({ hipY: 0.95 + S(p * 2) * 0.012, bodyX: 0.12 + un * 0.1, bodyZ: S(h.t * 0.9) * 0.05, tX: 0.08, tY: S(q * 0.5) * 0.07, tZ: 0, hX: -0.12, hY: S(h.t * 0.6) * 0.2, thL: -0.75 + a * 0.32, thR: -0.75 + b * 0.32, thLz: 0.3 + C(p) * 0.12, thRz: -0.3 + C(p) * 0.12, knL: 1.05 + C(p) * 0.45, knR: 1.05 - C(p) * 0.45, ftL: 0.35 + a * 0.3, ftR: 0.35 + b * 0.3,
      sLx: -0.75 + S(q * 2) * 0.12, sRx: -0.75 + S(q * 2) * 0.12, sLz: 0.75 + S(q) * 0.42, sRz: -0.75 - S(q) * 0.42, eL: -0.75 + C(q) * 0.25, eR: -0.75 + C(q) * 0.25, pelvX: 0, pelvY: a * 0.08 }, 1 - go); }
  // 2) crawl: o braço sai da água com o cotovelo alto, entra na frente, puxa; o corpo gira de lado e a cabeça respira
  { h.swP = (h.swP || 0) + dt * (3.0 + fast * 2.1) * (0.35 + 0.65 * go); const p = h.swP, k6 = p * 3;
    const arm = (u) => { u = ((u / PI2) % 1 + 1) % 1; // 0–0,3 desliza na frente; 0,3–0,62 puxa; 0,62–1 volta por cima da água
      if (u < 0.3) { const e = u / 0.3; return [-3.02 + e * 0.1, 0.05 + e * 0.05, -0.08 - e * 0.1]; }
      if (u < 0.62) { const e = (u - 0.3) / 0.32, z = e * e * (3 - 2 * e); return [-2.92 + z * 2.95, 0.1 + S(z * Math.PI) * 0.16, -0.18 - S(z * Math.PI) * 1.25]; }
      const e = (u - 0.62) / 0.38, z = e * e * (3 - 2 * e); return [0.03 + z * 3.23, 0.1 + S(z * Math.PI) * 0.62, -0.18 - S(z * Math.PI) * 1.75]; };
    const L = arm(p), R = arm(p + Math.PI), roll = S(p + 0.6), br = Math.pow(mx(0, S(p * 0.5 + 0.82)), 5); h.swHand = p;
    put({ hipY: 0.95, bodyX: 1.42 - fast * 0.03 + dive * 0.75, bodyZ: 0, tX: -0.04, tY: -roll * 0.42 - bank * 0.6, tZ: S(p * 2) * 0.03, hX: -0.62 - dive * 0.15 + br * 0.2, hY: -br * 1.1 + roll * 0.42 * (1 - br), hZ: 0, pelvX: 0, pelvY: -roll * 0.24 - bank * 0.4,
      thL: -0.02 + S(k6) * (0.24 + fast * 0.12), thR: -0.02 - S(k6) * (0.24 + fast * 0.12), thLz: 0.03, thRz: -0.03, knL: 0.16 + mx(0, S(k6 - 0.9)) * 0.42, knR: 0.16 + mx(0, -S(k6 - 0.9)) * 0.42, ftL: 1.0 + S(k6 - 1.2) * 0.2, ftR: 1.0 - S(k6 - 1.2) * 0.2,
      sLx: L[0], sLz: L[1], eL: L[2], sRx: R[0], sRz: -R[1], eR: R[2] }, go * (1 - un)); }
  // 3) embaixo d'água: braçada de peito e pernada de sapo; entre uma e outra o corpo estica e desliza
  { h.swU = ((h.swU || 0) + dt * (0.62 + fast * 0.36) * (0.4 + 0.6 * go)) % 1; const u = h.swU, ss = (a, b) => { const x = clamp((u - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const pull = ss(0.08, 0.36), rec = ss(0.36, 0.6), kick = ss(0.6, 0.76), up = ss(0.36, 0.58) * (1 - kick), gl = S(u * PI2) * 0.09; h.swGlide = S(clamp((u - 0.62) / 0.38, 0, 1) * Math.PI) + S(clamp((u - 0.1) / 0.3, 0, 1) * Math.PI) * 0.7;
    const out = pull * (1 - rec); put({ hipY: 0.95, bodyX: 1.45 + dive * 0.95 + gl, bodyZ: 0, tX: -gl * 1.4 - up * 0.12, tY: -bank * 0.7, tZ: 0, hX: -0.6 - dive * 0.2 - out * 0.18, hY: 0, hZ: 0, pelvX: 0, pelvY: -bank * 0.5,
      thL: 0.05 - up * 1.15 + kick * 0.05, thR: 0.05 - up * 1.15 + kick * 0.05, thLz: 0.05 + up * 0.55 + S(kick * Math.PI) * 0.5, thRz: -0.05 - up * 0.55 - S(kick * Math.PI) * 0.5, knL: 0.12 + up * 1.9, knR: 0.12 + up * 1.9, ftL: 1.0 - up * 1.3, ftR: 1.0 - up * 1.3,
      sLx: -3.0 + out * 1.75, sRx: -3.0 + out * 1.75, sLz: 0.04 + S(pull * Math.PI * 0.5) * (1 - rec) * 1.05, sRz: -0.04 - S(pull * Math.PI * 0.5) * (1 - rec) * 1.05, eL: -0.08 - out * 0.85 - S(rec * Math.PI) * 1.5, eR: -0.08 - out * 0.85 - S(rec * Math.PI) * 1.5 }, go * un); }
  for (const q of ['hipY', 'bodyX', 'bodyZ', 'tX', 'tY', 'tZ', 'hX', 'hY', 'hZ', 'thL', 'thR', 'thLz', 'thRz', 'knL', 'knR', 'ftL', 'ftR', 'sLx', 'sRx', 'sLz', 'sRz', 'eL', 'eR', 'pelvX', 'pelvY']) w[q] = P[q] || 0;
}

// s: estado de animação (veja player.js / npcs.js)
export function animateHuman(h, s, dt) {
  dt = Math.min(dt, 0.05); h.t += dt;
  const sp = s.speed || 0; const mv = Math.min(1, sp / 4.5);
  h.phase += dt * (sp > 0.2 ? 1.6 + sp * 1.55 : 0);
  const ph = h.phase, sw = Math.sin(ph), cw = Math.cos(ph);
  const cr = d(h, 'cr', s.crouch ? 1 : 0, 10, dt);
  const run = Math.max(0, Math.min(1, (sp - 4.6) / 2.2));
  const A = (0.55 + run * 0.35) * mv;
  const breathe = Math.sin(h.t * 1.7) * 0.012;
  let hipY = 0.95 - cr * 0.36 - Math.abs(cw) * 0.06 * mv * (1 - cr * 0.5) + breathe * 0.3;
  // quadril gira com a passada e os ombros compensam (o tronco fica estável para mirar)
  let pelvY = -sw * 0.11 * mv * (1 - cr * 0.6), pelvX = sw * 0.018 * mv;
  let tX = cr * 0.28 + mv * 0.06 + run * 0.18, tY = sw * 0.07 * mv - pelvY, tZ = -sw * 0.035 * mv * (1 - cr), hX = 0, hY = 0, hZ = 0;
  let thL = sw * A - cr * 1.1, thR = -sw * A - cr * 1.1, knL = Math.max(0, cw) * A * 1.5 + cr * 1.85 + run * 0.4 * Math.max(0, -sw), knR = Math.max(0, -cw) * A * 1.5 + cr * 1.85 + run * 0.4 * Math.max(0, sw);
  let ftL = -cr * 0.75 + (sp > 0.2 ? -0.2 * Math.max(0, -cw) : 0), ftR = -cr * 0.75 + (sp > 0.2 ? -0.2 * Math.max(0, cw) : 0);
  let thLz = 0, thRz = 0, bodyX = 0, bodyZ = 0, bodyY = 0;
  if (cr > 0.5 && mv > 0.05) { tZ += Math.sin(ph) * 0.07 * mv; tX += 0.1; pelvX = sw * 0.035 * mv; hipY -= Math.abs(sw) * 0.02 * mv; } // andando agachado: passos curtos e corpo balançando
  if (mv < 0.05 && Math.abs(s.turn || 0) > 1.4 && !s.crouch) { // girando no lugar: pés dão passinhos
    h.tph = (h.tph || 0) + Math.abs(s.turn) * dt * 2.2; const a = Math.sin(h.tph); thL += -Math.max(0, a) * 0.35; knL += Math.max(0, a) * 0.65; thR += -Math.max(0, -a) * 0.35; knR += Math.max(0, -a) * 0.65; pelvY += (s.turn > 0 ? 1 : -1) * 0.08;
  }
  // braços livres (balanço natural)
  let sLx = -sw * A * 0.85 + breathe, sRx = sw * A * 0.85 + breathe, sLz = 0.06 + run * 0.05, sRz = -0.06 - run * 0.05, eL = -0.2 - run * 0.9 - mv * 0.2, eR = -0.2 - run * 0.9 - mv * 0.2;
  // ofegante: peito e ombros sobem a cada respiração; parado e muito cansado, curva e apoia as mãos nos joelhos
  const pant = s.pant || 0;
  if (pant > 0.02 && !s.dead && !s.sit) {
    const br = Math.sin((s.pantPh || 0) * Math.PI * 2) * pant;
    tX += 0.05 * pant + br * 0.035; sLz += br * 0.06; sRz -= br * 0.06; sLx += br * 0.05; sRx += br * 0.05; hX += br * 0.05; hipY += br * 0.006;
  }
  const tk = d(h, 'tk', (s.tired || pant > 0.5) && mv < 0.08 && !s.crouch && !s.punch && !s.block && !(s.throwT > 0) && !(s.heal > 0) && !s.talk ? 1 : 0, 3, dt);
  if (tk > 0.01) {
    tX += 1.05 * tk; hipY -= 0.16 * tk; thL -= 0.62 * tk; thR -= 0.5 * tk; knL += 0.78 * tk; knR += 0.66 * tk; ftL += 0.12 * tk; ftR += 0.12 * tk;
    hX -= 0.8 * tk; // cabeça levantada, olhando para a frente
    const mix = (a, b) => a + (b - a) * tk;
    if (!s.gun) { sLx = mix(sLx, -0.95); sRx = mix(sRx, -0.95); sLz = mix(sLz, 0.18); sRz = mix(sRz, -0.18); eL = mix(eL, -0.05); eR = mix(eR, -0.05); }
  }
  let ik = 0; let tgL = null, tgR = null;
  const kind = s.gun ? gunKind(s.gun) : null;
  if (s.dead) {
    // morte em duas fases: primeiro os joelhos cedem, depois o corpo desaba do jeito que a situação pede
    const T = s.deadT || 0, ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const k1 = ss(T * 3.2), dk = s.deathKind || 'back', sd = s.deathSide || 1;
    const k2 = ss((T - (dk === 'blast' ? 0 : dk === 'knees' ? 0.45 : 0.16)) * (dk === 'blast' ? 2.6 : 1.7));
    const limp = ss((T - 0.9) * 1.5); // depois de cair, o corpo amolece
    if (s.deadAir) { // caindo de um lugar alto: braços e pernas soltos no ar
      const w = Math.sin(T * 7); bodyX = -0.5; hipY = 0.95; thL = -0.6 + w * 0.3; thR = -0.3 - w * 0.3; knL = 0.8; knR = 0.5; sLx = -2.4 + w * 0.4; sRx = -2.0 - w * 0.4; sLz = 0.9; sRz = -0.9; eL = eR = -0.6; hX = -0.3;
    } else if (dk === 'front' || dk === 'knees') { // de cara no chão (golpe por trás ou caiu de joelhos primeiro)
      const kn = dk === 'knees' ? k1 : k1 * 0.5;
      bodyX = 1.42 * k2; hipY = 0.95 - 0.42 * kn - 0.36 * k2 + (dk === 'knees' ? 0.0 : 0); thL = thR = -0.15 * kn * (1 - k2); knL = 1.5 * kn * (1 - k2) + 0.25 * k2; knR = 1.4 * kn * (1 - k2) + 0.5 * k2;
      sLx = -1.1 * k1 * (1 - k2) - 2.4 * k2; sRx = -0.9 * k1 * (1 - k2) - 0.5 * k2; sLz = 0.5 * k2; sRz = -0.35 * k2; eL = -1.3 * k2; eR = -0.3; hY = 1.0 * k2; tX = 0.1 * k2;
    } else if (dk === 'side' || dk === 'crumple') { // de lado (tiro de lado) ou desabando depois de uma queda
      bodyZ = -sd * 1.4 * k2; hipY = 0.95 - 0.35 * k1 - 0.45 * k2; thL = -0.6 * k2 - 0.2 * k1; thR = -0.25 * k2; knL = 1.1 * k2 + 0.5 * k1 * (1 - k2); knR = 0.4 * k2 + 0.6 * k1 * (1 - k2);
      sLx = -1.6 * k2; sRx = -0.4 * k2; sLz = 0.3 + 0.4 * k2; sRz = -0.3; eL = -1.0 * k2; eR = -0.5 * k2; hZ = sd * 0.35 * k2; hX = 0.2 * k2; tX = 0.15 * k2;
    } else if (dk === 'wall') { // escorado sentado na parede atrás, cabeça caída
      bodyX = -0.22 * k2; hipY = 0.95 - 0.18 * k1 - 0.55 * k2; thL = -1.25 * k2; thR = -1.4 * k2; knL = 0.35 * k2 + 0.4 * k1 * (1 - k2); knR = 0.9 * k2; ftL = ftR = 0.2 * k2;
      sLx = -0.15 * k2; sRx = -0.35 * k2; sLz = 0.22 + 0.15 * k2; sRz = -0.22 - 0.1 * k2; eL = -0.25; eR = -0.55 * k2; tX = 0.2 * k2 + 0.15 * limp; hX = 0.55 * k2 + 0.2 * limp; hY = 0.35 * k2 * sd; hZ = 0.2 * k2 * sd;
    } else if (dk === 'wallFront') { // ajoelha e desaba apoiado na parede da frente
      bodyX = 0.38 * k2; hipY = 0.95 - 0.5 * k1 - 0.12 * k2; thL = thR = -0.15 * k1 + 0.3 * k2; knL = knR = 1.7 * k1; ftL = ftR = -0.5 * k1;
      sLx = -1.7 * k2 + 0.3 * limp; sRx = -1.5 * k2 + 0.6 * limp; sLz = 0.25; sRz = -0.25; eL = eR = -0.9 * k2; tX = 0.35 * k2; hX = 0.35 * k2; hY = 0.4 * k2;
    } else if (dk === 'float') { // na água: boiando de bruços
      bodyX = 1.5 * k1; hipY = 0.95; thL = thR = -0.1; knL = knR = 0.3; sLx = sRx = -1.3 * k1; sLz = 0.6; sRz = -0.6; eL = eR = -0.4; hX = 0.2;
    } else { // para trás (tiro de frente) ou jogado longe pela explosão
      const bl = dk === 'blast';
      bodyX = -1.45 * k2; hipY = 0.95 - (bl ? 0.1 : 0.28) * k1 - (bl ? 0.68 : 0.5) * k2; thL = -0.3 * k2 - (bl ? 0.5 : 0) * (1 - k2); thR = -0.15 * k2 - (bl ? 0.3 : 0.25 * k1) * (1 - k2);
      knL = 0.4 * k2 + 0.6 * k1 * (1 - k2); knR = 0.15 * k2 + 0.4 * k1 * (1 - k2);
      sLx = -2.2 * k2 - (bl ? 0.6 : 0) * (1 - k2); sRx = -1.6 * k2; sLz = 0.4 * k2 + 0.4 * (1 - limp); sRz = -0.6 * k2; eL = -0.4 * k2; eR = -1.0 * k2 * (1 - limp * 0.5); hY = 0.5 * k2 * sd; hX = -0.15 * k2;
    }
  } else if (s.sit) {
    hipY = 0.5; thL = thR = -1.45; knL = knR = 1.45; ftL = ftR = 0; tX = -0.05;
    if (s.moto) { // na moto: pernas abertas nos pedais, corpo inclinado para a frente, mãos no guidão
      hipY = 0.5; thL = thR = -1.05; thLz = 0.32; thRz = -0.32; knL = knR = 1.75; ftL = ftR = 0.15; tX = 0.42; hX = -0.3;
      const st = s.steer || 0; tgL = _vt2(0.33, 0.12 + st * 0.04, 0.46 - st * 0.05); tgR = _vt(-0.33, 0.12 - st * 0.04, 0.46 + st * 0.05); ik = 1; tY = st * 0.12;
    } else if (s.ride) { // no parquinho
      if (s.ride === 'swing') { const k = s.rideK || 0; knL = knR = 0.95 - k * 0.75; thL = thR = -1.5 - k * 0.12; tX = -0.08 - k * 0.14; hX = 0.1; tgL = _vt2(0.27, 0.42, 0.2); tgR = _vt(-0.27, 0.42, 0.2); ik = 1; }
      else if (s.ride === 'slide') { const k = s.rideK || 0; thL = -1.42; thR = -1.5; knL = 0.22; knR = 0.3; thLz = 0.06; thRz = -0.06; tX = -0.3; hX = 0.25; sLx = sRx = -0.5 - k * 1.9; sLz = 0.35 + k * 0.5; sRz = -sLz; eL = eR = -0.5; }
      else { if (s.rideWide) { thLz = 0.32; thRz = -0.32; } knL = knR = 1.5; tX = 0.1; tgL = _vt2(0.2, 0.05, 0.42); tgR = _vt(-0.2, 0.05, 0.42); ik = 1; }
    } else if (s.drive) { tgL = _vt2(0.17, 0.24, 0.42); tgR = _vt(-0.17, 0.24 + Math.sin(h.t * 2) * 0.01, 0.42); ik = 1; }
    else { sLx = sRx = -0.5; eL = eR = -1.0; hX = 0.12 + Math.sin(h.t * 0.4) * 0.05; }
  } else if (s.swim) { // nado: parado bate as pernas em roda; em cima nada crawl; embaixo d'água nada de peito, com o corpo ondulando
    swimPose(h, s, dt); const w = h.sw; ({ hipY, bodyX, bodyZ, tX, tY, tZ, hX, hY, hZ, thL, thR, thLz, thRz, knL, knR, ftL, ftR, sLx, sRx, sLz, sRz, eL, eR, pelvX, pelvY } = w);
  } else if (s.hang !== undefined) { // pendurado na beirada: as duas mãos seguram em cima, pernas soltas balançando
    const sw = Math.sin(h.t * 2.1) * (Math.exp(-s.hang * 1.1) * 0.42 + 0.035), sh = s.shimmy || 0; const br = Math.sin(h.t * 2.6);
    pelvY = sh * 0.18; pelvX = -sh * 0.03; tY = -sh * 0.12; tZ = sw * 0.35 - sh * 0.1; bodyX = -sw * 0.35;
    // mãos apoiadas EM CIMA da beirada (do outro lado do topo), dedos por cima; andando de lado, uma mão de cada vez
    const q = (s.shimP || 0) * Math.PI * 2, a = Math.max(0, Math.sin(q)) * Math.abs(sh), b = Math.max(0, -Math.sin(q)) * Math.abs(sh);
    tgL = _vt2(0.22 + Math.cos(q) * 0.1 * Math.abs(sh), 1.2 + a * 0.13, 0.6 - a * 0.08); tgR = _vt(-0.22 - Math.cos(q) * 0.1 * Math.abs(sh), 1.2 + b * 0.13, 0.6 - b * 0.08); ik = 1;
    tX = 0.08 + br * 0.02; hX = -0.42 + br * 0.03; hY = sh * 0.7; hipY = 0.95 + br * 0.008;
    thL = -0.22 + sw - a * 0.5; thR = 0.02 + sw * 0.7 - b * 0.5; knL = 0.5 + Math.abs(sw) + a * 0.7; knR = 0.22 + Math.abs(sw) * 0.5 + b * 0.7; ftL = ftR = 0.35; thLz = 0.06; thRz = -0.06;
  } else if (s.wallClimb !== undefined) { // escalando a parede: mão e pé contrários sobem juntos, joelhos abertos, quadril balança de um lado para o outro
    const c = s.wallClimb, S1 = Math.sin(c * Math.PI * 2), up = smoothstep(-0.35, 0.75, S1), dn = 1 - up, lift = Math.max(0, Math.cos(c * Math.PI * 2)), lift2 = Math.max(0, -Math.cos(c * Math.PI * 2));
    pelvY = S1 * 0.2; pelvX = S1 * 0.05; tY = -S1 * 0.22; tZ = S1 * 0.12; tX = 0.1; hX = -0.55; hY = S1 * 0.25; hipY = 0.95 + Math.abs(S1) * 0.02; bodyX = 0.04;
    tgL = _vt2(0.2, 0.62 + up * 0.52, 0.42 - lift * 0.1); tgR = _vt(-0.2, 0.62 + dn * 0.52, 0.42 - lift2 * 0.1); ik = 1;
    thR = -0.35 - up * 1.25; knR = 0.6 + up * 1.35; thL = -0.35 - dn * 1.25; knL = 0.6 + dn * 1.35; thLz = 0.18 + dn * 0.32; thRz = -0.18 - up * 0.32; ftL = 0.1 - dn * 0.3; ftR = 0.1 - up * 0.3;
  } else if (s.vault !== undefined) { // pela janela
    const k = s.vault, SS = smoothstep; pelvX = 0; pelvY = 0; tY = 0; tZ = 0;
    if (s.vaultDive) { // mergulho: impulso, braços cruzados na frente do rosto para quebrar o vidro, corpo esticado e mãos buscando o chão
      const j = SS(0.02, 0.3, k), gl = SS(0.2, 0.34, k) * (1 - SS(0.5, 0.68, k)), end = SS(0.72, 1, k);
      bodyX = 1.42 * j + 0.1 * end; hipY = 0.95 - 0.12 * (1 - j); tX = 0.12 - 0.2 * j + 0.5 * end; hX = -0.75 * j * (1 - gl * 0.9) + gl * 0.35 + end * 0.7;
      sLx = -0.5 - 2.35 * j; sRx = -0.6 - 2.3 * j; sLz = 0.2 - gl * 0.38; sRz = -0.2 + gl * 0.38; eL = -0.25 - gl * 1.75 - end * 0.6; eR = -0.3 - gl * 1.65 - end * 0.6;
      thL = -0.9 * (1 - j) + 0.18 * j - end * 1.5; thR = 0.3 * (1 - j) + 0.02 * j - end * 1.6; knL = 0.5 * (1 - j) + 0.3 + end * 1.6; knR = 0.35 + end * 1.7; ftL = ftR = 0.8 * j * (1 - end);
    } else { // apoia a mão no peitoril, passa as pernas encolhidas de lado e cai em pé
      const a = SS(0, 0.22, k), t = SS(0.16, 0.45, k) * (1 - SS(0.68, 0.92, k)), out = SS(0.75, 1, k), gl = SS(0.12, 0.26, k) * (1 - SS(0.36, 0.5, k));
      tX = 0.35 * a - 0.15 * out; bodyZ = 0.42 * t; hipY = 0.95 - 0.1 * a * (1 - out); hX = -0.1 + gl * 0.35; tY = 0.35 * t; pelvY = -0.45 * t; hY = -0.2 * t;
      tgR = _vt(-0.3, Math.max(-0.35, (s.vaultSill ?? 0.8) - 1.1 - 0.05), Math.max(-0.25, Math.min(0.5, s.vaultZ ?? 0.3))); tgL = gl > 0.02 ? _vt2(0.02, 0.45 + gl * 0.18, 0.2 + gl * 0.16) : null; ik = 1 - out;
      thL = -0.3 * a - 1.5 * t - 0.15 * out; thR = 0.15 * a - 1.25 * t; knL = 0.3 + 1.25 * t + 0.3 * out; knR = 0.3 + 1.7 * t + 0.25 * out; thLz = 0.45 * t; thRz = 0.34 * t; sLx = -0.7 * a; sLz = 0.6 * a; eL = -0.7;
    }
  } else if (s.mantle !== undefined) { // escalando uma beirada: mãos na borda, puxa o corpo, joelho sobe e fica de pé
    const k = s.mantle; const pull = smoothstep(0, 0.45, k), push = smoothstep(0.35, 0.8, k), up = smoothstep(0.75, 1, k);
    pelvY = 0; pelvX = 0; tY = 0; tZ = 0;
    tgL = _vt2(0.2, 0.75 - pull * 0.35 - push * 0.35, 0.36 + push * 0.05); tgR = _vt(-0.2, 0.75 - pull * 0.35 - push * 0.35, 0.36 + push * 0.05); ik = 1;
    tX = 0.15 + pull * 0.35 + push * 0.25 - up * 0.6; hX = -0.3 * (1 - push) + push * 0.15;
    thL = -0.2 - pull * 0.3 - push * 1.4 * (1 - up); knL = 0.4 + push * 1.9 * (1 - up); thR = 0.15 - push * 0.5 * (1 - up); knR = 0.6 + pull * 0.4 - up * 0.8; ftL = ftR = -0.3;
    hipY = 0.95 - push * 0.25 * (1 - up);
  } else if (s.climb !== undefined && s.climb !== null) { // escada: cada mão segura um degrau e sobe rápido para o próximo; pés pisando degrau por degrau
    const c = s.climb * 3.4 / (Math.PI * 2);
    const hold = (x) => { const f = x - Math.floor(x); return f < 0.55 ? -f : smoothstep(0.55, 1, f) * 0.55 - 0.55; };
    const hl = hold(c), hr = hold(c + 0.5), fl = hold(c + 0.25), fr = hold(c + 0.75);
    hipY = 0.95; tX = 0.12; pelvY = 0; pelvX = 0; tY = 0; tZ = 0; hX = -0.25;
    tgL = _vt2(0.17, 0.98 + hl * 0.62, 0.3); tgR = _vt(-0.17, 0.98 + hr * 0.62, 0.3); ik = 1;
    const lL = 1 + fl / 0.55, lR = 1 + fr / 0.55; // 1 = pé acabou de subir
    thL = -0.25 - lL * 1.05; knL = 0.35 + lL * 1.35; thR = -0.25 - lR * 1.05; knR = 0.35 + lR * 1.35; ftL = -0.2 + lL * 0.2; ftR = -0.2 + lR * 0.2;
    tY = (hl - hr) * 0.25; tZ = (fl - fr) * 0.08;
  } else if (s.para) {
    tgL = _vt2(0.28, 1.0, 0.0); tgR = _vt(-0.28, 1.0, 0.0); ik = 1; thL = 0.15 + Math.sin(h.t * 2) * 0.1; thR = -0.1 - Math.sin(h.t * 2) * 0.1; knL = knR = 0.35; tX = 0;
  } else if (s.air) { // no ar: pernas encolhidas subindo, esticando para aterrissar ao cair; braços equilibrando
    if (!h.wasAir) h.lead = sw >= 0 ? 1 : -1; // a perna que estava na frente puxa o pulo
    const vy = s.vy ?? -3, up = clamp((vy + 1) / 5, 0, 1), top = Math.max(0, 1 - Math.abs(vy) / 4.5), dn = clamp((-vy - 2) / 5, 0, 1), rn = clamp((sp - 2.2) / 3.5, 0, 1), sg = h.lead || 1; pelvX = 0;
    // parado: impulso com os dois braços e joelhos encolhendo; correndo: passada no ar, uma perna na frente e outra atrás
    const A1 = lerpN(-0.5 - top * 0.75 - up * 0.1, -1.25 + dn * 0.55, rn), A2 = lerpN(-0.32 - top * 0.6, 0.62 - dn * 0.55, rn), K1 = lerpN(0.55 + top * 1.05 - dn * 0.25, 0.85 + top * 0.35 - dn * 0.35, rn), K2 = lerpN(0.5 + top * 0.95 - dn * 0.3, 0.95 - dn * 0.45, rn);
    if (sg > 0) { thL = A1; knL = K1; thR = A2; knR = K2; } else { thR = A1; knR = K1; thL = A2; knL = K2; } ftL = ftR = 0.35 * up - 0.3 * dn; thLz = 0.06 + dn * 0.08; thRz = -thLz;
    const swA = lerpN(-1.7 * up - 0.4 * top, 0, rn), op = rn * 0.95; sLx = swA + sg * op - 0.35 * dn - 0.2; sRx = swA - sg * op - 0.35 * dn - 0.2; sLz = 0.2 + top * 0.35 + dn * 0.75; sRz = -sLz; eL = -0.45 - rn * 0.6 - top * 0.25; eR = eL;
    pelvY = -sg * 0.22 * rn; tY = sg * 0.3 * rn; tX = 0.05 + rn * 0.16 - up * 0.1 + dn * 0.12; hX = -0.08 + dn * 0.18; tZ = 0;
    const fall = clamp((-(s.vy ?? 0) - 9) / 6, 0, 1); // caindo de muito alto: braços e pernas se debatendo
    if (fall > 0) { const q = h.t * 9; sLx += (-1.6 + Math.sin(q) * 0.7) * fall; sRx += (-1.6 + Math.sin(q + 2) * 0.7) * fall; sLz += 0.5 * fall; sRz -= 0.5 * fall; thL += Math.sin(q * 0.8) * 0.5 * fall; thR += Math.sin(q * 0.8 + 3) * 0.5 * fall; knL += 0.4 * fall; knR += 0.4 * fall; tX -= 0.25 * fall; hX -= 0.3 * fall; }
  }
  if (s.land > 0 && !s.dead && !s.swim && !s.sit) { // impacto da aterrissagem: joelhos dobram e o corpo afunda
    const L = s.land; hipY -= L * 0.3; thL -= L * 1.0; thR -= L * 1.0; knL += L * 1.9; knR += L * 1.9; ftL -= L * 0.85; ftR -= L * 0.85; tX += L * 0.45; hX -= L * 0.1; sLz += L * 0.3; sRz -= L * 0.3;
  }
  let freeL = false;
  h.wasAir = !!s.air;
  if (s.slide > 0) { // deslizando: perna da frente esticada, a outra dobrada, corpo inclinado para trás, mão no chão
    const k = s.slide; const e = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4); pelvY = 0; pelvX = 0; tY = 0; tZ = 0;
    hipY = hipY + (0.42 - hipY) * e; bodyX = -0.45 * e; thL = -1.4 * e; knL = 0.12; ftL = 0.35 * e; thR = -0.5 * e; knR = 2.15 * e; ftR = -0.4 * e; thRz = -0.22 * e;
    tX = 0.3 * e; hX = 0.35 * e; sLx = 0.55 * e; sLz = 0.8 * e; eL = -0.15; sRx = -0.9 * e; eR = -1.0 * e; freeL = true;
  }
  if (s.roll > 0 && s.rollSide === 'flip') { // mortal para trás: impulso, giro encolhido, aterrissagem
    const r = s.roll; const tuck = Math.sin(clamp((r - 0.08) / 0.8, 0, 1) * Math.PI);
    bodyX = -smoothstep(0.06, 0.86, r) * Math.PI * 2; hipY = 0.95 + tuck * 0.15;
    thL = thR = -0.2 - tuck * 1.7; knL = knR = 0.25 + tuck * 2.1; tX = 0.15 + tuck * 0.55;
    sLx = sRx = -2.6 + tuck * 1.2; sLz = 0.35; sRz = -0.35; eL = eR = -0.4 - tuck * 1.2; ik = 0; hX = tuck * 0.4;
  } else if (s.roll > 0) { // rolamento lateral/frontal
    const r = s.roll; const into = Math.min(1, r * 5, (1 - r) * 5); hipY = 0.55 + (1 - into) * 0.25; thL = thR = -1.6 - into * 0.4; knL = knR = 2.2 + into * 0.2; tX = 0.9 + into * 0.35; hX = into * 0.5;
    if (s.rollSide) bodyZ = -s.rollSide * r * Math.PI * 2; else bodyX = r * Math.PI * 2;
    sLx = sRx = -1.4; eL = eR = -1.8; ik = 0;
  }
  // segurando arma
  if (kind && !s.dead && !s.swim && !s.sit && !(s.climb >= 0 && s.climb !== null) && s.mantle === undefined && s.hang === undefined && s.vault === undefined && s.wallClimb === undefined && !(s.heal > 0) && !s.para && !(s.roll > 0)) {
    const G = GRIPS[kind]; const aim = s.aim || 0; const low = s.lower || 0; // low: arma abaixada (correndo)
    const rec = s.recoil || 0; const pitch = s.pitch || 0; const rise = (s.rise || 0) * (1 - low * 0.5);
    const mount = h.gunMount;
    const pistol = kind === 'pistol';
    let mx = G.mount[0], my = G.mount[1], mz = G.mount[2];
    if (pistol) { mz = 0.2 + aim * 0.24 + (1 - low) * 0.06; my = 0.28 + aim * 0.08; }
    my -= low * 0.18; mz -= low * 0.08;
    mount.position.set(mx, my + rec * (pistol ? 0.05 : 0.015) + rise * (pistol ? 0.13 : 0.035), mz - rec * (pistol ? 0.05 : 0.07) - rise * (pistol ? 0.05 : 0.02));
    const rx = -pitch * 0.85 * (1 - low) - rec * (pistol ? 0.3 : 0.14) - rise * (pistol ? 0.7 : 0.2) + low * 0.75;
    let rz = 0, ry = low * 0.5;
    if (s.reload > 0) { const r = s.reload; const k = Math.sin(Math.min(1, r) * Math.PI); rz = k * 0.7; mount.position.y -= k * 0.06; }
    mount.rotation.set(rx, ry, rz, 'YXZ');
    mount.updateMatrix();
    tgR = _vt(G.R[0], G.R[1], G.R[2]).applyMatrix4(mount.matrix);
    if (s.reload > 0 && s.reload < 0.85) { const r = s.reload; const k = r < 0.4 ? r / 0.4 : r < 0.6 ? 1 : 1 - (r - 0.6) / 0.25; tgL = _vt2(G.L[0] * 0.3, G.L[1] - 0.12, G.L[2] * 0.4).applyMatrix4(mount.matrix).lerp(_vt3(0.16, 0.08, 0.12), k); }
    else tgL = _vt2(G.L[0], G.L[1], G.L[2]).applyMatrix4(mount.matrix);
    if (pistol && aim < 0.3 && low > 0.5) tgL = _vt2(0.2, -0.02, 0.06);
    // pontos onde as mãos seguram a arma (no espaço do tronco), para o modelo de verdade grudar as mãos nela
    h.gripR = (h.gripR || new THREE.Vector3()).copy(tgR); h.gripLon = !(pistol && aim < 0.3 && low > 0.5) && !(s.reload > 0 && s.reload < 0.85); if (h.gripLon) h.gripL = (h.gripL || new THREE.Vector3()).copy(tgL); h.gripOn = true;
    ik = 1; tX += (s.aim ? 0.06 : 0) - pitch * 0.25 * (1 - low);
    hX = -pitch * 0.35;
    // tranco do disparo no ombro e no tronco (mais forte em escopeta e rifle de precisão)
    const kick = pistol ? 0.05 : s.gun === 'shotgun' || s.gun === 'sniper' ? 0.24 : s.gun === 'launcher' ? 0.2 : 0.1;
    tX -= rec * kick; hX -= rec * kick * 0.6; tY += rec * kick * 0.5; tX -= rise * (pistol ? 0.07 : 0.05); hX += rise * 0.03; hipY -= rec * kick * 0.08; thL -= rec * kick * 0.3; knL += rec * kick * 0.4;
    if (s.reload > 0) { const k = Math.sin(Math.min(1, s.reload) * Math.PI); hX += k * 0.3; tX += k * 0.08; hY -= k * 0.15; }
  } else { h.gunMount.rotation.set(0, 0, 0); h.gripOn = false; }
  if (freeL) tgL = null; // mão esquerda livre (apoiada no chão ao deslizar)
  // pegar algo: agacha e estica a mão até o chão, ou alcança e puxa (porta de armário, gaveta)
  if (s.pick > 0) {
    const p = s.pick; const k = Math.sin(Math.min(1, p) * Math.PI);
    if (s.pickLow) {
      hipY -= 0.4 * k; thL -= 1.25 * k; thR -= 0.9 * k; knL += 1.9 * k; knR += 1.5 * k; ftL -= 0.6 * k; ftR -= 0.5 * k; tX += 0.55 * k; hX += 0.35 * k;
      tgL = _vt2(0.14, 0.42 - 0.55 * k, 0.3 + 0.2 * k); if (!kind) tgR = _vt(-0.16, 0.3 - 0.2 * k, 0.22);
    } else {
      const reach = p < 0.45 ? p / 0.45 : 1 - ((p - 0.45) / 0.55) * 0.8;
      tgL = _vt2(0.14 + (p > 0.45 ? 0.1 : 0), 0.42, 0.2 + 0.34 * reach); tY += 0.25 * k; tX += 0.08 * k; hX += 0.1 * k;
    }
    ik = 1;
  }
  // mexendo em algo (segurando o botão de usar): mãos trabalhando no baú/armário
  if (s.work) {
    const t = h.t;
    if (s.workLow) { tX += 0.4; hX += 0.45; tgL = _vt2(0.12, 0.05 + Math.sin(t * 9) * 0.05, 0.42 + Math.cos(t * 7) * 0.04); if (!kind) tgR = _vt(-0.12, 0.05 + Math.cos(t * 8) * 0.05, 0.42 + Math.sin(t * 6) * 0.04); }
    else { tgL = _vt2(0.14, 0.38 + Math.sin(t * 8) * 0.05, 0.46); if (!kind) tgR = _vt(-0.12, 0.34 + Math.cos(t * 7) * 0.05, 0.44); hX += 0.15; }
    ik = 1;
  }
  // ações de mão: soco, bloqueio, arremesso, cura, conversa, aceno
  if (s.block) { tgL = _vt2(0.12, 0.52, 0.22); tgR = _vt(-0.12, 0.5, 0.24); ik = 1; tX += 0.1; hX = 0.15; }
  if (s.punch > 0) {
    const t = s.punch, H = s.punchHit || 0.35; const ext = t < H ? t / H : Math.max(0, 1 - (t - H) / 0.4);
    const side = s.punchSide || 1; // 1 direita, -1 esquerda, 2 gancho
    const guardL = _vt2(0.13, 0.45, 0.18), guardR = _vt(-0.13, 0.45, 0.18);
    if (s.punchStyle === 'swing' || s.punchStyle === 'overhead') { // ferramenta: arma o golpe para trás, acerta e passa do ponto
      const w = H * 0.5, a = t < w ? smoothstep(0, w, t) : 1, b = t < w ? 0 : Math.min(1, (t - w) / (H - w)) ** 2, c = t < H ? 0 : smoothstep(H, H + 0.16, t), d = smoothstep(H + 0.22, 1, t);
      const sg = side === -1 ? -1 : 1; tgR = guardR;
      if (s.punchStyle === 'overhead') { tgR.lerp(_vt3(-0.1, 0.98, -0.02), a).lerp(_vt3(-0.03, 0.42, 0.6), b).lerp(_vt3(0, -0.02, 0.5), c).lerp(_vt3(-0.13, 0.45, 0.18), d); tX += (-0.28 * a + 0.4 * b + 0.3 * c) * (1 - d) ; hipY -= 0.07 * (b + c) * (1 - d); thL -= 0.35 * b * (1 - d); knL += 0.35 * b * (1 - d); knR += 0.3 * b * (1 - d); hX -= 0.2 * c * (1 - d); }
      else { tgR.lerp(_vt3(sg > 0 ? -0.5 : 0.3, 0.58, sg > 0 ? 0.02 : 0.22), a).lerp(_vt3(-0.04, 0.46, 0.6), b).lerp(_vt3(sg > 0 ? 0.34 : -0.46, 0.34, sg > 0 ? 0.32 : 0.15), c).lerp(_vt3(-0.13, 0.45, 0.18), d); tY += sg * (0.6 * a - 0.75 * b - 0.4 * c) * (1 - d); thL -= 0.2 * b * (1 - d); knR += 0.25 * b * (1 - d); }
      tgL = s.twoHand ? guardL.set(tgR.x + 0.05, tgR.y - 0.06, tgR.z + 0.01) : guardL;
    }
    else if (side === 1) { tgR = guardR.lerp(_vt3(-0.03, 0.47, 0.62), ext); tgL = guardL; }
    else if (side === -1) { tgL = guardL.lerp(_vt3(0.03, 0.47, 0.62), ext); tgR = guardR; }
    else { tgR = guardR.lerp(_vt3(-0.02, 0.62, 0.45), ext); tgL = guardL; }
    ik = 1;
    { // o corpo todo bate junto: torce para armar, gira o quadril, avança a perna e joga o peso para a frente
      const w0 = H * 0.5, a = t < w0 ? smoothstep(0, w0, t) : t < H ? 1 - (t - w0) / (H - w0) : 0; let b = t < w0 ? 0 : t < H ? (t - w0) / (H - w0) : 1 - smoothstep(H + 0.06, 0.95, t);
      const sg = side === -1 ? -1 : 1, tool = s.punchStyle === 'swing' || s.punchStyle === 'overhead', ov = s.punchStyle === 'overhead', hk = side === 2 ? 1.25 : 1;
      if (!tool) { tY += sg * hk * (0.42 * a - 0.62 * b); tX += 0.2 * b - 0.06 * a; tZ += sg * 0.12 * b * (side === 2 ? 1.6 : 1); }
      if (!ov) { pelvY += sg * hk * (0.22 * a - 0.42 * b); hY -= sg * hk * (0.35 * a - 0.6 * b); }
      hX -= (tool ? 0.05 : 0.14) * b; hipY -= 0.05 * a + 0.075 * b;
      if (mv < 0.3) { const L = sg > 0; const f = -0.6 * b - 0.12 * a, r = 0.34 * b + 0.05 * a; // passo de ataque com a perna do outro lado
        if (L) { thL += f; knL += 0.62 * b + 0.25 * a; thR += r; knR += 0.3 * b + 0.25 * a; ftR += 0.35 * b; } else { thR += f; knR += 0.62 * b + 0.25 * a; thL += r; knL += 0.3 * b + 0.25 * a; ftL += 0.35 * b; } }
      h.snapT = 1; }
  }
  if (s.kick > 0) { const t = s.kick; const ext = t < 0.3 ? t / 0.3 : Math.max(0, 1 - (t - 0.3) / 0.4); thR = -1.5 * ext; knR = 0.2 * (1 - ext) + 0.1; tX -= 0.38 * ext; pelvY += 0.35 * ext; tY -= 0.45 * ext; hX += 0.25 * ext; hipY -= 0.03 * ext; thL = 0.18 * ext; knL = 0.25; tgL = _vt2(0.16, 0.5, 0.26); tgR = _vt(-0.24, 0.3, 0.05); ik = 1; h.snapT = 1; }
  // smash: no ar, as mãos juntas no alto e os joelhos encolhidos; no chão, tudo desce e ele fica agachado
  if (s.smash > 0) { const k = smoothstep(0, 0.8, s.smash); tgR = _vt(-0.07, 0.4 + 0.6 * k, 0.3 - 0.34 * k); tgL = _vt2(s.twoHand ? -0.02 : 0.07, 0.38 + (s.twoHand ? 0.54 : 0.62) * k, 0.3 - 0.34 * k); ik = 1; tX += -0.32 * k; hX += 0.3 * k; thL = -1.15 * k; knL = 1.75 * k; thR = -0.55 * k; knR = 1.5 * k; ftL = 0.3 * k; ftR = 0.4 * k; }
  else if (s.smashLand > 0) { const k = s.smashLand, a = Math.min(1, k / 0.13) ** 2, d = smoothstep(0.5, 1, k), e = a * (1 - d); tgR = _vt(-0.07 - 0.06 * d, 1 - 1.12 * a + 0.57 * d, -0.04 + 0.56 * a - 0.34 * d); tgL = _vt2(s.twoHand && d < 0.6 ? -0.02 : 0.07 + 0.06 * d, 0.98 - 1.12 * a + 0.59 * d, -0.04 + 0.56 * a - 0.34 * d); ik = 1; tX += 0.62 * e; hX -= 0.35 * e; hipY -= 0.36 * e; thL -= 1.2 * e; knL += 1.7 * e; thR -= 0.55 * e; knR += 1.5 * e; ftL -= 0.5 * e; ftR -= 0.45 * e; }
  if (s.throwT > 0) { const t = s.throwT; ik = 0; const k = t < 0.45 ? t / 0.45 : 1; sRx = t < 0.45 ? -2.7 * k : -2.7 + (t - 0.45) * 5; sRz = -0.3; eR = t < 0.45 ? -1.3 : -0.3; tY = t < 0.45 ? 0.35 * k : 0.35 - (t - 0.45) * 1.6; tgR = null; if (!kind) tgL = null; }
  if (s.heal > 0) {
    const t = h.t, k = s.healKind;
    if (k === 'comida') { const bite = Math.pow(Math.max(0, Math.sin(t * 4.2)), 2); tgR = _vt(-0.08, 0.24, 0.26); tgL = _vt2(0.02, 0.28 + bite * 0.36, 0.26 - bite * 0.08); hX = 0.25 - bite * 0.12 + Math.sin(t * 11) * 0.02; } // comendo: a mão leva a comida até a boca
    else if (k === 'agua') { const up = smoothstep(0, 0.25, s.heal) * (1 - smoothstep(0.85, 1, s.heal)); tgR = _vt(-0.03, 0.3 + up * 0.34, 0.22 - up * 0.06); tgL = null; hX = 0.2 - up * 0.6; tX -= up * 0.1; } // bebendo: inclina a cabeça para trás
    else if (k === 'kit') { const jab = Math.pow(Math.max(0, Math.sin(t * 3)), 4); tgL = _vt2(0.1, 0.22, 0.26); tgR = _vt(-0.02, 0.2 - jab * 0.42, 0.24 - jab * 0.08); hX = 0.45; tX += 0.15; } // kit: aplica na perna
    else { tgL = _vt2(0.04, 0.3, 0.28); tgR = _vt(0.02 + Math.cos(t * 9) * 0.08, 0.3 + Math.sin(t * 9) * 0.07, 0.28 + Math.sin(t * 9) * 0.05); hX = 0.4; } // bandagem: enrola no braço
    ik = 1;
  }
  if (s.close > 0) { // fechando: empurra a tampa para baixo ou a porta do armário com a mão
    const p = s.close; const push = p < 0.45 ? smoothstep(0, 0.45, p) : 1 - smoothstep(0.6, 1, p);
    if (s.closeLow) { hipY -= 0.32 * push; thL -= 1.1 * push; thR -= 0.8 * push; knL += 1.7 * push; knR += 1.4 * push; ftL -= 0.5 * push; ftR -= 0.4 * push; tX += 0.5 * push; hX += 0.3 * push; tgL = _vt2(0.14, 0.35 - push * 0.42, 0.34 + push * 0.12); if (!kind) tgR = _vt(-0.14, 0.35 - push * 0.42, 0.34 + push * 0.12); }
    else { const sw2 = smoothstep(0.05, 0.6, p); tgL = _vt2(0.38 - sw2 * 0.4, 0.44, 0.28 + sw2 * 0.26); tY -= 0.35 * push; tX += 0.06 * push; hY -= 0.2 * push; }
    ik = 1;
  }
  if (s.hit > 0 && !s.dead) { // levou dano: tronco e cabeça dão um tranco para o lado do impacto, joelhos cedem
    const k = Math.sin(Math.min(1, s.hit) * Math.PI * 0.5) * s.hit; const sd = s.hitDir || 0;
    tY += sd * 0.4 * k; tX -= 0.22 * k * (1 - Math.abs(sd)); tZ += sd * 0.15 * k; hX -= 0.3 * k; hY += sd * 0.35 * k; knL += 0.3 * k; knR += 0.3 * k; hipY -= 0.05 * k; thL -= 0.15 * k; thR -= 0.15 * k;
    if (!tgL) { sLz += 0.35 * k; eL -= 0.4 * k; } if (!tgR) { sRz -= 0.35 * k; eR -= 0.4 * k; }
  }
  if (!s.dead && !s.sit && !s.swim) {
    const k = s.hit > 0 ? Math.sin(Math.min(1, s.hit) * Math.PI * 0.5) * s.hit : 0, hk = s.hitKind;
    if (k > 0 && hk === 'blast') { // explosão: braços na frente do rosto, corpo encolhe e dá um passo para trás
      sLx = -1.9 * k + sLx * (1 - k); sRx = -1.8 * k + sRx * (1 - k); eL = -2.1 * k + eL * (1 - k); eR = -2.0 * k + eR * (1 - k); sLz = 0.45 * k + sLz * (1 - k); sRz = -0.45 * k + sRz * (1 - k);
      hX += 0.35 * k; tX += 0.25 * k; hipY -= 0.12 * k; knL += 0.45 * k; knR += 0.35 * k; bodyX -= 0.12 * k; tgL = tgR = null; ik *= 1 - k;
    } else if (k > 0 && hk === 'melee') { // soco/garra: cabeça vai para trás com o golpe, um braço sobe para se proteger
      if (s.hitFront) { hX -= 0.45 * k; tX -= 0.25 * k; bodyX -= 0.08 * k; } else { hX += 0.35 * k; tX += 0.3 * k; }
      if (!tgR) { sRx = sRx * (1 - k) - 1.6 * k; eR = eR * (1 - k) - 1.9 * k; }
    } else if (k > 0 && hk === 'fall') { hipY -= 0.25 * k; knL += 0.9 * k; knR += 0.9 * k; thL -= 0.5 * k; thR -= 0.5 * k; tX += 0.35 * k; if (!tgL) sLx -= 0.6 * k; if (!tgR) sRx -= 0.6 * k; }
    else if (k > 0 && hk === 'shot' && s.hitFront && !tgL && !tgR) { sLx -= 0.5 * k; eL -= 0.6 * k; } // tiro de frente: o braço sobe um pouco, como quem se protege
    if (s.burning) { // pegando fogo: bate as mãos no corpo e se debate
      const b = h.t * 11; tgL = tgR = null; ik = 0; sLx = -0.9 + Math.sin(b) * 0.6; sRx = -0.9 - Math.sin(b) * 0.6; eL = -1.6 + Math.cos(b) * 0.4; eR = -1.6 - Math.cos(b) * 0.4; sLz = 0.3; sRz = -0.3; tY += Math.sin(b * 0.5) * 0.25; hX += 0.15;
    } else if (s.poisoned) { // envenenado: de vez em quando curva e tosse com a mão na boca
      const c = Math.pow(Math.max(0, Math.sin(h.t * 1.4)), 10); if (c > 0.02) { tX += 0.45 * c; hX += 0.35 * c; if (!tgL) { sLx = sLx * (1 - c) - 1.9 * c; eL = eL * (1 - c) - 2.2 * c; sLz = sLz * (1 - c) - 0.25 * c; } knL += 0.15 * c; knR += 0.15 * c; }
    }
    if (s.frostK > 0.25) { const f = Math.min(1, s.frostK); const j = Math.sin(h.t * 47) * 0.04 * f; tZ += j; hY += j * 1.5; sLz += 0.15 * f; sRz -= 0.15 * f; tX += 0.12 * f; } // com frio/congelando: treme e se encolhe
  }
  if ((s.idleT || 0) > 5 && !s.dead && !s.sit && !s.swim) { // parado há um tempo: olha em volta, troca o peso de perna, confere a arma
    const c = ((s.idleT - 5) % 11) / 11; const env = Math.sin(clamp(c / 0.45, 0, 1) * Math.PI);
    hY += Math.sin(c / 0.45 * Math.PI * 2) * 0.75 * env; hX += -0.08 * env; tY += Math.sin(c / 0.45 * Math.PI * 2) * 0.18 * env;
    const sh = Math.sin(clamp((c - 0.55) / 0.4, 0, 1) * Math.PI); pelvX += 0.04 * sh; thL += 0.06 * sh; knR += 0.25 * sh; pelvY -= 0.05 * sh;
    if (kind && c > 0.55) { hX += 0.22 * sh; hY -= 0.3 * sh; } // confere a arma
  }
  if (s.talk && s.talk !== 'listen' && !kind) { // falando: mãos sobem e descem marcando as palavras, cabeça acompanha
    const p = h.t + h.phase; const beat = Math.pow(Math.max(0, Math.sin(p * 3.1)), 2); const g1 = 0.5 + 0.5 * Math.sin(p * 0.9), g2 = 0.5 + 0.5 * Math.sin(p * 0.63 + 2);
    sRx = -0.35 - 0.6 * g1 - beat * 0.2; sRz = -0.12 - 0.14 * g2; eR = -1.25 - 0.35 * g1 + beat * 0.3;
    sLx = -0.12 - 0.5 * g2; sLz = 0.1 + 0.12 * g1; eL = -0.45 - 0.75 * g2 + beat * 0.2 * g2;
    tY = Math.sin(p * 0.7) * 0.08; tX += 0.04; hX = -0.04 + beat * 0.09; hY = Math.sin(p * 0.8) * 0.16; tgL = tgR = null; ik = 0; h.gesture = 1;
  } else if (s.talk === 'listen' && !kind) { // ouvindo: braços relaxados, acena com a cabeça de vez em quando
    const p = h.t + h.phase; sLx = -0.06; sRx = -0.08; sLz = 0.08; sRz = -0.08; eL = -0.3; eR = -0.35;
    hX = 0.03 + Math.pow(Math.max(0, Math.sin(p * 1.25)), 6) * 0.16; hY = Math.sin(p * 0.35) * 0.08; tZ = Math.sin(p * 0.4) * 0.03; tgL = tgR = null; ik = 0; h.gesture = 0;
  } else h.gesture = 0;
  // encolhido de medo: agachado, mãos na cabeça e tremendo
  const cw2 = d(h, 'cower', s.cower ? 1 : 0, 7, dt); if (cw2 > 0.01 && !s.dead) { const tr = Math.sin(h.t * 31) * 0.012; hipY -= 0.2 * cw2; tX += (0.62 + tr) * cw2; hX += (0.5 - tr) * cw2; sLx += (-2.45 - sLx) * cw2; sRx += (-2.45 - sRx) * cw2; sLz += (-0.32 - sLz) * cw2; sRz += (0.32 - sRz) * cw2; eL += (-2.1 - eL) * cw2; eR += (-2.1 - eR) * cw2; thL -= 0.5 * cw2; thR -= 0.5 * cw2; knL += 0.6 * cw2; knR += 0.6 * cw2; tgL = tgR = null; ik = 0; }
  // ferido no chão: segura a perna com uma mão e acena com a outra
  const hu = d(h, 'hurtp', s.hurt ? 1 : 0, 6, dt); if (hu > 0.01 && !s.dead) { hipY += (0.17 - hipY) * hu; thL += (-1.5 - thL) * hu; thR += (-1.05 - thR) * hu; knL += (0.12 - knL) * hu; knR += (1.35 - knR) * hu; tX += (-0.34 + Math.sin(h.t * 2.1) * 0.05 - tX) * hu; hX += 0.22 * hu; const wv = Math.pow(Math.max(0, Math.sin(h.t * 0.9 + h.phase)), 2); sLx += (-0.7 - sLx) * hu; eL += (-0.5 - eL) * hu; sLz += (0.12 - sLz) * hu; sRx += (0.65 - 3.2 * wv - sRx) * hu; sRz += (-0.35 + Math.sin(h.t * 7) * 0.3 * wv - sRz) * hu; eR += (-0.25 - eR) * hu; tgL = tgR = null; ik = 0; }
  // comemorando: braços para cima e pulinhos
  const ch2 = d(h, 'cheer', s.cheer && !s.gun ? 1 : 0, 8, dt); if (ch2 > 0.01 && !s.dead) { const b = Math.abs(Math.sin(h.t * 6.5 + h.phase)); hipY += (b * 0.1 - 0.02) * ch2; sLx += (-2.75 + b * 0.35 - sLx) * ch2; sRx += (-2.6 + b * 0.45 - sRx) * ch2; sLz += (0.3 - sLz) * ch2; sRz += (-0.3 - sRz) * ch2; eL += (-0.5 - eL) * ch2; eR += (-0.45 - eR) * ch2; knL += (1 - b) * 0.25 * ch2; knR += (1 - b) * 0.25 * ch2; hX -= 0.15 * ch2; tgL = tgR = null; ik = 0; }
  if (s.wave) { sLx = -2.7; sLz = 0.35 + Math.sin(h.t * 7) * 0.35; eL = -0.5; tgL = null; }
  if (s.lookYaw !== undefined) hY += Math.max(-1, Math.min(1, s.lookYaw));
  // aplica com suavização
  const R = 16;
  h.hips.position.y = d(h, 'hy', hipY, R, dt); h.hips.position.x = d(h, 'hpx', pelvX, 10, dt); h.hips.rotation.y = d(h, 'hpy', pelvY, h.snapT > 0 ? 30 : 10, dt); h.snapT = Math.max(0, (h.snapT || 0) - dt * 5);
  h.body.rotation.x = s.roll > 0 || s.dead ? bodyX : d(h, 'bx', bodyX, s.vault !== undefined ? 24 : 8, dt); h.body.rotation.z = s.roll > 0 || s.dead ? bodyZ : d(h, 'bz', bodyZ, 8, dt); h.body.rotation.y = bodyY;
  if (s.roll > 0 || s.dead) { h.cur.bx = bodyX; h.cur.bz = bodyZ; }
  if (s.swim) { h.body.position.y = -0.95 * 0.5; h.cur.by = h.body.position.y; h.cur.bpx = h.body.position.x; h.cur.bpz = h.body.position.z; }
  else if (s.vaultDive && s.vault !== undefined) { const cy = 0.95, ax = h.body.rotation.x; h.body.position.set(0, cy * (1 - Math.cos(ax)), -cy * Math.sin(ax)); h.cur.by = h.body.position.y; h.cur.bpx = 0; h.cur.bpz = h.body.position.z; }
  else if (s.roll > 0) {
    // gira em volta do centro do corpo encolhido (como uma bola), sem afundar no chão
    const cy = s.rollSide === 'flip' ? 0.85 : 0.5; const ax = h.body.rotation.x, az = h.body.rotation.z;
    h.body.position.set(cy * Math.sin(az), cy * (1 - Math.cos(ax) * Math.cos(az)), -cy * Math.sin(ax) * Math.cos(az));
    h.cur.by = h.body.position.y;
  } else { h.body.position.x = d(h, 'bpx', 0, 12, dt); h.body.position.z = d(h, 'bpz', 0, 12, dt); h.body.position.y = d(h, 'by', 0, 10, dt); }
  h.torso.rotation.set(d(h, 'tx', tX, R, dt), d(h, 'ty', tY, R, dt), d(h, 'tz', tZ, R, dt));
  h.head.rotation.set(d(h, 'hx', hX, 10, dt), d(h, 'hY', hY, 8, dt), d(h, 'hZ', hZ, 8, dt));
  h.thL.rotation.set(d(h, 'thL', thL, R, dt), 0, d(h, 'thLz', thLz, R, dt)); h.thR.rotation.set(d(h, 'thR', thR, R, dt), 0, d(h, 'thRz', thRz, R, dt));
  h.knL.rotation.x = d(h, 'knL', knL, R, dt); h.knR.rotation.x = d(h, 'knR', knR, R, dt);
  h.ftL.rotation.x = d(h, 'ftL', ftL, R, dt); h.ftR.rotation.x = d(h, 'ftR', ftR, R, dt);
  // braços: Euler livre, misturado com IK
  for (const [q, v] of [['sLx', sLx], ['sRx', sRx]]) { const c = h.cur[q]; if (c - v > Math.PI) h.cur[q] = c - Math.PI * 2; else if (v - c > Math.PI) h.cur[q] = c + Math.PI * 2; } // braço que dá a volta inteira (nado) segue pelo caminho mais curto
  const wik = d(h, 'ik', ik, 14, dt);
  eulerQ(h.shL, d(h, 'sLx', sLx, R, dt), 0, d(h, 'sLz', sLz, R, dt)); eulerQ(h.elL, d(h, 'eL', eL, R, dt), 0, 0);
  eulerQ(h.shR, d(h, 'sRx', sRx, R, dt), 0, d(h, 'sRz', sRz, R, dt)); eulerQ(h.elR, d(h, 'eR', eR, R, dt), 0, 0);
  if (wik > 0.01) {
    if (tgL) armIK(h.shL, h.elL, tgL, _vt4(0.55, -0.1, -0.35), wik);
    if (tgR) armIK(h.shR, h.elR, tgR, _vt5(-0.55, -0.1, -0.35), wik);
  }
  // a arma vai junto com a mão direita: se o braço não alcançou o cabo, a arma vem até a mão (nunca flutua)
  if (h.gripOn && wik > 0.5 && h.gunMount.children.length) {
    h.torso.updateMatrixWorld(true);
    const hand = _vt3(0, -0.31, 0); h.elR.localToWorld(hand); h.torso.worldToLocal(hand);
    const want = h.gripR; const dx = hand.x - want.x, dy = hand.y - want.y, dz = hand.z - want.z;
    if (dx * dx + dy * dy + dz * dz < 0.09) { h.gunMount.position.x += dx; h.gunMount.position.y += dy; h.gunMount.position.z += dz; }
  }
}
const _pool = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function _vt(x, y, z) { return _pool[0].set(x, y, z); }
function _vt2(x, y, z) { return _pool[1].set(x, y, z); }
function _vt3(x, y, z) { return _pool[2].set(x, y, z); }
function _vt4(x, y, z) { return _pool[3].set(x, y, z); }
function _vt5(x, y, z) { return _pool[4].set(x, y, z); }
export function _unused() { return _m4 && _qs; }

// ---------- Paraquedas ----------
export function buildChute() {
  const mt = humanMats(); const g = new THREE.Group();
  const parts = [];
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; const c = i % 2 ? [0.85, 0.35, 0.12] : [0.92, 0.9, 0.85]; const p = box(1.0, 0.08, 2.6, Math.sin(a) * 3.2, 5.6 + Math.cos(a) * 1.0 - 1.0, 0, 0, c, 0.5, { rz: -a }); parts.push(p); }
  g.add(M(parts, mt.chute));
  const lines = [];
  for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) { const L = Math.hypot(3.2, 4.4); const c = box(0.015, L, 0.015, 0, 0, 0, 0, [0.2, 0.2, 0.2], 1); const m = new THREE.Mesh(c, mt.gear); m.position.set(s * 0.25, 1.45, 0); m.lookAt(s * 3.2, 5.0, z); m.rotateX(Math.PI / 2); lines.push(m); }
  for (const l of lines) g.add(l);
  g.visible = false;
  return g;
}

// ---------- Armas ----------
const DARK = [0.14, 0.15, 0.16], MID = [0.28, 0.29, 0.3], WOODC = [0.42, 0.27, 0.16], OLIVE = [0.27, 0.3, 0.21];
function edgeWear(m, metal) {
  if (m.userData.wear) return; m.userData.wear = true;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vWN;\nvarying vec3 vWP;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vWN = normalize(mat3(modelMatrix) * objectNormal);\n  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWN;\nvarying vec3 vWP;\nfloat ewH(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  float ew = clamp(length(fwidth(vWN)) * 5.0 - 0.15, 0.0, 1.0);          // quinas e chanfros
  float sp = ewH(floor(vWP * 900.0));                                     // pontinhos de desgaste
  ew = clamp(ew * (0.55 + 0.6 * sp), 0.0, 1.0);
  ${metal ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.47, 0.49), ew * 0.85);' : 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.9 + 0.03, ew * 0.6);'}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor - ew * ${metal ? '0.3' : '0.15'} + (ewH(floor(vWP * 400.0)) - 0.5) * 0.08, 0.04, 1.0);`);
  };
  m.customProgramCacheKey = () => 'gunWear' + (metal ? 'M' : 'P');
}
export function buildGun(model, rarity = 0) {
  const mt = humanMats(); edgeWear(mt.gun, true); edgeWear(mt.poly, false); const g = new THREE.Group(); const p = []; const glow = []; const al = []; const po = []; const ln = []; const wd = [];
  let muzzle = 0.4;
  const B = (arr, w, h, d, x, y, z, c, o) => arr.push(box(w, h, d, x, y - h / 2, z, 0, c, 2, o || {}));
  const C = (arr, r, len, x, y, z, c, seg = 14, r2 = r) => arr.push(cyl(r, r2, len, seg, x, y, z - len / 2, c, 2, { rx: Math.PI / 2 }));
  const BL = [0.038, 0.039, 0.042], GM = [0.075, 0.077, 0.082], PL = [0.04, 0.04, 0.038], FDE = [0.24, 0.18, 0.11], ODG = [0.085, 0.095, 0.05], WD = [0.2, 0.085, 0.032];
  // perfil lateral (z = frente, y = cima) extrudado na largura com bordas chanfradas: formas reais sem cara de caixa
  const S = (arr, pts, w, c, o = {}) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q.length === 4) s.quadraticCurveTo(q[0], q[1], q[2], q[3]); else s.lineTo(q[0], q[1]); }
    if (o.holes) for (const hp of o.holes) { const hh = new THREE.Path(); hh.moveTo(hp[0][0], hp[0][1]); for (let i = 1; i < hp.length; i++) { const q = hp[i]; if (q.length === 4) hh.quadraticCurveTo(q[0], q[1], q[2], q[3]); else hh.lineTo(q[0], q[1]); } s.holes.push(hh); }
    const bev = o.bev ?? Math.min(0.005, w * 0.22); const dep = Math.max(0.001, w - bev * 2);
    const ge = new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.85, bevelSegments: 2, curveSegments: 8 });
    ge.translate(0, 0, -dep / 2); prep(ge, c); xform(ge, o.x || 0, 0, 0, 0, -Math.PI / 2, 0); arr.push(ge);
  };
  // sólido de revolução ao longo de z: pts = [raio, z]
  const R = (arr, pts, x, y, c, seg = 20) => { const ge = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), seg); prep(ge, c); xform(ge, x, y, 0, Math.PI / 2, 0, 0); arr.push(ge); };
  const trig = (z, y) => S(p, [[z, y], [z + 0.004, y - 0.012], [z + 0.002, y - 0.022], [z - 0.002, y - 0.024], [z - 0.002, y - 0.014], [z - 0.004, y]], 0.006, BL, { bev: 0.001 });
  const flutes = (arr, r, z0, z1, y, n = 6) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; arr.push(box(0.004, 0.004, z1 - z0, Math.cos(a) * r, y + Math.sin(a) * r - 0.002, (z0 + z1) / 2, 0, GM, 2, { rz: a })); } };
  switch (model) {
    case 'pistol': case 'pistolS': {
      // ferrolho com frente chanfrada e serrilhado
      S(p, [[-0.05, 0.03], [0.142, 0.03], [0.142, 0.05], [0.13, 0.059], [-0.044, 0.059], [-0.05, 0.053]], 0.027, BL, { bev: 0.003 });
      for (let k = 0; k < 7; k++) B(p, 0.0285, 0.022, 0.0025, 0, 0.051, -0.04 + k * 0.006, GM);
      B(p, 0.004, 0.012, 0.034, 0.0125, 0.052, 0.062, GM);                                 // janela de ejeção
      C(p, 0.007, 0.008, 0, 0.044, 0.146, GM, 12); C(p, 0.0035, 0.009, 0, 0.044, 0.147, [0.004, 0.004, 0.004], 8);
      // armação de polímero: empunhadura inclinada, guarda-mato vazado e trilho
      S(po, [[-0.048, 0.031], [0.134, 0.031], [0.134, 0.013], [0.07, 0.01], [0.064, -0.004], [0.056, -0.028], [0.044, -0.034], [0.006, -0.033], [-0.001, -0.022],
        [-0.004, -0.04], [-0.006, -0.05, -0.002, -0.058], [-0.01, -0.07, -0.006, -0.078], [-0.014, -0.09, -0.01, -0.098], [-0.016, -0.116], [-0.06, -0.116], [-0.054, -0.07], [-0.046, -0.03],
        [-0.05, -0.008], [-0.066, 0.004], [-0.06, 0.018]], 0.029, PL,
        { bev: 0.004, holes: [[[0.004, -0.004], [0.05, -0.004], [0.052, -0.02], [0.042, -0.026], [0.008, -0.026], [0.003, -0.016]]] });
      for (let k = 0; k < 5; k++) B(po, 0.031, 0.004, 0.036, 0, -0.04 - k * 0.014, -0.03 - k * 0.0028, mul(PL, 1.3), { rx: 0.18 }); // textura
      B(p, 0.024, 0.007, 0.05, 0, -0.114, -0.038, BL);                                       // base do carregador
      trig(0.02, -0.004);
      B(p, 0.004, 0.007, 0.006, 0, 0.066, 0.13, [0.4, 0.38, 0.2]); B(p, 0.02, 0.008, 0.008, 0, 0.066, -0.04, BL); // miras
      muzzle = 0.15;
      if (model === 'pistolS') { R(p, [[0, 0.15], [0.012, 0.15], [0.017, 0.16], [0.018, 0.17], [0.018, 0.31], [0.016, 0.322], [0.006, 0.324], [0.006, 0.318], [0, 0.318]], 0, 0.044, BL, 22); B(p, 0.004, 0.012, 0.006, 0, 0.066, 0.13, [0.4, 0.38, 0.2]); muzzle = 0.32; }
      break;
    }
    case 'smg': {
      // corpo tubular com tampa traseira e guarda-mão afinando
      R(p, [[0, -0.135], [0.02, -0.135], [0.026, -0.125], [0.026, 0.13], [0.024, 0.14], [0, 0.14]], 0, 0.03, BL, 20);
      S(p, [[-0.11, 0.012], [0.08, 0.012], [0.085, 0.0], [0.07, -0.014], [-0.03, -0.014], [-0.09, -0.004]], 0.036, BL, { bev: 0.004 }); // grupo do gatilho
      S(po, [[-0.006, -0.008], [0.038, -0.008], [0.04, -0.032], [0.028, -0.038], [-0.004, -0.036], [-0.014, -0.05], [-0.026, -0.1], [-0.07, -0.1], [-0.058, -0.04], [-0.05, -0.008]], 0.034, PL,
        { bev: 0.005, holes: [[[0.004, -0.014], [0.03, -0.014], [0.032, -0.028], [0.004, -0.029]]] });
      trig(0.016, -0.014);
      S(po, [[0.14, 0.024], [0.26, 0.022], [0.265, 0.0], [0.25, -0.012], [0.15, -0.012], [0.13, 0.0]], 0.05, PL, { bev: 0.008 }); // guarda-mão
      for (let k = 0; k < 4; k++) B(po, 0.052, 0.004, 0.008, 0, -0.006, 0.16 + k * 0.025, mul(PL, 0.6));
      C(p, 0.009, 0.08, 0, 0.026, 0.305, BL, 12); R(p, [[0, 0.3], [0.012, 0.3], [0.012, 0.342], [0.0055, 0.344], [0, 0.344]], 0, 0.026, GM, 14);
      // carregador curvo (forma de banana)
      S(po, [[0.088, -0.012], [0.118, -0.012], [0.12, -0.05, 0.128, -0.09], [0.14, -0.15], [0.112, -0.156], [0.1, -0.1, 0.094, -0.06], [0.088, -0.012]], 0.028, BL, { bev: 0.004 });
      // massas de mira: argola na frente e tambor atrás
      R(p, [[0.014, 0.25], [0.017, 0.25], [0.017, 0.262], [0.014, 0.262]], 0, 0.068, BL, 16); B(p, 0.008, 0.02, 0.014, 0, 0.056, 0.256, BL);
      B(p, 0.03, 0.02, 0.03, 0, 0.068, -0.08, BL); C(p, 0.012, 0.018, 0, 0.074, -0.08, BL, 14);
      // coronha retrátil de duas hastes
      C(p, 0.006, 0.2, 0.019, 0.034, -0.21, GM, 8); C(p, 0.006, 0.2, -0.019, 0.034, -0.21, GM, 8);
      S(po, [[-0.31, 0.06], [-0.29, 0.06], [-0.29, -0.04], [-0.31, -0.045], [-0.318, 0.0]], 0.05, PL, { bev: 0.008 });
      muzzle = 0.34; break;
    }
    case 'rifle': {
      // receptor superior com trilho e janela de ejeção; inferior com poço do carregador e guarda-mato
      S(p, [[-0.12, 0.012], [0.16, 0.012], [0.16, 0.04], [-0.06, 0.042], [-0.1, 0.038], [-0.12, 0.03]], 0.05, GM, { bev: 0.005 });
      for (let k = 0; k < 12; k++) B(p, 0.024, 0.008, 0.012, 0, 0.051, -0.1 + k * 0.022, BL);
      B(p, 0.026, 0.006, 0.27, 0, 0.044, 0.03, BL);
      B(p, 0.004, 0.018, 0.05, 0.026, 0.03, 0.06, BL); R(p, [[0, -0.03], [0.008, -0.03], [0.01, -0.02], [0.008, 0.0], [0, 0.0]], 0.028, 0.02, BL, 10);
      S(p, [[-0.12, 0.012], [0.14, 0.012], [0.14, -0.006], [0.128, -0.05], [0.07, -0.05], [0.064, -0.012], [0.04, -0.016], [-0.02, -0.016], [-0.06, -0.012], [-0.1, -0.004], [-0.12, 0.0]], 0.046, GM,
        { bev: 0.004 });
      S(p, [[-0.02, -0.014], [0.058, -0.014], [0.058, -0.044], [0.046, -0.048], [-0.016, -0.046]], 0.04, GM, { bev: 0.003, holes: [[[-0.012, -0.02], [0.05, -0.02], [0.05, -0.038], [-0.01, -0.039]]] });
      trig(0.012, -0.018);
      // empunhadura ergonômica
      S(po, [[-0.024, -0.012], [-0.004, -0.014], [-0.01, -0.04], [-0.026, -0.12, -0.03, -0.124], [-0.072, -0.124], [-0.072, -0.11], [-0.054, -0.04, -0.062, -0.012]], 0.034, PL, { bev: 0.006 });
      // carregador curvo
      S(po, [[0.072, -0.05], [0.128, -0.05], [0.134, -0.12, 0.152, -0.2], [0.104, -0.212], [0.086, -0.13, 0.072, -0.05]], 0.03, ODG, { bev: 0.004 });
      for (let k = 0; k < 3; k++) B(po, 0.032, 0.004, 0.05, 0, -0.08 - k * 0.03, 0.1 + k * 0.006, mul(ODG, 0.7), { rx: 0.15 + k * 0.06 });
      // guarda-mão octogonal com fendas
      R(po, [[0, 0.155], [0.028, 0.155], [0.033, 0.165], [0.033, 0.42], [0.028, 0.43], [0, 0.43]], 0, 0.02, FDE, 8);
      for (let k = 0; k < 5; k++) for (const sx of [1, -1]) B(po, 0.004, 0.01, 0.032, sx * 0.031, 0.02, 0.2 + k * 0.045, BL);
      B(p, 0.026, 0.006, 0.27, 0, 0.051, 0.29, BL); for (let k = 0; k < 12; k++) B(p, 0.024, 0.006, 0.01, 0, 0.058, 0.165 + k * 0.022, BL);
      // cano e quebra-chamas com aberturas
      C(p, 0.0085, 0.16, 0, 0.02, 0.51, BL, 12);
      R(p, [[0, 0.555], [0.011, 0.555], [0.013, 0.565], [0.013, 0.615], [0.011, 0.62], [0.006, 0.62], [0, 0.62]], 0, 0.02, BL, 16);
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; p.push(box(0.003, 0.003, 0.035, Math.cos(a) * 0.0125, 0.02 + Math.sin(a) * 0.0125 - 0.0015, 0.598, 0, [0.004, 0.004, 0.004], 2, { rz: a })); }
      // empunhadura de apoio angulada
      S(po, [[0.24, -0.012], [0.32, -0.012], [0.33, -0.022], [0.258, -0.05], [0.236, -0.03]], 0.03, PL, { bev: 0.005 });
      // tubo e coronha telescópica
      C(p, 0.015, 0.2, 0, 0.008, -0.2, BL, 14);
      S(po, [[-0.18, 0.04], [-0.33, 0.044], [-0.345, 0.04], [-0.345, -0.07], [-0.33, -0.074], [-0.3, -0.06], [-0.22, -0.02], [-0.18, -0.01]], 0.044, FDE,
        { bev: 0.007, holes: [[[-0.235, 0.024], [-0.305, 0.026], [-0.305, -0.036], [-0.28, -0.03], [-0.235, -0.004]]] });
      B(po, 0.046, 0.11, 0.012, 0, -0.014, -0.344, PL);
      // mira óptica de aumento baixo
      B(p, 0.024, 0.014, 0.022, 0, 0.068, 0.03, BL); B(p, 0.024, 0.014, 0.022, 0, 0.068, -0.05, BL);
      R(p, [[0, -0.095], [0.022, -0.095], [0.023, -0.085], [0.023, -0.055], [0.016, -0.035], [0.016, 0.03], [0.024, 0.06], [0.025, 0.09], [0.022, 0.092], [0, 0.092]], 0, 0.093, BL, 22);
      C(p, 0.009, 0.014, 0, 0.115, -0.01, GM, 12);
      C(ln, 0.0215, 0.003, 0, 0.093, 0.0935, [1, 1, 1], 20); C(ln, 0.02, 0.003, 0, 0.093, -0.0965, [1, 1, 1], 20);
      muzzle = 0.62; break;
    }
    case 'shotgun': {
      // receptor arredondado, cano + tubo de cartuchos, telha de bomba com sulcos e coronha de madeira
      S(p, [[-0.13, 0.04], [0.11, 0.04], [0.13, 0.03], [0.13, -0.03], [0.11, -0.036], [-0.1, -0.036], [-0.13, -0.02]], 0.048, BL, { bev: 0.007 });
      B(p, 0.004, 0.026, 0.07, 0.025, 0.008, 0.02, GM);
      S(p, [[-0.04, -0.034], [0.06, -0.034], [0.06, -0.058], [0.045, -0.064], [-0.036, -0.062]], 0.026, BL, { bev: 0.003, holes: [[[-0.03, -0.04], [0.05, -0.04], [0.05, -0.054], [-0.028, -0.055]]] });
      trig(0.012, -0.036);
      C(p, 0.0155, 0.53, 0, 0.022, 0.39, BL, 18); R(p, [[0, 0.645], [0.018, 0.645], [0.018, 0.66], [0.011, 0.662], [0, 0.662]], 0, 0.022, GM, 18);
      C(p, 0.013, 0.43, 0, -0.012, 0.335, GM, 16); B(p, 0.012, 0.03, 0.012, 0, -0.006, 0.55, BL);
      const fe = [[0, 0.2]]; for (let k = 0; k <= 8; k++) { const z = 0.21 + k * 0.022; fe.push([0.028, z], [0.031, z + 0.006], [0.031, z + 0.016], [0.028, z + 0.022]); } fe.push([0, 0.41]);
      R(wd, fe, 0, -0.004, WD, 18);
      S(wd, [[-0.12, 0.03], [-0.14, 0.03], [-0.2, 0.012], [-0.38, -0.006], [-0.39, -0.012], [-0.39, -0.12], [-0.37, -0.122], [-0.18, -0.07], [-0.13, -0.08], [-0.12, -0.04]], 0.042, WD, { bev: 0.008 });
      B(po, 0.046, 0.12, 0.014, 0, -0.064, -0.392, PL);
      R(p, [[0, 0.62], [0.004, 0.62], [0.004, 0.628], [0, 0.628]], 0, 0.04, [0.8, 0.75, 0.4], 10);
      muzzle = 0.66; break;
    }
    case 'sniper': {
      // chassi com empunhadura de polegar, apoio de bochecha e coronha esqueletada
      S(po, [[-0.1, 0.03], [0.32, 0.03], [0.34, 0.012], [0.33, -0.02], [0.05, -0.03], [0.05, -0.06], [-0.05, -0.06], [-0.06, -0.03], [-0.1, -0.02]], 0.054, ODG, { bev: 0.007 });
      S(po, [[-0.03, -0.03], [-0.006, -0.03], [-0.016, -0.06], [-0.03, -0.13, -0.034, -0.134], [-0.074, -0.134], [-0.06, -0.05, -0.07, -0.03]], 0.036, PL, { bev: 0.006 });
      S(po, [[-0.1, 0.03], [-0.16, 0.05], [-0.4, 0.052], [-0.5, 0.05], [-0.515, 0.044], [-0.515, -0.1], [-0.5, -0.104], [-0.42, -0.08], [-0.2, -0.04], [-0.1, -0.03]], 0.05, ODG,
        { bev: 0.008, holes: [[[-0.22, 0.03], [-0.42, 0.032], [-0.42, -0.06], [-0.24, -0.026]]] });
      B(po, 0.054, 0.15, 0.016, 0, -0.026, -0.515, PL);
      S(p, [[-0.03, -0.028], [0.05, -0.028], [0.05, -0.05], [0.04, -0.056], [-0.024, -0.054]], 0.03, BL, { bev: 0.003, holes: [[[-0.02, -0.034], [0.042, -0.034], [0.042, -0.048], [-0.018, -0.049]]] });
      trig(0.006, -0.03);
      // receptor redondo com ferrolho e alavanca
      R(p, [[0, -0.1], [0.019, -0.1], [0.021, -0.09], [0.021, 0.13], [0.017, 0.14], [0, 0.14]], 0, 0.04, GM, 18);
      C(p, 0.005, 0.05, 0.035, 0.038, -0.03, BL, 8); p.push(sphere(0.011, 0.06, 0.02, -0.03, BL, { ws: 12, hs: 8 }));
      // cano estriado longo e freio de boca
      C(p, 0.015, 0.2, 0, 0.04, 0.24, BL, 16); C(p, 0.0115, 0.43, 0, 0.04, 0.555, BL, 16); flutes(p, 0.0115, 0.36, 0.72, 0.04, 6);
      R(p, [[0, 0.765], [0.019, 0.765], [0.02, 0.775], [0.02, 0.82], [0.017, 0.825], [0.008, 0.825], [0, 0.825]], 0, 0.04, BL, 18);
      for (let k = 0; k < 3; k++) for (const sx of [1, -1]) B(p, 0.004, 0.014, 0.008, sx * 0.019, 0.04, 0.78 + k * 0.014, [0.004, 0.004, 0.004]);
      // luneta com sinos, torretas e anéis
      R(p, [[0, -0.19], [0.027, -0.19], [0.029, -0.18], [0.029, -0.12], [0.017, -0.095], [0.017, 0.07], [0.033, 0.13], [0.034, 0.19], [0.03, 0.193], [0, 0.193]], 0, 0.105, BL, 24);
      R(p, [[0.026, -0.008], [0.026, 0.008]], 0, 0.105, BL, 20);
      C(p, 0.011, 0.026, 0, 0.122 + 0.013, 0.0, GM, 14); p.push(cyl(0.011, 0.011, 0.026, 14, 0.03, 0.105, 0.0, GM, 2, { rz: -Math.PI / 2 }));
      p.push(cyl(0.011, 0.011, 0.024, 14, 0, 0.12, 0.0, GM, 2));
      for (const z of [-0.07, 0.06]) { R(p, [[0.019, z - 0.008], [0.021, z - 0.008], [0.021, z + 0.008], [0.019, z + 0.008]], 0, 0.105, BL, 18); B(p, 0.016, 0.044, 0.016, 0, 0.062, z, BL); }
      C(ln, 0.031, 0.003, 0, 0.105, 0.1935, [1, 1, 1], 20); C(ln, 0.026, 0.003, 0, 0.105, -0.1915, [1, 1, 1], 20);
      S(p, [[0.0, -0.03], [0.05, -0.03], [0.055, -0.07], [0.045, -0.1], [0.0, -0.1]], 0.03, BL, { bev: 0.003 }); // carregador destacável
      // bipé recolhido
      B(p, 0.03, 0.016, 0.03, 0, 0.0, 0.31, BL); C(p, 0.005, 0.18, 0.012, -0.02, 0.41, GM, 8); C(p, 0.005, 0.18, -0.012, -0.02, 0.41, GM, 8);
      muzzle = 0.82; break;
    }
    case 'plasma': {
      const SH = [0.62, 0.68, 0.74], DK = [0.16, 0.18, 0.22], E = [0.4, 3, 2.6];
      // casco liso em forma de gota, aberto em cima para mostrar o núcleo
      R(al, [[0, -0.2], [0.03, -0.19], [0.055, -0.15], [0.068, -0.06], [0.07, 0.04], [0.062, 0.14], [0.045, 0.24], [0.03, 0.31], [0.022, 0.34], [0, 0.345]], 0, 0.0, SH, 24);
      // aletas curvas dos lados (como de peixe) e cabo orgânico inclinado
      for (const sd of [-1, 1]) S(al, [[-0.12, 0.0], [0.05, 0.02], [0.2, 0.0], [0.12, -0.02], [-0.05, -0.03]], 0.01, mul(SH, 0.85), { x: sd * 0.07, bev: 0.003 });
      S(al, [[-0.06, -0.04], [-0.01, -0.04], [-0.02, -0.1, -0.035, -0.15], [-0.075, -0.15], [-0.08, -0.1, -0.06, -0.04]], 0.034, DK, { bev: 0.006 });
      S(al, [[0.02, -0.05], [0.09, -0.05], [0.08, -0.08], [0.03, -0.085]], 0.028, DK, { bev: 0.005 }); // apoio da mão da frente
      // bobinas em volta do cano e canal de energia
      for (let k = 0; k < 4; k++) R(p, [[0.05, 0], [0.058, 0.004], [0.058, 0.016], [0.05, 0.02]].map(([r, z]) => [r * (1 - k * 0.12), z + 0.12 + k * 0.045]), 0, 0.0, GM, 18);
      C(glow, 0.012, 0.36, 0, 0.055, 0.17, E, 8);                                   // canal brilhando em cima
      glow.push(sphere(0.03, 0, 0.0, 0.335, E, { ws: 12, hs: 8 }));               // ponta de energia
      for (let k = 0; k < 6; k++) glow.push(sphere(0.008, 0.066, 0.0, -0.12 + k * 0.05, E, { ws: 6, hs: 4 }), sphere(0.008, -0.066, 0.0, -0.12 + k * 0.05, E, { ws: 6, hs: 4 })); // luzinhas
      muzzle = 0.36; break;
    }
    case 'launcher': {
      // cano grosso com boca alargada e anéis
      R(p, [[0.026, 0.06], [0.032, 0.06], [0.032, 0.36], [0.036, 0.37], [0.036, 0.42], [0.026, 0.42]], 0, 0.04, BL, 22);
      for (let k = 0; k < 3; k++) R(p, [[0.033, 0], [0.037, 0.004], [0.037, 0.016], [0.033, 0.02]].map(([r, z]) => [r, z + 0.12 + k * 0.08]), 0, 0.04, GM, 18);
      // tambor de 6 tiros com câmaras e sulcos
      R(p, [[0, -0.1], [0.05, -0.1], [0.062, -0.085], [0.062, 0.03], [0.05, 0.045], [0, 0.045]], 0, 0.0, ODG, 24);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; C(p, 0.017, 0.006, Math.cos(a) * 0.036, Math.sin(a) * 0.036, 0.048, [0.02, 0.02, 0.02], 10); p.push(box(0.008, 0.008, 0.11, Math.cos(a + 0.52) * 0.061, Math.sin(a + 0.52) * 0.061 - 0.004, -0.028, 0, mul(ODG, 0.6), 2, { rz: a + 0.52 })); }
      // armação, empunhadura, guarda-mato, punho frontal
      S(po, [[-0.13, 0.03], [0.07, 0.03], [0.07, -0.07], [-0.02, -0.07], [-0.03, -0.09], [-0.045, -0.17], [-0.09, -0.17], [-0.08, -0.09], [-0.13, -0.06]], 0.04, PL, { bev: 0.006, holes: [[[0.0, -0.075], [0.05, -0.075], [0.05, -0.11], [0.0, -0.11]]] });
      S(po, [[0.16, 0.012], [0.22, 0.012], [0.21, -0.11], [0.17, -0.11]], 0.034, PL, { bev: 0.006 }); R(p, [[0.034, 0.15], [0.04, 0.153], [0.04, 0.227], [0.034, 0.23]], 0, 0.04, BL, 18); // punho frontal preso numa braçadeira
      trig(0.015, -0.07);
      // coronha dobrável de tubos e soleira de borracha
      C(p, 0.008, 0.3, 0.018, -0.0, -0.25, GM, 10); C(p, 0.008, 0.3, -0.018, -0.0, -0.25, GM, 10); C(p, 0.008, 0.26, 0, -0.06, -0.24, GM, 10);
      S(po, [[-0.43, 0.03], [-0.39, 0.03], [-0.39, -0.12], [-0.43, -0.12]], 0.045, [0.03, 0.03, 0.03], { bev: 0.008 });
      // mira de escada (sobe com a distância) e trilho
      B(p, 0.03, 0.012, 0.18, 0, 0.075, 0.15, GM); for (let k = 0; k < 9; k++) B(p, 0.032, 0.006, 0.008, 0, 0.083, 0.07 + k * 0.02, BL);
      S(p, [[0.075, 0.08], [0.105, 0.08], [0.105, 0.15], [0.075, 0.13]], 0.022, BL, { bev: 0.002 });
      for (let k = 0; k < 4; k++) B(p, 0.024, 0.003, 0.006, 0, 0.1 + k * 0.012, 0.095, [0.85, 0.85, 0.8]);
      muzzle = 0.45; break;
    }
    default: p.push(box(0.05, 0.08, 0.3, 0, 0, 0, 0, DARK, 2));
  }
  if (rarity >= 2) { const rc = [[0, 0, 0], [0, 0, 0], [0.3, 1.2, 2.6], [1.6, 0.5, 2.6], [2.8, 1.4, 0.2]][rarity]; glow.push(box(0.003, 0.005, 0.05, 0.027, 0.006, -0.02, 0, rc.map((v) => v * 0.45), 2)); }
  if (p.length) g.add(M(p, mt.gun));
  if (po.length) g.add(M(po, mt.poly));
  if (wd.length) { // madeira envernizada com veios
    if (!mt.gunWood) { const t = TEX.wood ? share(TEX.wood, 6, 6) : null; mt.gunWood = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 1, ...(t ? { map: t } : {}) }); }
    g.add(M(wd, mt.gunWood)); }
  if (ln.length) g.add(M(ln, mt.lens, false));
  if (al.length) g.add(M(al, mt.alien));
  if (glow.length) g.add(new THREE.Mesh(merge(glow), mt.glow));
  const mz = new THREE.Object3D(); mz.position.set(0, 0.03, muzzle); g.add(mz); g.userData.muzzle = mz;
  return g;
}
