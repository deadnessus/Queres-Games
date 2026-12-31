// Tapete de grama e plantas: milhares de tufos em volta do jogador. As posições dão a volta junto com você,
// então a cidade inteira parece coberta de grama sem pesar. Um mapa diz onde nasce (gramado cheio, calçada só nas frestas).
import * as THREE from 'three';
import { RNG, fbm } from '../core/utils.js';
import { MAP, DISTRICTS, blockOf, blockCenter, districtKey, HOLES, holeAt, CRATER_R, inMount, isWild } from './layout.js';
import { addWind } from '../gfx/wind.js';
import { noAO } from '../gfx/post.js';

const N = MAP.HALF * 2; // 1 ponto por metro
function buildMask(world, plan) {
  const d = new Uint8Array(N * N * 4), nav = world.nav, H = N / 2;
  const keyI = [], keyJ = []; for (let i = 0; i < N; i++) { const b = blockOf(i - H + 0.5, 0).i; keyI.push(b); keyJ.push(b); }
  const PG = plan.playgrounds || [], W = plan.waters || [], CL = plan.clubs || [];
  for (let j = 0; j < N; j++) { const z = j - H + 0.5; for (let i = 0; i < N; i++) {
    const x = i - H + 0.5, k = (j * N + i) * 4; if (z > MAP.COAST - 2 || Math.hypot(x, z) < CRATER_R - 4 || (inMount(x, z) && Math.hypot(x + 320, z + 320) < 88)) continue; const bi = keyI[i], bj = keyJ[j]; const outB = isWild(districtKey(bi, bj)) && inMount(x, z);
    if (nav && !nav.isFree(x, z)) continue; if (outB) { const n = fbm(x / 13 + 7, z / 13 + 3, 3, 0, 9); d[k] = Math.max(0, Math.min(255, (0.45 + n * 0.7) * 255)); d[k + 1] = Math.max(0, Math.min(255, world.groundBase(x, z) * 400)); d[k + 2] = 255 * n; d[k + 3] = 255; continue; }
    const dk = districtKey(bi, bj), D = DISTRICTS[dk], c = blockCenter(bi, bj), ax = Math.abs(x - c.x), az = Math.abs(z - c.z), m = Math.max(ax, az); let v; const y = world.groundBase(x, z);
    const n = fbm(x / 13 + 7, z / 13 + 3, 3, 0, 9);
    if (isWild(dk) && m <= 33) v = dk === 'F' ? 0.35 + n * 0.55 : 0.6 + n * 0.5; else if (m > 33) v = n > 0.64 ? 0.16 : 0.012; // rua: só nas rachaduras
    else if (m > 30) v = n > 0.56 ? 0.42 : 0.07; // calçada: mato nas frestas
    else if (D.ground === 'grass') v = 0.72 + n * 0.5; else if (D.ground === 'dirt') v = 0.3 + (n > 0.45 ? 0.45 : 0); else if (D.ground === 'scorched') v = 0.05;
    else v = n > 0.57 ? 0.62 : n > 0.5 ? 0.28 : 0.055; // praça e concreto: manchas de mato
    d[k] = Math.max(0, Math.min(255, v * 255)); d[k + 1] = Math.max(0, Math.min(255, y * 400)); d[k + 2] = 255 * Math.min(1, Math.max(0, n * 1.3 - 0.2)); d[k + 3] = 255;
  } }
  const wipe = (x0, z0, x1, z1) => { for (let j = Math.max(0, Math.floor(z0 + H)); j <= Math.min(N - 1, z1 + H); j++) for (let i = Math.max(0, Math.floor(x0 + H)); i <= Math.min(N - 1, x1 + H); i++) d[(j * N + i) * 4] = 0; };
  for (const p of PG) { const r = Math.abs(Math.sin(p.rot || 0)) > 0.5; wipe(p.x - (r ? 8.5 : 11.5), p.z - (r ? 11.5 : 8.5), p.x + (r ? 8.5 : 11.5), p.z + (r ? 11.5 : 8.5)); }
  if (plan.funfair) { const { x, z } = plan.funfair; for (const [a, b, r] of [[-15, 12, 8.2], [13, -8, 7.2], [6, 12, 2.6], [24, 13, 3.4]]) wipe(x + a - r, z + b - r, x + a + r, z + b + r); wipe(x - 2.6, z - 4, x + 2.6, z + 30); }
  for (const b of plan.buildings || []) if (!b.removed && b.w) wipe(b.x - b.w / 2 - 0.4, b.z - b.d / 2 - 0.4, b.x + b.w / 2 - 0.4, b.z + b.d / 2 - 0.4); // dentro dos prédios não nasce
  for (const w of W) wipe(w.x0 - 1, w.z0 - 1, w.x1 + 1, w.z1 + 1); for (const h of HOLES) wipe(h.x0 - 1, h.z0 - 1, h.x1 + 1, h.z1 + 1);
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function patch(kind, blades, h, w, spread, seed) {
  const r = new RNG(seed), pos = [], h01 = [], tone = [], nor = [], idx = [];
  const blade = (x, z, H, W, a, bend, segs, tn) => { const b0 = pos.length / 3, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= segs; i++) { const t = i / segs, k = kind === 'folha' ? W * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) : W * (1 - Math.pow(t, 1.7)), o = bend * H * t * t; for (const s of [-1, 1]) { pos.push(x + sa * o + ca * k * s, H * t * (1 - bend * 0.35 * t), z + ca * o - sa * k * s); h01.push(t); tone.push(tn); nor.push(sa * 0.35 + ca * s * 0.25, 1, ca * 0.35 - sa * s * 0.25); } } for (let i = 0; i < segs; i++) { const b = b0 + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } };
  if (kind === 'folha') for (let i = 0; i < blades; i++) blade(0, 0, h * r.range(0.6, 1.1), w * r.range(0.8, 1.2), i / blades * 6.283 + r.range(-0.3, 0.3), r.range(0.5, 1.05), 4, r.range(0.75, 1.1));
  else for (let i = 0; i < blades; i++) { const a = r.range(0, 6.283), R = Math.sqrt(r.next()) * spread; blade(Math.cos(a) * R, Math.sin(a) * R, h * r.range(0.5, 1.15), w * r.range(0.7, 1.3), r.range(0, 6.283), r.range(0.1, 0.65), i % 3 ? 2 : 3, r.range(0.72, 1.15)); }
  if (kind === 'flor') for (let f = 0; f < 3; f++) { const a = r.range(0, 6.283), x = Math.cos(a) * spread * 0.5, z = Math.sin(a) * spread * 0.5, H = h * r.range(1.1, 1.5); blade(x, z, H, 0.004, 0, 0.02, 2, 0.9); for (let q = 0; q < 7; q++) { const b0 = pos.length / 3, t = q / 7 * 6.283, c = Math.cos(t), s = Math.sin(t), L = 0.032, W2 = 0.011; pos.push(x + c * 0.006, H, z + s * 0.006, x + c * L - s * W2, H + 0.008, z + s * L + c * W2, x + c * L * 1.25, H + 0.004, z + s * L * 1.25, x + c * L + s * W2, H + 0.008, z + s * L - c * W2); for (let v = 0; v < 4; v++) { h01.push(1.02); tone.push(3); nor.push(0, 1, 0); } idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('h01', new THREE.Float32BufferAttribute(h01, 1)); g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 1)); g.setIndex(idx); return g;
}
export class Carpet {
  constructor(scene, world, plan, q) {
    this.mask = buildMask(world, plan); this.meshes = []; const rng = new RNG(4711);
    const mk = (geo, count, R, thr, sMin, sMax, tint) => {
      const im = new THREE.Mesh(geo); geo.instanceCount = count; const side = Math.ceil(Math.sqrt(count)), rnd = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) { const cx = ((i % side) + rng.next()) / side, cz = (Math.floor(i / side) + rng.next()) / side; rnd[i * 4] = cx; rnd[i * 4 + 1] = cz; rnd[i * 4 + 2] = rng.next(); rnd[i * 4 + 3] = rng.next(); }
      for (let i = count - 1; i > 0; i--) { const j = rng.int(0, i); for (let k = 0; k < 4; k++) { const t = rnd[i * 4 + k]; rnd[i * 4 + k] = rnd[j * 4 + k]; rnd[j * 4 + k] = t; } } // embaralha: dá para desenhar só uma parte sem abrir buracos
      geo.setAttribute('aR', new THREE.InstancedBufferAttribute(rnd, 4));
      const u = { uMask: { value: this.mask }, uC: { value: new THREE.Vector2() }, uR: { value: R } }; const mat = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
      mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u);
        sh.vertexShader = 'attribute float h01; attribute float tone; attribute vec4 aR; uniform sampler2D uMask; uniform vec2 uC; uniform float uR; varying float vH; varying vec3 vT;\nmat4 gInst;\n' + sh.vertexShader.replace('void main() {', `void main() {
          vec2 gp = mod(aR.xy * uR * 2.0 - uC + uR, vec2(uR * 2.0)) - uR; float gd = length(gp); vec2 gw = gp + uC; vec4 mk = textureLod(uMask, (gw + ${(N / 2).toFixed(1)}) / ${N}.0, 0.0);
          float gs = step(aR.z * ${thr.toFixed(2)}, mk.r) * step(0.004, mk.r) * (1.0 - smoothstep(uR * 0.78, uR, gd)); gs *= mix(${sMin.toFixed(2)}, ${sMax.toFixed(2)}, aR.w) * (0.7 + 0.45 * mk.b) * (0.75 + 0.35 * mk.r);
          float ga = aR.w * 39.0, gc = cos(ga) * gs, gn = sin(ga) * gs; gInst = mat4(gc, 0.0, -gn, 0.0, 0.0, gs, 0.0, 0.0, gn, 0.0, gc, 0.0, gw.x, mk.g * 0.6375 - 0.015, gw.y, 1.0);
          vH = h01; float dry = smoothstep(0.62, 0.95, fract(aR.z * 7.3 + mk.b * 0.6)); vec3 gcol = mix(vec3(${tint.join(', ')}), vec3(0.36, 0.3, 0.12), dry * 0.75) * tone * (0.82 + 0.36 * aR.w);
          if (tone > 2.0) { float f = fract(aR.z * 13.7); gcol = f < 0.3 ? vec3(0.95, 0.78, 0.08) : f < 0.6 ? vec3(0.9, 0.9, 0.92) : f < 0.8 ? vec3(0.62, 0.3, 0.8) : vec3(0.9, 0.25, 0.3); gcol *= 0.55; } vT = gcol;`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(mat3(gInst) * objectNormal + vec3(0.0, 1e-4, 0.0));');
        sh.fragmentShader = 'varying float vH; varying vec3 vT;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = vT * mix(0.3, 1.18, vH);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);').replace('#include <opaque_fragment>', `
          #if NUM_DIR_LIGHTS > 0
            outgoingLight += vT * vH * directionalLights[0].color * (0.03 + 0.22 * pow(clamp(dot(normalize(vViewPosition), -directionalLights[0].direction), 0.0, 1.0), 2.0)); // luz passando pela folha
          #endif
          #include <opaque_fragment>`); };
      mat.customProgramCacheKey = () => 'tapete' + thr + sMin + tint[0]; addWind(mat, 'carpet', { windK: 0.2, pushK: 0.85 }); if (q >= 1) noAO(mat);
      im.material = mat; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = false; im.userData.noAO = true; scene.add(im); this.meshes.push({ im, u, n: count });
    };
    // o círculo de grama fica na frente da câmera (atrás dela ninguém vê): mesma grama na tela com 1/3 a menos de trabalho
    const F = 0.8, R0 = [15, 21, 30, 36][q], R = R0 * F, K = [0.45, 1, 2, 2.6][q] * F * F; this.ahead = R0 * 0.4; this.dir = new THREE.Vector3();
    mk(patch('fio', 11, 0.42, 0.012, 0.32, 11), Math.round(7200 * K), R, 0.95, 0.7, 1.35, ['0.115', '0.225', '0.04']);
    mk(patch('folha', 9, 0.4, 0.035, 0, 12), Math.round(420 * K), R, 2.2, 0.6, 1.25, ['0.085', '0.2', '0.05']);
    mk(patch('flor', 8, 0.3, 0.01, 0.16, 13), Math.round(520 * K), R, 1.9, 0.7, 1.2, ['0.12', '0.24', '0.045']);
  }
  setDensity(k) { for (const m of this.meshes) m.im.geometry.instanceCount = Math.round(m.n * k); }
  update(cam, hidden) { const d = cam.getWorldDirection(this.dir), L = Math.hypot(d.x, d.z) || 1, a = this.ahead * Math.min(1, L * 1.4), x = cam.position.x + d.x / L * a, z = cam.position.z + d.z / L * a; for (const { im, u } of this.meshes) { im.visible = !hidden; u.uC.value.set(x, z); } }
}
