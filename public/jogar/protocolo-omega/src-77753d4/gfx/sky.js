// Céu procedural com sol, lua, estrelas e nuvens + iluminação do ciclo dia/noite.
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/utils.js';
import { TEX } from './textures.js';

const KEYS = [ // hora, zênite, horizonte, névoa, cor do sol, intensidade direcional, céu hemisfério
  { h: 0, z: [0.006, 0.01, 0.028], hz: [0.03, 0.036, 0.06], f: [0.022, 0.028, 0.045], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
  { h: 4.8, z: [0.008, 0.012, 0.032], hz: [0.04, 0.042, 0.07], f: [0.03, 0.032, 0.05], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
  { h: 6.0, z: [0.1, 0.12, 0.25], hz: [0.95, 0.46, 0.22], f: [0.5, 0.33, 0.24], s: [1.7, 0.75, 0.35], hemi: [0.4, 0.33, 0.35] },
  // dia nublado e cinzento, com nuvens de tempestade (cidade devastada)
  { h: 8.5, z: [0.17, 0.19, 0.23], hz: [0.47, 0.47, 0.46], f: [0.4, 0.41, 0.42], s: [2.0, 1.82, 1.6], hemi: [0.52, 0.55, 0.6] },
  { h: 12, z: [0.19, 0.21, 0.25], hz: [0.5, 0.5, 0.5], f: [0.42, 0.43, 0.44], s: [2.4, 2.25, 2.0], hemi: [0.58, 0.61, 0.66] },
  { h: 16, z: [0.17, 0.18, 0.22], hz: [0.52, 0.47, 0.42], f: [0.42, 0.4, 0.38], s: [2.2, 1.75, 1.35], hemi: [0.54, 0.53, 0.57] },
  { h: 18.2, z: [0.1, 0.08, 0.2], hz: [1.0, 0.34, 0.13], f: [0.48, 0.24, 0.16], s: [1.9, 0.55, 0.22], hemi: [0.35, 0.25, 0.3] },
  { h: 19.6, z: [0.012, 0.014, 0.04], hz: [0.07, 0.05, 0.08], f: [0.04, 0.035, 0.055], s: [0, 0, 0], hemi: [0.1, 0.11, 0.2] },
  { h: 24, z: [0.006, 0.01, 0.028], hz: [0.03, 0.036, 0.06], f: [0.022, 0.028, 0.045], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
];
function sample(h) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].h <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1]; const t = smooth(clamp((h - a.h) / (b.h - a.h), 0, 1));
  const mix = (k) => [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t), lerp(a[k][2], b[k][2], t)];
  return { z: mix('z'), hz: mix('hz'), f: mix('f'), s: mix('s'), hemi: mix('hemi') };
}

const VERT = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`;
const FRAG = `
uniform vec3 uSunDir, uMoonDir, uZenith, uHorizon, uSunCol, uFog; uniform float uNight, uTime, uCloud; uniform sampler2D uNoise;
varying vec3 vDir;
float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void main(){
  vec3 d = normalize(vDir); float h = d.y;
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h,0.0,1.0), 0.45));
  vec3 ground = uFog * 0.55;
  col = mix(col, ground, smoothstep(0.02, -0.2, h));
  float sd = max(dot(d, uSunDir), 0.0);
  float sunUp = smoothstep(-0.12, 0.04, uSunDir.y);
  col += uSunCol * (pow(sd, 5.0)*0.22 + pow(sd, 48.0)*0.55) * sunUp;
  col += uSunCol * smoothstep(0.9994, 0.9997, sd) * 9.0 * sunUp;
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.8,0.86,1.0) * smoothstep(0.99935, 0.9996, md) * 1.4 * uNight;
  col += vec3(0.25,0.32,0.5) * pow(md, 70.0) * 0.35 * uNight;
  if (h > 0.0 && uNight > 0.01) {
    vec3 sp = d * 260.0; vec3 cell = floor(sp); vec3 f = fract(sp) - 0.5;
    float r = hash(cell);
    vec3 o = vec3(hash(cell+1.3), hash(cell+2.7), hash(cell+4.1)) - 0.5;
    float star = step(0.9935, r) * smoothstep(0.28, 0.0, length(f - o*0.5));
    star *= 0.55 + 0.45*sin(uTime*2.5 + r*200.0);
    col += vec3(0.9,0.95,1.0) * star * uNight * smoothstep(0.02, 0.25, h) * 1.4;
  }
  if (h > -0.02) {
    vec2 uv = d.xz / (max(h,0.0) + 0.1) * 0.18 + vec2(uTime*0.0035, uTime*0.0012);
    float n = texture2D(uNoise, uv).r*0.55 + texture2D(uNoise, uv*2.3+0.37).g*0.3 + texture2D(uNoise, uv*5.1+0.71).b*0.15;
    float c = smoothstep(1.0-uCloud, 1.0-uCloud+0.32, n) * smoothstep(-0.02, 0.22, h);
    vec3 lit = mix(uHorizon*0.55 + uZenith*0.2, uSunCol*0.45 + uHorizon*0.4, pow(sd, 2.5)*sunUp);
    vec3 cc = mix(lit, vec3(0.018,0.02,0.032), uNight*0.85) * mix(0.85, 0.45, smoothstep(0.5, 1.0, n));   // nuvens de tempestade mais escuras por baixo
    col = mix(col, cc, c*0.88);
  }
  col = mix(col, uFog, (1.0 - smoothstep(0.0, 0.22, abs(h))) * 0.6);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class SkySystem {
  constructor(scene, renderer, quality) {
    this.scene = scene; this.renderer = renderer; this.quality = quality;
    this.time = 6.5; this.speed = 24 / (12 * 60); // 12 min reais por dia
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
      uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uFog: { value: new THREE.Color() },
      uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 0.74 }, uNoise: { value: TEX.noise },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
    scene.add(this.mesh);

    this.sun = new THREE.DirectionalLight(0xffffff, 2);
    this.sun.castShadow = quality >= 1;
    const sz = quality >= 3 ? 4096 : quality >= 2 ? 2048 : 1024; const ext = quality >= 3 ? 70 : quality >= 2 ? 55 : 45;
    this.shadowExt = ext; this.shadowSize = sz;
    Object.assign(this.sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 500 });
    this.sun.shadow.mapSize.set(sz, sz);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04; this.sun.shadow.radius = quality >= 2 ? 1.8 : 1.3;
    scene.add(this.sun); scene.add(this.sun.target);
    this.hemi = new THREE.HemisphereLight(0x8899bb, 0x2a241c, 0.6);
    scene.add(this.hemi);
    scene.fog = new THREE.FogExp2(0x888888, 0.003);
    this.nightK = 0; this.state = {};
    this.envTimer = 0; this.envRT = null; this.pmrem = null;
    {
      this.pmrem = new THREE.PMREMGenerator(renderer);
      this.envScene = new THREE.Scene();
      this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.mat));
    }
    this.shade = 0; this.indoor = 0; this.inside = false;
  }

  sunDirection(h) {
    const e = Math.sin(((h - 6) / 12) * Math.PI) * 1.05;
    const az = ((h - 12) / 24) * Math.PI * 2 + 0.6;
    return new THREE.Vector3(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)).normalize();
  }

  isNight() { return this.nightK > 0.5; }

  update(dt, focus, camPos, opts = {}) {
    if (!opts.frozen) this.time = (this.time + dt * this.speed) % 24;
    const h = this.time; const u = this.uniforms;
    u.uTime.value += dt;
    const k = sample(h);
    const sunDir = this.sunDirection(h);
    const moonDir = new THREE.Vector3(-sunDir.x * 0.6 + 0.3, Math.max(0.35, -sunDir.y * 0.8 + 0.25), -sunDir.z * 0.6 - 0.4).normalize();
    u.uSunDir.value.copy(sunDir); u.uMoonDir.value.copy(moonDir);
    const night = clamp((-sunDir.y + 0.05) / 0.2, 0, 1);
    this.nightK = night; u.uNight.value = night;
    u.uZenith.value.setRGB(...k.z); u.uHorizon.value.setRGB(...k.hz); u.uSunCol.value.setRGB(...k.s); u.uFog.value.setRGB(...k.f);
    this.scene.fog.color.setRGB(...k.f);
    if (this.inside) this.scene.fog.color.setRGB(0.025, 0.035, 0.04);
    const baseDens = this.inside ? 0.012 : lerp(0.0031, 0.0042, night);
    this.scene.fog.density = baseDens * (opts.fogMul || 1);

    // Luz direcional: sol de dia, lua de noite
    const sunI = clamp(sunDir.y * 6, 0, 1) * Math.hypot(...k.s) * 0.95;
    const moonI = night * 0.42;
    const useSun = sunI > moonI;
    const dir = useSun ? sunDir : moonDir;
    const shadeK = 1 - this.shade * 0.65;
    this.sun.intensity = (useSun ? sunI : moonI) * shadeK;
    if (useSun) this.sun.color.setRGB(k.s[0], k.s[1], k.s[2]).multiplyScalar(1 / Math.max(0.001, Math.max(...k.s)));
    else this.sun.color.setRGB(0.55, 0.65, 0.95);
    // Sombra acompanha o jogador, com encaixe em texels para evitar tremulação
    const texel = (this.shadowExt * 2) / this.shadowSize;
    const fx = Math.round(focus.x / texel) * texel, fz = Math.round(focus.z / texel) * texel;
    this.sun.target.position.set(fx, focus.y, fz);
    this.sun.position.set(fx + dir.x * 200, focus.y + dir.y * 200, fz + dir.z * 200);
    this.hemi.color.setRGB(...k.hemi);
    this.hemi.groundColor.setRGB(k.f[0] * 0.35, k.f[1] * 0.32, k.f[2] * 0.3);
    this.hemi.intensity = (this.pmrem ? 0.55 : 1.0) * (1 - this.indoor * 0.35);
    this.renderer.toneMappingExposure = lerp(0.95, 1.35, night);
    this.mesh.position.copy(camPos);

    // Mapa de ambiente (reflexos) atualizado de tempos em tempos
    if (this.pmrem) {
      this.envTimer -= dt;
      if (this.envTimer <= 0) {
        this.envTimer = this.quality >= 2 ? 3 : 12;
        const rt = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
        if (this.envRT) this.envRT.dispose();
        this.envRT = rt; this.scene.environment = rt.texture;
        this.scene.environmentIntensity = 0.75;
      }
      this.scene.environmentIntensity = this.inside ? 0.45 : 0.75;
    }
    this.state = { night, sunDir, h };
    return this.state;
  }
}
