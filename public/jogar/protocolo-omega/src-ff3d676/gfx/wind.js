// Vento nas plantas: rajadas que passam em ondas pela cidade e plantas que se dobram quando
// alguém passa por elas (você, aliens, companheiros e carros).
import * as THREE from 'three';

const MAXP = 8;
export const WIND = {
  uWTime: { value: 0 },
  uWDir: { value: new THREE.Vector2(0.82, 0.57) },
  uPush: { value: Array.from({ length: MAXP }, () => new THREE.Vector4(0, -999, 0, 0)) },
};

const COMMON = /* glsl */`
uniform float uWTime; uniform vec2 uWDir; uniform vec4 uPush[${MAXP}];
vec3 windOffset(vec3 base, float h, float windK, float pushK){
  // rajadas: faixas de vento mais forte que andam pela cidade
  float g = 0.5 + 0.5 * sin(dot(base.xz, uWDir) * 0.045 - uWTime * 1.25); g = g * g;
  float s = sin(uWTime * 1.7 + base.x * 0.35 + base.z * 0.21) * 0.6 + sin(uWTime * 3.3 + base.z * 0.5 + base.x * 0.17) * 0.3;
  vec2 side = vec2(-uWDir.y, uWDir.x);
  vec2 w = uWDir * (0.25 + g * 0.95 + s * 0.25) + side * s * 0.22;
  vec3 off = vec3(w.x, 0.0, w.y) * windK * h * h;
  if (pushK > 0.0) {
    for (int i = 0; i < ${MAXP}; i++) {
      vec4 p = uPush[i]; if (p.w <= 0.0) continue;
      vec2 d = base.xz - p.xz; float L = length(d);
      float k = (1.0 - smoothstep(p.w * 0.35, p.w, L)) * (1.0 - smoothstep(1.6, 2.8, abs(base.y - p.y)));
      off.xz += (d / max(L, 0.001)) * k * pushK * h;
      off.y -= k * pushK * 0.55 * h * h;
    }
  }
  return off;
}
`;

// mode: 'grass' (instâncias, atributo h01), 'inst' (instâncias, altura local), 'world' (malha juntada em coordenadas do mundo)
export function addWind(mat, mode, o = {}) {
  const windK = o.windK ?? 0.16, pushK = o.pushK ?? 0.5, hRef = o.hRef ?? 1;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, WIND);
    let body;
    if (mode === 'grass') body = `vec4 wB = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); transformed += windOffset(wB.xyz, h01, ${windK.toFixed(3)}, ${pushK.toFixed(3)});`;
    else if (mode === 'carpet') body = `transformed = (gInst * vec4(transformed, 1.0)).xyz + windOffset(gInst[3].xyz, h01, ${windK.toFixed(3)}, ${pushK.toFixed(3)}) * min(1.0, length(gInst[0].xyz));`;
    else if (mode === 'inst') body = `vec4 wB = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float wh = clamp(position.y / ${hRef.toFixed(2)}, 0.0, 1.0); transformed += windOffset(wB.xyz, wh, ${windK.toFixed(3)}, ${pushK.toFixed(3)}) * (1.0 / max(0.2, length(instanceMatrix[0].xyz)));`;
    else body = `vec4 wB = modelMatrix * vec4(position, 1.0); float wh = clamp((position.y - ${(o.y0 ?? 1.2).toFixed(2)}) / ${hRef.toFixed(2)}, 0.0, 1.0); float wl = 1.0 - smoothstep(1.2, 3.0, position.y); transformed += windOffset(vec3(wB.x, wB.y - position.y + 0.3, wB.z), max(wh, wl * 0.62 * smoothstep(0.12, 0.75, position.y)), ${windK.toFixed(3)}, ${pushK.toFixed(3)} * wl);`;
    sh.vertexShader = sh.vertexShader.replace('void main() {', COMMON + '\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body);
  };
  const pk = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.customProgramCacheKey = () => pk() + '|vento-' + mode + windK + pushK + hRef;
  mat.needsUpdate = true;
  return mat;
}

// quem empurra as plantas neste quadro
export function updateWind(dt, pushers) {
  WIND.uWTime.value += dt;
  const arr = WIND.uPush.value;
  for (let i = 0; i < MAXP; i++) { const p = pushers[i]; if (p) arr[i].set(p.x, p.y, p.z, p.r); else arr[i].w = 0; }
}
