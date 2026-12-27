// Grama e mato crescendo por toda a cidade: chão, calçadas, rachaduras do asfalto, entulho e até telhados.
// Nunca em cima de coisas vivas (pessoas, aliens, animais) nem dentro das naves.
import * as THREE from 'three';
import { RNG } from '../core/utils.js';
import { MAP, CRATER_R, holeAt, HOLES } from './layout.js';
const inCrater = (x, z) => Math.hypot(x, z) < CRATER_R - 6;

function clumpGeo(blades, h, spread) {
  const pos = [], col = [], rng = new RNG(7 + blades);
  for (let i = 0; i < blades; i++) {
    const a = rng.range(0, 6.28), r = rng.range(0, spread), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const hh = h * rng.range(0.55, 1.15), w = rng.range(0.025, 0.045), lean = rng.range(-0.35, 0.35), la = rng.range(0, 6.28);
    const ox = Math.cos(la) * lean * hh, oz = Math.sin(la) * lean * hh, ca = Math.cos(a + 1.57) * w, sa = Math.sin(a + 1.57) * w;
    // lâmina: 2 triângulos (base larga, ponta fina)
    pos.push(x - ca, 0, z - sa, x + ca, 0, z + sa, x + ox * 0.5 + ca * 0.6, hh * 0.55, z + oz * 0.5 + sa * 0.6);
    pos.push(x - ca, 0, z - sa, x + ox * 0.5 + ca * 0.6, hh * 0.55, z + oz * 0.5 + sa * 0.6, x + ox * 0.5 - ca * 0.6, hh * 0.55, z + oz * 0.5 - sa * 0.6);
    pos.push(x + ox * 0.5 - ca * 0.6, hh * 0.55, z + oz * 0.5 - sa * 0.6, x + ox * 0.5 + ca * 0.6, hh * 0.55, z + oz * 0.5 + sa * 0.6, x + ox, hh, z + oz);
    for (const t of [0, 0, 0.55, 0, 0.55, 0.55, 0.55, 0.55, 1]) col.push(t, t, t);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('h01', new THREE.Float32BufferAttribute(col.filter((_, k) => k % 3 === 0), 1));
  g.computeVertexNormals();
  // a luz bate de cima (grama fica bonita sem escurecer de lado)
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.35, 1, n.getZ(i) * 0.35);
  return g;
}

export class Grass {
  constructor(scene, world, plan, quality = 'high') {
    this.mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide });
    this.time = { value: 0 };
    this.mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = this.time;
      sh.vertexShader = 'attribute float h01;\nvarying float vH;\nuniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = h01;
        vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sway = sin(uTime * 1.7 + wp.x * 0.35 + wp.z * 0.21) * 0.07 + sin(uTime * 3.1 + wp.z * 0.5) * 0.025;
        transformed.x += sway * h01 * h01; transformed.z += sway * 0.6 * h01 * h01;`);
      sh.fragmentShader = 'varying float vH;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(0.35, 1.08, vH);`);
    };
    this.mat.customProgramCacheKey = () => 'grassSway';
    const k = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
    const rng = new RNG((plan.seed || 1) + 991);
    const geos = [clumpGeo(34, 0.5, 0.55), clumpGeo(22, 0.34, 0.4), clumpGeo(48, 0.72, 0.75)];
    const cols = [[0.27, 0.42, 0.13], [0.33, 0.46, 0.15], [0.22, 0.36, 0.12], [0.46, 0.44, 0.22], [0.38, 0.4, 0.17]];
    const nav = world.nav, col = world.col;
    const pts = [];
    const add = (x, y, z, s, big) => pts.push({ x, y, z, s, t: big ? 2 : rng.chance(0.4) ? 1 : 0, c: rng.int(0, cols.length - 1) });
    const okXZ = (x, z) => z < MAP.COAST - 2 && Math.abs(x) < MAP.HALF - 3 && Math.abs(z) < MAP.HALF - 3 && !(HOLES.length && holeAt(x, z)) && !inCrater(x, z)
      && !(plan.waters || []).some((w) => x > w.x0 - 0.3 && x < w.x1 + 0.3 && z > w.z0 - 0.3 && z < w.z1 + 0.3);
    // 1) no chão: tufos em grupinhos por toda a cidade
    const N = Math.round(11000 * k);
    for (let n = 0; n < N; n++) {
      const x0 = rng.range(-MAP.HALF + 4, MAP.HALF - 4), z0 = rng.range(-MAP.HALF + 4, MAP.COAST - 3);
      const cnt = rng.int(3, 9);
      for (let j = 0; j < cnt; j++) {
        const x = x0 + rng.range(-2.2, 2.2), z = z0 + rng.range(-2.2, 2.2);
        if (!okXZ(x, z) || (nav && !nav.isFree(x, z))) continue;
        const base = world.groundBase(x, z); const y = col.groundAt(x, z, base + 0.6, 0.05, 0.6, base);
        if (y - base > 0.5) continue; // em cima de carro, caixa ou móvel: não
        add(x, y, z, rng.range(0.7, 1.4), rng.chance(0.08));
      }
    }
    // 2) telhados e lajes: um pouco de mato onde a chuva junta terra
    for (const b of plan.buildings || []) {
      if (b.removed || !b.h || !rng.chance(0.45 * k)) continue;
      const top = col.groundAt(b.x, b.z, (b.y0 || 0) + b.h + 3, 0.1, 4, 0); if (top < 2) continue;
      for (let j = rng.int(2, 7); j > 0; j--) {
        const x = b.x + rng.range(-b.w / 2 + 0.8, b.w / 2 - 0.8), z = b.z + rng.range(-b.d / 2 + 0.8, b.d / 2 - 0.8);
        const y = col.groundAt(x, z, top + 0.6, 0.05, 1.2, 0); if (Math.abs(y - top) > 1.2) continue;
        add(x, y, z, rng.range(0.6, 1.1), false);
      }
    }
    // em pedaços de 100 m: o que está fora da tela não é desenhado
    const chunks = new Map();
    for (const p of pts) { const key = Math.floor(p.x / 64) + ',' + Math.floor(p.z / 64) + ',' + p.t; /* pedaços pequenos: só a grama perto é desenhada */ (chunks.get(key) || chunks.set(key, []).get(key)).push(p); }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), c = new THREE.Color();
    this.meshes = [];
    for (const [key, list] of chunks) {
      const t = +key.split(',')[2]; const im = new THREE.InstancedMesh(geos[t], this.mat, list.length);
      list.forEach((p, i) => { e.set(0, rng.range(0, 6.28), 0); q.setFromEuler(e); sv.set(p.s, p.s * rng.range(0.8, 1.2), p.s); pv.set(p.x, p.y - 0.02, p.z); m.compose(pv, q, sv); im.setMatrixAt(i, m);
        c.setRGB(...cols[p.c]); c.offsetHSL(0, 0, rng.range(-0.04, 0.04)); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true;
      scene.add(im); this.meshes.push(im);
    }
    this.count = pts.length;
  }
  update(dt) { this.time.value += dt; }
}
