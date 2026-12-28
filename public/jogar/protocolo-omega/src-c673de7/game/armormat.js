// Materiais da armadura: tinta gasta nas quinas, painéis, parafusos, riscos, tecido trançado, sujeira nas frestas
// e camuflagens. O corpo do soldado e as peças extras usam as mesmas texturas e as mesmas contas, então combinam.
import * as THREE from 'three';

const S = 512;
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const wrap = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const data = (a, n = S) => wrap(new THREE.DataTexture(a, n, n, THREE.RGBAFormat));
function normals(h, k, n = S) {
  const a = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = h[j * n + ((i + 1) % n)] - h[j * n + ((i + n - 1) % n)], dy = h[((j + 1) % n) * n + i] - h[((j + n - 1) % n) * n + i];
    const x = -dx * k, y = -dy * k, l = Math.hypot(x, y, 1), o = (j * n + i) * 4; a[o] = (x / l * 0.5 + 0.5) * 255; a[o + 1] = (y / l * 0.5 + 0.5) * 255; a[o + 2] = (1 / l * 0.5 + 0.5) * 255; a[o + 3] = 255;
  }
  return data(a, n);
}
let TEXS = null;
// PM: R = risco/lasca (0..1), G = mancha de sujeira, B = sombra dos frisos dos painéis · PN: relevo dos painéis · CM/CN: tecido
export function armorTex() {
  if (TEXS) return TEXS; const n = S, r = rng(91);
  const h = new Float32Array(n * n).fill(1), scr = new Float32Array(n * n), gr = new Float32Array(n * n), ao = new Float32Array(n * n).fill(1);
  const put = (A, x, y, v, f) => { const o = ((y % n + n) % n) * n + ((x % n + n) % n); A[o] = f(A[o], v); };
  const mn = Math.min, mx = Math.max;
  // ruído suave que se repete (para manchas e lascas)
  const noise = (cells, seed) => { const q = rng(seed), g = Array.from({ length: cells * cells }, q); return (x, y) => { const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0, a = u - i, b = v - j, s = (t) => t * t * (3 - 2 * t), G = (p, k) => g[((k + cells) % cells) * cells + ((p + cells) % cells)]; const A = s(a), B = s(b); return (G(i, j) * (1 - A) + G(i + 1, j) * A) * (1 - B) + (G(i, j + 1) * (1 - A) + G(i + 1, j + 1) * A) * B; }; };
  const n1 = noise(6, 11), n2 = noise(17, 23), n3 = noise(48, 37), n4 = noise(120, 53);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = y * n + x; gr[o] = n1(x, y) * 0.5 + n2(x, y) * 0.3 + n3(x, y) * 0.2; scr[o] = n2(x, y) * 0.35 + n3(x, y) * 0.35 + n4(x, y) * 0.3; h[o] += (n4(x, y) - 0.5) * 0.05 + (n3(x, y) - 0.5) * 0.05; }
  // painéis: retângulos com cantos cortados, frisos finos, parafusos nos cantos e algumas grades de ventilação
  const groove = (x0, y0, x1, y1) => { const L = mx(Math.abs(x1 - x0), Math.abs(y1 - y0)), W = 1.6; for (let k = 0; k <= L; k++) { const cx = x0 + (x1 - x0) * k / L, cy = y0 + (y1 - y0) * k / L; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j), v = mx(0, 1 - d / 4); if (d < W) put(h, Math.round(cx + i), Math.round(cy + j), 0.25, mn); put(ao, Math.round(cx + i), Math.round(cy + j), 1 - v * 0.55, mn); } } };
  const bolt = (cx, cy, R = 5) => { for (let j = -R - 4; j <= R + 4; j++) for (let i = -R - 4; i <= R + 4; i++) { const d = Math.hypot(i, j); if (d <= R) { const hex = d < R * 0.45 ? 0.55 : 1.45 - d / R * 0.2; put(h, cx + i, cy + j, hex, (a, v) => v); put(ao, cx + i, cy + j, d < R * 0.45 ? 0.5 : 1, (a, v) => v); } else put(ao, cx + i, cy + j, 0.55 + 0.45 * mn(1, (d - R) / 3), mn); } };
  const cells = []; const split = (x, y, w, hh, d) => { if (d === 0 || (w < 150 && hh < 150)) { cells.push([x, y, w, hh]); return; } const k = 0.36 + r() * 0.28; if (w > hh) { const c = Math.round(w * k); split(x, y, c, hh, d - 1); split(x + c, y, w - c, hh, d - 1); } else { const c = Math.round(hh * k); split(x, y, w, c, d - 1); split(x, y + c, w, hh - c, d - 1); } };
  split(0, 0, n, n, 3);
  for (const [x, y, w, hh] of cells) { const m = 5, c = 12 + r() * 14; const X = x + m, Y = y + m, W = w - m * 2, H = hh - m * 2; const ct = r() < 0.5 ? c : 0, cb = r() < 0.5 ? c : 0;
    const p = [[X + ct, Y], [X + W, Y], [X + W, Y + H - cb], [X + W - cb, Y + H], [X, Y + H], [X, Y + ct]]; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; groove(a[0], a[1], b[0], b[1]); }
    if (r() < 0.6) { bolt(Math.round(X + W - 13), Math.round(Y + 13)); bolt(Math.round(X + 13), Math.round(Y + H - 13)); }
    if (r() < 0.3) for (let k = 0; k < 4; k++) groove(X + W * 0.35, Y + H * 0.4 + k * 11, X + W * 0.62, Y + H * 0.4 + k * 11 - 5); }
  // riscos longos e finos
  for (let k = 0; k < 90; k++) { let x = r() * n, y = r() * n; const a = r() * 6.28, L = 10 + r() * r() * 110, v = 0.6 + r() * 0.4, cv = (r() - 0.5) * 0.02; let A = a; for (let t = 0; t < L; t++) { x += Math.cos(A); y += Math.sin(A); A += cv; put(scr, Math.round(x), Math.round(y), v, mx); put(h, Math.round(x), Math.round(y), 0.12, (p, q) => p - q); } }
  const pm = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { pm[i * 4] = mn(1, scr[i]) * 255; pm[i * 4 + 1] = mn(1, gr[i]) * 255; pm[i * 4 + 2] = ao[i] * 255; pm[i * 4 + 3] = 255; }
  // tecido: trama de náilon grosso (fios alternados) com linhas de reforço em losango
  const N2 = 256, ch = new Float32Array(N2 * N2), cm = new Uint8Array(N2 * N2 * 4); const q1 = noise(8, 71);
  for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) { const u = x % 8, v = y % 8, ov = ((x >> 3) + (y >> 3)) & 1; const t = ov ? Math.sin((u + 0.5) / 8 * Math.PI) * (0.75 + 0.25 * Math.sin((v + 0.5) / 8 * Math.PI)) : Math.sin((v + 0.5) / 8 * Math.PI) * (0.75 + 0.25 * Math.sin((u + 0.5) / 8 * Math.PI)); const rip = (x % 64 < 3 || y % 64 < 3) ? 0.35 : 0; const o = y * N2 + x; ch[o] = t + rip + r() * 0.15; const g = 150 + t * 85 + rip * 40 + (q1(x * 2, y * 2) - 0.5) * 46; cm[o * 4] = cm[o * 4 + 1] = cm[o * 4 + 2] = mn(255, g); cm[o * 4 + 3] = 255; }
  return (TEXS = { PM: data(pm), PN: normals(h, 1.5), CM: data(cm, N2), CN: normals(ch, 1.1, N2) });
}

// curvatura das quinas e frestas a partir do mapa de relevo do soldado (quina = tinta gasta, fresta = sujeira)
export function curvatureOf(img, W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; const out = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) { const u = (j ? j - 1 : 0) * W, w = (j < H - 1 ? j + 1 : j) * W, u2 = Math.max(0, j - 3) * W, w2 = Math.min(H - 1, j + 3) * W; for (let i = 0; i < W; i++) { const l = i ? i - 1 : 0, r = i < W - 1 ? i + 1 : i, l2 = Math.max(0, i - 3), r2 = Math.min(W - 1, i + 3), y = j * W;
    const c = (d[(y + r) * 4] - d[(y + l) * 4]) - (d[(w + i) * 4 + 1] - d[(u + i) * 4 + 1]); const c2 = (d[(y + r2) * 4] - d[(y + l2) * 4]) - (d[(w2 + i) * 4 + 1] - d[(u2 + i) * 4 + 1]); out[y + i] = Math.max(0, Math.min(255, 128 + c * 0.7 + c2 * 0.45)); } }
  return out;
}

// ---- contas em comum no shader ----
export const armorUniforms = () => ({
  tPM: { value: armorTex().PM }, tPN: { value: armorTex().PN }, tCM: { value: armorTex().CM }, tCN: { value: armorTex().CN },
  uAcc: { value: [0, 1, 2].map(() => new THREE.Color(0.6, 0.05, 0.03)) }, uSuit: { value: [0, 1, 2].map(() => new THREE.Color(1, 1, 1)) },
  uCamo: { value: new THREE.Vector3() }, uWear: { value: new THREE.Vector3(1, 1, 1) }, uC1: { value: [0, 1, 2].map(() => new THREE.Color()) }, uC2: { value: [0, 1, 2].map(() => new THREE.Color()) },
});
const COMMON = `varying vec3 vOP; varying vec3 vON; varying vec2 vReg;
uniform sampler2D tPM; uniform vec3 uAcc[3]; uniform vec3 uSuit[3]; uniform vec3 uC1[3]; uniform vec3 uC2[3]; uniform vec3 uCamo; uniform vec3 uWear;
float hh(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(hh(i), hh(i+vec3(1,0,0)), f.x), mix(hh(i+vec3(0,1,0)), hh(i+vec3(1,1,0)), f.x), f.y), mix(mix(hh(i+vec3(0,0,1)), hh(i+vec3(1,0,1)), f.x), mix(hh(i+vec3(0,1,1)), hh(i+vec3(1,1,1)), f.x), f.y), f.z); }
int regOf(){ return vReg.x > 0.5 ? 1 : vReg.y > 0.5 ? 2 : 0; }
// camuflagem (posição em cm na pose de repouso): 1 = manchas, 2 = digital, 3 = fibra de carbono, 4 = furta-cor
vec3 camo(vec3 c, float ty, vec3 a, vec3 b, float ndv){
  if (ty < 0.5) return c;
  if (ty < 1.5) { vec3 q = vOP * vec3(0.11, 0.11, 0.09) + 40.0; float n = vn(q) * 0.65 + vn(q * 2.7) * 0.35; c = mix(c, a, smoothstep(0.55, 0.575, n)); float m = vn(q * 1.3 + 17.0) * 0.6 + vn(q * 3.1 + 5.0) * 0.4; return mix(c, b, smoothstep(0.6, 0.62, m)); }
  if (ty < 2.5) { vec3 q = floor(vOP / 1.15 + 100.0); float n = vn(q * 0.16) * 0.7 + hh(q) * 0.3; c = mix(c, a, step(0.56, n)); return mix(c, b, step(0.72, vn(q * 0.21 + 9.0) * 0.75 + hh(q + 3.0) * 0.3)); }
  if (ty < 3.5) { vec2 q = vec2(vOP.x + vOP.y, vOP.z) * 1.6; vec2 g = fract(q) - 0.5; float t = mod(floor(q.x) + floor(q.y) + floor(mod(q.y, 4.0) * 0.5), 2.0); float fd = clamp(1.0 - length(fwidth(q)) * 1.2, 0.0, 1.0); float w = mix(0.5, t > 0.5 ? 0.35 + 0.9 * (0.5 - abs(g.x)) : 0.5 + 0.9 * (0.5 - abs(g.y)), fd); return c * (0.55 + w * 0.9); }
  float f = 1.0 - ndv; vec3 ir = 0.55 + 0.45 * cos(6.283 * (f * 1.1 + vOP.z * 0.006 + vec3(0.0, 0.33, 0.67))); return mix(c * 0.6, mix(a, b, f) * (0.3 + ir * 0.6), 0.6);
}`;
const VERT = (sh) => 'attribute vec2 aReg; varying vec3 vOP; varying vec3 vON; varying vec2 vReg;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position; vON = normal; vReg = aReg;');

// corpo do soldado (a textura original decide o que é placa, tecido, tira de couro ou metal)
export function patchBody(m, U) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U); sh.vertexShader = VERT(sh);
    sh.fragmentShader = COMMON + '\nuniform sampler2D tPN; uniform sampler2D tCM; uniform sampler2D tCN;\nfloat gWear, gPl, gCav, gFab, gMud;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `{ int R = regOf(); vec3 tx = diffuseColor.rgb; vec4 dm = texture2D(roughnessMap, vRoughnessMapUv); vec4 D = texture2D(tPM, vMapUv * 5.0); vec4 D2 = texture2D(tPM, vMapUv * 2.3 + 0.37);
    float pl = dm.r, cv = dm.a * 2.0 - 1.0; float red = smoothstep(0.03, 0.12, tx.r - max(tx.g, tx.b) * 2.2); gPl = max(pl, red); gFab = (1.0 - gPl) * (1.0 - step(0.6, dm.b));
    float ndv = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);
    vec3 base = vec3(dot(vColor.rgb, vec3(0.333))); vec3 paint = tx * camo(vColor.rgb, uCamo[R], uC1[R], uC2[R], ndv); paint = mix(paint, uAcc[R] * (0.75 + 0.5 * D.g), red);
    // tecido com a trama e a cor do traje; tiras de couro e fivelas ficam com a cor delas
    float wv = texture2D(tCM, vMapUv * 26.0).r; vec3 cloth = tx * uSuit[R] * mix(1.0, 0.45 + wv * 0.95, gFab) * (0.75 + 0.5 * D2.g);
    vec3 c = mix(cloth, paint, gPl);
    c *= mix(1.0, D.b, gPl * 0.75);                                              // frisos dos painéis
    gCav = smoothstep(0.06, 0.5, -cv); c *= 1.0 - gCav * 0.6;                    // sujeira nas frestas
    float streak = vn(vec3(vOP.xy * 1.6, vOP.z * 0.12)) * vn(vec3(vOP.xy * 0.4, vOP.z * 0.05) + 7.0); c *= 1.0 - smoothstep(0.32, 0.62, streak) * 0.35 * gPl; // escorridos
    gWear = gPl * uWear[R] * clamp(smoothstep(0.16, 0.5, cv + (D.r - 0.5) * 0.7) + smoothstep(0.8, 0.94, D.r) * 0.55 * smoothstep(0.35, 0.6, D2.g), 0.0, 1.0);
    c = mix(c, vec3(0.42, 0.41, 0.39) * (0.7 + 0.5 * D2.r), gWear * 0.85);
    float dust = smoothstep(0.35, 1.0, normalize(vON).z) * (0.35 + 0.65 * D2.g); c = mix(c, vec3(0.36, 0.32, 0.26), dust * 0.3);
    float y = vOP.z / 183.0; gMud = (1.0 - smoothstep(0.02, 0.30, y + (D2.g - 0.5) * 0.22)) * smoothstep(0.25, 0.6, D.g + 0.12); c = mix(c, vec3(0.16, 0.125, 0.085) * (0.7 + 0.6 * D.g), gMud * 0.75);
    diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  { vec4 D = texture2D(tPM, vMapUv * 5.0); roughnessFactor = mix(roughnessFactor, 0.88, gFab * 0.8); roughnessFactor += (D.g - 0.5) * 0.3 * gPl; roughnessFactor = mix(roughnessFactor, 0.34, gWear); roughnessFactor = mix(roughnessFactor, 0.95, max(gMud, gCav * 0.6)); roughnessFactor = clamp(roughnessFactor, 0.08, 1.0); }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = mix(metalnessFactor, 0.9, gWear * 0.9) * (1.0 - gMud) * (1.0 - gFab);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec2 a = texture2D(tPN, vMapUv * 5.0).xy * 2.0 - 1.0, b = texture2D(tCN, vMapUv * 26.0).xy * 2.0 - 1.0; float fa = clamp(1.6 - length(fwidth(vMapUv * 5.0 * 512.0)) * 0.35, 0.0, 1.0); normal = normalize(normal + tbn * vec3(a * gPl * 0.75 + b * gFab * 0.8 * fa, 0.0)); }`)
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n  clearcoatNormal = normalize(mix(clearcoatNormal, normal, 0.6));')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n  material.clearcoat *= (1.0 - gWear) * (1.0 - gMud);\n#endif');
  };
  m.customProgramCacheKey = () => 'armorBody2';
}
// peças extras: a cor vem dos vértices; a quina gasta vem da curvatura da própria peça
function patchPart(m, U, kind) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U); sh.vertexShader = VERT(sh);
    const paint = kind === 'paint', cloth = kind === 'cloth';
    sh.fragmentShader = COMMON + '\nfloat gWear, gMud;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `{ int R = regOf(); vec4 D = texture2D(tPM, vNormalMapUv${cloth ? ' * 0.35' : ''}); vec4 D2 = texture2D(tPM, vNormalMapUv * ${cloth ? '0.17' : '0.41'} + 0.37); vec3 N = normalize(vNormal); float ndv = clamp(dot(N, normalize(vViewPosition)), 0.0, 1.0);
    float px = length(fwidth(vViewPosition)); float cu = length(fwidth(N)) / max(px, 1e-5); float edge = smoothstep(35.0, 130.0, cu) * smoothstep(0.012, 0.003, px); // quina arredondada (bisel)
    ${paint ? 'vec3 c = camo(vColor.rgb, uCamo[R], uC1[R], uC2[R], ndv) * D.b;' : cloth ? 'vec3 c = diffuseColor.rgb * vColor.rgb * (0.7 + 0.55 * D2.g);' : 'vec3 c = vColor.rgb * (0.8 + 0.4 * D.g);'}
    gWear = ${cloth ? '0.0' : `clamp(edge * smoothstep(0.3, 0.62, D.r + 0.12) + smoothstep(0.8, 0.94, D.r) * 0.5 * smoothstep(0.35, 0.6, D2.g), 0.0, 1.0) * ${paint ? 'uWear[R]' : '0.7'}`};
    ${cloth ? 'c = mix(c, c * 1.5 + 0.012, edge * 0.5);' : 'c = mix(c, vec3(0.42, 0.41, 0.39) * (0.7 + 0.5 * D2.r), min(1.0, gWear) * 0.85);'}
    float dust = smoothstep(0.35, 1.0, normalize(vON).z) * (0.35 + 0.65 * D2.g); c = mix(c, vec3(0.36, 0.32, 0.26), dust * ${cloth ? '0.35' : '0.28'});
    float y = vOP.z / 183.0; gMud = (1.0 - smoothstep(0.02, 0.30, y + (D2.g - 0.5) * 0.22)) * smoothstep(0.25, 0.6, D.g + 0.12); c = mix(c, vec3(0.16, 0.125, 0.085) * (0.7 + 0.6 * D.g), gMud * 0.7);
    diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n  { float g = texture2D(tPM, vNormalMapUv${cloth ? ' * 0.35' : ''}).g; roughnessFactor = clamp(mix(mix(roughnessFactor + (g - 0.5) * ${cloth ? '0.1' : '0.35'}, 0.34, min(1.0, gWear)), 0.95, gMud), 0.08, 1.0); }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = mix(metalnessFactor, 0.9, min(1.0, gWear) * 0.9) * (1.0 - gMud);');
  };
  m.customProgramCacheKey = () => 'armorPart2' + kind;
}
export function partMats(U, quality = 2) {
  const T = armorTex(); const Ph = quality >= 2;
  const paint = Ph ? new THREE.MeshPhysicalMaterial({ clearcoat: 0.45, clearcoatRoughness: 0.35 }) : new THREE.MeshStandardMaterial();
  Object.assign(paint, { vertexColors: true, roughness: 0.5, metalness: 0.25, envMapIntensity: 1.1, normalMap: T.PN, normalScale: new THREE.Vector2(0.7, 0.7) });
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.85, envMapIntensity: 1.2, normalMap: T.PN, normalScale: new THREE.Vector2(0.3, 0.3) });
  const poly = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.05, normalMap: T.PN, normalScale: new THREE.Vector2(0.2, 0.2) });
  const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, map: T.CM, normalMap: T.CN, normalScale: new THREE.Vector2(0.8, 0.8) });
  if (quality >= 1) { patchPart(paint, U, 'paint'); patchPart(metal, U, 'metal'); patchPart(poly, U, 'metal'); patchPart(cloth, U, 'cloth'); }
  const M = { paint, metal, poly, cloth, uvk: { paint: 4.2, metal: 5.5, poly: 6, cloth: 14 } };
  M.decal = new THREE.MeshStandardMaterial({ map: decalAtlas(), transparent: true, alphaTest: 0.05, depthWrite: false, roughness: 0.6, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return M;
}
// adesivos: 4x4 quadros (número, símbolo Ω, cruz, faixa zebrada, seta, código, bandeirinha, "PERIGO"...)
let ATLAS = null;
export const DECAL = { omega: 0, num: 1, cruz: 2, zebra: 3, seta: 4, codigo: 5, raio: 6, perigo: 7, listras: 8, caveira: 9, estrela: 10, nome: 11, fogo: 12, lua: 13, sol: 14, alien: 15 };
export function decalAtlas() {
  if (ATLAS) return ATLAS; const N = 512, C = N / 4, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); const cell = (i, f) => { x.save(); x.translate((i % 4) * C, (i >> 2) * C); x.beginPath(); x.rect(2, 2, C - 4, C - 4); x.clip(); f(); x.restore(); };
  const W = '#e9e6da'; const text = (t, s, y, c = W, f = '900') => { x.fillStyle = c; x.font = `${f} ${s}px "Arial Narrow", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, C / 2, y); };
  cell(0, () => { x.strokeStyle = W; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); text('Ω', 84, 66); });
  cell(1, () => { text('07', 104, 68); });
  cell(2, () => { x.fillStyle = '#f2f0ea'; x.fillRect(8, 8, 112, 112); x.fillStyle = '#c4161c'; x.fillRect(50, 22, 28, 84); x.fillRect(22, 50, 84, 28); });
  cell(3, () => { x.fillStyle = '#e8b414'; x.fillRect(0, 34, 128, 60); x.fillStyle = '#17181a'; for (let k = -2; k < 8; k++) { x.beginPath(); x.moveTo(k * 28, 94); x.lineTo(k * 28 + 14, 94); x.lineTo(k * 28 + 44, 34); x.lineTo(k * 28 + 30, 34); x.fill(); } });
  cell(4, () => { x.fillStyle = W; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(20, 40 + k * 28); x.lineTo(64, 14 + k * 28); x.lineTo(108, 40 + k * 28); x.lineTo(108, 56 + k * 28); x.lineTo(64, 30 + k * 28); x.lineTo(20, 56 + k * 28); x.fill(); } });
  cell(5, () => { x.fillStyle = W; x.fillRect(8, 30, 112, 66); x.fillStyle = '#17181a'; let p = 14; let s = 5; while (p < 112) { const w = 1 + ((s = (s * 7 + 3) % 11) % 4); x.fillRect(p, 36, w, 40); p += w + 2 + (s % 3); } text('OM-07 / ELITE', 14, 86, '#17181a', '700'); });
  cell(6, () => { x.fillStyle = '#f0c020'; x.beginPath(); x.moveTo(76, 6); x.lineTo(30, 72); x.lineTo(60, 72); x.lineTo(48, 122); x.lineTo(98, 52); x.lineTo(66, 52); x.closePath(); x.fill(); });
  cell(7, () => { x.strokeStyle = '#e8b414'; x.lineWidth = 6; x.strokeRect(6, 40, 116, 48); text('PERIGO', 32, 65, '#e8b414'); });
  cell(8, () => { x.fillStyle = W; for (let k = 0; k < 3; k++) x.fillRect(22 + k * 32, 10, 18, 108); });
  cell(9, () => { x.fillStyle = W; x.beginPath(); x.arc(64, 54, 40, 0, 7); x.fill(); x.fillRect(42, 80, 44, 28); x.fillStyle = '#17181a'; x.beginPath(); x.arc(48, 56, 11, 0, 7); x.arc(80, 56, 11, 0, 7); x.fill(); for (let k = 0; k < 3; k++) x.fillRect(50 + k * 12, 90, 3, 18); x.beginPath(); x.moveTo(64, 66); x.lineTo(58, 78); x.lineTo(70, 78); x.fill(); });
  cell(10, () => { x.fillStyle = W; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 24 : 56; x.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } x.fill(); });
  cell(11, () => { x.fillStyle = '#1c1d1a'; x.fillRect(4, 40, 120, 48); text('ELITE 07', 27, 65); });
  cell(12, () => { x.fillStyle = '#ffb020'; x.beginPath(); x.moveTo(64, 6); x.bezierCurveTo(70, 40, 108, 56, 96, 92); x.bezierCurveTo(90, 118, 38, 122, 30, 92); x.bezierCurveTo(24, 66, 46, 60, 50, 38); x.bezierCurveTo(58, 46, 64, 30, 64, 6); x.fill(); x.fillStyle = '#c8280e'; x.beginPath(); x.moveTo(64, 56); x.bezierCurveTo(82, 78, 84, 106, 64, 110); x.bezierCurveTo(44, 106, 48, 78, 64, 56); x.fill(); });
  cell(13, () => { x.fillStyle = '#7ef0e4'; x.beginPath(); x.arc(60, 64, 46, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(82, 54, 40, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; });
  cell(14, () => { x.fillStyle = '#3a2a18'; x.beginPath(); x.arc(64, 64, 26, 0, 7); x.fill(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.save(); x.translate(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.rotate(a); x.fillRect(-12, -4, 24, 8); x.restore(); } });
  cell(15, () => { x.strokeStyle = '#7ffff0'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 44, 0.6, 5.4); x.stroke(); x.beginPath(); x.arc(64, 64, 26, 3.4, 8.6); x.stroke(); x.fillStyle = '#7ffff0'; x.beginPath(); x.arc(64, 64, 9, 0, 7); x.fill(); });
  // desgaste: some um pouco da tinta do adesivo
  const im = x.getImageData(0, 0, N, N), a = im.data, q = rng(5); for (let k = 0; k < 700; k++) { const px = q() * N | 0, py = q() * N | 0, R = 1 + q() * 3 | 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = px + i, Y = py + j; if (X >= 0 && Y >= 0 && X < N && Y < N && i * i + j * j <= R * R) a[(Y * N + X) * 4 + 3] *= 0.15; } } x.putImageData(im, 0, 0);
  ATLAS = new THREE.CanvasTexture(cv); ATLAS.colorSpace = THREE.SRGBColorSpace; ATLAS.anisotropy = 4; ATLAS.flipY = false; ATLAS.needsUpdate = true; return ATLAS;
}
