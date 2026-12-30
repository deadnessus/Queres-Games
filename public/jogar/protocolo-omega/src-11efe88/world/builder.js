// Construtor do mundo: transforma a planta da cidade (layout.js) em malhas, colisores, navegação e minimapa.
import * as THREE from 'three';
import { TEX } from '../gfx/textures.js';
import { RNG, clamp, smooth, fbm } from '../core/utils.js';
import { share } from '../gfx/mem.js';
import { seabedY } from './layout.js';
import { MAP, blockCenter, blockOf, districtKey, DISTRICTS, POI, CRATER_R, terrainH, terrainG, inMount, MOUNT, HOLES, holeAt, SERRA, MOVE, isWild, roadX } from './layout.js';
// retângulo menos os buracos do chão (descida do metrô): devolve os pedaços que sobram
function cutRect(x0, z0, x1, z1) {
  const h = HOLES.find((q) => q.x0 < x1 && q.x1 > x0 && q.z0 < z1 && q.z1 > z0); if (!h) return [[x0, z0, x1, z1]];
  const a = Math.max(x0, h.x0), b = Math.min(x1, h.x1), c = Math.max(z0, h.z0), d = Math.min(z1, h.z1); const out = [];
  if (c > z0) out.push([x0, z0, x1, c]); if (d < z1) out.push([x0, d, x1, z1]); if (a > x0) out.push([x0, c, a, d]); if (b < x1) out.push([b, c, x1, d]); return out;
}
import { Buckets, box, cyl, sphere, plane, prep, xform, merge } from './geom.js';
import { Detail } from './detail.js';
import { noAO } from '../gfx/post.js';
import { enrich, LOOK, TRACE } from '../gfx/look.js';
import { Collision, NavGrid } from './collision.js';
import { roundBuilding, wantsRound } from './round.js';
import { Windows } from './windows.js';
import { buildProp, buildContainer } from './props.js';
import { addWind } from '../gfx/wind.js';
import { buildSerra } from './serra.js';
import { buildLeste } from './leste.js';

// ---------- água: mapa de ondinhas (normal) e material com ondas, cor por profundidade e espuma ----------
function waveNormalTex() {
  const S = 256, h = new Float32Array(S * S); const r = new RNG(77);
  const waves = []; for (let k = 0; k < 22; k++) waves.push([Math.round(r.range(1, 7)) * (r.chance(0.5) ? 1 : -1), Math.round(r.range(1, 7)) * (r.chance(0.5) ? 1 : -1), r.range(0, 6.28), 1 / (1 + k * 0.35)]);
  // ondinhas: várias ondas em direções diferentes + ruído (para não ficar um padrão repetido)
  const nz = new Float32Array(32 * 32); for (let i = 0; i < nz.length; i++) nz[i] = r.range(-1, 1);
  const vn = (x, y, f) => { const X = x / S * f, Y = y / S * f, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0; const at = (i, j) => nz[((j % f + f) % f) * 32 + ((i % f + f) % f)]; const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0; for (const [a, b, ph, w] of waves) v += Math.sin((a * x + b * y) / S * Math.PI * 2 + ph + vn(x, y, 4) * 2.5) * w; h[y * S + x] = v * 0.6 + vn(x, y, 8) * 1.2 + vn(x, y, 16) * 0.6 + vn(x, y, 32) * 0.3; }
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); const im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S], dy = h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x];
    let nx = -dx * 0.9, ny = -dy * 0.9, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const i = (y * S + x) * 4; im.data[i] = (nx * 0.5 + 0.5) * 255; im.data[i + 1] = (ny * 0.5 + 0.5) * 255; im.data[i + 2] = (nz * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
}
export function waterMat(o) {
  const u = { uTime: { value: 0 }, uAmp: { value: o.amp }, uDeep: { value: new THREE.Color(o.deep) }, uShallow: { value: new THREE.Color(o.shallow) }, uFoamZ: { value: o.foamZ } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, normalMap: o.nrm, normalScale: new THREE.Vector2(o.ns, o.ns), transparent: true, opacity: o.op, envMapIntensity: 1.35, side: THREE.DoubleSide, ior: 1.33, specularIntensity: 1, depthWrite: o.dw !== false });
  m.userData.u = u; m.customProgramCacheKey = () => 'agua' + o.amp + (o.dw === false ? 'p' : 'm');
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    const W = 'sin(P.x*0.11 + uTime*1.1)*0.5 + sin(P.z*0.17 - uTime*1.4)*0.35 + sin((P.x + P.z)*0.31 + uTime*2.0)*0.15';
    sh.vertexShader = 'uniform float uTime; uniform float uAmp; varying vec3 vWPos; varying float vWave;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { vec3 P = (modelMatrix * vec4(position, 1.0)).xyz;
          float dx = (cos(P.x*0.11 + uTime*1.1)*0.055 + cos((P.x + P.z)*0.31 + uTime*2.0)*0.0465) * uAmp;
          float dz = (cos(P.z*0.17 - uTime*1.4)*0.0595 + cos((P.x + P.z)*0.31 + uTime*2.0)*0.0465) * uAmp;
          if (uAmp > 0.0) objectNormal = normalize(vec3(-dx, 1.0, -dz)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 P = (modelMatrix * vec4(position, 1.0)).xyz; vWave = ${W}; transformed.y += vWave * uAmp; }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    for (const k of ['tPrev', 'tDep', 'uPV', 'uSSR']) sh.uniforms[k] = LOOK[k];
    sh.fragmentShader = TRACE + 'uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uFoamZ; varying vec3 vWPos; varying float vWave;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float dpt = clamp((vWPos.z - uFoamZ) / 140.0, 0.0, 1.0); if (uFoamZ < -1e5) dpt = 0.5;
          vec3 wc = mix(uShallow, uDeep, sqrt(dpt));
          wc += uShallow * clamp(vWave, 0.0, 1.0) * 0.18; // crista da onda mais clara
          float fz = uFoamZ > -1e5 ? smoothstep(3.2, 0.2, vWPos.z - uFoamZ) : 0.0;
          float nz = sin(vWPos.x * 1.7 + uTime * 1.3) * sin(vWPos.x * 0.53 - uTime * 0.7 + vWPos.z * 2.1);
          fz *= 0.55 + 0.45 * nz; diffuseColor.rgb = mix(wc, vec3(0.86, 0.9, 0.9), clamp(fz, 0.0, 0.85)); diffuseColor.a = mix(diffuseColor.a, 1.0, fz); }`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        #ifdef USE_ENVMAP
        if (uSSR > 1.5 && cameraPosition.y > vWPos.y) { vec4 lkR = lkTrace(vWPos, reflect(-geometryViewDir, normal) * mat3(viewMatrix)); radiance = mix(radiance, lkR.rgb, lkR.a * 0.9); }
        #endif`)
      .replace('#include <opaque_fragment>', `if (cameraPosition.y < vWPos.y) { // vista de baixo: superfície prateada-esverdeada, sem refletir o céu
          vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); vec3 nn = normalize(mix(fn * sign(dot(fn, normal)), normal, 0.3));
          float cv = abs(dot(normalize(vViewPosition), nn)); float win = smoothstep(0.55, 0.9, cv); // janela de luz em cima; nos lados reflete o fundo escuro
          outgoingLight = mix(vec3(0.02, 0.11, 0.13), vec3(0.3, 0.6, 0.6), win) * (0.9 + 0.2 * clamp(vWave * 0.5 + 0.5, 0.0, 1.0)); diffuseColor.a = 0.96; }
        #include <opaque_fragment>`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', `vec3 nA = texture2D(normalMap, vWPos.xz * 0.045 + vec2(uTime * 0.016, uTime * 0.010)).xyz * 2.0 - 1.0;
        vec3 nB = texture2D(normalMap, vWPos.xz * 0.11 + vec2(-uTime * 0.022, uTime * 0.017)).xyz * 2.0 - 1.0;
        vec3 nC = texture2D(normalMap, vWPos.xz * 0.37 + vec2(uTime * 0.045, -uTime * 0.035)).xyz * 2.0 - 1.0;
        vec3 mapN = normalize(vec3(nA.xy + nB.xy * 0.8 + nC.xy * 0.45, nA.z * nB.z));`);
  };
  return m;
}
export const GROUND = 4, FLOOR = 3.2, LOT_Y = 0.15;
const sc3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const WT = 0.35;
const inCrater = (x, z) => Math.hypot(x, z) < CRATER_R;
const snapH = (h, H) => (h >= H - 0.01 ? H : Math.min(H, GROUND + Math.max(0, Math.round((h - GROUND) / FLOOR)) * FLOOR));

// ---------- Acumulador de geometria (quads em coordenadas de mundo) ----------
export class GB {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  // Parede vertical de A até B (vista de fora: A à esquerda). Normal aponta para fora.
  quad(ax, az, bx, bz, y0, y1, u0, u1, v0, v1, c0, c1 = c0) {
    const i = this.count; const dx = bx - ax, dz = bz - az; const L = Math.hypot(dx, dz) || 1; const nx = -dz / L, nz = dx / L;
    this.p.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az);
    this.n.push(nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz);
    this.u.push(u0, v0, u1, v0, u1, v1, u0, v1);
    this.c.push(c0[0], c0[1], c0[2], c0[0], c0[1], c0[2], c1[0], c1[1], c1[2], c1[0], c1[1], c1[2]);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  hquad(x0, z0, x1, z1, y, uvm, col, down = false, cf = null) {
    const i = this.count; const ny = down ? -1 : 1;
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) {
      this.p.push(x, y, z); this.n.push(0, ny, 0); this.u.push(x * uvm, z * uvm);
      const c = cf ? cf(x, z) : col; this.c.push(c[0], c[1], c[2]);
    }
    if (down) this.i.push(i, i + 2, i + 1, i, i + 3, i + 2); else this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  hquadUV(x0, z0, x1, z1, y, uv, col) {
    const i = this.count; let k = 0;
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) { this.p.push(x, y, z); this.n.push(0, 1, 0); this.u.push(uv[k++], uv[k++]); this.c.push(col[0], col[1], col[2]); }
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // Quadrilátero plano qualquer; a ordem é corrigida para a normal apontar para "want".
  face(pts, want, col, uvm = 0.25) {
    let [a, b, c, d] = pts;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * want[0] + ny * want[1] + nz * want[2] < 0) { const t = b; b = d; d = t; nx = -nx; ny = -ny; nz = -nz; }
    const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const i = this.count; const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    for (const p of [a, b, c, d]) {
      this.p.push(p[0], p[1], p[2]); this.n.push(nx, ny, nz);
      if (ay >= ax && ay >= az) this.u.push(p[0] * uvm, p[2] * uvm); else if (ax >= az) this.u.push(p[2] * uvm, p[1] * uvm); else this.u.push(p[0] * uvm, p[1] * uvm);
      this.c.push(col[0], col[1], col[2]);
    }
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  box(x0, y0, z0, x1, y1, z1, uvm, col) {
    this.quad(x1, z0, x0, z0, y0, y1, -x1 * uvm, -x0 * uvm, y0 * uvm, y1 * uvm, col);
    this.quad(x0, z0, x0, z1, y0, y1, z0 * uvm, z1 * uvm, y0 * uvm, y1 * uvm, col);
    this.quad(x0, z1, x1, z1, y0, y1, x0 * uvm, x1 * uvm, y0 * uvm, y1 * uvm, col);
    this.quad(x1, z1, x1, z0, y0, y1, -z1 * uvm, -z0 * uvm, y0 * uvm, y1 * uvm, col);
    this.hquad(x0, z0, x1, z1, y1, uvm, col);
  }
  addGeo(g) {
    if (!g) return;
    const base = this.count, a = g.attributes;
    const P = a.position.array, N = a.normal.array, U = a.uv.array, C = a.color.array;
    for (let k = 0; k < P.length; k++) { this.p.push(P[k]); this.n.push(N[k]); this.c.push(C[k]); }
    for (let k = 0; k < U.length; k++) this.u.push(U[k]);
    const I = g.index.array; for (let k = 0; k < I.length; k++) this.i.push(I[k] + base);
  }
  geo() {
    if (!this.i.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
}
function planarUV(g, s = 0.25) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let k = 0; k < p.count; k++) {
    const ax = Math.abs(n.getX(k)), ay = Math.abs(n.getY(k)), az = Math.abs(n.getZ(k));
    if (ay >= ax && ay >= az) uv.setXY(k, p.getX(k) * s, p.getZ(k) * s); else if (ax >= az) uv.setXY(k, p.getZ(k) * s, p.getY(k) * s); else uv.setXY(k, p.getX(k) * s, p.getY(k) * s);
  }
  return g;
}

// ---------- Materiais ----------
function chainTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.strokeStyle = '#fff'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SIGN_LIST = [
  ['METRÔ', '#1b3f7a', '#ffffff'], ['BUNKER 7', '#3b3f2a', '#ffd23f'], ['TORRE DE RÁDIO', '#5a1a14', '#ffffff'], ['HOSPITAL SANTA LUZ', '#efefe9', '#c8231b'],
  ['DELEGACIA', '#163a6e', '#ffffff'], ['FARMÁCIA', '#1d6b3a', '#ffffff'], ['ESCOLA MUNICIPAL', '#7a3b16', '#ffffff'], ['ELETRÔNICOS', '#16161a', '#45f0c8'],
  ['QG — BASE DELTA', '#2f3a24', '#e8e2c8'], ['ARSENAL', '#2f3a24', '#ffd23f'], ['ALOJAMENTO', '#2f3a24', '#e8e2c8'], ['ESTAÇÃO AURORA', '#1b3f7a', '#ffffff'],
  ['CLUBE ATLÂNTICO', '#15507a', '#ffffff'], ['CLUBE PRIMAVERA', '#2f6a2c', '#fff6d0'], ['CLUBE DO SOL', '#c86a12', '#ffffff'], ['FÊNIX', '#d8d8d2', '#c0571a'], ['BAÚ', '#3a2a1a', '#e8d8b0'],
];
function signAtlas() {
  const W = 1024, RH = 80; const c = document.createElement('canvas'); c.width = W; c.height = 2048; const x = c.getContext('2d');
  const info = {}; const rng = new RNG(31);
  x.fillStyle = '#222'; x.fillRect(0, 0, W, 2048);
  SIGN_LIST.forEach(([text, bg, fg], r) => {
    x.font = '900 52px "Arial Black", Impact, "Chakra Petch", sans-serif';
    const tw = Math.min(W - 40, x.measureText(text).width + 70);
    const x0 = Math.round((W - tw) / 2), y0 = r * RH + 6, h = RH - 12;
    x.fillStyle = bg; x.fillRect(x0, y0, tw, h);
    x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 5; x.strokeRect(x0 + 3, y0 + 3, tw - 6, h - 6);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y0 + h / 2 + 3);
    for (let k = 0; k < 50; k++) { x.fillStyle = `rgba(20,16,12,${rng.range(0.05, 0.4)})`; x.beginPath(); x.arc(x0 + rng.range(0, tw), y0 + rng.range(0, h), rng.range(2, 16), 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(10,10,10,.7)'; x.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) { x.beginPath(); let px = x0 + rng.range(0, tw), py = y0; x.moveTo(px, py); for (let s = 0; s < 6; s++) { px += rng.range(-12, 12); py += h / 6; x.lineTo(px, py); } x.stroke(); }
    info[text] = { u0: x0 / W, u1: (x0 + tw) / W, v0: 1 - (y0 + h) / 2048, v1: 1 - y0 / 2048, aspect: tw / h };
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, info };
}
// folhas: a luz do sol atravessa (ficam acesas contra a luz) e não somem de longe
function leafLight(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);').replace('#include <alphatest_fragment>', `{ float lod = 0.0;
      #ifdef USE_MAP
        vec2 dq = fwidth(vMapUv) * 512.0; lod = max(0.0, log2(max(max(dq.x, dq.y), 1.0)));
      #endif
      diffuseColor.a *= 1.0 + lod * 0.28; }
      #include <alphatest_fragment>`).replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
        { float back = pow(clamp(dot(normalize(vViewPosition), -directionalLights[0].direction), 0.0, 1.0), 2.0); outgoingLight += diffuseColor.rgb * directionalLights[0].color * (0.05 + back * 0.3) * vec3(1.05, 1.1, 0.6); }
      #endif
      { float lg = dot(outgoingLight, vec3(0.3, 0.6, 0.1)); outgoingLight = mix(vec3(lg), outgoingLight, 0.86) * vec3(1.05, 0.98, 0.92) / (1.0 + lg * 0.9); } // verde menos forte, mais natural
      #if 0
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'folha';
}
export function makeMaterials(q) {
  const std = (o) => {
    if (q === 0) { const { roughness, metalness, roughnessMap, metalnessMap, normalMap, normalScale, envMapIntensity, ...rest } = o; return new THREE.MeshLambertMaterial(rest); }
    return new THREE.MeshStandardMaterial(o);
  };
  const N = (t, s = 1) => (q >= 1 && t ? { normalMap: t, normalScale: new THREE.Vector2(s, s) } : {});
  const M = {};
  M.concrete = std({ map: TEX.concrete, ...N(TEX.concreteN, 1), roughness: 0.95, metalness: 0, vertexColors: true });
  TEX.facades.forEach((f, k) => {
    M['facade' + k] = std({ map: f.map, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 0.3, ...N(f.normal, 1), roughnessMap: f.rough, metalnessMap: f.rough, roughness: 1, metalness: 1, envMapIntensity: 1.5, vertexColors: true });
  });
  M.storefront = std({ map: TEX.storefront, roughnessMap: TEX.storefrontR, metalnessMap: TEX.storefrontR, roughness: 1, metalness: 1, envMapIntensity: 1.4, vertexColors: true });
  M.road = std({ map: TEX.road, ...N(TEX.roadN, 1), roughness: 0.92, vertexColors: true });
  M.asphalt = std({ map: TEX.asphalt, ...N(TEX.asphaltN, 1), roughness: 0.92, vertexColors: true });
  M.sidewalk = std({ map: TEX.sidewalk, ...N(TEX.sidewalkN, 1), roughness: 0.9, vertexColors: true });
  M.plaza = std({ map: TEX.plaza, ...N(TEX.plazaN, 1), roughness: 0.82, vertexColors: true });
  M.granule = std({ map: TEX.granule, ...N(TEX.granuleN, 1), roughness: 0.95, vertexColors: true }); // pedrinhas coloridas do parquinho
  M.paint = std({ map: TEX.paint, roughness: 0.42, metalness: 0.08, vertexColors: true });
  M.paint2 = std({ map: TEX.paint, roughness: 0.42, metalness: 0.08, vertexColors: true, side: THREE.DoubleSide });
  M.chrome = std({ map: TEX.paint, roughness: 0.28, metalness: 0.85, vertexColors: true, envMapIntensity: 1.3 });
  M.sand = std({ map: TEX.dirt, ...N(TEX.dirtN, 1.2), roughness: 1, vertexColors: true });
  M.trash = std({ map: TEX.trash, roughness: 0.7, vertexColors: true, side: THREE.DoubleSide });
  M.tin = std({ map: TEX.trash, roughness: 0.3, metalness: 0.75, vertexColors: true, side: THREE.DoubleSide });
  M.bottle = std({ color: 0xffffff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.62, vertexColors: true, envMapIntensity: 1.6 });
  M.bag = std({ map: TEX.trash, roughness: 0.26, metalness: 0.05, vertexColors: true, envMapIntensity: 1.3 });
  M.woodend = std({ map: TEX.woodEnd, roughness: 0.9, vertexColors: true });
  M.dirt = std({ map: TEX.dirt, ...N(TEX.dirtN, 1), roughness: 1, vertexColors: true });
  M.grass = std({ map: TEX.grass, ...N(TEX.dirtN, 0.6), roughness: 1, vertexColors: true });
  M.scorched = std({ map: TEX.scorched, ...N(TEX.dirtN, 0.9), roughness: 1, vertexColors: true });
  M.metal = std({ map: TEX.burned, color: new THREE.Color(1.45, 1.45, 1.45), roughness: 0.55, metalness: 0.25, vertexColors: true });
  M.wood = std({ map: TEX.wood, ...N(TEX.woodN, 1), roughness: 0.85, vertexColors: true });
  M.corr = std({ map: TEX.corrugated, ...N(TEX.corrugatedN, 1), roughness: 0.6, metalness: 0.3, vertexColors: true });
  M.mil = std({ map: TEX.military, roughness: 0.8, vertexColors: true });
  M.fabric = std({ map: TEX.fabric, roughness: 1, vertexColors: true, side: THREE.DoubleSide });
  M.bark = std({ map: TEX.bark, ...N(TEX.barkN, 1.2), roughness: 1, vertexColors: true });
  M.leaf = std({ roughness: 0.9, vertexColors: true, side: THREE.DoubleSide });
  M.foliage = std({ map: TEX.leaves, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82, vertexColors: true }); // cartões de folhas
  M.flower = std({ map: TEX.flowers, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true });
  M.needle = std({ map: TEX.needles, alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.85, vertexColors: true });
  for (const m of [M.foliage, M.flower, M.needle]) { leafLight(m); addWind(m, 'world', { windK: 0.17, pushK: 0.95, hRef: 6, y0: 1.5 }); } M.leaf.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; M.leaf.customProgramCacheKey = () => 'mato'; addWind(M.leaf, 'world', { windK: 0.11, pushK: 0.4, hRef: 6, y0: 1.5 }); if (q >= 1) for (const m of [M.leaf, M.foliage, M.flower, M.needle]) noAO(m);
  M.plain = std({ roughness: 0.75, vertexColors: true });
  M.brick = std({ map: TEX.brick, ...N(TEX.brickN, 1), roughness: 0.92, vertexColors: true }); // tijolo à vista
  M.plaster = std({ map: TEX.plaster, ...N(TEX.plasterN, 0.8), roughness: 0.9, vertexColors: true }); // reboco pintado
  M.rooftile = std({ map: TEX.rooftile, ...N(TEX.rooftileN, 1), roughness: 0.78, vertexColors: true }); // telha de barro
  M.shard = std({ color: 0xbfd8e0, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.42, vertexColors: true, side: THREE.DoubleSide, depthWrite: false }); // cacos de vidro
  M.carpaint = std({ roughness: 0.32, metalness: 0.45, vertexColors: true }); // pintura de carro, brilhante
  M.carglass = std({ roughness: 0.06, metalness: 0.6, vertexColors: true });
  { // azulejo de metrô, inteiro (sem rachaduras): placas claras com rejunte
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8f8b82'; x.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const ox = (r % 2) * 32, v = 222 + Math.floor(Math.random() * 22), w = Math.floor(Math.random() * 6);
      const g = x.createLinearGradient(0, r * 32, 0, r * 32 + 32); g.addColorStop(0, `rgb(${v + 8},${v + 8},${v + 4 - w})`); g.addColorStop(1, `rgb(${v - 10},${v - 10},${v - 14 - w})`); x.fillStyle = g; x.fillRect(k * 64 + ox + 2, r * 32 + 2, 60, 28); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    M.tile = std({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.3, metalness: 0, vertexColors: true });
  }
  M.pool = q === 0 ? new THREE.MeshStandardMaterial({ color: 0x3f7f7a, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.72, depthWrite: false, envMapIntensity: 1.2, side: THREE.DoubleSide })
    : waterMat({ deep: 0x2f7d7a, shallow: 0x5fb3a8, amp: 0, op: 0.72, foamZ: -1e6, nrm: waveNormalTex(), ns: 0.35, dw: false });
  M.poolU = M.pool.userData.u;
  M.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.mesh = std({ map: chainTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4, color: 0x8a8c8e });
  M.alien = std({ map: TEX.alien, emissiveMap: TEX.alienE, emissive: 0x45f0c8, emissiveIntensity: 1.3, ...N(TEX.alienN, 1), roughness: 0.35, metalness: 0.2, vertexColors: true });
  M.crystalA = std({ color: 0x2de0c0, emissive: 0x18c8a8, emissiveIntensity: 1.7, roughness: 0.15, metalness: 0.1, flatShading: true, vertexColors: true });
  M.crystalB = std({ color: 0x9a5cff, emissive: 0x7a3cff, emissiveIntensity: 1.7, roughness: 0.15, metalness: 0.1, flatShading: true, vertexColors: true });
  M.hull = std({ map: TEX.hull, emissiveMap: TEX.hullE, emissive: 0x58ffe0, emissiveIntensity: 1.0, ...N(TEX.hullN, 1), roughness: 0.35, metalness: 0.6, vertexColors: true });
  LOOK.uNz.value = TEX.noise;
  if (q >= 1) { // detalhes realistas: manchas, sujeira, grãos, poeira e poças
    const E = (k, o) => M[k] && enrich(M[k], q < 2 ? { ...o, lite: 1 } : o); // na Média, uma versão mais leve
    E('road', { puddle: 1, macro: 0.7, micro: 0.5, ms: 2.3 }); E('asphalt', { puddle: 1, macro: 0.7, micro: 0.5, ms: 2.3 }); E('sidewalk', { puddle: 0.75, macro: 0.6, micro: 0.4 }); E('plaza', { puddle: 0.9, macro: 0.6, micro: 0.45 });
    E('concrete', { grime: 0.8, dust: 0.45, macro: 0.7, micro: 0.6, bump: 0.016 }); E('brick', { grime: 0.7, dust: 0.4, macro: 0.7, micro: 0.5 }); E('plaster', { grime: 0.8, macro: 0.55, micro: 0.4 }); E('rooftile', { dust: 0.5, macro: 0.7, micro: 0.5 });
    for (let k = 0; k < TEX.facades.length; k++) E('facade' + k, { grime: 0.75, macro: 0.5, micro: 0.35 }); E('storefront', { grime: 0.6, macro: 0.4, micro: 0.25 });
    E('dirt', { macro: 0.9, micro: 0.9, ms: 1.1, bump: 0.035 }); E('grass', { macro: 0.9, micro: 0.7, ms: 1.1, bump: 0.02 }); E('scorched', { puddle: 0.5, macro: 0.9, micro: 1.0, ms: 1.1, bump: 0.04 }); E('sand', { macro: 0.6, micro: 0.7, bump: 0.02 });
    if (q >= 2) { E('metal', { dust: 0.35, macro: 0.7, micro: 0.5 }); E('corr', { grime: 0.6, macro: 0.6, micro: 0.4 }); E('mil', { dust: 0.4, macro: 0.5, micro: 0.4 }); E('wood', { dust: 0.3, macro: 0.5, micro: 0.4 }); E('bark', { macro: 0.6, micro: 0.5 }); E('plain', { macro: 0.4, micro: 0.4 }); E('paint', { dust: 0.45, macro: 0.4, micro: 0.25 }); E('carpaint', { dust: 0.4, macro: 0.35, micro: 0.2 }); }
  }
  const wn = share(TEX.dirtN, 1, 1);
  const wv = waveNormalTex();
  M.water = q === 0 ? new THREE.MeshLambertMaterial({ color: 0x1b3a44, transparent: true, opacity: 0.9, side: THREE.DoubleSide }) : waterMat({ deep: 0x062430, shallow: 0x1d6670, amp: 0.22, op: 0.9, foamZ: MAP.COAST, nrm: wv, ns: 0.55 });
  M.waterU = M.water.userData.u;
  M.waterN = wn;
  const sa = signAtlas(); M.signInfo = sa.info;
  M.sign = std({ map: sa.tex, emissiveMap: sa.tex, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.6 });
  const D = (t, o = {}) => new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
  M.d_crater = D(TEX.crater); M.d_scorch = D(TEX.scorch); M.d_cross = D(TEX.crosswalk, { color: 0xb4b1a8 }); M.d_blood = D(TEX.blood); M.d_soot = D(TEX.soot); M.d_hole = D(TEX.hole); M.d_crack = D(TEX.crack);
  M.d_ichor = D(TEX.ichor, { emissive: 0x1fae90, emissiveMap: TEX.ichor, emissiveIntensity: 0.6 });
  M.d_creep = D(TEX.creep, { emissive: 0x2aa088, emissiveMap: TEX.creep, emissiveIntensity: 0.7 });
  return M;
}

// ---------- Interiores ----------
export const INTERIOR = {
  house: { floor: 'wood', furn: ['sofa', 'table', 'bed', 'shelf', 'debris'], cont: ['armario', 'gaveta', 'geladeira'], n: [2, 3], wall: [0.86, 0.8, 0.7] },
  apartment: { floor: 'wood', furn: ['sofa', 'table', 'bed', 'shelf', 'debris'], cont: ['armario', 'gaveta', 'geladeira', 'mochila'], n: [2, 4], wall: [0.82, 0.82, 0.76] },
  shop: { floor: 'tile', furn: ['shelf', 'shelf', 'counter', 'debris'], cont: ['caixa', 'gaveta', 'armario'], n: [2, 4], rows: true, wall: [0.85, 0.84, 0.8] },
  tower: { floor: 'tile', furn: ['desk', 'desk', 'desk', 'shelf', 'debris'], cont: ['arquivo', 'gaveta', 'arquivo', 'cofre'], n: [2, 4], wall: [0.8, 0.82, 0.84] },
  warehouse: { floor: 'concrete', furn: ['rack', 'rack', 'crates', 'debris'], cont: ['caixa', 'ferramentas', 'caixa'], n: [2, 4], rows: true, wall: [0.7, 0.7, 0.68] },
  military: { floor: 'concrete', furn: ['bunk', 'locker', 'table', 'crates'], cont: ['armario_armas', 'caixa_militar', 'armario'], n: [2, 3], tier: 2, wall: [0.74, 0.76, 0.66] },
  barracks: { floor: 'concrete', furn: ['bunk', 'bunk', 'locker', 'table'], cont: ['armario', 'armario_armas', 'caixa_militar', 'armario'], n: [3, 4], tier: 2, wall: [0.74, 0.76, 0.66] },
  armory: { floor: 'concrete', furn: ['rack', 'crates', 'table'], cont: ['armario_armas', 'armario_armas', 'caixa_militar', 'caixa_militar', 'armario_armas'], n: [5, 5], tier: 2, wall: [0.7, 0.72, 0.62] },
  hq: { floor: 'tile', furn: ['desk', 'desk', 'maptable', 'locker', 'debris'], cont: ['arquivo', 'caixa_militar', 'gaveta', 'armario'], n: [3, 3], tier: 1, special: 'qg', wall: [0.74, 0.76, 0.68] },
  hospital: { floor: 'tile', furn: ['hbed', 'hbed', 'hbed', 'debris'], cont: ['armario_medico', 'armario_medico', 'gaveta', 'armario_medico'], n: [3, 4], tier: 2, wall: [0.9, 0.92, 0.9] },
  pharmacy: { floor: 'tile', furn: ['shelf', 'shelf', 'counter'], cont: ['armario_medico', 'gaveta'], n: [2, 2], tier: 2, special: 'remedios', rows: true, wall: [0.86, 0.9, 0.86] },
  police: { floor: 'tile', furn: ['desk', 'desk', 'cell', 'shelf'], cont: ['armario_armas', 'arquivo', 'gaveta', 'cofre'], n: [3, 4], tier: 2, special: 'peca1', wall: [0.8, 0.83, 0.88] },
  electronics: { floor: 'tile', furn: ['tvshelf', 'tvshelf', 'counter', 'debris'], cont: ['caixa', 'gaveta', 'caixa'], n: [2, 3], special: 'peca2', rows: true, wall: [0.84, 0.84, 0.84] },
  school: { floor: 'wood', furn: ['sdesks', 'sdesks', 'shelf', 'debris'], cont: ['armario', 'gaveta', 'mochila', 'armario'], n: [3, 4], wall: [0.9, 0.84, 0.7] },
  // tipos novos: cada prédio sorteia um destes pelo próprio número, então o mapa não muda de lugar
  restaurant: { floor: 'tile', furn: ['table', 'table', 'table', 'counter', 'debris'], cont: ['geladeira', 'gaveta', 'armario', 'geladeira'], n: [2, 4], wall: [0.88, 0.8, 0.7] },
  bar: { floor: 'wood', furn: ['counter', 'table', 'sofa', 'table', 'debris'], cont: ['geladeira', 'caixa', 'gaveta'], n: [2, 3], wall: [0.55, 0.42, 0.34] },
  library: { floor: 'wood', furn: ['shelf', 'shelf', 'shelf', 'desk', 'debris'], cont: ['arquivo', 'gaveta', 'mochila'], n: [2, 3], rows: true, wall: [0.8, 0.74, 0.62] },
  gym: { floor: 'concrete', furn: ['rack', 'locker', 'locker', 'table', 'debris'], cont: ['armario', 'mochila', 'armario'], n: [2, 4], wall: [0.78, 0.8, 0.82] },
  garage: { floor: 'concrete', furn: ['rack', 'crates', 'debris', 'table'], cont: ['ferramentas', 'caixa', 'ferramentas'], n: [2, 3], wall: [0.66, 0.66, 0.64] },
  club: { floor: 'tile', furn: ['counter', 'table', 'sofa', 'locker', 'locker'], cont: ['geladeira', 'armario', 'mochila', 'gaveta'], n: [3, 4], wall: [0.86, 0.9, 0.92] },
};
const ROOMS = { shop: ['shop', 'shop', 'restaurant', 'bar', 'library', 'gym'], tower: ['tower', 'tower', 'library', 'gym', 'tower'], house: ['house', 'house', 'house', 'garage'], apartment: ['apartment', 'apartment', 'apartment', 'restaurant'], warehouse: ['warehouse', 'warehouse', 'garage'] };
export function roomOf(b) { if (b.room) return b.room; const o = ROOMS[b.kind]; return o ? o[(b.seed || 0) % o.length] : b.kind; }
const SPECIAL_CONT = {
  qg: { type: 'armario_armas', name: 'Armário do QG', tier: 1 },
  remedios: { type: 'remedios', name: 'Estoque da farmácia', tier: 2 },
  peca1: { type: 'armario', name: 'Armário de evidências', tier: 2 },
  peca2: { type: 'caixa', name: 'Caixa de peças eletrônicas', tier: 2 },
};
const KIND_SIGN = { hospital: 'HOSPITAL SANTA LUZ', police: 'DELEGACIA', pharmacy: 'FARMÁCIA', school: 'ESCOLA MUNICIPAL', electronics: 'ELETRÔNICOS', hq: 'QG — BASE DELTA', armory: 'ARSENAL', barracks: 'ALOJAMENTO' };
const GROUND_DECOR = new Set(['bones', 'litter', 'weeds', 'lounger', 'umbrella']);
const KEEP_TYPES = new Set(['tree', 'car', 'van', 'bus', 'truck', 'container', 'rubble', 'barrels', 'forklift', 'tank', 'chimney', 'bench', 'streetlight', 'policeCar', 'ambulance', 'tankWreck', 'apc']);

const WOOD = [0.55, 0.42, 0.3], STEEL = [0.42, 0.43, 0.45], DARK = [0.08, 0.08, 0.09];
export const FURN = {
  desk(r) {
    const p = [['wood', box(1.5, 0.05, 0.75, 0, 0.72, 0, 0, WOOD, 0.5)], ['metal', box(0.05, 0.72, 0.7, -0.7, 0, 0, 0, STEEL, 0.5)], ['metal', box(0.05, 0.72, 0.7, 0.7, 0, 0, 0, STEEL, 0.5)], ['metal', box(1.4, 0.45, 0.03, 0, 0.25, -0.34, 0, STEEL, 0.5)]];
    if (r.chance(0.6)) p.push(['plain', box(0.55, 0.34, 0.05, 0, 0.8, -0.2, r.range(-0.2, 0.2), DARK, 1)], ['plain', box(0.12, 0.08, 0.12, 0, 0.77, -0.2, 0, DARK, 1)]);
    if (r.chance(0.7)) { const cx = r.range(-0.3, 0.3); if (r.chance(0.3)) p.push(['plain', box(0.46, 0.5, 0.46, cx, 0, 0.9, r.range(0, 3), [0.15, 0.16, 0.2], 1, { rx: 1.45 })]); else p.push(['plain', box(0.46, 0.06, 0.46, cx, 0.45, 0.6, 0, [0.15, 0.16, 0.2], 1)], ['plain', box(0.46, 0.5, 0.06, cx, 0.5, 0.82, 0, [0.15, 0.16, 0.2], 1)], ['metal', box(0.05, 0.45, 0.05, cx, 0, 0.6, 0, STEEL, 1)]); }
    return { p, hx: 0.78, hz: 0.42, h: 0.8 };
  },
  shelf(r, tv = false) {
    const p = []; const c = tv ? [0.25, 0.25, 0.27] : STEEL;
    for (const sx of [-0.95, 0.95]) for (const sz of [-0.22, 0.22]) p.push(['metal', box(0.05, 1.9, 0.05, sx, 0, sz, 0, c, 0.5)]);
    for (const y of [0.1, 0.62, 1.14, 1.66]) {
      p.push(['metal', box(2.0, 0.03, 0.5, 0, y, 0, 0, c, 0.5)]);
      let x = -0.85;
      while (x < 0.8) {
        const w = tv ? r.range(0.5, 0.7) : r.range(0.2, 0.45);
        if (r.chance(tv ? 0.6 : 0.55)) p.push(['plain', box(w * 0.9, tv ? r.range(0.3, 0.42) : r.range(0.15, 0.38), tv ? 0.12 : r.range(0.2, 0.4), x + w / 2, y + 0.03, tv ? -0.05 : 0, r.range(-0.15, 0.15), tv ? DARK : r.pick([[0.7, 0.2, 0.15], [0.2, 0.4, 0.7], [0.8, 0.7, 0.3], [0.85, 0.85, 0.8], [0.3, 0.55, 0.3]]), 1)]);
        x += w + 0.05;
      }
    }
    return { p, hx: 1.0, hz: 0.27, h: 1.9 };
  },
  tvshelf(r) { return FURN.shelf(r, true); },
  counter(r) {
    const p = [['wood', box(3.0, 1.0, 0.7, 0, 0, 0, 0, [0.5, 0.4, 0.32], 0.5)], ['plain', box(3.1, 0.05, 0.8, 0, 1.0, 0, 0, [0.8, 0.78, 0.74], 1)]];
    if (r.chance(0.6)) p.push(['plain', box(0.45, 0.25, 0.4, r.range(-1, 1), 1.05, 0, 0.3, [0.2, 0.2, 0.22], 1)]);
    return { p, hx: 1.55, hz: 0.4, h: 1.05 };
  },
  bed(r) {
    const p = [['metal', box(2.0, 0.35, 0.95, 0, 0, 0, 0, STEEL, 0.5)], ['fabric', box(1.9, 0.18, 0.9, 0, 0.35, 0, 0, [0.82, 0.8, 0.74], 0.6)], ['fabric', box(0.4, 0.12, 0.6, -0.72, 0.53, 0, 0, [0.9, 0.9, 0.88], 0.6)]];
    if (r.chance(0.5)) p.push(['fabric', box(1.2, 0.05, 0.95, 0.3, 0.53, 0.05, 0.1, r.pick([[0.4, 0.2, 0.2], [0.2, 0.3, 0.5], [0.4, 0.42, 0.3]]), 0.6)]);
    return { p, hx: 1.0, hz: 0.5, h: 0.6 };
  },
  hbed(r) {
    const f = FURN.bed(r);
    f.p.push(['metal', box(0.6, 0.5, 0.9, -0.7, 0.5, 0, 0, [0.85, 0.85, 0.85], 0.5, { rz: -0.5 })], ['metal', cyl(0.02, 0.02, 1.9, 5, 0.9, 0, 0.6, STEEL, 1)], ['plain', box(0.15, 0.25, 0.08, 0.9, 1.6, 0.6, 0, [0.7, 0.8, 0.9], 1)]);
    return f;
  },
  sofa(r) {
    const c = r.pick([[0.45, 0.25, 0.2], [0.25, 0.32, 0.45], [0.4, 0.38, 0.3], [0.3, 0.4, 0.3]]);
    return { p: [['fabric', box(2.0, 0.42, 0.9, 0, 0, 0, 0, c, 0.6)], ['fabric', box(2.0, 0.5, 0.22, 0, 0.42, -0.34, 0, c, 0.6)], ['fabric', box(0.2, 0.25, 0.9, -0.9, 0.42, 0, 0, c, 0.6)], ['fabric', box(0.2, 0.25, 0.9, 0.9, 0.42, 0, 0, c, 0.6)]], hx: 1.0, hz: 0.47, h: 0.92 };
  },
  table(r) {
    const p = [['wood', box(1.6, 0.05, 0.9, 0, 0.72, 0, 0, WOOD, 0.5)]];
    for (const sx of [-0.72, 0.72]) for (const sz of [-0.38, 0.38]) p.push(['wood', box(0.06, 0.72, 0.06, sx, 0, sz, 0, WOOD, 0.5)]);
    for (const [cx, cz, ry] of [[-0.4, 0.7, 0], [0.4, -0.7, Math.PI]]) if (r.chance(0.75)) p.push(['wood', box(0.42, 0.05, 0.42, cx, 0.44, cz, ry, WOOD, 0.5)], ['wood', box(0.42, 0.45, 0.05, cx, 0.48, cz + (cz > 0 ? 0.2 : -0.2), ry, WOOD, 0.5)]);
    return { p, hx: 0.82, hz: 0.47, h: 0.78 };
  },
  maptable() {
    const p = [['wood', box(3.0, 0.9, 1.8, 0, 0, 0, 0, [0.35, 0.32, 0.25], 0.5)], ['glow', box(2.7, 0.02, 1.5, 0, 0.9, 0, 0, [0.15, 0.7, 0.55], 1)], ['plain', box(0.5, 0.4, 0.4, 1.0, 0.92, 0.5, 0.4, [0.25, 0.27, 0.22], 1)]];
    return { p, hx: 1.5, hz: 0.9, h: 0.95 };
  },
  rack(r) {
    const p = []; const up = [0.15, 0.3, 0.62], beam = [0.85, 0.45, 0.08];
    for (const sx of [-1.45, 1.45]) for (const sz of [-0.5, 0.5]) p.push(['metal', box(0.08, 3.4, 0.08, sx, 0, sz, 0, up, 0.5)]);
    for (const y of [1.2, 2.4]) { for (const sz of [-0.5, 0.5]) p.push(['metal', box(3.0, 0.1, 0.06, 0, y, sz, 0, beam, 0.5)]); p.push(['wood', box(2.9, 0.05, 1.0, 0, y + 0.1, 0, 0, [0.6, 0.5, 0.35], 0.5)]); }
    for (const y of [0, 1.25, 2.45]) for (const sx of [-0.8, 0.7]) if (r.chance(0.6)) { const s = r.range(0.6, 0.95); p.push(['wood', box(s * 1.2, s, s, sx, y + (y ? 0.1 : 0), 0, r.range(-0.2, 0.2), [0.8, 0.68, 0.5], 0.5)]); }
    return { p, hx: 1.5, hz: 0.56, h: 3.4 };
  },
  crates(r) {
    const p = []; const n = r.int(2, 4);
    for (let k = 0; k < n; k++) { const s = r.range(0.8, 1.15); p.push(['wood', box(s, s, s, (k % 2) * 1.1 - 0.5, k >= 2 ? 1.0 : 0, 0, r.range(-0.3, 0.3), [0.8, 0.68, 0.5], 0.5)]); }
    return { p, hx: 1.1, hz: 0.6, h: 1.0 };
  },
  bunk(r) {
    const p = [];
    for (const y of [0.25, 1.35]) p.push(['metal', box(2.0, 0.1, 0.9, 0, y, 0, 0, [0.32, 0.36, 0.28], 0.5)], ['fabric', box(1.9, 0.14, 0.85, 0, y + 0.1, 0, 0, [0.42, 0.45, 0.35], 0.6)]);
    for (const sx of [-0.98, 0.98]) for (const sz of [-0.43, 0.43]) p.push(['metal', box(0.05, 1.8, 0.05, sx, 0, sz, 0, [0.32, 0.36, 0.28], 0.5)]);
    if (r.chance(0.4)) p.push(['mil', box(0.7, 0.4, 0.5, 0, 0, 0.75, 0, [1, 1, 1], 0.6)]);
    return { p, hx: 1.0, hz: 0.48, h: 1.8 };
  },
  locker() {
    const p = []; const c = [0.42, 0.48, 0.4];
    for (let k = 0; k < 3; k++) p.push(['metal', box(0.6, 1.9, 0.5, -0.62 + k * 0.62, 0, 0, 0, c, 0.5)], ['plain', box(0.3, 0.1, 0.02, -0.62 + k * 0.62, 1.6, 0.26, 0, [0.15, 0.15, 0.15], 1)]);
    return { p, hx: 0.93, hz: 0.27, h: 1.9 };
  },
  cell() {
    const p = [];
    for (let k = 0; k < 13; k++) p.push(['metal', cyl(0.025, 0.025, 2.5, 5, -1.5 + k * 0.25, 0, 0, [0.3, 0.3, 0.32], 1)]);
    for (const y of [0.1, 1.2, 2.45]) p.push(['metal', box(3.05, 0.06, 0.06, 0, y, 0, 0, [0.3, 0.3, 0.32], 0.5)]);
    p.push(['plain', box(1.8, 0.4, 0.7, 0, 0, -1.0, 0, [0.5, 0.5, 0.48], 0.5)]);
    return { p, hx: 1.55, hz: 0.06, h: 2.5 };
  },
  sdesks(r) {
    const p = [];
    for (const dx of [-0.75, 0.75]) for (const dz of [-0.7, 0.7]) {
      if (r.chance(0.15)) continue;
      p.push(['wood', box(0.65, 0.04, 0.45, dx, 0.68, dz, 0, [0.62, 0.5, 0.35], 0.5)], ['metal', box(0.6, 0.66, 0.04, dx, 0, dz - 0.18, 0, STEEL, 0.5)], ['plain', box(0.36, 0.04, 0.36, dx, 0.4, dz + 0.42, 0, [0.25, 0.4, 0.6], 1)]);
    }
    return { p, hx: 1.15, hz: 1.0, h: 0.72 };
  },
  debris(r) {
    const p = [];
    for (let k = 0; k < r.int(4, 8); k++) p.push(['concrete', box(r.range(0.3, 1.1), r.range(0.1, 0.35), r.range(0.3, 0.9), r.range(-1, 1), 0, r.range(-1, 1), r.range(0, 6), [0.6, 0.58, 0.55], 0.25, { rx: r.range(-0.25, 0.25) })]);
    if (r.chance(0.5)) p.push(['concrete', box(2.2, 0.1, 1.4, 0, 0.3, 0, r.range(0, 6), [0.48, 0.47, 0.45], 0.25, { rz: r.range(0.3, 0.5) })]);
    return { p, hx: 0, hz: 0, h: 0 };
  },
};

export class World {
  constructor(scene, quality, effects, plan) {
    this.scene = scene; this.q = quality; this.fx = effects; this.plan = plan;
    this.group = new THREE.Group(); this.group.name = 'mundo'; scene.add(this.group);
    this.col = new Collision(1000, 16); this.nav = new NavGrid(MAP.HALF, 1); this.windows = new Windows(this);
    this.B = new Buckets(160, MAP.HALF); this.detail = new Detail(); this.group.add(this.detail.group);
    this.fires = plan.fires.slice(); this.columns = plan.columns.slice();
    this.containers = plan.containers; this.buildings = plan.buildings;
    this.enterable = []; this.interiors = []; this.doors = {}; this.dyn = {};
    this.roadRects = []; this.byBlock = new Map(); this.roofs = [];
    this.keep = [...POI.survivors, ...POI.cargo, plan.special.colonel, plan.special.heli, ...(plan.special.nest || [])].filter(Boolean);
    this.npcKeep = plan.npcs.map((n) => ({ x: n.x, z: n.z }));
    this.dcount = 0; this.time = 0; this.rngR = new RNG(77);
    this.X = {
      rng: new RNG(4242), q: this.q,
      add: (m, g, x, z) => this.B.add(m, g, x, z),
      col: (b) => this.col.add(b),
      decal: (t, x, z, s) => this.decal(t, x, z, s),
      sign: (t, x, y, z, r, w) => this.sign(t, x, y, z, r, w),
      detail: (t, x, y, z, r, s) => this.detail.add(t, x, y, z, r, s),
    }; this.X.cityAdd = this.X.add;
  }

  steps() {
    const S = [() => { this.M = makeMaterials(this.q); this.onMaterials && this.onMaterials(); }, () => this.buildGround(), () => this.buildRoads(), () => this.buildLots(), () => this.buildMountain()];
    const bl = this.buildings;
    for (let k = 0; k < bl.length; k += 30) S.push(() => { for (let i = k; i < Math.min(bl.length, k + 30); i++) this.building(bl[i]); });
    const pr = this.plan.props;
    for (let k = 0; k < pr.length; k += 500) S.push(() => { for (let i = k; i < Math.min(pr.length, k + 500); i++) this.prop(pr[i]); });
    S.push(() => this.buildSpecials());
    S.push(() => { if (!window.__noSerra) buildSerra(this); });
    S.push(() => { if (!window.__noLeste) buildLeste(this); });
    S.push(() => {
      for (const c of this.containers) {
        if (c.built || c.removed) continue;
        if (!c.interior && !c.club && this.inClub(c.x, c.z)) { c.removed = true; continue; }
        if (!c.interior && c.type !== 'porta_malas') c.y = this.groundBase(c.x, c.z);
        buildContainer(c, this.X); c.built = true;
      }
    });
    S.push(() => { this.scatterDecals(); this.buildBarrier(); this.buildSkyline(); });
    S.push(() => this.finalize());
    return S.map((f, k) => (k > 0 && k < S.length - 1 ? () => { f(); this.B.compact(); } : f)); // junta as peças a cada etapa: a memória não acumula
  }

  // Altura do chão "assado" (lotes ficam 15 cm acima das ruas).
  groundBase(x, z) {
    if (HOLES.length && holeAt(x, z)) return -12;
    if (z > MAP.COAST) return -1.2;
    if (x < -MAP.EDGE) return terrainG(x, z);
    if (x > MAP.EDGE) return 0; // Zona Leste (aeroporto, shopping e abrigo): chão plano
    const { i, j } = blockOf(x, z); const dk = districtKey(i, j);
    if (dk === 'X') return 0;
    if (dk === 'T' || (dk === 'F' && inMount(x, z))) return terrainG(x, z);
    if (dk === 'W') return z >= MAP.COAST - 13 ? LOT_Y : 0;
    const c = blockCenter(i, j);
    return Math.abs(x - c.x) <= 33 && Math.abs(z - c.z) <= 33 ? LOT_Y : 0;
  }
  decal(type, x, z, size, rot) {
    const r = rot ?? this.rngR.range(0, 6.28);
    const y = this.groundBase(x, z) + 0.015 + (this.dcount++ % 9) * 0.002;
    this.B.add('d_' + type, plane(size, size, x, y, z, [1, 1, 1], 0, { uw: 1, vh: 1, ry: r }), x, z);
  }
  vdecal(type, x, y, z, nx, nz, size) {
    const g = new THREE.PlaneGeometry(size, size); prep(g); g.rotateY(Math.atan2(nx, nz)); g.translate(x + nx * 0.05, y, z + nz * 0.05);
    this.B.add('d_' + type, g, x, z);
  }
  sign(text, x, y, z, rot, w) {
    const s = this.M.signInfo[text]; if (!s) return;
    const h = w / s.aspect; const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, s.u0 + uv.getX(k) * (s.u1 - s.u0), s.v0 + uv.getY(k) * (s.v1 - s.v0));
    prep(g); g.rotateY(rot); g.translate(x, y, z);
    this.B.add('sign', g, x, z);
    const bk = box(w + 0.1, h + 0.1, 0.08, 0, -h / 2 - 0.05, -0.05, 0, [0.2, 0.2, 0.2], 0.5); xform(bk, x, y, z, 0, rot, 0);
    this.B.add('metal', bk, x, z);
  }

  // ---------- Terreno, mar e orla ----------
  buildGround() {
    const gb = new GB(); const x0 = -1400, x1 = 1400, z0 = -1400, z1 = MAP.COAST, nX = 40, nZ = 28;
    const cf = (x, z) => { const k = 0.66 + 0.5 * fbm(x / 120 + 50, z / 120 + 50, 3, 0, 3); return [1.02 * k * 1.05, 1.06 * k * 1.05, 0.86 * k]; };
    for (let a = 0; a < nX; a++) for (let b = 0; b < nZ; b++) for (const r of cutRect(x0 + (x1 - x0) * a / nX, z0 + (z1 - z0) * b / nZ, x0 + (x1 - x0) * (a + 1) / nX, z0 + (z1 - z0) * (b + 1) / nZ)) gb.hquad(r[0], r[1], r[2], r[3], -0.03, 1 / 16, null, false, cf);
    this.B.add('grass', gb.geo());
    // Cratera: solo queimado
    const R = CRATER_R + 18; const cg = new THREE.RingGeometry(0.5, R, 72, 14); cg.rotateX(-Math.PI / 2); cg.translate(0, -0.015, 0); prep(cg);
    const pos = cg.attributes.position, uv = cg.attributes.uv, ca = cg.attributes.color;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k); uv.setXY(k, x / 16, z / 16);
      const r = Math.hypot(x, z) / R; const v = (0.5 + 0.5 * r) * (0.75 + 0.5 * fbm(x / 30 + 9, z / 30 + 9, 3, 0, 5)); ca.setXYZ(k, v, v * 0.95, v * 0.9);
    }
    this.B.add('scorched', cg, 0, 0);
    // Mar
    const wg = new THREE.PlaneGeometry(3000, 1400, this.q === 0 ? 1 : 300, this.q === 0 ? 1 : 140); wg.rotateX(-Math.PI / 2); wg.translate(0, -1.2, MAP.COAST + 700);
    // fundo do mar: areia que vai ficando mais funda, com pedras e algas
    for (let tx = -640; tx < 640; tx += 160) for (let tz = MAP.COAST; tz < MAP.COAST + 320; tz += 160) {
      const sg = new THREE.PlaneGeometry(160, 160, 24, 24); sg.rotateX(-Math.PI / 2); sg.translate(tx + 80, 0, tz + 80); prep(sg, [1, 1, 1]);
      const sp = sg.attributes.position, sc = sg.attributes.color, su = sg.attributes.uv;
      for (let k = 0; k < sp.count; k++) { const x = sp.getX(k), z = Math.max(MAP.COAST - 0.5, sp.getZ(k)); sp.setY(k, seabedY(x, z)); sp.setZ(k, z); su.setXY(k, x / 6, z / 6); const v = 0.72 + 0.25 * fbm(x / 22, z / 22, 3, 0, 7); sc.setXYZ(k, v * 0.95, v * 0.88, v * 0.68); }
      sg.computeVertexNormals(); this.B.add('dirt', sg, tx + 80, tz + 80);
    }
    { const rk = new GB(), wd = []; const r5 = new RNG(515);
      for (let k = 0; k < 170; k++) { const x = r5.range(-560, 560), z = r5.range(MAP.COAST + 4, MAP.COAST + 270), y = seabedY(x, z), s = r5.range(0.4, 1.6); rk.box(x - s, y - 0.3, z - s * 0.8, x + s, y + s * 0.7, z + s * 0.8, 0.5, [0.32, 0.33, 0.31]);
        for (let j = 0; j < 3; j++) { const ax = x + r5.range(-2.5, 2.5), az = z + r5.range(-2.5, 2.5), h = r5.range(0.8, 2.4); wd.push(box(0.12, h, 0.03, ax, seabedY(ax, az), az, r5.range(0, 3), [0.18, 0.4, 0.2], 0.5, { rz: r5.range(-0.25, 0.25) })); } }
      this.B.add('concrete', rk.geo()); this.B.add('plain', merge(wd)); }
    const wu = wg.attributes.uv, wp = wg.attributes.position; for (let k = 0; k < wu.count; k++) wu.setXY(k, wp.getX(k) / 18, wp.getZ(k) / 18);
    // o mar é cortado em faixas: só a parte na tela é desenhada
    this.water = new THREE.Group(); this.water.matrixAutoUpdate = false; this.group.add(this.water); this.M.water.forceSinglePass = true; this.M.shard.forceSinglePass = true; this.M.pool.forceSinglePass = true;
    if (this.q === 0) { const m = new THREE.Mesh(wg, this.M.water); m.matrixAutoUpdate = false; this.water.add(m); }
    else { const nx = 300, nz = 140, I = wg.index.array, sx = 50, sz = 35; for (let a = 0; a < nx; a += sx) for (let b = 0; b < nz; b += sz) { const far = b >= 70 || a < 50 || a >= 250, st = far ? 5 : 1, id = []; // longe da costa a malha é mais aberta
      const V = (i, j) => j * (nx + 1) + i; for (let j = b; j < b + sz; j += st) for (let i = a; i < a + sx; i += st) id.push(V(i, j), V(i, j + st), V(i + st, j), V(i, j + st), V(i + st, j + st), V(i + st, j)); void I;
      const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, wg.attributes[k]); g.setIndex(id); const x0 = wp.getX(V(a, b)), x1 = wp.getX(V(a + sx, b)), z0 = wp.getZ(V(a, b)), z1 = wp.getZ(V(a, b + sz));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, -1.2, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) / 2 + 1); g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, -2.5, z0), new THREE.Vector3(x1, 0, z1));
      const m = new THREE.Mesh(g, this.M.water); m.matrixAutoUpdate = false; this.water.add(m); } }
    // Muro do cais
    const sw = new GB(); sw.quad(-1400, MAP.COAST, 1400, MAP.COAST, -6, LOT_Y, -350, 350, -0.75, 0.04, [0.42, 0.42, 0.4], [0.62, 0.62, 0.6]);
    this.B.add('concrete', sw.geo());
    // Calçadão
    const pg = new GB(); const pc = [0.82, 0.8, 0.76];
    for (let x = -MAP.HALF; x < MAP.HALF; x += 80) pg.hquad(x, MAP.COAST - 13, x + 80, MAP.COAST, LOT_Y, 1 / 8, pc);
    const cg2 = new GB(); cg2.quad(MAP.HALF, MAP.COAST - 13, -MAP.HALF, MAP.COAST - 13, 0, LOT_Y, 0, 200, 0, 0.04, [0.6, 0.6, 0.58]);
    this.B.add('sidewalk', pg.geo(), 0, MAP.COAST - 7); this.B.add('concrete', cg2.geo(), 0, MAP.COAST - 13);
    this.col.add({ x: 0, z: MAP.COAST - 6.5, hx: MAP.HALF, hz: 6.5, y0: -2, y1: LOT_Y, kind: 'ground' });
    // Guarda-corpo com aberturas nos píeres
    const piers = this.plan.props.filter((p) => p.type === 'pier' || p.type === 'fishPier').map((p) => [p.x, p.type === 'pier' ? 4.1 : 3.1]).sort((a, b) => a[0] - b[0]);
    const spans = []; let s0 = -MAP.HALF;
    for (const [px, hw] of piers) { spans.push([s0, px - hw]); s0 = px + hw; }
    spans.push([s0, MAP.HALF]);
    for (const [a, b] of spans) {
      const rail = new GB(); const z = MAP.COAST - 0.3;
      for (let x = a; x <= b; x += 2.4) rail.box(x - 0.05, LOT_Y, z - 0.05, x + 0.05, LOT_Y + 1.05, z + 0.05, 0.5, [0.32, 0.33, 0.33]);
      rail.box(a, LOT_Y + 1.0, z - 0.04, b, LOT_Y + 1.08, z + 0.04, 0.5, [0.32, 0.33, 0.33]);
      rail.box(a, LOT_Y + 0.5, z - 0.03, b, LOT_Y + 0.55, z + 0.03, 0.5, [0.32, 0.33, 0.33]);
      this.B.add('metal', rail.geo(), (a + b) / 2, z);
      this.col.add({ x: (a + b) / 2, z, hx: (b - a) / 2, hz: 0.12, y0: 0, y1: 0.95, kind: 'rail', noRay: true });
    }
  }

  // ---------- Serra do Vigia: relevo, pedras, pinheiros, mirante e a boca da caverna ----------
  buildMountain() {
    this.col.terrain = terrainG;
    const x0 = -408, x1 = -232, z0 = -408, z1 = -232, N = 150;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, N, N); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = pos.getZ(k); pos.setY(k, terrainH(x, z) - 0.02); uv.setXY(k, x / 9, z / 9); }
    g.computeVertexNormals(); prep(g);
    const nrm = g.attributes.normal, ca = g.attributes.color;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k), y = pos.getY(k), ny = nrm.getY(k);
      const rockK = smooth(clamp((0.86 - ny) / 0.18, 0, 1)), hi = clamp((y - 20) / 26, 0, 1), n = 0.85 + 0.3 * fbm(x / 14, z / 14, 3, 0, 11);
      const grass = [0.5 * n, 0.56 * n, 0.33 * n], dry = [0.62 * n, 0.55 * n, 0.38 * n], rockC = [0.58 * n, 0.56 * n, 0.53 * n];
      const base = [grass[0] + (dry[0] - grass[0]) * hi, grass[1] + (dry[1] - grass[1]) * hi, grass[2] + (dry[2] - grass[2]) * hi];
      const r = Math.max(rockK, hi * 0.45);
      const e = smooth(clamp((Math.max(Math.abs(x - MOUNT.x), Math.abs(z - MOUNT.z)) - 72) / 14, 0, 1)), gk = 0.66 + 0.5 * fbm(x / 120 + 50, z / 120 + 50, 3, 0, 3), gc = [1.02 * gk * 1.05, 1.06 * gk * 1.05, 0.86 * gk]; // a beirada fica da cor do chão em volta
      ca.setXYZ(k, ...[0, 1, 2].map((q) => { const v = base[q] + (rockC[q] - base[q]) * r; return v + (gc[q] - v) * e; }));
    }
    this.B.add('grass', g, MOUNT.x, MOUNT.z);
    const rng = new RNG(31337); const X = this.X;
    const cave = MOUNT.cave; const inRavine = (x, z) => Math.abs(x - cave.x) < 9 && z > cave.z - 6;
    // pico (para o mirante)
    let peak = { x: MOUNT.x, z: MOUNT.z, h: 0 }; for (let a = 0; a < 400; a++) { const x = MOUNT.x + rng.range(-25, 25), z = MOUNT.z + rng.range(-25, 25), h = terrainH(x, z); if (h > peak.h) peak = { x, z, h }; }
    this.peak = peak;
    // pinheiros e pedras pelas encostas
    for (let k = 0; k < 420; k++) {
      const a = rng.range(0, 6.28), r = Math.sqrt(rng.next()) * 84; const x = MOUNT.x + Math.cos(a) * r, z = MOUNT.z + Math.sin(a) * r;
      if (x > -238 || z > -238 || x < -398 || z < -398 || inRavine(x, z) || Math.hypot(x - peak.x, z - peak.z) < 7) continue;
      const h = terrainH(x, z); const e = 0.8; const sl = Math.hypot(terrainH(x + e, z) - terrainH(x - e, z), terrainH(x, z + e) - terrainH(x, z - e)) / (2 * e);
      const t = rng.next();
      if (sl > 0.9 || (t < 0.18 && h > 4)) buildProp({ type: 'rock', x, z, y: h, s: rng.range(0.6, 2.6) }, X);
      else if (h < 36 && t < 0.8) buildProp({ type: 'pine', x, z, y: h, s: rng.range(0.7, 1.3), dead: rng.chance(0.1) }, X);
      else if (t < 0.92) buildProp({ type: 'bush', x, z, y: h, s: rng.range(0.6, 1.1) }, X);
    }
    // paredes de pedra da ravina e arco na boca da caverna
    for (let z = cave.z - 2; z < -244; z += rng.range(2.6, 4)) for (const sd of [-1, 1]) {
      const x = cave.x + sd * rng.range(8.5, 10.5), s = rng.range(2.2, 3.8); const h = terrainH(x, z);
      buildProp({ type: 'rock', x, z, y: Math.min(h, 3 + (z < -280 ? 8 : 2)) * 0.6, s }, X);
    }
    // entrada da caverna: galeria de rocha saindo do paredão (z0 = fundo, z1 = boca)
    const RK = [0.46, 0.44, 0.41]; const parts = []; const tz0 = cave.z - 0.4, tz1 = cave.z + 7.6;
    for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; parts.push(sphere(rng.range(1.6, 2.3), cave.x + Math.cos(a) * 4.4, 0.2 + Math.sin(a) * 4.6, tz1 + rng.range(-0.3, 0.3), sc3(RK, rng.range(0.8, 1.1)), { ico: true, detail: 1, jitter: 0.3, seed: k * 7 })); }
    for (let z = tz0 + 1; z < tz1; z += 2.2) {
      for (const sd of [-1, 1]) parts.push(sphere(rng.range(1.8, 2.6), cave.x + sd * 4.3, rng.range(0.8, 2.4), z, sc3(RK, rng.range(0.75, 1.05)), { ico: true, detail: 1, jitter: 0.32, seed: Math.round(z * 13) + sd }));
      parts.push(sphere(rng.range(2.4, 3.2), cave.x + rng.range(-1, 1), 5.6, z, sc3(RK, rng.range(0.75, 1.05)), { ico: true, detail: 1, jitter: 0.3, seed: Math.round(z * 7), sy: 0.6 }));
    }
    for (const p of parts) this.B.add('concrete', p, cave.x, cave.z);
    // túnel escuro (dá profundidade à entrada)
    const tg = new GB(); const D = [0.06, 0.055, 0.05];
    tg.quad(cave.x - 2.8, tz0, cave.x - 2.8, tz1, 0, 4.6, 0, 2, 0, 1.2, D); tg.quad(cave.x + 2.8, tz1, cave.x + 2.8, tz0, 0, 4.6, 0, 2, 0, 1.2, D);
    tg.quad(cave.x + 2.8, tz0, cave.x - 2.8, tz0, 0, 4.6, 0, 2, 0, 1.2, [0.01, 0.01, 0.01]); tg.hquad(cave.x - 2.8, tz0, cave.x + 2.8, tz1, 4.6, 0.25, D, true);
    tg.hquad(cave.x - 2.8, tz0, cave.x + 2.8, tz1, 0.06, 0.25, [0.12, 0.11, 0.1]);
    this.B.add('dirt', tg.geo(), cave.x, cave.z);
    this.col.add({ x: cave.x - 3, z: (tz0 + tz1) / 2, hx: 0.3, hz: 4, y0: -1, y1: 6, kind: 'wall' }); this.col.add({ x: cave.x + 3, z: (tz0 + tz1) / 2, hx: 0.3, hz: 4, y0: -1, y1: 6, kind: 'wall' }); this.col.add({ x: cave.x, z: tz0 - 0.2, hx: 3, hz: 0.3, y0: -1, y1: 6, kind: 'wall' });
    this.caveMouth = { x: cave.x, y: 0.1, z: tz0 + 2.5 };
    // mirante de madeira no pico, com antena e bandeira
    const W = [], Mt = []; const py = peak.h; const wc = [0.45, 0.33, 0.22];
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) W.push(box(0.18, 3.4, 0.18, peak.x + dx, py - 0.6, peak.z + dz, 0, wc, 0.5));
    W.push(box(4, 0.15, 4, peak.x, py + 2.6, peak.z, 0, wc, 0.5)); W.push(box(4.4, 0.1, 4.4, peak.x, py + 5.0, peak.z, 0, sc3(wc, 0.8), 0.5));
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) W.push(box(0.12, 2.3, 0.12, peak.x + dx, py + 2.75, peak.z + dz, 0, wc, 0.5));
    for (const s2 of [-1, 1]) { W.push(box(4, 0.08, 0.08, peak.x, py + 3.6, peak.z + s2 * 1.95, 0, wc, 0.5)); W.push(box(0.08, 0.08, 4, peak.x + s2 * 1.95, py + 3.6, peak.z, 0, wc, 0.5)); }
    for (let k = 0; k < 9; k++) W.push(box(0.6, 0.06, 0.12, peak.x + 2.3, py - 0.5 + k * 0.36, peak.z - 1.3 + k * 0.33, 0, wc, 0.5)); // escada
    Mt.push(cyl(0.05, 0.08, 9, 6, peak.x - 1.4, py + 5, peak.z - 1.4, [0.6, 0.6, 0.6], 1));
    for (const p of W) this.B.add('wood', p, peak.x, peak.z); for (const p of Mt) this.B.add('metal', p, peak.x, peak.z);
    this.col.add({ x: peak.x, z: peak.z, hx: 2.1, hz: 2.1, y0: py + 2.4, y1: py + 2.75, kind: 'ground' });
    for (let k = 0; k < 9; k++) this.col.add({ x: peak.x + 2.3, z: peak.z - 1.3 + k * 0.33, hx: 0.3, hz: 0.18, y0: py - 1, y1: py - 0.44 + k * 0.36, kind: 'ground' });
  }
  // ---------- Ruas ----------
  buildRoads() {
    const RW = MAP.ROAD / 2;
    for (let k = MAP.I0 + 1; k <= MAP.I1; k++) {
      const c = roadX(k);
      for (let m = MAP.I0; m <= MAP.I1; m++) {
        const a0 = roadX(m) + RW, a1 = a0 + MAP.B - MAP.ROAD, mid = (a0 + a1) / 2;
        if (c < MAP.COAST && !inCrater(mid, c) && !inMount(mid, c)) this.roadSeg(a0, c - RW, a1, c + RW, true, c);
        if (a0 <= MAP.COAST - 30 && !inCrater(c, mid) && !inMount(c, mid)) this.roadSeg(c - RW, a0, c + RW, a1, false, c);
      }
      for (let m = MAP.I0 + 1; m < MAP.I1; m++) {
        const z = roadX(m);
        if (inCrater(c, z) || z > MAP.COAST || inMount(c, z)) continue;
        this.intersection(c, z, m === MAP.I1 - 1);
      }
    }
  }
  roadSeg(x0, z0, x1, z1, horiz, c) {
    const gb = new GB(); const k = 0.8 + this.rngR.next() * 0.2; const col = [k, k, k * 0.98];
    const uv = horiz
      ? [(z0 - c + 7) / 14, x0 / 14, (z1 - c + 7) / 14, x0 / 14, (z1 - c + 7) / 14, x1 / 14, (z0 - c + 7) / 14, x1 / 14]
      : [(x0 - c + 7) / 14, z0 / 14, (x0 - c + 7) / 14, z1 / 14, (x1 - c + 7) / 14, z1 / 14, (x1 - c + 7) / 14, z0 / 14];
    gb.hquadUV(x0, z0, x1, z1, 0, uv, col);
    this.B.add('road', gb.geo(), (x0 + x1) / 2, (z0 + z1) / 2);
    this.roadRects.push([x0, z0, x1, z1]);
  }
  intersection(x, z, coast) {
    const gb = new GB(); const k = 0.8 + this.rngR.next() * 0.2;
    gb.hquad(x - 7, z - 7, x + 7, z + 7, 0, 1 / 14, [k, k, k]);
    this.B.add('asphalt', gb.geo(), x, z);
    this.roadRects.push([x - 7, z - 7, x + 7, z + 7]);
    const cw = new GB(); const W = [1, 1, 1];
    if (!inCrater(x, z - 9)) cw.hquadUV(x - 7, z - 10.5, x + 7, z - 7, 0.012, [0, 0, 0, 1, 1, 1, 1, 0], W);
    if (!coast && !inCrater(x, z + 9)) cw.hquadUV(x - 7, z + 7, x + 7, z + 10.5, 0.012, [0, 0, 0, 1, 1, 1, 1, 0], W);
    if (!inCrater(x - 9, z)) cw.hquadUV(x - 10.5, z - 7, x - 7, z + 7, 0.012, [0, 0, 1, 0, 1, 1, 0, 1], W);
    if (!inCrater(x + 9, z)) cw.hquadUV(x + 7, z - 7, x + 10.5, z + 7, 0.012, [0, 0, 1, 0, 1, 1, 0, 1], W);
    this.B.add('d_cross', cw.geo(), x, z);
  }

  // ---------- Lotes (calçada + solo do distrito) ----------
  buildLots() {
    const GM = { grass: ['grass', 1 / 9], plaza: ['plaza', 1 / 8], concrete: ['concrete', 1 / 4], asphalt: ['asphalt', 1 / 14], dirt: ['dirt', 1 / 16], scorched: ['scorched', 1 / 16] };
    for (const bl of this.plan.blocks) {
      const { i, j, dk } = bl; if (dk === 'X' || dk === 'W' || dk === 'T') continue;
      const c = blockCenter(i, j), wild = isWild(dk); if (wild && inMount(c.x, c.z)) continue; const h = 33, ih = wild ? 33 : 30;
      const sw = new GB(), cr = new GB(), gr = new GB();
      const sc = [0.96, 0.95, 0.92];
      if (!wild) { sw.hquad(c.x - h, c.z - h, c.x + h, c.z - ih, LOT_Y, 1 / 8, sc); sw.hquad(c.x - h, c.z + ih, c.x + h, c.z + h, LOT_Y, 1 / 8, sc);
      sw.hquad(c.x - h, c.z - ih, c.x - ih, c.z + ih, LOT_Y, 1 / 8, sc); sw.hquad(c.x + ih, c.z - ih, c.x + h, c.z + ih, LOT_Y, 1 / 8, sc); }
      const cc = wild ? [0.62, 0.54, 0.4] : [0.66, 0.65, 0.62];
      cr.quad(c.x + h, c.z - h, c.x - h, c.z - h, 0, LOT_Y, 0, 16, 0, 0.04, cc); cr.quad(c.x - h, c.z - h, c.x - h, c.z + h, 0, LOT_Y, 0, 16, 0, 0.04, cc);
      cr.quad(c.x - h, c.z + h, c.x + h, c.z + h, 0, LOT_Y, 0, 16, 0, 0.04, cc); cr.quad(c.x + h, c.z + h, c.x + h, c.z - h, 0, LOT_Y, 0, 16, 0, 0.04, cc);
      const [gm, uvm] = GM[DISTRICTS[dk].ground] || GM.dirt;
      const base = dk === 'F' ? [0.86, 0.84, 0.62] : dk === 'S' ? [1.12, 1.06, 0.8] : gm === 'grass' ? [1.05, 1.08, 0.95] : gm === 'plaza' ? [0.98, 0.96, 0.92] : [0.9, 0.88, 0.84];
      const cf = (x, z) => { const k = 0.74 + 0.4 * fbm(x / 34 + 11, z / 34 + 11, 3, 0, 7); return [base[0] * k, base[1] * k, base[2] * k]; };
      const n = 3, s = (ih * 2) / n;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (const r of cutRect(c.x - ih + a * s, c.z - ih + b * s, c.x - ih + (a + 1) * s, c.z - ih + (b + 1) * s)) gr.hquad(r[0], r[1], r[2], r[3], LOT_Y + 0.004, uvm, null, false, cf);
      if (!wild) this.B.add('sidewalk', sw.geo(), c.x, c.z); this.B.add(wild ? 'dirt' : 'concrete', cr.geo(), c.x, c.z); this.B.add(gm, gr.geo(), c.x, c.z);
      for (const r of cutRect(c.x - h, c.z - h, c.x + h, c.z + h)) this.col.add({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2, hx: (r[2] - r[0]) / 2, hz: (r[3] - r[1]) / 2, y0: -2, y1: LOT_Y, kind: 'ground' });
    }
  }

  // ---------- Prédios ----------
  prop(p) { buildProp({ rot: 0, ...p }, this.X); }
  inClub(x, z, pad = 0) { return (this.plan.clubs || []).some((c) => x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad); }
  building(b) {
    if (!b.club && (this.plan.clubs || []).some((c) => b.x + b.w / 2 > c.x0 && b.x - b.w / 2 < c.x1 && b.z + b.d / 2 > c.z0 && b.z - b.d / 2 < c.z1)) { b.removed = true; return; }
    if (this.keep.some((p) => Math.abs(p.x - b.x) < b.w / 2 + 5 && Math.abs(p.z - b.z) < b.d / 2 + 5)) { b.removed = true; return; }
    this.buildBuilding(b, {});
    if (b.enterable) {
      this.enterable.push(b);
      const { i, j } = blockOf(b.x, b.z); const k = i + ',' + j;
      let a = this.byBlock.get(k); if (!a) { a = []; this.byBlock.set(k, a); } a.push(b);
    }
  }
  buildBuilding(b, opt) {
    const rng = new RNG(b.seed);
    const gbs = new Map(); const G = (m) => { let x = gbs.get(m); if (!x) { x = new GB(); gbs.set(m, x); } return x; };
    if (b.damage === 3) this.collapsed(b, G, rng, opt);
    else this.standing(b, G, rng, opt);
    for (const [m, gb] of gbs) this.B.add(m, gb.geo(), b.x, b.z);
  }
  standing(b, G, rng, opt) {
    const xmin = b.x - b.w / 2, xmax = b.x + b.w / 2, zmin = b.z - b.d / 2, zmax = b.z + b.d / 2;
    const wr = wantsRound(b, opt);
    if (wr) { const fm = 'facade' + b.style, shop = b.style === 3 || (b.style !== 2 && ['shop', 'tower', 'electronics', 'pharmacy'].includes(b.kind)), tv = rng.range(0.86, 1.04), T = b.tint.map((c) => c * tv);
      const shade = (y) => { const k = y < 6 ? 0.68 + 0.32 * smooth(clamp(y / 6, 0, 1)) : 1; return [T[0] * k, T[1] * k, T[2] * k]; };
      const gface = (ax, az, bx, bz, uA, uB, y0, y1) => { if (y1 <= y0 + 0.01) return; if (shop) { G('storefront').quad(ax, az, bx, bz, y0, y1, uA, uB, y0 / GROUND, y1 / GROUND, shade(y0), shade(y1)); return; }
        if (y0 < 0.8) G('concrete').quad(ax, az, bx, bz, y0, Math.min(0.8, y1), uA * 3.2, uB * 3.2, y0 * 0.25, Math.min(0.8, y1) * 0.25, [0.5, 0.49, 0.46], [0.58, 0.57, 0.54]); if (y1 > 0.8) G(fm).quad(ax, az, bx, bz, Math.max(0.8, y0), y1, uA, uB, (Math.max(0.8, y0) - 0.8) / 12.8, (y1 - 0.8) / 12.8, shade(y0), shade(y1)); };
      gface.shop = shop; roundBuilding(this, b, G, rng, wr, { shade, fm, shop, T }); if (b.enterable) this.groundFloor(b, G, rng, gface, shade); return; }
    const H = b.h, nx = Math.max(1, Math.round(b.w / 6.4)), nz = Math.max(1, Math.round(b.d / 6.4)), cw = b.w / nx, cd = b.d / nz;
    const shp = shapeGrid(b, nx, nz, H, opt);
    const hs = Float32Array.from(shp);
    const shaped = shp.some((v) => v !== H);
    b.cells = { xmin, zmin, cw, cd, nx, nz, shp };
    let dmgSide = -1;
    // metade do prédio desabou e a outra metade continua de pé
    const hr = new RNG((b.seed ^ 0x2545f491) >>> 0);
    const half = b.damage > 0 && b.floors >= 4 && !b.start && !b.special && b.kind !== 'hq' && Math.max(nx, nz) >= 2 && !opt.distant && hr.chance(b.damage === 2 ? 0.45 : 0.22);
    if (half) {
      const ax = nx >= nz; const n = ax ? nx : nz; const cut = Math.max(1, Math.min(n - 1, Math.round(n * hr.range(0.4, 0.6)))); const flip = hr.chance(0.5);
      const low = b.enterable ? GROUND : 0;
      b.half = { ax, cut, flip };
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        let k = ax ? i : j; if (flip) k = n - 1 - k; const S = shp[j * nx + i];
        if (k >= cut && S > 0) { const lvF = hr.int(0, Math.max(1, Math.round(b.floors * 0.4))); hs[j * nx + i] = Math.max(low, Math.min(S, lvF === 0 ? low : GROUND + (lvF - 1) * FLOOR)); }
      }
    } else if (b.damage > 0 && b.floors > 1) {
      const side = rng.int(0, 3); dmgSide = side;
      const ci = side === 1 ? nx - 1 : side === 3 ? 0 : rng.int(0, nx - 1), cj = side === 0 ? 0 : side === 2 ? nz - 1 : rng.int(0, nz - 1);
      const R = (b.damage === 1 ? rng.range(1.2, 2.3) : rng.range(1.9, 3.6)) * Math.max(1, Math.min(nx, nz) / 3);
      const depth = b.damage === 1 ? rng.range(0.35, 0.7) : rng.range(0.6, 1.0);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const S = shp[j * nx + i]; const dd = Math.hypot(i - ci, j - cj); let h = S;
        if (dd < R) h = S - (S - GROUND) * depth * (0.45 + 0.55 * (1 - dd / R)) * rng.range(0.8, 1.15);
        if (b.damage === 2 && rng.chance(0.18)) h = Math.min(h, S - (S - GROUND) * rng.range(0.1, 0.4));
        hs[j * nx + i] = S <= 0 ? 0 : snapH(h, S);
      }
    }
    b.cells.hs = hs;
    if (b.half) this.halfRuin(b, G, hs, hr);
    const fm = 'facade' + b.style;
    const shop = b.style === 3 || (b.style !== 2 && ['shop', 'tower', 'electronics', 'pharmacy'].includes(b.kind));
    const tv = rng.range(0.86, 1.04); const T = [b.tint[0] * tv, b.tint[1] * tv, b.tint[2] * tv];
    const shade = (y) => { const k = y < 6 ? 0.68 + 0.32 * smooth(clamp(y / 6, 0, 1)) : 1; return [T[0] * k, T[1] * k, T[2] * k]; };
    const fq = (ax, az, bx, bz, y0, y1, uA, uB) => {
      if (y1 <= y0 + 0.01) return;
      const segs = y0 < 6 && y1 > 6 ? [[y0, 6], [6, y1]] : [[y0, y1]];
      for (const [a, c] of segs) G(fm).quad(ax, az, bx, bz, a, c, uA, uB, (a - 0.8) / 12.8, (c - 0.8) / 12.8, shade(a), shade(c));
    };
    const PL0 = [0.5, 0.49, 0.46], PL1 = [0.58, 0.57, 0.54];
    const gface = (ax, az, bx, bz, uA, uB, y0, y1) => {
      if (shop) { G('storefront').quad(ax, az, bx, bz, y0, y1, uA, uB, y0 / GROUND, y1 / GROUND, shade(y0), shade(y1)); return; }
      if (y0 < 0.8) G('concrete').quad(ax, az, bx, bz, y0, Math.min(0.8, y1), uA * 3.2, uB * 3.2, y0 * 0.25, Math.min(0.8, y1) * 0.25, PL0, PL1);
      if (y1 > 0.8) fq(ax, az, bx, bz, Math.max(0.8, y0), y1, uA, uB);
    };
    gface.shop = shop;
    const yb = b.enterable && !opt.distant ? GROUND : 0;
    const pw = (ax, az, bx, bz, uA, uB, h) => {
      if (yb > 0) { fq(ax, az, bx, bz, GROUND, h, uA, uB); return; }
      gface(ax, az, bx, bz, uA, uB, 0, Math.min(GROUND, h));
      if (h > GROUND) fq(ax, az, bx, bz, GROUND, h, uA, uB);
    };
    const CUT = [0.28, 0.27, 0.26];
    // parede exposta pelo dano: tijolo à vista (não mais um bloco escuro)
    const BC = [0.9, 0.86, 0.82]; const cut = (ax, az, bx, bz, y0, y1) => { const L = Math.hypot(bx - ax, bz - az); G('brick').quad(ax, az, bx, bz, y0, y1, 0, L / 1.85, y0 / 1.85, y1 / 1.85, BC, BC); };
    const uN = (x) => (xmax - x) / 12.8, uW = (z) => (b.w + z - zmin) / 12.8, uS = (x) => (b.w + b.d + x - xmin) / 12.8, uE = (z) => (2 * b.w + b.d + zmax - z) / 12.8;
    // Vizinho: -1 = fora do prédio (ou vazio do formato); senão [altura atual, altura do formato]
    const nb = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz || shp[j * nx + i] <= 0 ? -1 : j * nx + i);
    const REBAR = [0.36, 0.2, 0.12];
    const roof = !opt.distant && pitchedRoof(b, hs, shp, H, rng);
    // Parede entre esta célula (altura h) e a vizinha k: parte externa (fachada) e parte exposta por dano (corte)
    const side = (k, ax, az, bx, bz, uA, uB, h) => {
      if (k < 0) { pw(ax, az, bx, bz, uA, uB, h); if (!opt.distant) det(ax, az, bx, bz, uA, h, h >= curS - 0.01); return; }
      const hn = hs[k], sB = shp[k]; if (hn >= h - 0.01) return;
      const f0 = Math.max(hn, sB); if (f0 < h - 0.01) fq(ax, az, bx, bz, f0, h, uA, uB);
      const c1 = Math.min(h, sB); if (hn < c1 - 0.01) cut(ax, az, bx, bz, hn, c1);
    };
    // Relevo 3D das fachadas: peitoris, cornijas, faixas de laje, sacadas, ar-condicionado, calhas e escadas de incêndio
    let curS = 0; const DET = !opt.distant && this.q >= 1; const DET2 = DET && this.q >= 2;
    let nBal = 0, nAC = 0, fireEsc = b.style === 2 && b.floors >= 3 && rng.chance(0.7);
    const SILL = b.style === 2 ? [0.78, 0.75, 0.68] : mix3(T, [0.8, 0.8, 0.78], 0.6), RAIL = [0.16, 0.16, 0.17], ACC = [0.62, 0.63, 0.62], IRON = [0.11, 0.1, 0.1];
    const sty = b.style, winW = sty === 3 ? 0.72 * FLOOR : sty === 0 ? 0.9 * FLOOR : 0.52 * FLOOR;
    const det = (ax, az, bx, bz, uA, h, top) => {
      const L = Math.hypot(bx - ax, bz - az); if (L < 1.5) return;
      const dx = (bx - ax) / L, dz = (bz - az) / L, nx2 = -dz, nz2 = dx; // normal para fora
      // caixa alinhada: posição ao longo da parede (d0..d1), altura (y0..y1), afastamento da parede (o0..o1)
      const ob = (mat, d0, d1, y0, y1, o0, o1, c, bottom = true) => {
        const p0x = ax + dx * d0 + nx2 * o0, p0z = az + dz * d0 + nz2 * o0, p1x = ax + dx * d1 + nx2 * o1, p1z = az + dz * d1 + nz2 * o1;
        const x0 = Math.min(p0x, p1x), x1 = Math.max(p0x, p1x), z0 = Math.min(p0z, p1z), z1 = Math.max(p0z, p1z);
        const g = G(mat); g.box(x0, y0, z0, x1, y1, z1, 0.5, c); if (bottom) g.hquad(x0, z0, x1, z1, y0, 0.5, sc3(c, 0.7), true);
      };
      const base = yb > 0 || shop ? GROUND : 0.8;
      // faixas de laje entre andares e cornija no topo
      if (sty !== 4) for (let y = GROUND; y < h - 0.3; y += FLOOR) {
        if (sty === 0) ob('concrete', 0, L, y - 0.7, y, 0, 0.07, sc3(T, 0.62), true);
        else if (sty === 2) { if (((y - GROUND) / FLOOR | 0) % 2 === 0) ob('concrete', 0, L, y - 0.12, y + 0.06, 0, 0.09, SILL); }
        else ob('concrete', 0, L, y - 0.1, y + 0.08, 0, 0.1, sc3(T, 0.9));
      }
      if (top && sty !== 4 && h > 5) { ob('concrete', 0, L, h - 0.42, h - 0.12, 0, 0.3, sc3(T, 0.82)); ob('concrete', 0, L, h - 0.12, h + 0.04, 0, 0.18, sc3(T, 0.95)); }
      if (sty === 0) { // aletas verticais de prédio comercial
        for (let u = Math.ceil(uA * 4) / 4 * 12.8; u - uA * 12.8 < L - 0.2; u += FLOOR) { const d = u - uA * 12.8; if (d < 0.2) continue; ob('metal', d - 0.06, d + 0.06, base, h - 0.15, 0, 0.22, [0.3, 0.31, 0.33], false); }
      }
      // calha descendo pela quina
      if (rng.chance(0.3) && h > 4) { const d = rng.chance(0.5) ? 0.25 : L - 0.25; const px = ax + dx * d + nx2 * 0.1, pz = az + dz * d + nz2 * 0.1; G('metal').addGeo(cyl(0.055, 0.055, h - 0.2, 6, px, 0, pz, [0.32, 0.3, 0.28], 1)); }
      if (sty === 0 || sty === 4 || !DET) return;
      // janelas: centro de cada vão de 3,2 m
      const escM = fireEsc && L >= 7 ? Math.floor((uA * 12.8 + L / 2) / FLOOR) : -999; if (escM > -999) fireEsc = false;
      for (let m = Math.ceil((uA * 12.8 - 1.6) / FLOOR); ; m++) {
        const dc = m * FLOOR + 1.6 - uA * 12.8; if (dc > L - winW / 2 - 0.1) break; if (dc < winW / 2 + 0.1) continue;
        const d0 = dc - winW / 2, d1 = dc + winW / 2;
        for (let fy = 0.8; fy + 2.6 < h; fy += FLOOR) {
          const wb = fy + 0.704, wt = fy + 2.496; if (wb < base + 0.3) continue;
          ob('concrete', d0 - 0.09, d1 + 0.09, wb - 0.08, wb, 0, 0.17, SILL);                          // peitoril
          if (sty === 2) ob('concrete', d0 - 0.1, d1 + 0.1, wt, wt + 0.16, 0, 0.06, SILL);              // verga
          if (!DET2) continue;
          if (m === escM && fy >= GROUND - 0.1) { // escada de incêndio de ferro
            const pd0 = dc - 1.5, pd1 = dc + 1.5; ob('metal', pd0, pd1, fy - 0.06, fy, 0, 1.2, IRON);
            ob('metal', pd0, pd1, fy + 0.95, fy + 1.0, 1.15, 1.2, IRON, false); ob('metal', pd0, pd1, fy + 0.5, fy + 0.53, 1.15, 1.2, IRON, false);
            for (const pd of [pd0, dc, pd1]) ob('metal', pd - 0.025, pd + 0.025, fy, fy + 1.0, 1.15, 1.2, IRON, false);
            if (fy + FLOOR + 2.6 < h) { const sa = rng.chance(0.5) ? 1 : -1; const g = box(0.6, 0.05, 3.7, 0, 0, 0, 0, IRON, 1, { rx: -Math.atan2(FLOOR, 2.4) * sa }); xform(g, ax + dx * dc + nx2 * 0.8, fy + FLOOR / 2, az + dz * dc + nz2 * 0.8, 0, Math.atan2(dx, dz), 0); G('metal').addGeo(g); }
            continue;
          }
          const r = rng.next();
          if ((sty === 1 || sty === 3) && fy >= GROUND - 0.1 && r < 0.13 && nBal < 18) { // sacada
            nBal++; const by = fy + 0.06; ob('concrete', d0 - 0.4, d1 + 0.4, by - 0.16, by, 0, 1.05, sc3(T, 0.85));
            ob('metal', d0 - 0.4, d1 + 0.4, by + 0.95, by + 1.0, 1.0, 1.05, RAIL, false);
            for (let q = 0; q <= 6; q++) { const pd = d0 - 0.4 + (d1 - d0 + 0.8) * q / 6; ob('metal', pd - 0.02, pd + 0.02, by, by + 0.95, 1.0, 1.04, RAIL, false); }
            ob('metal', d0 - 0.4, d0 - 0.37, by, by + 1.0, 0, 1.05, RAIL, false); ob('metal', d1 + 0.37, d1 + 0.4, by, by + 1.0, 0, 1.05, RAIL, false);
          } else if (r > 0.92 && nAC < 14) { // ar-condicionado
            nAC++; const s = rng.chance(0.5) ? 1 : -1; const ac = dc + s * (winW / 2 + 0.55);
            if (ac > 0.5 && ac < L - 0.5) { ob('metal', ac - 0.42, ac + 0.42, wb - 0.1, wb + 0.48, 0.02, 0.4, ACC); ob('metal', ac - 0.3, ac + 0.3, wb + 0.0, wb + 0.38, 0.4, 0.41, [0.2, 0.2, 0.2], false); }
          }
        }
      }
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const S = shp[j * nx + i]; if (S <= 0) continue;
      const h = hs[j * nx + i]; curS = S; const x0 = xmin + i * cw, x1 = x0 + cw, z0 = zmin + j * cd, z1 = z0 + cd;
      const broken = h < S - 0.01;
      if (!roof) G('concrete').hquad(x0, z0, x1, z1, h, 0.25, broken ? [0.4, 0.39, 0.37] : [0.6, 0.59, 0.56]);
      const kN = nb(i, j - 1), kW = nb(i - 1, j), kS = nb(i, j + 1), kE = nb(i + 1, j);
      side(kN, x1, z0, x0, z0, uN(x1), uN(x0), h);
      side(kW, x0, z0, x0, z1, uW(z0), uW(z1), h);
      side(kS, x0, z1, x1, z1, uS(x0), uS(x1), h);
      side(kE, x1, z1, x1, z0, uE(z1), uE(z0), h);
      if (opt.distant) continue;
      if (!broken) {
        if (roof) continue;
        const pc = [0.58, 0.57, 0.54]; const low = (k) => k < 0 || shp[k] < h - 0.01;
        if (low(kN)) G('concrete').box(x0, h, z0, x1, h + 0.9, z0 + 0.25, 0.25, pc);
        if (low(kS)) G('concrete').box(x0, h, z1 - 0.25, x1, h + 0.9, z1, 0.25, pc);
        if (low(kW)) G('concrete').box(x0, h, z0, x0 + 0.25, h + 0.9, z1, 0.25, pc);
        if (low(kE)) G('concrete').box(x1 - 0.25, h, z0, x1, h + 0.9, z1, 0.25, pc);
      } else {
        for (let k = 0, n = rng.int(2, 5); k < n; k++) G('metal').addGeo(box(0.05, rng.range(0.8, 2.4), 0.05, rng.range(x0 + 0.3, x1 - 0.3), h, rng.range(z0 + 0.3, z1 - 0.3), 0, REBAR, 1, { rx: rng.range(-0.7, 0.7), rz: rng.range(-0.7, 0.7) }));
        for (let k = 0, n = rng.int(1, 3); k < n; k++) G('concrete').addGeo(box(rng.range(0.6, 1.8), rng.range(0.3, 0.8), rng.range(0.6, 1.6), rng.range(x0 + 0.8, x1 - 0.8), h, rng.range(z0 + 0.8, z1 - 0.8), rng.range(0, 3), [0.5, 0.49, 0.46], 0.25, { rx: rng.range(-0.3, 0.3), rz: rng.range(-0.3, 0.3) }));
        if (b.damage === 2 && h > 8 && rng.chance(0.05) && this.fires.length < 120) this.fires.push({ x: (x0 + x1) / 2, y: h + 0.1, z: (z0 + z1) / 2, s: rng.range(1.2, 2.2), smoke: true });
      }
    }
    if (roof) this.roofGeo(b, G, roof, T, rng);
    if (opt.distant) return;
    // Torre redonda na esquina: quebra a forma de caixa (com cúpula, telhado cônico ou terraço)
    if (!roof && !b.special && !b.start && !b.half && b.kind !== 'hq' && b.floors >= 3 && b.damage <= 1 && rng.chance(0.32)) {
      const cs = [[0, 0, -1, -1], [nx - 1, 0, 1, -1], [0, nz - 1, -1, 1], [nx - 1, nz - 1, 1, 1]].filter(([i, j]) => shp[j * nx + i] > 0 && hs[j * nx + i] >= shp[j * nx + i] - 0.01);
      if (cs.length) { const [i, j, sx, sz] = rng.pick(cs); const R = Math.min(cw, cd) * rng.range(0.28, 0.34);
        // a torre fica bem na esquina, quase toda para fora, para não atrapalhar os cômodos de dentro
        const cx = (sx < 0 ? xmin : xmax) + sx * R * 0.25, cz = (sz < 0 ? zmin : zmax) + sz * R * 0.25; const th = hs[j * nx + i] + (rng.chance(0.55) ? FLOOR * rng.int(1, 2) : 0);
        const tg = cyl(R, R, th, 20, cx, 0, cz, shade(th), 1 / 12.8, { open: true }); G(fm).addGeo(tg); b.tower = { x: cx, z: cz, R };
        G('concrete').addGeo(cyl(R + 0.12, R + 0.12, 0.35, 20, cx, th, cz, [0.6, 0.59, 0.56], 0.25));
        for (let y = GROUND; y < th - 1; y += FLOOR) G('concrete').addGeo(cyl(R + 0.06, R + 0.06, 0.22, 20, cx, y - 0.11, cz, [0.62, 0.6, 0.57], 0.25, { open: true })); // faixas de laje
        const cap = rng.next();
        if (cap < 0.35) { const dg = new THREE.SphereGeometry(R * 0.98, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); dg.translate(cx, th + 0.35, cz); prep(dg, rng.chance(0.5) ? [0.36, 0.52, 0.46] : [0.5, 0.5, 0.52]); G('metal').addGeo(dg); } // cúpula (cobre esverdeado ou chumbo)
        else if (cap < 0.65) G('metal').addGeo(cyl(0.05, R + 0.2, R * 1.3, 20, cx, th + 0.35, cz, [0.32, 0.3, 0.3], 0.5)); // telhado cônico
        else G('concrete').addGeo(cyl(R + 0.1, R + 0.1, 0.9, 20, cx, th + 0.35, cz, [0.58, 0.57, 0.54], 0.25, { open: true })); // terraço com mureta
        this.col.add({ x: cx + sx * R * 0.2, z: cz + sz * R * 0.2, hx: R * 0.72, hz: R * 0.72, rot: 0, y0: 0, y1: th + 0.35, kind: 'building' });
      }
    }
    // Objetos no telhado
    const intact = []; if (!roof) for (let k = 0; k < hs.length; k++) if (shp[k] > GROUND + 0.1 && hs[k] >= shp[k] - 0.01) intact.push(k);
    for (let n = 0, cnt = rng.int(0, 3) + (b.kind === 'tower' ? 1 : 0); n < cnt && intact.length; n++) {
      const k = rng.pick(intact); const i = k % nx, j = (k / nx) | 0; const H = hs[k];
      const x = xmin + (i + 0.5) * cw + rng.range(-1, 1), z = zmin + (j + 0.5) * cd + rng.range(-1, 1); const t = rng.next();
      if (t < 0.4) { G('metal').addGeo(box(1.4, 1.0, 1.1, x, H, z, rng.pick([0, Math.PI / 2]), [0.72, 0.72, 0.7], 0.5)); G('plain').addGeo(cyl(0.4, 0.4, 0.05, 10, x, H + 1.0, z, [0.15, 0.15, 0.15], 1)); }
      else if (t < 0.7) { G('metal').addGeo(cyl(1.0, 1.0, 1.6, 12, x, H + 1.0, z, [0.62, 0.64, 0.6], 0.5)); for (const sx of [-0.6, 0.6]) for (const sz of [-0.6, 0.6]) G('metal').addGeo(box(0.08, 1.0, 0.08, x + sx, H, z + sz, 0, [0.3, 0.3, 0.3], 0.5)); }
      else if (t < 0.85) G('metal').addGeo(box(0.7, 0.9, 0.7, x, H, z, 0, [0.6, 0.6, 0.58], 0.5));
      else G('metal').addGeo(cyl(0.04, 0.05, rng.range(3, 7), 4, x, H, z, [0.5, 0.5, 0.5], 1, { rz: rng.range(-0.3, 0.3) }));
    }
    if (b.style === 0 && b.floors > 8 && !shaped && hs[((nz / 2) | 0) * nx + ((nx / 2) | 0)] >= H - 0.01) {
      const pw2 = b.w * 0.18, pd = b.d * 0.18; G('concrete').box(b.x - pw2, H, b.z - pd, b.x + pw2, H + 3.6, b.z + pd, 0.25, [0.55, 0.56, 0.58]);
    }
    // Buracos de explosão e fuligem nas fachadas
    const nHoles = b.damage === 0 ? rng.int(0, 1) : b.damage === 1 ? rng.int(1, 4) : rng.int(3, 8);
    for (let n = 0; n < nHoles; n++) {
      const side = rng.int(0, 3); const along = side === 0 || side === 2;
      const i = along ? rng.int(0, nx - 1) : side === 1 ? nx - 1 : 0, j = along ? (side === 0 ? 0 : nz - 1) : rng.int(0, nz - 1);
      const h = hs[j * nx + i]; const lo = yb > 0 ? GROUND + 1.2 : 1.6; if (h - 1.5 < lo) continue;
      const y = rng.range(lo, h - 1.5); const t = rng.range(0.25, 0.75);
      const x = side === 1 ? xmax : side === 3 ? xmin : xmin + (i + t) * cw, z = side === 0 ? zmin : side === 2 ? zmax : zmin + (j + t) * cd;
      const onx = side === 1 ? 1 : side === 3 ? -1 : 0, onz = side === 2 ? 1 : side === 0 ? -1 : 0;
      const s = rng.range(2.4, 5.2);
      if (b.damage > 0) this.vdecal('hole', x, y, z, onx, onz, s);
      this.vdecal('soot', x, y + s * 0.75, z, onx * 1.02, onz * 1.02, s * 1.6);
    }
    // Rachaduras nas fachadas
    const nCr = b.damage === 0 ? rng.int(0, 2) : rng.int(2, 5);
    for (let n = 0; n < nCr; n++) {
      const side = rng.int(0, 3); const along = side === 0 || side === 2;
      const i = along ? rng.int(0, nx - 1) : side === 1 ? nx - 1 : 0, j = along ? (side === 0 ? 0 : nz - 1) : rng.int(0, nz - 1);
      const h = hs[j * nx + i]; if (h < 3.5) continue;
      let y = rng.range(1.8, h - 1.2); const t = rng.range(0.2, 0.8);
      const x = side === 1 ? xmax : side === 3 ? xmin : xmin + (i + t) * cw, z = side === 0 ? zmin : side === 2 ? zmax : zmin + (j + t) * cd;
      const cz = rng.range(2.5, 6); if (b.enterable && y - cz / 2 < GROUND) { y = GROUND + cz * 0.5; if (y + cz * 0.35 > h) continue; } // não passa por cima das janelas do térreo
      this.vdecal('crack', x, y, z, side === 1 ? 1.01 : side === 3 ? -1.01 : 0, side === 2 ? 1.01 : side === 0 ? -1.01 : 0, cz);
    }
    // Laje de fachada caída, apoiada no prédio
    if (b.damage === 2 && b.floors >= 3 && dmgSide >= 0 && !(b.enterable && dmgSide === b.door) && rng.chance(0.55)) {
      const L = dmgSide === 0 || dmgSide === 2 ? b.w : b.d; const sw = Math.min(L * 0.5, rng.range(6, 10)), sh = Math.min(b.h * 0.6, rng.range(7, 13)), tilt = rng.range(0.25, 0.45);
      const onx = dmgSide === 1 ? 1 : dmgSide === 3 ? -1 : 0, onz = dmgSide === 2 ? 1 : dmgSide === 0 ? -1 : 0;
      const t = rng.range(-0.25, 0.25) * L; const foot = Math.sin(tilt) * sh + 0.3;
      const px = (onx ? b.x + onx * (b.w / 2 + foot) : b.x + t), pz = (onz ? b.z + onz * (b.d / 2 + foot) : b.z + t);
      const ry = Math.atan2(onx, onz);
      const bo = blockOf(b.x, b.z), bc = blockCenter(bo.i, bo.j);
      if (Math.abs(px - bc.x) < 31 && Math.abs(pz - bc.z) < 31) {
        G(fm).addGeo(box(sw, sh, 0.4, px, 0, pz, ry, T, 1 / 12.8, { rx: -tilt }));
        this.col.add({ x: px - onx * foot * 0.5, z: pz - onz * foot * 0.5, hx: onx ? foot * 0.5 + 0.3 : sw / 2, hz: onz ? foot * 0.5 + 0.3 : sw / 2, y0: 0, y1: sh * 0.5, kind: 'prop' });
      }
    }
    // Entulho ao pé do lado danificado
    if (b.damage >= 1) {
      const n = b.damage === 2 ? rng.int(2, 3) : rng.int(0, 1);
      for (let k = 0; k < n; k++) {
        const side = dmgSide >= 0 ? dmgSide : rng.int(0, 3); if (b.enterable && side === b.door) continue;
        const t = rng.range(-0.35, 0.35); const off = rng.range(2.5, 4.0);
        const x = side === 1 ? xmax + off : side === 3 ? xmin - off : b.x + t * b.w, z = side === 0 ? zmin - off : side === 2 ? zmax + off : b.z + t * b.d;
        const bo = blockOf(b.x, b.z), bc = blockCenter(bo.i, bo.j);
        if (Math.abs(x - bc.x) > 30 || Math.abs(z - bc.z) > 30 || (this.plan.playgrounds || []).some((p) => Math.abs(p.x - x) < 14 && Math.abs(p.z - z) < 14)) continue;
        buildProp({ type: 'rubble', x, z, rot: rng.range(0, 6), s: rng.range(0.7, 1.2) }, this.X);
      }
    }
    if (b.damage === 2 && b.floors >= 4 && rng.chance(0.3) && this.columns.length < 40) this.columns.push({ x: b.x, y: H * 0.85, z: b.z, s: rng.range(0.7, 1.2) });
    // Colisão e térreo
    const y0 = b.enterable ? GROUND - 0.05 : 0;
    if (b.enterable) this.groundFloor(b, G, rng, gface, shade);
    if (!shaped && roof) {
      // telhado inclinado: faixas em degraus que seguem a inclinação (dá para andar e ficar em cima)
      this.col.add({ x: b.x, z: b.z, hx: b.w / 2, hz: b.d / 2, y0, y1: H, kind: 'building', b });
      const alongX = b.w >= b.d, o = 0.45, hw = (alongX ? b.d : b.w) / 2 + o, L = (alongX ? b.w : b.d) / 2 + o, n = Math.max(4, Math.ceil(roof.rise / 0.32));
      for (let k = 0; k < n; k++) {
        const u0 = (k / n) * hw, u1 = ((k + 1) / n) * hw, yk = roof.y + roof.rise * (1 - (u0 + u1) / 2 / hw);
        const half = roof.hip ? Math.max(0.3, L - (hw - u1)) : L - o;
        for (const sg of [-1, 1]) {
          const c = (u0 + u1) / 2 * sg, w = (u1 - u0) / 2 + 0.02;
          this.col.add(alongX ? { x: b.x, z: b.z + c, hx: half, hz: w, y0: H - 0.3, y1: yk, kind: 'building', b } : { x: b.x + c, z: b.z, hx: w, hz: half, y0: H - 0.3, y1: yk, kind: 'building', b });
        }
      }
    } else if (b.damage > 0 && hs) {
      // prédio danificado: o topo segue cada parte (buracos e partes desabadas ficam mais baixos), para dá para ficar em cima de qualquer pedaço
      const g = hs.map((v, k) => Math.max(0, Math.min(v, shp[k] > 0 ? Infinity : 0)) > 0 ? Math.round(v * 10) / 10 : 0);
      for (const r of mergeCells(g, nx, nz)) if (r.v > y0 + 0.1) this.col.add({ x: xmin + (r.i0 + r.i1) / 2 * cw, z: zmin + (r.j0 + r.j1) / 2 * cd, hx: (r.i1 - r.i0) / 2 * cw, hz: (r.j1 - r.j0) / 2 * cd, y0, y1: r.v, kind: 'building', b });
    } else if (!shaped) this.col.add({ x: b.x, z: b.z, hx: b.w / 2, hz: b.d / 2, y0, y1: H, kind: 'building', b });
    else for (const r of mergeCells(shp, nx, nz)) {
      this.col.add({ x: xmin + (r.i0 + r.i1) / 2 * cw, z: zmin + (r.j0 + r.j1) / 2 * cd, hx: (r.i1 - r.i0) / 2 * cw, hz: (r.j1 - r.j0) / 2 * cd, y0, y1: r.v + (b.damage === 0 ? 0 : 1), kind: 'building', b });
    }
    if (b.damage === 0 && !roof) { b.roofH = H; this.roofs.push(b); }
  }

  // Telhado inclinado (duas águas ou quatro águas) para casas
  roofGeo(b, G, r, T, rng) {
    const o = 0.45, x0 = b.x - b.w / 2 - o, x1 = b.x + b.w / 2 + o, z0 = b.z - b.d / 2 - o, z1 = b.z + b.d / 2 + o;
    const y = r.y, top = y + r.rise, C = r.col, wall = [T[0] * 0.92, T[1] * 0.92, T[2] * 0.92];
    const alongX = b.w >= b.d; const R = G('corr');
    if (alongX) {
      const zc = b.z; const ins = r.hip ? Math.min(b.d / 2, b.w / 2) : 0; const xa = x0 + ins, xb = x1 - ins;
      R.face([[x0, y, z0], [x1, y, z0], [xb, top, zc], [xa, top, zc]], [0, 1, -1], C, 0.5);
      R.face([[x1, y, z1], [x0, y, z1], [xa, top, zc], [xb, top, zc]], [0, 1, 1], C, 0.5);
      if (r.hip) { R.face([[x0, y, z1], [x0, y, z0], [xa, top, zc], [xa, top, zc]], [-1, 1, 0], C, 0.5); R.face([[x1, y, z0], [x1, y, z1], [xb, top, zc], [xb, top, zc]], [1, 1, 0], C, 0.5); }
      else for (const x of [b.x - b.w / 2, b.x + b.w / 2]) G('concrete').face([[x, y, b.z - b.d / 2], [x, y, b.z + b.d / 2], [x, top - 0.1, zc], [x, top - 0.1, zc]], [Math.sign(x - b.x), 0, 0], wall);
    } else {
      const xc = b.x; const ins = r.hip ? Math.min(b.d / 2, b.w / 2) : 0; const za = z0 + ins, zb = z1 - ins;
      R.face([[x0, y, z1], [x0, y, z0], [xc, top, za], [xc, top, zb]], [-1, 1, 0], C, 0.5);
      R.face([[x1, y, z0], [x1, y, z1], [xc, top, zb], [xc, top, za]], [1, 1, 0], C, 0.5);
      if (r.hip) { R.face([[x0, y, z0], [x1, y, z0], [xc, top, za], [xc, top, za]], [0, 1, -1], C, 0.5); R.face([[x1, y, z1], [x0, y, z1], [xc, top, zb], [xc, top, zb]], [0, 1, 1], C, 0.5); }
      else for (const z of [b.z - b.d / 2, b.z + b.d / 2]) G('concrete').face([[b.x - b.w / 2, y, z], [b.x + b.w / 2, y, z], [xc, top - 0.1, z], [xc, top - 0.1, z]], [0, 0, Math.sign(z - b.z)], wall);
    }
    // forro por baixo do beiral
    G('concrete').hquad(x0, z0, x1, z1, y - 0.02, 0.25, [0.45, 0.44, 0.42], true);
    if (r.chimney) { const cx = b.x + rng.range(-0.3, 0.3) * b.w, cz = b.z + rng.range(-0.3, 0.3) * b.d; G('concrete').addGeo(box(0.9, r.rise + 1.4, 0.9, cx, y, cz, 0, [0.5, 0.36, 0.3], 0.5)); }
  }

  groundFloor(b, G, rng, gface) {
    const xmin = b.x - b.w / 2, xmax = b.x + b.w / 2, zmin = b.z - b.d / 2, zmax = b.z + b.d / 2, T = WT;
    const S = {
      0: { ax: xmax, az: zmin, dx: -1, dz: 0, u0: 0, len: b.w, nx: 0, nz: 1 },
      3: { ax: xmin, az: zmin, dx: 0, dz: 1, u0: b.w, len: b.d, nx: 1, nz: 0 },
      2: { ax: xmin, az: zmax, dx: 1, dz: 0, u0: b.w + b.d, len: b.w, nx: 0, nz: -1 },
      1: { ax: xmax, az: zmax, dx: 0, dz: -1, u0: 2 * b.w + b.d, len: b.d, nx: -1, nz: 0 },
    };
    const open = { 0: [], 1: [], 2: [], 3: [] };
    const ds = S[b.door]; const dc = ds.len / 2 + rng.range(-0.2, 0.2) * Math.max(0, ds.len - 10);
    open[b.door].push({ t0: dc - 1.25, t1: dc + 1.25, top: 2.9, door: true });
    b.doors = [];
    const addDoorInfo = (s, t, side) => {
      const px = s.ax + s.dx * t, pz = s.az + s.dz * t;
      b.doors.push({ side, x: px - s.nx * 1.6, z: pz - s.nz * 1.6, xi: px + s.nx * 1.6, zi: pz + s.nz * 1.6, ox: -s.nx, oz: -s.nz });
    };
    addDoorInfo(ds, dc, b.door);
    if (b.kind === 'warehouse') { const sd = (b.door + 2) % 4; const L = S[sd].len; if (L > 12) { open[sd].push({ t0: L / 2 - 2.6, t1: L / 2 + 2.6, top: 3.6, door: true }); addDoorInfo(S[sd], L / 2, sd); } }
    if (b.breach) {
      const cand = [0, 1, 2, 3].filter((s) => s !== b.door && S[s].len > 9 && !open[s].length);
      if (cand.length) {
        const sd = rng.pick(cand); const L = S[sd].len; const w = rng.range(2.8, 4.2); const c = rng.range(2.5 + w / 2, L - 2.5 - w / 2);
        open[sd].push({ t0: c - w / 2, t1: c + w / 2, top: rng.range(2.4, 3.3), breach: true }); addDoorInfo(S[sd], c, sd);
      }
    }
    const IN = INTERIOR[roomOf(b)] || INTERIOR.house; const wc = IN.wall;
    const IN0 = [wc[0] * 0.62, wc[1] * 0.62, wc[2] * 0.62], IN1 = [wc[0] * 0.85, wc[1] * 0.85, wc[2] * 0.85], JC = [0.55, 0.54, 0.51];
    const solid = []; // pedaços de parede inteira: as janelas são abertas neles depois que os móveis estão no lugar
    for (const sd of [0, 1, 2, 3]) {
      const s = S[sd]; const ops = open[sd].sort((a, c) => a.t0 - c.t0);
      const P = (t) => [s.ax + s.dx * t, s.az + s.dz * t];
      const I = (t) => [s.ax + s.dx * t + s.nx * T, s.az + s.dz * t + s.nz * T];
      const pieces = []; let t = 0;
      for (const o of ops) { if (o.t0 > t) pieces.push([t, o.t0, 0, GROUND, null]); pieces.push([o.t0, o.t1, o.top, GROUND, o]); t = o.t1; }
      if (t < s.len) pieces.push([t, s.len, 0, GROUND, null]);
      for (const [t0, t1, y0, y1, o] of pieces) {
        if (!o) { solid.push([s, sd, t0, t1]); continue; }
        const [ax, az] = P(t0), [bx, bz] = P(t1);
        gface(ax, az, bx, bz, (s.u0 + t0) / 12.8, (s.u0 + t1) / 12.8, y0, y1);
        const ti0 = Math.max(t0, T), ti1 = Math.min(t1, s.len - T);
        if (ti1 > ti0) { const [cx, cz] = I(ti1), [ex, ez] = I(ti0); G('concrete').quad(cx, cz, ex, ez, y0, y1, ti1 * 0.25, ti0 * 0.25, y0 * 0.25, y1 * 0.25, y0 > 1 ? IN1 : IN0, IN1); }
        const mt = (t0 + t1) / 2, hl = (t1 - t0) / 2;
        this.col.add({ x: s.ax + s.dx * mt + s.nx * T / 2, z: s.az + s.dz * mt + s.nz * T / 2, hx: s.dx !== 0 ? hl : T / 2, hz: s.dz !== 0 ? hl : T / 2, y0, y1, kind: 'wall', brk: true });
        const [ix0, iz0] = I(t0), [ix1, iz1] = I(t1);
        G('concrete').face([[ax, o.top, az], [bx, o.top, bz], [ix1, o.top, iz1], [ix0, o.top, iz0]], [0, -1, 0], JC);
        for (const [tt, sg] of [[t0, 1], [t1, -1]]) { const [px, pz] = P(tt), [qx, qz] = I(tt); G('concrete').face([[px, 0, pz], [qx, 0, qz], [qx, o.top, qz], [px, o.top, pz]], [s.dx * sg, 0, s.dz * sg], JC); }
        if (o.door) { // batente escuro para leitura da porta
          const ox = -s.nx * 0.06, oz = -s.nz * 0.06; const fc = [0.22, 0.22, 0.24];
          for (const tt of [t0, t1]) { const [px, pz] = P(tt); G('plain').addGeo(box(0.14, o.top, 0.14, px + ox, 0, pz + oz, 0, fc, 1)); }
          const [mx, mz] = P(mt); G('plain').addGeo(box(s.dx !== 0 ? (t1 - t0) + 0.14 : 0.14, 0.14, s.dz !== 0 ? (t1 - t0) + 0.14 : 0.14, mx + ox, o.top, mz + oz, 0, fc, 1));
        }
        if (o.breach) {
          for (let k = 0; k < 7; k++) { const tt = rng.range(t0 - 0.5, t1 + 0.5), off = rng.range(-1.6, 1.6); const [px, pz] = P(tt); G('concrete').addGeo(box(rng.range(0.3, 0.9), rng.range(0.15, 0.45), rng.range(0.3, 0.8), px + s.nx * off, LOT_Y, pz + s.nz * off, rng.range(0, 6), [0.58, 0.56, 0.53], 0.25, { rx: rng.range(-0.3, 0.3) })); }
          for (let k = 0; k < 4; k++) { const tt = rng.chance(0.5) ? t0 : t1; const [px, pz] = P(tt); G('concrete').addGeo(box(rng.range(0.3, 0.7), rng.range(0.3, 0.8), T * 1.1, px, rng.range(0.6, o.top), pz, rng.range(0, 6), [0.6, 0.58, 0.55], 0.25, { rx: rng.range(-0.5, 0.5) })); }
          const [mx, mz] = P(mt); this.vdecal('soot', mx, o.top * 0.7, mz, -s.nx, -s.nz, 5.5);
        }
        if (o.door && KIND_SIGN[b.kind] && o === ops.find((q) => q.door)) {
          const [mx, mz] = P(mt); this.sign(KIND_SIGN[b.kind], mx - s.nx * 0.1, GROUND + 1.25, mz - s.nz * 0.1, Math.atan2(-s.nx, -s.nz), Math.min(s.len * 0.7, 9));
        }
      }
    }
    // Teto, piso e luminárias
    const ix0 = xmin + T, ix1 = xmax - T, iz0 = zmin + T, iz1 = zmax - T;
    b.inner = { x0: ix0, x1: ix1, z0: iz0, z1: iz1 };
    G('concrete').hquad(ix0, iz0, ix1, iz1, GROUND - 0.02, 0.25, [0.4, 0.39, 0.38], true);
    if (IN.floor === 'wood') G('wood').hquad(ix0, iz0, ix1, iz1, LOT_Y + 0.012, 0.5, [0.72, 0.62, 0.52]);
    else if (IN.floor === 'tile') G('tile').hquad(ix0, iz0, ix1, iz1, LOT_Y + 0.012, 0.25, [0.86, 0.86, 0.84]);
    else G('concrete').hquad(ix0, iz0, ix1, iz1, LOT_Y + 0.012, 0.25, [0.6, 0.6, 0.58]);
    this.furnish(b, rng);
    this.windowWalls(b, G, gface, solid, { IN0, IN1, JC });
  }

  // paredes inteiras do térreo, com janelas de verdade (dá para pular por elas) onde não atrapalha caixa, escada nem porta
  windowWalls(b, G, gface, solid, { IN0, IN1, JC }) {
    const T = WT, W = this.windows, r = new RNG((b.seed ^ 0x51ab3c7) >>> 0), shop = !!gface.shop, st = b.style, conts = this.containers.filter((c) => c.b === b.id && !c.level);
    const FR = shop || st === 0 || st === 4 ? [0.17, 0.18, 0.19] : r.pick([[0.72, 0.7, 0.65], [0.36, 0.27, 0.19], [0.24, 0.29, 0.28]]), SL = [0.6, 0.585, 0.55]; const noWin = b.start || b.kind === 'hq' || !W; let nb = 0;
    // medidas da janela conforme a fachada: as aberturas ficam em cima das janelas pintadas
    const w = shop ? 2.7 : st === 0 ? 2.6 : 1.66, y0 = shop ? 0.62 : st === 4 ? 1.05 : 0.98, y1 = shop ? 2.86 : st === 4 ? 2.7 : 3.26;
    for (const [s, sd, a0, a1] of solid) {
      const P = (t, k = 0) => [s.ax + s.dx * t + s.nx * k, s.az + s.dz * t + s.nz * k]; const wins = [];
      if (!noWin) for (let m = Math.ceil((s.u0 + a0) / 3.2) - 1; ; m++) {
        const c = m * 3.2 + (shop ? 1.72 : 1.6) - s.u0; if (c - w / 2 > a1 - 0.45) break; if (c - w / 2 < a0 + 0.45 || c + w / 2 > a1 - 0.45 || c - w / 2 < T + 0.3 || c + w / 2 > s.len - T - 0.3) continue;
        if (shop ? (((m % 4) + 4) % 4 & 1 ? r.chance(0.1) : r.chance(0.55)) : r.chance(st === 4 ? 0.62 : 0.34)) continue;
        const [ix, iz] = P(c, T + 0.5); if (conts.some((q) => Math.abs((q.x - ix) * s.dx + (q.z - iz) * s.dz) < w / 2 + 0.75 && Math.abs((q.x - ix) * s.nx + (q.z - iz) * s.nz) < 1.3)) continue;
        if (b.stair && (Math.hypot(b.stair.x - ix, b.stair.z - iz) < 2.6 || Math.hypot(b.stair.fx - ix, b.stair.fz - iz) < 1.2)) continue;
        let bad = false; for (const q of this.col.query(ix - 1.2, iz - 1.2, ix + 1.2, iz + 1.2)) { if (q.kind === 'wall' || q.kind === 'building' || q.kind === 'ground' || q.y1 < 0.5 || q.y0 > 1.8) continue; if (Math.abs((q.x - ix) * s.dx + (q.z - iz) * s.dz) < q.hx + 0.55 && Math.abs((q.x - ix) * s.nx + (q.z - iz) * s.nz) < q.hx + 0.9) { bad = true; break; } } if (bad) continue;
        wins.push(c);
      }
      const seg = (t0, t1, h0, h1) => { if (t1 - t0 < 0.01 || h1 - h0 < 0.01) return;
        const [ax, az] = P(t0), [bx, bz] = P(t1); gface(ax, az, bx, bz, (s.u0 + t0) / 12.8, (s.u0 + t1) / 12.8, h0, h1);
        const ti0 = Math.max(t0, T), ti1 = Math.min(t1, s.len - T); if (ti1 > ti0) { const [cx, cz] = P(ti1, T), [ex, ez] = P(ti0, T); const k0 = h0 / GROUND, k1 = h1 / GROUND, mx = (k) => IN0.map((v, i) => v + (IN1[i] - v) * k); G('concrete').quad(cx, cz, ex, ez, h0, h1, ti1 * 0.25, ti0 * 0.25, h0 * 0.25, h1 * 0.25, mx(k0), mx(k1)); }
        const mt = (t0 + t1) / 2, hl = (t1 - t0) / 2, [mx2, mz2] = P(mt, T / 2); this.col.add({ x: mx2, z: mz2, hx: s.dx !== 0 ? hl : T / 2, hz: s.dz !== 0 ? hl : T / 2, y0: h0, y1: h1, kind: 'wall', brk: true }); };
      let t = a0;
      for (const c of wins) {
        const t0 = c - w / 2, t1 = c + w / 2; seg(t, t0, 0, GROUND); seg(t0, t1, 0, y0); seg(t0, t1, y1, GROUND); t = t1;
        // espessura da parede em volta do vão
        const [ax, az] = P(t0), [bx, bz] = P(t1), [ix0, iz0] = P(t0, T), [ix1, iz1] = P(t1, T);
        G('concrete').face([[ax, y1, az], [bx, y1, bz], [ix1, y1, iz1], [ix0, y1, iz0]], [0, -1, 0], JC); G('concrete').face([[ax, y0, az], [bx, y0, bz], [ix1, y0, iz1], [ix0, y0, iz0]], [0, 1, 0], SL);
        for (const [tt, sg] of [[t0, 1], [t1, -1]]) { const [px, pz] = P(tt), [qx, qz] = P(tt, T); G('concrete').face([[px, y0, pz], [qx, y0, qz], [qx, y1, qz], [px, y1, pz]], [s.dx * sg, 0, s.dz * sg], JC); }
        // caixilho, peitoril de pedra por fora e soleira por dentro
        const bx3 = (m, q0, q1, h0, h1, k0, k1, col) => { const [x, z] = P((q0 + q1) / 2, (k0 + k1) / 2), L = q1 - q0, D = k1 - k0; G(m).addGeo(box(s.dx !== 0 ? L : D, h1 - h0, s.dx !== 0 ? D : L, x, h0, z, 0, col, 1)); };
        const f = 0.055, k0 = T * 0.42, k1 = T * 0.42 + 0.07; bx3('plain', t0, t1, y0, y0 + f, k0, k1, FR); bx3('plain', t0, t1, y1 - f, y1, k0, k1, FR); bx3('plain', t0, t0 + f, y0 + f, y1 - f, k0, k1, FR); bx3('plain', t1 - f, t1, y0 + f, y1 - f, k0, k1, FR);
        bx3('concrete', t0 - 0.1, t1 + 0.1, y0 - 0.09, y0 + 0.005, -0.09, 0.1, SL); bx3('concrete', t0 - 0.05, t1 + 0.05, y0 - 0.05, y0 + 0.006, T - 0.08, T + 0.1, SL); if (!shop && st !== 0) bx3('concrete', t0 - 0.1, t1 + 0.1, y1, y1 + 0.13, -0.045, 0.02, SL.map((v) => v * 0.9));
        const [wx, wz] = P(c, T * 0.42 + 0.035); W.add({ id: b.id + ':' + sd + ':' + Math.round(c * 10), x: wx, z: wz, nx: s.nx, nz: s.nz, w: w - f * 2, y0: y0 + f, y1: y1 - f, b, floor: LOT_Y, broken: r.chance(b.damage ? 0.6 : 0.36), was: false }); nb++;
        const o = W.list[W.list.length - 1]; o.was = o.broken; o.sill = y0;
        if (o.broken) for (let k = 0; k < 7; k++) { const [px, pz] = P(c + r.range(-w / 2, w / 2), r.chance(0.6) ? T + r.range(0.1, 1.2) : -r.range(0.1, 0.9)); G('shard').addGeo(box(r.range(0.06, 0.26), 0.008, r.range(0.05, 0.2), px, LOT_Y + 0.02, pz, r.range(0, 6), [1, 1, 1], 1)); }
      }
      seg(t, a1, 0, GROUND);
    }
    b.windows = nb;
  }

  // corte do desabamento: lajes quebradas aparecendo, cômodos abertos, ferros e entulho
  halfRuin(b, G, hs, r) {
    const { xmin, zmin, cw, cd, nx, nz } = b.cells; const DK = [0.2, 0.18, 0.16], SL = [0.56, 0.55, 0.52], RB = [0.25, 0.24, 0.23];
    const n = b.half.ax ? nx : nz; const broken = (i, j) => { let k = b.half.ax ? i : j; if (b.half.flip) k = n - 1 - k; return k >= b.half.cut; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (!broken(i, j)) continue; const a = hs[j * nx + i];
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz || broken(ii, jj)) continue;
        const top = hs[jj * nx + ii]; if (top < a + FLOOR * 0.9) continue;
        // aresta compartilhada (lado da célula quebrada)
        const ex = di ? xmin + (di > 0 ? i + 1 : i) * cw : xmin + (i + 0.5) * cw, ez = dj ? zmin + (dj > 0 ? j + 1 : j) * cd : zmin + (j + 0.5) * cd;
        const len = di ? cd : cw, ry = di ? Math.PI / 2 : 0; const ox = -di * 0.06, oz = -dj * 0.06;
        // cômodos expostos: cada andar mostra a parede pintada do cômodo (cores diferentes), a laje e o rodapé
        const tint = () => { const c = r.pick([[0.86, 0.82, 0.72], [0.74, 0.8, 0.78], [0.84, 0.74, 0.66], [0.78, 0.76, 0.84], [0.9, 0.88, 0.84], [0.7, 0.62, 0.52]]); const k = r.range(0.85, 1.05); return [c[0] * k, c[1] * k, c[2] * k]; };
        for (let y = Math.max(GROUND, a); y < top - 0.3; y += FLOOR) { const fh = Math.min(FLOOR, top - y); const tc = tint();
          G('plaster').addGeo(box(len, fh - 0.28, 0.1, ex + ox, y, ez + oz, ry, tc, 0.4));
          G('concrete').addGeo(box(len, 0.28, 0.12, ex + ox * 0.5, y + fh - 0.28, ez + oz * 0.5, ry, [0.6, 0.58, 0.55], 0.5)); // laje
          G('plain').addGeo(box(len, 0.1, 0.13, ex + ox * 0.6, y, ez + oz * 0.6, ry, [0.35, 0.28, 0.22], 1)); // rodapé
          if (r.chance(0.35)) G('plaster').addGeo(box(r.range(0.6, 1.4), r.range(0.4, 0.9), 0.02, ex + ox * 1.3 + (di ? 0 : r.range(-len / 3, len / 3)), y + r.range(1.0, 1.6), ez + oz * 1.3 + (dj ? 0 : r.range(-len / 3, len / 3)), ry, [r.range(0.2, 0.7), r.range(0.2, 0.6), r.range(0.2, 0.5)], 1)); // quadro na parede
        }
        // borda rasgada de tijolo à vista nas duas pontas do corte, em degraus irregulares
        for (const sgn of [-1, 1]) { let w = r.range(0.3, 0.9);
          for (let y = a; y < top - 0.2; y += 0.55) { w = Math.max(0.2, Math.min(1.5, w + r.range(-0.35, 0.35))); const hh = Math.min(0.55, top - y);
            const t = sgn * (len / 2 - w / 2); G('brick').addGeo(box(w, hh, 0.32, ex - di * 0.1 + (di ? 0 : t), y, ez - dj * 0.1 + (dj ? 0 : t), ry, [0.95, 0.9, 0.86], 0.9)); } }
        // pedaços de tijolo soltos no topo da parte que caiu
        for (let k = 0; k < 6; k++) G('brick').addGeo(box(r.range(0.25, 0.6), r.range(0.12, 0.3), r.range(0.15, 0.35), ex - di * r.range(0.3, 2) + (di ? 0 : r.range(-len / 2, len / 2)), a, ez - dj * r.range(0.3, 2) + (dj ? 0 : r.range(-len / 2, len / 2)), r.range(0, 3), [0.9, 0.85, 0.8], 0.9, { rx: r.range(-0.5, 0.5), rz: r.range(-0.5, 0.5) }));
        for (let y = GROUND; y <= top + 0.01; y += FLOOR) {
          if (y < a - 0.1) continue;
          // janela quebrada: moldura com cacos de vidro presos nos cantos
          if (r.chance(0.55) && y + 2 < top) { const t = (di ? 0 : r.range(-len / 4, len / 4)), u = (dj ? 0 : r.range(-len / 4, len / 4)); const wx = ex - di * 0.02 + t, wz = ez - dj * 0.02 + u;
            for (let q = 0; q < 3; q++) G('shard').addGeo(box(r.range(0.15, 0.5), r.range(0.2, 0.7), 0.01, wx + (di ? 0 : r.range(-0.6, 0.6)), y + 1.0 + r.range(0, 0.8), wz + (dj ? 0 : r.range(-0.6, 0.6)), ry, [1, 1, 1], 1, { rz: r.range(-0.9, 0.9) })); }
          for (let s = 0; s < 3; s++) { const sl = len / 3; const t = (s - 1) * sl; const out = r.range(0.25, 1.3);
            G('concrete').addGeo(box(sl * r.range(0.75, 1), 0.26, out, ex + (di ? -di * out / 2 : t), y - 0.26 - r.range(0, 0.2), ez + (dj ? -dj * out / 2 : t), ry, SL, 0.5, { rx: r.range(-0.12, 0.12), rz: r.range(-0.1, 0.1) }));
            if (r.chance(0.6)) for (let k = 0; k < 3; k++) G('plain').addGeo(box(0.03, 0.03, r.range(0.4, 1.2), ex + (di ? -di * (out + 0.3) : t + r.range(-1, 1)), y - 0.15, ez + (dj ? -dj * (out + 0.3) : t + r.range(-1, 1)), ry + r.range(-0.4, 0.4), [0.25, 0.18, 0.12], 1, { rx: r.range(-0.5, 0.2) }));
          }
          if (r.chance(0.5)) G('concrete').addGeo(box(0.12, FLOOR - 0.3, r.range(0.6, 2), ex - di * 0.5, y, ez - dj * 0.5, ry + Math.PI / 2, [0.78, 0.74, 0.68], 0.5, { rz: r.range(-0.15, 0.15) })); // pedaço de parede interna
        }
      }
      // entulho em cima da parte desabada e no chão em volta
      const cx = xmin + (i + 0.5) * cw, cz = zmin + (j + 0.5) * cd;
      for (let k = 0; k < 9; k++) G('concrete').addGeo(box(r.range(0.5, 2.2), r.range(0.3, 1.1), r.range(0.5, 2), cx + r.range(-cw / 2, cw / 2), a - 0.1, cz + r.range(-cd / 2, cd / 2), r.range(0, 3), RB, 0.5, { rx: r.range(-0.4, 0.4), rz: r.range(-0.4, 0.4) }));
      for (let k = 0; k < 7; k++) G('shard').addGeo(box(r.range(0.1, 0.35), 0.01, r.range(0.1, 0.3), cx + r.range(-cw / 2, cw / 2), a + 0.02, cz + r.range(-cd / 2, cd / 2), r.range(0, 3), [1, 1, 1], 1));
      for (let k = 0; k < 4; k++) G('brick').addGeo(box(r.range(0.3, 0.9), r.range(0.15, 0.4), r.range(0.2, 0.5), cx + r.range(-cw / 2, cw / 2), a - 0.05, cz + r.range(-cd / 2, cd / 2), r.range(0, 3), [0.9, 0.85, 0.8], 0.9, { rx: r.range(-0.4, 0.4) }));
      const edgeX = i === 0 ? -1 : i === nx - 1 ? 1 : 0, edgeZ = j === 0 ? -1 : j === nz - 1 ? 1 : 0;
      if ((edgeX || edgeZ) && !b.enterable) for (let k = 0; k < 7; k++) { const px = cx + edgeX * (cw / 2 + r.range(0.5, 3)) + (edgeX ? 0 : r.range(-cw / 2, cw / 2)), pz = cz + edgeZ * (cd / 2 + r.range(0.5, 3)) + (edgeZ ? 0 : r.range(-cd / 2, cd / 2));
        G('concrete').addGeo(box(r.range(0.6, 2.4), r.range(0.3, 1.2), r.range(0.6, 2), px, 0, pz, r.range(0, 3), RB, 0.5, { rx: r.range(-0.3, 0.3) })); }
    }
  }

  furnish(b, rng) {
    const IN = INTERIOR[roomOf(b)] || INTERIOR.house; const r = b.inner;
    const group = new THREE.Group(); group.visible = false; this.group.add(group);
    const gbs = new Map(); const G = (m) => { let x = gbs.get(m); if (!x) { x = new GB(); gbs.set(m, x); } return x; };
    const Xi = { rng, add: (m, g) => G(m).addGeo(g), col: (bx) => this.col.add(bx), decal: () => {}, sign: () => {} };
    const keep = this.npcKeep.filter((p) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1);
    const door = b.doors[0]; const doors = b.doors;
    // escada para os andares de cima (e às vezes para o subsolo), no canto mais longe da porta
    if (b.floors >= 2 && b.cells && !b.start && b.kind !== 'hq' && (r.x1 - r.x0) > 7 && (r.z1 - r.z0) > 7 && door) {
      const cs = [[r.x0, r.z0, 1, 1], [r.x1, r.z0, -1, 1], [r.x0, r.z1, 1, -1], [r.x1, r.z1, -1, -1]];
      const [cx, cz, sx, sz] = cs.reduce((a, c) => (Math.hypot(c[0] - door.xi, c[1] - door.zi) > Math.hypot(a[0] - door.xi, a[1] - door.zi) ? c : a));
      const st = { x: cx + sx * 1.3, z: cz + sz * 2.0, sx, sz };
      st.fx = st.x + sx * 0.2; st.fz = st.z + sz * 2.9; // onde a pessoa fica para subir
      st.bx = cx + sx * 3.9; st.bz = cz + sz * 1.1; // descida para o subsolo
      if (b.round) { const kx = b.round.tier || 1, q = b.round.n < 3 ? 0.5 : 0.72; st.x = b.x + (st.x - b.x) * q * (kx < 1 ? 0.8 : 1); st.z = b.z + (st.z - b.z) * q * (kx < 1 ? 0.75 : 1); st.fx = st.x + sx * 0.2; st.fz = st.z + sz * 2.9; st.bx = st.x + sx * 2.6; st.bz = st.z - sz * 0.9; }
      b.stair = st; b.basement = new RNG((b.seed ^ 0x9e3779b9) >>> 0).chance(['house', 'apartment', 'tower', 'hospital', 'police', 'school', 'shop', 'military', 'barracks'].includes(b.kind) ? 0.5 : 0.25);
      keep.push({ x: st.x, z: st.z }, { x: st.x, z: st.z + sz * 1.6 }, { x: st.fx, z: st.fz }); if (b.basement) keep.push({ x: st.bx, z: st.bz });
    }
    const conts = [];
    const wallPos = (side, t, inset) => {
      if (side === 0) return { x: r.x0 + t, z: r.z0 + inset, rot: 0 };
      if (side === 2) return { x: r.x0 + t, z: r.z1 - inset, rot: Math.PI };
      if (side === 3) return { x: r.x0 + inset, z: r.z0 + t, rot: Math.PI / 2 };
      return { x: r.x1 - inset, z: r.z0 + t, rot: -Math.PI / 2 };
    };
    const lenOf = (side) => (side === 0 || side === 2 ? r.x1 - r.x0 : r.z1 - r.z0);
    const okSpot = (x, z) => doors.every((d) => Math.hypot(d.xi - x, d.zi - z) > 2.6) && conts.every((c) => Math.hypot(c.x - x, c.z - z) > 1.4) && keep.every((p) => Math.hypot(p.x - x, p.z - z) > 1.6);
    const tier = Math.max(IN.tier || 1, DISTRICTS[b.district]?.danger || 1);
    const put = (type, side, t, extra = {}) => {
      const p = wallPos(side, t, 0.42);
      const c = { id: extra.id || 'c' + this.containers.length, type, x: p.x, y: LOT_Y + 0.012, z: p.z, rot: p.rot, tier: extra.tier || tier, interior: true, b: b.id, ...extra };
      this.containers.push(c); conts.push(c); buildContainer(c, Xi); c.built = true; return c;
    };
    if (IN.special) {
      const side = (b.door + 2) % 4; const L = lenOf(side); const sp = SPECIAL_CONT[IN.special];
      let t = L / 2; const p = wallPos(side, t, 0.42); if (!okSpot(p.x, p.z)) t = L * 0.3;
      put(sp.type, side, t, { id: IN.special, name: sp.name, tier: sp.tier, mission: true });
      b.anchor = wallPos(side, t, 1.4);
    }
    const area = (r.x1 - r.x0) * (r.z1 - r.z0);
    const n = rng.int(IN.n[0], IN.n[1]) + Math.min(3, Math.floor(area / 500));
    const types = rng.shuffle(IN.cont.slice());
    for (let k = 0, tries = 0; k < n && tries < 60; tries++) {
      const side = rng.int(0, 3); if (side === b.door && rng.chance(0.7)) continue;
      const L = lenOf(side); if (L < 2.2) continue;
      const t = rng.range(0.9, L - 0.9); const p = wallPos(side, t, 0.42);
      if (!okSpot(p.x, p.z)) continue;
      put(types[k % types.length], side, t); k++;
    }
    if (rng.chance(0.12)) { const side = rng.int(0, 3); const t = rng.range(1, lenOf(side) - 1); const p = wallPos(side, t, 1.2); if (okSpot(p.x, p.z)) put('corpo', side, t, { tier }); }
    // Móveis em grade, deixando corredor livre a partir das portas
    const cell = 3.6, margin = 1.7;
    const dens = this.q === 0 ? 0.3 : 0.5;
    const cx0 = r.x0 + margin, cx1 = r.x1 - margin, cz0 = r.z0 + margin, cz1 = r.z1 - margin;
    const nxC = Math.max(0, Math.floor((cx1 - cx0) / cell)), nzC = Math.max(0, Math.floor((cz1 - cz0) / cell));
    const ox = (cx1 - cx0 - nxC * cell) / 2, oz = (cz1 - cz0 - nzC * cell) / 2;
    const segDist = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az; const t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(px - ax - vx * t, pz - az - vz * t); };
    const rowRot = (r.x1 - r.x0) >= (r.z1 - r.z0) ? 0 : Math.PI / 2;
    for (let a = 0; a < nxC; a++) for (let c = 0; c < nzC; c++) {
      const x = cx0 + ox + (a + 0.5) * cell, z = cz0 + oz + (c + 0.5) * cell;
      if (doors.some((d) => segDist(x, z, d.xi, d.zi, b.x, b.z) < 2.2)) continue;
      if (keep.some((p) => Math.hypot(p.x - x, p.z - z) < 2.6)) continue;
      if (conts.some((q) => Math.hypot(q.x - x, q.z - z) < 1.8)) continue;
      if (!rng.chance(dens)) continue;
      const type = rng.pick(IN.furn);
      const rot = IN.rows ? rowRot + (rng.chance(0.5) ? Math.PI : 0) : rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]);
      const f = FURN[type](rng);
      for (const [m, g] of f.p) { xform(g, x, LOT_Y + 0.012, z, 0, rot, 0); G(m).addGeo(g); }
      if (f.hx) this.col.add({ x, z, hx: f.hx, hz: f.hz, rot, y0: 0, y1: LOT_Y + f.h, kind: 'furn' });
    }
    // Luminárias (algumas acesas, outras quebradas)
    for (let x = r.x0 + 3; x < r.x1 - 2; x += 6) for (let z = r.z0 + 3; z < r.z1 - 2; z += 6) {
      const k = rng.next();
      if (k < 0.4) G('glow').addGeo(box(1.2, 0.05, 0.3, x, GROUND - 0.08, z, 0, [1.5, 1.38, 1.05], 1));
      else if (k < 0.75) G('plain').addGeo(box(1.2, 0.05, 0.3, x, GROUND - 0.08, z, 0, [0.3, 0.3, 0.3], 1));
      else if (k < 0.85) G('plain').addGeo(box(1.2, 0.05, 0.3, x, GROUND - 0.9, z, rng.range(0, 3), [0.3, 0.3, 0.3], 1, { rz: 0.9 }));
    }
    if (door) G('glow').addGeo(box(0.3, 0.12, 0.1, door.xi + door.ox * 1.3, GROUND - 0.6, door.zi + door.oz * 1.3, Math.atan2(door.ox, door.oz), [3.5, 0.35, 0.2], 1));
    for (const [m, gb] of gbs) { const g = gb.geo(); if (!g) continue; g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, this.M[m]); mesh.receiveShadow = this.q >= 2; mesh.castShadow = false; mesh.matrixAutoUpdate = false; group.add(mesh); }
    this.interiors.push({ b, group, r: Math.hypot(b.w, b.d) / 2 });
  }

  collapsed(b, G, rng, opt) {
    const T = b.tint; const sy = clamp(1.8 + b.floors * 0.45, 2.2, 7.5);
    const k = 0.62; const mc = [k * (0.5 + 0.5 * T[0]), k * (0.5 + 0.5 * T[1]), k * (0.5 + 0.5 * T[2])];
    G('concrete').addGeo(planarUV(sphere(1, b.x, -sy * 0.25, b.z, mc, { ico: true, detail: 2, jitter: 0.28, seed: rng.next() * 100, sx: b.w * 0.6, sy, sz: b.d * 0.6 })));
    const fm = 'facade' + b.style;
    for (let n = 0, cnt = rng.int(3, 6); n < cnt; n++) {
      const a = rng.range(0, 6.28), rr = rng.range(0, Math.min(b.w, b.d) * 0.35);
      G(fm).addGeo(box(rng.range(4, Math.min(12, b.w)), rng.range(3, 8), 0.35, b.x + Math.cos(a) * rr, rng.range(-0.5, sy * 0.45), b.z + Math.sin(a) * rr, rng.range(0, 6.28), T, 1 / 12.8, { rx: rng.range(-1.3, -0.4) }));
    }
    for (let n = 0, cnt = rng.int(1, 2); n < cnt; n++) {
      const cx = rng.chance(0.5) ? -1 : 1, cz = rng.chance(0.5) ? -1 : 1;
      const px = b.x + cx * b.w / 2, pz = b.z + cz * b.d / 2;
      const hh = GROUND + FLOOR * rng.int(0, Math.max(0, Math.min(3, b.floors - 1)));
      const l1 = rng.range(3, Math.max(3.5, b.w * 0.5)), l2 = rng.range(3, Math.max(3.5, b.d * 0.5));
      const ax = px - cx * l1 / 2, az = pz - cz * 0.175; G(fm).addGeo(box(l1, hh, 0.35, ax, 0, az, 0, T, 1 / 12.8));
      const bx2 = px - cx * 0.175, bz2 = pz - cz * l2 / 2; G(fm).addGeo(box(0.35, hh, l2, bx2, 0, bz2, 0, T, 1 / 12.8));
      if (!opt.distant) { this.col.add({ x: ax, z: az, hx: l1 / 2, hz: 0.2, y0: 0, y1: hh, kind: 'wall', brk: true }); this.col.add({ x: bx2, z: bz2, hx: 0.2, hz: l2 / 2, y0: 0, y1: hh, kind: 'wall', brk: true }); }
    }
    for (let n = 0; n < 8; n++) G('metal').addGeo(box(0.05, rng.range(1, 3), 0.05, b.x + rng.range(-0.3, 0.3) * b.w, rng.range(0, sy * 0.6), b.z + rng.range(-0.3, 0.3) * b.d, 0, [0.36, 0.2, 0.12], 1, { rx: rng.range(-0.8, 0.8), rz: rng.range(-0.8, 0.8) }));
    if (opt.distant) return;
    this.col.add({ x: b.x, z: b.z, hx: b.w * 0.42, hz: b.d * 0.42, y0: 0, y1: sy * 0.75, kind: 'rubble' });
    if (rng.chance(0.65)) {
      const side = rng.int(0, 3); const off = 1.2;
      const x = side === 1 ? b.x + b.w * 0.42 + off : side === 3 ? b.x - b.w * 0.42 - off : b.x + rng.range(-0.3, 0.3) * b.w;
      const z = side === 0 ? b.z - b.d * 0.42 - off : side === 2 ? b.z + b.d * 0.42 + off : b.z + rng.range(-0.3, 0.3) * b.d;
      this.containers.push({ id: 'c' + this.containers.length, type: 'entulho', x, y: LOT_Y, z, rot: rng.range(0, 6), tier: DISTRICTS[b.district]?.danger || 1 });
    }
    if (rng.chance(0.3) && this.columns.length < 40) this.columns.push({ x: b.x, y: sy, z: b.z, s: rng.range(0.6, 1.1) });
    if (rng.chance(0.15) && this.fires.length < 120) this.fires.push({ x: b.x + rng.range(-2, 2), y: sy * 0.6, z: b.z + rng.range(-2, 2), s: rng.range(1, 1.8), smoke: true });
  }

  prop(p) {
    if (!p.club && this.inClub(p.x, p.z)) { if (p.trunk) p.trunk.removed = true; return; }
    if (p.y == null && GROUND_DECOR.has(p.type)) p.y = this.groundBase(p.x, p.z) + 0.01; // em cima da calçada / do gramado
    if (KEEP_TYPES.has(p.type) && this.keep.some((k) => Math.hypot(k.x - p.x, k.z - p.z) < 7)) { if (p.trunk) p.trunk.removed = true; return; }
    buildProp(p, this.X);
  }

  // ---------- Locais especiais (missões) ----------
  buildSpecials() {
    const sp = this.plan.special;
    const add = (type, x, z, rot, extra) => { const c = { id: extra.id, type, x, y: this.groundBase(x, z), z, rot, tier: extra.tier || 2, ...extra }; this.containers.push(c); return c; };
    (sp.cargo || []).forEach((c, k) => add('carga', c.x, c.z, k * 0.7, { id: 'carga' + (k + 1), tier: 3, mission: true, name: 'Carga perdida' }));
    if (sp.colonel) add('coronel', sp.colonel.x, sp.colonel.z, 0.6, { id: 'coronel', tier: 3, mission: true });
    if (sp.heli) add('caixa_militar', sp.heli.x, sp.heli.z, 0.7, { id: 'peca3', name: 'Caixa do helicóptero', tier: 2, mission: true });
    if (sp.bunker) {
      const { x, z } = sp.bunker;
      // Porta blindada (abre com o cartão do coronel)
      const dg = new THREE.Group();
      const door = new THREE.Mesh(merge2([box(5.0, 3.6, 0.5, 0, 0, 0, 0, [0.38, 0.4, 0.36], 0.4), box(4.8, 0.3, 0.52, 0, 0.4, 0, 0, [0.85, 0.65, 0.05], 1), box(4.8, 0.3, 0.52, 0, 3.0, 0, 0, [0.85, 0.65, 0.05], 1), box(0.5, 0.5, 0.56, 1.6, 1.6, 0, 0, [0.2, 0.2, 0.2], 1)]), this.M.metal);
      door.castShadow = true; door.receiveShadow = true; dg.add(door); dg.position.set(x, LOT_Y, z + 9); this.group.add(dg);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.3, 0.2) })); lamp.position.set(1.6, 2.4, 0.3); dg.add(lamp);
      const bx = this.col.add({ x, z: z + 9, hx: 2.5, hz: 0.35, y0: 0, y1: 3.9, kind: 'door' });
      const self = this;
      this.doors.bunker = {
        open: false, t: 0, mesh: door, lamp, box: bx, x, z: z + 10.5,
        unlock() { if (this.open) return; this.open = true; self.col.remove(this.box); self.nav.unmarkBox(this.box, self.col); this.lamp.material.color.setRGB(0.3, 4, 0.5); },
        update(dt) { if (this.open && this.t < 1) { this.t = Math.min(1, this.t + dt / 2.5); this.mesh.position.y = this.t * 3.4; } },
        setOpen() { this.unlock(); this.t = 1; this.mesh.position.y = 3.4; },
      };
      // Ogiva Ômega
      const og = new THREE.Group();
      const caseM = new THREE.Mesh(merge2([box(1.6, 0.7, 0.9, 0, 0, 0, 0, [0.3, 0.34, 0.24], 0.5), box(1.62, 0.12, 0.92, 0, 0.35, 0, 0, [0.85, 0.65, 0.05], 1)]), this.M.metal);
      const war = new THREE.Mesh(merge2([cyl(0.22, 0.22, 1.1, 14, 0, 0, 0, [0.75, 0.75, 0.72], 0.5, { rz: Math.PI / 2 }), sphere(0.22, 0.55, 0, 0, [0.75, 0.75, 0.72], { ws: 12, hs: 8 })]), this.M.metal);
      war.position.set(-0.1, 0.95, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 3, 2.4) })); ring.rotation.y = Math.PI / 2; ring.position.set(-0.1, 0.95, 0);
      og.add(caseM, war, ring); og.position.set(x, LOT_Y, z - 6.4); og.traverse((o) => { o.castShadow = true; }); this.group.add(og);
      this.dyn.ogiva = og;
      this.col.add({ x, z: z - 6.4, hx: 0.8, hz: 0.45, y0: 0, y1: 1.0, kind: 'prop' });
      add('ogiva', x, z - 5.7, 0, { id: 'ogiva', tier: 3, mission: true, name: 'Ogiva Ômega' });
      add('caixa_militar', x - 8, z - 6, Math.PI / 2, { id: 'bunker1', tier: 3 });
      add('armario_armas', x + 9.5, z + 2, -Math.PI / 2, { id: 'bunker2', tier: 3 });
    }
  }

  scatterDecals() {
    const rng = new RNG(808); const rr = this.roadRects;
    for (let n = 0; n < 150; n++) { const r = rr[rng.int(0, rr.length - 1)]; this.decal('scorch', rng.range(r[0], r[2]), rng.range(r[1], r[3]), rng.range(3, 8)); }
    // manchas de sujeira e óleo pelas ruas e calçadas
    for (let n = 0; n < 700; n++) { const r = rr[rng.int(0, rr.length - 1)]; const w = r[2] - r[0] > r[3] - r[1]; const x = rng.range(r[0], r[2]), z = rng.range(r[1], r[3]); this.decal('scorch', w ? x : x + rng.sign() * rng.range(4, 10), w ? z + rng.sign() * rng.range(4, 10) : z, rng.range(1.2, 3.2)); }
    for (let n = 0; n < 50; n++) { const r = rr[rng.int(0, rr.length - 1)]; this.decal(rng.chance(0.6) ? 'ichor' : 'blood', rng.range(r[0], r[2]), rng.range(r[1], r[3]), rng.range(1.5, 3.5)); }
    for (let n = 0; n < 26; n++) { const a = rng.range(0, 6.28), d = rng.range(10, CRATER_R - 10); this.decal('creep', Math.cos(a) * d, Math.sin(a) * d, rng.range(12, 26)); }
    for (let n = 0; n < 20; n++) { const a = rng.range(0, 6.28), d = rng.range(30, CRATER_R); this.decal('crater', Math.cos(a) * d, Math.sin(a) * d, rng.range(10, 22)); }
  }

  // ---------- Barreira de energia nas bordas do mapa ----------
  buildBarrier() {
    const u = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() } }; this.barrierU = u;
    const mat = new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uTime; uniform vec3 uPlayer; varying vec3 vW;
        float hexd(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0,1.73))), p.x); }
        void main(){
          vec2 q = vec2(abs(vW.x) > ${(MAP.HALF - 1).toFixed(1)} ? vW.z : vW.x, vW.y) * 0.16;
          vec2 r = vec2(1.0, 1.73), h = r * 0.5;
          vec2 a = mod(q, r) - h, b = mod(q - h, r) - h;
          vec2 g = dot(a,a) < dot(b,b) ? a : b;
          float edge = smoothstep(0.40, 0.5, hexd(g));
          float d = distance(vW.xz, uPlayer.xz);
          float near = smoothstep(80.0, 4.0, d);
          float scan = 0.5 + 0.5 * sin(vW.y * 0.2 - uTime * 2.2 + q.x);
          float fade = smoothstep(170.0, 10.0, vW.y) * smoothstep(-1.0, 3.0, vW.y);
          float al = (0.03 + edge * (0.06 + near * 0.55) + near * 0.07 * scan) * fade;
          gl_FragColor = vec4(vec3(0.25, 0.95, 0.85) * al, al);
        }`,
    });
    const g = new THREE.Group();
    // o lado do mar vai mais longe para dar para nadar e explorar o oceano
    const SEA = MAP.COAST + 260, H = MAP.HALF;
    // a oeste a barreira dá a volta na Serra Azul (z de -300 a 300)
    const W = SERRA.x0, ZS = 300, EAST = 940 - MOVE;
    const segs = [ // [centro x, centro z, comprimento, vertical (ao longo de z)?, lado para fora]
      [0, -H, H * 2, false, -1], [0, SEA, H * 2, false, 1],
      // a leste a barreira dá a volta na Zona Leste (aeroporto e shopping)
      [H, (-H - ZS) / 2, H - ZS, true, 1], [H, (SEA + ZS) / 2, SEA - ZS, true, 1], [EAST, 0, ZS * 2, true, 1], [(EAST + H) / 2, -ZS, EAST - H, false, -1], [(EAST + H) / 2, ZS, EAST - H, false, 1],
      [-H, (-H - ZS) / 2, H - ZS, true, -1], [-H, (SEA + ZS) / 2, SEA - ZS, true, -1],
      [W, 0, ZS * 2, true, -1], [(W - H) / 2, -ZS, -H - W, false, -1], [(W - H) / 2, ZS, -H - W, false, 1]];
    for (const [cx, cz, len, vert, out] of segs) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 180), mat); m.position.set(cx, 89, cz); m.rotation.y = vert ? Math.PI / 2 : 0; m.renderOrder = 5; m.frustumCulled = false; g.add(m);
      this.col.add({ x: vert ? cx + out : cx, z: vert ? cz : cz + out, hx: vert ? 1 : len / 2 + 2, hz: vert ? len / 2 + 2 : 1, y0: -25, y1: 400, kind: 'barrier', noRay: true });
    }
    this.barrier = g; this.group.add(g);
  }

  // ---------- Silhueta distante (fora da barreira) ----------
  buildSkyline() {
    const rng = new RNG(99);
    for (let k = 0; k < 80; k++) {
      const a = rng.range(0, Math.PI * 2), r = rng.range(560, 980);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > MAP.COAST - 30 || (Math.abs(x) < MAP.HALF + 55 && Math.abs(z) < MAP.HALF + 55) || (Math.abs(x) > MAP.HALF - 20 && Math.abs(x) < 920 && Math.abs(z) < 360)) continue;
      const floors = rng.int(3, 24), style = rng.pick([0, 1, 1, 2, 3]);
      const tint = style === 0 ? [0.85, 0.9, 1] : style === 2 ? [1, 0.92, 0.86] : [rng.range(0.78, 0.95), rng.range(0.76, 0.9), rng.range(0.7, 0.85)];
      this.buildBuilding({ id: 'sky' + k, x, z, w: rng.range(18, 42), d: rng.range(18, 42), floors, h: 4 + (floors - 1) * 3.2, style, tint, damage: rng.weighted([[0, 15], [1, 40], [2, 40], [3, 5]]), enterable: false, door: 0, kind: 'tower', seed: rng.int(0, 1e6) }, { distant: true });
    }
  }

  finalize() {
    const flat = { cast: false, receive: true };
    const cfg = { road: flat, asphalt: flat, sidewalk: flat, plaza: flat, granule: flat, dirt: flat, grass: flat, scorched: flat, glow: { cast: false, receive: false }, sign: flat, mesh: flat };
    for (const k of Object.keys(this.M)) if (k.startsWith('d_')) cfg[k] = flat;
    if (this.q === 0) for (const k of Object.keys(this.M)) cfg[k] = { cast: false, receive: (cfg[k] || {}).receive !== false }; // qualidade baixa: só os personagens fazem sombra
    this.meshes = this.B.build(this.M, this.group, cfg); this.detail.finalize(this.M, this.q);
    for (const m of this.meshes) if (m.material.transparent) m.renderOrder = 1;
    this.nav.build(this.col);
    this.nav.markBox({ x: MOUNT.x, z: MOUNT.z, hx: 78, hz: 78, rot: 0, c: 1, s: 0 }, 0); // aliens não sobem a serra
    this.drawMap();
    for (const f of this.fires) this.fx.addFire(f.x, f.y, f.z, f.s, f.smoke);
    for (const c of this.columns) this.fx.addColumn(c.x, c.y, c.z, c.s);
    this.fx.buildFlames();
  }

  // ---------- Consultas ----------
  indoorAt(x, z) {
    const { i, j } = blockOf(x, z); const list = this.byBlock.get(i + ',' + j); if (!list) return null;
    for (const b of list) { const r = b.inner; if (r && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return b; }
    return null;
  }
  update(dt, { night = 0, px = 0, pz = 0 } = {}) {
    this.time += dt;
    if (this.M.waterN) { this.M.waterN.offset.set(this.time * 0.012, this.time * 0.007); }
    if (this.M.waterU) this.M.waterU.uTime.value = this.time; if (this.M.poolU) this.M.poolU.uTime.value = this.time;
    if (this.barrierU) { this.barrierU.uTime.value = this.time; this.barrierU.uPlayer.value.set(px, 0, pz); }
    const ei = 0.22 + night * 1.3;
    for (let k = 0; k < 5; k++) this.M['facade' + k].emissiveIntensity = ei;
    for (const it of this.interiors) it.group.visible = Math.hypot(it.b.x - px, it.b.z - pz) - it.r < 48;
    for (const k in this.doors) this.doors[k].update(dt);
  }

  // ---------- Minimapa (2 m por pixel) ----------
  drawMap() {
    const S = 672, k = S / (MAP.HALF * 2); const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const X = (v) => (v + MAP.HALF) * k;
    x.fillStyle = '#1b1d1b'; x.fillRect(0, 0, S, S);
    const DC = { R: '#36402f', C: '#3a3b3e', I: '#3f3a31', M: '#343c2e', P: '#2e472b', D: '#33383d', A: '#57482c', X: '#2a1f1c', W: '#2e3a40', T: '#4a4f3a', F: '#233a26', S: '#54502f' };
    for (const bl of this.plan.blocks) { if (bl.dk === 'X' || bl.dk === 'W') continue; const cc = blockCenter(bl.i, bl.j); x.fillStyle = DC[bl.dk]; if (bl.dk === 'T' || bl.dk === 'F') x.fillRect(X(cc.x - 40), X(cc.z - 40), 80 * k, 80 * k); else x.fillRect(X(cc.x - 33), X(cc.z - 33), 66 * k, 66 * k); }
    for (let r = 10; r < 80; r += 10) { x.strokeStyle = `rgba(200,210,170,${0.08 + r / 900})`; x.beginPath(); x.arc(X(MOUNT.x), X(MOUNT.z), r * k * 0.9, 0, 6.29); x.stroke(); }
    const g = x.createRadialGradient(X(0), X(0), 4, X(0), X(0), CRATER_R * k); g.addColorStop(0, '#3a1814'); g.addColorStop(0.7, '#2c1d19'); g.addColorStop(1, '#262220');
    x.fillStyle = g; x.beginPath(); x.arc(X(0), X(0), CRATER_R * k, 0, 7); x.fill();
    x.fillStyle = '#121416'; for (const r of this.roadRects) x.fillRect(X(r[0]), X(r[1]), (r[2] - r[0]) * k, (r[3] - r[1]) * k);
    x.fillStyle = '#3b3f40'; x.fillRect(0, X(MAP.COAST - 13), S, 13 * k);
    x.fillStyle = '#10232d'; x.fillRect(0, X(MAP.COAST), S, S - X(MAP.COAST));
    for (const b of this.buildings) {
      if (b.removed) continue;
      const v = b.damage === 3 ? 70 : clamp(95 + b.floors * 4, 95, 165);
      x.fillStyle = b.damage === 3 ? '#4a4038' : b.enterable ? `rgb(${v + 12},${v + 6},${v - 10})` : `rgb(${v},${v},${v + 4})`;
      x.fillRect(X(b.x - b.w / 2), X(b.z - b.d / 2), b.w * k, b.d * k);
      if (b.enterable && b.doors) { x.fillStyle = '#ffd23f'; for (const d of b.doors) x.fillRect(X(d.x) - 1, X(d.z) - 1, 2.2, 2.2); }
    }
    x.strokeStyle = 'rgba(69,240,200,.55)'; x.lineWidth = 2; x.strokeRect(1, 1, S - 2, S - 2);
    this.mapCanvas = c;
  }
}

function merge2(list) { const gb = new GB(); for (const g of list) gb.addGeo(g); const g = gb.geo(); g.computeBoundingSphere(); return g; }

// ---------- Formatos de prédio ----------
// Altura de cada célula da planta (0 = vazio). Cada prédio ganha uma silhueta própria.
function shapeGrid(b, nx, nz, H, opt) {
  const g = new Float32Array(nx * nz).fill(H);
  if (b.kind === 'hq' || b.start || b.floors < 2 || b.special) return g;
  const r = new RNG((b.seed ^ 0x5bd1e995) >>> 0);
  const lv = (f) => Math.min(H, GROUND + Math.max(0, Math.round(f) - 1) * FLOOR);
  const F = b.floors, low = b.enterable ? GROUND : 0; // prédios com interior mantêm o térreo inteiro
  const set = (f) => { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const v = f(i, j); if (v != null) g[j * nx + i] = v; } };
  const opts = [['box', b.kind === 'warehouse' ? 6 : 2]];
  if (nx >= 2 && nz >= 2) opts.push(['L', 3], ['chanfro', nx >= 3 && nz >= 3 ? 2 : 0]);
  if (Math.max(nx, nz) >= 3) opts.push(['degraus', F >= 3 ? 3 : 1]);
  if (nx >= 3 && nz >= 3) opts.push(['U', 2], ['patio', 1.5]);
  if (nx >= 3 && nz >= 3 && F >= 5) opts.push(['escalonado', 4], ['podio', 4]);
  if (Math.max(nx, nz) >= 4 && Math.min(nx, nz) >= 2 && F >= 7) opts.push(['gemeas', 3]);
  if (Math.max(nx, nz) >= 3 && F >= 4) opts.push(['lamina', 2]);
  const kind = r.weighted(opts.filter((o) => o[1] > 0));
  const flipX = r.chance(0.5), flipZ = r.chance(0.5);
  const I = (i) => (flipX ? nx - 1 - i : i), J = (j) => (flipZ ? nz - 1 - j : j);
  if (kind === 'L') {
    const ci = Math.max(1, Math.round(nx * r.range(0.35, 0.6))), cj = Math.max(1, Math.round(nz * r.range(0.35, 0.6)));
    const wing = b.enterable ? lv(r.int(1, Math.max(1, F - 1))) : (r.chance(0.6) ? 0 : lv(Math.max(1, F * 0.4)));
    set((i, j) => (I(i) < ci && J(j) < cj ? (wing || low) : null));
  } else if (kind === 'chanfro') {
    const v = Math.max(low, lv(F * r.range(0.4, 0.7))) || (b.enterable ? GROUND : 0);
    set((i, j) => ((i === 0 || i === nx - 1) && (j === 0 || j === nz - 1) ? v : null));
  } else if (kind === 'degraus') {
    const ax = nx >= nz; const n = ax ? nx : nz; const tiers = Math.min(n, r.int(2, 3));
    const drop = r.range(0.22, 0.34);
    set((i, j) => { const t = Math.floor(((ax ? I(i) : J(j)) / n) * tiers); return lv(F * (1 - t * drop)); });
    let mx = 0; for (const v of g) mx = Math.max(mx, v); if (mx < H) set((i, j) => ((ax ? I(i) : J(j)) === 0 ? H : null));
  } else if (kind === 'U') {
    const v = b.enterable ? GROUND : 0;
    set((i, j) => (i > 0 && i < nx - 1 && J(j) < nz - 1 ? v : null));
  } else if (kind === 'patio') {
    const v = b.enterable ? GROUND : lv(1);
    set((i, j) => (i > 0 && i < nx - 1 && j > 0 && j < nz - 1 ? v : null));
  } else if (kind === 'escalonado') {
    const a = lv(F * r.range(0.45, 0.65)), c = lv(F * r.range(0.7, 0.85));
    set((i, j) => { const d = Math.min(i, j, nx - 1 - i, nz - 1 - j); return d === 0 ? a : d === 1 && nx >= 5 && nz >= 5 ? c : H; });
  } else if (kind === 'podio') {
    const p = lv(r.int(1, 3)); const tw = Math.max(1, Math.round(nx * r.range(0.4, 0.7))), td = Math.max(1, Math.round(nz * r.range(0.4, 0.7)));
    const oi = r.int(0, nx - tw), oj = r.int(0, nz - td);
    set((i, j) => (i >= oi && i < oi + tw && j >= oj && j < oj + td ? H : p));
  } else if (kind === 'gemeas') {
    const ax = nx >= nz; const n = ax ? nx : nz; const p = lv(r.int(1, 3)); const tl = Math.max(1, Math.floor(n * 0.38)); const h2 = lv(F * r.range(0.6, 0.85));
    set((i, j) => { const k = ax ? I(i) : J(j); return k < tl ? H : k >= n - tl ? h2 : p; });
  } else if (kind === 'lamina') {
    const ax = nx >= nz; const m = ax ? nz : nx; const p = lv(r.int(1, 2)); const keep = Math.max(1, Math.round(m * r.range(0.4, 0.6))); const o = r.int(0, m - keep);
    set((i, j) => { const k = ax ? j : i; return k >= o && k < o + keep ? H : p; });
  }
  // sempre há pelo menos uma célula na altura total e nenhuma abaixo do térreo em prédios com interior
  let mx = 0; for (let k = 0; k < g.length; k++) { if (b.enterable && g[k] < GROUND) g[k] = GROUND; mx = Math.max(mx, g[k]); }
  if (mx < H) g[0] = H;
  return g;
}
// Casas baixas sem dano grave ganham telhado inclinado
function pitchedRoof(b, hs, shp, H, rng) {
  if (b.kind !== 'house' || b.floors > 3 || b.damage >= 2 || b.special || b.start) return null;
  for (let k = 0; k < hs.length; k++) if (shp[k] !== H || hs[k] < H - 0.01) return null;
  const r = new RNG((b.seed * 7 + 3) >>> 0); if (r.chance(0.18)) return null;
  const C = r.pick([[0.62, 0.3, 0.22], [0.5, 0.26, 0.2], [0.36, 0.36, 0.38], [0.3, 0.34, 0.3], [0.55, 0.45, 0.35]]);
  return { y: H, rise: clamp(Math.min(b.w, b.d) * r.range(0.22, 0.34), 1.6, 4.2), hip: r.chance(0.4), col: C, chimney: r.chance(0.55) };
}
// Junta células de mesma altura em retângulos (menos colisores)
function mergeCells(g, nx, nz) {
  const used = new Uint8Array(nx * nz), out = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const v = g[j * nx + i]; if (used[j * nx + i] || v <= 0) continue;
    let i1 = i + 1; while (i1 < nx && !used[j * nx + i1] && g[j * nx + i1] === v) i1++;
    let j1 = j + 1; for (; j1 < nz; j1++) { let ok = true; for (let a = i; a < i1; a++) if (used[j1 * nx + a] || g[j1 * nx + a] !== v) { ok = false; break; } if (!ok) break; }
    for (let b = j; b < j1; b++) for (let a = i; a < i1; a++) used[b * nx + a] = 1;
    out.push({ i0: i, i1, j0: j, j1, v });
  }
  return out;
}
