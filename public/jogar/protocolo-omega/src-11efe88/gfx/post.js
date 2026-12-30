// Pós-processamento feito sob medida para ser leve: a cena é desenhada UMA vez só; a sombra de contato (oclusão),
// o brilho das luzes e os raios de sol são calculados em imagens pequenas e juntados num único passo no final.
import * as THREE from 'three';
import { LOOK } from './look.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GTAOShader, generateMagicSquareNoise } from 'three/addons/shaders/GTAOShader.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.2 }, uGrain: { value: 0.014 }, tDep: { value: null }, uDof: { value: 0 }, uFocus: { value: 3 },
    uAber: { value: 0.0009 }, uSharp: { value: 0.3 }, uRes: { value: new THREE.Vector2(1280, 720) }, uDamage: { value: 0 }, uSat: { value: 1.0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uHitB: { value: 0 }, uHitC: { value: new THREE.Vector2(0.5, 0.5) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uAber, uDamage, uSat, uFlash, uSharp; uniform vec2 uRes, uHitC; uniform float uHitB; uniform vec3 uFlashCol; varying vec2 vUv;
    uniform sampler2D tDep; uniform float uDof, uFocus;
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
      vec3 nb;
      #ifdef LITE
      { // alisa as bordas serrilhadas
        vec3 LW = vec3(0.299, 0.587, 0.114); vec3 sNW = texture2D(tDiffuse, vUv + vec2(-1.0, -1.0) * px).rgb, sNE = texture2D(tDiffuse, vUv + vec2(1.0, -1.0) * px).rgb, sSW = texture2D(tDiffuse, vUv + vec2(-1.0, 1.0) * px).rgb, sSE = texture2D(tDiffuse, vUv + vec2(1.0, 1.0) * px).rgb;
        float lM = dot(col, LW), a = dot(sNW, LW), b = dot(sNE, LW), e = dot(sSW, LW), g = dot(sSE, LW), mn = min(lM, min(min(a, b), min(e, g))), mx = max(lM, max(max(a, b), max(e, g)));
        if (mx - mn > max(0.03, mx * 0.09)) { vec2 dr = vec2(-((a + b) - (e + g)), (a + e) - (b + g)); float rd = max((a + b + e + g) * 0.03125, 0.0078), rm = 1.0 / (min(abs(dr.x), abs(dr.y)) + rd); dr = clamp(dr * rm, -8.0, 8.0) * px;
          vec3 A = 0.5 * (texture2D(tDiffuse, vUv + dr * -0.16667).rgb + texture2D(tDiffuse, vUv + dr * 0.16667).rgb), B = A * 0.5 + 0.25 * (texture2D(tDiffuse, vUv + dr * -0.5).rgb + texture2D(tDiffuse, vUv + dr * 0.5).rgb); float lB = dot(B, LW); col = lB < mn || lB > mx ? A : B; } nb = sNW + sNE + sSW + sSE; }
      #else
      nb = texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb;
      #endif
      col = max(vec3(0.0), col + (col - nb * 0.25) * uSharp);
      if (uDof > 0.01) { // fundo desfocado, como em câmera de cinema (só nas conversas)
        float z = texture2D(tDep, vUv).g, cc = clamp((z - uFocus * 1.5) / (uFocus * 5.0), 0.0, 1.0) * uDof; vec3 ac = col; float w = 1.0;
        if (cc > 0.02) { for (int i = 1; i <= 22; i++) { float fi = float(i), rr = sqrt(fi / 22.0) * cc * 13.0, an = fi * 2.39996; vec2 q = vUv + vec2(cos(an), sin(an)) * rr * px * (uRes.y / 900.0); float zs = texture2D(tDep, q).g, k = smoothstep(uFocus * 1.25, uFocus * 1.8, zs); vec3 s = texture2D(tDiffuse, q).rgb; k *= 1.0 + dot(s, vec3(0.6)); ac += s * k; w += k; } col = ac / w; } }
      #ifndef LITE
      // halation: as luzes fortes "vazam" um pouco de vermelho alaranjado em volta, como em filme fotográfico
      vec3 hb = (texture2D(tDiffuse, vUv + vec2(px.x * 3.0, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x * 3.0, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y * 3.0)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y * 3.0)).rgb) * 0.25;
      col += vec3(0.05, 0.018, 0.004) * smoothstep(0.75, 1.0, dot(hb, vec3(0.333)));
      #endif
      // curva de contraste suave (pretos mais firmes, brancos sem estourar) e um pouco de "toe" de filme nos pretos
      col = clamp(col, 0.0, 1.0); col = mix(col, col * col * (3.0 - 2.0 * col), 0.16); col = max(vec3(0.0), col - 0.004) * 1.004;
      float l = dot(col, vec3(0.299,0.587,0.114));
      // sombras levemente frias, luzes levemente quentes (como fotografia de cinema)
      col += mix(vec3(-0.006, 0.0, 0.01), vec3(0.01, 0.004, -0.008), smoothstep(0.15, 0.75, l));
      col = mix(vec3(l), col, uSat);
      col *= mix(vec3(1.0), vec3(1.03,0.99,0.95), 0.4); // leve tom quente/poeirento
      col = mix(col, col * vec3(1.0,0.25,0.2) + vec3(0.12,0.0,0.0), uDamage * smoothstep(0.25, 0.75, r));
      col *= 1.0 - uVig * smoothstep(0.35, 0.85, r);
      // grão de filme: mais forte nas sombras e meios-tons, quase nada nas luzes
      float gr = rnd(vUv * 917.0) - 0.5; col += gr * uGrain * mix(1.2, 0.35, l);
      col = mix(col, uFlashCol, uFlash);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, ...extra });

// Raios de sol: borra o céu claro na direção do sol (os prédios na frente cortam os raios, como na vida real)
const RAYS = `
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform int uN; varying vec2 vUv;
    void main(){
      vec2 d = (uSun - vUv); float dist = length(d); d /= float(uN);
      vec2 uv = vUv; float dec = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 48; i++) {
        if (i >= uN) break;
        uv += d; vec3 c = min(texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb, vec3(5.0)); // o disco do sol não pode mandar sozinho
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        acc += c * smoothstep(1.05, 2.2, l) * dec; dec *= 0.955;
      }
      gl_FragColor = vec4(acc / float(uN) * exp(-dist * 2.2) * 2.4, 1.0);
    }`;
// brilho das luzes: reduz a imagem em degraus e depois soma de volta (o brilho espalha bastante gastando pouco)
const BRIGHT = `
    uniform sampler2D tDiffuse; uniform vec2 uPx; varying vec2 vUv;
    vec3 g(vec2 o){ vec3 c = min(texture2D(tDiffuse, vUv + o * uPx).rgb, vec3(60.0)); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c * smoothstep(0.92, 0.95, l); }
    void main(){ gl_FragColor = vec4((g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.25, 1.0); }`;
const DOWN = `
    uniform sampler2D tDiffuse; uniform vec2 uPx; varying vec2 vUv;
    vec3 s(float x, float y){ return texture2D(tDiffuse, vUv + vec2(x, y) * uPx).rgb; }
    void main(){
      vec3 c = s(0.0, 0.0) * 0.125 + (s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0)) * 0.125;
      c += (s(-2.0, -2.0) + s(2.0, -2.0) + s(-2.0, 2.0) + s(2.0, 2.0)) * 0.03125 + (s(-2.0, 0.0) + s(2.0, 0.0) + s(0.0, -2.0) + s(0.0, 2.0)) * 0.0625;
      gl_FragColor = vec4(c, 1.0); }`;
const UP = `
    uniform sampler2D tDiffuse, tBase; uniform vec2 uPx; uniform float uW0, uW1; varying vec2 vUv;
    vec3 s(float x, float y){ return texture2D(tDiffuse, vUv + vec2(x, y) * uPx).rgb; }
    void main(){
      vec3 c = s(0.0, 0.0) * 0.25 + (s(-1.0, 0.0) + s(1.0, 0.0) + s(0.0, -1.0) + s(0.0, 1.0)) * 0.125 + (s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0)) * 0.0625;
      gl_FragColor = vec4(c * uW1 + texture2D(tBase, vUv).rgb * uW0, 1.0); }`;
// tira o granulado da sombra de contato sem passar por cima das bordas dos objetos
const AOBLUR = `
    uniform sampler2D tDiffuse; uniform vec2 uDir; varying vec2 vUv;
    void main(){ vec2 c = texture2D(tDiffuse, vUv).rg; float a = c.r, w = 1.0, k = 1.0 / (0.12 + c.g * 0.02);
      for (int i = -2; i <= 2; i++) { if (i == 0) continue; vec2 s = texture2D(tDiffuse, vUv + uDir * float(i)).rg; float q = max(0.0, 1.0 - abs(s.g - c.g) * k); a += s.r * q; w += q; }
      gl_FragColor = vec4(a / w, c.g, 0.0, 1.0); }`;
// olho que se acostuma com a luz: mede o brilho médio da tela e clareia ou escurece aos poucos
const LUM = `
    uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ float s = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * 0.021).rgb; s += log2(clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.004, 3.0)); }
      vec2 q = vUv - vec2(0.5, 0.42); float w = 0.15 + exp(-dot(q, q) * 6.0); gl_FragColor = vec4(s / 9.0 * w, w, 0.0, 1.0); }`;
const ADAPT = `
    uniform sampler2D tDiffuse, tOld; uniform float uK, uKey, uLo, uHi; varying vec2 vUv;
    void main(){ vec2 s = vec2(0.0); for (int j = 0; j < 8; j++) for (int i = 0; i < 8; i++) s += texture2D(tDiffuse, (vec2(float(i), float(j)) + 0.5) / 8.0).rg; float a = exp2(s.x / s.y);
      float e = clamp(pow(uKey / a, 0.6), uLo, uHi), o = texture2D(tOld, vec2(0.5)).r; if (!(o > 0.01 && o < 50.0)) o = e; gl_FragColor = vec4(mix(o, e, uK), a, 0.0, 1.0); }`;
// junta tudo: cena x sombra de contato + raios + brilho, depois a curva de filme e a cor da tela
const JOIN = `
    uniform sampler2D tExp; uniform vec3 uTone; uniform float uNight; uniform sampler2D tDiffuse, tAO, tBloom, tRays; uniform float uAO, uRays; uniform vec3 uCol; varying vec2 vUv;
    #include <tonemapping_pars_fragment>
    void main(){
      vec4 b = texture2D(tDiffuse, vUv); vec3 c = b.rgb;
      if (uAO > 0.0) { vec2 o = texture2D(tAO, vUv).rg; c *= mix(1.0, o.r, b.a * uAO * smoothstep(210.0, 120.0, o.g)); } // some ao longe (e no céu); b.a = 0 nas folhas e na grama (não escurecem)
      if (uRays > 0.002) c += texture2D(tRays, vUv).rgb * uCol * uRays;
      c += texture2D(tBloom, vUv).rgb;
      c *= texture2D(tExp, vec2(0.5)).r; c = AgXToneMapping(c * uTone.x); // curva de filme: luz forte sem estourar e sombra com detalhe
      c = pow(c, vec3(uTone.y)); float jl = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(0.0), mix(vec3(jl), c, uTone.z));
      c = mix(c, jl * vec3(0.62, 0.86, 1.32), uNight * 0.55 * (1.0 - smoothstep(0.12, 0.7, max(c.r, max(c.g, c.b))))); // de noite o olho quase não vê cor no escuro
      c = mix(pow(c, vec3(0.41666)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
      gl_FragColor = vec4(c, 1.0);
    }`;

// folhas e grama: marcam a imagem (alfa 0) para a sombra de contato não virar mancha preta nas copas
export function noAO(mat) {
  const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a = 0.0;'); };
  mat.customProgramCacheKey = () => pk() + '|semAO'; return mat;
}
// luz que não alcança o ponto não é calculada (faróis, fogueiras e clarões longe não custam nada)
for (const k of ['Point', 'Spot']) {
  const key = 'lights_fragment_begin', c = THREE.ShaderChunk[key], at = c.indexOf(`get${k}LightInfo(`); if (at < 0) continue;
  const e = c.indexOf('RE_Direct(', at); if (e > 0) THREE.ShaderChunk[key] = c.slice(0, e) + 'if ( directLight.visible ) ' + c.slice(e);
}

export function createPost(renderer, scene, camera, quality) {
  if (quality < 1) {
    const grade = { uniforms: GradeShader.uniforms };
    return { enabled: false, grade, render() { renderer.render(scene, camera); }, setSize() {}, setCamera(c) { camera = c; } };
  }
  const quad = new FullScreenQuad(null), size = new THREE.Vector2(); const H = THREE.HalfFloatType;
  const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: H, depthBuffer: false, ...o });
  const hdr = new THREE.WebGLRenderTarget(4, 4, { type: H, samples: quality >= 2 ? 4 : 0, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const ldr = T({ type: THREE.UnsignedInt2101010RevType }), aoA = T(), aoB = T(), rayT = T();
  // sombra de contato: tirada da profundidade da própria cena
  const div = quality >= 2 ? 2 : 3, gu = THREE.UniformsUtils.clone(GTAOShader.uniforms); gu.tNoise.value = generateMagicSquareNoise(); gu.tDepth.value = hdr.depthTexture;
  gu.radius.value = 2.2; gu.distanceExponent.value = 1.6; gu.thickness.value = 2.4; gu.scale.value = 1.15; gu.distanceFallOff.value = 0.9;
  const aoM = pass(GTAOShader.fragmentShader.replace('vec3 viewNormal = getViewNormal(vUv);', 'if (viewPos.z < -210.0) { gl_FragColor = vec4(1.0, -viewPos.z, 0.0, 1.0); return; } vec3 viewNormal = getViewNormal(vUv);').replace(/discard;\s*return;/g, 'gl_FragColor = vec4(1.0, 6.0e4, 0.0, 1.0); return;'), gu, { defines: { ...GTAOShader.defines, SAMPLES: quality >= 3 ? 16 : quality >= 2 ? 12 : 8, NORMAL_VECTOR_TYPE: 0, FRAGMENT_OUTPUT: 'vec4(ao, -viewPos.z, 0.0, 1.0)' } });
  const abM = pass(AOBLUR, { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2() } });
  const N = quality >= 2 ? 7 : 6, D0 = quality >= 2 ? 2 : 4, W = quality >= 2 ? [0.3, 0.15, 0.22, 0.3, 0.3, 0.3, 0.28] : [0.44, 0.22, 0.3, 0.3, 0.3, 0.28]; // peso de cada tamanho de brilho
  const dn = [], up = []; for (let i = 0; i < N; i++) { dn.push(T()); up.push(i < N - 1 ? T() : null); }
  const brM = pass(BRIGHT, { tDiffuse: { value: hdr.texture }, uPx: { value: new THREE.Vector2() } }), dnM = pass(DOWN, { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2() } }), upM = pass(UP, { tDiffuse: { value: null }, tBase: { value: null }, uPx: { value: new THREE.Vector2() }, uW0: { value: 1 }, uW1: { value: 1 } });
  const ray = pass(RAYS, { tDiffuse: { value: hdr.texture }, uSun: { value: new THREE.Vector2(0.5, 0.8) }, uN: { value: quality >= 3 ? 40 : quality >= 2 ? 32 : 24 } });
  const lum = new THREE.WebGLRenderTarget(16, 16, { type: H, depthBuffer: false }); let exA = new THREE.WebGLRenderTarget(1, 1, { type: H, depthBuffer: false }), exB = exA.clone();
  const luM = pass(LUM, { tDiffuse: { value: hdr.texture } }), adM = pass(ADAPT, { tDiffuse: { value: lum.texture }, tOld: { value: null }, uK: { value: 1 }, uKey: { value: 0.22 }, uLo: { value: 0.72 }, uHi: { value: 2.2 } });
  const jn = pass(JOIN, { tExp: { value: null }, uNight: { value: 0 }, uTone: { value: new THREE.Vector3(1.95, 1.42, 1.36) }, tDiffuse: { value: hdr.texture }, tAO: { value: aoA.texture }, tBloom: { value: up[0].texture }, tRays: { value: rayT.texture }, uAO: { value: 1 }, uRays: { value: 0 }, uCol: { value: new THREE.Color(1, 0.85, 0.65) }, toneMappingExposure: { value: 1 } });
  const grade = pass((quality < 2 ? '#define LITE\n' : '') + GradeShader.fragmentShader, GradeShader.uniforms); grade.uniforms.tDiffuse.value = ldr.texture; grade.uniforms.tDep.value = aoA.texture;
  LOOK.tPrev.value = ldr.texture; LOOK.tDep.value = aoA.texture; let frames = 0;
  const draw = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); quad.render(renderer); };
  const resize = () => {
    renderer.getDrawingBufferSize(size); const w = Math.max(1, size.x), h = Math.max(1, size.y), S = (t, d) => t.setSize(Math.max(1, Math.round(w / d)), Math.max(1, Math.round(h / d)));
    S(hdr, 1); S(ldr, 1); S(aoA, div); S(aoB, div); S(rayT, 4); for (let i = 0; i < N; i++) { S(dn[i], D0 << i); if (up[i]) S(up[i], D0 << i); } grade.uniforms.uRes.value.copy(size); gu.resolution.value.set(aoA.width, aoA.height);
  };
  resize();
  const gtao = { enabled: true }, rays = { uniforms: { uOn: jn.uniforms.uRays, uSun: ray.uniforms.uSun, uCol: jn.uniforms.uCol } };
  return {
    enabled: true, grade, gtao, rays, target: hdr, tone: jn.uniforms.uTone.value, night: jn.uniforms.uNight, adapt: adM.uniforms, exposure: () => { const b = new Uint16Array(4); renderer.readRenderTargetPixels(exA, 0, 0, 1, 1, b); return [THREE.DataUtils.fromHalfFloat(b[0]), THREE.DataUtils.fromHalfFloat(b[1])]; },
    render(dt) {
      grade.uniforms.uTime.value += dt || 0.016; const ac = renderer.autoClear;
      renderer.setRenderTarget(hdr); renderer.autoClear = true; renderer.render(scene, camera); renderer.autoClear = false;
      const auto = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
      if (gtao.enabled) {
        gu.cameraNear.value = camera.near; gu.cameraFar.value = camera.far; gu.cameraProjectionMatrix.value.copy(camera.projectionMatrix); gu.cameraProjectionMatrixInverse.value.copy(camera.projectionMatrixInverse);
        draw(aoM, aoA); abM.uniforms.tDiffuse.value = aoA.texture; abM.uniforms.uDir.value.set(1 / aoA.width, 0); draw(abM, aoB); abM.uniforms.tDiffuse.value = aoB.texture; abM.uniforms.uDir.value.set(0, 1 / aoA.height); draw(abM, aoA);
      }
      jn.uniforms.uAO.value = gtao.enabled ? 1 : 0;
      draw(luM, lum); adM.uniforms.tOld.value = exA.texture; adM.uniforms.uK.value = frames < 3 ? 1 : 1 - Math.exp(-(dt || 0.016) * 1.8); draw(adM, exB); { const t = exA; exA = exB; exB = t; } jn.uniforms.tExp.value = exA.texture;
      // guarda a câmera deste quadro: no próximo, as poças e o mar procuram os reflexos nesta imagem
      LOOK.uPV.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); LOOK.uSSR.value = gtao.enabled && ++frames > 2 ? (quality >= 2 ? 2 : 1) : 0;
      if (jn.uniforms.uRays.value > 0.002) draw(ray, rayT);
      brM.uniforms.uPx.value.set(D0 / 4 / size.x, D0 / 4 / size.y); draw(brM, dn[0]);
      for (let i = 1; i < N; i++) { dnM.uniforms.tDiffuse.value = dn[i - 1].texture; dnM.uniforms.uPx.value.set(1 / dn[i - 1].width, 1 / dn[i - 1].height); draw(dnM, dn[i]); }
      for (let i = N - 2; i >= 0; i--) { const src = i === N - 2 ? dn[N - 1] : up[i + 1], u = upM.uniforms; u.tDiffuse.value = src.texture; u.tBase.value = dn[i].texture; u.uPx.value.set(1 / src.width, 1 / src.height); u.uW0.value = W[i]; u.uW1.value = i === N - 2 ? W[N - 1] : 1; draw(upM, up[i]); }
      jn.uniforms.toneMappingExposure.value = renderer.toneMappingExposure; draw(jn, ldr); draw(grade, null);
      renderer.autoClear = ac; renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = need && false;
    },
    setSize() { resize(); },
    setCamera(c) { camera = c; },
  };
}
