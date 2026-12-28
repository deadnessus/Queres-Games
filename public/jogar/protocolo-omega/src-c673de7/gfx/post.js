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
    tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.28 }, uGrain: { value: 0.03 },
    uAber: { value: 0.0016 }, uSharp: { value: 0.3 }, uRes: { value: new THREE.Vector2(1280, 720) }, uDamage: { value: 0 }, uSat: { value: 1.0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uHitB: { value: 0 }, uHitC: { value: new THREE.Vector2(0.5, 0.5) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uAber, uDamage, uSat, uFlash, uSharp; uniform vec2 uRes, uHitC; uniform float uHitB; uniform vec3 uFlashCol; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.0) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r = length(c);
      float ab = uAber + uDamage * 0.004 + uHitB * 0.02;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + c * ab).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - c * ab).b;
      if (uHitB > 0.004) { // batida forte: a imagem borra para fora do ponto do impacto
        vec2 hd = vUv - uHitC; float hm = smoothstep(0.03, 0.55, length(hd)); vec3 acc = vec3(0.0); for (int i = 1; i <= 7; i++) acc += texture2D(tDiffuse, vUv - hd * uHitB * 0.17 * float(i) / 7.0).rgb; col = mix(col, acc / 7.0, hm * min(1.0, uHitB * 2.2)); }
      // nitidez (realça detalhes das texturas sem serrilhar)
      vec2 px = 1.0 / uRes;
      vec3 nb = texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb;
      col = max(vec3(0.0), col + (col - nb * 0.25) * uSharp);
      // halation: as luzes fortes "vazam" um pouco de vermelho alaranjado em volta, como em filme fotográfico
      vec3 hb = (texture2D(tDiffuse, vUv + vec2(px.x * 3.0, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x * 3.0, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y * 3.0)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y * 3.0)).rgb) * 0.25;
      col += vec3(0.05, 0.018, 0.004) * smoothstep(0.75, 1.0, dot(hb, vec3(0.333)));
      // curva de contraste suave (pretos mais firmes, brancos sem estourar) e um pouco de "toe" de filme nos pretos
      col = clamp(col, 0.0, 1.0); col = mix(col, col * col * (3.0 - 2.0 * col), 0.3); col = max(vec3(0.0), col - 0.006) * 1.006;
      float l = dot(col, vec3(0.299,0.587,0.114));
      // sombras levemente frias, luzes levemente quentes (como fotografia de cinema)
      col += mix(vec3(-0.012, 0.0, 0.018), vec3(0.02, 0.008, -0.018), smoothstep(0.15, 0.75, l));
      col = mix(vec3(l), col, uSat);
      col *= mix(vec3(1.0), vec3(1.04,0.98,0.92), 0.6); // leve tom quente/poeirento
      col = mix(col, col * vec3(1.0,0.25,0.2) + vec3(0.12,0.0,0.0), uDamage * smoothstep(0.25, 0.75, r));
      col *= 1.0 - uVig * smoothstep(0.35, 0.85, r);
      // grão de filme: mais forte nas sombras e meios-tons, quase nada nas luzes
      float gr = rnd(vUv * 917.0) - 0.5; col += gr * uGrain * mix(1.2, 0.35, l);
      col = mix(col, uFlashCol, uFlash);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// Raios de sol: borra o céu claro na direção do sol (os prédios na frente cortam os raios, como na vida real)
const RaysShader = {
  uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2(0.5, 0.8) }, uOn: { value: 0 }, uCol: { value: new THREE.Color(1, 0.85, 0.65) }, uN: { value: 32 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uOn; uniform vec3 uCol; uniform int uN; varying vec2 vUv;
    void main(){
      vec4 base = texture2D(tDiffuse, vUv);
      if (uOn < 0.002) { gl_FragColor = base; return; }
      vec2 d = (uSun - vUv); float dist = length(d); d *= 0.85 / float(uN);
      vec2 uv = vUv; float dec = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 48; i++) {
        if (i >= uN) break;
        uv += d; vec3 c = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        acc += c * smoothstep(1.05, 2.2, l) * dec; dec *= 0.955;
      }
      acc /= float(uN);
      float fall = exp(-dist * 2.2);
      gl_FragColor = vec4(base.rgb + acc * uCol * uOn * fall * 2.4, base.a);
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
  if (quality >= 1) {
    try {
      // na qualidade média em 1/3 da resolução e com menos amostras; na alta em meia resolução
      const div = quality >= 2 ? 2 : 3;
      gtao = new GTAOPass(scene, camera, size.x, size.y);
      gtao.updateGtaoMaterial({ radius: 2.2, distanceExponent: 1.6, thickness: 2.4, scale: 1.15, samples: quality >= 3 ? 16 : quality >= 2 ? 12 : 8, distanceFallOff: 0.9 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: quality >= 2 ? 6 : 4, rings: 2, samples: quality >= 2 ? 12 : 8 });
      gtao.blendIntensity = 1.0;
      // folhas, grama, chuva e vidro não entram na conta da sombra de contato (viravam manchas pretas em volta das copas)
      const skip = new WeakMap(); const skips = (o) => { const m = o.material; if (o.isPoints || o.isLine || o.isLine2 || o.isSprite || o.userData.noAO) return true; if (!o.isMesh || !m) return false; if (Array.isArray(m)) return false; let v = skip.get(m); if (v === undefined) skip.set(m, v = !!(m.alphaTest > 0 || m.transparent || m.isShaderMaterial)); return v; };
      gtao._overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverseVisible((o) => { if (skips(o)) c.push(o); }); for (const o of c) o.visible = false; };
      const ss = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => ss(Math.max(1, Math.round(w / div)), Math.max(1, Math.round(h / div))); gtao.setSize(size.x, size.y);
      composer.addPass(gtao);
    } catch (e) { gtao = null; }
  }
  const rays = new ShaderPass(RaysShader); rays.uniforms.uN.value = quality >= 3 ? 48 : quality >= 2 ? 36 : 24;
  composer.addPass(rays);
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.5, 0.5, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); grade.uniforms.uRes.value.copy(size);
  composer.addPass(grade);
  return {
    enabled: true, composer, bloom, grade, gtao, rays,
    render(dt) { grade.uniforms.uTime.value += dt || 0.016; composer.render(dt); },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); const b = renderer.getDrawingBufferSize(new THREE.Vector2()); grade.uniforms.uRes.value.copy(b); },
    setCamera(c) { rp.camera = c; camera = c; if (gtao) gtao.camera = c; },
  };
}
