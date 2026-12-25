// Nave-mãe: casco gigante sobre a cratera, pilar gravitacional, escudo, geradores e o interior (nível separado em y = 2000).
import * as THREE from 'three';
import { TEX } from '../gfx/textures.js';
import { RNG, clamp } from '../core/utils.js';
import { box, cyl, sphere, cone, merge, xform, prep } from './geom.js';
import { POI } from './layout.js';

export const SHIP_Y = 232;
export const INT_Y = 2000;
const BEAM_TOP = SHIP_Y - 18;

const beamVert = 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const beamFrag = `uniform float uTime; uniform vec3 uCol; uniform sampler2D uNoise; uniform float uAlpha; varying vec2 vUv; varying vec3 vW;
void main(){
  float n = texture2D(uNoise, vec2(vUv.x * 3.0, vUv.y * 2.0 - uTime * 0.35)).r;
  float n2 = texture2D(uNoise, vec2(vUv.x * 7.0 + 0.3, vUv.y * 5.0 - uTime * 0.9)).g;
  float bands = 0.55 + 0.45 * sin(vUv.y * 140.0 - uTime * 9.0);
  float a = (0.25 + n * 0.55 + n2 * 0.35) * (0.6 + bands * 0.4);
  a *= smoothstep(0.0, 0.04, vUv.y) * (0.65 + 0.35 * smoothstep(1.0, 0.6, vUv.y));
  a *= uAlpha;
  gl_FragColor = vec4(uCol * a * 1.6, a);
}`;
const shieldFrag = `uniform float uTime; uniform vec3 uCol; uniform float uAlpha; uniform float uHit; varying vec2 vUv; varying vec3 vW;
float hexd(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0,1.73))), p.x); }
void main(){
  vec2 q = vec2(vUv.x * 60.0, vUv.y * 24.0);
  vec2 r = vec2(1.0, 1.73), h = r * 0.5;
  vec2 a = mod(q, r) - h, b = mod(q - h, r) - h;
  vec2 g = dot(a,a) < dot(b,b) ? a : b;
  float edge = smoothstep(0.38, 0.5, hexd(g));
  float wave = 0.5 + 0.5 * sin(vW.y * 0.3 - uTime * 2.5 + vUv.x * 30.0);
  float al = (0.06 + edge * 0.35 + wave * 0.06 + uHit * 0.5) * uAlpha;
  gl_FragColor = vec4(uCol * al * 1.4, al);
}`;

export class Mothership {
  constructor(scene, quality, world, effects) {
    this.scene = scene; this.q = quality; this.world = world; this.fx = effects;
    this.group = new THREE.Group(); this.group.name = 'nave'; scene.add(this.group);
    this.time = 0; this.shield = true; this.gens = []; this.falling = 0;
    this.hull = new THREE.Group(); this.group.add(this.hull);
    this.buildExterior();
    this.hull.visible = false; // a nave-mãe está em órbita, no espaço: o feixe do escudo sobe até ela
    this.buildBeam();
    this.buildGenerators();
    this.buildInterior();
  }

  hullMat(emi = 1) {
    return new THREE.MeshStandardMaterial({ map: TEX.hull, emissiveMap: TEX.hullE, emissive: 0x58ffe0, emissiveIntensity: emi, normalMap: this.q >= 1 ? TEX.hullN : null, roughness: 0.4, metalness: 0.7, color: 0x8a8f99, fog: false });
  }
  buildExterior() {
    const rng = new RNG(51);
    const mat = this.hullMat(1.2); this.shipMat = mat;
    // Casco principal (perfil de revolução)
    const prof = [[0, -20], [26, -19], [60, -15], [100, -9], [138, -4], [158, -1], [164, 1.5], [156, 4.5], [120, 9], [82, 15], [46, 22], [20, 28], [0, 30]].map(([r, y]) => new THREE.Vector2(r, y));
    const lg = new THREE.LatheGeometry(prof, 72);
    const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 36, uv.getY(i) * 7);
    const hull = new THREE.Mesh(lg, mat); this.hull.add(hull);
    // Anel externo giratório
    this.ring = new THREE.Group(); this.hull.add(this.ring);
    const tg = new THREE.TorusGeometry(182, 5.5, 10, 96); tg.rotateX(Math.PI / 2);
    const tu = tg.attributes.uv; for (let i = 0; i < tu.count; i++) tu.setXY(i, tu.getX(i) * 50, tu.getY(i) * 2);
    this.ring.add(new THREE.Mesh(tg, mat));
    const lights = []; const glowC = [0.4, 3.2, 2.7];
    for (let k = 0; k < 48; k++) { const a = (k / 48) * Math.PI * 2; lights.push(sphere(1.6, Math.cos(a) * 182, -5.2, Math.sin(a) * 182, k % 6 === 0 ? [3.5, 0.6, 0.3] : glowC, { ws: 6, hs: 4 })); }
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; lights.push(box(4, 3, 14, Math.cos(a) * 172, -1.5, Math.sin(a) * 172, -a, [0.6, 0.62, 0.66], 0.1)); }
    const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.ring.add(new THREE.Mesh(merge(lights.slice(0, 48)), lightMat));
    this.ring.add(new THREE.Mesh(merge(lights.slice(48)), mat));
    // Espigões
    const sp = [];
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + 0.1; const g = cone(4.5, 70 + rng.range(-10, 25), 6, 0, 0, 0, [1, 1, 1]); xform(g, 0, 0, 0, 0, 0, -Math.PI / 2 - 0.12); xform(g, Math.cos(a) * 150, 0, Math.sin(a) * 150, 0, -a, 0); sp.push(g); }
    for (let k = 0; k < 10; k++) { const a = rng.range(0, 6.28), r = rng.range(30, 120); const g = cyl(rng.range(1.5, 3), rng.range(0.3, 0.8), rng.range(30, 70), 6, 0, 0, 0, [1, 1, 1], 0.05); xform(g, 0, 0, 0, Math.PI, 0, rng.range(-0.15, 0.15)); xform(g, Math.cos(a) * r, -12 - (r / 160) * 8, Math.sin(a) * r); sp.push(g); }
    for (let k = 0; k < 24; k++) { const a = rng.range(0, 6.28), r = rng.range(20, 140); sp.push(box(rng.range(6, 20), rng.range(3, 8), rng.range(6, 20), Math.cos(a) * r, 8 + (1 - r / 160) * 16, Math.sin(a) * r, a, [1, 1, 1], 0.05)); }
    this.hull.add(new THREE.Mesh(merge(sp), mat));
    // Núcleo inferior brilhante e cúpula
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 3.0, 2.6), fog: false });
    const core = new THREE.Mesh(new THREE.SphereGeometry(22, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), coreMat); core.position.y = -19; core.scale.y = 0.35; this.hull.add(core); this.coreMat = coreMat;
    const veins = [];
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; const g = box(1.4, 0.6, 110, 0, 0, 55, 0, [0.4, 2.6, 2.2], 0.1); xform(g, 0, -17.5 + 0, 0, -0.07, a, 0); veins.push(g); }
    this.hull.add(new THREE.Mesh(merge(veins), lightMat));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(24, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a2a30, emissive: 0x2ad8b8, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.8, fog: false }));
    dome.position.y = 29; this.hull.add(dome);
    this.group.position.set(0, SHIP_Y, 0);
    this.hull.traverse((o) => { if (o.isMesh) { o.castShadow = this.q >= 2; o.frustumCulled = false; } });
  }

  buildBeam() {
    this.beamU = { uTime: { value: 0 }, uCol: { value: new THREE.Color(0.9, 0.25, 0.6) }, uNoise: { value: TEX.noise }, uAlpha: { value: 1 } };
    const bm = new THREE.ShaderMaterial({ uniforms: this.beamU, vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const g = new THREE.CylinderGeometry(10, 7, BEAM_TOP, 32, 1, true); g.translate(0, BEAM_TOP / 2, 0);
    this.beam = new THREE.Mesh(g, bm); this.beam.renderOrder = 6; this.beam.frustumCulled = false; this.scene.add(this.beam);
    const g2 = new THREE.CylinderGeometry(3.5, 2.5, BEAM_TOP, 16, 1, true); g2.translate(0, BEAM_TOP / 2, 0);
    this.beamCore = new THREE.Mesh(g2, bm); this.beamCore.renderOrder = 6; this.beamCore.frustumCulled = false; this.scene.add(this.beamCore);
    // Base do pilar (anel no chão)
    const base = new THREE.Mesh(new THREE.RingGeometry(9, 13, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.5, 2.2), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    base.rotation.x = -Math.PI / 2; base.position.y = 0.05; this.scene.add(base); this.beamBase = base;
    // Escudo em cúpula ao redor da base
    this.shieldU = { uTime: { value: 0 }, uCol: { value: new THREE.Color(0.95, 0.3, 0.75) }, uAlpha: { value: 1 }, uHit: { value: 0 } };
    const sm = new THREE.ShaderMaterial({ uniforms: this.shieldU, vertexShader: beamVert, fragmentShader: shieldFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(32, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), sm); this.dome.renderOrder = 6; this.scene.add(this.dome);
    // Colisores do escudo (polígono)
    this.domeBoxes = [];
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2; const r = 31;
      this.domeBoxes.push(this.world.col.add({ x: Math.cos(a) * r, z: Math.sin(a) * r, hx: 5.2, hz: 0.6, rot: -a + Math.PI / 2, y0: 0, y1: 30, kind: 'shield' }));
    }
  }

  buildGenerators() {
    const mat = new THREE.MeshStandardMaterial({ map: TEX.alien, emissiveMap: TEX.alienE, emissive: 0x45f0c8, emissiveIntensity: 1.3, normalMap: this.q >= 1 ? TEX.alienN : null, roughness: 0.35, metalness: 0.3, vertexColors: true });
    const arcMat = new THREE.ShaderMaterial({ uniforms: this.beamU, vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    POI.gens.forEach((p, k) => {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      const parts = [cyl(7, 8.5, 1.2, 10, 0, 0, 0, [0.6, 0.6, 0.65], 0.2)];
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; const c = cyl(0.5, 1.6, 11, 6, 0, 0, 0, [1, 1, 1], 0.2); xform(c, 0, 0, 0, 0, 0, 0.32); xform(c, Math.cos(a) * 4.2, 1.0, Math.sin(a) * 4.2, 0, -a + Math.PI, 0); parts.push(c); }
      parts.push(cyl(1.5, 2.6, 6, 8, 0, 1.2, 0, [0.8, 0.8, 0.85], 0.2));
      const body = new THREE.Mesh(merge(parts), mat); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const coreM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.35, 3.0) });
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), coreM); core.position.y = 10; g.add(core);
      const arcG = new THREE.CylinderGeometry(0.8, 1.6, SHIP_Y - 30, 8, 1, true); arcG.translate(0, (SHIP_Y - 30) / 2, 0);
      const arc = new THREE.Mesh(arcG, arcMat); arc.position.y = 10; arc.frustumCulled = false; arc.renderOrder = 6;
      // inclina o arco em direção ao centro da nave
      const dx = -p.x, dz = -p.z, L = Math.hypot(dx, dz), H = SHIP_Y - 40;
      arc.rotation.order = 'YXZ'; arc.rotation.y = Math.atan2(dx, dz); arc.rotation.x = Math.atan2(L * 0.8, H);
      g.add(arc);
      this.scene.add(g);
      const box = this.world.col.add({ x: p.x, z: p.z, hx: 3.2, hz: 3.2, y0: 0, y1: 12, kind: 'generator', gen: k });
      this.world.col.add({ x: p.x, z: p.z, hx: 7.5, hz: 7.5, y0: 0, y1: 1.3, kind: 'prop' });
      this.gens.push({ id: 'gerador' + (k + 1), k, x: p.x, z: p.z, hp: 900, max: 900, alive: true, group: g, core, coreM, arc, body, box, charge: 0, hit: 0 });
    });
  }

  // ---------- Interior (nível separado bem acima do mapa) ----------
  buildInterior() {
    const Y = INT_Y; const col = this.world.col; const rng = new RNG(71);
    const g = new THREE.Group(); g.visible = false; this.scene.add(g); this.interior = g;
    const wallM = new THREE.MeshStandardMaterial({ map: TEX.alien, emissiveMap: TEX.alienE, emissive: 0x45f0c8, emissiveIntensity: 1.1, normalMap: this.q >= 1 ? TEX.alienN : null, roughness: 0.4, metalness: 0.3, vertexColors: true, side: THREE.DoubleSide });
    const hullM = new THREE.MeshStandardMaterial({ map: TEX.hull, emissiveMap: TEX.hullE, emissive: 0x58ffe0, emissiveIntensity: 0.9, normalMap: this.q >= 1 ? TEX.hullN : null, roughness: 0.4, metalness: 0.6, vertexColors: true, side: THREE.DoubleSide });
    const glowM = new THREE.MeshBasicMaterial({ vertexColors: true });
    const W = [], Hh = [], Gl = [];
    const C1 = [0.75, 0.8, 0.85], C2 = [0.55, 0.6, 0.7];
    const floorBox = (x, z, hx, hz) => { col.add({ x, z, hx, hz, y0: Y - 3, y1: Y, kind: 'ground' }); Hh.push(box(hx * 2, 0.4, hz * 2, x, Y - 0.4, z, 0, C2, 1 / 24)); };
    const wall = (x, z, hx, hz, h, rot = 0) => { col.add({ x, z, hx, hz, rot, y0: Y - 1, y1: Y + h, kind: 'wall' }); W.push(box(hx * 2, h, hz * 2, x, Y, z, rot, C1, 1 / 3)); };
    // Câmara do núcleo
    const R = 30, CH = 24;
    floorBox(0, 0, 31, 31);
    const openings = [Math.PI / 2, 0, Math.PI]; // sul (corredor), leste e oeste
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2 + Math.PI / 32;
      if (openings.some((o) => Math.abs(Math.atan2(Math.sin(a - o), Math.cos(a - o))) < 0.16)) continue;
      wall(Math.cos(a) * R, Math.sin(a) * R, 3.2, 0.8, CH, -a + Math.PI / 2);
      if (k % 2 === 0) Gl.push(box(0.4, CH - 4, 0.3, Math.cos(a) * (R - 0.85), Y + 2, Math.sin(a) * (R - 0.85), -a + Math.PI / 2, [0.3, 2.4, 2.0], 1));
    }
    const ceil = new THREE.CircleGeometry(R + 1, 32); ceil.rotateX(Math.PI / 2); ceil.translate(0, Y + CH, 0); prep(ceil, C2); Hh.push(ceil);
    // Reator central
    const reactorM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.8, 2.4) });
    const reactor = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, CH, 24, 1, true), reactorM); reactor.position.set(0, Y + CH / 2, 0); g.add(reactor); this.reactor = reactor; this.reactorM = reactorM;
    for (let k = 0; k < 6; k++) { const y = Y + 2 + k * 3.8; Hh.push(cyl(4.4, 4.4, 0.6, 24, 0, y, 0, [0.6, 0.62, 0.68], 1 / 8)); }
    Hh.push(cyl(8, 9, 1.0, 24, 0, Y, 0, [0.5, 0.52, 0.58], 1 / 8));
    col.add({ x: 0, z: 0, hx: 4.6, hz: 4.6, y0: Y - 1, y1: Y + CH, kind: 'reactor' });
    col.add({ x: 0, z: 0, hx: 4.6, hz: 4.6, rot: Math.PI / 4, y0: Y - 1, y1: Y + CH, kind: 'reactor' });
    col.add({ x: 0, z: 0, hx: 8.5, hz: 8.5, y0: Y - 1, y1: Y + 1.0, kind: 'ground' });
    // Pontos de plantio
    this.plantPoint = { x: 0, y: Y + 1.0, z: 6.6 };
    Gl.push(box(2.2, 0.06, 1.2, 0, Y + 1.0, 6.4, 0, [3.5, 0.6, 0.3], 1));
    // Corredor sul até a plataforma de chegada
    floorBox(0, 52, 5, 22);
    wall(-5.4, 50, 0.5, 20, 8); wall(5.4, 50, 0.5, 20, 8); wall(0, 74.6, 6, 0.5, 8);
    const cc = new THREE.PlaneGeometry(11, 46); cc.rotateX(Math.PI / 2); cc.translate(0, Y + 8, 51); prep(cc, C2); Hh.push(cc);
    for (let z = 34; z < 72; z += 6) { Gl.push(box(0.25, 0.25, 3.5, -4.8, Y + 6.5, z, 0, [0.3, 2.2, 1.9], 1), box(0.25, 0.25, 3.5, 4.8, Y + 6.5, z, 0, [0.3, 2.2, 1.9], 1)); W.push(box(0.8, 8, 0.8, -4.6, Y, z + 3, 0, C1, 1 / 3), box(0.8, 8, 0.8, 4.6, Y, z + 3, 0, C1, 1 / 3)); }
    // Plataforma de chegada / saída
    this.pad = { x: 0, y: Y, z: 68 };
    Hh.push(cyl(3.4, 3.6, 0.3, 24, 0, Y, 68, [0.5, 0.52, 0.58], 1 / 8));
    const padRing = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.2, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 3, 2.6), side: THREE.DoubleSide })); padRing.rotation.x = -Math.PI / 2; padRing.position.set(0, Y + 0.33, 68); g.add(padRing); this.padRing = padRing;
    // Salões laterais (leste/oeste) com cápsulas
    this.pods = [];
    for (const s of [-1, 1]) {
      floorBox(s * 46, 0, 15, 12);
      wall(s * 46, -12.5, 15, 0.5, 9); wall(s * 46, 12.5, 15, 0.5, 9); wall(s * 61.5, 0, 0.5, 13, 9);
      wall(s * 33, -7.5, 2, 0.5, 9); wall(s * 33, 7.5, 2, 0.5, 9);
      const hc = new THREE.PlaneGeometry(31, 26); hc.rotateX(Math.PI / 2); hc.translate(s * 46, Y + 9, 0); prep(hc, C2); Hh.push(hc);
      for (let k = 0; k < 4; k++) {
        const x = s * (38 + k * 6), z = (k % 2 ? 1 : -1) * 9;
        W.push(sphere(1.2, x, Y + 1.6, z, [1, 1, 1], { sy: 1.5, ws: 10, hs: 8 }), cyl(1.4, 1.6, 0.5, 10, x, Y, z, [0.7, 0.7, 0.75], 0.3));
        Gl.push(sphere(0.5, x, Y + 1.9, z, [0.4, 2.8, 2.4], { ws: 8, hs: 6 }));
        this.pods.push({ x, z, y: Y });
      }
      for (let k = 0; k < 3; k++) Gl.push(box(0.3, 0.3, 22, s * (36 + k * 10), Y + 8.6, 0, 0, [0.3, 2.0, 1.8], 1));
    }
    // Tubulações e detalhes da câmara
    for (let k = 0; k < 10; k++) { const a = rng.range(0, 6.28); const r = rng.range(14, 26); Hh.push(cyl(0.6, 0.6, CH, 8, Math.cos(a) * r, Y, Math.sin(a) * r, [0.55, 0.58, 0.65], 1 / 6)); col.add({ x: Math.cos(a) * r, z: Math.sin(a) * r, hx: 0.6, hz: 0.6, y0: Y - 1, y1: Y + CH, kind: 'wall' }); }
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const gg = box(0.5, 0.5, R - 6, 0, 0, (R - 6) / 2 + 5, 0, [0.4, 2.4, 2.1], 1); xform(gg, 0, Y + 0.05, 0, 0, a, 0); Gl.push(gg); }
    const mk = (list, m) => { if (!list.length) return; const mesh = new THREE.Mesh(merge(list), m); mesh.receiveShadow = true; g.add(mesh); };
    mk(W, wallM); mk(Hh, hullM); mk(Gl, glowM);
    // Pontos de surgimento de inimigos no interior
    this.intSpawns = [
      { species: ['ceifador', 'ceifador'], x: 0, z: 30 }, { species: ['ceifador'], x: -40, z: 6 }, { species: ['ceifador'], x: 40, z: -6 },
      { species: ['sentinela', 'sentinela'], x: 0, z: 40 }, { species: ['ceifador', 'rastejador'], x: -10, z: -12 }, { species: ['ceifador'], x: 10, z: 8 }, { species: ['espectro'], x: -14, z: 14 }, { species: ['colosso'], x: 14, z: -16 },
      { species: ['sentinela', 'cuspidor'], x: -44, z: 0 }, { species: ['sentinela', 'cuspidor'], x: 44, z: 0 }, { species: ['espectro', 'rastejador', 'rastejador'], x: 0, z: -20 },
      { species: ['incendiario', 'bombardeiro'], x: -40, z: 2 }, { species: ['criogenico', 'criogenico'], x: 40, z: -2 }, { species: ['retalhador', 'retalhador'], x: 0, z: 36 }, { species: ['estrangulador'], x: 12, z: 12 }, { species: ['ferrao', 'ferrao', 'ferrao'], x: -12, z: -14 }, { species: ['peconhento', 'bombardeiro'], x: 0, z: -22 },
    ];
  }

  // ---------- Estado ----------
  get gensLeft() { return this.gens.filter((g) => g.alive).length; }
  damageGenerator(k, amount) {
    const g = this.gens[k]; if (!g || !g.alive) return false;
    g.hp -= amount; g.hit = 1;
    if (g.hp <= 0) { this.destroyGenerator(k); return true; }
    return false;
  }
  destroyGenerator(k, silent = false) {
    const g = this.gens[k]; if (!g || !g.alive) return;
    g.alive = false; g.hp = 0;
    g.core.visible = false; g.arc.visible = false;
    g.body.material = g.body.material.clone(); g.body.material.emissiveIntensity = 0.05; g.body.material.color.setRGB(0.35, 0.33, 0.33);
    g.body.rotation.z = 0.12; g.body.position.y = -0.4;
    if (!silent) { this.fx.explosion(new THREE.Vector3(g.x, 8, g.z), 9, { scale: 2, color: 0xc070ff, ringColor: 0xd090ff, shake: 1.2 }); this.fx.addFire(g.x, 1.5, g.z, 1.6, true); }
    if (this.gensLeft === 0) this.dropShield(silent);
  }
  dropShield(silent = false) {
    if (!this.shield) return;
    this.shield = false;
    for (const b of this.domeBoxes) this.world.col.remove(b);
    this.world.nav.unmarkBox({ x: 0, z: 0, ex: 34, ez: 34 }, this.world.col);
    if (!silent) this.fx.ring(new THREE.Vector3(0, 1, 0), 60, 0xff70d0, 1.2);
    this.dropT = silent ? 1 : 0;
  }
  setState(s) {
    if (!s) return;
    (s.gens || []).forEach((alive, k) => { if (!alive) this.destroyGenerator(k, true); });
  }
  getState() { return { gens: this.gens.map((g) => g.alive) }; }
  showInterior(on) { this.interior.visible = on; }

  update(dt, { camPos, night = 0, inside = false } = {}) {
    this.time += dt;
    const t = this.time;
    this.ring.rotation.y = t * 0.02;
    this.hull.rotation.y = -t * 0.004;
    this.beamU.uTime.value = t; this.shieldU.uTime.value = t;
    this.shipMat.emissiveIntensity = 1.0 + night * 0.8 + Math.sin(t * 1.3) * 0.15;
    const pulse = 0.85 + Math.sin(t * 2.2) * 0.15;
    this.coreMat.color.setRGB(0.5 * pulse, 3 * pulse, 2.6 * pulse);
    if (!this.shield) {
      this.dropT = Math.min(1, (this.dropT ?? 0) + dt * 0.5);
      this.shieldU.uAlpha.value = 1 - this.dropT; this.dome.visible = this.dropT < 1;
      this.beamU.uAlpha.value = 1 - this.dropT; this.beam.visible = this.beamCore.visible = this.dropT < 1;
    }
    this.shieldU.uHit.value = Math.max(0, this.shieldU.uHit.value - dt * 2);
    for (const g of this.gens) {
      if (!g.alive) continue;
      g.core.rotation.y += dt * 1.5; g.core.rotation.x += dt * 0.7;
      g.core.position.y = 10 + Math.sin(t * 2 + g.k) * 0.4;
      g.hit = Math.max(0, g.hit - dt * 3);
      const k = 1 + g.hit * 2; g.coreM.color.setRGB(1.0 * k, 0.35 * k, 3.0 * k);
    }
    if (this.reactor && this.interior.visible) { this.reactor.rotation.y += dt * 0.5; const p = 0.8 + Math.sin(t * 3) * 0.2; this.reactorM.color.setRGB(0.6 * p, 2.8 * p, 2.4 * p); this.padRing.rotation.z += dt; }
    if (this.falling > 0) {
      this.falling += dt;
      const f = this.falling;
      this.group.position.y = SHIP_Y - f * f * 2.2;
      this.group.rotation.z = Math.min(0.5, f * 0.03); this.group.rotation.x = Math.min(0.3, f * 0.018);
      this.beam.visible = this.beamCore.visible = false;
    }
  }
  startFall() { this.falling = 0.001; }
}
