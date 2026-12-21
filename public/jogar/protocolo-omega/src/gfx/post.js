// Pós-processamento: bloom + saída com tone mapping + gradação final (vinheta, grão, aberração cromática).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 }, uGrain: { value: 0.035 },
    uAber: { value: 0.0 }, uDamage: { value: 0 }, uSat: { value: 1.0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uAber, uDamage, uSat, uFlash; uniform vec3 uFlashCol; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.0) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r = length(c);
      float ab = uAber + uDamage * 0.004;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + c * ab).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - c * ab).b;
      float l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(vec3(l), col, uSat);
      col *= mix(vec3(1.0), vec3(1.04,0.98,0.92), 0.6); // leve tom quente/poeirento
      col = mix(col, col * vec3(1.0,0.25,0.2) + vec3(0.12,0.0,0.0), uDamage * smoothstep(0.25, 0.75, r));
      col *= 1.0 - uVig * smoothstep(0.35, 0.85, r);
      col += (rnd(vUv * 917.0) - 0.5) * uGrain;
      col = mix(col, uFlashCol, uFlash);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export function createPost(renderer, scene, camera, quality) {
  if (quality < 1) {
    const grade = { uniforms: GradeShader.uniforms };
    return { enabled: false, grade, render() { renderer.render(scene, camera); }, setSize() {}, setCamera(c) { camera = c; } };
  }
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: quality >= 2 ? 4 : 0 });
  const composer = new EffectComposer(renderer, rt);
  const rp = new RenderPass(scene, camera);
  composer.addPass(rp);
  // oclusão de ambiente (cantos, frestas e contato com o chão escurecem como na vida real) em meia resolução
  let gtao = null;
  if (quality >= 2) {
    try {
      gtao = new GTAOPass(scene, camera, size.x, size.y);
      gtao.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.4, thickness: 3.0, scale: 1.0, samples: 12, distanceFallOff: 1.0 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
      gtao.blendIntensity = 0.85;
      const ss = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => ss(Math.max(1, w >> 1), Math.max(1, h >> 1)); gtao.setSize(size.x, size.y);
      composer.addPass(gtao);
    } catch (e) { gtao = null; }
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.55, 0.5, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  return {
    enabled: true, composer, bloom, grade, gtao,
    render(dt) { grade.uniforms.uTime.value += dt || 0.016; composer.render(dt); },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); },
    setCamera(c) { rp.camera = c; camera = c; if (gtao) gtao.camera = c; },
  };
}
