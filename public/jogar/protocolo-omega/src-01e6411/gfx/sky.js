// Céu procedural com sol, lua, estrelas e nuvens + iluminação do ciclo dia/noite.
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/utils.js';
import { TEX } from './textures.js';

const KEYS = [ // hora, zênite, horizonte, névoa, cor do sol, intensidade direcional, céu hemisfério
  { h: 0, z: [0.006, 0.01, 0.028], hz: [0.03, 0.036, 0.06], f: [0.022, 0.028, 0.045], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
  { h: 4.8, z: [0.008, 0.012, 0.032], hz: [0.04, 0.042, 0.07], f: [0.03, 0.032, 0.05], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
  { h: 6.0, z: [0.1, 0.12, 0.25], hz: [0.95, 0.46, 0.22], f: [0.5, 0.33, 0.24], s: [1.7, 0.75, 0.35], hemi: [0.4, 0.33, 0.35] },
  // dia claro: céu bem azul, sol forte e nuvens branquinhas
  { h: 7.4, z: [0.12, 0.26, 0.6], hz: [0.72, 0.66, 0.62], f: [0.56, 0.55, 0.56], s: [3.4, 2.5, 1.6], hemi: [0.5, 0.55, 0.68] },
  { h: 9, z: [0.085, 0.24, 0.66], hz: [0.5, 0.68, 0.92], f: [0.52, 0.61, 0.72], s: [4.0, 3.6, 2.95], hemi: [0.52, 0.62, 0.8] },
  { h: 12, z: [0.07, 0.22, 0.66], hz: [0.46, 0.66, 0.94], f: [0.5, 0.6, 0.73], s: [4.3, 4.05, 3.6], hemi: [0.54, 0.64, 0.82] },
  { h: 15.8, z: [0.085, 0.22, 0.6], hz: [0.56, 0.66, 0.84], f: [0.54, 0.58, 0.66], s: [4.0, 3.4, 2.5], hemi: [0.52, 0.58, 0.74] },
  { h: 17.4, z: [0.12, 0.17, 0.42], hz: [0.98, 0.6, 0.34], f: [0.58, 0.44, 0.36], s: [3.1, 1.75, 0.85], hemi: [0.46, 0.42, 0.5] },
  { h: 18.4, z: [0.09, 0.08, 0.22], hz: [1.0, 0.36, 0.15], f: [0.46, 0.25, 0.19], s: [1.9, 0.55, 0.22], hemi: [0.35, 0.25, 0.3] },
  { h: 19.6, z: [0.012, 0.014, 0.04], hz: [0.07, 0.05, 0.08], f: [0.04, 0.035, 0.055], s: [0, 0, 0], hemi: [0.1, 0.11, 0.2] },
  { h: 24, z: [0.006, 0.01, 0.028], hz: [0.03, 0.036, 0.06], f: [0.022, 0.028, 0.045], s: [0, 0, 0], hemi: [0.09, 0.11, 0.2] },
];
function sample(h) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].h <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1]; const t = smooth(clamp((h - a.h) / (b.h - a.h), 0, 1));
  const mix = (k) => [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t), lerp(a[k][2], b[k][2], t)];
  return { z: mix('z'), hz: mix('hz'), f: mix('f'), s: mix('s'), hemi: mix('hemi') };
}

// dia de chuva: tudo cinza
const RAINY = { z: [0.13, 0.145, 0.165], hz: [0.33, 0.35, 0.375], f: [0.3, 0.32, 0.345], s: [0.95, 1.0, 1.05], hemi: [0.36, 0.4, 0.46] };
function weather(k, rain, night) {
  if (rain <= 0.001) return k; const d = 1 - night * 0.93, o = {};
  for (const n of ['z', 'hz', 'f', 's', 'hemi']) o[n] = k[n].map((v, i) => lerp(v, RAINY[n][i] * (n === 'hemi' ? lerp(0.3, 1, d) : d), rain * (n === 's' ? 0.9 : 0.92)));
  return o;
}

const VERT = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`;
const frag = (STEPS) => `
uniform vec3 uSunDir, uMoonDir, uZenith, uHorizon, uSunCol, uFog; uniform float uNight, uTime, uCloud, uRain, uDisc; uniform sampler2D uNoise;
varying vec3 vDir;
float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n2(vec2 p){ return texture2D(uNoise, p).r; }
// nuvem fofa: base reta, topo em bolas (o ruído grande dá o formato, o pequeno come as bordas)
float shape(vec2 q){ return textureLod(uNoise, q*0.8, 0.0).r*0.5 + textureLod(uNoise, q*1.9 + 0.37, 0.0).g*0.3 + textureLod(uNoise, q*4.3 + 0.11, 0.0).b*0.2; }
float dens(vec3 p, float big){
  float hh = p.y; vec2 q = p.xz;
  float d = big - (1.0 - uCloud) - pow(hh, 1.6) * 0.34 - smoothstep(0.1, 0.0, hh) * 0.12;
  float e = textureLod(uNoise, q*5.3 + vec2(hh*0.35, -hh*0.27), 0.0).b*0.6 + textureLod(uNoise, q*12.1 - vec2(hh*0.5, hh*0.2) + 0.19, 0.0).r*0.4;
  return clamp((d - abs(e - 0.5) * 0.26 + 0.02) * 4.6, 0.0, 1.0);
}
// estrelas: bolinhas redondas de tamanhos e cores diferentes
vec3 stars(vec3 d, float R, float amount, float size){
  vec3 sp = d * R; vec3 cell = floor(sp); float r = hash(cell);
  vec3 o = (vec3(hash(cell+1.3), hash(cell+2.7), hash(cell+4.1)) - 0.5) * 0.24; vec3 c = cell + 0.5 + o; float L = length(c);
  if (r > amount || abs(L - R) > 0.24) return vec3(0.0);
  float big = hash(cell+7.7), rad = size * (0.45 + 0.9 * big * big); float dist = length(sp - c / L * R);
  float core = smoothstep(rad, rad * 0.55, dist), glow = exp(-dist * dist / (rad * rad * 2.2)) * 0.3 * smoothstep(0.3, 0.2, dist);
  float tw = 0.75 + 0.25 * sin(uTime * (1.5 + big * 3.0) + r * 900.0); float t = hash(cell+9.1);
  vec3 col = t < 0.2 ? vec3(1.0, 0.8, 0.6) : t < 0.45 ? vec3(0.7, 0.82, 1.0) : vec3(1.0, 0.98, 0.95);
  return col * (core + glow) * tw * (0.5 + 1.3 * big);
}
void main(){
  vec3 d = normalize(vDir); float h = d.y;
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h,0.0,1.0), 0.42));
  vec3 ground = uFog * 0.55;
  col = mix(col, ground, smoothstep(0.02, -0.2, h));
  float sdr = dot(d, uSunDir), sd = max(sdr, 0.0);
  float sunUp = smoothstep(-0.12, 0.04, uSunDir.y) * (1.0 - uRain * 0.93);
  vec3 sunN = uSunCol / max(max(uSunCol.r, max(uSunCol.g, uSunCol.b)), 0.001);
  // clarão em volta do sol: bem forte perto, suave longe
  float ang = acos(clamp(sdr, -1.0, 1.0));
  vec3 halo = sunN * (0.34 * exp(-ang * 3.2) + 0.85 * exp(-ang * 11.0) + 2.6 * exp(-ang * 42.0)) * sunUp;
  col += halo;
  vec3 mup = abs(uMoonDir.y) > 0.95 ? vec3(1.0,0.0,0.0) : vec3(0.0,1.0,0.0); vec3 mx = normalize(cross(mup, uMoonDir)), my = cross(uMoonDir, mx);
  float md = dot(d, uMoonDir); vec2 mp = vec2(dot(d, mx), dot(d, my)) / 0.042; float mr = length(mp); float moonA = 0.0; vec3 moonC = vec3(0.0);
  float nightV = uNight * (1.0 - uRain * 0.9);
  if (md > 0.0) {
    moonA = smoothstep(1.0, 0.975, mr) * nightV;
    if (moonA > 0.0) {
      float z = sqrt(max(0.0, 1.0 - mr * mr)); vec2 q = mp / (0.55 + z * 0.45); // vira esfera
      float mare = smoothstep(0.42, 0.62, n2(q * 0.11 + 0.31) * 0.7 + n2(q * 0.27 + 0.7) * 0.3); // mares escuros
      float fine = n2(q * 0.9) * 0.6 + n2(q * 2.1) * 0.4; float cr = 0.0, rim = 0.0;
      for (int k = 0; k < 9; k++) { float f = float(k); vec2 c = (vec2(hash(vec3(f, 1.0, 2.0)), hash(vec3(f, 5.0, 3.0))) - 0.5) * 1.6; float R = 0.05 + 0.13 * hash(vec3(f, 8.0, 1.0)); float x = length(q - c) / R;
        cr += smoothstep(1.0, 0.6, x) * 0.16; rim += smoothstep(0.75, 1.0, x) * smoothstep(1.3, 1.0, x) * (0.55 + 0.45 * dot(normalize(q - c + 0.001), vec2(-0.7, 0.7))); } // crateras com borda clara
      vec3 N = vec3(mp, z); float lit = smoothstep(-0.12, 0.5, dot(N, normalize(vec3(-0.55, 0.35, 0.8)))); // um lado mais escuro: dá para ver que é redonda
      moonC = vec3(0.98, 0.95, 0.87) * (0.72 + fine * 0.42) * mix(1.0, 0.42, mare) * (1.0 - cr) + rim * 0.12; moonC *= 0.05 + lit * 1.55 * (0.75 + 0.25 * z);
    }
    float ma = acos(clamp(md, -1.0, 1.0)); col += vec3(0.42,0.5,0.7) * (0.35 * exp(-ma * 9.0) + 0.5 * exp(-ma * 34.0)) * nightV;
  }
  if (h > 0.0 && nightV > 0.01) {
    float up = smoothstep(0.0, 0.22, h) * (1.0 - moonA);
    float band = exp(-pow(dot(d, normalize(vec3(0.55, 0.35, -0.75))) * 3.2, 2.0)); // via láctea
    float dustN = n2(d.xz * 0.9 + d.y * 0.6) * 0.6 + n2(d.zy * 2.3) * 0.4;
    vec3 st = stars(d, 62.0, 0.045, 0.085) * 1.5 + stars(d.zxy, 120.0, 0.05 + band * 0.12, 0.12) * 0.6 + stars(d.yzx, 230.0, 0.06 + band * 0.3, 0.17) * 0.3;
    col += (st + vec3(0.3, 0.34, 0.5) * band * smoothstep(0.35, 0.75, dustN) * 0.16) * nightV * up;
  }
  // disco do sol, muito claro
  col += sunN * smoothstep(0.0265, 0.0235, ang) * 34.0 * sunUp * uDisc;
  col = mix(col, moonC * 0.62, moonA);
  if (h > 0.004) {
    vec2 wind = vec2(uTime*0.0021, uTime*0.0008);
    // cirros finos bem no alto
    vec2 cq = d.xz / (h + 0.18) * 0.07 + wind * 0.5; float ci = smoothstep(0.5, 0.85, texture2D(uNoise, cq * vec2(1.0, 3.2)).g * 0.6 + n2(cq * vec2(2.6, 7.5)) * 0.4) * smoothstep(0.05, 0.4, h) * (1.0 - uRain);
    vec3 dayLit = mix(vec3(1.0), sunN, 0.35) * (0.55 + 0.75 * clamp(uSunCol.r / 3.6, 0.0, 1.0));
    col = mix(col, mix(dayLit * 1.02, vec3(0.05,0.06,0.1), uNight), ci * 0.42);
    // cumulus: anda por dentro da camada de nuvens somando densidade e luz
    float T = 1.0; vec3 L = vec3(0.0); vec2 ld = uSunDir.xz / max(0.25, abs(uSunDir.y)) * 0.028; float inv = 1.0 / (h + 0.085);
    float open = (0.16 * smoothstep(0.965, 0.998, sd) * sunUp + 0.2 * smoothstep(0.96, 0.995, max(md, 0.0)) * uNight) * (1.0 - uRain); // o sol e a lua abrem um espaço nas nuvens
    float jit = 0.38 + 0.24 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec3 white = mix(vec3(1.06, 1.05, 1.03), sunN * 1.12, 0.45 * smoothstep(0.35, 0.05, uSunDir.y)) * (0.35 + 0.95 * clamp(uSunCol.r / 3.6, 0.0, 1.0));
    vec3 shadeC = mix(uZenith * 0.55 + uHorizon * 0.42, uHorizon * 0.78, 0.5);
    float rv = 0.55 + 0.9 * smoothstep(0.3, 0.7, textureLod(uNoise, d.xz * inv * 0.07 + wind * 1.7, 0.0).g); white = mix(white, vec3(0.6, 0.625, 0.655) * rv * (1.0 - uNight * 0.93), uRain); shadeC = mix(shadeC, vec3(0.2, 0.215, 0.24) * rv * (1.0 - uNight * 0.92), uRain); // chuva: nuvens cinza
    white = mix(white, vec3(0.085, 0.1, 0.15) + vec3(0.2, 0.23, 0.3) * pow(max(md, 0.0), 12.0), uNight * (1.0 - uRain)); shadeC = mix(shadeC, vec3(0.012, 0.015, 0.028), uNight * (1.0 - uRain));
    float silver = pow(sd, 10.0) * sunUp;
    for (int i = 0; i < ${STEPS}; i++) {
      float hh = (float(i) + jit) / float(${STEPS});
      vec2 q = d.xz * inv * (0.115 + hh * 0.03) + wind; float big = shape(q) - open;
      float de = dens(vec3(q.x, hh, q.y), big);
      if (de > 0.01) {
        float sh = clamp((shape(q + ld) - (1.0 - uCloud) - (hh + 0.22) * 0.25) * 4.2, 0.0, 1.0); // quanto de nuvem tem entre este ponto e o sol
        float lit = (1.0 - sh * 0.86) * mix(0.34, 1.0, smoothstep(0.0, 0.5, hh));
        vec3 c = mix(shadeC, white, lit) + sunN * silver * (1.0 - de * 0.75) * 1.6;
        float a = 1.0 - exp(-de * ${(26 / 8).toFixed(2)} * ${(8).toFixed(1)} / float(${STEPS})); L += T * a * c; T *= 1.0 - a; if (T < 0.03) break;
      }
    }
    float fade = smoothstep(0.004, 0.11, h); float A = (1.0 - T) * fade;
    col = col * (1.0 - A) + L * fade;
  }
  col = mix(col, uFog, (1.0 - smoothstep(0.0, 0.16, abs(h))) * mix(0.55, 0.85, uRain));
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
      uNight: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 0.5 }, uRain: { value: 0 }, uDisc: { value: 1 }, uNoise: { value: TEX.noise },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: frag(quality >= 3 ? 14 : quality >= 2 ? 10 : quality >= 1 ? 7 : 4), side: THREE.BackSide, depthWrite: false, fog: false });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
    scene.add(this.mesh);

    this.sun = new THREE.DirectionalLight(0xffffff, 2);
    this.sun.castShadow = true;
    const sz = quality >= 3 ? 4096 : quality === 2 ? 2048 : quality === 1 ? 1536 : 1024; const ext = quality >= 3 ? 60 : quality >= 2 ? 42 : quality >= 1 ? 36 : 13; // área menor = sombra com contorno nítido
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
    // tempo: quase sempre sol; de vez em quando as nuvens ficam cinza e chove
    this.rain = 0; this.rainTo = 0; this.rainT = 240 + Math.random() * 200; this.wet = 0;
  }
  setRain(on, secs) { this.rainTo = on ? 1 : 0; this.rainT = secs ?? (on ? 80 + Math.random() * 70 : 300 + Math.random() * 260); }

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
    this.rainT -= dt; if (this.rainT <= 0) this.setRain(this.rainTo < 0.5);
    this.rain += clamp(this.rainTo - this.rain, -dt / 14, dt / 14); this.wet += clamp((this.rain > 0.5 ? 1 : 0) - this.wet, -dt / 60, dt / 12);
    const nk = clamp((-this.sunDirection(h).y + 0.05) / 0.2, 0, 1); const k = weather(sample(h), smooth(this.rain), nk);
    u.uRain.value = smooth(this.rain); u.uCloud.value = lerp(0.545 - nk * 0.045 + Math.sin(u.uTime.value * 0.004) * 0.03, 0.84, smooth(this.rain));
    const sunDir = this.sunDirection(h);
    const moonDir = new THREE.Vector3(-sunDir.x * 0.6 + 0.3, Math.max(0.35, -sunDir.y * 0.8 + 0.25), -sunDir.z * 0.6 - 0.4).normalize();
    u.uSunDir.value.copy(sunDir); u.uMoonDir.value.copy(moonDir);
    const night = clamp((-sunDir.y + 0.05) / 0.2, 0, 1);
    this.nightK = night; u.uNight.value = night;
    u.uZenith.value.setRGB(...k.z); u.uHorizon.value.setRGB(...k.hz); u.uSunCol.value.setRGB(...k.s); u.uFog.value.setRGB(...k.f);
    this.scene.fog.color.setRGB(...k.f);
    if (this.inside) this.scene.fog.color.setRGB(0.025, 0.035, 0.04);
    const baseDens = this.inside ? 0.012 : lerp(lerp(0.0024, 0.0042, night), 0.0062, this.rain);
    this.scene.fog.density = baseDens * (opts.fogMul || 1);

    // Luz direcional: sol de dia, lua de noite
    const sunI = clamp(sunDir.y * 6, 0, 1) * Math.hypot(...k.s) * 0.95;
    const moonI = night * 0.6;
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
    // luz que bate no chão iluminado pelo sol e volta para cima: as sombras deixam de ser pretas
    const bo = this.inside ? 0 : (useSun ? sunI : moonI * 0.5) * clamp(dir.y * 1.5, 0, 1) * 0.105 * (1 - this.indoor * 0.35), sc = this.sun.color;
    this.hemi.groundColor.setRGB(k.f[0] * 0.35 + sc.r * bo, k.f[1] * 0.32 + sc.g * bo * 1.0, k.f[2] * 0.3 + sc.b * bo * 1.02);
    this.hemi.intensity = (this.pmrem ? 0.55 : 1.0) * (1 - this.indoor * 0.35);
    this.renderer.toneMappingExposure = lerp(0.95, 1.35, night);
    this.mesh.position.copy(camPos);

    // Mapa de ambiente (reflexos) atualizado de tempos em tempos
    if (this.pmrem) {
      this.envTimer -= dt;
      if (this.envTimer <= 0) {
        this.envTimer = this.quality >= 2 ? 3 : 12;
        u.uDisc.value = 0; const rt = this.pmrem.fromScene(this.envScene, 0, 0.1, 100); u.uDisc.value = 1;
        if (this.envRT) this.envRT.dispose();
        this.envRT = rt; this.scene.environment = rt.texture;
        this.scene.environmentIntensity = 0.75;
      }
      this.scene.environmentIntensity = this.inside ? 0.45 : lerp(0.52, 0.75, night);
    }
    this.state = { night, sunDir, h };
    return this.state;
  }
}
