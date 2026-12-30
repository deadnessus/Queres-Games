// Efeitos: partículas (billboards instanciados), fogo, fumaça, explosões, traçantes, decalques e luzes dinâmicas.
import * as THREE from 'three';
import { TEX } from './textures.js';
import { clamp, lerp, RNG } from '../core/utils.js';

const PVERT = `
attribute vec3 iPos; attribute vec4 iColor; attribute float iSize; attribute float iRot;
uniform float uFogD; varying vec2 vUv; varying vec4 vColor; varying float vFog;
void main(){
  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
  float c = cos(iRot), s = sin(iRot);
  vec2 cr = mat2(c, s, -s, c) * position.xy;
  mv.xy += cr * iSize;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy + 0.5; vColor = iColor;
  float d = -mv.z; vFog = 1.0 - exp(-uFogD*uFogD*d*d);
}`;
const PFRAG_ADD = `
uniform sampler2D uTex; varying vec2 vUv; varying vec4 vColor; varying float vFog;
void main(){ vec4 t = texture2D(uTex, vUv); float a = t.a * vColor.a * (1.0 - vFog); gl_FragColor = vec4(vColor.rgb * a, a); }`;
const PFRAG_ALPHA = `
uniform sampler2D uTex; uniform vec3 uFogC; varying vec2 vUv; varying vec4 vColor; varying float vFog;
void main(){ vec4 t = texture2D(uTex, vUv); vec3 c = mix(vColor.rgb, uFogC, vFog); gl_FragColor = vec4(c, t.a * vColor.a); }`;

class Particles {
  constructor(max, tex, additive) {
    this.max = max; this.count = 0;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.p = new Float32Array(max * 3); this.c = new Float32Array(max * 4); this.s = new Float32Array(max); this.r = new Float32Array(max);
    this.aP = new THREE.InstancedBufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage);
    this.aC = new THREE.InstancedBufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage);
    this.aS = new THREE.InstancedBufferAttribute(this.s, 1).setUsage(THREE.DynamicDrawUsage);
    this.aR = new THREE.InstancedBufferAttribute(this.r, 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iPos', this.aP); g.setAttribute('iColor', this.aC); g.setAttribute('iSize', this.aS); g.setAttribute('iRot', this.aR);
    g.instanceCount = 0;
    this.v = new Float32Array(max * 3); this.life = new Float32Array(max); this.ml = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.rgb = new Float32Array(max * 3); this.a0 = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.spin = new Float32Array(max); this.fin = new Float32Array(max);
    this.uniforms = { uTex: { value: tex }, uFogD: { value: 0 }, uFogC: { value: new THREE.Color() } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: PVERT, fragmentShader: additive ? PFRAG_ADD : PFRAG_ALPHA,
      transparent: true, depthWrite: false, blending: additive ? THREE.CustomBlending : THREE.NormalBlending,
    });
    if (additive) { m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; m.blendEquation = THREE.AddEquation; }
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 6 : 5;
    this.geo = g;
  }
  spawn(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, grav = 0, drag = 0, spin = 0, fin = 0) {
    let i = this.count;
    if (i >= this.max) i = (Math.random() * this.max) | 0; else this.count++;
    const i3 = i * 3;
    this.p[i3] = x; this.p[i3 + 1] = y; this.p[i3 + 2] = z;
    this.v[i3] = vx; this.v[i3 + 1] = vy; this.v[i3 + 2] = vz;
    this.life[i] = 0; this.ml[i] = life; this.s0[i] = s0; this.s1[i] = s1;
    this.rgb[i3] = r; this.rgb[i3 + 1] = g; this.rgb[i3 + 2] = b; this.a0[i] = a;
    this.grav[i] = grav; this.drag[i] = drag; this.spin[i] = spin; this.fin[i] = fin; this.r[i] = Math.random() * 6.28;
  }
  update(dt) {
    let n = this.count;
    for (let i = 0; i < n;) {
      this.life[i] += dt;
      if (this.life[i] >= this.ml[i]) { n--; if (i !== n) this.copy(n, i); continue; }
      const i3 = i * 3, t = this.life[i] / this.ml[i];
      const dr = 1 - this.drag[i] * dt;
      this.v[i3] *= dr; this.v[i3 + 1] = this.v[i3 + 1] * dr - this.grav[i] * dt; this.v[i3 + 2] *= dr;
      this.p[i3] += this.v[i3] * dt; this.p[i3 + 1] += this.v[i3 + 1] * dt; this.p[i3 + 2] += this.v[i3 + 2] * dt;
      this.s[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      this.r[i] += this.spin[i] * dt;
      const fi = this.fin[i]; const a = fi > 0 && t < fi ? t / fi : 1 - (t - fi) / (1 - fi);
      const i4 = i * 4; this.c[i4] = this.rgb[i3]; this.c[i4 + 1] = this.rgb[i3 + 1]; this.c[i4 + 2] = this.rgb[i3 + 2]; this.c[i4 + 3] = this.a0[i] * a;
      i++;
    }
    this.count = n; this.geo.instanceCount = n;
    this.aP.needsUpdate = this.aC.needsUpdate = this.aS.needsUpdate = this.aR.needsUpdate = true;
  }
  copy(from, to) {
    const f3 = from * 3, t3 = to * 3;
    for (let k = 0; k < 3; k++) { this.p[t3 + k] = this.p[f3 + k]; this.v[t3 + k] = this.v[f3 + k]; this.rgb[t3 + k] = this.rgb[f3 + k]; }
    for (let k = 0; k < 4; k++) this.c[to * 4 + k] = this.c[from * 4 + k];
    this.life[to] = this.life[from]; this.ml[to] = this.ml[from]; this.s0[to] = this.s0[from]; this.s1[to] = this.s1[from]; this.a0[to] = this.a0[from];
    this.grav[to] = this.grav[from]; this.drag[to] = this.drag[from]; this.spin[to] = this.spin[from]; this.fin[to] = this.fin[from]; this.r[to] = this.r[from]; this.s[to] = this.s[from];
  }
}

// Chamas: billboards cilíndricos animados em um único draw call.
const FLAME_V = `
attribute vec3 aCenter; attribute vec2 aCorner; attribute float aScale; attribute float aSeed;
uniform vec3 uCamRight; uniform float uFogD; varying vec2 vUv; varying float vSeed; varying float vFog;
void main(){
  vec3 wp = aCenter + uCamRight * aCorner.x * aScale + vec3(0.0, 1.0, 0.0) * aCorner.y * aScale * 1.6;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  vUv = vec2(aCorner.x + 0.5, aCorner.y); vSeed = aSeed; float d = -mv.z; vFog = 1.0 - exp(-uFogD*uFogD*d*d);
}`;
const FLAME_F = `
uniform sampler2D uNoise; uniform float uTime; varying vec2 vUv; varying float vSeed; varying float vFog;
void main(){
  vec2 uv = vUv;
  float n = texture2D(uNoise, vec2(uv.x*0.9 + vSeed, uv.y*0.7 - uTime*0.9 + vSeed)).r;
  float n2 = texture2D(uNoise, vec2(uv.x*1.9 - vSeed, uv.y*1.5 - uTime*1.7)).g;
  float w = 1.0 - abs(uv.x - 0.5) * 2.0 / (1.0 - uv.y*0.55);
  float shape = clamp(w, 0.0, 1.0) * (1.0 - uv.y);
  float f = shape * 1.7 - (n*0.65 + n2*0.45) * (0.25 + uv.y*1.25);
  f = clamp(f, 0.0, 1.0);
  vec3 col = mix(vec3(0.9,0.18,0.02), vec3(1.0,0.78,0.35), smoothstep(0.25, 0.85, f));
  float a = smoothstep(0.02, 0.25, f) * (1.0 - vFog);
  gl_FragColor = vec4(col * a * 2.2, a);
}`;

export class Effects {
  constructor(scene, quality) {
    this.scene = scene; this.q = quality;
    const k = [0.45, 0.7, 1, 1.2][quality];
    this.add = new Particles(Math.round(1800 * k), TEX.glow, true);
    this.smoke = new Particles(Math.round(1400 * k), TEX.puff, false);
    this.big = new Particles(Math.round(1100 * k), TEX.puff, false);
    scene.add(this.add.mesh, this.smoke.mesh, this.big.mesh);
    this.time = 0; this.rng = new RNG(5);
    this.fires = []; this.columns = [];
    this.shake = 0;
    // Pool de luzes pontuais (quantidade fixa para não recompilar shaders)
    this.lights = [];
    const nl = [2, 4, 6, 8][quality];
    for (let i = 0; i < nl; i++) { const l = new THREE.PointLight(0xff8840, 0, 30, 2); l.position.set(0, -100, 0); scene.add(l); this.lights.push(l); }
    // as luzes de fogo mais perto fazem sombra de verdade (a sombra sai da chama para longe dela)
    this.shadowLights = window.__noPtShadow ? 0 : [0, 1, 2, 2][quality];
    for (let i = 0; i < this.shadowLights; i++) { const l = this.lights[nl - 1 - i]; l.castShadow = true; l.shadow.mapSize.set(quality >= 2 ? 512 : 256, quality >= 2 ? 512 : 256); l.shadow.bias = -0.004; l.shadow.normalBias = 0.05; l.shadow.camera.near = 0.3; l.shadow.radius = 3; l.shadow.autoUpdate = false; }
    this.flashes = [];
    // Traçantes / feixes
    this.maxTr = 96; this.tracers = [];
    const tg = new THREE.BufferGeometry();
    this.trPos = new Float32Array(this.maxTr * 4 * 3); this.trCol = new Float32Array(this.maxTr * 4 * 4);
    const idx = []; for (let i = 0; i < this.maxTr; i++) { const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    tg.setIndex(idx);
    tg.setAttribute('position', new THREE.BufferAttribute(this.trPos, 3).setUsage(THREE.DynamicDrawUsage));
    tg.setAttribute('color', new THREE.BufferAttribute(this.trCol, 4).setUsage(THREE.DynamicDrawUsage));
    const uvs = new Float32Array(this.maxTr * 8); for (let i = 0; i < this.maxTr; i++) uvs.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
    tg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    const tm = new THREE.ShaderMaterial({
      vertexShader: `attribute vec4 color; varying vec4 vC; varying vec2 vUv; void main(){ vC = color; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec4 vC; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.y - 0.5) * 2.0; float a = vC.a * e * e; gl_FragColor = vec4(vC.rgb * a, a); }`,
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    });
    this.trMesh = new THREE.Mesh(tg, tm); this.trMesh.frustumCulled = false; this.trMesh.renderOrder = 7; scene.add(this.trMesh);
    // Decalques (anel circular por tipo)
    this.decals = {};
    for (const [name, t, n, opts] of [['bullet', TEX.bullet, 140, {}], ['scorch', TEX.scorch, 60, {}], ['ichor', TEX.ichor, 80, { glow: true }]]) {
      const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true, color: opts.glow ? 0x9fffe8 : 0xffffff });
      const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n);
      im.count = 0; im.frustumCulled = false; im.renderOrder = 2;
      scene.add(im); this.decals[name] = { im, n, i: 0 };
    }
    // Ondas de choque
    this.rings = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 6; scene.add(m); this.rings.push({ m, t: 0, life: 0, r: 1 });
    }
    // Poeira/cinzas ambiente (animadas na GPU)
    this.dust = this.makeDust(quality);
    scene.add(this.dust);
    this.flameMesh = null;
  }

  makeDust(q) {
    const n = [250, 500, 900, 1200][q];
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const p = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { p[i * 4] = Math.random() * 50; p[i * 4 + 1] = Math.random() * 24; p[i * 4 + 2] = Math.random() * 50; p[i * 4 + 3] = Math.random(); }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); g.instanceCount = n;
    this.dustU = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uTex: { value: TEX.glow }, uCol: { value: new THREE.Color(0.8, 0.75, 0.7) }, uEmber: { value: 0 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 iP; uniform float uTime; uniform vec3 uCam; varying float vA; varying float vE; varying vec2 vUv;
        void main(){
          vec3 b = vec3(50.0, 24.0, 50.0);
          vec3 p = iP.xyz + vec3(sin(uTime*0.3 + iP.w*6.0)*2.0 + uTime*0.8, -uTime*(0.25 + iP.w*0.35), cos(uTime*0.2 + iP.w*9.0)*2.0 + uTime*0.4);
          p = mod(p - uCam + b*0.5, b) - b*0.5 + uCam;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float sz = 0.009 + iP.w * 0.013; vE = step(0.86, iP.w);
          mv.xy += position.xy * sz * (1.0 + vE);
          gl_Position = projectionMatrix * mv; vUv = position.xy + 0.5;
          float d = -mv.z; vA = smoothstep(30.0, 6.0, d) * smoothstep(0.3, 2.0, d);
        }`,
      fragmentShader: `uniform sampler2D uTex; uniform vec3 uCol; uniform float uEmber; varying float vA; varying float vE; varying vec2 vUv;
        void main(){ float t = texture2D(uTex, vUv).a; vec3 c = mix(uCol*0.35, vec3(1.0,0.45,0.1)*1.5, vE*uEmber); float a = t*vA*(0.5 + vE*uEmber); gl_FragColor = vec4(c*a, a); }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 8;
    return mesh;
  }

  // ---- Fogo persistente ----
  addFire(x, y, z, scale = 1, smoke = true) { this.fires.push({ x, y, z, s: scale, smoke, t: Math.random() * 3, on: true }); }
  addColumn(x, y, z, scale = 1) { this.columns.push({ x, y, z, s: scale, t: Math.random() * 2 }); }
  buildFlames() {
    const n = this.fires.length * 2; if (!n) return;
    const g = new THREE.BufferGeometry();
    const center = new Float32Array(n * 4 * 3), corner = new Float32Array(n * 4 * 2), scale = new Float32Array(n * 4), seed = new Float32Array(n * 4);
    const idx = [];
    let q = 0;
    for (const f of this.fires) for (let k = 0; k < 2; k++) {
      const cx = f.x + (k ? (Math.random() - 0.5) * f.s * 0.8 : 0), cz = f.z + (k ? (Math.random() - 0.5) * f.s * 0.8 : 0), s = f.s * (k ? 0.7 : 1);
      const cs = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]];
      const sd = Math.random();
      for (let v = 0; v < 4; v++) {
        const i = q * 4 + v;
        center.set([cx, f.y, cz], i * 3); corner.set(cs[v], i * 2); scale[i] = s; seed[i] = sd;
      }
      const b = q * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); q++;
    }
    g.setAttribute('position', new THREE.BufferAttribute(center, 3));
    g.setAttribute('aCenter', new THREE.BufferAttribute(center, 3)); g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setIndex(idx);
    this.flameU = { uNoise: { value: TEX.noise }, uTime: { value: 0 }, uCamRight: { value: new THREE.Vector3(1, 0, 0) }, uFogD: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.flameU, vertexShader: FLAME_V, fragmentShader: FLAME_F, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide });
    this.flameMesh = new THREE.Mesh(g, m); this.flameMesh.frustumCulled = false; this.flameMesh.renderOrder = 6;
    this.scene.add(this.flameMesh);
  }

  // ---- Luzes rápidas ----
  flash(x, y, z, color, intensity, range, life) { this.flashes.push({ x, y, z, color, i: intensity, range, life, t: 0 }); }

  // ---- Efeitos de impacto ----
  muzzle(pos, dir, color = 0xffc070, big = 1) {
    const c = new THREE.Color(color);
    for (let i = 0; i < 3; i++) {
      const d = 0.1 + i * 0.18 * big;
      this.add.spawn(pos.x + dir.x * d, pos.y + dir.y * d, pos.z + dir.z * d, dir.x * 2, dir.y * 2, dir.z * 2, 0.05, 0.5 * big * (1 - i * 0.2), 0.25, c.r * 3, c.g * 3, c.b * 3, 1);
    }
    this.smoke.spawn(pos.x + dir.x * 0.4, pos.y + dir.y * 0.4, pos.z + dir.z * 0.4, dir.x * 1.5, 0.4, dir.z * 1.5, 0.7, 0.2, 0.9, 0.7, 0.68, 0.64, 0.25, -0.3, 1.5, 1, 0.1);
    this.flash(pos.x, pos.y, pos.z, color, 30 * big, 12, 0.06);
  }
  impact(pos, normal, kind = 'hard') {
    const n = normal || new THREE.Vector3(0, 1, 0);
    if (kind === 'alien') {
      for (let i = 0; i < 8; i++) this.smoke.spawn(pos.x, pos.y, pos.z, n.x * 2 + (Math.random() - 0.5) * 4, n.y * 2 + Math.random() * 3, n.z * 2 + (Math.random() - 0.5) * 4, 0.5, 0.12, 0.4, 0.15, 0.85, 0.65, 0.9, 9, 1, 0, 0);
      for (let i = 0; i < 4; i++) this.add.spawn(pos.x, pos.y, pos.z, (Math.random() - 0.5) * 5, Math.random() * 4, (Math.random() - 0.5) * 5, 0.3, 0.15, 0.05, 0.2, 1.2, 0.9, 1, 9);
      return;
    }
    if (kind === 'shield') {
      for (let i = 0; i < 6; i++) this.add.spawn(pos.x, pos.y, pos.z, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.25, 0.3, 0.05, 0.4, 0.9, 1.6, 1);
      return;
    }
    for (let i = 0; i < 5; i++) this.add.spawn(pos.x, pos.y, pos.z, n.x * 4 + (Math.random() - 0.5) * 7, n.y * 4 + Math.random() * 5, n.z * 4 + (Math.random() - 0.5) * 7, 0.25 + Math.random() * 0.2, 0.08, 0.02, 2.5, 1.8, 1.0, 1, 14);
    for (let i = 0; i < 3; i++) this.smoke.spawn(pos.x + n.x * 0.1, pos.y + n.y * 0.1, pos.z + n.z * 0.1, n.x * 1.5 + (Math.random() - 0.5), n.y * 1.5 + Math.random() * 0.8, n.z * 1.5 + (Math.random() - 0.5), 0.9, 0.25, 1.2, 0.62, 0.58, 0.52, 0.45, -0.2, 2, 1, 0.08);
  }
  decal(type, pos, normal, size, rot = Math.random() * 6.28) {
    const d = this.decals[type]; if (!d) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const n = normal ? normal.clone().normalize() : new THREE.Vector3(0, 1, 0);
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot));
    m.compose(pos.clone().addScaledVector(n, 0.02), q, new THREE.Vector3(size, size, size));
    d.im.setMatrixAt(d.i, m); d.i = (d.i + 1) % d.n; d.im.count = Math.max(d.im.count, d.i === 0 ? d.n : d.i);
    d.im.instanceMatrix.needsUpdate = true;
  }
  tracer(a, b, color = 0xffd27a, width = 0.05, life = 0.08, speed = 0, len = 7) {
    if (this.tracers.length >= this.maxTr) this.tracers.shift();
    const c = new THREE.Color(color);
    this.tracers.push({ a: a.clone(), b: b.clone(), c, w: width, life, t: 0, speed, len });
  }
  ring(pos, radius, color, life = 0.6) {
    const r = this.rings.find((x) => !x.m.visible) || this.rings[0];
    r.m.visible = true; r.t = 0; r.life = life; r.r = radius; r.m.position.set(pos.x, pos.y + 0.15, pos.z); r.m.material.color.set(color);
  }
  explosion(pos, radius = 6, opts = {}) {
    const n = Math.round(26 * (opts.scale || 1));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, e = Math.random() * 1.2, s = radius * (0.6 + Math.random());
      this.add.spawn(pos.x, pos.y + 0.5, pos.z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + 2, Math.sin(a) * Math.cos(e) * s, 0.5 + Math.random() * 0.5, radius * 0.5, radius * 0.9, 3, 1.4, 0.4, 1, -1, 3.5);
    }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28;
      this.smoke.spawn(pos.x + (Math.random() - 0.5) * radius * 0.5, pos.y + Math.random() * radius * 0.4, pos.z + (Math.random() - 0.5) * radius * 0.5, Math.cos(a) * radius * 0.5, 1.5 + Math.random() * 2.5, Math.sin(a) * radius * 0.5, 3 + Math.random() * 3, radius * 0.5, radius * 1.8, 0.16, 0.14, 0.13, 0.85, -0.4, 1.2, 0.6, 0.06);
    }
    for (let i = 0; i < n * 1.5; i++) {
      const a = Math.random() * 6.28, s = 8 + Math.random() * radius * 3;
      this.add.spawn(pos.x, pos.y + 0.3, pos.z, Math.cos(a) * s, 4 + Math.random() * 14, Math.sin(a) * s, 0.8 + Math.random() * 0.8, 0.18, 0.05, 2.5, 1.2, 0.3, 1, 22, 0.3);
    }
    this.flash(pos.x, pos.y + 2, pos.z, opts.color || 0xff9a40, 400 * (opts.scale || 1), radius * 6, 0.4);
    this.ring(pos, radius * 2.2, opts.ringColor || 0xffb070, 0.5);
    this.decal('scorch', new THREE.Vector3(pos.x, 0.03, pos.z), new THREE.Vector3(0, 1, 0), radius * 1.6);
    this.shake = Math.max(this.shake, opts.shake ?? 0.8);
  }
  emp(pos, radius) {
    for (let i = 0; i < 50; i++) { const a = Math.random() * 6.28, e = (Math.random() - 0.3); this.add.spawn(pos.x, pos.y + 1, pos.z, Math.cos(a) * radius * 1.5, e * 6, Math.sin(a) * radius * 1.5, 0.5, 0.4, 0.1, 0.4, 1.4, 2.2, 1, 0, 2); }
    this.ring(pos, radius, 0x55d8ff, 0.6); this.flash(pos.x, pos.y + 1, pos.z, 0x66ccff, 200, radius * 3, 0.3);
  }
  acidSplash(pos) {
    for (let i = 0; i < 16; i++) this.smoke.spawn(pos.x, pos.y + 0.2, pos.z, (Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 6, 0.6, 0.2, 0.5, 0.45, 0.95, 0.2, 0.9, 12, 1);
  }
  // respingo ao cair na água: gotas brancas para cima e um anel na superfície
  splash(pos, s = 1) {
    for (let i = 0; i < 26 * s; i++) { const a = Math.random() * 6.28, r = Math.random() * 2.2 * s; this.smoke.spawn(pos.x + Math.cos(a) * 0.3, pos.y + 0.05, pos.z + Math.sin(a) * 0.3, Math.cos(a) * r, 2.5 + Math.random() * 4 * s, Math.sin(a) * r, 0.7 + Math.random() * 0.4, 0.12, 0.35, 0.92, 0.96, 1, 0.9, 12, 0.3); }
    this.ring(pos.clone().setY(pos.y + 0.03), 1.6 * s, 0xdff4ff, 0.8);
  }
  // bolhas de ar saindo da boca embaixo d'água
  bubble(cam, p) { for (let i = 0; i < 3; i++) this.smoke.spawn(p.x + (Math.random() - 0.5) * 0.4, p.y + 1.5 + Math.random() * 0.2, p.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.3, 0.8 + Math.random() * 0.6, (Math.random() - 0.5) * 0.3, 1.6, 0.025, 0.06, 0.85, 0.95, 1, 0.7, -1.5, 1); }
  leafPuff(pos) { for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, k = Math.random(); this.smoke.spawn(pos.x + Math.cos(a) * 0.4, pos.y + 0.4 + Math.random() * 0.8, pos.z + Math.sin(a) * 0.4, Math.cos(a) * 1.2, 0.8 + Math.random(), Math.sin(a) * 1.2, 1.1, 0.07, 0.05, 0.16 + k * 0.2, 0.3 + k * 0.1, 0.07, 0.95, 2.2, 0.8); } }
  dustBurst(pos, radius) {
    for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28; this.smoke.spawn(pos.x + Math.cos(a) * radius * 0.3, pos.y + 0.3, pos.z + Math.sin(a) * radius * 0.3, Math.cos(a) * radius * 1.4, 0.8 + Math.random(), Math.sin(a) * radius * 1.4, 1.4, 1, 3.2, 0.5, 0.45, 0.38, 0.6, -0.1, 2.5, 0.5, 0.05); }
    this.ring(pos, radius, 0xb39a7a, 0.5);
  }
  teleport(pos, color = 0x9b6bff) {
    const c = new THREE.Color(color);
    for (let i = 0; i < 24; i++) this.add.spawn(pos.x + (Math.random() - 0.5), pos.y + Math.random() * 2.5, pos.z + (Math.random() - 0.5), (Math.random() - 0.5) * 3, Math.random() * 3, (Math.random() - 0.5) * 3, 0.5, 0.35, 0.05, c.r * 2, c.g * 2, c.b * 2, 1);
  }

  update(dt, camera, fog, night = 0) {
    this.time += dt;
    const fogD = fog ? fog.density : 0;
    for (const s of [this.add, this.smoke, this.big]) { s.uniforms.uFogD.value = fogD; if (fog) s.uniforms.uFogC.value.copy(fog.color); s.update(dt); }
    const cp = camera.position;
    // Fogueiras: fumaça e brasas somente perto da câmera
    for (const f of this.fires) {
      if (!f.on) continue;
      const dx = f.x - cp.x, dz = f.z - cp.z, d2 = dx * dx + dz * dz;
      if (d2 > 140 * 140) continue;
      f.t -= dt;
      if (f.t < 0) {
        f.t = 0.09 + Math.random() * 0.1;
        if (f.smoke) this.smoke.spawn(f.x + (Math.random() - 0.5) * f.s, f.y + f.s * 1.2, f.z + (Math.random() - 0.5) * f.s, 0.4, 1.2 + Math.random(), 0.2, 3.5, f.s * 0.6, f.s * 3, 0.12, 0.11, 0.1, 0.5, -0.25, 0.3, 0.4, 0.15);
        if (Math.random() < 0.5) this.add.spawn(f.x + (Math.random() - 0.5) * f.s, f.y + f.s * 0.5, f.z + (Math.random() - 0.5) * f.s, (Math.random() - 0.5) * 1.5, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 1.5, 1.2 + Math.random(), 0.09, 0.02, 2.5, 1.0, 0.25, 1, -0.4, 0.5);
      }
    }
    for (const c of this.columns) {
      const dx = c.x - cp.x, dz = c.z - cp.z, d2 = dx * dx + dz * dz;
      if (d2 > 420 * 420) continue;
      c.t -= dt;
      if (c.t < 0) {
        c.t = 0.35 + Math.random() * 0.25;
        this.big.spawn(c.x + (Math.random() - 0.5) * 4 * c.s, c.y, c.z + (Math.random() - 0.5) * 4 * c.s, 1.2 + Math.random(), 4 + Math.random() * 2, 0.6, 24, 6 * c.s, 30 * c.s, 0.1, 0.095, 0.09, 0.55, -0.05, 0.02, 0.15, 0.08);
      }
    }
    // Atribuição das luzes: clarões primeiro, depois fogueiras próximas
    let li = 0;
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]; f.t += dt;
      if (f.t > f.life) { this.flashes.splice(i, 1); continue; }
      if (li < this.lights.length - this.shadowLights) {
        const l = this.lights[li++]; l.position.set(f.x, f.y, f.z); l.color.set(f.color); l.distance = f.range; l.intensity = f.i * (1 - f.t / f.life);
      }
    }
    // fogueiras mais perto ficam com as luzes que fazem sombra (as últimas da lista)
    let shadowFires = 0; this.shT = (this.shT || 0) + 1;
    if (this.shadowLights) {
      const near = [];
      for (const f of this.fires) { if (!f.on) continue; const dx = f.x - cp.x, dz = f.z - cp.z, d2 = dx * dx + dz * dz; if (d2 < 40 * 40) near.push([d2, f]); }
      near.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < this.shadowLights; i++) {
        const l = this.lights[this.lights.length - 1 - i]; const f = near[i]?.[1];
        if (!f) { l.intensity = 0; l.shadow.autoUpdate = false; l.userData.f = null; continue; }
        f._sh = true; shadowFires++;
        l.position.set(f.x, f.y + f.s * 1.1, f.z); l.color.setRGB(1, 0.5, 0.18); l.distance = 16 * f.s + 8;
        l.intensity = (16 + 6 * Math.sin(this.time * 13 + f.x) + 4 * Math.sin(this.time * 7.3 + f.z)) * f.s * (0.6 + night * 0.9);
        // a sombra do fogo é desenhada em 6 direções: basta refazer de vez em quando (ou quando a fogueira muda)
        const every = near[i][0] < 144 ? 7 : 16; l.shadow.autoUpdate = false; if (l.userData.f !== f || (this.shT + i * 3) % every === 0) l.shadow.needsUpdate = true; l.userData.f = f;
      }
    }
    const nPool = this.lights.length - this.shadowLights;
    if (li < nPool) {
      const near = [];
      for (const f of this.fires) { if (!f.on || f._sh) continue; const dx = f.x - cp.x, dz = f.z - cp.z, d2 = dx * dx + dz * dz; if (d2 < 60 * 60) near.push([d2, f]); }
      near.sort((a, b) => a[0] - b[0]);
      for (const [, f] of near) {
        if (li >= nPool) break;
        const l = this.lights[li++];
        l.position.set(f.x, f.y + f.s * 0.9, f.z); l.color.setRGB(1, 0.5, 0.18); l.distance = 14 * f.s + 6;
        l.intensity = (14 + 6 * Math.sin(this.time * 13 + f.x) + 4 * Math.sin(this.time * 7.3 + f.z)) * f.s * (0.6 + night * 0.8);
      }
    }
    for (; li < nPool; li++) this.lights[li].intensity = 0;
    for (const f of this.fires) f._sh = false; void shadowFires;
    // Traçantes
    const right = new THREE.Vector3(), dir = new THREE.Vector3(), toCam = new THREE.Vector3(), mid = new THREE.Vector3();
    let q = 0;
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i]; t.t += dt;
      if (t.t > t.life) { this.tracers.splice(i, 1); continue; }
    }
    for (const t of this.tracers) {
      let a = t.a, b = t.b;
      if (t.speed > 0) { // traçante que viaja
        dir.subVectors(t.b, t.a); const L = dir.length(); dir.divideScalar(L || 1);
        const head = Math.min(L, t.t * t.speed), tail = Math.max(0, head - (t.len || 7));
        a = t.a.clone().addScaledVector(dir, tail); b = t.a.clone().addScaledVector(dir, head);
      }
      dir.subVectors(b, a).normalize();
      mid.addVectors(a, b).multiplyScalar(0.5);
      toCam.subVectors(cp, mid).normalize();
      right.crossVectors(dir, toCam).normalize().multiplyScalar(t.w);
      const k = 1 - t.t / t.life; const base = q * 12;
      this.trPos.set([a.x - right.x, a.y - right.y, a.z - right.z, b.x - right.x, b.y - right.y, b.z - right.z, b.x + right.x, b.y + right.y, b.z + right.z, a.x + right.x, a.y + right.y, a.z + right.z], base);
      for (let v = 0; v < 4; v++) this.trCol.set([t.c.r * 2, t.c.g * 2, t.c.b * 2, k], q * 16 + v * 4);
      q++;
    }
    for (let i = q; i < this.maxTr; i++) for (let v = 0; v < 16; v++) this.trCol[i * 16 + v] = 0;
    this.trMesh.geometry.attributes.position.needsUpdate = true; this.trMesh.geometry.attributes.color.needsUpdate = true;
    this.trMesh.geometry.setDrawRange(0, Math.max(1, q) * 6);
    // Anéis
    for (const r of this.rings) {
      if (!r.m.visible) continue;
      r.t += dt; const k = r.t / r.life;
      if (k >= 1) { r.m.visible = false; continue; }
      const s = r.r * (0.2 + k * 0.8); r.m.scale.set(s, s, s); r.m.material.opacity = (1 - k) * 0.8;
    }
    // Chamas
    if (this.flameMesh) {
      this.flameU.uTime.value = this.time; this.flameU.uFogD.value = fogD;
      this.flameU.uCamRight.value.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
    }
    this.dustU.uTime.value = this.time; this.dustU.uCam.value.copy(cp); this.dustU.uEmber.value = 0.4 + night * 0.6; this.dustU.uCol.value.setRGB(0.8, 0.75, 0.7).multiplyScalar((0.32 + night * 0.4) * (1 - (this.rain || 0))); // a poeira é discreta e some na chuva
    this.shake = Math.max(0, this.shake - dt * 2.2);
  }
}
