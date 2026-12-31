// Efeitos gráficos extras:
// - partículas na GPU: cinzas, poeira e brasas calculadas inteiras na placa de vídeo (o processador não mexe nelas);
// - fumaça volumétrica com ray marching: o shader anda por dentro de um volume somando densidade de ruído 3D;
// - slope masking: nas encostas íngremes o chão vira rocha (pela inclinação de cada pixel), com textura triplanar.
import * as THREE from 'three';

const NOISE3 = /* glsl */`
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm3(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
`;

// ---------- partículas na GPU ----------
export class GPUParticles {
  constructor(scene, quality) {
    const N = quality <= 0 ? 0 : quality === 1 ? 3500 : quality === 2 ? 7000 : 11000;
    this.on = N > 0; if (!this.on) return;
    const seed = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) seed[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
    this.u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(70, 32, 70) }, uWind: { value: new THREE.Vector3(0.9, 0, 0.35) }, uLight: { value: 1 }, uPx: { value: 1 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`
        attribute vec4 seed; uniform float uTime, uPx, uLight; uniform vec3 uCam, uBox, uWind; varying float vA; varying vec3 vC;
        void main() {
          bool ember = seed.w > 0.94;
          float fall = ember ? -0.55 : 0.35 + seed.y * 0.4; // brasas sobem, cinzas caem devagar
          vec3 drift = uWind * uTime * (0.6 + seed.z * 0.8) + vec3(sin(uTime * 0.7 + seed.x * 40.0), 0.0, cos(uTime * 0.6 + seed.z * 40.0)) * 0.6;
          vec3 p = seed.xyz * uBox + drift - vec3(0.0, fall * uTime, 0.0);
          p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam; // dá a volta numa caixa em volta da câmera
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float d = -mv.z; float edge = 1.0 - smoothstep(uBox.x * 0.32, uBox.x * 0.5, length(p.xz - uCam.xz));
          gl_PointSize = clamp((ember ? 1.3 : 0.7 + seed.w * 0.6) * uPx * 22.0 / max(d, 0.5), 1.0, 2.4 * uPx);
          vA = edge * (ember ? 0.9 * (0.6 + 0.4 * sin(uTime * 6.0 + seed.x * 90.0)) : 0.2) * smoothstep(2.0, 6.0, d);
          vC = ember ? vec3(1.0, 0.45, 0.12) * 3.0 : vec3(0.78, 0.74, 0.7) * uLight;
        }`,
      fragmentShader: /* glsl */`
        varying float vA; varying vec3 vC;
        void main() { vec2 q = gl_PointCoord - 0.5; float r = dot(q, q); if (r > 0.25) discard; gl_FragColor = vec4(vC, vA * (1.0 - r * 4.0)); }`,
    });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh);
  }
  update(dt, camera, night, hidden, pxRatio) {
    if (!this.on) return;
    this.mesh.visible = !hidden; if (hidden) return;
    this.u.uTime.value += dt; this.u.uCam.value.copy(camera.position); this.u.uLight.value = 1 - night * 0.8; this.u.uPx.value = pxRatio || 1;
  }
}

// ---------- fumaça volumétrica (ray marching) ----------
export class SmokeVolumes {
  constructor(scene, quality, spots) {
    this.on = quality >= 1 && spots.length > 0; this.list = []; if (!this.on) return;
    const steps = quality >= 3 ? 28 : quality === 2 ? 20 : 12;
    this.u = { uTime: { value: 0 }, uLight: { value: 1 }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) } };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.BackSide,
      vertexShader: /* glsl */`
        varying vec3 vOrigin, vDir; varying float vAsp;
        void main() { vAsp = length(modelMatrix[1].xyz) / length(modelMatrix[0].xyz);
          mat4 inv = inverse(modelMatrix);
          vOrigin = (inv * vec4(cameraPosition, 1.0)).xyz; vDir = position - vOrigin;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime, uLight; uniform vec3 uSun; varying vec3 vOrigin, vDir; varying float vAsp;
        ${NOISE3}
        vec2 hitBox(vec3 o, vec3 d) { vec3 inv = 1.0 / d; vec3 a = (vec3(-0.5) - o) * inv, b = (vec3(0.5) - o) * inv; vec3 mn = min(a, b), mx = max(a, b);
          return vec2(max(max(mn.x, mn.y), mn.z), min(min(mx.x, mx.y), mx.z)); }
        float dens(vec3 p) {
          float h = p.y + 0.5; // 0 embaixo, 1 em cima
          vec2 c = p.xz + vec2(sin(h * 3.0 + uTime * 0.3), cos(h * 2.6 + uTime * 0.25)) * 0.17 * h; // a coluna balança com o vento
          float n = fbm3(vec3(p.x * 4.2, p.y * 2.9 * vAsp - uTime * 1.15, p.z * 4.2)); // rolos de fumaça que sobem
          float rad = 0.07 + 0.36 * pow(h, 0.75); float col = 1.0 - smoothstep(rad * 0.25, rad, length(c) + (n - 0.5) * rad * 0.9); // fina em baixo, abre em cima, com a borda enrolada
          return max(0.0, col * (n - 0.24) * 2.7) * mix(1.5, 0.8, h) * smoothstep(1.0, 0.55, h) * smoothstep(0.0, 0.08, h);
        }
        void main() {
          vec3 d = normalize(vDir); vec2 t = hitBox(vOrigin, d); if (t.x > t.y) discard; t.x = max(t.x, 0.0);
          float dt = (t.y - t.x) / float(${steps}); vec3 p = vOrigin + d * (t.x + dt * 0.5);
          float T = 1.0; vec3 L = vec3(0.0);
          for (int i = 0; i < ${steps}; i++) {
            float s = dens(p);
            if (s > 0.001) {
              float sh = dens(p + uSun * 0.08); // sombra dentro da fumaça (um passo na direção do sol)
              vec3 c = mix(vec3(0.07, 0.065, 0.06), vec3(0.42, 0.4, 0.38), clamp(1.0 - sh * 1.5, 0.0, 1.0)) * uLight;
              float a = 1.0 - exp(-s * dt * 9.0); L += T * a * c; T *= 1.0 - a; if (T < 0.03) break;
            }
            p += d * dt;
          }
          if (T > 0.985) discard;
          gl_FragColor = vec4(L / max(1.0 - T, 1e-3), 1.0 - T);
        }`,
    });
    const g = new THREE.BoxGeometry(1, 1, 1);
    for (const s of spots) { const m = new THREE.Mesh(g, this.mat); m.scale.set(s.w, s.h, s.w); m.position.set(s.x, s.y + s.h / 2, s.z); m.renderOrder = 3; m.frustumCulled = true; scene.add(m); this.list.push(m); }
  }
  update(dt, camera, night, sunDir, hidden) {
    if (!this.on) return; this.u.uTime.value += dt; this.u.uLight.value = 1 - night * 0.75; if (sunDir) this.u.uSun.value.copy(sunDir).normalize();
    const c = camera.position; for (const m of this.list) m.visible = !hidden && Math.hypot(m.position.x - c.x, m.position.z - c.z) < 320;
  }
}

// ---------- slope masking: encosta íngreme vira rocha (por pixel, com textura triplanar) ----------
export function slopeMask(mat, rockMap) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev && prev(sh, r);
    sh.uniforms.uRock = { value: rockMap };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSWPos; varying vec3 vSWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vSWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRock; varying vec3 vSWPos; varying vec3 vSWN;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 wn = normalize(vSWN); float slope = 1.0 - wn.y;
          float k = smoothstep(0.16, 0.34, slope + (texture2D(uRock, vSWPos.xz * 0.05).r - 0.5) * 0.12);
          if (k > 0.001) { vec3 b = pow(abs(wn), vec3(4.0)); b /= (b.x + b.y + b.z);
            vec3 rock = texture2D(uRock, vSWPos.zy * 0.18).rgb * b.x + texture2D(uRock, vSWPos.xz * 0.18).rgb * b.y + texture2D(uRock, vSWPos.xy * 0.18).rgb * b.z;
            diffuseColor.rgb = mix(diffuseColor.rgb, rock * vec3(0.95, 0.92, 0.88), k); } }`);
  };
  mat.customProgramCacheKey = () => 'slope' + (mat.name || '');
  mat.needsUpdate = true;
}
