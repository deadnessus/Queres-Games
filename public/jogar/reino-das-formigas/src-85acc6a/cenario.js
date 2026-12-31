// Liga a placa de vídeo, muda as cores conforme a estação e desenha a câmera pequena.
import * as THREE from '../vendor/three/three.min.js';
import { U, preparaMateriais } from './molde.js';
import { UC } from './plantas.js';
import { ESTACOES } from './dados.js';

export const leve = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const C = c => new THREE.Color(c);
export class Cenario {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .86; r.autoClear = false;
    this.maxDpr = Math.min(devicePixelRatio || 1, leve ? 1.5 : 2); this.dpr = this.maxDpr; this.lento = 0; this.rapido = 0; preparaMateriais();
    // luz ambiente macia, feita de um céu simples
    const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = C('#8a7050').lerp(C('#fff6e6'), Math.max(0, y * .5 + .5)); if (y > .55) k.multiplyScalar(2.1); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(s, .06).texture; pm.dispose();
    this.alvoPip = new THREE.WebGLRenderTarget(480, 300, { type: THREE.HalfFloatType, samples: leve ? 0 : 4 });
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quadCena = new THREE.Scene();
    this.quadCena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: this.alvoPip.texture } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor=texture2D(t,v);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })));
    this.quadCena.children[0].frustumCulled = false; this.n = 0; this.tamanho(); addEventListener('resize', () => this.tamanho()); this.mistura = null;
  }
  tamanho() { this.w = innerWidth; this.h = innerHeight; this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); }
  // baixa a nitidez sozinho se o aparelho não der conta, e sobe de novo se sobrar
  ajustaPeso(dt) {
    if (dt > .2) return; if (dt > 1 / 36) { this.lento += dt; this.rapido = 0; } else { this.lento = Math.max(0, this.lento - dt * .7); if (dt < 1 / 55) this.rapido += dt; }
    if (this.lento > 1.6 && this.dpr > .6) { this.dpr = Math.max(.6, this.dpr * .84); this.lento = 0; this.tamanho(); } else if (this.rapido > 14 && this.dpr < this.maxDpr) { this.dpr = Math.min(this.maxDpr, this.dpr * 1.12); this.rapido = 0; this.tamanho(); }
  }
  prepara(cena) { cena.environment = this.env; cena.environmentIntensity = .34; }
  // muda as cores aos poucos (dt < 0: na hora)
  estacao(e, dt, cenas) {
    const k = dt < 0 ? 1 : 1 - Math.exp(-dt * .7), mv = (u, v) => { u.value += (v - u.value) * k; }, mc = (u, v) => (u.value || u).lerp(v, k); const c = e._c ||= { g1: C(e.grama[0]), g2: C(e.grama[1]), f: C(e.folha), ch: C(e.chao), c1: C(e.ceu[0]), c2: C(e.ceu[1]), s: C(e.sol) };
    mv(U.uNeve, e.neve); mv(U.uFlor, e.flor); mc(U.uGrama1, c.g1); mc(U.uGrama2, c.g2); mc(U.uFolha, c.f); mc(U.uChao, c.ch); mc(UC.uCeu1, c.c1); mc(UC.uCeu2, c.c2); mc(UC.uCorSol, c.s);
    for (const o of cenas) { o.sol.color.lerp(c.s, k); o.cena.fog.color.lerp(c.c2, k); o.sol.intensity += (e.forcaSol * (o.salas ? .42 : 1) - o.sol.intensity) * k; o.luz.intensity += (e.luz * (o.salas ? .5 : .72) - o.luz.intensity) * k; if (o.malhaFlores) { o.malhaFlores.visible = U.uFlor.value > .06; o.malhaFlores.scale.y = Math.min(1, .25 + U.uFlor.value); } if (o._cai !== e.id) { o._cai = e.id; o.caindo.estacao(e); } }
  }
  desenha(cena, cam, foco, pip) {
    const r = this.r; if (pip && this.n++ % 3 === 0) { const w = Math.round(pip.w * Math.min(this.dpr, 1.5)), h = Math.round(pip.h * Math.min(this.dpr, 1.5)); if (this.alvoPip.width !== w || this.alvoPip.height !== h) this.alvoPip.setSize(w, h); U.uCam.value.copy(pip.cam.position); U.uJog.value.copy(pip.foco); r.setRenderTarget(this.alvoPip); r.clear(); r.render(pip.cena, pip.cam); r.setRenderTarget(null); }
    U.uCam.value.copy(cam.position); U.uJog.value.copy(foco); r.setViewport(0, 0, this.w, this.h); r.clear(); r.render(cena, cam);
    if (pip) { r.setViewport(pip.x, this.h - pip.y - pip.h, pip.w, pip.h); r.render(this.quadCena, this.quadCam); r.setViewport(0, 0, this.w, this.h); }
  }
}
// mostruário: um segundo desenho pequeno, para fotos de menu e para ver a formiga girando na ficha
export class Mostruario {
  constructor(env) {
    this.tela = document.createElement('canvas'); this.tela.className = 'mostruario'; const r = this.r = new THREE.WebGLRenderer({ canvas: this.tela, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .95;
    this.cena = new THREE.Scene(); this.cena.add(new THREE.HemisphereLight('#fff6e6', '#a98a60', 2.3)); const s = new THREE.DirectionalLight('#fff2d8', 3); s.position.set(3, 5, 4); this.cena.add(s); const t = new THREE.DirectionalLight('#bfe0ff', 1.4); t.position.set(-4, 2, -3); this.cena.add(t);
    this.cam = new THREE.PerspectiveCamera(28, 1, .1, 60); this.pivo = new THREE.Group(); this.cena.add(this.pivo); this.fotos = {}; this.ang = .7; this.tam(300, 300);
  }
  tam(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  poe(obj) { this.pivo.clear(); if (!obj) return; const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()); obj.position.sub(c); this.pivo.add(obj); this.raio = Math.max(t.y * .62, Math.hypot(t.x, t.z) * .5); this.obj = obj; }
  mira(folga = 1) { const f = Math.tan(this.cam.fov * Math.PI / 360) * Math.min(1, this.cam.aspect), d = this.raio / f * folga; this.cam.position.set(0, d * .36, d * .96); this.cam.lookAt(0, 0, 0); }
  quadro(dt, giro = .5) { if (!this.obj) return; this.ang += dt * giro; this.pivo.rotation.y = this.ang; const u = this.obj.userData.u; if (u) { u.uT.value += dt * 7; u.uAnda.value = .55; } this.mira(.95); this.r.render(this.cena, this.cam); }
  foto(nome, obj, ang = .75, t = 128) { if (this.fotos[nome]) return this.fotos[nome]; const w = this.w, h = this.h, pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(t, t, false); this.cam.aspect = 1; this.cam.updateProjectionMatrix(); this.poe(obj); this.pivo.rotation.y = ang; this.mira(.7); this.r.render(this.cena, this.cam); const u = this.tela.toDataURL('image/png'); this.r.setPixelRatio(pr); this.w = 0; this.tam(w, h); this.poe(null); this.obj = null; return (this.fotos[nome] = u); }
}
